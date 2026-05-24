"use client";

import Link from "next/link";
import { useState } from "react";

import { PixelSprite } from "@/components/game/pixel-sprite";
import { ProofLightbox } from "@/components/game/proof-lightbox";
import type { ParticipantSummary } from "@/lib/types";
import { formatWeekKey } from "@/lib/week";

interface PlayerCardProps {
  summary: ParticipantSummary;
}

export function PlayerCard({ summary }: PlayerCardProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <>
      <article className="player-card">
        <div className="player-card-header">
          <div className="runner-tag">Rank #{summary.rank}</div>
          <PixelSprite avatarKey={summary.participant.avatarKey} pixelSize={7} />
          <div>
            <h3 className="player-card-title">{summary.participant.name}</h3>
            <p className="player-card-subtitle">
              {summary.participant.heightCm} cm • started at {summary.participant.startingWeight.toFixed(1)} kg
            </p>
          </div>
        </div>

        <div className="stat-grid">
          <div className="stat-box">
            <span className="stat-label">Current</span>
            <strong>{summary.currentWeight.toFixed(1)} kg</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">BMI Lost</span>
            <strong>{summary.bmiDelta.toFixed(2)}</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">% Lost</span>
            <strong>{summary.percentLost.toFixed(2)}%</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Current BMI</span>
            <strong>{summary.currentBmi.toFixed(2)}</strong>
          </div>
        </div>

        <div className="card-links">
          <Link className="text-link" href={`/participants/${summary.participant.id}`}>
            Open runner profile
          </Link>
        </div>

        <div className="history-shell">
          <div className="history-heading">
            <h4>Weekly weigh-ins</h4>
            <span>{summary.weighIns.length} logged</span>
          </div>

          {summary.weighIns.length === 0 ? (
            <p className="muted-copy">No proof photos yet. This runner still needs their first weekly check-in.</p>
          ) : (
            <div className="history-list">
              {summary.weighIns.map((weighIn) => (
                <div className="history-row" key={weighIn.id}>
                  <div>
                    <p className="history-week">{formatWeekKey(weighIn.weekKey)}</p>
                    <p className="history-weight">{weighIn.weight.toFixed(1)} kg</p>
                  </div>
                  <button
                    className="thumbnail-button"
                    onClick={() => setSelectedImage(weighIn.proofImagePath)}
                    type="button"
                  >
                    <img
                      alt={`${summary.participant.name} proof for ${formatWeekKey(weighIn.weekKey)}`}
                      className="proof-thumb"
                      src={weighIn.proofImagePath}
                    />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>

      {selectedImage ? (
        <ProofLightbox
          imageSrc={selectedImage}
          label={`${summary.participant.name} proof photo`}
          onClose={() => setSelectedImage(null)}
        />
      ) : null}
    </>
  );
}
