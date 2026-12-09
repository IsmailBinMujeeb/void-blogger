import { connectDB } from "@/lib/dbConnect";
import { getPostStats } from "@/lib/getPostStats";
import articlesModel from "@/models/articles.model";
import { JSONContent } from "@tiptap/core";
import { GoogleGenAI } from "@google/genai";
import mongoose from "mongoose";

/**
 * Google's current embedding model. The legacy name in older docs was
 * `embedding-001`; `gemini-embedding-001` is the supported API id.
 */
export const EMBEDDING_MODEL =
  process.env.GEMINI_EMBEDDING_MODEL ?? "gemini-embedding-001";

/**
 * 768 dimensions keeps the vector small while leaving plenty of semantic
 * resolution for article search.
 */
export const EMBEDDING_DIMENSIONS = 768;

export const ARTICLE_VECTOR_INDEX = "article_vector_index";

const MAX_EMBEDDING_INPUT = 7000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY ?? "",
});

export type EmbeddingTaskType = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

export interface ArticleForEmbedding {
  _id: mongoose.Types.ObjectId | string;
  title: string;
  excerpt: string;
  content: JSONContent;
}

export interface RelevantArticle {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  excerpt: string;
  status: "draft" | "published";
  text: string;
  score?: number;
}

export function getArticleEmbeddingText(article: ArticleForEmbedding) {
  const body = getPostStats(article.content).text;
  const text = [article.title, article.excerpt, body]
    .filter((part) => typeof part === "string" && part.trim())
    .join("\n\n");

  return text.slice(0, MAX_EMBEDDING_INPUT);
}

export async function generateEmbedding(
  text: string,
  taskType: EmbeddingTaskType,
) {
  const trimmed = text.trim().slice(0, MAX_EMBEDDING_INPUT);

  if (!trimmed) {
    throw new Error("Cannot create an embedding for empty text.");
  }

  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: trimmed,
    config: {
      taskType,
      outputDimensionality: EMBEDDING_DIMENSIONS,
    },
  });

  const values = response.embeddings?.[0]?.values;

  if (!values?.length) {
    throw new Error("Gemini returned an empty embedding.");
  }

  return values;
}

/**
 * Regenerates and stores the embedding for a single article. Called whenever an
 * article is created or updated so the assistant always searches current text.
 */
export async function syncArticleEmbedding(article: ArticleForEmbedding) {
  const embedding = await generateEmbedding(
    getArticleEmbeddingText(article),
    "RETRIEVAL_DOCUMENT",
  );

  await articlesModel.updateOne(
    { _id: article._id },
    {
      $set: {
        embeddings: embedding,
        embeddings_dimension: embedding.length,
        embeddings_updated_at: new Date(),
      },
    },
  );

  return embedding;
}

let vectorIndexPromise: Promise<void> | null = null;

/**
 * Best-effort creation of the Atlas vector search index. Local MongoDB
 * deployments do not support search indexes, so failures are logged and the
 * code falls back to an in-process similarity search.
 */
export function ensureArticleVectorIndex() {
  if (!vectorIndexPromise) {
    vectorIndexPromise = (async () => {
      await connectDB();

      try {
        await articlesModel.collection.createSearchIndex({
          name: ARTICLE_VECTOR_INDEX,
          type: "vectorSearch",
          definition: {
            fields: [
              {
                type: "vector",
                path: "embeddings",
                numDimensions: EMBEDDING_DIMENSIONS,
                similarity: "cosine",
              },
              {
                type: "filter",
                path: "author_id",
              },
            ],
          },
        });

        console.log(`Created MongoDB vector index "${ARTICLE_VECTOR_INDEX}".`);
      } catch (error) {
        const message = (error as Error).message ?? "";

        // An existing index (or a local MongoDB server without Atlas Search)
        // should not break chat or article saving.
        if (!/already exists|already defined|Atlas Search/i.test(message)) {
          console.warn("Unable to create MongoDB vector index:", message);
        }
      }
    })();
  }

  return vectorIndexPromise;
}

function cosineSimilarity(a: number[], b: number[]) {
  if (!a.length || a.length !== b.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (!normA || !normB) return 0;

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function findRelevantArticlesFallback(
  userId: string,
  queryEmbedding: number[],
  limit: number,
): Promise<RelevantArticle[]> {
  const authorId = new mongoose.Types.ObjectId(userId);

  const embedded = await articlesModel
    .find({
      author_id: authorId,
      embeddings: { $exists: true, $ne: [] },
    })
    .select("+embeddings title slug excerpt status content")
    .lean();

  if (embedded.length) {
    return embedded
      .map((article) => ({
        _id: article._id as mongoose.Types.ObjectId,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        status: article.status,
        text: getArticleEmbeddingText(article),
        score: cosineSimilarity(queryEmbedding, article.embeddings ?? []),
      }))
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, limit);
  }

  // Legacy articles created before embeddings were introduced still get used
  // as context, just without semantic ranking.
  const recent = await articlesModel
    .find({ author_id: authorId })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .select("title slug excerpt status content")
    .lean();

  return recent.map((article) => ({
    _id: article._id as mongoose.Types.ObjectId,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    status: article.status,
    text: getArticleEmbeddingText(article),
  }));
}

/**
 * Finds the author's own articles (published or draft) most relevant to a
 * question. Uses Atlas `$vectorSearch` when available and a cosine-similarity
 * fallback for local MongoDB deployments.
 */
export async function findRelevantArticles(
  userId: string,
  query: string,
  limit = 6,
): Promise<RelevantArticle[]> {
  await connectDB();

  const queryEmbedding = await generateEmbedding(query, "RETRIEVAL_QUERY");

  await ensureArticleVectorIndex();

  try {
    const results = await articlesModel.aggregate<{
      _id: mongoose.Types.ObjectId;
      title: string;
      slug: string;
      excerpt: string;
      status: "draft" | "published";
      content: JSONContent;
      score: number;
    }>([
      {
        $vectorSearch: {
          index: ARTICLE_VECTOR_INDEX,
          path: "embeddings",
          queryVector: queryEmbedding,
          numCandidates: Math.max(limit * 15, 100),
          limit,
          filter: {
            author_id: new mongoose.Types.ObjectId(userId),
          },
        },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          slug: 1,
          excerpt: 1,
          status: 1,
          content: 1,
          score: { $meta: "vectorSearchScore" },
        },
      },
    ]);

    if (results.length) {
      return results.map((article) => ({
        _id: article._id,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        status: article.status,
        text: getArticleEmbeddingText(article),
        score: article.score,
      }));
    }
  } catch (error) {
    console.warn(
      "MongoDB vector search unavailable, using local similarity:",
      (error as Error).message,
    );
  }

  return findRelevantArticlesFallback(userId, queryEmbedding, limit);
}

export function getArticlePromptContext(articles: RelevantArticle[]) {
  if (!articles.length) {
    return "No matching articles were found in this author's library.";
  }

  return articles
    .map((article, index) => {
      const state = article.status === "draft" ? "Draft" : "Published";
      return [
        `--- Article ${index + 1}: "${article.title}" (${state}) ---`,
        `Slug: ${article.slug}`,
        `Excerpt: ${article.excerpt}`,
        `Content: ${article.text}`,
      ].join("\n");
    })
    .join("\n\n");
}
