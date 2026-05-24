import { createParticipantSchema, submitWeighInSchema } from "@/lib/validation";

describe("validation", () => {
  it("accepts a valid participant payload", () => {
    const result = createParticipantSchema.safeParse({
      name: "Aarish",
      heightCm: 178,
      startingWeight: 88.2,
      avatarKey: "blaze-runner",
      editPin: "1234",
    });

    expect(result.success).toBe(true);
  });

  it("rejects a short pin", () => {
    const result = createParticipantSchema.safeParse({
      name: "Aarish",
      heightCm: 178,
      startingWeight: 88.2,
      avatarKey: "blaze-runner",
      editPin: "12",
    });

    expect(result.success).toBe(false);
  });

  it("rejects non-image weigh-in proof", () => {
    const result = submitWeighInSchema.safeParse({
      participantId: "11111111-1111-1111-1111-111111111111",
      weight: 82.4,
      editPin: "1234",
      proofFile: new File(["bad"], "proof.txt", { type: "text/plain" }),
    });

    expect(result.success).toBe(false);
  });
});
