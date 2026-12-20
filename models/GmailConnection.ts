import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const GmailConnectionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    email: { type: String, required: true, lowercase: true, trim: true },
    refreshTokenEnc: { type: String, required: true },
    scope: { type: String, default: "" },
    connectedBy: { type: String, default: "" },
    connectedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export type GmailConnectionDocument = InferSchemaType<
  typeof GmailConnectionSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const GmailConnection: Model<GmailConnectionDocument> =
  mongoose.models.GmailConnection ||
  mongoose.model<GmailConnectionDocument>(
    "GmailConnection",
    GmailConnectionSchema,
  );
