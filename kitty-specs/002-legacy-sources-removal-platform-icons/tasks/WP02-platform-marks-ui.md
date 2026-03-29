---
work_package_id: WP02
title: 统一平台标识 UI
lane: "done"
dependencies:
- WP01
requirement_refs:
- FR-004
- FR-005
- FR-006
- FR-007
- NFR-001
- NFR-002
- NFR-003
- NFR-004
- C-002
planning_base_branch: main
merge_target_branch: main
branch_strategy: Planning artifacts for this feature were generated on main. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into main unless the human explicitly redirects the landing branch.
base_branch: 002-legacy-sources-removal-platform-icons-WP01
base_commit: 763c4029477c9198a4ec642631738a763f68975a
created_at: '2026-03-29T17:49:33.063887+00:00'
subtasks:
- T006
- T007
- T008
shell_pid: '82053'
review_status: "approved"
reviewed_by: "triysitmic"
history:
- timestamp: '2026-03-29T17:48:00Z'
  lane: planned
  agent: cursor
  action: Generated via /spec-kitty.tasks-packages
feature_slug: 002-legacy-sources-removal-platform-icons
---

# WP02 — 统一平台标识 UI

## Objective

在 `TrendBlock` 区块标题旁展示统一风格、非官方 Logo 的平台标识；保留可见平台名称。

## Context

- [plan.md](../plan.md)：`platform-marks` + Tailwind
- 组件：`apps/web/src/components/trend-block.tsx`

## Implementation command

```bash
spec-kitty implement WP02 --base WP01 --feature 002-legacy-sources-removal-platform-icons --json
```

## Subtasks

### T006 — 映射组件

新建 `platform-mark.tsx`（或目录）：为每个保留 `sourceId` 返回内联 SVG + 统一尺寸（如 `h-5 w-5`）与区分色（Tailwind）。

### T007 — 集成 TrendBlock

标题行：`PlatformMark` + `h2` 文本；标识设 `aria-hidden="true"`（名称由标题承担）。

### T008 — 覆盖与可区分

确保 `weibo`, `zhihu`, `bilibili`, `juejin`, `github`, `hn`, `kr36` 均有映射；两两主色或形状可区分。

## Definition of Done

- 本地 `pnpm dev` 打开首页，每块有图标+名称；暗色模式可读。

## Reviewer notes

对照 FR-006（非商标主视觉）。

## Activity Log

- 2026-03-29T17:50:21Z – unknown – shell_pid=82053 – lane=for_review – Moved to for_review
- 2026-03-29T17:50:21Z – unknown – shell_pid=82053 – lane=approved – Moved to approved
- 2026-03-29T17:52:17Z – unknown – shell_pid=82053 – lane=done – Moved to done
