export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <h1 className="text-2xl font-semibold tracking-tight">Moyu Dashboard</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md text-center">
        摸鱼多平台热搜聚合站 — UI 将在后续工作包接入{" "}
        <code className="rounded bg-zinc-200/80 dark:bg-zinc-800 px-1.5 py-0.5 text-xs">/api/feed</code>
      </p>
    </main>
  );
}
