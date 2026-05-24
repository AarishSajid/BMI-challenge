import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";

import { CreateParticipantForm } from "@/components/forms/create-participant-form";
import { WeeklyWeighInForm } from "@/components/forms/weekly-weighin-form";
import { LeaderboardTable } from "@/components/game/leaderboard-table";
import { PlayerCard } from "@/components/game/player-card";
import { RaceTrack } from "@/components/game/race-track";
import { getChallengeSnapshot } from "@/lib/server/challenge-service";

export const dynamic = "force-dynamic";

export default async function BoardPage() {
  noStore();
  const snapshot = await getChallengeSnapshot();

  return (
    <main className="page-shell">
      <section className="board-header panel">
        <div>
          <p className="section-kicker">Competition Board</p>
          <h1 className="panel-title">Weekly standings and proof-locked weigh-ins</h1>
          <p className="muted-copy">
            The winner is whoever drops the most BMI from their manual starting weight.
          </p>
        </div>

        <div className="header-actions">
          <span className="runner-tag">{snapshot.storageMode === "supabase" ? "Supabase live" : "Local demo mode"}</span>
          <Link className="text-link" href="/">
            Back to home
          </Link>
        </div>
      </section>

      <section className="forms-grid">
        <CreateParticipantForm />
        <WeeklyWeighInForm participants={snapshot.participants} />
      </section>

      <RaceTrack summaries={snapshot.summaries} />
      <LeaderboardTable summaries={snapshot.summaries} />

      <section className="cards-grid">
        {snapshot.summaries.length === 0 ? (
          <article className="panel">
            <p className="section-kicker">No history yet</p>
            <h2 className="panel-title">Add the first runner to start the challenge</h2>
          </article>
        ) : (
          snapshot.summaries.map((summary) => (
            <PlayerCard key={summary.participant.id} summary={summary} />
          ))
        )}
      </section>
    </main>
  );
}
