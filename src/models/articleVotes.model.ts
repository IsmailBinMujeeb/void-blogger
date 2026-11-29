import mongoose, { Schema, Document } from "mongoose";

export interface IArticleVote extends Document {
  article_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  vote_type: "upvote" | "downvote";
}

const articleVoteSchema = new Schema<IArticleVote>(
  {
    article_id: {
      type: Schema.Types.ObjectId,
      ref: "Article",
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
    },
  },
  { timestamps: true },
);

export default mongoose.models.ArticleVote ||
  mongoose.model<IArticleVote>("ArticleVote", articleVoteSchema);
