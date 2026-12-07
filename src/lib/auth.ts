import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI!);

const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  trustedOrigins: [
    "https://void-1cxcikmuy-ismail-bin-mujeebs-projects.vercel.app",
  ],
  emailAndPassword: {
    enabled: true,
  },
  user: {
    changeEmail: {
      enabled: true,
      // There is no email provider wired up yet, so changes apply immediately
      // for unverified accounts instead of requiring a confirmation link.
      updateEmailWithoutVerification: true,
    },
  },
});
