#!/usr/bin/env python3
"""Fetch latest articles from Quanta Magazine & Aeon and summarize via Cloudflare Workers AI."""

from __future__ import annotations

import hashlib
import json
import os
import re
import sys
import time
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any

import feedparser
import httpx
import trafilatura
from bs4 import BeautifulSoup

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT_DIR / "data" / "articles.json"
ARCHIVE_DIR = ROOT_DIR / "archive"

SOURCES = [
    {
        "key": "quanta",
        "name": "Quanta Magazine",
        "feeds": [
            "https://api.quantamagazine.org/feed/",
            "https://www.quantamagazine.org/feed/",
        ],
    },
    {
        "key": "aeon",
        "name": "Aeon",
        "feeds": [
            "https://aeon.co/feed.rss",
        ],
    },
    {
        "key": "lesswrong",
        "name": "LessWrong",
        "feeds": [
            "https://www.lesswrong.com/feed.xml?view=curated",
        ],
    },
]

MAX_PER_SOURCE = int(os.environ.get("MAX_PER_SOURCE", "5"))
AI_MODEL = os.environ.get("AI_MODEL", "@cf/meta/llama-3.3-70b-instruct-fp8-fast")

# Keep input concise to save daily free Neurons and stay well inside context limits
MAX_CONTENT_CHARS = 12000
HEAD_CHARS = 9000
TAIL_CHARS = 3000

HTTP_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

MOCK_URLS = {
    "https://www.quantamagazine.org/",
    "https://aeon.co/",
}

SYSTEM_PROMPT = """你是一位精通科学、哲学与人文社科的资深中文编辑，为个人深度阅读站点「夜航船」撰写文章提要。
请根据提供的英文文章标题与正文，输出严格的 JSON 对象，包含以下字段：
- "title_zh": 简洁、准确、有杂志感的中文标题，尽量控制在 16~24 个汉字以内（不要加书名号或多余标点）。
- "tldr": 一段精炼的核心概要（65~110 个汉字），直接交代文章的核心问题、关键发现或核心论点。
- "key_points": 包含 3~4 条要点的字符串数组，每条 45~85 个汉字，层次清晰、有具体信息量，不要空泛套话。
- "tags": 包含 2~3 个简短中文主题标签的字符串数组（例如：["数学", "数论"] 或 ["哲学", "心理学"]）。

只返回合法 JSON 对象本身，不要输出 Markdown 代码块标记或任何额外解释。"""


def now_beijing_iso() -> str:
    tz = timezone(timedelta(hours=8))
    return datetime.now(tz).replace(microsecond=0).isoformat()


def make_article_id(source_key: str, url: str) -> str:
    digest = hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
    return f"{source_key}-{digest}"


def parse_published_date(entry: Any) -> str:
    for field in ("published_parsed", "updated_parsed"):
        parsed = entry.get(field)
        if parsed:
            try:
                return f"{parsed.tm_year:04d}-{parsed.tm_mon:02d}-{parsed.tm_mday:02d}"
            except Exception:
                pass
    for field in ("published", "updated"):
        raw = entry.get(field)
        if raw:
            try:
                dt = parsedate_to_datetime(raw)
                return dt.strftime("%Y-%m-%d")
            except Exception:
                pass
    return datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d")


def strip_html(html_text: str) -> str:
    if not html_text:
        return ""
    soup = BeautifulSoup(html_text, "html.parser")
    text = soup.get_text("\n", strip=True)
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def trim_content(text: str) -> str:
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if len(text) <= MAX_CONTENT_CHARS:
        return text
    return (
        text[:HEAD_CHARS].rstrip()
        + "\n\n[...中段略...]\n\n"
        + text[-TAIL_CHARS:].lstrip()
    )


def fetch_feed(feed_urls: list[str], client: httpx.Client) -> list[Any]:
    for url in feed_urls:
        try:
            resp = client.get(url, timeout=20.0, follow_redirects=True)
            resp.raise_for_status()
            parsed = feedparser.parse(resp.text)
            if parsed.entries:
                return list(parsed.entries)
        except Exception as exc:
            print(f"[WARN] Failed to fetch feed {url}: {exc}", file=sys.stderr)
    return []


def extract_article_text(url: str, entry: Any, client: httpx.Client) -> str:
    # Check if RSS already provides rich full-text content (e.g. LessWrong)
    rss_chunks = []
    if entry.get("content"):
        for item in entry.content:
            if item.get("value"):
                rss_chunks.append(strip_html(item["value"]))
    if not rss_chunks and entry.get("summary"):
        rss_chunks.append(strip_html(entry["summary"]))
    rss_text = "\n\n".join(rss_chunks).strip()
    if len(rss_text) >= 1500:
        return trim_content(rss_text)

    try:
        resp = client.get(url, timeout=25.0, follow_redirects=True)
        resp.raise_for_status()
        extracted = trafilatura.extract(
            resp.text,
            include_comments=False,
            include_tables=False,
            no_fallback=False,
        )
        if extracted and len(extracted.strip()) > 300:
            return trim_content(extracted)
    except Exception as exc:
        print(f"[WARN] Page fetch failed for {url}: {exc}", file=sys.stderr)

    return trim_content(rss_text)


def extract_json_object(raw: str) -> dict[str, Any]:
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip(), flags=re.DOTALL)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            return json.loads(cleaned[start : end + 1])
        raise


def summarize_with_ai(
    http_client: httpx.Client,
    endpoint: str,
    api_token: str,
    source_name: str,
    title_en: str,
    article_text: str,
) -> dict[str, Any]:
    user_prompt = (
        f"来源：{source_name}\n"
        f"英文标题：{title_en}\n\n"
        f"文章正文：\n{article_text}"
    )

    headers = {
        "Authorization": f"Bearer {api_token}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": AI_MODEL,
        "temperature": 0.3,
        "max_tokens": 900,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
    }

    last_err: Exception | None = None
    for attempt in range(1, 4):
        try:
            resp = http_client.post(
                endpoint,
                headers=headers,
                json=payload,
                timeout=60.0,
            )
            if resp.status_code != 200:
                raise RuntimeError(
                    f"HTTP {resp.status_code}: {resp.text[:300]}"
                )
            body = resp.json()
            raw = (
                body.get("choices", [{}])[0]
                .get("message", {})
                .get("content", "")
            )
            if not raw:
                raise ValueError(f"Empty AI content: {str(body)[:300]}")

            data = extract_json_object(raw)

            title_zh = str(data.get("title_zh", "")).strip() or title_en
            tldr = str(data.get("tldr", "")).strip()
            key_points = [
                str(p).strip()
                for p in (data.get("key_points") or [])
                if str(p).strip()
            ][:4]
            tags = [
                str(t).strip().lstrip("#")
                for t in (data.get("tags") or [])
                if str(t).strip()
            ][:3]

            if not tldr or not key_points:
                raise ValueError("Incomplete summary JSON returned by model")

            return {
                "title_zh": title_zh,
                "tldr": tldr,
                "key_points": key_points,
                "tags": tags or [source_name],
            }
        except Exception as exc:
            last_err = exc
            wait_sec = 4 * attempt
            print(
                f"[WARN] AI summarize attempt {attempt} failed ({exc}); retrying in {wait_sec}s...",
                file=sys.stderr,
            )
            time.sleep(wait_sec)

    raise RuntimeError(f"AI summarization failed after retries: {last_err}")


def load_existing_state() -> tuple[dict[str, dict[str, Any]], str]:
    if not DATA_PATH.exists():
        return {}, ""
    try:
        payload = json.loads(DATA_PATH.read_text(encoding="utf-8"))
        updated_at = str(payload.get("updated_at") or "")
        articles = payload.get("articles", [])
        by_url = {
            a["url"]: a
            for a in articles
            if isinstance(a, dict)
            and a.get("url")
            and a["url"] not in MOCK_URLS
        }
        return by_url, updated_at
    except Exception as exc:
        print(f"[WARN] Could not load existing data: {exc}", file=sys.stderr)
        return {}, ""


def write_markdown_archives(articles: list[dict[str, Any]]) -> None:
    """Write permanent monthly Markdown archives under archive/YYYY-MM.md."""
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)
    by_month: dict[str, list[dict[str, Any]]] = {}
    for item in articles:
        pub = str(item.get("published_at") or "unknown")
        month = pub[:7] if len(pub) >= 7 else "unknown"
        by_month.setdefault(month, []).append(item)

    for month, items in sorted(by_month.items()):
        lines = [f"# 夜航船归档 · {month}", ""]
        for art in items:
            tags_str = " ".join(f"`#{t}`" for t in (art.get("tags") or []))
            lines.append(f"## [{art['title_zh']}]({art['url']})")
            lines.append(f"*{art['title_en']}*")
            lines.append("")
            lines.append(
                f"- **来源**：{art['source_name']}　|　**日期**：{art['published_at']}"
                + (f"　|　**标签**：{tags_str}" if tags_str else "")
            )
            lines.append("")
            lines.append(f"> {art['tldr']}")
            lines.append("")
            for pt in art.get("key_points") or []:
                lines.append(f"- {pt}")
            lines.append("")
            lines.append("---")
            lines.append("")

        archive_file = ARCHIVE_DIR / f"{month}.md"
        archive_file.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")


def main() -> int:
    cf_account_id = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "").strip()
    cf_api_token = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
    if not cf_account_id or not cf_api_token:
        print(
            "[ERROR] CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN environment variables are required.",
            file=sys.stderr,
        )
        return 1

    ai_endpoint = (
        f"https://api.cloudflare.com/client/v4/accounts/{cf_account_id}/ai/v1/chat/completions"
    )
    existing_by_url, prev_updated_at = load_existing_state()
    new_count = 0

    with httpx.Client(headers=HTTP_HEADERS) as http_client:
        for src in SOURCES:
            print(f"[INFO] Fetching feed for {src['name']}...")
            entries = fetch_feed(src["feeds"], http_client)
            if not entries:
                print(f"[WARN] No entries found for {src['name']}", file=sys.stderr)
                continue

            selected = entries[:MAX_PER_SOURCE]
            print(f"[INFO] Processing latest {len(selected)} entries from {src['name']}")

            for entry in selected:
                url = (entry.get("link") or "").strip()
                title_en = (entry.get("title") or "").strip()
                if not url or not title_en:
                    continue

                if url in existing_by_url:
                    print(f"[SKIP] Already summarized: {title_en}")
                    continue

                print(f"[NEW] Summarizing: {title_en}")
                text = extract_article_text(url, entry, http_client)
                if not text:
                    print(f"[WARN] Empty content for {url}, skipping.", file=sys.stderr)
                    continue

                try:
                    summary = summarize_with_ai(
                        http_client,
                        ai_endpoint,
                        cf_api_token,
                        src["name"],
                        title_en,
                        text,
                    )
                except Exception as exc:
                    print(f"[ERROR] Failed to summarize {url}: {exc}", file=sys.stderr)
                    continue

                existing_by_url[url] = {
                    "id": make_article_id(src["key"], url),
                    "source": src["key"],
                    "source_name": src["name"],
                    "title_zh": summary["title_zh"],
                    "title_en": title_en,
                    "url": url,
                    "published_at": parse_published_date(entry),
                    "tags": summary["tags"],
                    "tldr": summary["tldr"],
                    "key_points": summary["key_points"],
                }
                new_count += 1
                time.sleep(1.0)

    merged = sorted(
        existing_by_url.values(),
        key=lambda x: (x.get("published_at", ""), x.get("id", "")),
        reverse=True,
    )

    if not merged:
        print("[WARN] No articles available to write; keeping existing file.", file=sys.stderr)
        return 0

    now_iso = now_beijing_iso()
    now_dt = datetime.fromisoformat(now_iso)
    today_str = now_dt.strftime("%Y-%m-%d")
    prev_date_str = prev_updated_at[:10] if len(prev_updated_at) >= 10 else ""
    is_manual = os.environ.get("GITHUB_EVENT_NAME", "") == "workflow_dispatch"
    is_daily_heartbeat = now_dt.hour >= 7 and prev_date_str < today_str

    if new_count == 0 and not is_manual and not is_daily_heartbeat:
        print("[DONE] No new articles and daily heartbeat already updated; skipping write.")
        return 0

    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    output = {
        "updated_at": now_iso,
        "articles": merged,
    }
    DATA_PATH.write_text(
        json.dumps(output, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    if new_count > 0 or not ARCHIVE_DIR.exists():
        write_markdown_archives(merged)
    reason = "new articles" if new_count > 0 else ("manual run" if is_manual else "daily morning heartbeat")
    print(f"[DONE] Saved {len(merged)} articles ({new_count} new, reason={reason}) to {DATA_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
