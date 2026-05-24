import { NextResponse } from "next/server";

import { getParticipantProfile } from "@/lib/server/challenge-service";

export const dynamic = "force-dynamic";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const profile = await getParticipantProfile(id);

  if (!profile) {
    return NextResponse.json({ message: "Runner not found." }, { status: 404 });
  }

  return NextResponse.json(profile);
}
