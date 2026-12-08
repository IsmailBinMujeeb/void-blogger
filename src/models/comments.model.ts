import mongoose, { Schema, Document } from "mongoose";

export const COMMENT_MAX_LENGTH = 2000;

export interface IComment extends Document {
  author_id: mongoose.Types.ObjectId;
  parent_id: mongoose.Types.ObjectId | null;
  article_id: mongoose.Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    author_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    parent_id: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
    article_id: {
      type: Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: COMMENT_MAX_LENGTH,
    },
  },
  { timestamps: true },
);

commentSchema.index({ article_id: 1, createdAt: 1 });
commentSchema.index({ parent_id: 1 });

export default mongoose.models.Comment ||
  mongoose.model<IComment>("Comment", commentSchema);
