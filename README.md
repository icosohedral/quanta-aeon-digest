# 夜航船

个人深度阅读自动汇总站点：每天自动抓取 **Quanta Magazine** 与 **Aeon** 各最新 5 篇文章，使用免费的 **GitHub Models** 生成中文标题、核心概要与要点列表，并通过 **GitHub Pages** 展示。

## 部署到 GitHub（零配置、免费运行）

1. 在 GitHub 新建一个仓库，将本目录代码推送到 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "init: 夜航船"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 开启 **GitHub Pages**：
   - 进入仓库 **Settings → Pages**
   - **Source** 选择 `Deploy from a branch`，Branch 选 `main` / `/ (root)`，点击 Save。
3. 首次手动触发抓取：
   - 进入仓库 **Actions → Daily Digest Update → Run workflow**
   - 无需配置任何 API Key（自动使用内置 `GITHUB_TOKEN` 调用 GitHub Models）
   - 运行完成后，`data/articles.json` 会自动更新并触发页面刷新。
4. 之后每天北京时间 **08:00** 会自动抓取增量更新。

## 数据与归档

- `data/articles.json`：永久保留所有历史文章的结构化数据（不删除、不截断），供前端展示与搜索。
- `archive/YYYY-MM.md`：按月自动生成的 Markdown 阅读归档，方便直接在 GitHub 仓库里浏览历史记录。

## 配置项（在 `.github/workflows/daily-digest.yml` 中可调整）

- `MAX_PER_SOURCE`: 每个网站每次抓取的最新文章数量（默认 `5`）
- `AI_MODEL`: GitHub Models 模型名（默认 `openai/gpt-4o-mini`）
