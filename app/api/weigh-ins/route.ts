import { NextResponse } from "next/server";

import { ChallengeError, submitWeeklyWeighIn } from "@/lib/server/challenge-service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const participantId = String(formData.get("participantId") ?? "");
    const weight = Number(formData.get("weight") ?? 0);
    const editPin = String(formData.get("editPin") ?? "");
    const proofFile = formData.get("proofFile");

    const weighIn = await submitWeeklyWeighIn({
      participantId,
      weight,
      editPin,
      proofFile: proofFile instanceof File ? proofFile : new File([], ""),
    });

    return NextResponse.json(weighIn, { status: 201 });
  } catch (error) {
    if (error instanceof ChallengeError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }

    return NextResponse.json({ message: "Unable to submit weigh-in." }, { status: 500 });
  }
}
