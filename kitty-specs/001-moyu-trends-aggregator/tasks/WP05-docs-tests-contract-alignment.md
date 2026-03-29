---
work_package_id: WP05
title: 文档、测试与契约对齐
lane: "approved"
dependencies:
- WP04
requirement_refs:
- FR-010
planning_base_branch: main
merge_target_branch: main
branch_strategy: Planning artifacts for this feature were generated on main. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into main unless the human explicitly redirects the landing branch.
base_branch: 001-moyu-trends-aggregator-WP04
base_commit: f3a7e22039e85d04104f94720e6a95913c2888a8
created_at: '2026-03-29T16:05:05.929658+00:00'
subtasks: [T023, T024, T025]
agent: cursor
shell_pid: '11826'
reviewed_by: "triysitmic"
review_status: "approved"
history:
- at: '2026-03-29T15:22:12Z'
  action: created
  note: /spec-kitty.tasks generation
feature_slug: 001-moyu-trends-aggregator
---

# WP05 — 文档、测试与契约对齐

## Objective

满足 **NFR-008** 可部署性、**quickstart** 可复现；为核心纯函数补充 **Vitest**；核对 **OpenAPI** 与实现。

## Implementation command

```bash
spec-kitty implement WP05 --base WP04
```

---

## T023 — README 与 .env.example

**Purpose**：与 [quickstart.md](../quickstart.md) 一致。

**Steps**：
1. 根 `README.md`：项目一句介绍、进入 `apps/web`、`pnpm install`、`pnpm dev`、打开 `127.0.0.1:3000`。
2. `apps/web/.env.example`：`GITHUB_TOKEN=` 注释说明可选。

**Validation**：新克隆按文档可在 15 分钟内跑通（与 spec 成功标准 4 对齐，含下载依赖）。

---

## T024 — Vitest

**Purpose**：缓存与频控单测（推荐）。

**Steps**：
1. 安装 `vitest`，配置 `vitest.config.ts` 指向 `lib/cache`、`lib/ratelimit`。
2. 用假时钟或 `Date.now` mock 测：冷却窗口、退避、in-flight 合并。

**Validation**：`pnpm test` 通过。

---

## T025 — OpenAPI 对齐

**Purpose**：契约一致性。

**Steps**：
1. 对照 [contracts/openapi.yaml](../contracts/openapi.yaml) 检查 `FeedResponse`、`BlockState`、`TrendItem` 字段。
2. 若有差异：优先改实现；若有意扩展，更新 yaml 并注明版本。

**Validation**：字段名与类型与 yaml 一致或 yaml 已更新。

---

## Definition of Done

- [ ] 文档与脚本路径真实可用。
- [ ] 核心库有基本测试覆盖。
- [ ] OpenAPI 无未解释偏差。

## Reviewer guidance

检查 **.env.example** 未包含真实密钥。

## Activity Log

- 2026-03-29T16:35:39Z – unknown – shell_pid=83864 – lane=for_review – Implementation complete: README, .env.example, Vitest; OpenAPI alignment applied on main branch separately from WP code branch.
- 2026-03-29T16:36:19Z – cursor – shell_pid=11826 – lane=doing – Started review via workflow command
- 2026-03-29T16:36:45Z – cursor – shell_pid=11826 – lane=approved – Review passed: README quickstart + .env.example (no secrets); Vitest for ttl-cache and rate limiter; OpenAPI v0.1.1 committed on main.
