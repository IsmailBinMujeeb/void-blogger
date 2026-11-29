import mongoose, { Schema, Document } from "mongoose";

export interface IArticleTag extends Document {
  article_id: mongoose.Types.ObjectId;
  tag_id: mongoose.Types.ObjectId;
}

const articleTagSchema = new Schema<IArticleTag>(
  {
    article_id: {
      type: Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },
    tag_id: {
      type: Schema.Types.ObjectId,
      ref: "Tag",
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.ArticleTag ||
  mongoose.model<IArticleTag>("ArticleTag", articleTagSchema);
