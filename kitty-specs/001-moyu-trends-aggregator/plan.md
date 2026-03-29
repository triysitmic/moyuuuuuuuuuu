# Implementation Plan: 摸鱼多平台热搜聚合站

**Branch**: `main` | **Date**: 2026-03-29 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `kitty-specs/001-moyu-trends-aggregator/spec.md`

## Summary

交付一个**本机运行的 Web 聚合站**：后端作为 **BFF（Backend for Frontend）** 统一拉取各平台热榜、执行**频控与缓存**，前端以**分块布局**展示各来源，支持区块级/全局刷新与外链跳转。技术选型以 **单仓库、单进程开发命令、易生成 OpenAPI 契约** 为优先，满足 spec 中 NFR-008 与 C-005 的稳定数据源策略。

## Technical Context

| 维度 | 选择 |
|------|------|
| **Language/Version** | TypeScript 5.x；运行时 **Node.js 20 LTS**（与本地工具链一致） |
| **Primary Dependencies** | **Next.js 14+（App Router）**、React 18；**HTTP 客户端**（`fetch` / undici）；**RSS 解析**（`rss-parser` 或等价）；**GitHub** 采用官方 **@octokit/rest**（可选 `GITHUB_TOKEN`）；**Hacker News** 使用官方 Firebase JSON API（`fetch`） |
| **Storage** | **无持久化数据库（v1）**；进程内 **TTL 缓存**（Map + 每来源 `expiresAt`）；可选落盘缓存（Out of scope for MVP unless needed） |
| **Testing** | **Vitest**（纯函数与 adapter 单元测试）；**Playwright**（可选 E2E，仅 smoke）；契约与 handler 对齐 OpenAPI |
| **Target Platform** | 本机 **localhost**；默认仅绑定 `127.0.0.1`（可配置） |
| **Project Type** | **Web**：Next.js 全栈（`app/api/*` Route Handlers + `app/page.tsx` UI） |
| **Performance Goals** | 首屏在本地网络下 **3s 内**可交互（与 NFR-001 一致）；单来源拉取失败不阻塞其他区块（并行 `Promise.allSettled`） |
| **Constraints** | 每来源最小间隔、并发上限、指数退避（NFR-002～NFR-010）；GitHub 遵守 `403`/`429` 与 `Retry-After`（C-006） |
| **Scale/Scope** | 单用户本地；约 **10 个区块**、每区块 **10～30 条**条目；无多租户 |

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**状态**：**跳过** — 仓库中不存在 `.kittify/constitution/constitution.md`（`spec-kitty constitution context --action plan` 返回 `mode: missing`）。无宪章冲突需裁决。

**再检（Phase 1 后）**：设计仍与 [spec.md](./spec.md) 中 C-001～C-006、FR-001～FR-015 一致；无新增违宪项。

## Project Structure

### Documentation (this feature)

```
kitty-specs/001-moyu-trends-aggregator/
├── plan.md              # 本文件
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   └── openapi.yaml     # Phase 1
├── spec.md
└── tasks.md             # 由 /spec-kitty.tasks 生成，非本命令产出
```

### Source Code（仓库根目录，建议落地路径）

```
apps/web/  （或仓库根下 `src/` 与 `app/`，二选一；以下为推荐）
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # 分块布局 + 全局刷新
│   └── api/
│       ├── health/route.ts
│       └── feed/route.ts        # 聚合或分块 JSON（见 contracts）
├── lib/
│   ├── cache/
│   │   └── ttl-cache.ts         # 按来源 TTL、合并并发请求
│   ├── ratelimit/
│   │   └── per-source.ts        # 最小间隔、冷却、退避
│   └── sources/
│       ├── types.ts             # TrendSource、TrendItem
│       ├── registry.ts          # 注册各 adapter
│       ├── hn.ts
│       ├── github.ts
│       ├── rss.ts               # 36氪 / 虎嗅 / 掘金等 Feed
│       └── ...                  # 微博/知乎/NGA/B站/V2EX 等独立实现
├── components/
│   └── blocks/
│       └── TrendBlock.tsx       # 单区块 UI + 状态
├── package.json
└── README.md
```

**Structure Decision**：采用 **Next.js 单应用**（Web + API 同仓），避免单独前端 dev server 与 CORS 配置，符合「最简单本地部署」；各来源在 `lib/sources/**` 以 **adapter** 实现，满足 `spec` 中 NFR-009 可维护性。

## Complexity Tracking

*仅当宪章有违反且需解释时填写 — 当前无。*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |

## Phases

### Phase 0: Outline & Research

- 产出见 [research.md](./research.md)：栈选型、各来源数据通道原则、频控与缓存策略、GitHub「Trending」与官方 API 语义差异说明。
- **无** 未解决的 `[NEEDS CLARIFICATION]`（宪章缺失不构成阻塞）。

### Phase 1: Design & Contracts

- [data-model.md](./data-model.md)：实体与校验规则。
- [contracts/openapi.yaml](./contracts/openapi.yaml)：HTTP 契约。
- [quickstart.md](./quickstart.md)：本地安装与启动、环境变量说明。

### Agent Context

- 执行 `spec-kitty agent context update-context --feature 001-moyu-trends-aggregator --agent-type cursor` 将 Tech Context 同步至 Cursor 上下文文件。

---

## Branch contract（repeat for downstream）

- **规划开始时当前分支**：`main`
- **规划/基线分支**：`main`
- **完成后合并目标**：`main`
- **`branch_matches_target`**：`true`

## Next step

由用户显式执行 **`/spec-kitty.tasks`** 生成工作包与 `tasks.md`；本命令**不**生成 `tasks.md` 或 WP 文件。
