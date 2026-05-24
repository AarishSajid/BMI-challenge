"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { PixelSprite } from "@/components/game/pixel-sprite";
import { avatarPresets } from "@/lib/avatar-presets";

export function CreateParticipantForm() {
  const router = useRouter();
  const defaultAvatar = avatarPresets[0]?.key ?? "";
  const [selectedAvatar, setSelectedAvatar] = useState(defaultAvatar);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    const payload = {
      name: String(formData.get("name") ?? ""),
      heightCm: Number(formData.get("heightCm") ?? 0),
      startingWeight: Number(formData.get("startingWeight") ?? 0),
      avatarKey: selectedAvatar,
      editPin: String(formData.get("editPin") ?? ""),
    };

    startTransition(async () => {
      const response = await fetch("/api/participants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setIsError(true);
        setFeedback(result.message ?? "Could not create runner.");
        return;
      }

      setIsError(false);
      setFeedback("Runner created. They are officially in the race.");
      router.refresh();
    });
  }

  return (
    <section className="panel form-card">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">New Runner</p>
          <h2 className="panel-title">Join the summer challenge</h2>
        </div>
      </div>

      <form
        action={handleSubmit}
        className="panel-form"
      >
        <label className="field">
          <span className="field-label">Name</span>
          <input maxLength={24} minLength={2} name="name" placeholder="Aarish" required type="text" />
        </label>

        <div className="two-up">
          <label className="field">
            <span className="field-label">Height (cm)</span>
            <input max={250} min={120} name="heightCm" placeholder="178" required step="0.1" type="number" />
          </label>

          <label className="field">
            <span className="field-label">Starting weight (kg)</span>
            <input max={350} min={30} name="startingWeight" placeholder="84.5" required step="0.1" type="number" />
          </label>
        </div>

        <label className="field">
          <span className="field-label">Edit PIN</span>
          <input inputMode="numeric" maxLength={8} minLength={4} name="editPin" placeholder="4 to 8 digits" required type="password" />
        </label>

        <div className="field">
          <span className="field-label">Pick a pixel runner</span>
          <div className="avatar-grid">
            {avatarPresets.map((avatar) => {
              const isSelected = avatar.key === selectedAvatar;

              return (
                <button
                  className={`avatar-option${isSelected ? " is-selected" : ""}`}
                  key={avatar.key}
                  onClick={() => setSelectedAvatar(avatar.key)}
                  type="button"
                >
                  <PixelSprite avatarKey={avatar.key} pixelSize={5} />
                  <span>{avatar.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button className="arcade-button" disabled={isPending} type="submit">
          {isPending ? "Adding runner..." : "Add runner"}
        </button>

        {feedback ? (
          <p className={`form-feedback${isError ? " is-error" : ""}`}>{feedback}</p>
        ) : null}
      </form>
    </section>
  );
}
