# Tasks: 摸鱼多平台热搜聚合站

**Feature**: `001-moyu-trends-aggregator`  
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)  
**Branch contract**: 规划分支 `main`，合并目标 `main`（`branch_matches_target: true`）

**Amendment（spec 修订）**：不再集成**虎嗅、NGA、V2EX**；各信息区块须展示**对应平台图标**（FR-016）。

## Subtask index（执行顺序）

| ID | 描述 |
|----|------|
| T001 | 在 `apps/web`（或仓库根约定路径）搭建 Next.js App Router + TypeScript 工程骨架 |
| T002 | 实现 `lib/sources/types.ts`：`TrendItem`、`BlockState`、`SourceConfig` 与校验辅助函数 |
| T003 | 实现 `lib/cache/ttl-cache.ts`：TTL、`get/set`、in-flight 请求合并 |
| T004 | 实现 `lib/ratelimit/per-source.ts`：最小间隔、连续失败指数退避、`nextAllowedAt` |
| T005 | 实现 `lib/sources/registry.ts`：注册全部来源 id、展示名、adapter 键、默认间隔与 TTL（**不含** `nga` / `v2ex` / 虎嗅） |
| T006 | 实现 `GET /api/health` |
| T007 | 实现 `GET /api/feed` 编排：`Promise.allSettled`、合并缓存与频控、返回 `FeedResponse` 形状 |
| T008 | 实现 `lib/sources/hn.ts`：Firebase 官方榜单 API |
| T009 | 实现 `lib/sources/github.ts`：`@octokit/rest` + 官方 API 语义近似 Trending，附 `dataSourceNote` |
| T010 | 实现 `lib/sources/rss.ts`：通用 RSS 拉取与字段映射为 `TrendItem` |
| T011 | 配置**掘金、36氪** RSS（或文档化 URL），接入 registry；**不配置虎嗅** |
| T012 | 将 HN、GitHub、RSS 来源接入 orchestrator 并验证 `/api/feed` |
| T013 | 实现 `lib/sources/weibo.ts`（公开接口或合规降级策略） |
| T014 | 实现 `lib/sources/zhihu.ts` |
| T015 | 实现 `lib/sources/bilibili.ts` |
| T016 | 移除或禁用代码路径中的 **NGA / V2EX / 虎嗅** adapter、registry 项与环境配置，确保构建与运行无残留引用 |
| T017 | 实现首页分块布局与全局样式（简洁、区块清晰） |
| T018 | 实现 `components/blocks/TrendBlock.tsx`：标题、**平台图标（FR-016）**、状态、列表、错误/空态 |
| T019 | [P] 准备各启用来源的图标资源（`public/` 或内联 SVG）及与 `sourceId` 的映射，保证可辨识与布局一致 |
| T020 | 客户端拉取 `/api/feed`，展示全部区块 |
| T021 | 实现全局刷新与区块刷新；尊重冷却（展示倒计时或禁用按钮） |
| T022 | 外链 `target=_blank` + `rel="noopener noreferrer"` |
| T023 | 根目录与 `apps/web` README：安装、`.env.example`、`pnpm dev` |
| T024 | Vitest：缓存与频控核心单测（可选但推荐） |
| T025 | 对照 [contracts/openapi.yaml](./contracts/openapi.yaml) 核对响应字段 |

---

## WP01 — Next.js 骨架与聚合 API 核心

**Goal**: 可运行的 Next 应用、`/api/health` 与 `/api/feed` 编排骨架、缓存与频控内核、来源注册表（adapter 可先返回空数组）；registry **不包含**已废弃来源 id。  
**Independent Test**: `pnpm dev` 可启动，`/api/health` 200，`/api/feed` 返回与各注册来源一致的结构。  
**Prompt file**: [tasks/WP01-nextjs-scaffold-core-apis.md](./tasks/WP01-nextjs-scaffold-core-apis.md)  
**Requirement Refs**: FR-001, FR-002, FR-004, FR-006～FR-010, FR-011～FR-014, FR-016（数据结构侧为后续图标预留 `sourceId` 一致性）, NFR-001～NFR-010, C-001～C-006

### Included Subtasks

- [ ] T001
- [ ] T002
- [ ] T003
- [ ] T004
- [ ] T005
- [ ] T006
- [ ] T007

### Implementation sketch

1. `create-next-app` 或等价，启用 `src` 目录与 App Router。
2. 纯函数优先：缓存与频控便于单测。
3. `/api/feed` 对每个 `SourceConfig` 调用 `fetchBlock(sourceId)`；**注册表枚举不包含** `nga`、`v2ex`、虎嗅对应 id。

### Parallel Opportunities

- T002～T004 在目录存在后可部分并行。

### Dependencies

- 无（起点 WP）。

### Risks & Mitigations

- Next 15 与 14 差异；统一 Node 20 LTS。

**Estimated prompt**: ~380 lines

---

## WP02 — Hacker News、GitHub、RSS（掘金 / 36氪）

**Goal**: 三类稳定通道接入并完成与 orchestrator 联调；**不含虎嗅 RSS**。  
**Independent Test**: `/api/feed` 中 `hn`、`github`、掘金与 36氪 区块返回 `ok` 或合规 `error/empty`。  
**Prompt file**: [tasks/WP02-hn-github-rss-sources.md](./tasks/WP02-hn-github-rss-sources.md)  
**Requirement Refs**: FR-011, FR-012, FR-013, FR-014, FR-015（移除落实由 WP03 T016 配合）, NFR-002～NFR-005, C-005

### Included Subtasks

- [ ] T008
- [ ] T009
- [ ] T010
- [ ] T011
- [ ] T012

### Implementation sketch

- HN：`topstories` + `item` 批量限制条数。
- GitHub：遵守 rate limit，处理 `403/429` + `Retry-After`。
- RSS：仅 **掘金、36氪**；超时与解析失败时区块级 `error`。

### Dependencies

- Depends on **WP01**.

### Risks & Mitigations

- RSS URL 变更；GitHub 匿名限额低 → 文档说明 `GITHUB_TOKEN`。

**Estimated prompt**: ~400 lines

---

## WP03 — 国内与社区来源适配器（微博 / 知乎 / B站）及废弃来源清理

**Goal**: 三块独立 adapter，失败隔离；**从代码与配置中移除 NGA、V2EX、虎嗅**（满足 FR-003/FR-005/FR-015 之「不再集成」）。  
**Independent Test**: 无对已移除来源的网络请求；registry 与 UI 枚举均不含上述来源。  
**Prompt file**: [tasks/WP03-domestic-platform-adapters.md](./tasks/WP03-domestic-platform-adapters.md)  
**Requirement Refs**: FR-001, FR-002, FR-004, FR-003, FR-005, FR-015, C-001, C-005, NFR-009

### Included Subtasks

- [ ] T013
- [ ] T014
- [ ] T015
- [ ] T016

### Implementation sketch

- 每文件一来源；删除或注释隔离 `nga.ts`、`v2ex.ts`、虎嗅 RSS 配置。
- T016：全仓搜索 `nga`/`v2ex`/虎嗅 域名与 id，清理测试数据与文档中的过时示例。

### Dependencies

- Depends on **WP01**；与 **WP02** 可并行（均依赖 WP01）。

### Risks & Mitigations

- 反爬与页面改版；优先公开 JSON/RSS。

**Estimated prompt**: ~420 lines

---

## WP04 — 仪表盘 UI（分块、平台图标、刷新、外链）

**Goal**: 满足 FR-006～FR-009 与 **FR-016**（区块标题区展示可辨识平台图标）。  
**Independent Test**: 肉眼可区分各区块来源；刷新与外链行为符合 spec。  
**Prompt file**: [tasks/WP04-dashboard-ui-blocks.md](./tasks/WP04-dashboard-ui-blocks.md)  
**Requirement Refs**: FR-006, FR-007, FR-008, FR-009, FR-016, NFR-001

### Included Subtasks

- [ ] T017
- [ ] T018
- [ ] T019
- [ ] T020
- [ ] T021
- [ ] T022

### Implementation sketch

- `TrendBlock` 标题行：**图标 + 来源名称**；图标与 `sourceId` 一一对应。
- T019 可与 T018 分工：资源与映射独立提交便于审查。

### Dependencies

- Depends on **WP02** 与 **WP03**（数据与来源列表就绪后联调）。

### Risks & Mitigations

- 商标与品牌使用 → 优先简单几何/首字母风格或官方允许之 favicon 类资源，文档中说明。

**Estimated prompt**: ~420 lines

---

## WP05 — 文档、测试与契约对齐

**Goal**: 可复现的本地启动路径、核心单测、OpenAPI 一致性；README 与 quickstart **不**再描述虎嗅/NGA/V2EX。  
**Independent Test**: 新贡献者仅按文档可跑通；契约抽检通过。  
**Prompt file**: [tasks/WP05-docs-tests-contract-alignment.md](./tasks/WP05-docs-tests-contract-alignment.md)  
**Requirement Refs**: FR-010, NFR-008, C-002

### Included Subtasks

- [ ] T023
- [ ] T024
- [ ] T025

### Dependencies

- Depends on **WP04**.

**Estimated prompt**: ~280 lines

---

## Parallelization

- **WP02** 与 **WP03** 在 WP01 完成后可并行。
- **WP04** 等待 WP02 + WP03。

## MVP 建议

完成 **WP01 → WP02（HN+GitHub+RSS 最小）→ WP04（含图标）** 即可演示；国内三源在 WP03 迭代。

## Requirements Coverage Summary

| Requirement ID | Covered By Work Package(s) |
|----------------|----------------------------|
| FR-001 | WP03 |
| FR-002 | WP03 |
| FR-003（已移除） | WP03（T016） |
| FR-004 | WP03 |
| FR-005（已移除） | WP03（T016） |
| FR-006 | WP04 |
| FR-007 | WP04 |
| FR-008 | WP04 |
| FR-009 | WP04 |
| FR-010 | WP05 |
| FR-011 | WP02 |
| FR-012 | WP02 |
| FR-013 | WP02 |
| FR-014 | WP02 |
| FR-015（已移除） | WP02（配置不含虎嗅）、WP03（T016） |
| FR-016 | WP04 |
| NFR-001～NFR-010 | WP01（核心频控/缓存）、WP02～WP05 |
| C-001～C-006 | WP01～WP05 |

---

## Subtask Index (Reference)

| Subtask ID | Summary | Work Package |
|------------|---------|--------------|
| T001–T007 | 骨架、缓存、频控、feed、registry | WP01 |
| T008–T012 | HN、GitHub、RSS（掘金/36氪） | WP02 |
| T013–T016 | 微博、知乎、B站、废弃来源清理 | WP03 |
| T017–T022 | 布局、TrendBlock+图标、刷新、外链 | WP04 |
| T023–T025 | 文档、测试、契约 | WP05 |

<!-- status-model:start -->
## Canonical Status (Generated)
- WP01: approved
- WP02: done
- WP03: approved
- WP04: approved
- WP05: approved
<!-- status-model:end -->
