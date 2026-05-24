export interface Participant {
  id: string;
  name: string;
  heightCm: number;
  startingWeight: number;
  avatarKey: string;
  editPinHash: string;
  createdAt: string;
}

export interface WeighIn {
  id: string;
  participantId: string;
  weekKey: string;
  weight: number;
  proofImagePath: string;
  createdAt: string;
  updatedAt: string;
}

export interface ParticipantSummary {
  participant: Participant;
  weighIns: WeighIn[];
  latestWeighIn: WeighIn | null;
  startingBmi: number;
  currentBmi: number;
  bmiDelta: number;
  percentLost: number;
  currentWeight: number;
  rank: number;
  progressPercent: number;
}

export interface ChallengeSnapshot {
  summaries: ParticipantSummary[];
  participants: Participant[];
  storageMode: "local-demo" | "supabase";
  generatedAt: string;
}

export interface CreateParticipantInput {
  name: string;
  heightCm: number;
  startingWeight: number;
  avatarKey: string;
  editPin: string;
}

export interface SubmitWeighInInput {
  participantId: string;
  weight: number;
  editPin: string;
  proofFile: File;
  submittedAt?: Date;
}

export interface AvatarPreset {
  key: string;
  label: string;
  palette: Record<string, string>;
  art: string[];
}

export interface PersistedParticipantInput {
  name: string;
  heightCm: number;
  startingWeight: number;
  avatarKey: string;
  editPinHash: string;
}

export interface PersistedWeighInInput {
  participantId: string;
  weekKey: string;
  weight: number;
  proofImagePath: string;
}
