---
name: moyu-web-local-run
description: >-
  Runs the Moyu Next.js app locally after clone—installs dependencies if needed,
  runs `next build` only when `.next/BUILD_ID` is missing, then `next start`.
  Use when the user wants a local production-style run, asks to build/start the
  web app, or mentions agents bringing up apps/web without manual steps.
---

## 在仓库中的位置

本 Skill 位于仓库根目录 **`skills/moyu-web-local-run/SKILL.md`**，随 `git clone` 即可跟踪。若希望 Cursor 从默认路径加载，可将本目录 **复制或符号链接** 到 `.cursor/skills/moyu-web-local-run/`（`.cursor/` 通常被 git 忽略，仅作本机 Cursor 使用）。

# Moyu Web — 本地构建与启动（生产路径）

## 可行性（简）

| 做法 | 说明 |
|------|------|
| **跳过已构建** | Next 生产构建完成后存在 `apps/web/.next/BUILD_ID`；存在则跳过 `build`，只 `start`。 |
| **局限** | 若改了源码但未删 `.next`，可能跑到旧产物；需要干净构建时设 `MOYU_FORCE_BUILD=1` 或手动 `rm -rf apps/web/.next`。 |
| **Agent 执行** | 在仓库根运行下方脚本或等价命令；`start` 为长驻进程，应在终端 **后台** 跑或告知用户在本机终端前台跑。 |

## Agent 应执行的步骤

1. **定位仓库根**：含 `apps/web/package.json` 的目录（`git rev-parse --show-toplevel` 若可用）。
2. **依赖**：若 `apps/web/node_modules` 不存在 → 在 `apps/web` 执行 `pnpm install`（优先，若存在 `pnpm-lock.yaml` 且本机有 `pnpm`）否则 `npm install`。
3. **是否构建**：
   - 若 **不存在** `apps/web/.next/BUILD_ID` **或** 用户要求强制重建 → 在 `apps/web` 执行 `pnpm run build` / `npm run build`。
   - 若 **已存在** `BUILD_ID` 且未要求强制 → **跳过 build**。
4. **启动**：在 `apps/web` 执行 `pnpm run start` / `npm run start`（默认端口 **3000**，本机访问 `http://127.0.0.1:3000`）。
5. **验证（可选）**：`curl -s http://127.0.0.1:3000/api/health`。

## 一键脚本（推荐）

仓库根目录：

```bash
chmod +x scripts/moyu-web-prod-local.sh   # 首次克隆后若未可执行
./scripts/moyu-web-prod-local.sh
```

- **强制重新构建**：`MOYU_FORCE_BUILD=1 ./scripts/moyu-web-prod-local.sh`

脚本逻辑与上文一致：缺 `node_modules` 则 install；缺 `.next/BUILD_ID` 则 build；最后 `exec` start。

## 与「开发模式」的区别

- **开发（热更新）**：`cd apps/web && pnpm dev` — **不要**先跑生产 `build`。
- **本 Skill / 脚本**：走 **`build` + `start`**，适合「像部署一样」本地验收。

## 后台运行（Agent / CI）

长时间服务应后台化，例如：

```bash
cd apps/web && ( [ -f .next/BUILD_ID ] || pnpm run build ) && nohup pnpm run start > /tmp/moyu-web.log 2>&1 &
```

（将 `pnpm` 换为检测到的包管理器；Agent 沙箱需申请 **network**。）

## 环境变量（可选）

在 `apps/web` 创建 `.env.local`（勿提交密钥），例如：

```bash
cp .env.example .env.local
# GITHUB_TOKEN=...  提高 GitHub 区块限额
```

## 故障排查

- **端口占用**：`lsof -i :3000` 或改 `PORT=3001 pnpm start`。
- **构建失败**：看终端 TypeScript/ ESLint 报错；修代码或 `MOYU_FORCE_BUILD=1` 清缓存重建。
