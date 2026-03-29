---
work_package_id: WP02
title: Hacker News、GitHub、RSS（掘金/36氪）
lane: done
dependencies: []
requirement_refs:
- FR-011
- FR-012
- FR-013
- FR-014
planning_base_branch: main
merge_target_branch: main
branch_strategy: Planning artifacts for this feature were generated on main. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into main unless the human explicitly redirects the landing branch.
base_branch: 001-moyu-trends-aggregator-WP01
base_commit: 9e6cd7c29e11f09a34b900eac23cba70ab718bce
created_at: '2026-03-29T15:48:09.577528+00:00'
subtasks: [T008, T009, T010, T011, T012]
agent: cursor
shell_pid: '77128'
review_status: approved
reviewed_by: triysitmic
history:
- at: '2026-03-29T15:22:12Z'
  action: created
  note: /spec-kitty.tasks generation
feature_slug: 001-moyu-trends-aggregator
---

# WP02 — Hacker News、GitHub、RSS 来源

## Objective

实现三类**稳定通道**适配器并接入 registry 与 `/api/feed`：**Hacker News 官方 Firebase API**、**GitHub 官方 REST API（Trending 语义近似）**、**通用 RSS**（掘金 / 36氪；**不含虎嗅**，与 spec 修订一致）。满足 FR-011～FR-014 与 C-005、C-006。

## Implementation command

```bash
spec-kitty implement WP02 --base WP01
```

## Branch Strategy

- 基于 **WP01** 完成分支或 worktree。
- 合并目标：**main**。

---

## T008 — Hacker News

**Purpose**：FR-013。

**Steps**：
1. `lib/sources/hn.ts`：`fetch` `https://hacker-news.firebaseio.com/v0/topstories.json`。
2. 取前 N 条 id（如 20），并行拉取 `item/{id}.json`（注意并发上限，可用 p-limit 或分批，避免触发浏览器式轰炸；在服务端仍须节制）。
3. 映射为 `TrendItem`：`title`, `url`（story 用 `url` 或 Ask HN 用 `https://news.ycombinator.com/item?id=`）。

**Validation**：单测 mock `fetch` 或集成时块状态为 `ok`。

**Risks**：`item` 可能为 job/comment，需过滤无 `title` 的条目。

---

## T009 — GitHub

**Purpose**：FR-012、C-006。

**Steps**：
1. 安装 `@octokit/rest`；读 `process.env.GITHUB_TOKEN`（可选）。
2. 使用 **Search repositories** API：`q` 含 `created:>YYYY-MM-DD` + `sort: stars` + `order: desc`（日期滚动为最近 7 天），`per_page` 合理。
3. 在 `BlockState` 或块元数据中设置 `dataSourceNote`：说明与网页 Trending 不完全一致。
4. 处理 `403/429`：读取 `Retry-After`，与 `per-source` ratelimit 协同，返回可读 `errorMessage`。

**Validation**：无 Token 时仍返回列表或明确速率限制提示。

---

## T010 — RSS 通用模块

**Purpose**：支撑 FR-014、FR-011（Feed 路径）。

**Steps**：
1. 使用 `rss-parser`（或同类）解析 `title`, `link`, `pubDate`。
2. 超时（如 10s）、User-Agent 含项目名与版本（NFR-005）。
3. 映射为 `TrendItem[]`，`id` 可用稳定 hash(link)。

**Validation**：错误 XML 返回 `status: error`，不抛到全局。

---

## T011 — 配置 RSS URL

**Purpose**：**掘金、36氪** 接入 registry（**不配置虎嗅**）。

**Steps**：
1. 在 `registry` 或 `config/feeds.ts` 中集中维护 URL 常量；注释来源与最后验证日期。
2. 若某 URL 失效，区块显示「Feed 不可用」而非崩溃。
3. 移除或勿添加任何「虎嗅」Feed 与 `huxiu` source id。

**Validation**：掘金或 36氪 至少一个在开发环境可解析（视网络而定）。

---

## T012 — 联调

**Purpose**：T008～T011 与 orchestrator 打通。

**Steps**：
1. 在 `registry` 将 `hn`, `github`, `juejin`, `36kr` 等指向真实 adapter（**不含 `huxiu`**）。
2. 调用 `GET /api/feed`，确认上述 RSS/HN/GitHub 区块均有合理 `BlockState`（`ok` 或 `error`）。

**Validation**：`curl`/浏览器看到 JSON 含对应区块。

---

## Definition of Done

- [ ] FR-011～FR-014 中本 WP 覆盖部分在行为上可验收（GitHub 注记、RSS 降级；**不含虎嗅**）。
- [ ] 无单源导致 500。

## Reviewer guidance

核对 **Octokit** 速率与 **User-Agent**；禁止硬编码泄露 Token。

## Activity Log

- 2026-03-29T15:48:12Z – cursor – shell_pid=65021 – lane=doing – Assigned agent via workflow command
- 2026-03-29T15:57:42Z – cursor – shell_pid=65021 – lane=for_review – Ready: HN Firebase, GitHub search API, RSS (juejin/36kr/huxiu)
- 2026-03-29T15:58:41Z – cursor – shell_pid=77128 – lane=doing – Started review via workflow command
- 2026-03-29T15:58:47Z – cursor – shell_pid=77128 – lane=approved – Review passed: HN Firebase + GitHub search + RSS with UA/timeout; dataSourceNote for GitHub; FR-011–015
