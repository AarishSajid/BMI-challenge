import { render, screen } from "@testing-library/react";

import { RaceTrack } from "@/components/game/race-track";
import type { ParticipantSummary } from "@/lib/types";

const summaries: ParticipantSummary[] = [
  {
    participant: {
      id: "11111111-1111-1111-1111-111111111111",
      name: "Aarish",
      heightCm: 180,
      startingWeight: 90,
      avatarKey: "blaze-runner",
      editPinHash: "hash",
      createdAt: "2026-05-20T00:00:00.000Z",
    },
    weighIns: [],
    latestWeighIn: null,
    startingBmi: 27.78,
    currentBmi: 25.9,
    bmiDelta: 1.88,
    percentLost: 6.67,
    currentWeight: 84,
    rank: 1,
    progressPercent: 92,
  },
];

describe("RaceTrack", () => {
  it("renders runners and stats", () => {
    render(<RaceTrack summaries={summaries} />);

    expect(screen.getByText("Aarish")).toBeInTheDocument();
    expect(screen.getByText("BMI -1.88")).toBeInTheDocument();
  });

  it("renders empty state when there are no summaries", () => {
    render(<RaceTrack summaries={[]} />);

    expect(screen.getByText("No runners on the track yet")).toBeInTheDocument();
  });
});
