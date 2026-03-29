# Tasks: 摸鱼多平台热搜聚合站

**Feature**: `001-moyu-trends-aggregator`  
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)  
**Branch contract**: 规划分支 `main`，合并目标 `main`（`branch_matches_target: true`）

## Subtask index（执行顺序）

| ID | 描述 |
|----|------|
| T001 | 在 `apps/web`（或仓库根约定路径）搭建 Next.js App Router + TypeScript 工程骨架 |
| T002 | 实现 `lib/sources/types.ts`：`TrendItem`、`BlockState`、`SourceConfig` 与校验辅助函数 |
| T003 | 实现 `lib/cache/ttl-cache.ts`：TTL、`get/set`、in-flight 请求合并 |
| T004 | 实现 `lib/ratelimit/per-source.ts`：最小间隔、连续失败指数退避、`nextAllowedAt` |
| T005 | 实现 `lib/sources/registry.ts`：注册全部来源 id、展示名、adapter 键、默认间隔与 TTL |
| T006 | 实现 `GET /api/health` |
| T007 | 实现 `GET /api/feed` 编排：`Promise.allSettled`、合并缓存与频控、返回 `FeedResponse` 形状 |
| T008 | 实现 `lib/sources/hn.ts`：Firebase 官方榜单 API |
| T009 | 实现 `lib/sources/github.ts`：`@octokit/rest` + 官方 API 语义近似 Trending，附 `dataSourceNote` |
| T010 | 实现 `lib/sources/rss.ts`：通用 RSS 拉取与字段映射为 `TrendItem` |
| T011 | 配置掘金 / 36氪 / 虎嗅 RSS（或文档化 URL），接入 registry |
| T012 | 将 HN、GitHub、RSS 来源接入 orchestrator 并验证 `/api/feed` |
| T013 | 实现 `lib/sources/weibo.ts`（公开接口或合规降级策略） |
| T014 | 实现 `lib/sources/zhihu.ts` |
| T015 | 实现 `lib/sources/nga.ts` |
| T016 | 实现 `lib/sources/bilibili.ts` |
| T017 | 实现 `lib/sources/v2ex.ts` |
| T018 | 实现首页分块布局与全局样式（简洁、区块清晰） |
| T019 | 实现 `components/blocks/TrendBlock.tsx`：标题、状态、列表、错误/空态 |
| T020 | 客户端拉取 `/api/feed`，展示全部区块 |
| T021 | 实现全局刷新与区块刷新；尊重冷却（展示倒计时或禁用按钮） |
| T022 | 外链 `target=_blank` + `rel="noopener noreferrer"` |
| T023 | 根目录与 `apps/web` README：安装、`.env.example`、`pnpm dev` |
| T024 | Vitest：缓存与频控核心单测（可选但推荐） |
| T025 | 对照 [contracts/openapi.yaml](./contracts/openapi.yaml) 核对响应字段 |

---

## WP01 — Next.js 骨架与聚合 API 核心

**目标**：可运行的 Next 应用、`/api/health` 与 `/api/feed` 编排骨架、缓存与频控内核、来源注册表（adapter 可先返回空数组）。  
**Depends on**: —  
**Estimated prompt**: ~380 lines

**Subtasks**: T001, T002, T003, T004, T005, T006, T007

**Implementation sketch**:
1. `create-next-app` 或等价，启用 `src` 目录与 App Router。
2. 纯函数优先：缓存与频控不写进 Route Handler 内部杂糅，便于单测。
3. `/api/feed` 对每个 `SourceConfig` 调用统一 `fetchBlock(sourceId)`，内部：频控检查 → 缓存命中 → adapter → 写入缓存。

**Risks**: Next 15 与 14 差异；统一用 LTS Node 20。

**Prompt file**: [tasks/WP01-nextjs-scaffold-core-apis.md](./tasks/WP01-nextjs-scaffold-core-apis.md)

---

## WP02 — Hacker News、GitHub、RSS（掘金 / 36氪 / 虎嗅）

**目标**：三类稳定通道接入并完成与 orchestrator 联调。  
**Depends on**: WP01  
**Estimated prompt**: ~420 lines

**Subtasks**: T008, T009, T010, T011, T012

**Implementation sketch**:
- HN：`topstories` + `item` 批量限制条数。
- GitHub：遵守 rate limit，处理 `403/429` + `Retry-After`；UI 文案说明与 Trending 页差异。
- RSS：超时、XML 解析失败时区块 `error` 不拖垮全局。

**Risks**: RSS URL 变更；GitHub 匿名限额低 → 文档说明 `GITHUB_TOKEN`。

**Prompt file**: [tasks/WP02-hn-github-rss-sources.md](./tasks/WP02-hn-github-rss-sources.md)

---

## WP03 — 国内与社区来源适配器（微博 / 知乎 / NGA / B站 / V2EX）

**目标**：五块独立 adapter，失败隔离，符合 C-001/C-005。  
**Depends on**: WP01  
**Estimated prompt**: ~450 lines

**Subtasks**: T013, T014, T015, T016, T017

**Implementation sketch**:
- 每文件一来源；禁止共享可变全局状态。
- 若某来源无稳定 JSON/RSS，默认 `status: error` + 用户可读说明，不静默崩溃。

**Risks**: 反爬与页面改版；优先找公开 JSON 端点或官方移动站 API（合规前提下）。

**Prompt file**: [tasks/WP03-domestic-platform-adapters.md](./tasks/WP03-domestic-platform-adapters.md)

---

## WP04 — 仪表盘 UI（分块、刷新、外链）

**目标**：满足 FR-006～FR-009 的可见交互与布局。  
**Depends on**: WP02, WP03  
**Estimated prompt**: ~400 lines

**Subtasks**: T018, T019, T020, T021, T022

**Implementation sketch**:
- 移动端可选简单响应式；首要是桌面摸鱼场景。
- 加载态与错误态与 spec AS-01～AS-04 对齐。

**Prompt file**: [tasks/WP04-dashboard-ui-blocks.md](./tasks/WP04-dashboard-ui-blocks.md)

---

## WP05 — 文档、测试与契约对齐

**目标**：可复现的本地启动路径、核心单测、OpenAPI 一致性。  
**Depends on**: WP04  
**Estimated prompt**: ~280 lines

**Subtasks**: T023, T024, T025

**Implementation sketch**:
- `quickstart.md` 与代码命令一致。
- Vitest 仅测纯函数（缓存/频控），避免 E2E 依赖外网。

**Prompt file**: [tasks/WP05-docs-tests-contract-alignment.md](./tasks/WP05-docs-tests-contract-alignment.md)

---

## Parallelization

- **WP02** 与 **WP03** 可在 WP01 完成后由不同执行者并行（均依赖 WP01，彼此无依赖）。
- **WP04** 需等待 WP02 + WP03 合并或同时存在于同一分支后再联调 UI。

## MVP 建议

完成 **WP01 → WP02（HN+GitHub 最小）→ WP04（仅展示已通来源）** 即可演示；全量五国内源在 WP03 迭代。

<!-- status-model:start -->
## Canonical Status (Generated)
- WP01: approved
- WP02: approved
- WP03: approved
- WP04: approved
- WP05: in_progress
<!-- status-model:end -->
