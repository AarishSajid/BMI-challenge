import crypto from "node:crypto";

import type { ChallengeDataSource } from "@/lib/server/data-source";
import type {
  Participant,
  PersistedParticipantInput,
  PersistedWeighInInput,
  WeighIn,
} from "@/lib/types";

export class InMemoryChallengeStore implements ChallengeDataSource {
  private participants: Participant[] = [];

  private weighIns: WeighIn[] = [];

  async getParticipants(): Promise<Participant[]> {
    return this.participants;
  }

  async getParticipant(id: string): Promise<Participant | null> {
    return this.participants.find((participant) => participant.id === id) ?? null;
  }

  async getWeighIns(): Promise<WeighIn[]> {
    return this.weighIns;
  }

  async createParticipant(input: PersistedParticipantInput): Promise<Participant> {
    const participant: Participant = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...input,
    };

    this.participants.push(participant);

    return participant;
  }

  async upsertWeighIn(input: PersistedWeighInInput): Promise<WeighIn> {
    const existing = this.weighIns.find(
      (weighIn) =>
        weighIn.participantId === input.participantId && weighIn.weekKey === input.weekKey,
    );
    const now = new Date().toISOString();

    if (existing) {
      existing.weight = input.weight;
      existing.proofImagePath = input.proofImagePath;
      existing.updatedAt = now;

      return existing;
    }

    const weighIn: WeighIn = {
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      ...input,
    };

    this.weighIns.push(weighIn);

    return weighIn;
  }

  async storeProofImage(file: File, participantId: string, weekKey: string): Promise<string> {
    return `memory://${participantId}/${weekKey}/${file.name}`;
  }
}
