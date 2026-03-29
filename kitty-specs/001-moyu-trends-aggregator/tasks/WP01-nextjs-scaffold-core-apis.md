---
work_package_id: WP01
title: Next.js 骨架与聚合 API 核心
lane: "approved"
dependencies: []
requirement_refs:
- FR-007
- FR-010
planning_base_branch: main
merge_target_branch: main
branch_strategy: Planning artifacts for this feature were generated on main. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into main unless the human explicitly redirects the landing branch.
base_branch: main
base_commit: f345856f782bf35a9bfb9e5f70d15d9a3aa4c23c
created_at: '2026-03-29T15:26:36.103712+00:00'
subtasks: [T001, T002, T003, T004, T005, T006, T007]
agent: cursor
shell_pid: '61207'
reviewed_by: "triysitmic"
review_status: "approved"
history:
- at: '2026-03-29T15:22:12Z'
  action: created
  note: /spec-kitty.tasks generation
feature_slug: 001-moyu-trends-aggregator
---

# WP01 — Next.js 骨架与聚合 API 核心

## Objective

交付可 `pnpm dev` 启动的 Next.js（App Router）应用，包含：**类型与注册表**、**TTL 缓存 + in-flight 合并**、**按来源频控**、`GET /api/health`、以及 **`GET /api/feed` 编排骨架**（adapter 可返回空列表，但响应结构须符合 [contracts/openapi.yaml](../contracts/openapi.yaml)）。

## Context

- [plan.md](../plan.md) 技术选型：Node 20、Next.js、无 DB。
- [data-model.md](../data-model.md)：Source、TrendItem、BlockState、CacheEntry、RateLimitState。
- 合并目标分支：**main**（与 `planning_base_branch` 一致）。

## Implementation command

```bash
spec-kitty implement WP01
```

（无上游 WP 依赖。）

---

## Branch Strategy

- **规划基线**：`main`
- **最终合并目标**：`main`
- 若使用 worktree：从 `main` 检出；完成后合并回 `main`。

---

## Subtask T001 — Next.js 工程骨架

**Purpose**：建立 `apps/web`（或仓库根约定目录）下的 Next.js 14+ 项目，启用 TypeScript 与 App Router。

**Steps**：
1. 使用 `create-next-app@latest` 或 pnpm 等价，**不要**启用 Pages Router。
2. 设置 `package.json` 脚本：`dev`、`build`、`start`、`lint`（若启用 ESLint）。
3. 确认 `app/layout.tsx` 与 `app/page.tsx` 存在；首页可暂时占位「Moyu Dashboard」。
4. 在仓库根 `README.md` 或 `apps/web/README.md` 写一句指向后续 quickstart 的占位（WP05 会补全）。

**Validation**：
- [ ] `pnpm dev`（或 npm）可启动且无编译错误。
- [ ] 浏览器打开默认页可见占位 UI。

**Files**：`apps/web/**`（路径以实际脚手架为准）

---

## Subtask T002 — 类型与校验

**Purpose**：与 data-model 对齐的 TypeScript 类型与轻量运行时校验（至少校验 `TrendItem.url` 为合法 URL、`title` 非空）。

**Steps**：
1. 创建 `lib/sources/types.ts`：`SourceConfig`、`TrendItem`、`BlockState`、`FetchResult` 等。
2. 导出 `assertTrendItem(raw: unknown): TrendItem` 或 Zod schema（若引入 zod 需写入 package.json）。
3. 错误类型统一：如 `SourceFetchError` 含 `code` + `message`（用户可读）。

**Validation**：
- [ ] 类型可被 `registry` 与 Route Handlers 引用无循环依赖。

**Files**：`apps/web/lib/sources/types.ts`

---

## Subtask T003 — TTL 缓存与 in-flight 合并

**Purpose**：实现 [plan.md](../plan.md) 中的进程内缓存；同一 `sourceId` 并发请求只触发一次上游拉取。

**Steps**：
1. `lib/cache/ttl-cache.ts`：`get(key)` 若未过期返回 payload；`set(key, payload, ttlMs)`。
2. `inFlight: Map<string, Promise<TrendItem[]>>`：若已有进行中的 Promise，后续调用 `await` 同一 Promise。
3. 过期策略：Unix `expiresAt` 或与 `Date.now()` 比较。

**Validation**：
- [ ] 双并发 `fetch` 同一 key 只命中一次 adapter（可用单元测试或临时 log 验证）。

**Files**：`apps/web/lib/cache/ttl-cache.ts`

---

## Subtask T004 — 按来源频控

**Purpose**：满足 NFR-002、NFR-003、NFR-010：最小间隔、指数退避、`nextAllowedAt`。

**Steps**：
1. `lib/ratelimit/per-source.ts`：每 `sourceId` 维护 `lastSuccessAt`、`consecutiveFailures`。
2. `canAttempt(sourceId, minIntervalMs): { ok: boolean; retryAfterMs?: number }`。
3. 失败时：`consecutiveFailures++`，下次允许时间 = `baseCooldown * 2^n` 封顶（如最大 5 分钟，可配置）。
4. 成功时：清零失败计数、更新 `lastSuccessAt`。

**Validation**：
- [ ] 冷却期内调用返回 `ok: false` 与合理 `retryAfterMs`。

**Files**：`apps/web/lib/ratelimit/per-source.ts`

---

## Subtask T005 — 来源注册表

**Purpose**：集中配置全部来源 id、展示名、默认 `minIntervalMs`、`cacheTtlMs`、adapter 工厂键。**可先 stub**：adapter 返回 `[]` 或固定 `error` 消息。

**Steps**：
1. `lib/sources/registry.ts`：导出 `SOURCE_REGISTRY` 数组与 `getSourceConfig(id)`。
2. 覆盖 spec 中**当前启用**的区块 id（命名一致、小写短横线）：如 `weibo`, `zhihu`, `bilibili`, `juejin`, `github`, `hn`, `36kr`（**不含** `nga`, `v2ex`, `huxiu`，与 spec 修订一致）。
3. 每个来源关联 `adapter` 懒加载函数（动态 import 可选）。

**Validation**：
- [ ] `/api/feed` 能遍历 registry 并为每个来源产出一个 `BlockState`（即使 `items: []`）。

**Files**：`apps/web/lib/sources/registry.ts`

---

## Subtask T006 — GET /api/health

**Purpose**：健康检查，供 quickstart 与运维探活。

**Steps**：
1. `app/api/health/route.ts`：`GET` 返回 `{ status: 'ok', time: ISO8601 }`。
2. 与 OpenAPI 对齐字段名。

**Validation**：
- [ ] `curl http://127.0.0.1:PORT/api/health` 返回 200 JSON。

**Files**：`apps/web/app/api/health/route.ts`

---

## Subtask T007 — GET /api/feed 编排

**Purpose**：核心编排：`Promise.allSettled` 拉取各块，单块失败不影响其他块。

**Steps**：
1. `app/api/feed/route.ts`：读取可选 query `refresh`（boolean）。
2. 对 registry 中每个启用来源：先频控 → 缓存 → 调 adapter（WP01 可返回空）。
3. 响应体：`{ generatedAt, blocks: BlockState[] }`，字段与 OpenAPI 一致。
4. 若全局或单源在冷却且用户强制 refresh：返回 429 或块内 `status: error` + `nextAllowedAt`（择一策略并在代码注释说明）。

**Validation**：
- [ ] 模拟一源 throw，其余块仍为 `ok` 或 `empty`。
- [ ] 响应 JSON 可被 WP04 直接消费。

**Files**：`apps/web/app/api/feed/route.ts`

---

## Definition of Done

- [ ] 所有 Subtasks 验收项通过。
- [ ] 无未处理 `TODO` 阻塞 WP02（adapter 实现）。
- [ ] 代码可通过 `pnpm build`（或项目等价命令）。

## Risks

- Next App Router `route.ts` 运行时（Edge vs Node）：若 adapter 需 Node 库，在 route 配置 `runtime = 'nodejs'`。

## Reviewer guidance

重点查：频控与缓存是否**每来源隔离**；`/api/feed` 是否**绝不**因单源未捕获异常而 500 全页。

## Activity Log

- 2026-03-29T15:30:29Z – cursor – shell_pid=56677 – lane=doing – Assigned agent via workflow command
- 2026-03-29T15:44:10Z – cursor – shell_pid=56677 – lane=for_review – Ready for review: Next.js + /api/feed + cache/ratelimit
- 2026-03-29T15:45:07Z – cursor – shell_pid=61207 – lane=doing – Started review via workflow command
- 2026-03-29T15:45:48Z – cursor – shell_pid=61207 – lane=approved – Review passed: Next.js 15.2 + feed/health APIs, TTL cache + per-source rate limit, stub registry; merge前建议rebase到最新main
