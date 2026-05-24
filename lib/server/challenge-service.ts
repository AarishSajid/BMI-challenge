import { compare, hash } from "bcryptjs";

import { getStorageMode } from "@/lib/env";
import { rankParticipants } from "@/lib/challenge";
import type { ChallengeDataSource } from "@/lib/server/data-source";
import { getChallengeStore } from "@/lib/server/store-factory";
import type {
  ChallengeSnapshot,
  CreateParticipantInput,
  ParticipantSummary,
  SubmitWeighInInput,
} from "@/lib/types";
import { createParticipantSchema, submitWeighInSchema } from "@/lib/validation";
import { getWeekKey } from "@/lib/week";

export class ChallengeError extends Error {
  constructor(
    message: string,
    readonly status: number = 400,
  ) {
    super(message);
    this.name = "ChallengeError";
  }
}

function normalizeIssueMessage(error: { issues?: { message: string }[] }): string {
  return error.issues?.[0]?.message ?? "Something went wrong.";
}

export async function getChallengeSnapshot(
  store: ChallengeDataSource = getChallengeStore(),
): Promise<ChallengeSnapshot> {
  const [participants, weighIns] = await Promise.all([store.getParticipants(), store.getWeighIns()]);
  const summaries = rankParticipants(participants, weighIns);

  return {
    summaries,
    participants,
    storageMode: getStorageMode(),
    generatedAt: new Date().toISOString(),
  };
}

export async function getParticipantProfile(
  participantId: string,
  store: ChallengeDataSource = getChallengeStore(),
): Promise<ParticipantSummary | null> {
  const snapshot = await getChallengeSnapshot(store);

  return snapshot.summaries.find((summary) => summary.participant.id === participantId) ?? null;
}

export async function createParticipantRecord(
  input: CreateParticipantInput,
  store: ChallengeDataSource = getChallengeStore(),
) {
  const parsed = createParticipantSchema.safeParse(input);

  if (!parsed.success) {
    throw new ChallengeError(normalizeIssueMessage(parsed.error));
  }

  const participant = await store.createParticipant({
    ...parsed.data,
    editPinHash: await hash(parsed.data.editPin, 10),
  });

  return participant;
}

export async function submitWeeklyWeighIn(
  input: SubmitWeighInInput,
  store: ChallengeDataSource = getChallengeStore(),
) {
  const parsed = submitWeighInSchema.safeParse(input);

  if (!parsed.success) {
    throw new ChallengeError(normalizeIssueMessage(parsed.error));
  }

  const participant = await store.getParticipant(parsed.data.participantId);

  if (!participant) {
    throw new ChallengeError("Runner not found.", 404);
  }

  const pinMatches = await compare(parsed.data.editPin, participant.editPinHash);

  if (!pinMatches) {
    throw new ChallengeError("That PIN does not match this runner.", 401);
  }

  const weekKey = getWeekKey(input.submittedAt ?? new Date());
  const proofImagePath = await store.storeProofImage(parsed.data.proofFile, participant.id, weekKey);

  return store.upsertWeighIn({
    participantId: participant.id,
    weekKey,
    weight: parsed.data.weight,
    proofImagePath,
  });
}
