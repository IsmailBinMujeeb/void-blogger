import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import articlesModel from "@/models/articles.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const { slug } = await params;

  await connectDB();
  const articles = await articlesModel.aggregate([
    {
      $match: { slug },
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
    {
      $lookup: {
        from: "bookmarks",
        foreignField: "article_id",
        localField: "_id",
        as: "bookmark",
        pipeline: [
          {
            $match: { user_id: new mongoose.Types.ObjectId(userId) },
          },
        ],
      },
    },
    {
      $unwind: {
        path: "$bookmark",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "articlevotes",
        foreignField: "article_id",
        localField: "_id",
        as: "vote",
        pipeline: [
          {
            $match: { user_id: new mongoose.Types.ObjectId(userId) },
          },
        ],
      },
    },
    {
      $unwind: {
        path: "$vote",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "articletags",
        let: { articleId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$article_id", "$$articleId"] },
            },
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
        ],
        as: "tags",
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
        tags: 1,
        author: "$author.name",
        authorId: "$author._id",
        authorEmail: "$author.email",
        authorImage: "$author.image",
        is_bookmarked: {
          $cond: [{ $ifNull: ["$bookmark._id", false] }, true, false],
        },
        vote: {
          $cond: [{ $ifNull: ["$vote._id", false] }, "$vote.vote_type", null],
        },
      },
    },
  ]);

  if (!articles.length) {
    return NextResponse.json(
      {
        data: null,
        message: "Article Not Found",
        success: false,
      },
      { status: 404 },
    );
  }

  return NextResponse.json({
    data: articles[0],
    message: "Articles data retrieved",
    success: true,
  });
}
