"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import type { Participant } from "@/lib/types";

interface WeeklyWeighInFormProps {
  participants: Participant[];
  initialParticipantId?: string;
}

export function WeeklyWeighInForm({
  participants,
  initialParticipantId,
}: WeeklyWeighInFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fallbackParticipant = initialParticipantId ?? participants[0]?.id ?? "";
  const [selectedParticipantId, setSelectedParticipantId] = useState(fallbackParticipant);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();
  const isDisabled = participants.length === 0;

  useEffect(() => {
    setSelectedParticipantId(fallbackParticipant);
  }, [fallbackParticipant]);

  function handleSubmit(formData: FormData) {
    formData.set("participantId", selectedParticipantId);

    startTransition(async () => {
      const response = await fetch("/api/weigh-ins", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setIsError(true);
        setFeedback(result.message ?? "Could not submit weigh-in.");
        return;
      }

      setIsError(false);
      setFeedback("Weekly weigh-in locked in. The race board has been updated.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      router.refresh();
    });
  }

  return (
    <section className="panel form-card">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Weekly Check-In</p>
          <h2 className="panel-title">Submit a proof weigh-in</h2>
        </div>
      </div>

      <form action={handleSubmit} className="panel-form">
        <label className="field">
          <span className="field-label">Runner</span>
          <select
            disabled={isDisabled}
            name="participantId"
            onChange={(event) => setSelectedParticipantId(event.target.value)}
            value={selectedParticipantId}
          >
            {participants.length === 0 ? <option value="">Add a runner first</option> : null}
            {participants.map((participant) => (
              <option key={participant.id} value={participant.id}>
                {participant.name}
              </option>
            ))}
          </select>
        </label>

        <div className="two-up">
          <label className="field">
            <span className="field-label">Current weight (kg)</span>
            <input disabled={isDisabled} max={350} min={30} name="weight" placeholder="82.2" required step="0.1" type="number" />
          </label>

          <label className="field">
            <span className="field-label">Edit PIN</span>
            <input disabled={isDisabled} inputMode="numeric" maxLength={8} minLength={4} name="editPin" placeholder="Enter PIN" required type="password" />
          </label>
        </div>

        <label className="field">
          <span className="field-label">Proof photo</span>
          <input accept="image/*" disabled={isDisabled} name="proofFile" ref={fileInputRef} required type="file" />
        </label>

        <button className="arcade-button alt-button" disabled={isDisabled || isPending} type="submit">
          {isPending ? "Submitting..." : "Submit weekly weigh-in"}
        </button>

        {feedback ? (
          <p className={`form-feedback${isError ? " is-error" : ""}`}>{feedback}</p>
        ) : null}
      </form>
    </section>
  );
}
