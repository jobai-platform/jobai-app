"use client";

type UserAvatarProps = {
  alt: string;
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClasses = {
  sm: "h-8 w-8 text-[10px]",
  md: "h-11 w-11 text-xs",
  lg: "h-20 w-20 text-xl",
} as const;

export function UserAvatar({ alt, name, src, size = "md", className = "" }: UserAvatarProps) {
  const initials = getInitials(name);
  const classes = `${sizeClasses[size]} ${className}`.trim();

  return (
    <span
      aria-label={alt}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-semibold text-muted-foreground ${classes}`}
      role="img"
    >
      {src ? (
        // Avatar URLs are user-provided storage URLs and cannot be known at build time.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          className="h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
          src={src}
        />
      ) : null}
      <span aria-hidden="true">{initials}</span>
    </span>
  );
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
