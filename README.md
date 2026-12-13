# 夜航船

个人深度阅读自动汇总站点：每天自动抓取 **Quanta Magazine** 与 **Aeon** 各最新 5 篇文章，使用免费的 **Cloudflare Workers AI** 生成中文标题、核心概要与要点列表，并通过 **Cloudflare Pages** 展示（`https://daily.xxiao.icu`）。

## 配置 GitHub Secrets

在 GitHub 仓库进入 **Settings → Secrets and variables → Actions → New repository secret**，添加以下两个 Secret：

- `CLOUDFLARE_ACCOUNT_ID`：你的 Cloudflare Account ID
- `CLOUDFLARE_API_TOKEN`：具备 **Account → Workers AI → Read** 权限的 Cloudflare API Token

## 数据与归档

- `data/articles.json`：永久保留所有历史文章的结构化数据（不删除、不截断），供前端展示与搜索。
- `archive/YYYY-MM.md`：按月自动生成的 Markdown 阅读归档，方便直接在 GitHub 仓库里浏览历史记录。

## 配置项（在 `.github/workflows/daily-digest.yml` 中可调整）

- `MAX_PER_SOURCE`: 每个网站每次抓取的最新文章数量（默认 `5`）
- `AI_MODEL`: Cloudflare Workers AI 模型名（默认 `@cf/meta/llama-3.3-70b-instruct-fp8-fast`）
