import { connectToDatabase } from "@/lib/mongodb";
import { requireSession } from "@/lib/auth";
import { handleApiError, jsonOk } from "@/lib/api";
import { Application } from "@/models/Application";

export async function GET() {
  try {
    await requireSession(["super_admin", "admin", "reviewer"]);
    await connectToDatabase();

    const [
      totalApplications,
      submitted,
      underReview,
      accepted,
      rejected,
      byDepartment,
      byGender,
    ] = await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({ status: { $in: ["submitted", "pending"] } }),
      Application.countDocuments({ status: "under_review" }),
      Application.countDocuments({ status: "accepted" }),
      Application.countDocuments({ status: "rejected" }),
      Application.aggregate([
        {
          $group: {
            _id: "$department",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Application.aggregate([
        {
          $group: {
            _id: "$gender",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    return jsonOk({
      totalApplications,
      submitted,
      underReview,
      accepted,
      rejected,
      byDepartment: byDepartment.map((row) => ({
        department: row._id || "Unspecified",
        count: row.count,
      })),
      byGender: byGender.map((row) => ({
        gender: row._id || "Unspecified",
        count: row.count,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
