import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import bookmarksModel from "@/models/bookmarks.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  await connectDB();
  const articles = await bookmarksModel.aggregate([
    {
      $match: { user_id: new mongoose.Types.ObjectId(userId) },
    },
    {
      $lookup: {
        from: "articles",
        localField: "article_id",
        foreignField: "_id",
        pipeline: [
          {
            $match: { is_published: true },
          },
          {
            $lookup: {
              from: "user",
              foreignField: "_id",
              localField: "author_id",
              as: "author",
            },
          },
          {
            $unwind: "$author",
          },
        ],
        as: "article",
      },
    },
    {
      $unwind: "$article",
    },
    {
      $replaceRoot: {
        newRoot: "$article",
      },
    },
    {
      $project: {
        _id: 1,
        slug: 1,
        title: 1,
        content: 1,
        is_published: 1,
        published_at: 1,
        status: 1,
        createdAt: 1,
        image: "$cover_image",
        author: "$author.name",
        authorImage: "$author.image",
      },
    },
  ]);

  return NextResponse.json({
    data: articles,
    message: "Articles data retrieved",
    success: true,
  });
}
