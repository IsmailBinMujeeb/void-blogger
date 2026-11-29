import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import articleVotesModel, { IArticleVote } from "@/models/articleVotes.model";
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

    const isVoteExist = (await articleVotesModel.findOne({
      article_id: articleId,
      user_id: userId,
    })) as IArticleVote;

    if (isVoteExist) {
      await articleVotesModel.deleteOne({ _id: isVoteExist._id });
      if (isVoteExist.vote_type === "upvote") {
        // User already voted as down vote we will make it "upvote"
        await articleVotesModel.create({
          article_id: articleId,
          user_id: userId,
          vote_type: "downvote",
        });
      }
    } else {
      await articleVotesModel.create({
        article_id: articleId,
        user_id: userId,
        vote_type: "downvote",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Downvote toggled",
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
