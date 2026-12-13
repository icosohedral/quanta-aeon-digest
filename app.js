const STORAGE_KEYS = {
  theme: "qa_digest_theme",
  saved: "qa_digest_saved_ids",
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
    {
      id: "quanta-2026-12-11-quantum-error",
      source: "quanta",
      source_name: "Quanta Magazine",
      title_zh: "量子纠错码的新范式：用更少物理比特实现容错计算",
      title_en: "A New Paradigm in Quantum Error Correction Cuts Hardware Overhead Dramatically",
      url: "https://www.quantamagazine.org/",
      published_at: "2026-12-11",
      tags: ["量子计算", "物理", "计算机科学"],
      tldr: "新一代低密度奇偶校验（qLDPC）量子码在实验平台上验证了远低于传统表面码的开销，让千比特级实用量子计算机的时间表明显提前。",
      key_points: [
        "传统表面码虽然只需要二维近邻连接，但每编码一个逻辑比特往往需要数百甚至上千个物理比特，硬件扩张代价极高。",
        "新型 qLDPC 方案通过引入少量非局域长程连接，将编码效率提升了一个数量级，同时保持了可接受的解码复杂度。",
        "中性原子阵列与离子阱架构天然具备动态重排比特的能力，成为率先落地这类高效率纠错码的理想载体。",
        "下一步的关键挑战在于如何在不破坏容错阈值的条件下，高效执行跨逻辑比特的通用量子门操作。",
      ],
    },
    {
      id: "aeon-2026-12-10-urban-memory",
      source: "aeon",
      source_name: "Aeon",
      title_zh: "城市如何遗忘：地图、废墟与集体记忆的政治学",
      title_en: "How Cities Forget: Maps, Ruins and the Politics of Collective Memory",
      url: "https://aeon.co/",
      published_at: "2026-12-10",
      tags: ["历史", "城市文化", "社会学"],
      tldr: "城市更新从来不只是空间规划问题；每一次街道重命名与旧区改造，都在无声地重写市民关于「我们是谁」的共同记忆。",
      key_points: [
        "建筑与街区格局承载着非文字化的历史档案，当物理地标被抹除时，依附其上的口述史与社群认同也会迅速瓦解。",
        "通过对比柏林、东京与里斯本在战后及灾后重建中的不同选择，作者展示了「保留创伤痕迹」与「彻底翻新」各自的心理代价。",
        "数字化街景存档看似留住了视觉影像，却无法替代身体在真实空间中行走时触发的多感官记忆。",
        "真正有生命力的城市保护并非把旧城变成静态博物馆，而是让历史层理与当代日常生活发生持续对话。",
      ],
    },
    {
      id: "quanta-2026-12-09-cellular-clock",
      source: "quanta",
      source_name: "Quanta Magazine",
      title_zh: "细胞内部隐藏的「多时钟系统」如何协调发育节奏",
      title_en: "How Hidden Clocks Inside Cells Synchronize the Tempo of Development",
      url: "https://www.quantamagazine.org/",
      published_at: "2026-12-09",
      tags: ["生物学", "发育生物", "复杂系统"],
      tldr: "胚胎发育并非由单一主时钟驱动，而是依靠代谢速率、蛋白降解周期与基因振荡网络的多层耦合来精确控制不同物种的生长速度。",
      key_points: [
        "人类与小鼠共享几乎相同的核心发育基因蓝图，但人类胚胎的发育节奏却慢了数倍，原因长期成谜。",
        "最新单细胞成像实验发现，决定发育速度的并非基因序列差异，而是线粒体代谢通量与蛋白质周转率构成的全局生化节拍。",
        "人为微调细胞内 NAD+/NADH 比例即可在体外类器官中加快或放慢体节形成周期，证明代谢本身就是时间信号。",
        "这一发现不仅解释了物种间体型与寿命的演化权衡，也为再生医学中控制干细胞分化时长提供了直接抓手。",
      ],
    },
    {
      id: "aeon-2026-12-08-translation-ai",
      source: "aeon",
      source_name: "Aeon",
      title_zh: "当机器能够翻译一切语言，我们还会失去什么？",
      title_en: "When Machines Translate Everything, What Remains Untranslatable?",
      url: "https://aeon.co/",
      published_at: "2026-12-08",
      tags: ["语言学", "人工智能", "文化"],
      tldr: "即时翻译消除了跨语言沟通的摩擦，但恰恰是这种「摩擦」与不可译性，迫使我们真正理解另一种文化看待世界的独特方式。",
      key_points: [
        "将语言视为可无损互换的信息编码是现代计算主义的常见误区，实际上每种语言都内嵌了特定的分类方式与情感纹理。",
        "统计与神经网络翻译倾向于向高频、平顺的表达收敛，这在无形中削平了文学作品里的陌生感、方言张力与修辞实验。",
        "学习一门外语的深层价值并不只在于获取实用工具，而在于经历一种「自我偏移」，发现母语并非唯一自然的现实切分方式。",
        "在 AI 翻译普及的时代，人类译者的角色正从「信息搬运工」转向「文化语境的阐释者与风格守护者」。",
      ],
    },
  ],
};

const state = {
  articles: [],
  articleMap: new Map(),
  updatedAt: null,
  source: "all",
  tag: null,
  query: "",
  savedIds: new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.saved) || "[]")),
};

const els = {
  updatedText: document.querySelector(".updated-text"),
  themeToggle: document.getElementById("theme-toggle"),
  sourceTabs: document.querySelectorAll(".tab-btn"),
  countAll: document.getElementById("count-all"),
  countQuanta: document.getElementById("count-quanta"),
  countAeon: document.getElementById("count-aeon"),
  countSaved: document.getElementById("count-saved"),
  searchInput: document.getElementById("search-input"),
  tagStrip: document.getElementById("tag-strip"),
  resultSummary: document.getElementById("result-summary"),
  articlesGrid: document.getElementById("articles-grid"),
  emptyState: document.getElementById("empty-state"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  popover: document.getElementById("points-popover"),
  popoverArrow: document.getElementById("popover-arrow"),
  popoverBadge: document.getElementById("popover-badge"),
  popoverList: document.getElementById("popover-list"),
};

let hidePopoverTimer = null;
let activePopoverTarget = null;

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

function saveBookmarks() {
  localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify([...state.savedIds]));
}

function getFilteredArticles() {
  const q = state.query.trim().toLowerCase();
  return state.articles.filter((item) => {
    if (state.source === "quanta" && item.source !== "quanta") return false;
    if (state.source === "aeon" && item.source !== "aeon") return false;
    if (state.source === "saved" && !state.savedIds.has(item.id)) return false;
    if (state.tag && !(item.tags || []).includes(state.tag)) return false;
    if (q) {
      const haystack = [
        item.title_zh,
        item.title_en,
        item.tldr,
        ...(item.key_points || []),
        ...(item.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function renderCounts() {
  els.countAll.textContent = state.articles.length;
  els.countQuanta.textContent = state.articles.filter((a) => a.source === "quanta").length;
  els.countAeon.textContent = state.articles.filter((a) => a.source === "aeon").length;
  els.countSaved.textContent = state.articles.filter((a) => state.savedIds.has(a.id)).length;
}

function renderTags() {
  const tagCounts = new Map();
  state.articles.forEach((a) => {
    (a.tags || []).forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1));
  });

  const sortedTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([tag]) => tag);

  els.tagStrip.innerHTML = sortedTags
    .map(
      (tag) =>
        `<button class="tag-pill ${state.tag === tag ? "active" : ""}" data-tag="${escapeHtml(tag)}" type="button"># ${escapeHtml(tag)}</button>`
    )
    .join("");
}

function fitTextSingleLine(el, maxPx, minPx) {
  el.style.fontSize = `${maxPx}px`;
  const available = el.clientWidth;
  if (available <= 0) return;

  if (el.scrollWidth <= available) return;

  // Binary search for the largest font size that fits on one line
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
  els.resultSummary.textContent = `共 ${list.length} 篇文章`;

  if (list.length === 0) {
    els.articlesGrid.innerHTML = "";
    els.emptyState.classList.remove("hidden");
    return;
  }

  els.emptyState.classList.add("hidden");
  els.articlesGrid.innerHTML = list
    .map((item) => {
      const isSaved = state.savedIds.has(item.id);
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
            <button class="bookmark-btn ${isSaved ? "saved" : ""}" data-action="bookmark" type="button" title="${isSaved ? "取消收藏" : "收藏稍后阅读"}" aria-label="收藏">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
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

/* Hover Dialogue Popover */
function positionPopover(targetEl) {
  const rect = targetEl.getBoundingClientRect();
  const pop = els.popover;
  const gap = 12;
  const margin = 12;

  const popWidth = pop.offsetWidth;
  const popHeight = pop.offsetHeight;

  // Prefer below the content; flip above if not enough space below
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

  // Point arrow toward horizontal center of target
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

  // Measure and position before showing
  positionPopover(targetEl);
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

  els.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderArticles();
  });

  els.tagStrip.addEventListener("click", (e) => {
    const btn = e.target.closest(".tag-pill");
    if (!btn) return;
    const tag = btn.dataset.tag;
    state.tag = state.tag === tag ? null : tag;
    renderTags();
    renderArticles();
  });

  // Bookmark clicks
  els.articlesGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".article-card");
    if (!card) return;
    const id = card.dataset.id;

    if (e.target.closest('[data-action="bookmark"]')) {
      if (state.savedIds.has(id)) {
        state.savedIds.delete(id);
      } else {
        state.savedIds.add(id);
      }
      saveBookmarks();
      renderCounts();
      renderArticles();
    }
  });

  // Hover on summary text (.card-tldr) shows dialogue popover
  els.articlesGrid.addEventListener("pointerover", (e) => {
    const tldr = e.target.closest(".card-tldr");
    if (!tldr) return;
    if (tldr === activePopoverTarget && els.popover.classList.contains("visible")) {
      clearTimeout(hidePopoverTimer);
      return;
    }
    showPopover(tldr, tldr.dataset.articleId);
  });

  els.articlesGrid.addEventListener("pointerout", (e) => {
    const tldr = e.target.closest(".card-tldr");
    if (!tldr) return;
    const to = e.relatedTarget;
    if (to && (tldr.contains(to) || els.popover.contains(to))) return;
    scheduleHidePopover();
  });

  els.popover.addEventListener("pointerenter", () => {
    clearTimeout(hidePopoverTimer);
  });

  els.popover.addEventListener("pointerleave", (e) => {
    const to = e.relatedTarget;
    if (to && activePopoverTarget && activePopoverTarget.contains(to)) return;
    scheduleHidePopover();
  });

  // Reposition or close popover on scroll / resize
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    hidePopoverImmediately();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitAllTitles, 80);
  });

  window.addEventListener(
    "scroll",
    () => {
      if (activePopoverTarget && els.popover.classList.contains("visible")) {
        positionPopover(activePopoverTarget);
      }
    },
    { passive: true }
  );

  els.resetFiltersBtn.addEventListener("click", () => {
    state.source = "all";
    state.tag = null;
    state.query = "";
    els.searchInput.value = "";
    els.sourceTabs.forEach((b) => b.classList.toggle("active", b.dataset.source === "all"));
    renderTags();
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
  renderTags();
  renderArticles();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitAllTitles);
  }
}

init();
