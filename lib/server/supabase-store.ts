import crypto from "node:crypto";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseConfig } from "@/lib/env";
import type { ChallengeDataSource } from "@/lib/server/data-source";
import type {
  Participant,
  PersistedParticipantInput,
  PersistedWeighInInput,
  WeighIn,
} from "@/lib/types";

function getFileExtension(file: File): string {
  const mimeExtension = file.type.split("/")[1];

  if (mimeExtension) {
    return mimeExtension.replace("jpeg", "jpg");
  }

  return "png";
}

export class SupabaseChallengeStore implements ChallengeDataSource {
  private readonly client;

  private readonly bucket;

  constructor() {
    const { url, serviceRoleKey, bucket } = getSupabaseConfig();
    this.client = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
      },
    });
    this.bucket = bucket;
  }

  async getParticipants(): Promise<Participant[]> {
    const { data, error } = await this.client
      .from("participants")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      heightCm: row.height_cm,
      startingWeight: row.starting_weight,
      avatarKey: row.avatar_key,
      editPinHash: row.edit_pin_hash,
      createdAt: row.created_at,
    }));
  }

  async getParticipant(id: string): Promise<Participant | null> {
    const { data, error } = await this.client
      .from("participants")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      heightCm: data.height_cm,
      startingWeight: data.starting_weight,
      avatarKey: data.avatar_key,
      editPinHash: data.edit_pin_hash,
      createdAt: data.created_at,
    };
  }

  async getWeighIns(): Promise<WeighIn[]> {
    const { data, error } = await this.client
      .from("weigh_ins")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? []).map((row) => ({
      id: row.id,
      participantId: row.participant_id,
      weekKey: row.week_key,
      weight: row.weight,
      proofImagePath: row.proof_image_path,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async createParticipant(input: PersistedParticipantInput): Promise<Participant> {
    const payload = {
      name: input.name,
      height_cm: input.heightCm,
      starting_weight: input.startingWeight,
      avatar_key: input.avatarKey,
      edit_pin_hash: input.editPinHash,
    };

    const { data, error } = await this.client
      .from("participants")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      id: data.id,
      name: data.name,
      heightCm: data.height_cm,
      startingWeight: data.starting_weight,
      avatarKey: data.avatar_key,
      editPinHash: data.edit_pin_hash,
      createdAt: data.created_at,
    };
  }

  async upsertWeighIn(input: PersistedWeighInInput): Promise<WeighIn> {
    const payload = {
      participant_id: input.participantId,
      week_key: input.weekKey,
      weight: input.weight,
      proof_image_path: input.proofImagePath,
    };

    const { data, error } = await this.client
      .from("weigh_ins")
      .upsert(payload, {
        onConflict: "participant_id,week_key",
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      id: data.id,
      participantId: data.participant_id,
      weekKey: data.week_key,
      weight: data.weight,
      proofImagePath: data.proof_image_path,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async storeProofImage(file: File, participantId: string, weekKey: string): Promise<string> {
    const filePath = `${participantId}/${weekKey}-${crypto.randomUUID()}.${getFileExtension(file)}`;
    const { error } = await this.client.storage
      .from(this.bucket)
      .upload(filePath, await file.arrayBuffer(), {
        contentType: file.type,
        upsert: true,
      });

    if (error) {
      throw new Error(error.message);
    }

    const { data } = this.client.storage.from(this.bucket).getPublicUrl(filePath);

    return data.publicUrl;
  }
}
