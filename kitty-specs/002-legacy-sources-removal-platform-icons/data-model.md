# Data Model: Legacy Source Removal and Platform Icons

**Feature**: `002-legacy-sources-removal-platform-icons`  
**Date**: 2026-03-30  
**Baseline**: 延续 [001 data-model](../001-moyu-trends-aggregator/data-model.md)；以下为 **delta**。

## 1. Source（来源配置）— 变更

| 变更 | 说明 |
|------|------|
| **删除** | `id` 为 **`nga`**、**`huxiu`**、**`v2ex`** 的 `SourceConfig` 条目不得再出现在注册表中 |
| **不变** | 其余字段语义与校验规则同 001 |

**校验（增量）**：注册表中 `id` 不得包含已删除三值；`id` 仍全局唯一。

## 2. PlatformMark（平台标识映射）— 新增（概念层）

| 字段 | 类型 | 说明 |
|------|------|------|
| `sourceId` | `string` | 与 `Source.id` / `BlockState.sourceId` 一致 |
| `variant` | `string`（枚举） | 实现侧用于选取 SVG 变体，如 `initials`、`badge`、`glyph` |
| `accentToken` | `string` | 设计 token 名（如 `teal`、`amber`），对应统一色板，保证跨平台可区分 |

**校验**：每个**保留**的 `sourceId` **恰好一条**映射；`sourceId` 不得为 `nga`、`huxiu`、`v2ex`。

**说明**：该映射**不**序列化进 `FeedResponse`；仅存于前端模块或共享常量。

## 3. BlockState / TrendItem / FeedResponse

**无结构变更**（与 `contracts/openapi.yaml` 一致）。`displayName` 仍为人类可读标题；标识由 UI 层根据 `sourceId` + `PlatformMark` 渲染。

## 4. FEEDS（RSS URL 常量）

| 变更 | 说明 |
|------|------|
| **删除** | **`huxiu`** 键及对应 URL（若移除后无引用，可删除整项） |
