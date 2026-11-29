import mongoose, { Schema, Document } from "mongoose";

export interface IFollower extends Document {
  followed_by: mongoose.Types.ObjectId;
  follows: mongoose.Types.ObjectId;
}

const followerSchema = new Schema<IFollower>(
  {
    followed_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    follows: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Follower ||
  mongoose.model<IFollower>("Follower", followerSchema);
