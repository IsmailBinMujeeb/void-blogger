import mongoose, { ConnectionStates } from "mongoose";

const connection: { isConnected?: ConnectionStates, client?: mongoose.Mongoose } = {};

export async function connectDB(): Promise<mongoose.Mongoose> {
  try {
    if (connection.isConnected) {
        return connection.client!
    }

    const db = await mongoose.connect(process.env.MONGODB_URI || "");
    connection.isConnected = db.connections[0].readyState;
    console.log("DB Connected");
    return db;
  } catch (error) {
    console.log("Error while connecting db", error);
    process.exit(1);
  }
}
