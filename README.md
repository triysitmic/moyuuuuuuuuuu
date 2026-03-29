# 摸鱼热搜聚合（Moyu）

本地多平台热榜聚合站（Next.js App Router）。功能与验收标准见仓库内 `kitty-specs/001-moyu-trends-aggregator/`；逐步说明见同目录 **`quickstart.md`**。

## 快速开始

```bash
cd apps/web
pnpm install
cp .env.example .env.local
pnpm dev
```

在浏览器打开 **http://127.0.0.1:3000**（开发脚本默认将 dev 服务器绑定在 `127.0.0.1`）。

## 生产形态（仅本机）

```bash
cd apps/web
pnpm build && pnpm start
```

## 验证

- `GET /api/health` → `200`，JSON 含 `status`、`time`
- `GET /api/feed` → JSON，含 `generatedAt` 与 `blocks[]`
