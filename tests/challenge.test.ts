import { buildParticipantSummary, calculateBmi, calculatePercentWeightLost, rankParticipants } from "@/lib/challenge";
import type { Participant, WeighIn } from "@/lib/types";

const participant: Participant = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "Aarish",
  heightCm: 180,
  startingWeight: 90,
  avatarKey: "blaze-runner",
  editPinHash: "hash",
  createdAt: "2026-05-20T00:00:00.000Z",
};

describe("challenge calculations", () => {
  it("calculates BMI to two decimals", () => {
    expect(calculateBmi(90, 180)).toBe(27.78);
  });

  it("calculates percent weight lost", () => {
    expect(calculatePercentWeightLost(100, 90)).toBe(10);
  });

  it("builds a participant summary from the latest weigh-in", () => {
    const weighIns: WeighIn[] = [
      {
        id: "weigh-1",
        participantId: participant.id,
        weekKey: "2026-W21",
        weight: 87,
        proofImagePath: "/one.png",
        createdAt: "2026-05-20T00:00:00.000Z",
        updatedAt: "2026-05-20T00:00:00.000Z",
      },
      {
        id: "weigh-2",
        participantId: participant.id,
        weekKey: "2026-W22",
        weight: 85,
        proofImagePath: "/two.png",
        createdAt: "2026-05-27T00:00:00.000Z",
        updatedAt: "2026-05-27T00:00:00.000Z",
      },
    ];

    const summary = buildParticipantSummary(participant, weighIns);

    expect(summary.currentWeight).toBe(85);
    expect(summary.latestWeighIn?.weekKey).toBe("2026-W22");
    expect(summary.bmiDelta).toBeGreaterThan(0);
  });

  it("ranks participants by bmi delta, then percent lost, then most recent weigh-in", () => {
    const second: Participant = {
      ...participant,
      id: "22222222-2222-2222-2222-222222222222",
      name: "Sam",
      startingWeight: 100,
      avatarKey: "mint-rogue",
    };
    const third: Participant = {
      ...participant,
      id: "33333333-3333-3333-3333-333333333333",
      name: "Nina",
      startingWeight: 90,
      avatarKey: "star-knight",
    };

    const weighIns: WeighIn[] = [
      {
        id: "a1",
        participantId: participant.id,
        weekKey: "2026-W21",
        weight: 84,
        proofImagePath: "/a1.png",
        createdAt: "2026-05-21T00:00:00.000Z",
        updatedAt: "2026-05-21T00:00:00.000Z",
      },
      {
        id: "b1",
        participantId: second.id,
        weekKey: "2026-W21",
        weight: 93.3,
        proofImagePath: "/b1.png",
        createdAt: "2026-05-22T00:00:00.000Z",
        updatedAt: "2026-05-22T00:00:00.000Z",
      },
      {
        id: "c1",
        participantId: third.id,
        weekKey: "2026-W21",
        weight: 84,
        proofImagePath: "/c1.png",
        createdAt: "2026-05-23T00:00:00.000Z",
        updatedAt: "2026-05-23T00:00:00.000Z",
      },
    ];

    const ranked = rankParticipants([participant, second, third], weighIns);

    expect(ranked[0]?.participant.name).toBe("Sam");
    expect(ranked[1]?.participant.name).toBe("Nina");
    expect(ranked[2]?.participant.name).toBe("Aarish");
    expect(ranked[0]?.rank).toBe(1);
  });
});
