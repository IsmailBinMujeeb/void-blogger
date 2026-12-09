import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import { syncArticleEmbedding } from "@/lib/embeddings";
import articlesModel, { IArticle } from "@/models/articles.model";
import { normalizeTags, replaceArticleTags } from "@/lib/articleTags";
import { isValidSlug, slugify } from "@/lib/slug";
import { JSONContent } from "@tiptap/core";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    // Check authentication
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Get user ID
    const userId = session.user.id;
    // Get POST request body
    const body = await request.json();

    // Access parameters
    const {
      title,
      content,
      excerpt,
      cover_image,
      publish = false,
      slug: rawSlug,
      tags: rawTags,
    }: {
      title: string;
      content: JSONContent;
      excerpt: string;
      cover_image: string;
      publish?: boolean;
      slug?: string;
      tags?: unknown;
    } = body;

    if (!title || !content || !excerpt || !cover_image) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required.",
          data: null,
        },
        { status: 400 },
      );
    }

    if (title.length < 5 || title.length > 255) {
      return NextResponse.json(
        {
          success: false,
          message: "Title length must be between 5 to 255 characters.",
          data: null,
        },
        { status: 400 },
      );
    }

    const slug = slugify(
      typeof rawSlug === "string" && rawSlug.trim() ? rawSlug : title,
    );

    if (!isValidSlug(slug)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Slug must be at least 3 characters and may only contain letters, numbers, and hyphens.",
          data: null,
        },
        { status: 400 },
      );
    }

    await connectDB();

    const isSlugExist = await articlesModel.findOne({ slug });

    if (isSlugExist) {
      return NextResponse.json(
        {
          success: false,
          message: "An article with this slug already exists.",
          data: null,
        },
        { status: 409 },
      );
    }

    const newArticle = (await articlesModel.create({
      author_id: userId,
      title,
      content,
      slug,
      excerpt,
      cover_image,
      status: publish ? "published" : "draft",
      is_published: publish,
      published_at: publish ? new Date() : null,
    })) as IArticle;

    if (!newArticle) {
      return NextResponse.json({
        success: false,
        message: "Failed to save article",
        data: null,
      });
    }

    const tags = normalizeTags(rawTags);
    await replaceArticleTags(newArticle._id, tags);

    try {
      await syncArticleEmbedding(newArticle);
    } catch (error) {
      console.error("Failed to generate article embedding:", error);
    }

    return NextResponse.json({
      success: true,
      message: "Data received successfully",
      data: { slug, tags },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Invalid request body",
      },
      { status: 400 },
    );
  }
}
