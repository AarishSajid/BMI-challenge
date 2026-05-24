import { NextResponse } from "next/server";

import { getChallengeSnapshot } from "@/lib/server/challenge-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getChallengeSnapshot();

  return NextResponse.json(snapshot);
}
