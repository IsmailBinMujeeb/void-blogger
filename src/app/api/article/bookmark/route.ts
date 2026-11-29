import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import bookmarksModel, { IBookmark } from "@/models/bookmarks.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();

    // Access parameters
    const {
      articleId,
    }: {
      articleId: string;
    } = body;

    if (!articleId || !mongoose.isValidObjectId(articleId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid article id",
          data: null,
        },
        { status: 400 },
      );
    }

    await connectDB();

    const isBookmarkExist = (await bookmarksModel.findOne({
      article_id: articleId,
      user_id: userId,
    })) as IBookmark;

    if (isBookmarkExist) {
      await bookmarksModel.deleteOne({ _id: isBookmarkExist._id });
    } else {
      await bookmarksModel.create({
        article_id: articleId,
        user_id: userId,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Bookmark toggled",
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
