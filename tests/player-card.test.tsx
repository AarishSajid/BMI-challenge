import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { PlayerCard } from "@/components/game/player-card";
import type { ParticipantSummary } from "@/lib/types";

const summary: ParticipantSummary = {
  participant: {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Aarish",
    heightCm: 180,
    startingWeight: 90,
    avatarKey: "blaze-runner",
    editPinHash: "hash",
    createdAt: "2026-05-20T00:00:00.000Z",
  },
  weighIns: [
    {
      id: "weigh-1",
      participantId: "11111111-1111-1111-1111-111111111111",
      weekKey: "2026-W21",
      weight: 88,
      proofImagePath: "/proof.png",
      createdAt: "2026-05-20T00:00:00.000Z",
      updatedAt: "2026-05-20T00:00:00.000Z",
    },
  ],
  latestWeighIn: {
    id: "weigh-1",
    participantId: "11111111-1111-1111-1111-111111111111",
    weekKey: "2026-W21",
    weight: 88,
    proofImagePath: "/proof.png",
    createdAt: "2026-05-20T00:00:00.000Z",
    updatedAt: "2026-05-20T00:00:00.000Z",
  },
  startingBmi: 27.78,
  currentBmi: 27.16,
  bmiDelta: 0.62,
  percentLost: 2.22,
  currentWeight: 88,
  rank: 1,
  progressPercent: 90,
};

describe("PlayerCard", () => {
  it("opens a modal when the proof thumbnail is clicked", async () => {
    const user = userEvent.setup();

    render(<PlayerCard summary={summary} />);

    await user.click(screen.getByRole("button"));

    expect(screen.getByRole("dialog", { name: "Aarish proof photo" })).toBeInTheDocument();
  });
});
