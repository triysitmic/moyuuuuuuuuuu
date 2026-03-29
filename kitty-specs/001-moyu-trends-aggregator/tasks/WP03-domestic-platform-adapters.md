---
work_package_id: WP03
title: 国内来源适配器与废弃来源清理
lane: approved
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-004
- FR-003
- FR-005
- FR-015
planning_base_branch: main
merge_target_branch: main
branch_strategy: Planning artifacts for this feature were generated on main. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into main unless the human explicitly redirects the landing branch.
base_branch: 001-moyu-trends-aggregator-WP01
base_commit: 9e6cd7c29e11f09a34b900eac23cba70ab718bce
created_at: '2026-03-29T15:48:18.285555+00:00'
subtasks: [T013, T014, T015, T016]
shell_pid: '65206'
review_status: approved
reviewed_by: triysitmic
history:
- at: '2026-03-29T15:22:12Z'
  action: created
  note: /spec-kitty.tasks generation
feature_slug: 001-moyu-trends-aggregator
---

# WP03 — 微博、知乎、哔哩哔哩与废弃来源清理

## Objective

实现**三个**独立 adapter（**FR-001、FR-002、FR-004**），遵守 **C-001**、**C-005**。通过 **T016** 从 registry 与代码库中**移除 NGA、V2EX、虎嗅**（满足已标为 Removed 的 **FR-003、FR-005、FR-015**）。单源失败时返回块级 `error`，不抛全局。

## Implementation command

```bash
spec-kitty implement WP03 --base WP01
```

（若 WP02 已合并到同一分支，可从 `main` 或集成分支检出。）

## Subtasks overview

| ID | 来源 / 工作 | 要点 |
|----|------|------|
| T013 | 微博热搜 | 寻找公开 JSON 端点或合规 RSS；禁止登录绕过 |
| T014 | 知乎 | 同上 |
| T015 | 哔哩哔哩 | 公开排行 API 或文档化端点 |
| T016 | 废弃来源清理 | 删除 `nga` / `v2ex` / 虎嗅（`huxiu` 等）adapter、registry 项、环境示例与文档引用 |

## Per-subtask pattern

每个 `lib/sources/<name>.ts` 应：
1. 导出 `fetchTrends(): Promise<TrendItem[]>` 或 registry 约定签名。
2. 使用共享 `fetch` 包装：超时、UA、错误转译。
3. 若仅不稳定抓取可用：**默认禁用**该来源或在 spec 允许下返回 `error` + 说明「请启用其他来源」。

## T013～T016 Validation

- [ ] 单测或开发环境手动：微博 / 知乎 / B站 至少一条路径返回 ≥1 条 `TrendItem`，或明确 `error`。
- [ ] 全仓无对已移除来源（NGA、V2EX、虎嗅）的启用路径。
- [ ] 不阻塞 `/api/feed` 其他块。

## Definition of Done

- [ ] `registry` 中**当前支持的三国内来源**均绑定实现；**已移除来源**无残留。
- [ ] 与 spec AS-02 行为一致。

## Risks

来源改版频繁；建议将 URL/选择器集中在文件顶部常量，便于热修。

## Reviewer guidance

重点审 **ToS 与频率**：每个 adapter 内注释数据来源与风险等级。

## Activity Log

- 2026-03-29T15:57:50Z – unknown – shell_pid=65206 – lane=approved – Review passed: five adapters and shared HTTP helper; JSON-first endpoints; NGA returns block-level login-wall error; AS-02 satisfied via per-block fetch and Promise.all.
