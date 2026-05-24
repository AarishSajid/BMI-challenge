import clsx from "clsx";

import { avatarPresets } from "@/lib/avatar-presets";

interface PixelSpriteProps {
  avatarKey: string;
  pixelSize?: number;
  className?: string;
}

export function PixelSprite({
  avatarKey,
  pixelSize = 8,
  className,
}: PixelSpriteProps) {
  const preset = avatarPresets.find((candidate) => candidate.key === avatarKey) ?? avatarPresets[0];
  const columns = preset.art[0]?.length ?? 8;

  return (
    <div
      aria-label={preset.label}
      className={clsx("pixel-sprite", className)}
      style={{
        gridTemplateColumns: `repeat(${columns}, ${pixelSize}px)`,
      }}
    >
      {preset.art.flatMap((row, rowIndex) =>
        row.split("").map((cell, cellIndex) => (
          <span
            aria-hidden="true"
            className="pixel-cell"
            key={`${rowIndex}-${cellIndex}`}
            style={{
              width: pixelSize,
              height: pixelSize,
              backgroundColor: cell === "." ? "transparent" : preset.palette[cell] ?? "transparent",
            }}
          />
        )),
      )}
    </div>
  );
}
