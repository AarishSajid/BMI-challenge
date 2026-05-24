import type {
  Participant,
  PersistedParticipantInput,
  PersistedWeighInInput,
  WeighIn,
} from "@/lib/types";

export interface ChallengeDataSource {
  getParticipants(): Promise<Participant[]>;
  getParticipant(id: string): Promise<Participant | null>;
  getWeighIns(): Promise<WeighIn[]>;
  createParticipant(input: PersistedParticipantInput): Promise<Participant>;
  upsertWeighIn(input: PersistedWeighInInput): Promise<WeighIn>;
  storeProofImage(file: File, participantId: string, weekKey: string): Promise<string>;
}
