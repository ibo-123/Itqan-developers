import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { APPLICATION_STATUSES } from "@/lib/validations/application";

const StatusHistorySchema = new Schema(
  {
    status: { type: String, required: true },
    note: { type: String, trim: true, default: "" },
    changedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    changedByName: { type: String, trim: true, default: "System" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const ProjectEntrySchema = new Schema(
  {
    githubRepoUrl: { type: String, trim: true, default: "" },
    deployedUrl: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const ApplicationSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    gender: {
      type: String,
      required: true,
      enum: ["male", "female"],
      index: true,
    },
    universityId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    department: { type: String, required: true, trim: true, maxlength: 100 },
    githubUrl: { type: String, trim: true, default: "" },
    portfolioUrl: { type: String, trim: true, default: "" },
    linkedinUrl: { type: String, trim: true, default: "" },
    telegramHandle: { type: String, trim: true, default: "" },
    skills: [{ type: String, trim: true }],
    timeCommitment: { type: String, required: true, trim: true },
    projects: { type: [ProjectEntrySchema], default: [] },
    aboutYourself: { type: String, trim: true, default: "" },
    skillsJourney: { type: String, trim: true, default: "" },
    workedInGroupProjects: { type: String, enum: ["yes", "no"], default: "no" },
    groupProjectDetails: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "submitted",
      index: true,
    },
    statusHistory: { type: [StatusHistorySchema], default: [] },
    trackingCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    internalNotes: { type: String, trim: true, default: "" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true },
);

ApplicationSchema.index({ department: 1, createdAt: 1 });
ApplicationSchema.index({ status: 1, createdAt: 1 });
ApplicationSchema.index({ skills: 1 });

export type ApplicationDocument = InferSchemaType<typeof ApplicationSchema> & {
  _id: mongoose.Types.ObjectId;
};

if (mongoose.models.Application) {
  mongoose.deleteModel("Application");
}

export const Application: Model<ApplicationDocument> = mongoose.model<ApplicationDocument>(
  "Application",
  ApplicationSchema,
);
