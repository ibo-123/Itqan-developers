import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const RecruitmentSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    title: {
      type: String,
      trim: true,
      default: "ITQAN DEVELOPERS First Selection",
    },
    description: {
      type: String,
      trim: true,
      default:
        "ITQAN DEVELOPERS is collecting first-selection applications from Muslim ASTU students with development knowledge and project experience.",
    },
    isOpen: { type: Boolean, default: true },
    opensAt: { type: Date, default: null },
    deadline: { type: Date, default: null },
    closeMessage: {
      type: String,
      trim: true,
      default:
        "Applications are currently closed. Follow ITQAN DEVELOPERS for the next recruitment update.",
    },
    maxSelectedApplicants: { type: Number, default: 50, min: 1 },
    announcement: {
      type: String,
      trim: true,
      default:
        "First-selection applications are open for Muslim ASTU students with development knowledge and project-building experience.",
    },
    stages: {
      type: [String],
      default: [
        "Application submitted",
        "Committee review",
        "First selection result",
      ],
    },
    statuses: {
      type: [String],
      default: ["submitted", "under_review", "accepted", "rejected"],
    },
  },
  { timestamps: true },
);

export type RecruitmentSettingsDocument = InferSchemaType<
  typeof RecruitmentSettingsSchema
> & {
  _id: mongoose.Types.ObjectId;
};

if (mongoose.models.RecruitmentSettings) {
  mongoose.deleteModel("RecruitmentSettings");
}

export const RecruitmentSettings: Model<RecruitmentSettingsDocument> =
  mongoose.model<RecruitmentSettingsDocument>(
    "RecruitmentSettings",
    RecruitmentSettingsSchema,
  );
