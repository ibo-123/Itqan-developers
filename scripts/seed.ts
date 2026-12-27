import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { Admin } from "../models/Admin";
import { RecruitmentSettings } from "../models/RecruitmentSettings";

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");

  await mongoose.connect(uri);

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@itqan.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ItqanAdmin2026!";
  const adminName = process.env.SEED_ADMIN_NAME || "ITQAN Super Admin";






  
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Admin.create({
      name: adminName,
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: "super_admin",
      isActive: true,
    });
    console.log(`Created admin: ${adminEmail}`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  await RecruitmentSettings.findOneAndUpdate(
    { key: "default" },
    {
      $setOnInsert: {
        key: "default",
        title: "ITQAN DEVELOPERS First Selection",
        description:
          "ITQAN DEVELOPERS is collecting first-selection applications from Muslim ASTU students with development knowledge and project experience.",
        isOpen: true,
        opensAt: new Date(),
        maxSelectedApplicants: 50,
        announcement:
          "First-selection applications are open for Muslim ASTU students with development knowledge and project-building experience.",
        stages: [
          "Application submitted",
          "Committee review",
          "First selection result",
        ],
        statuses: ["submitted", "under_review", "accepted", "rejected"],
      },
    },
    { upsert: true, returnDocument: "after" },
  );
  console.log("Recruitment settings ready");

  await mongoose.disconnect();
  console.log("Seed complete");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
