"use client";

import * as React from "react";
import { TrendBlock } from "@/components/trend-block";
import type { BlockState, FeedResponse } from "@/lib/sources/types";

function parseFeedResponse(data: unknown): FeedResponse {
  if (!data || typeof data !== "object") {
    throw new Error("响应格式无效");
  }
  const o = data as Record<string, unknown>;
  if (typeof o.generatedAt !== "string" || !Array.isArray(o.blocks)) {
    throw new Error("缺少 generatedAt 或 blocks");
  }
  return {
    generatedAt: o.generatedAt,
    blocks: o.blocks as BlockState[],
  };
}

function useDebouncedCallback<T extends unknown[]>(fn: (...args: T) => void, ms: number) {
  const t = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const fnRef = React.useRef(fn);
  fnRef.current = fn;

  return React.useCallback(
    (...args: T) => {
      if (t.current) clearTimeout(t.current);
      t.current = setTimeout(() => {
        t.current = null;
        fnRef.current(...args);
      }, ms);
    },
    [ms],
  );
}

export function Dashboard() {
  const [feed, setFeed] = React.useState<FeedResponse | null>(null);
  const [pageError, setPageError] = React.useState<string | null>(null);
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [globalRefreshing, setGlobalRefreshing] = React.useState(false);
  const [refreshingIds, setRefreshingIds] = React.useState<Record<string, boolean>>({});

  const loadFeed = React.useCallback(async (forceRefresh: boolean) => {
    setPageError(null);
    const url = forceRefresh ? "/api/feed?refresh=true" : "/api/feed";
    const res = await fetch(url);
    const text = await res.text();
    let json: unknown;
    try {
      json = JSON.parse(text) as unknown;
    } catch {
      throw new Error("无法解析 JSON");
    }
    if (!res.ok) {
      throw new Error(typeof json === "object" && json && "error" in json ? String((json as { error: unknown }).error) : `HTTP ${res.status}`);
    }
    setFeed(parseFeedResponse(json));
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadFeed(false);
      } catch (e) {
        if (!cancelled) {
          setPageError(e instanceof Error ? e.message : "加载失败");
        }
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadFeed]);

  const runGlobalRefresh = React.useCallback(async () => {
    setGlobalRefreshing(true);
    try {
      await loadFeed(true);
    } catch (e) {
      setPageError(e instanceof Error ? e.message : "刷新失败");
    } finally {
      setGlobalRefreshing(false);
    }
  }, [loadFeed]);

  const debouncedGlobalRefresh = useDebouncedCallback(() => {
    void runGlobalRefresh();
  }, 800);

  const blockDebounceRef = React.useRef<Record<string, ReturnType<typeof setTimeout> | null>>({});

  const refreshBlock = React.useCallback((sourceId: string) => {
    const prev = blockDebounceRef.current[sourceId];
    if (prev) clearTimeout(prev);
    blockDebounceRef.current[sourceId] = setTimeout(() => {
      blockDebounceRef.current[sourceId] = null;
      void (async () => {
        setRefreshingIds((m) => ({ ...m, [sourceId]: true }));
        setPageError(null);
        try {
          const res = await fetch(`/api/feed/${encodeURIComponent(sourceId)}?refresh=true`);
          const text = await res.text();
          let json: unknown;
          try {
            json = JSON.parse(text) as unknown;
          } catch {
            throw new Error("无法解析 JSON");
          }
          if (!res.ok) {
            throw new Error("块刷新失败");
          }
          const block = json as BlockState;
          setFeed((prev) => {
            if (!prev) {
              return { generatedAt: new Date().toISOString(), blocks: [block] };
            }
            return {
              ...prev,
              blocks: prev.blocks.map((b) => (b.sourceId === sourceId ? block : b)),
            };
          });
        } catch (e) {
          setPageError(e instanceof Error ? e.message : "块刷新失败");
        } finally {
          setRefreshingIds((m) => {
            const next = { ...m };
            delete next[sourceId];
            return next;
          });
        }
      })();
    }, 400);
  }, []);

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zinc-100 to-zinc-200/80 dark:from-zinc-950 dark:to-zinc-900">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="mb-8 h-10 max-w-md animate-pulse rounded-xl bg-zinc-300/80 dark:bg-zinc-800" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl bg-white/60 shadow dark:bg-zinc-900/60"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-100 to-zinc-200/80 dark:from-zinc-950 dark:to-zinc-900">
      <header className="border-b border-zinc-200/80 bg-white/70 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              摸鱼热搜
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">本地聚合 · 点击标题新标签打开来源页</p>
          </div>
          <button
            type="button"
            onClick={() => debouncedGlobalRefresh()}
            disabled={globalRefreshing}
            aria-busy={globalRefreshing}
            className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            {globalRefreshing ? "全局刷新中…" : "全局刷新"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        {pageError ? (
          <div
            className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100"
            role="alert"
          >
            {pageError}
          </div>
        ) : null}

        {feed && feed.blocks.length === 0 ? (
          <p className="text-center text-sm text-zinc-500">暂无区块数据</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {feed?.blocks.map((block) => (
              <TrendBlock
                key={block.sourceId}
                block={block}
                isRefreshing={Boolean(refreshingIds[block.sourceId])}
                onRefresh={() => refreshBlock(block.sourceId)}
              />
            ))}
          </div>
        )}

        {feed ? (
          <p className="mt-8 text-center text-xs text-zinc-400 dark:text-zinc-500">
            页面生成 {new Date(feed.generatedAt).toLocaleString()}
          </p>
        ) : null}
      </main>
    </div>
  );
}
