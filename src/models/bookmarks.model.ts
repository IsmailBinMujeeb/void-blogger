import mongoose, { Schema, Document } from "mongoose";

export interface IBookmark extends Document {
  article_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
}

const bookmarkSchema = new Schema<IBookmark>(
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
  },
  { timestamps: true },
);

export default mongoose.models.Bookmark ||
  mongoose.model<IBookmark>("Bookmark", bookmarkSchema);
