import { connectToDatabase } from "@/lib/mongodb";
import { handleApiError, jsonOk } from "@/lib/api";
import { assertRecruitmentOpen } from "@/lib/recruitment";

export async function GET() {
  try {
    await connectToDatabase();
    const gate = await assertRecruitmentOpen();
    return jsonOk({
      settings: gate.settings,
      acceptance: {
        allowed: gate.allowed,
        reason: gate.reason || null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
