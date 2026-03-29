# Research: 摸鱼多平台热搜聚合站

**Feature**: `001-moyu-trends-aggregator`  
**Date**: 2026-03-29

## 1. 应用架构

| Decision | **Next.js App Router 全栈（TypeScript）** |
|----------|---------------------------------------------|
| **Rationale** | 单一 `pnpm dev` / `npm run dev` 启动 UI + API；Route Handlers 作为 BFF 可集中做频控、缓存、密钥（`GITHUB_TOKEN`）仅服务端可见；与 OpenAPI 契约易对齐。 |
| **Alternatives considered** | **FastAPI + Vite**：需双进程或代理，部署步骤多一步；**纯静态 + 浏览器直连 API**：CORS 与密钥暴露不满足 NFR-005/NFR-007。 |

## 2. 数据与缓存

| Decision | **进程内 TTL 缓存 + 按来源合并并发请求（in-flight dedupe）** |
|----------|--------------------------------------------------------------|
| **Rationale** | spec 未要求历史持久化；减少对外请求次数直接支撑 NFR-004 与反风控；单用户本地场景足够。 |
| **Alternatives considered** | Redis：过重；SQLite：对只读热榜无必要。 |

## 3. 频控与退避

| Decision | **每来源配置 `minIntervalMs`、`maxRetries`、指数退避；用户触发刷新时若处于冷却期返回 429 或带 `retryAfter` 的 JSON，前端展示倒计时** |
|----------|----------------------------------------------------------------------------------------------------------------------|
| **Rationale** | 映射 NFR-002、NFR-003、NFR-010；与 GitHub `Retry-After` 头协同（C-006）。 |
| **Alternatives considered** | 全局限流单桶：无法按来源隔离风控。 |

## 4. 各来源数据通道（摘要）

| 来源 | 策略 | 备注 |
|------|------|------|
| **Hacker News** | 官方 **Firebase** JSON API（如 `topstories.json` + `item`） | 稳定、文档公开 |
| **GitHub** | **REST/GraphQL 官方 API**；「Trending」无等价端点 → 采用 **search** 查询（如 `q=created:>YYYY-MM-DD` + `sort stars`）作为 **FR-012** 语义近似，并在 UI 标注 |
| **掘金** | 优先 **公开 API** 或 **RSS**；若仅文档化接口可用则固定版本与超时 | 与 C-005 一致 |
| **36氪 / 虎嗅** | **RSS/Atom** 优先；无 Feed 时区块降级（FR-014/FR-015） | 禁止高频 HTML 爬取作为主路径 |
| **微博 / 知乎 / B站 / V2EX / NGA** | 在 adapter 中**分别**实现：优先各站公开 JSON/移动端接口（若稳定且合规）；否则 RSS/官方 widget；再否则标注「不稳定」或默认关闭 | 实现阶段需逐条验证 ToS，与 C-001 一致 |

## 5. 前端与安全

| Decision | **外链 `rel="noopener noreferrer"` 新标签打开**；服务端仅请求白名单域名；响应不做 `dangerouslySetInnerHTML` 渲染上游 HTML |
|----------|----------------------------------------------------------------------------------------------------------------------|
| **Rationale** | NFR-007；减少 XSS。 |

## 6. 本地部署

| Decision | **文档化：`pnpm install && pnpm dev`**；默认 `127.0.0.1`；`README` 一行说明端口 |
|----------|----------------------------------------------------------------------------------|
| **Rationale** | NFR-008；与 quickstart 一致。 |
