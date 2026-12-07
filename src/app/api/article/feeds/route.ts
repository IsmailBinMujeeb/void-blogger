import { connectDB } from "@/lib/dbConnect";
import articlesModel from "@/models/articles.model";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  await connectDB();
  const articles = await articlesModel.aggregate([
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
