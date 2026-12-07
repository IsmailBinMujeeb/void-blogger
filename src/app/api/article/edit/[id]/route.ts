import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import articlesModel, { IArticle } from "@/models/articles.model";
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
    }: {
      title: string;
      content: JSONContent;
      excerpt: string;
      cover_image: string;
      publish?: boolean;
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
      console.log(title, content, excerpt, cover_image);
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

    const isArticleExist = await articlesModel.findOne({
      _id: id,
      author_id: userId,
    }) as IArticle;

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

    isArticleExist.title = title;
    isArticleExist.content = content;
    isArticleExist.excerpt = excerpt;
    isArticleExist.cover_image = cover_image;
    if (publish) {
      isArticleExist.status = "published";
      isArticleExist.is_published = true;
      isArticleExist.published_at = isArticleExist.published_at ?? new Date();
    }
    await isArticleExist.save();

    return NextResponse.json({
      success: true,
      message: "Article updated successfully",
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
