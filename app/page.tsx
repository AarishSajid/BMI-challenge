import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";

import { LeaderboardTable } from "@/components/game/leaderboard-table";
import { RaceTrack } from "@/components/game/race-track";
import { getChallengeSnapshot } from "@/lib/server/challenge-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  noStore();
  const snapshot = await getChallengeSnapshot();

  return (
    <main className="page-shell">
      <section className="hero-grid">
        <div className="hero-card">
          <p className="hero-kicker">Summer Challenge</p>
          <h1 className="hero-title">Race your friends in a pixel-powered BMI drop showdown</h1>
          <p className="hero-copy">
            Each player joins with a height, a starting weight, and a custom pixel avatar. Every
            week they upload a scale photo, update the leaderboard, and watch their runner sprint
            across the track.
          </p>

          <div className="hero-actions">
            <Link className="arcade-button" href="/board">
              Enter the race board
            </Link>
            <a className="text-link" href="#how-it-works">
              How it works
            </a>
          </div>

          <div className="support-banner">
            <span className="runner-tag">{snapshot.storageMode === "supabase" ? "Supabase live" : "Local demo mode"}</span>
            <p>
              {snapshot.storageMode === "supabase"
                ? "Proof photos and results are backed by Supabase."
                : "You can start testing right away without setting up Supabase yet."}
            </p>
          </div>
        </div>

        <RaceTrack compact summaries={snapshot.summaries} />
      </section>

      <section className="feature-grid" id="how-it-works">
        <article className="panel">
          <p className="section-kicker">Flow</p>
          <h2 className="panel-title">Simple enough for the whole group</h2>
          <div className="bullet-stack">
            <p>1. Add each friend once with name, height, starting weight, PIN, and a pixel sprite.</p>
            <p>2. Submit one proof weigh-in each week with a scale photo.</p>
            <p>3. The leaderboard reranks itself by BMI decrease and the race track moves.</p>
          </div>
        </article>

        <LeaderboardTable summaries={snapshot.summaries.slice(0, 5)} />
      </section>
    </main>
  );
}
