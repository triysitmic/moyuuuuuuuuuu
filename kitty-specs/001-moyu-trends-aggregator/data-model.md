# Data Model: 摸鱼多平台热搜聚合站

**Feature**: `001-moyu-trends-aggregator`  
**Date**: 2026-03-29

## 1. Source（来源配置）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | `string` | 稳定标识，如 `weibo`、`zhihu`、`github`、`hn` |
| `displayName` | `string` | 区块标题 |
| `enabled` | `boolean` | 是否启用（NFR-009） |
| `minIntervalMs` | `number` | 两次成功拉取之间的最小间隔 |
| `cooldownMultiplier` | `number` | 连续失败后延长冷却的倍数（可选） |
| `cacheTtlMs` | `number` | 缓存建议存活时间 |
| `adapter` | `string` | 注册的 adapter 名称 |

**校验**：`id` 唯一；`minIntervalMs` ≥ 1000（可配置）；`cacheTtlMs` ≥ 0。

## 2. TrendItem（榜单条目）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | `string` | 来源内唯一或稳定哈希 |
| `title` | `string` | 必填 |
| `url` | `string` | 必填，HTTPS 优先 |
| `rank` | `number \| null` | 可选排名 |
| `heat` | `string \| null` | 可选热度文案 |
| `publishedAt` | `string \| null` | ISO 8601，可选 |

**校验**：`url` 必须为合法 URL；`title` 非空。

## 3. BlockState（区块状态）

| 字段 | 类型 | 说明 |
|------|------|------|
| `sourceId` | `string` | 对应 Source.id |
| `status` | `'idle' \| 'loading' \| 'ok' \| 'error' \| 'empty'` | UI 与日志 |
| `items` | `TrendItem[]` | `status === 'ok'` 时 |
| `errorMessage` | `string \| null` | 用户可读 |
| `refreshedAt` | `string \| null` | ISO 8601 |
| `nextAllowedAt` | `string \| null` | 冷却结束时间（可选，用于前端倒计时） |

## 4. CacheEntry（缓存条目）

| 字段 | 类型 | 说明 |
|------|------|------|
| `key` | `string` | 通常 `sourceId` |
| `payload` | `TrendItem[]` | |
| `expiresAt` | `number` | Unix ms |
| `etag` | `string \| null` | 若上游提供 |

## 5. RateLimitState（频控状态，内存）

| 字段 | 类型 | 说明 |
|------|------|------|
| `sourceId` | `string` | |
| `lastSuccessAt` | `number \| null` | Unix ms |
| `lastAttemptAt` | `number \| null` | Unix ms |
| `consecutiveFailures` | `number` | 用于退避 |
| `inFlight` | `Promise<TrendItem[]> \| null` | 合并并发 |

## 6. 关系

- `Source` 1 — * 1 `RateLimitState`（运行时）
- `Source` 1 — * 1 `CacheEntry`（有缓存时）
- `BlockState` 由一次聚合请求对每个 `Source` 计算得到
