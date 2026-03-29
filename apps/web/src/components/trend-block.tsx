"use client";

import * as React from "react";
import { PlatformMark } from "@/components/platform-mark";
import type { BlockState, TrendItem } from "@/lib/sources/types";

function ItemRow({ item }: { item: TrendItem }) {
  return (
    <li className="border-b border-zinc-100/80 py-2 last:border-0 dark:border-zinc-800/80">
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm text-zinc-800 underline-offset-2 hover:text-teal-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-zinc-100 dark:hover:text-teal-300"
      >
        {typeof item.rank === "number" && item.rank > 0 ? (
          <span className="w-6 shrink-0 font-mono text-xs text-zinc-400 tabular-nums dark:text-zinc-500">
            {item.rank}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 break-words">{item.title}</span>
        {item.heat ? (
          <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">{item.heat}</span>
        ) : null}
      </a>
    </li>
  );
}

function BlockBody({
  block,
  isRefreshing,
}: {
  block: BlockState;
  isRefreshing: boolean;
}) {
  if (isRefreshing || block.status === "loading") {
    return (
      <div className="space-y-2 px-1 py-3" aria-busy="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-4 animate-pulse rounded bg-zinc-200/90 dark:bg-zinc-800/90"
            style={{ width: `${68 + (i % 4) * 8}%` }}
          />
        ))}
      </div>
    );
  }

  if (block.status === "error") {
    return (
      <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
        {block.errorMessage ?? "加载失败"}
      </p>
    );
  }

  if (block.status === "empty" || block.items.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {block.errorMessage && block.errorMessage !== "该来源已禁用"
          ? block.errorMessage
          : "暂无条目"}
      </p>
    );
  }

  return (
    <ul className="max-h-[min(28rem,55vh)] overflow-y-auto pr-1">
      {block.items.map((item) => (
        <ItemRow key={item.id} item={item} />
      ))}
    </ul>
  );
}

function CooldownBadge({ nextAllowedAt }: { nextAllowedAt: string | null | undefined }) {
  const [, setTick] = React.useState(0);

  React.useEffect(() => {
    if (!nextAllowedAt) return;
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [nextAllowedAt]);

  if (!nextAllowedAt) return null;
  const ms = new Date(nextAllowedAt).getTime() - Date.now();
  if (ms <= 0) return null;
  const sec = Math.ceil(ms / 1000);
  return (
    <span className="text-xs font-normal text-zinc-500 tabular-nums dark:text-zinc-400">
      冷却 {sec}s
    </span>
  );
}

export interface TrendBlockProps {
  block: BlockState;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function TrendBlock({ block, onRefresh, isRefreshing = false }: TrendBlockProps) {
  const busy = Boolean(isRefreshing);
  const nextAt = block.nextAllowedAt;
  const cooldownActive = nextAt ? new Date(nextAt).getTime() > Date.now() : false;
  const disableRefresh = busy || cooldownActive || !onRefresh;

  return (
    <section
      className="flex h-full flex-col rounded-2xl border border-zinc-200/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm dark:border-zinc-800/90 dark:bg-zinc-950/70"
      aria-labelledby={`block-title-${block.sourceId}`}
    >
      <header className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b border-zinc-100 pb-2 dark:border-zinc-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <PlatformMark sourceId={block.sourceId} />
            <h2
              id={`block-title-${block.sourceId}`}
              className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
            >
              {block.displayName}
            </h2>
          </div>
          {block.dataSourceNote ? (
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{block.dataSourceNote}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {onRefresh ? (
            <button
              type="button"
              onClick={() => onRefresh()}
              disabled={disableRefresh}
              aria-busy={busy}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-sm transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {busy ? "刷新中…" : "刷新"}
            </button>
          ) : null}
          <CooldownBadge nextAllowedAt={nextAt} />
        </div>
      </header>
      <BlockBody block={block} isRefreshing={busy} />
      {block.refreshedAt ? (
        <p className="mt-3 text-xs text-zinc-400 dark:text-zinc-500">
          更新 {new Date(block.refreshedAt).toLocaleString()}
        </p>
      ) : null}
    </section>
  );
}
