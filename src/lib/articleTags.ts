import ArticleTag from "@/models/articletTags.model";
import Tag from "@/models/tags.model";
import mongoose from "mongoose";
import { slugify } from "@/lib/slug";

export const MAX_TAGS_PER_ARTICLE = 10;
export const MAX_TAG_LENGTH = 24;

export function normalizeTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) return [];

  const seen = new Map<string, string>();

  for (const raw of tags) {
    if (typeof raw !== "string") continue;

    const name = raw.trim().replace(/\s+/g, " ").slice(0, MAX_TAG_LENGTH);
    const slug = slugify(name);

    if (!name || !slug) continue;
    if (seen.has(slug)) continue;

    seen.set(slug, name);

    if (seen.size >= MAX_TAGS_PER_ARTICLE) break;
  }

  return [...seen.values()];
}

export async function replaceArticleTags(
  articleId: string | mongoose.Types.ObjectId,
  tags: string[],
) {
  const names = normalizeTags(tags);
  const articleObjectId = new mongoose.Types.ObjectId(articleId);
  const tagIds: mongoose.Types.ObjectId[] = [];

  for (const name of names) {
    const slug = slugify(name);

    let tag = await Tag.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name, slug } },
      { upsert: true, new: true },
    );

    // Two concurrent requests could race on the unique slug index.
    if (!tag) {
      tag = await Tag.findOne({ slug });
    }

    if (tag) tagIds.push(tag._id as mongoose.Types.ObjectId);
  }

  await ArticleTag.deleteMany({ article_id: articleObjectId });

  if (tagIds.length) {
    await ArticleTag.insertMany(
      tagIds.map((tagId) => ({
        article_id: articleObjectId,
        tag_id: tagId,
      })),
    );
  }
}

export async function getArticleTags(articleId: string | mongoose.Types.ObjectId) {
  const rows = await ArticleTag.aggregate<{ name: string; slug: string }>([
    {
      $match: { article_id: new mongoose.Types.ObjectId(articleId) },
    },
    {
      $lookup: {
        from: "tags",
        localField: "tag_id",
        foreignField: "_id",
        as: "tag",
      },
    },
    { $unwind: "$tag" },
    {
      $project: {
        _id: 0,
        name: "$tag.name",
        slug: "$tag.slug",
      },
    },
    { $sort: { name: 1 } },
  ]);

  return rows;
}
