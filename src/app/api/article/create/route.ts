import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import articlesModel, { IArticle } from "@/models/articles.model";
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
    }: {
      title: string;
      content: JSONContent;
      excerpt: string;
      cover_image: string;
      publish?: boolean;
    } = body;

    if (!title || !content || !excerpt || !cover_image) {
        console.log(title, content, excerpt, cover_image)
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required.",
          data: null,
        },
        { status: 401 },
      );
    }

    if (title.length < 5 || title.length > 255) {
      return NextResponse.json(
        {
          success: false,
          message: "Title length must be between 5 to 255 characters.",
          data: null,
        },
        { status: 401 },
      );
    }

    const slug = title.toLowerCase().replaceAll(" ", "-");

    await connectDB();

    const isSlugExist = await articlesModel.findOne({slug});

    if (isSlugExist) {
        return NextResponse.json({
        success: false,
        message: "Duplicared slugs found.",
        data: null,
      });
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

    return NextResponse.json({
      success: true,
      message: "Data received successfully",
      data: {slug},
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
