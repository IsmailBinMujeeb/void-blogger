import mongoose, { Schema, Document } from "mongoose";

export type CommentVoteType = "upvote" | "downvote";

export interface ICommentVote extends Document {
  comment_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  vote_type: CommentVoteType;
}

const commentVoteSchema = new Schema<ICommentVote>(
  {
    comment_id: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      required: true,
    },
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vote_type: {
      type: String,
      enum: ["upvote", "downvote"],
      required: true,
    },
  },
  { timestamps: true },
);

commentVoteSchema.index({ comment_id: 1, user_id: 1 }, { unique: true });
commentVoteSchema.index({ comment_id: 1, vote_type: 1 });

export default mongoose.models.CommentVote ||
  mongoose.model<ICommentVote>("CommentVote", commentVoteSchema);
