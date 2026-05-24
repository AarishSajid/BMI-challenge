"use client";

import { useEffect, useEffectEvent } from "react";

interface ProofLightboxProps {
  imageSrc: string;
  label: string;
  onClose: () => void;
}

export function ProofLightbox({ imageSrc, label, onClose }: ProofLightboxProps) {
  const closeOnEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      onClose();
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [closeOnEscape]);

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        aria-label={label}
        className="modal-card"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <button className="modal-close" onClick={onClose} type="button">
          Close
        </button>
        <img alt={label} className="modal-image" src={imageSrc} />
      </div>
    </div>
  );
}
