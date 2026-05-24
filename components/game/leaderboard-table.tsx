import Link from "next/link";

import { PixelSprite } from "@/components/game/pixel-sprite";
import type { ParticipantSummary } from "@/lib/types";

interface LeaderboardTableProps {
  summaries: ParticipantSummary[];
}

export function LeaderboardTable({ summaries }: LeaderboardTableProps) {
  if (summaries.length === 0) {
    return (
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="section-kicker">Leaderboard</p>
            <h2 className="panel-title">Waiting for the first challenger</h2>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Leaderboard</p>
          <h2 className="panel-title">Weekly rankings</h2>
        </div>
      </div>

      <div className="table-shell">
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Runner</th>
              <th>Start</th>
              <th>Current</th>
              <th>BMI Lost</th>
              <th>% Lost</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map((summary) => (
              <tr key={summary.participant.id}>
                <td>#{summary.rank}</td>
                <td>
                  <Link className="runner-link" href={`/participants/${summary.participant.id}`}>
                    <PixelSprite avatarKey={summary.participant.avatarKey} pixelSize={4} />
                    <span>{summary.participant.name}</span>
                  </Link>
                </td>
                <td>{summary.participant.startingWeight.toFixed(1)} kg</td>
                <td>{summary.currentWeight.toFixed(1)} kg</td>
                <td>{summary.bmiDelta.toFixed(2)}</td>
                <td>{summary.percentLost.toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
