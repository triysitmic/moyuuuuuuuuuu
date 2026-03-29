# Implementation Plan: Legacy Source Removal and Platform Icons

**Branch**: `main` | **Date**: 2026-03-30 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `kitty-specs/002-legacy-sources-removal-platform-icons/spec.md`

## Summary

在既有 **Next.js（`apps/web`）** 聚合站上：**(1)** 从注册表、数据层与 UI 中**彻底移除** NGA、虎嗅、V2EX（移除 `registry` 条目、删除或停用对应 adapter 文件、清理 `FEEDS` 与全仓引用）；**(2)** 在 **`TrendBlock` 区块标题**旁增加**统一视觉体系**下的平台标识（建议 **React 内联 SVG** 或小型组件 + **Tailwind** 色板），按 `sourceId` 映射，**不**使用各站官方 Logo；满足 FR-004～FR-007 与 NFR-001～NFR-004。

## Technical Context

| 维度 | 选择 |
|------|------|
| **Language/Version** | **TypeScript 5.x**；与现有 `apps/web` 一致 |
| **Primary Dependencies** | **Next.js 15 App Router**、**React 19**、**Tailwind CSS 3**；既有 `rss-parser`、`@octokit/rest` 仅随保留来源使用 |
| **Storage** | 不变：进程内 TTL 缓存，无新增持久化 |
| **Testing** | **Vitest**（registry、映射函数单元测试）；可选对区块标题快照测试 |
| **Target Platform** | 本机 **127.0.0.1** 与现有 dev 脚本一致 |
| **Project Type** | **Web** 单应用：`apps/web` |
| **Performance Goals** | 标识与标题同批渲染，无额外网络请求（满足 NFR-002）；首屏理解性保持与 spec NFR-001 一致 |
| **Constraints** | 移除后对外请求总量下降；不新增抓取域名（C-001）；标识资源随仓库分发（C-002） |
| **Scale/Scope** | 保留来源约 **7** 个区块；每平台 **一个** 映射条目，便于扩展（NFR-004） |

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**状态**：**跳过** — `.kittify/constitution/constitution.md` 不存在（`spec-kitty constitution context --action plan` 为 `mode: missing`）。

**再检（Phase 1 后）**：设计与 [spec.md](./spec.md) FR/C/NFR 一致；无新增违宪项。

## Project Structure

### Documentation (this feature)

```
kitty-specs/002-legacy-sources-removal-platform-icons/
├── plan.md              # 本文件
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   └── openapi.yaml     # Phase 1（契约版本说明，与 001 对齐结构）
├── spec.md
└── tasks.md             # 由 /spec-kitty.tasks 生成，非本命令产出
```

### Source Code（实现落点，相对仓库根）

```
apps/web/
├── src/
│   ├── components/
│   │   ├── trend-block.tsx          # 标题行：插入 PlatformMark + 保留 displayName 文本
│   │   └── platform-marks/          # 新建：按 sourceId 导出统一风格 SVG/组件（可选 index）
│   └── lib/
│       ├── sources/
│       │   ├── registry.ts          # 删除 nga / v2ex / huxiu 条目与 import
│       │   ├── config/feeds.ts      # 删除 huxiu FEED 常量（若仅虎嗅使用）
│       │   ├── nga.ts               # 删除文件或停止引用
│       │   └── v2ex.ts              # 删除文件或停止引用
│       └── ...                      # 全仓 grep 清理 id / 域名 / 测试夹具
```

**Structure Decision**：延续 **001** 单应用布局；**平台标识**放在 **presentation 层**（组件 + `sourceId` 映射），**不**进入 `BlockState` JSON，避免 API 膨胀与重复传输（契约见 [contracts/openapi.yaml](./contracts/openapi.yaml) 说明）。

## Complexity Tracking

*仅当宪章有违反且需解释时填写 — 当前无。*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |

## Phases

### Phase 0: Outline & Research

- 产出见 [research.md](./research.md)：移除范围、平台标识实现方式（内联 SVG + 设计 token）、与 a11y（`aria-hidden` + 可见标题）结论。
- **无** 未解决的 `[NEEDS CLARIFICATION]`。

### Phase 1: Design & Contracts

- [data-model.md](./data-model.md)：在 001 模型上增加 **PlatformMark 映射**概念；**Source** 枚举不再含 `nga`、`huxiu`、`v2ex`。
- [contracts/openapi.yaml](./contracts/openapi.yaml)：HTTP 契约与 001 同形；**版本与描述**标明 002（移除三来源；标识为客户端行为）。
- [quickstart.md](./quickstart.md)：验证步骤与 001 一致，补充「无三来源区块」与「标题旁标识」的冒烟检查。

### Agent Context

- 执行 `spec-kitty agent context update-context --feature 002-legacy-sources-removal-platform-icons --agent-type cursor` 将 Tech Context 同步至 Cursor 上下文文件。

---

## Branch contract（repeat for downstream）

- **规划开始时当前分支**：`main`
- **规划/基线分支**：`main`
- **完成后合并目标**：`main`
- **`branch_matches_target`**：`true`

## Next step

由用户显式执行 **`/spec-kitty.tasks`** 生成工作包与 `tasks.md`；本命令**不**生成 `tasks.md` 或 WP 文件。
