import type { Participant, ParticipantSummary, WeighIn } from "@/lib/types";

function roundToTwo(value: number): number {
  return Number(value.toFixed(2));
}

export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightMeters = heightCm / 100;

  return roundToTwo(weightKg / (heightMeters * heightMeters));
}

export function calculatePercentWeightLost(startingWeight: number, currentWeight: number): number {
  if (startingWeight <= 0) {
    return 0;
  }

  return roundToTwo(((startingWeight - currentWeight) / startingWeight) * 100);
}

export function sortWeighInsNewestFirst(weighIns: WeighIn[]): WeighIn[] {
  return [...weighIns].sort(
    (left, right) =>
      new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

export function buildParticipantSummary(participant: Participant, weighIns: WeighIn[]): ParticipantSummary {
  const sortedWeighIns = sortWeighInsNewestFirst(weighIns);
  const latestWeighIn = sortedWeighIns[0] ?? null;
  const currentWeight = latestWeighIn?.weight ?? participant.startingWeight;
  const startingBmi = calculateBmi(participant.startingWeight, participant.heightCm);
  const currentBmi = calculateBmi(currentWeight, participant.heightCm);
  const bmiDelta = roundToTwo(Math.max(0, startingBmi - currentBmi));
  const percentLost = roundToTwo(
    Math.max(0, calculatePercentWeightLost(participant.startingWeight, currentWeight)),
  );

  return {
    participant,
    weighIns: sortedWeighIns,
    latestWeighIn,
    startingBmi,
    currentBmi,
    bmiDelta,
    percentLost,
    currentWeight,
    rank: 0,
    progressPercent: 10,
  };
}

function compareSummaries(left: ParticipantSummary, right: ParticipantSummary): number {
  if (right.bmiDelta !== left.bmiDelta) {
    return right.bmiDelta - left.bmiDelta;
  }

  if (right.percentLost !== left.percentLost) {
    return right.percentLost - left.percentLost;
  }

  const leftUpdatedAt = left.latestWeighIn ? new Date(left.latestWeighIn.updatedAt).getTime() : 0;
  const rightUpdatedAt = right.latestWeighIn ? new Date(right.latestWeighIn.updatedAt).getTime() : 0;

  return rightUpdatedAt - leftUpdatedAt;
}

export function rankParticipants(participants: Participant[], weighIns: WeighIn[]): ParticipantSummary[] {
  const groupedWeighIns = new Map<string, WeighIn[]>();

  for (const weighIn of weighIns) {
    const current = groupedWeighIns.get(weighIn.participantId) ?? [];
    current.push(weighIn);
    groupedWeighIns.set(weighIn.participantId, current);
  }

  const summaries = participants.map((participant) =>
    buildParticipantSummary(participant, groupedWeighIns.get(participant.id) ?? []),
  );

  summaries.sort(compareSummaries);

  const leaderDelta = Math.max(...summaries.map((summary) => summary.bmiDelta), 0);

  return summaries.map((summary, index) => {
    const progressPercent =
      leaderDelta > 0
        ? Math.min(96, Math.max(12, roundToTwo((summary.bmiDelta / leaderDelta) * 92)))
        : Math.max(12, 80 - index * 8);

    return {
      ...summary,
      rank: index + 1,
      progressPercent,
    };
  });
}
