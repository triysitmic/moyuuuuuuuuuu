---
work_package_id: WP04
title: 仪表盘 UI（分块、刷新、外链）
lane: "approved"
dependencies:
- WP02
- WP03
requirement_refs:
- FR-006
- FR-007
- FR-008
- FR-009
planning_base_branch: main
merge_target_branch: main
branch_strategy: Planning artifacts for this feature were generated on main. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into main unless the human explicitly redirects the landing branch.
base_branch: 001-moyu-trends-aggregator-WP03
base_commit: 788c0081fab2c6a880f6573630f1370dd10e5931
created_at: '2026-03-29T15:58:13.790936+00:00'
subtasks: [T018, T019, T020, T021, T022]
shell_pid: '76474'
reviewed_by: "triysitmic"
review_status: "approved"
history:
- at: '2026-03-29T15:22:12Z'
  action: created
  note: /spec-kitty.tasks generation
feature_slug: 001-moyu-trends-aggregator
---

# WP04 — 仪表盘 UI

## Objective

实现 **FR-006、FR-007、FR-008、FR-009**：分块布局、美观简洁、刷新反馈、外链新标签、错误/空态。消费 `GET /api/feed` JSON。

## Implementation command

```bash
spec-kitty implement WP04 --base WP03
```

若 WP02/WP03 均已合并到 **main**，可使用：

```bash
spec-kitty implement WP04 --base main
```

（以当前集成分支上 **已包含全部 adapter** 为准。）

---

## T018 — 布局与全局样式

**Purpose**：FR-006。

**Steps**：
1. CSS：Grid 或 Flex 多列；桌面优先；柔和背景与卡片圆角（保持简洁）。
2. 全局 `loading` 指示（首次拉取 `/api/feed`）。

**Validation**：一屏内可扫视多区块标题。

---

## T019 — TrendBlock 组件

**Purpose**：单块展示。

**Steps**：
1. Props：`block: BlockState`、`onRefresh?: () => void`。
2. 状态：`loading` / `ok` / `error` / `empty` 不同 UI。
3. 列表项：标题链接 + 可选 rank/heat。

**Validation**：mock 数据可 Story 或硬编码测试。

---

## T020 — 数据拉取

**Purpose**：连接 API。

**Steps**：
1. `page.tsx` 客户端组件或 Server Component + client 子组件：`useEffect`/`SWR` 调 `/api/feed`。
2. 处理 JSON 解析错误。

**Validation**：与 contracts 字段对齐。

---

## T021 — 刷新

**Purpose**：FR-007 + 频控展示。

**Steps**：
1. 全局「刷新」按钮：调 `?refresh=true` 或 `POST`（若实现）并 debounce。
2. 每块刷新：同样带冷却；若响应含 `nextAllowedAt`，显示倒计时或禁用按钮。

**Validation**：快速连点不会打爆网络（前端 debounce + 后端已有限流）。

---

## T022 — 外链安全

**Purpose**：FR-008、NFR-007。

**Steps**：
1. `<a target="_blank" rel="noopener noreferrer">`。
2. 不 `dangerouslySetInnerHTML` 渲染标题（防 XSS）。

**Validation**：链接在新标签打开且无 `window.opener` 漏洞。

---

## Definition of Done

- [ ] 用户可完成 spec Primary flow 1～4。
- [ ] 单块失败时页面其余块仍可用。

## Reviewer guidance

扫一眼 **无障碍**：按钮 `aria-busy`、焦点可见。

## Activity Log

- 2026-03-29T16:02:30Z – unknown – shell_pid=76474 – lane=approved – Review passed: grid dashboard + TrendBlock states; GET /api/feed with JSON validation; debounced global/block refresh and nextAllowedAt UI; safe external links and a11y on refresh controls.
