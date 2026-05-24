import { PixelSprite } from "@/components/game/pixel-sprite";
import type { ParticipantSummary } from "@/lib/types";

interface RaceTrackProps {
  summaries: ParticipantSummary[];
  compact?: boolean;
}

export function RaceTrack({ summaries, compact = false }: RaceTrackProps) {
  if (summaries.length === 0) {
    return (
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="section-kicker">Race Board</p>
            <h2 className="panel-title">No runners on the track yet</h2>
          </div>
        </div>
        <p className="muted-copy">
          Create the first profile and the summer race will kick off here.
        </p>
      </section>
    );
  }

  const visibleSummaries = compact ? summaries.slice(0, 4) : summaries;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Live Race</p>
          <h2 className="panel-title">Pixel runners battle for the biggest BMI drop</h2>
        </div>
        <div className="panel-pill">Weekly updates shift the lane order</div>
      </div>

      <div className="race-track">
        {visibleSummaries.map((summary) => (
          <article className="race-lane" key={summary.participant.id}>
            <div className="lane-header">
              <div>
                <p className="lane-rank">#{summary.rank}</p>
                <h3 className="lane-name">{summary.participant.name}</h3>
              </div>
              <div className="lane-stats">
                <span className="progress-chip">BMI -{summary.bmiDelta.toFixed(2)}</span>
                <span className="progress-chip alt">{summary.percentLost.toFixed(2)}% down</span>
              </div>
            </div>

            <div className="lane-rail" data-testid="race-lane">
              <div className="lane-grid" />
              <div className="finish-flag">
                <span>FINISH</span>
              </div>
              <div
                className="runner-token"
                style={{
                  left: `calc(${summary.progressPercent}% - 28px)`,
                }}
              >
                <PixelSprite avatarKey={summary.participant.avatarKey} pixelSize={compact ? 5 : 6} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
