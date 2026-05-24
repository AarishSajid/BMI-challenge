import { hasSupabaseConfig } from "@/lib/env";
import type { ChallengeDataSource } from "@/lib/server/data-source";
import { LocalChallengeStore } from "@/lib/server/local-store";
import { SupabaseChallengeStore } from "@/lib/server/supabase-store";

export function getChallengeStore(): ChallengeDataSource {
  if (hasSupabaseConfig()) {
    return new SupabaseChallengeStore();
  }

  return new LocalChallengeStore();
}
