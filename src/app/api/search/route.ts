import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import articlesModel from "@/models/articles.model";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return NextResponse.json({
      success: true,
      message: "Empty search query",
      data: { posts: [], users: [] },
    });
  }

  const regex = new RegExp(escapeRegex(query), "i");

  await connectDB();

  const [posts, users] = await Promise.all([
    articlesModel.aggregate([
      {
        // Only published posts, matched by title (never by content).
        $match: { is_published: true, title: { $regex: regex } },
      },
      {
        $sort: { published_at: -1, createdAt: -1 },
      },
      {
        $limit: 20,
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
          authorId: "$author._id",
          authorImage: "$author.image",
        },
      },
    ]),
    User.find({
      $or: [{ name: { $regex: regex } }, { email: { $regex: regex } }],
    })
      .select("_id name email image")
      .limit(20)
      .lean(),
  ]);

  return NextResponse.json({
    success: true,
    message: "Search results retrieved",
    data: { posts, users },
  });
}
