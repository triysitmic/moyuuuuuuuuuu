"use client";

/** Unified non-brand badges keyed by `sourceId` (spec 002). */
const STYLES: Record<
  string,
  { label: string; className: string }
> = {
  weibo: {
    label: "微",
    className:
      "bg-rose-100 text-rose-800 ring-1 ring-rose-200/80 dark:bg-rose-950/50 dark:text-rose-200 dark:ring-rose-800/60",
  },
  zhihu: {
    label: "知",
    className:
      "bg-sky-100 text-sky-900 ring-1 ring-sky-200/80 dark:bg-sky-950/50 dark:text-sky-100 dark:ring-sky-800/60",
  },
  bilibili: {
    label: "B",
    className:
      "bg-pink-100 text-pink-800 ring-1 ring-pink-200/80 dark:bg-pink-950/50 dark:text-pink-200 dark:ring-pink-800/60",
  },
  juejin: {
    label: "掘",
    className:
      "bg-amber-100 text-amber-900 ring-1 ring-amber-200/80 dark:bg-amber-950/50 dark:text-amber-100 dark:ring-amber-800/60",
  },
  github: {
    label: "GH",
    className:
      "bg-zinc-200 text-zinc-900 ring-1 ring-zinc-300/90 dark:bg-zinc-700 dark:text-zinc-100 dark:ring-zinc-600/80",
  },
  hn: {
    label: "HN",
    className:
      "bg-orange-100 text-orange-900 ring-1 ring-orange-200/80 dark:bg-orange-950/50 dark:text-orange-100 dark:ring-orange-800/60",
  },
  kr36: {
    label: "36",
    className:
      "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-100 dark:ring-emerald-800/60",
  },
};

export function PlatformMark({ sourceId }: { sourceId: string }) {
  const s = STYLES[sourceId];
  if (!s) return null;
  return (
    <span
      aria-hidden
      className={`inline-flex h-7 min-w-[1.75rem] shrink-0 items-center justify-center rounded-lg px-1 text-[11px] font-bold tabular-nums leading-none tracking-tight ${s.className}`}
    >
      {s.label}
    </span>
  );
}
