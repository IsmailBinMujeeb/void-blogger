import { JSONContent } from "@tiptap/core";
import mongoose, { Schema, Document } from "mongoose";

export interface IArticle extends Document {
  author_id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  content: JSONContent;
  excerpt: string;
  cover_image: string;
  status: "draft" | "published";
  is_published: boolean;
  published_at: Date | null;
  embeddings?: number[];
  embeddings_dimension?: number;
  embeddings_updated_at?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const articleSchema = new Schema<IArticle>(
  {
    author_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      min: 5,
      max: 255,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: Schema.Types.Mixed,
      required: true,
    },
    excerpt: {
      type: String,
      required: true,
    },
    cover_image: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    is_published: {
      type: Boolean,
      default: false,
    },
    published_at: {
      type: Date,
      default: null,
    },
    embeddings: {
      type: [Number],
      default: undefined,
      select: false,
    },
    embeddings_dimension: {
      type: Number,
      default: null,
    },
    embeddings_updated_at: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Article ||
  mongoose.model<IArticle>("Article", articleSchema);
