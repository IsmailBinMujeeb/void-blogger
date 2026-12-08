import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/dbConnect";
import commentsModel from "@/models/comments.model";
import commentVotesModel from "@/models/commentVotes.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { id } = await params;

    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid comment id",
          data: null,
        },
        { status: 400 },
      );
    }

    await connectDB();

    const comment = await commentsModel.findById(id);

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

    if (String(comment.author_id) !== userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You can only delete your own comments",
          data: null,
        },
        { status: 403 },
      );
    }

    // Remove the comment and everything nested underneath it.
    const ids: mongoose.Types.ObjectId[] = [comment._id];
    let frontier: mongoose.Types.ObjectId[] = [comment._id];

    while (frontier.length > 0) {
      const children = await commentsModel
        .find({ parent_id: { $in: frontier } })
        .select("_id");

      frontier = children.map((child) => child._id);
      ids.push(...frontier);
    }

    await Promise.all([
      commentsModel.deleteMany({ _id: { $in: ids } }),
      commentVotesModel.deleteMany({ comment_id: { $in: ids } }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Comment deleted",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Failed to delete comment",
        data: null,
      },
      { status: 500 },
    );
  }
}
