# Quickstart: Legacy Source Removal and Platform Icons

**Feature**: `002-legacy-sources-removal-platform-icons`  
**Date**: 2026-03-30

## 前置条件

与 [001 quickstart](../001-moyu-trends-aggregator/quickstart.md) 相同：**Node.js** ≥ 20、**pnpm**（或与 lockfile 一致的包管理器）。

## 安装与启动

```bash
cd apps/web
pnpm install
pnpm dev
```

浏览器打开 **http://127.0.0.1:3000**（以终端输出为准）。

## 本特性验证（冒烟）

1. **移除**：页面与 `GET /api/feed` 返回的 `blocks` 中 **不得**出现 `sourceId` 为 `nga`、`huxiu`、`v2ex` 的区块。
2. **全仓**：`rg` / 搜索工程内无对上述三者的有效注册（允许历史 `kitty-specs/001` 文档提及，实现代码路径应为零引用）。
3. **标识**：每个保留区块的标题区域可见 **平台名称文本** + **统一风格的小图标**（非官方 Logo）；暗色/亮色主题下仍可辨认。

## 环境变量

无新增；**GitHub** 等可选变量仍见 001 quickstart。

## 回归

- `pnpm lint`、`pnpm test`（若 CI 启用）通过。
- `GET /api/health` 返回 `200`。
