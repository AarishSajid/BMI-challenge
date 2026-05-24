import { z } from "zod";

import { avatarPresets } from "@/lib/avatar-presets";

const avatarKeys = avatarPresets.map((preset) => preset.key) as [string, ...string[]];

export const createParticipantSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(24, "Name must stay under 24 characters."),
  heightCm: z.coerce.number().min(120, "Height must be at least 120 cm.").max(250, "Height must be at most 250 cm."),
  startingWeight: z.coerce.number().min(30, "Weight must be at least 30 kg.").max(350, "Weight must be at most 350 kg."),
  avatarKey: z.enum(avatarKeys, "Choose a pixel runner."),
  editPin: z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, "PIN must be 4 to 8 digits."),
});

export const submitWeighInSchema = z.object({
  participantId: z.string().uuid("Pick a valid participant."),
  weight: z.coerce.number().min(30, "Weight must be at least 30 kg.").max(350, "Weight must be at most 350 kg."),
  editPin: z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, "PIN must be 4 to 8 digits."),
  proofFile: z
    .instanceof(File, { message: "Upload a proof photo." })
    .refine((file) => file.size > 0, "Upload a proof photo.")
    .refine((file) => file.type.startsWith("image/"), "Proof must be an image.")
    .refine((file) => file.size <= 6_000_000, "Proof image must be under 6 MB."),
});
