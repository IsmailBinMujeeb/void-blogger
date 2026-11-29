import mongoose, { Schema, Document } from "mongoose";

export interface IComment extends Document {
  author_id: mongoose.Types.ObjectId;
  parent_id: mongoose.Types.ObjectId;
  article_id: mongoose.Types.ObjectId;
  content: string;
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
      required: true,
    },
    article_id: {
      type: Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Comment ||
  mongoose.model<IComment>("Comment", commentSchema);
