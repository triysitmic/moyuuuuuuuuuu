# Tasks: Legacy Source Removal and Platform Icons

**Feature**: `002-legacy-sources-removal-platform-icons`  
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)  
**Branch contract**: 规划分支 `main`，合并目标 `main`（`branch_matches_target: true`）

## Subtask index（执行顺序）

| ID | 描述 |
|----|------|
| T001 | 从 `registry.ts` 移除 `nga`、`v2ex`、`huxiu` 条目及相关 `import` |
| T002 | 从 `config/feeds.ts` 移除 `huxiu` RSS 常量 |
| T003 | 删除 `lib/sources/nga.ts`、`lib/sources/v2ex.ts`（无残留 export） |
| T004 | 全仓 `apps/web` 内确认无 `nga`/`v2ex`/`huxiu` 业务引用；修正 `fetch-feed` / 注释等 |
| T005 | 运行 `pnpm lint` 与 `pnpm test`（`apps/web`） |
| T006 | 新增 `components/platform-mark.tsx`（或 `platform-marks/`）：`sourceId` → 统一风格内联 SVG + Tailwind |
| T007 | 更新 `trend-block.tsx`：标题行展示标识 + `displayName`；标识 `aria-hidden` |
| T008 | 核对保留来源 id：`weibo`,`zhihu`,`bilibili`,`juejin`,`github`,`hn`,`kr36` 均有映射与可区分色 |

---

## WP01 — 移除 NGA / 虎嗅 / V2EX

**Goal**: 数据层与注册表无三来源；adapter 文件删除；构建通过。  
**Independent Test**: `pnpm build` 成功；`/api/feed` 的 `blocks` 无 `nga`/`huxiu`/`v2ex`。  
**Prompt file**: [tasks/WP01-remove-legacy-sources.md](./tasks/WP01-remove-legacy-sources.md)  
**Requirement Refs**: FR-001, FR-002, FR-003, C-001, C-003

### Included Subtasks

- [x] T001
- [x] T002
- [x] T003
- [x] T004
- [x] T005

### Implementation sketch

1. 编辑 `registry.ts` 删除三行配置与 import。
2. 编辑 `feeds.ts` 删除 `huxiu`。
3. 删除 `nga.ts`、`v2ex.ts`。
4. `rg` 确认 `apps/web/src` 无残留。

### Dependencies

- 无。

### Risks & Mitigations

- 遗漏 import：以编译器与 lint 为准。

**Estimated prompt**: ~280 lines

---

## WP02 — 统一平台标识（UI）

**Goal**: 各保留区块标题旁有统一体系、非官方 Logo 的可区分标识。  
**Independent Test**: 本地打开首页，每块可见名称 + 图标；暗色模式可读。  
**Prompt file**: [tasks/WP02-platform-marks-ui.md](./tasks/WP02-platform-marks-ui.md)  
**Requirement Refs**: FR-004, FR-005, FR-006, FR-007, NFR-001～NFR-004, C-002

### Included Subtasks

- [x] T006
- [x] T007
- [x] T008

### Implementation sketch

1. 单一映射表 + 小型 SVG 组件。
2. `TrendBlock` header `flex` 排列：Mark + `h2` 文本。

### Dependencies

- Depends on **WP01**（避免在仍含三来源的旧注册表上调试 UI）。

### Risks & Mitigations

- 可区分性：色板 + 几何形状组合。

**Estimated prompt**: ~260 lines

---

## Requirements Coverage Summary

| Spec ID | Covered by |
|---------|------------|
| FR-001～FR-003 | WP01 |
| FR-004～FR-007 | WP02 |
| NFR-001～NFR-004 | WP02 |
| C-001～C-003 | WP01, WP02 |

<!-- status-model:start -->
## Canonical Status (Generated)
- WP01: approved
- WP02: for_review
<!-- status-model:end -->
