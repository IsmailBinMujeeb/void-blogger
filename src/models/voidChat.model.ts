import mongoose, { Document, Schema } from "mongoose";

export type VoidChatRole = "user" | "assistant";

export interface IVoidChatMessage {
  role: VoidChatRole;
  content: string;
  model?: string;
  createdAt: Date;
}

export interface IVoidChat extends Document {
  user_id: string;
  messages: IVoidChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const voidChatMessageSchema = new Schema<IVoidChatMessage>(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const voidChatSchema = new Schema<IVoidChat>(
  {
    user_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    messages: {
      type: [voidChatMessageSchema],
      default: [],
    },
  },
  { timestamps: true, collection: "void_chats" },
);

export default mongoose.models.VoidChat ||
  mongoose.model<IVoidChat>("VoidChat", voidChatSchema);
