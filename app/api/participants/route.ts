import { NextResponse } from "next/server";

import { ChallengeError, createParticipantRecord, getChallengeSnapshot } from "@/lib/server/challenge-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getChallengeSnapshot();

  return NextResponse.json(snapshot);
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const participant = await createParticipantRecord(payload);

    return NextResponse.json(participant, { status: 201 });
  } catch (error) {
    if (error instanceof ChallengeError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }

    return NextResponse.json({ message: "Unable to create runner." }, { status: 500 });
  }
}
