"use client";

import { useEffect, useState } from "react";

type Props = {
  src?: string | null;
  alt?: string;
  size?: number;
  rounded?: "sm" | "md";
};

const ROUNDED = {
  sm: "rounded-sm",
  md: "rounded-md",
};

/** Data Dragon image with a quiet empty square when the asset is missing. */
export function AssetIcon({ src, alt = "", size = 28, rounded = "sm" }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const shape = `${ROUNDED[rounded]} border border-[var(--border)] bg-[var(--bg)]`;

  if (!src || failed) {
    return (
      <span
        aria-hidden={alt === ""}
        className={`inline-block shrink-0 ${shape}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`shrink-0 object-cover ${shape}`}
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );
}
