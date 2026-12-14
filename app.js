const STORAGE_KEYS = {
  theme: "qa_digest_theme",
  read: "qa_digest_read_ids",
};

// Fallback data so opening index.html directly via file:// works seamlessly
const FALLBACK_DATA = {
  updated_at: "2026-12-13T08:00:00+08:00",
  articles: [
    {
      id: "quanta-2026-12-12-prime-gaps",
      source: "quanta",
      source_name: "Quanta Magazine",
      title_zh: "数学家在素数分布的随机性猜想上取得关键突破",
      title_en: "Mathematicians Make Key Breakthrough on the Randomness of Prime Gaps",
      url: "https://www.quantamagazine.org/",
      published_at: "2026-12-12",
      tags: ["数学", "数论", "素数"],
      tldr: "新证明将大素数间隔的异常波动上界大幅收紧，使我们对素数是否真正遵循随机模型的理解迈出了近十年来最重要的一步。",
      key_points: [
        "尽管素数由确定性规则定义，但在宏观尺度上其分布表现出惊人的随机性；黎曼猜想正是刻画这种随机性的核心框架。",
        "研究团队改进了经典筛法与零点密度估计工具，首次在不依赖未证实猜想的前提下，排除了特定尺度上的极端素数空白区间。",
        "这一技术路线还可迁移至狄利克雷 L-函数族，为解析数论中多个长期悬而未决的均值估计问题提供新杠杆。",
        "作者指出，距离彻底解决克拉默猜想（Cramér's conjecture）仍有距离，但本次工作打通了此前被认为无法逾越的分析瓶颈。",
      ],
    },
    {
      id: "aeon-2026-12-12-attention-economy",
      source: "aeon",
      source_name: "Aeon",
      title_zh: "为什么「无聊」不是时间的浪费，而是深度思考的必要前提",
      title_en: "In Praise of Unstructured Boredom: Why Doing Nothing Sustains Deep Thought",
      url: "https://aeon.co/",
      published_at: "2026-12-12",
      tags: ["哲学", "心理学", "注意力"],
      tldr: "现代人习惯用碎片信息填满每一秒空隙，但这恰恰剥夺了大脑进入默认模式网络进行自我整合与创造性联想的机会。",
      key_points: [
        "从帕斯卡到海德格尔，哲学史一直将「无聊」视为人类直面存在本身、摆脱机械惯性的契机，而非需要立刻消除的故障。",
        "神经科学研究表明，当外部刺激暂停时，大脑的默认模式网络（DMN）才开始活跃，负责记忆巩固、长期规划与跨域灵感重组。",
        "算法推荐系统精准狙击了人类对轻微不适的本能逃避，将原本可以转化为反思的空白时间切割为高频多巴胺刺激。",
        "文章建议以「主动留白」替代被动的数字戒断——例如散步时不听播客、允许自己每周保留固定时段不携带任何屏幕。",
      ],
    },
  ],
};

const state = {
  articles: [],
  articleMap: new Map(),
  updatedAt: null,
  source: "all",
  readIds: new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.read) || "[]")),
};

const els = {
  updatedText: document.querySelector(".updated-text"),
  themeToggle: document.getElementById("theme-toggle"),
  sourceTabs: document.querySelectorAll(".tab-btn"),
  countAll: document.getElementById("count-all"),
  countQuanta: document.getElementById("count-quanta"),
  countAeon: document.getElementById("count-aeon"),
  countLesswrong: document.getElementById("count-lesswrong"),
  countRead: document.getElementById("count-read"),
  resultSummary: document.getElementById("result-summary"),
  articlesGrid: document.getElementById("articles-grid"),
  emptyState: document.getElementById("empty-state"),
  emptyTitle: document.getElementById("empty-title"),
  emptyDesc: document.getElementById("empty-desc"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  backdrop: document.getElementById("popover-backdrop"),
  popover: document.getElementById("points-popover"),
  popoverArrow: document.getElementById("popover-arrow"),
  popoverBadge: document.getElementById("popover-badge"),
  popoverClose: document.getElementById("popover-close"),
  popoverList: document.getElementById("popover-list"),
};

let hidePopoverTimer = null;
let activePopoverTarget = null;

function isMobileSheetMode() {
  return window.matchMedia("(max-width: 768px)").matches;
}

function isTwoColumnDesktop() {
  return window.matchMedia("(min-width: 821px)").matches;
}

function initTheme() {
  const stored = localStorage.getItem(STORAGE_KEYS.theme);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = stored || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(STORAGE_KEYS.theme, next);
}

function formatUpdatedAt(iso) {
  if (!iso) return "刚刚更新";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n) => String(n).padStart(2, "0");
  return `更新于 ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function saveReadIds() {
  localStorage.setItem(STORAGE_KEYS.read, JSON.stringify([...state.readIds]));
}

function getFilteredArticles() {
  return state.articles.filter((item) => {
    const isRead = state.readIds.has(item.id);
    if (state.source === "read") return isRead;
    if (isRead) return false;
    if (state.source === "quanta" && item.source !== "quanta") return false;
    if (state.source === "aeon" && item.source !== "aeon") return false;
    if (state.source === "lesswrong" && item.source !== "lesswrong") return false;
    return true;
  });
}

function renderCounts() {
  const unread = state.articles.filter((a) => !state.readIds.has(a.id));
  els.countAll.textContent = unread.length;
  els.countQuanta.textContent = unread.filter((a) => a.source === "quanta").length;
  els.countAeon.textContent = unread.filter((a) => a.source === "aeon").length;
  els.countLesswrong.textContent = unread.filter((a) => a.source === "lesswrong").length;
  els.countRead.textContent = state.articles.filter((a) => state.readIds.has(a.id)).length;
}

function fitTextSingleLine(el, maxPx, minPx) {
  el.style.fontSize = `${maxPx}px`;
  const available = el.clientWidth;
  if (available <= 0 || el.scrollWidth <= available) return;

  let low = minPx;
  let high = maxPx;
  let best = minPx;

  while (high - low > 0.35) {
    const mid = (low + high) / 2;
    el.style.fontSize = `${mid}px`;
    if (el.scrollWidth <= available) {
      best = mid;
      low = mid;
    } else {
      high = mid;
    }
  }
  el.style.fontSize = `${Math.floor(best * 10) / 10}px`;
}

function fitAllTitles() {
  if (!isTwoColumnDesktop()) {
    els.articlesGrid.querySelectorAll(".card-title-zh, .card-title-en").forEach((el) => {
      el.style.fontSize = "";
    });
    return;
  }
  els.articlesGrid.querySelectorAll(".card-title-zh").forEach((el) => {
    fitTextSingleLine(el, 19.2, 12);
  });
  els.articlesGrid.querySelectorAll(".card-title-en").forEach((el) => {
    fitTextSingleLine(el, 14.4, 10);
  });
}

function renderArticles() {
  hidePopoverImmediately();
  const list = getFilteredArticles();
  els.resultSummary.textContent =
    state.source === "read" ? `已读 ${list.length} 篇文章` : `未读 ${list.length} 篇文章`;

  if (list.length === 0) {
    els.articlesGrid.innerHTML = "";
    if (state.source === "read") {
      els.emptyTitle.textContent = "暂无已读文章";
      els.emptyDesc.textContent = "点击文章右上角的「已读」按钮，即可将其归档到这里。";
    } else {
      els.emptyTitle.textContent = "全部已读";
      els.emptyDesc.textContent = "当前分类没有未读文章，可切换其他来源或在「已读」中回看。";
    }
    els.emptyState.classList.remove("hidden");
    return;
  }

  els.emptyState.classList.add("hidden");
  els.articlesGrid.innerHTML = list
    .map((item) => {
      const isRead = state.readIds.has(item.id);
      const tagsHtml = (item.tags || [])
        .map((t) => `<span class="mini-tag">#${escapeHtml(t)}</span>`)
        .join("");

      return `
        <article class="article-card" data-id="${escapeHtml(item.id)}" data-source="${escapeHtml(item.source)}">
          <div class="card-header">
            <div class="card-meta-left">
              <span class="source-badge ${escapeHtml(item.source)}">${escapeHtml(item.source_name)}</span>
              <span class="meta-text">${escapeHtml(item.published_at)}</span>
            </div>
            <button class="read-btn ${isRead ? "is-read" : ""}" data-action="toggle-read" type="button" title="${isRead ? "移回未读" : "标记为已读"}" aria-label="${isRead ? "移回未读" : "标记为已读"}">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>${isRead ? "移回未读" : "已读"}</span>
            </button>
          </div>

          <div class="card-content">
            <h2 class="card-title-zh" title="${escapeHtml(item.title_zh)}">
              <a class="card-title-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title_zh)}</a>
            </h2>
            <p class="card-title-en" title="${escapeHtml(item.title_en)}">${escapeHtml(item.title_en)}</p>
            <p class="card-tldr" data-article-id="${escapeHtml(item.id)}">${escapeHtml(item.tldr)}</p>
          </div>

          <div class="card-footer">
            <div class="card-tags">${tagsHtml}</div>
          </div>
        </article>
      `;
    })
    .join("");

  requestAnimationFrame(fitAllTitles);
}

/* Hover Dialogue Popover (Desktop) / Bottom Sheet (Mobile) */
function positionPopover(targetEl) {
  if (isMobileSheetMode()) return;

  const rect = targetEl.getBoundingClientRect();
  const pop = els.popover;
  const gap = 12;
  const margin = 12;

  const popWidth = pop.offsetWidth;
  const popHeight = pop.offsetHeight;

  let placement = "bottom";
  let top = rect.bottom + gap;
  if (top + popHeight > window.innerHeight - margin && rect.top - gap - popHeight >= margin) {
    placement = "top";
    top = rect.top - gap - popHeight;
  } else if (top + popHeight > window.innerHeight - margin) {
    top = Math.max(margin, window.innerHeight - margin - popHeight);
  }

  let left = rect.left + (rect.width - popWidth) / 2;
  left = Math.max(margin, Math.min(left, window.innerWidth - margin - popWidth));

  pop.dataset.placement = placement;
  pop.style.top = `${Math.round(top)}px`;
  pop.style.left = `${Math.round(left)}px`;

  const targetCenterX = rect.left + rect.width / 2;
  const arrowLeft = Math.max(18, Math.min(targetCenterX - left - 6, popWidth - 30));
  els.popoverArrow.style.left = `${Math.round(arrowLeft)}px`;
}

function showPopover(targetEl, articleId) {
  clearTimeout(hidePopoverTimer);
  const article = state.articleMap.get(articleId);
  if (!article || !article.key_points || article.key_points.length === 0) return;

  activePopoverTarget = targetEl;
  els.popover.dataset.source = article.source;
  els.popoverBadge.textContent = `${article.source_name} · 核心要点`;
  els.popoverList.innerHTML = article.key_points
    .map((pt) => `<li>${escapeHtml(pt)}</li>`)
    .join("");

  if (isMobileSheetMode()) {
    els.backdrop.classList.add("visible");
    els.backdrop.setAttribute("aria-hidden", "false");
  } else {
    positionPopover(targetEl);
  }

  els.popover.classList.add("visible");
  els.popover.setAttribute("aria-hidden", "false");
}

function scheduleHidePopover() {
  clearTimeout(hidePopoverTimer);
  hidePopoverTimer = setTimeout(() => {
    hidePopoverImmediately();
  }, 160);
}

function hidePopoverImmediately() {
  clearTimeout(hidePopoverTimer);
  activePopoverTarget = null;
  els.popover.classList.remove("visible");
  els.popover.setAttribute("aria-hidden", "true");
  els.backdrop.classList.remove("visible");
  els.backdrop.setAttribute("aria-hidden", "true");
}

function bindEvents() {
  els.themeToggle.addEventListener("click", toggleTheme);

  els.sourceTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.source = btn.dataset.source;
      els.sourceTabs.forEach((b) => b.classList.toggle("active", b === btn));
      renderArticles();
    });
  });

  // Mark read/unread clicks & Mobile tap on summary to open bottom sheet
  els.articlesGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".article-card");
    if (!card) return;
    const id = card.dataset.id;

    if (e.target.closest('[data-action="toggle-read"]')) {
      if (state.readIds.has(id)) {
        state.readIds.delete(id);
      } else {
        state.readIds.add(id);
      }
      saveReadIds();
      renderCounts();
      renderArticles();
      return;
    }

    // On mobile/touch, tap anywhere in card content (except the original-article title link) to show key points
    const content = e.target.closest(".card-content");
    if (
      content &&
      !e.target.closest(".card-title-link") &&
      (isMobileSheetMode() || window.matchMedia("(hover: none)").matches)
    ) {
      const tldr = content.querySelector(".card-tldr");
      if (!tldr) return;
      if (activePopoverTarget === tldr && els.popover.classList.contains("visible")) {
        hidePopoverImmediately();
      } else {
        showPopover(tldr, tldr.dataset.articleId);
      }
    }
  });

  // Desktop hover on summary text (.card-tldr) shows dialogue popover
  els.articlesGrid.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch" || isMobileSheetMode()) return;
    const tldr = e.target.closest(".card-tldr");
    if (!tldr) return;
    if (tldr === activePopoverTarget && els.popover.classList.contains("visible")) {
      clearTimeout(hidePopoverTimer);
      return;
    }
    showPopover(tldr, tldr.dataset.articleId);
  });

  els.articlesGrid.addEventListener("pointerout", (e) => {
    if (e.pointerType === "touch" || isMobileSheetMode()) return;
    const tldr = e.target.closest(".card-tldr");
    if (!tldr) return;
    const to = e.relatedTarget;
    if (to && (tldr.contains(to) || els.popover.contains(to))) return;
    scheduleHidePopover();
  });

  els.popover.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "touch" || isMobileSheetMode()) return;
    clearTimeout(hidePopoverTimer);
  });

  els.popover.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "touch" || isMobileSheetMode()) return;
    const to = e.relatedTarget;
    if (to && activePopoverTarget && activePopoverTarget.contains(to)) return;
    scheduleHidePopover();
  });

  els.backdrop.addEventListener("click", hidePopoverImmediately);
  els.popoverClose.addEventListener("click", hidePopoverImmediately);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hidePopoverImmediately();
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    hidePopoverImmediately();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitAllTitles, 80);
  });

  window.addEventListener(
    "scroll",
    () => {
      if (!isMobileSheetMode() && activePopoverTarget && els.popover.classList.contains("visible")) {
        positionPopover(activePopoverTarget);
      }
    },
    { passive: true }
  );

  els.resetFiltersBtn.addEventListener("click", () => {
    state.source = "all";
    els.sourceTabs.forEach((b) => b.classList.toggle("active", b.dataset.source === "all"));
    renderArticles();
  });
}

async function loadData() {
  try {
    const res = await fetch("./data/articles.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return FALLBACK_DATA;
  }
}

async function init() {
  initTheme();
  bindEvents();
  const data = await loadData();
  state.articles = data.articles || [];
  state.articleMap = new Map(state.articles.map((a) => [a.id, a]));
  state.updatedAt = data.updated_at;
  els.updatedText.textContent = formatUpdatedAt(state.updatedAt);
  renderCounts();
  renderArticles();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitAllTitles);
  }
}

init();
