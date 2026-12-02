"use client";

import { useEffect, useState } from "react";

type UserAvatarProps = {
  alt: string;
  name: string;
  src?: string | null;
  fallbackSeed?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClasses = {
  sm: "h-8 w-8 text-[10px]",
  md: "h-11 w-11 text-xs",
  lg: "h-20 w-20 text-xl",
} as const;

export function UserAvatar({
  alt,
  name,
  src,
  fallbackSeed = name,
  size = "md",
  className = "",
}: UserAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = getInitials(name);
  const fallbackSrc = buildFallbackAvatarUrl(fallbackSeed);
  const imageSrc = src || fallbackSrc;
  const classes = `${sizeClasses[size]} ${className}`.trim();

  useEffect(() => {
    setImageFailed(false);
  }, [src, fallbackSrc]);

  return (
    <span
      aria-label={alt}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-semibold text-muted-foreground ${classes}`}
      role="img"
    >
      {!imageFailed ? (
        // Avatar URLs are user-provided storage URLs and cannot be known at build time.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => {
            setImageFailed(true);
          }}
          src={imageSrc}
        />
      ) : null}
      {imageFailed ? <span aria-hidden="true">{initials}</span> : null}
    </span>
  );
}

export function buildFallbackAvatarUrl(seed: string) {
  const normalizedSeed = seed || "sovrum";
  const hash = hashSeed(normalizedSeed);
  const background = "#f0f0f0";
  const foreground = `hsl(${hash % 360} 58% 42%)`;
  const cells = [];

  for (let row = 0; row < 5; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      const bit = (hash >> (row * 3 + column)) & 1;
      if (!bit) continue;

      cells.push(`<rect x="${column}" y="${row}" width="1" height="1"/>`);
      if (column < 2) {
        cells.push(`<rect x="${4 - column}" y="${row}" width="1" height="1"/>`);
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 5"><rect width="5" height="5" fill="${background}"/><g fill="${foreground}">${cells.join("")}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function hashSeed(seed: string) {
  let hash = 2166136261;

  for (const character of seed) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "S";
}
