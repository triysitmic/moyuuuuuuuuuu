# Research: Legacy Source Removal and Platform Icons

**Feature**: `002-legacy-sources-removal-platform-icons`  
**Date**: 2026-03-30

## 1. 移除 NGA / 虎嗅 / V2EX 的落点

| Decision | **从 `SOURCE_REGISTRY` 移除三条；删除 `nga.ts`、`v2ex.ts`；从 `feeds.ts` 移除 `huxiu` 及 `registry` 中虎嗅 RSS 行；全仓清理 import、测试与文档** |
|----------|----------------------------------------------------------------------------------------------------------------------|
| **Rationale** | 与 FR-001～FR-003 一致；当前代码中三来源集中在 `apps/web/src/lib/sources/registry.ts`、`config/feeds.ts` 与独立 adapter 文件（见仓库检索）。 |
| **Alternatives considered** | **仅 `enabled: false`**：仍保留代码路径与潜在请求，不满足「不再包含拉取」的验收；**保留空文件**：增加维护成本。 |

## 2. 平台标识（非官方 Logo）

| Decision | **统一体系：小型几何/字母缩写 SVG + Tailwind 主题色（`text-*` / `fill-*`），按 `sourceId` 查表渲染；组件内 `aria-hidden` + 保留 `h2` 文本标题** |
|----------|----------------------------------------------------------------------------------------------------------------------|
| **Rationale** | 满足用户选项 **B** 与 FR-006；无额外 HTTP 请求（NFR-002）；与现有 Tailwind 栈一致。 |
| **Alternatives considered** | **public/ 下 PNG 图标**：增加资源与缓存策略；**外链 CDN Logo**：违反 FR-006 与商标约束。 |

## 3. 可区分性与一致性

| Decision | **单一 `platform-marks.tsx`（或 `platform-marks/` 目录）集中维护 `Record<sourceId, Mark>`；新增来源时增一行映射** |
|----------|----------------------------------------------------------------------------------------------------------------------|
| **Rationale** | 映射 NFR-004；避免 `TrendBlock` 内 switch 膨胀。 |
| **Alternatives considered** | **每区块 props 传入 ReactNode**：调用方重复，易不一致。 |

## 4. API 与契约

| Decision | **`GET /api/feed` 响应结构不变**；`BlockState` **不**新增 `iconUrl` 字段；客户端用 `sourceId` 解析标识 |
|----------|----------------------------------------------------------------------------------------------------------------------|
| **Rationale** | 标识为纯展示；减少 BFF 与 OpenAPI 变更面。 |
| **Alternatives considered** | **服务端下发 `markKey`**：可扩展但本特性非必须，可后续迭代。 |

## 5. 与 001 规格的关系

| Decision | **001 的 `spec.md` 仍描述历史全量来源；002 为增量特性** — 实现以 **002/spec.md** 为权威，产品行为以移除三来源 + 标识为准 |
|----------|----------------------------------------------------------------------------------------------------------------------|
| **Rationale** | 避免在未改 001 文档的情况下产生歧义；plan 与实现指向 002。 |
