---
name: moyu-web-local-run
description: >-
  If the repo is not present locally, guide cloning from the canonical remote
  URL first; then installs dependencies if needed, runs `next build` only when
  `.next/BUILD_ID` is missing, then `next start`. Use when the user wants a
  local production-style run, asks to build/start the web app, or wants
  apps/web brought up without manual steps.
---

## 在仓库中的位置

本 Skill 位于仓库根目录 **`skills/moyu-web-local-run/SKILL.md`**，随版本控制跟踪。若你使用的工具支持从项目内加载 Skill，可将本目录复制或符号链接到该工具要求的技能目录（以各工具文档为准）。

# Moyu Web — 本地构建与启动（生产路径）

## 0. 远端仓库与克隆（优先）

在**尚未**拥有本仓库工作副本时，先执行克隆，再进入后续步骤。

**本工程远端（与 `git remote -v` / `origin` 一致；仓库迁移时请同步改此处）**：

| 方式 | URL |
|------|-----|
| HTTPS | `https://github.com/triysitmic/moyuuuuuuuuuu.git` |
| SSH（origin） | `git@github.com:triysitmic/moyuuuuuuuuuu.git` |

```bash
# SSH（与当前工程 origin 相同；目录名可改）
git clone git@github.com:triysitmic/moyuuuuuuuuuu.git moyuuuuuuuuuu
cd moyuuuuuuuuuu

# 或使用 HTTPS
# git clone https://github.com/triysitmic/moyuuuuuuuuuu.git moyuuuuuuuuuu
```

- **已在本仓库根目录**（例如已能执行 `git rev-parse --show-toplevel` 且存在 `apps/web/package.json`）→ **跳过本节**，从下一节「可行性」或「推荐执行步骤」继续。
- **私有仓库**：需已登录 GitHub CLI / 已配置 SSH key，或使用带凭据的 HTTPS。

## 可行性（简）

| 做法 | 说明 |
|------|------|
| **跳过已构建** | Next 生产构建完成后存在 `apps/web/.next/BUILD_ID`；存在则跳过 `build`，只 `start`。 |
| **局限** | 若改了源码但未删 `.next`，可能跑到旧产物；需要干净构建时设 `MOYU_FORCE_BUILD=1` 或手动 `rm -rf apps/web/.next`。 |
| **自动化** | 在仓库根运行下方脚本或等价命令；`start` 为长驻进程，应在终端 **后台** 跑或由用户在本机终端前台运行。 |

## 推荐执行步骤

1. **（按需）克隆**：若当前目录不是本仓库 → 按上文「0. 远端仓库与克隆」完成 `git clone` 并 `cd` 到仓库根。
2. **定位仓库根**：含 `apps/web/package.json` 的目录（`git rev-parse --show-toplevel` 若可用）。
3. **依赖**：若 `apps/web/node_modules` 不存在 → 在 `apps/web` 执行 `pnpm install`（优先，若存在 `pnpm-lock.yaml` 且本机有 `pnpm`）否则 `npm install`。
4. **是否构建**：
   - 若 **不存在** `apps/web/.next/BUILD_ID` **或** 用户要求强制重建 → 在 `apps/web` 执行 `pnpm run build` / `npm run build`。
   - 若 **已存在** `BUILD_ID` 且未要求强制 → **跳过 build**。
5. **启动**：在 `apps/web` 执行 `pnpm run start` / `npm run start`（默认端口 **3000**，本机访问 `http://127.0.0.1:3000`）。
6. **验证（可选）**：`curl -s http://127.0.0.1:3000/api/health`。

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

## 后台运行（自动化 / CI）

长时间服务应后台化，例如：

```bash
cd apps/web && ( [ -f .next/BUILD_ID ] || pnpm run build ) && nohup pnpm run start > /tmp/moyu-web.log 2>&1 &
```

（将 `pnpm` 换为检测到的包管理器；在受限执行环境中需启用 **网络** 权限。）

## 环境变量（可选）

在 `apps/web` 创建 `.env.local`（勿提交密钥），例如：

```bash
cp .env.example .env.local
# GITHUB_TOKEN=...  提高 GitHub 区块限额
```

## 故障排查

- **端口占用**：`lsof -i :3000` 或改 `PORT=3001 pnpm start`。
- **构建失败**：看终端 TypeScript/ ESLint 报错；修代码或 `MOYU_FORCE_BUILD=1` 清缓存重建。
