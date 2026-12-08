import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import articlesModel from "@/models/articles.model";
import commentsModel, { COMMENT_MAX_LENGTH } from "@/models/comments.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = new mongoose.Types.ObjectId(session.user.id);
    const articleId = request.nextUrl.searchParams.get("articleId");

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

    const comments = await commentsModel.aggregate([
      {
        $match: { article_id: new mongoose.Types.ObjectId(articleId) },
      },
      {
        $sort: { createdAt: 1 },
      },
      {
        $lookup: {
          from: "user",
          localField: "author_id",
          foreignField: "_id",
          as: "author",
        },
      },
      {
        $unwind: "$author",
      },
      {
        $lookup: {
          from: "commentvotes",
          localField: "_id",
          foreignField: "comment_id",
          as: "votes",
        },
      },
      {
        $project: {
          _id: 1,
          content: 1,
          parent_id: { $ifNull: ["$parent_id", null] },
          createdAt: 1,
          updatedAt: 1,
          author: "$author.name",
          authorId: "$author._id",
          authorEmail: "$author.email",
          authorImage: "$author.image",
          upvotes: {
            $size: {
              $filter: {
                input: "$votes",
                as: "vote",
                cond: { $eq: ["$$vote.vote_type", "upvote"] },
              },
            },
          },
          downvotes: {
            $size: {
              $filter: {
                input: "$votes",
                as: "vote",
                cond: { $eq: ["$$vote.vote_type", "downvote"] },
              },
            },
          },
          vote: {
            $let: {
              vars: {
                mine: {
                  $filter: {
                    input: "$votes",
                    as: "vote",
                    cond: { $eq: ["$$vote.user_id", userId] },
                  },
                },
              },
              in: {
                $cond: [
                  { $gt: [{ $size: "$$mine" }, 0] },
                  { $arrayElemAt: ["$$mine.vote_type", 0] },
                  null,
                ],
              },
            },
          },
        },
      },
    ]);

    return NextResponse.json({
      success: true,
      message: "Comments retrieved",
      data: comments,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Failed to load comments",
        data: null,
      },
      { status: 500 },
    );
  }
}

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

    const {
      articleId,
      content,
      parentId,
    }: {
      articleId?: string;
      content?: string;
      parentId?: string | null;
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

    const trimmedContent = typeof content === "string" ? content.trim() : "";

    if (!trimmedContent) {
      return NextResponse.json(
        {
          success: false,
          message: "Comment cannot be empty",
          data: null,
        },
        { status: 400 },
      );
    }

    if (trimmedContent.length > COMMENT_MAX_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          message: `Comment must be at most ${COMMENT_MAX_LENGTH} characters`,
          data: null,
        },
        { status: 400 },
      );
    }

    if (parentId && !mongoose.isValidObjectId(parentId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid parent comment id",
          data: null,
        },
        { status: 400 },
      );
    }

    await connectDB();

    const article = await articlesModel.findById(articleId).select("_id");

    if (!article) {
      return NextResponse.json(
        {
          success: false,
          message: "Article not found",
          data: null,
        },
        { status: 404 },
      );
    }

    if (parentId) {
      const parentComment = await commentsModel
        .findOne({ _id: parentId, article_id: articleId })
        .select("_id");

      if (!parentComment) {
        return NextResponse.json(
          {
            success: false,
            message: "Parent comment not found",
            data: null,
          },
          { status: 404 },
        );
      }
    }

    const comment = await commentsModel.create({
      author_id: userId,
      article_id: articleId,
      parent_id: parentId || null,
      content: trimmedContent,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Comment created",
        data: {
          _id: comment._id,
          content: comment.content,
          parent_id: comment.parent_id ?? null,
          createdAt: comment.createdAt,
          updatedAt: comment.updatedAt,
          author: session.user.name,
          authorId: userId,
          authorEmail: session.user.email,
          authorImage: session.user.image,
          upvotes: 0,
          downvotes: 0,
          vote: null,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Failed to create comment",
        data: null,
      },
      { status: 500 },
    );
  }
}
