import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import { syncArticleEmbedding } from "@/lib/embeddings";
import articlesModel, { IArticle } from "@/models/articles.model";
import { normalizeTags, replaceArticleTags } from "@/lib/articleTags";
import { isValidSlug, slugify } from "@/lib/slug";
import { JSONContent } from "@tiptap/core";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { id } = await params;
    const body = await request.json();

    const {
      title,
      content,
      excerpt,
      cover_image,
      publish,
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

    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid article id",
          data: null,
        },
        { status: 400 },
      );
    }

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

    await connectDB();

    const isArticleExist = (await articlesModel.findOne({
      _id: id,
      author_id: userId,
    })) as IArticle;

    if (!isArticleExist) {
      return NextResponse.json(
        {
          success: false,
          message: "Article Not Found",
          data: null,
        },
        { status: 404 },
      );
    }

    const nextSlug =
      typeof rawSlug === "string" && rawSlug.trim()
        ? slugify(rawSlug)
        : isArticleExist.slug;

    if (!isValidSlug(nextSlug)) {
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

    if (nextSlug !== isArticleExist.slug) {
      const slugTaken = await articlesModel.findOne({
        slug: nextSlug,
        _id: { $ne: id },
      });

      if (slugTaken) {
        return NextResponse.json(
          {
            success: false,
            message: "An article with this slug already exists.",
            data: null,
          },
          { status: 409 },
        );
      }
    }

    isArticleExist.title = title;
    isArticleExist.content = content;
    isArticleExist.excerpt = excerpt;
    isArticleExist.cover_image = cover_image;
    isArticleExist.slug = nextSlug;
    if (publish) {
      isArticleExist.status = "published";
      isArticleExist.is_published = true;
      isArticleExist.published_at = isArticleExist.published_at ?? new Date();
    }
    await isArticleExist.save();

    // Only sync tags when the client explicitly sent a list, so saving a draft
    // from the editor does not wipe tags added from the publish panel.
    if (Array.isArray(rawTags)) {
      await replaceArticleTags(isArticleExist._id, normalizeTags(rawTags));
    }

    try {
      await syncArticleEmbedding(isArticleExist);
    } catch (error) {
      console.error("Failed to generate article embedding:", error);
    }

    return NextResponse.json({
      success: true,
      message: "Article updated successfully",
      data: { slug: nextSlug },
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
