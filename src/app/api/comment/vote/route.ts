import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import commentsModel from "@/models/comments.model";
import commentVotesModel from "@/models/commentVotes.model";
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

    const {
      commentId,
      voteType,
    }: {
      commentId?: string;
      voteType?: "upvote" | "downvote";
    } = body;

    if (!commentId || !mongoose.isValidObjectId(commentId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid comment id",
          data: null,
        },
        { status: 400 },
      );
    }

    if (voteType !== "upvote" && voteType !== "downvote") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid vote type",
          data: null,
        },
        { status: 400 },
      );
    }

    await connectDB();

    const comment = await commentsModel.findById(commentId).select("_id");

    if (!comment) {
      return NextResponse.json(
        {
          success: false,
          message: "Comment not found",
          data: null,
        },
        { status: 404 },
      );
    }

    const existingVote = await commentVotesModel.findOne({
      comment_id: commentId,
      user_id: userId,
    });

    let vote: "upvote" | "downvote" | null = voteType;

    if (existingVote) {
      if (existingVote.vote_type === voteType) {
        // Clicking the same reaction again removes it.
        await commentVotesModel.deleteOne({ _id: existingVote._id });
        vote = null;
      } else {
        existingVote.vote_type = voteType;
        await existingVote.save();
      }
    } else {
      await commentVotesModel.create({
        comment_id: commentId,
        user_id: userId,
        vote_type: voteType,
      });
    }

    const [upvotes, downvotes] = await Promise.all([
      commentVotesModel.countDocuments({
        comment_id: commentId,
        vote_type: "upvote",
      }),
      commentVotesModel.countDocuments({
        comment_id: commentId,
        vote_type: "downvote",
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Vote updated",
      data: { upvotes, downvotes, vote },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Failed to update vote",
        data: null,
      },
      { status: 500 },
    );
  }
}
