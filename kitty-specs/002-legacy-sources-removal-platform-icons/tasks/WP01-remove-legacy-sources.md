---
work_package_id: WP01
title: 移除 NGA / 虎嗅 / V2EX
lane: "done"
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- C-001
- C-003
planning_base_branch: main
merge_target_branch: main
branch_strategy: Planning artifacts for this feature were generated on main. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into main unless the human explicitly redirects the landing branch.
base_branch: main
base_commit: 46d45d900f30c0f43dee8c1c7e5c43f4042e5e4f
created_at: '2026-03-29T17:48:14.485426+00:00'
subtasks:
- T001
- T002
- T003
- T004
- T005
shell_pid: '80190'
review_status: "approved"
reviewed_by: "triysitmic"
history:
- timestamp: '2026-03-29T17:48:00Z'
  lane: planned
  agent: cursor
  action: Generated via /spec-kitty.tasks-packages
feature_slug: 002-legacy-sources-removal-platform-icons
---

# WP01 — 移除 NGA / 虎嗅 / V2EX

## Objective

从 `apps/web` 中彻底移除三来源：无注册表项、无 RSS 配置、删除 adapter 文件、无残留引用。

## Context

- [spec.md](../spec.md) FR-001～FR-003
- 当前注册：`apps/web/src/lib/sources/registry.ts`
- Feed URL：`apps/web/src/lib/sources/config/feeds.ts`

## Implementation command

```bash
spec-kitty implement WP01 --feature 002-legacy-sources-removal-platform-icons --json
```

## Subtasks

### T001 — registry

从 `SOURCE_REGISTRY` 删除 `nga`、`v2ex`、`huxiu` 三条；删除对 `fetchNgaTrends`、`fetchV2exTrends` 的 import。

### T002 — feeds

从 `FEEDS` 删除 `huxiu` 键（若仅虎嗅使用）。

### T003 — 删除文件

删除 `nga.ts`、`v2ex.ts`。

### T004 — 引用清理

在 `apps/web` 内搜索 `nga`、`v2ex`、`huxiu`（大小写不敏感），确保无业务代码引用。

### T005 — 验证

在 `apps/web` 执行 `pnpm lint`、`pnpm test`、`pnpm build`。

## Definition of Done

- 构建成功；`/api/feed` 响应中无上述三 `sourceId`。
- 无死 import。

## Reviewer notes

对照 spec 成功标准「移除完整性」三项检查。

## Activity Log

- 2026-03-29T17:49:18Z – unknown – shell_pid=80190 – lane=for_review – Moved to for_review
- 2026-03-29T17:49:22Z – unknown – shell_pid=80190 – lane=approved – Moved to approved
- 2026-03-29T17:52:17Z – unknown – shell_pid=80190 – lane=done – Moved to done
