import { connectDB } from "@/lib/dbConnect";
import { NextRequest, NextResponse } from "next/server";
import User from "@/models/user.model";
import mongoose from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid user ID",
        data: null,
      },
      { status: 400 },
    );
  }

  const user = await User.aggregate([
    {
      $match: { _id: new mongoose.Types.ObjectId(id) },
    },
    {
      $lookup: {
        from: "articles",
        foreignField: "author_id",
        localField: "_id",
        as: "articles",
        pipeline: [
          {
            $match: {
              is_published: true,
            },
          },
          {
            $sort: {
              createdAt: -1,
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
        ],
      },
    },
    {
      $lookup: {
        from: "bookmarks",
        localField: "_id",
        foreignField: "user_id",
        pipeline: [
          {
            $sort: {
              createdAt: -1,
            },
          },
          {
            $lookup: {
              from: "articles",
              localField: "article_id",
              foreignField: "_id",
              as: "article",
              pipeline: [
                {
                  $match: {
                    is_published: true,
                  },
                },
                {
                  $sort: {
                    createdAt: -1,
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
              ],
            },
          },
          {
            $unwind: "$article",
          },
          {
            $match: {
              "article.is_published": true,
            },
          },
          {
            $replaceRoot: {
              newRoot: "$article",
            },
          },
        ],
        as: "bookmarks",
      },
    },
    {
      $lookup: {
        from: "followers",
        foreignField: "follows",
        localField: "_id",
        as: "followers",
      },
    },
    {
      $project: {
        _id: 1,
        name: 1,
        email: 1,
        emailVerified: 1,
        image: 1,
        createdAt: 1,
        updatedAt: 1,
        bookmarks: {
          $map: {
            input: "$bookmarks",
            as: "bookmark",
            in: {
              _id: "$$bookmark._id",
              slug: "$$bookmark.slug",
              title: "$$bookmark.title",
              is_published: "$$bookmark.is_published",
              published_at: "$$bookmark.published_at",
              tags: "$$bookmark.tags",
              status: "$$bookmark.status",
              createdAt: "$$bookmark.createdAt",
              cover_image: "$$bookmark.cover_image",
            },
          },
        },
        articles: {
          $map: {
            input: "$articles",
            as: "article",
            in: {
              _id: "$$article._id",
              slug: "$$article.slug",
              title: "$$article.title",
              is_published: "$$article.is_published",
              published_at: "$$article.published_at",
              tags: "$$article.tags",
              status: "$$article.status",
              createdAt: "$$article.createdAt",
              cover_image: "$$article.cover_image",
            },
          },
        },
      },
    },
  ]);

  if (!user.length)
    return NextResponse.json({
      message: "User not found",
      success: false,
      data: null,
    });

  return NextResponse.json({
    data: user[0],
    message: "User data retrieved",
    success: true,
  });
}
