import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { notFound } from "next/navigation";

import { WeeklyWeighInForm } from "@/components/forms/weekly-weighin-form";
import { PlayerCard } from "@/components/game/player-card";
import { getChallengeSnapshot, getParticipantProfile } from "@/lib/server/challenge-service";

export const dynamic = "force-dynamic";

export default async function ParticipantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  noStore();
  const { id } = await params;
  const [profile, snapshot] = await Promise.all([getParticipantProfile(id), getChallengeSnapshot()]);

  if (!profile) {
    notFound();
  }

  return (
    <main className="page-shell">
      <section className="board-header panel">
        <div>
          <p className="section-kicker">Runner Profile</p>
          <h1 className="panel-title">{profile.participant.name}'s progress card</h1>
          <p className="muted-copy">
            Rank #{profile.rank} • current BMI {profile.currentBmi.toFixed(2)} • BMI lost{" "}
            {profile.bmiDelta.toFixed(2)}
          </p>
        </div>
        <Link className="text-link" href="/board">
          Back to leaderboard
        </Link>
      </section>

      <section className="forms-grid single-focus">
        <WeeklyWeighInForm
          initialParticipantId={profile.participant.id}
          participants={snapshot.participants}
        />
        <PlayerCard summary={profile} />
      </section>
    </main>
  );
}
