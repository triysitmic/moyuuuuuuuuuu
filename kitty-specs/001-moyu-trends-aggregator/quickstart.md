# Quickstart: 摸鱼多平台热搜聚合站

**Feature**: `001-moyu-trends-aggregator`  
**Date**: 2026-03-29

## 前置条件

- **Node.js** ≥ 20（建议使用 nvm / fnm）
- **pnpm**（或 npm / yarn，与仓库 lockfile 一致）

## 安装与启动（实现落地后）

```bash
cd apps/web   # 或实际应用目录
pnpm install
cp .env.example .env.local   # 若存在
pnpm dev
```

浏览器打开 **http://127.0.0.1:3000**（端口以 Next.js 默认为准，见终端输出）。

## 环境变量（可选）

| 变量 | 说明 |
|------|------|
| `GITHUB_TOKEN` | 提升 GitHub API 速率限制；**仅本机**，勿提交到仓库 |
| `HOST` / `PORT` | 若框架支持，绑定到 `127.0.0.1` 以满足 C-004 |

## 生产形态（本地）

```bash
pnpm build && pnpm start
```

仍建议仅本机访问；若需局域网共享，须在文档中显式说明防火墙与绑定地址风险。

## 验证

- `GET /api/health` 返回 `200` 与 `status: ok`
- `GET /api/feed` 返回 JSON，含各 `blocks[]` 与 `generatedAt`
