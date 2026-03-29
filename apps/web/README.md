# apps/web — Moyu 热搜聚合前端

Next.js（App Router）仪表盘与 `/api/*` BFF。

## 本地运行

与仓库根目录 **README**、`kitty-specs/001-moyu-trends-aggregator/quickstart.md` 一致：

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

浏览器打开 **http://127.0.0.1:3000**。

## 脚本

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 开发（默认绑定 `127.0.0.1`） |
| `pnpm build` / `pnpm start` | 生产构建与启动 |
| `pnpm test` | Vitest（缓存、频控单测） |
| `pnpm lint` | ESLint |

API 契约见 `../../kitty-specs/001-moyu-trends-aggregator/contracts/openapi.yaml`（自仓库根起的相对路径；若使用 sparse checkout 以本仓库实际路径为准）。
