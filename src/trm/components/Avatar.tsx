import { useState } from "react";

/** A round avatar: the image when given and loadable, otherwise the name's first letter. */
export function Avatar({ name, src, size = 28 }: { name: string; src?: string | null; size?: number }) {
  const [failed, setFailed] = useState<string | null>(null);
  const art = ([...name].reduce((h, c) => h + c.charCodeAt(0), 0) % 6) + 1;
  if (src && failed !== src) {
    return (
      <img
        src={src}
        alt=""
        aria-hidden
        draggable={false}
        onError={() => setFailed(src)}
        className="flex-none rounded-full object-cover bg-[var(--group)]"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className="flex-none grid place-items-center rounded-full font-semibold text-[var(--ink-muted)]"
      style={{ width: size, height: size, fontSize: size * 0.4, background: `linear-gradient(145deg, var(--art-${art}), var(--art-${(art % 6) + 1}))` }}
    >
      {[...name][0]?.toUpperCase() ?? ""}
    </span>
  );
}
