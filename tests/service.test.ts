import { hash } from "bcryptjs";

import { getChallengeSnapshot, submitWeeklyWeighIn } from "@/lib/server/challenge-service";
import { InMemoryChallengeStore } from "@/lib/server/in-memory-store";

describe("challenge service integration", () => {
  it("creates and replaces the same week's weigh-in with the correct pin", async () => {
    const store = new InMemoryChallengeStore();
    const participant = await store.createParticipant({
      name: "Aarish",
      heightCm: 180,
      startingWeight: 90,
      avatarKey: "blaze-runner",
      editPinHash: await hash("1234", 10),
    });

    const first = await submitWeeklyWeighIn(
      {
        participantId: participant.id,
        weight: 88,
        editPin: "1234",
        proofFile: new File(["first"], "first.png", { type: "image/png" }),
        submittedAt: new Date("2026-05-20T00:00:00.000Z"),
      },
      store,
    );

    const replaced = await submitWeeklyWeighIn(
      {
        participantId: participant.id,
        weight: 86.5,
        editPin: "1234",
        proofFile: new File(["second"], "second.png", { type: "image/png" }),
        submittedAt: new Date("2026-05-21T00:00:00.000Z"),
      },
      store,
    );

    expect(first.id).toBe(replaced.id);
    expect(replaced.weight).toBe(86.5);
    expect((await store.getWeighIns()).length).toBe(1);
  });

  it("rejects a wrong pin", async () => {
    const store = new InMemoryChallengeStore();
    const participant = await store.createParticipant({
      name: "Aarish",
      heightCm: 180,
      startingWeight: 90,
      avatarKey: "blaze-runner",
      editPinHash: await hash("1234", 10),
    });

    await expect(
      submitWeeklyWeighIn(
        {
          participantId: participant.id,
          weight: 88,
          editPin: "9999",
          proofFile: new File(["proof"], "proof.png", { type: "image/png" }),
        },
        store,
      ),
    ).rejects.toThrow("That PIN does not match this runner.");
  });

  it("reorders the leaderboard after new weigh-ins", async () => {
    const store = new InMemoryChallengeStore();
    const [aarish, sam] = await Promise.all([
      store.createParticipant({
        name: "Aarish",
        heightCm: 180,
        startingWeight: 90,
        avatarKey: "blaze-runner",
        editPinHash: await hash("1234", 10),
      }),
      store.createParticipant({
        name: "Sam",
        heightCm: 170,
        startingWeight: 88,
        avatarKey: "mint-rogue",
        editPinHash: await hash("5678", 10),
      }),
    ]);

    await submitWeeklyWeighIn(
      {
        participantId: aarish.id,
        weight: 88.5,
        editPin: "1234",
        proofFile: new File(["proof"], "proof.png", { type: "image/png" }),
      },
      store,
    );
    await submitWeeklyWeighIn(
      {
        participantId: sam.id,
        weight: 80,
        editPin: "5678",
        proofFile: new File(["proof"], "proof.png", { type: "image/png" }),
      },
      store,
    );

    const snapshot = await getChallengeSnapshot(store);

    expect(snapshot.summaries[0]?.participant.name).toBe("Sam");
    expect(snapshot.summaries[1]?.participant.name).toBe("Aarish");
  });
});
