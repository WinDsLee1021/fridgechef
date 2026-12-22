/**
 * 鮮煮 FridgeChef — 主程式邏輯
 * 核心特色：
 * 1. 零閃爍持久化食材卡片 DOM（開啟、切分類、搜尋、打勾全程不銷毀重建 <img>）
 * 2. 一菜一專屬驗證實拍圖（絕不出現菜名與圖不符之錯配）
 * 3. 智慧配對、份量營養即時換算、步驟打勾、內建倒數計時器與缺料採買清單
 */

(function () {
  'use strict';

  const {
    INGREDIENT_CATEGORIES,
    DEFAULT_INGREDIENTS,
    CUISINE_FILTERS,
    QUICK_SEARCH_TAGS,
    RECIPES
  } = window.FRIDGE_DATA;

  const STORAGE_KEYS = {
    selected: 'fridgechef_v2_selected',
    customIngs: 'fridgechef_v2_custom_ings',
    saved: 'fridgechef_v2_saved',
    shopping: 'fridgechef_v2_shopping'
  };

  // ---------- Application State ----------
  const state = {
    activeTab: 'ingredients',
    ingCategory: 'all',
    ingSearch: '',
    suggestCuisine: 'all',
    exploreSubtab: 'search',
    exploreCuisine: 'all',
    recipeSearch: '',
    selectedIds: new Set(loadJSON(STORAGE_KEYS.selected, [])),
    customIngredients: loadJSON(STORAGE_KEYS.customIngs, []),
    savedRecipeIds: new Set(loadJSON(STORAGE_KEYS.saved, [])),
    shoppingList: loadJSON(STORAGE_KEYS.shopping, []), // [{ id, name, bought }]
    activeRecipeId: null,
    activeServings: 2,
    checkedSteps: new Set(),
    // Cooking Timer
    timerSecondsLeft: 0,
    timerRunning: false,
    timerInterval: null
  };

  // Persistent DOM card map: ingredientId -> button element (never destroyed on filter/toggle)
  const ingCardMap = new Map();

  // ---------- Helpers ----------
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) { /* ignore storage quota error */ }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getAllIngredients() {
    return [...DEFAULT_INGREDIENTS, ...state.customIngredients];
  }

  function getIngredientById(id) {
    return getAllIngredients().find((x) => x.id === id) || null;
  }

  function getIngredientName(id) {
    const item = getIngredientById(id);
    return item ? item.name : id;
  }

  function formatAmount(val) {
    if (Math.abs(val - Math.round(val)) < 0.05) return String(Math.round(val));
    return String(Math.round(val * 10) / 10);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  }

  // Fallback inline SVG data URL only if an image file is unexpectedly missing
  function createFallbackSvg(label) {
    const safe = String(label || '食材').slice(0, 6);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="100%" height="100%" fill="#E8ECE6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#3A6B52" font-family="sans-serif" font-size="24" font-weight="700">${safe}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // ---------- Recipe Matching Engine ----------
  function evaluateRecipe(recipe) {
    const selected = state.selectedIds;
    const total = recipe.ingredients.length;
    const matched = [];
    const missing = [];

    for (const req of recipe.ingredients) {
      if (selected.has(req.id)) {
        matched.push(req);
      } else {
        missing.push(req);
      }
    }

    const percent = total > 0 ? Math.round((matched.length / total) * 100) : 0;
    return {
      recipe,
      matched,
      missing,
      matchedCount: matched.length,
      missingCount: missing.length,
      percent
    };
  }

  function getRankedMatches(cuisineFilter) {
    const list = RECIPES.filter((r) => cuisineFilter === 'all' || r.cuisine === cuisineFilter)
      .map(evaluateRecipe);

    list.sort((a, b) => {
      if (b.percent !== a.percent) return b.percent - a.percent;
      if (a.missingCount !== b.missingCount) return a.missingCount - b.missingCount;
      if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount;
      return a.recipe.time - b.recipe.time;
    });
    return list;
  }

  // ---------- Zero-Flicker Ingredient Grid ----------
  function createIngredientCardElement(ing) {
    const isCustom = !ing.img;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ing-card' + (state.selectedIds.has(ing.id) ? ' is-selected' : '');
    btn.dataset.id = ing.id;
    btn.dataset.category = ing.category;
    btn.dataset.lowfat = ing.isLowFat ? '1' : '0';
    btn.dataset.name = ing.name.toLowerCase();
    btn.setAttribute('aria-pressed', state.selectedIds.has(ing.id) ? 'true' : 'false');

    const mediaDiv = document.createElement('div');
    mediaDiv.className = 'ing-media';

    if (isCustom) {
      const tile = document.createElement('div');
      tile.className = 'ing-custom-tile';
      tile.innerHTML = `<span>${escapeHTML(ing.name.slice(0, 2))}</span><small>自訂食材</small>`;
      mediaDiv.appendChild(tile);
    } else {
      const img = document.createElement('img');
      img.src = ing.img;
      img.alt = ing.name;
      img.width = 320;
      img.height = 320;
      img.loading = 'eager';
      img.decoding = 'sync';
      img.draggable = false;
      img.onerror = function () {
        this.onerror = null;
        this.src = createFallbackSvg(ing.name);
      };
      mediaDiv.appendChild(img);
    }

    if (ing.isLowFat) {
      const badge = document.createElement('span');
      badge.className = 'ing-lowfat-dot';
      badge.textContent = '減脂';
      mediaDiv.appendChild(badge);
    }

    const check = document.createElement('span');
    check.className = 'ing-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    mediaDiv.appendChild(check);

    const body = document.createElement('div');
    body.className = 'ing-body';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'ing-name';
    nameSpan.textContent = ing.name;
    body.appendChild(nameSpan);

    if (isCustom) {
      const del = document.createElement('span');
      del.className = 'ing-del-btn';
      del.title = '移除自訂食材';
      del.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        removeCustomIngredient(ing.id);
      });
      body.appendChild(del);
    }

    btn.appendChild(mediaDiv);
    btn.appendChild(body);

    btn.addEventListener('click', () => toggleIngredient(ing.id));
    return btn;
  }

  function initIngredientGridOnce() {
    const grid = document.getElementById('ingredientGrid');
    const frag = document.createDocumentFragment();
    for (const ing of getAllIngredients()) {
      const card = createIngredientCardElement(ing);
      ingCardMap.set(ing.id, card);
      frag.appendChild(card);
    }
    grid.appendChild(frag);
    applyIngredientFilter();
  }

  // Only toggles CSS class — NEVER touches <img> DOM
  function syncIngredientCardUI(id) {
    const card = ingCardMap.get(id);
    if (!card) return;
    const isSel = state.selectedIds.has(id);
    card.classList.toggle('is-selected', isSel);
    card.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  }

  function syncAllIngredientCardsUI() {
    for (const [id, card] of ingCardMap.entries()) {
      const isSel = state.selectedIds.has(id);
      card.classList.toggle('is-selected', isSel);
      card.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    }
  }

  // Only toggles visibility class — NEVER re-renders <img> DOM
  function applyIngredientFilter() {
    const q = state.ingSearch.trim().toLowerCase();
    const cat = state.ingCategory;
    let visibleCount = 0;

    for (const card of ingCardMap.values()) {
      const matchCat =
        cat === 'all' ||
        (cat === 'lowfat' ? card.dataset.lowfat === '1' : card.dataset.category === cat);
      const matchSearch = !q || card.dataset.name.includes(q);
      const show = matchCat && matchSearch;
      card.classList.toggle('is-hidden', !show);
      if (show) visibleCount++;
    }

    document.getElementById('ingEmptyBox').style.display = visibleCount === 0 ? 'block' : 'none';
  }

  function toggleIngredient(id) {
    if (state.selectedIds.has(id)) {
      state.selectedIds.delete(id);
    } else {
      state.selectedIds.add(id);
    }
    saveJSON(STORAGE_KEYS.selected, Array.from(state.selectedIds));
    syncIngredientCardUI(id);
    renderSelectedStripAndCTA();
  }

  function clearAllSelected() {
    if (state.selectedIds.size === 0) return;
    state.selectedIds.clear();
    saveJSON(STORAGE_KEYS.selected, []);
    syncAllIngredientCardsUI();
    renderSelectedStripAndCTA();
    showToast('已清空所有已選食材');
  }

  function addCustomIngredient(name, category) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const exists = getAllIngredients().find((x) => x.name === trimmed);
    if (exists) {
      state.selectedIds.add(exists.id);
      saveJSON(STORAGE_KEYS.selected, Array.from(state.selectedIds));
      syncIngredientCardUI(exists.id);
      renderSelectedStripAndCTA();
      showToast(`已勾選「${trimmed}」`);
      return;
    }

    const newIng = {
      id: 'custom-' + Date.now(),
      name: trimmed,
      category,
      isLowFat: category === 'veg' || category === 'seafood',
      img: null
    };
    state.customIngredients.push(newIng);
    saveJSON(STORAGE_KEYS.customIngs, state.customIngredients);

    state.selectedIds.add(newIng.id);
    saveJSON(STORAGE_KEYS.selected, Array.from(state.selectedIds));

    // Append only the new card without touching existing 48 images
    const card = createIngredientCardElement(newIng);
    ingCardMap.set(newIng.id, card);
    document.getElementById('ingredientGrid').appendChild(card);

    applyIngredientFilter();
    renderSelectedStripAndCTA();
    showToast(`已新增並勾選「${trimmed}」`);
  }

  function removeCustomIngredient(id) {
    state.customIngredients = state.customIngredients.filter((x) => x.id !== id);
    saveJSON(STORAGE_KEYS.customIngs, state.customIngredients);
    state.selectedIds.delete(id);
    saveJSON(STORAGE_KEYS.selected, Array.from(state.selectedIds));

    const card = ingCardMap.get(id);
    if (card) {
      card.remove();
      ingCardMap.delete(id);
    }
    applyIngredientFilter();
    renderSelectedStripAndCTA();
  }

  function renderSelectedStripAndCTA() {
    const count = state.selectedIds.size;
    const strip = document.getElementById('selectedStrip');
    const tagsEl = document.getElementById('selectedTags');
    const tabIngBadge = document.getElementById('tabIngCount');
    const tabSuggestBadge = document.getElementById('tabSuggestCount');

    tabIngBadge.textContent = String(count);
    tabIngBadge.classList.toggle('is-zero', count === 0);

    if (count === 0) {
      strip.classList.remove('is-visible');
      tagsEl.innerHTML = '';
      document.getElementById('ctaCountText').textContent = '尚未勾選食材';
      document.getElementById('ctaHintText').textContent = '勾選 2～5 項常見食材即可精準配對';
      tabSuggestBadge.classList.add('is-zero');
      return;
    }

    strip.classList.add('is-visible');
    const ids = Array.from(state.selectedIds);
    tagsEl.innerHTML = ids
      .map((id) => {
        const name = escapeHTML(getIngredientName(id));
        return `<span class="selected-tag">${name}<button type="button" data-remove-id="${escapeHTML(id)}" aria-label="移除 ${name}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button></span>`;
      })
      .join('');

    tagsEl.querySelectorAll('[data-remove-id]').forEach((btn) => {
      btn.addEventListener('click', () => toggleIngredient(btn.dataset.removeId));
    });

    const allEval = RECIPES.map(evaluateRecipe);
    const exactCount = allEval.filter((x) => x.missingCount === 0).length;
    const almostCount = allEval.filter((x) => x.missingCount >= 1 && x.missingCount <= 2 && x.matchedCount > 0).length;
    const totalRecommend = exactCount + almostCount;

    document.getElementById('ctaCountText').textContent = `已勾選 ${count} 項食材`;
    if (exactCount > 0) {
      document.getElementById('ctaHintText').textContent = `已有 ${exactCount} 道現有食材即可開煮，另有 ${almostCount} 道只差 1～2 樣`;
    } else if (almostCount > 0) {
      document.getElementById('ctaHintText').textContent = `找到 ${almostCount} 道只差 1～2 樣食材就能完成的料理`;
    } else {
      document.getElementById('ctaHintText').textContent = '可多勾選 1～2 項主食、肉類或辛香料提升配對度';
    }

    tabSuggestBadge.textContent = String(totalRecommend);
    tabSuggestBadge.classList.toggle('is-zero', totalRecommend === 0);
  }

  // ---------- Filter Bars ----------
  function renderCategoryBar() {
    const bar = document.getElementById('ingCategoryBar');
    bar.innerHTML = INGREDIENT_CATEGORIES.map(
      (c) => `<button type="button" class="chip-btn ${state.ingCategory === c.id ? 'is-active' : ''}" data-cat="${c.id}">${escapeHTML(c.label)}</button>`
    ).join('');

    bar.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ingCategory = btn.dataset.cat;
        bar.querySelectorAll('.chip-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        applyIngredientFilter();
      });
    });
  }

  function renderCuisineBar(containerId, currentValue, onChange) {
    const bar = document.getElementById(containerId);
    bar.innerHTML = CUISINE_FILTERS.map(
      (c) => `<button type="button" class="chip-btn ${currentValue === c.id ? 'is-active' : ''}" data-cuisine="${c.id}">${escapeHTML(c.label)}</button>`
    ).join('');
    bar.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => onChange(btn.dataset.cuisine));
    });
  }

  function renderQuickSearchTags() {
    const bar = document.getElementById('quickTagsBar');
    bar.innerHTML = QUICK_SEARCH_TAGS.map(
      (t) => `<button type="button" class="quick-tag-btn" data-q="${escapeHTML(t)}">${escapeHTML(t)}</button>`
    ).join('');
    bar.querySelectorAll('.quick-tag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById('recipeSearchInput');
        input.value = btn.dataset.q;
        state.recipeSearch = btn.dataset.q;
        document.getElementById('recipeSearchClear').classList.add('is-visible');
        renderExploreTab();
      });
    });
  }

  // ---------- Recipe Card HTML Builder ----------
  function buildRecipeCardHTML(evalItem, showMatchDetails) {
    const { recipe, matched, missing, missingCount, percent } = evalItem;
    const isSaved = state.savedRecipeIds.has(recipe.id);

    let badgeHTML = '';
    if (showMatchDetails && state.selectedIds.size > 0) {
      if (missingCount === 0) {
        badgeHTML = `<span class="match-badge exact">100% 現有即可做</span>`;
      } else if (missingCount <= 2) {
        badgeHTML = `<span class="match-badge almost">符合 ${percent}% · 差 ${missingCount} 樣</span>`;
      } else {
        badgeHTML = `<span class="match-badge neutral">符合 ${percent}%</span>`;
      }
    } else {
      badgeHTML = `<span class="match-badge neutral">${recipe.time} 分鐘 · ${recipe.nutrition.kcal} kcal</span>`;
    }

    let statusHTML = '';
    if (showMatchDetails && state.selectedIds.size > 0) {
      if (missingCount === 0) {
        statusHTML = `<div class="recipe-ing-status"><span class="status-ok">食材全數備齊，隨時開火</span></div>`;
      } else {
        const missNames = missing.map((m) => getIngredientName(m.id)).join('、');
        const haveNames = matched.length > 0 ? `已有 ${matched.map((m) => getIngredientName(m.id)).join('、')} · ` : '';
        statusHTML = `<div class="recipe-ing-status"><span style="color:var(--ink-secondary)">${escapeHTML(haveNames)}</span><span class="status-miss">尚缺：${escapeHTML(missNames)}</span></div>`;
      }
    } else {
      const ingPreview = recipe.ingredients.slice(0, 5).map((i) => getIngredientName(i.id)).join('、');
      statusHTML = `<div class="recipe-ing-status" style="color:var(--ink-secondary);">主要食材：${escapeHTML(ingPreview)}</div>`;
    }

    return `
      <article class="recipe-card" data-recipe-id="${escapeHTML(recipe.id)}">
        <div class="recipe-media">
          <img src="${escapeHTML(recipe.img)}" alt="${escapeHTML(recipe.name)}" width="640" height="420" loading="lazy" decoding="async">
          <div class="recipe-top-badges">
            <span class="cuisine-badge">${escapeHTML(recipe.cuisineLabel)}</span>
            ${badgeHTML}
          </div>
          <button type="button" class="fav-fab ${isSaved ? 'is-saved' : ''}" data-fav-id="${escapeHTML(recipe.id)}" aria-label="${isSaved ? '取消收藏' : '收藏食譜'}">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
          </button>
        </div>
        <div class="recipe-body">
          <h3 class="recipe-title">${escapeHTML(recipe.name)}</h3>
          <p class="recipe-sub">${escapeHTML(recipe.subtitle)}</p>
          <div class="recipe-meta-row">
            <span class="recipe-meta-item">${recipe.time} 分鐘</span>
            <span class="recipe-meta-item">${escapeHTML(recipe.difficulty)}</span>
            <span class="recipe-meta-item">${recipe.nutrition.kcal} kcal</span>
            <span class="recipe-meta-item">蛋白質 ${recipe.nutrition.protein}g</span>
          </div>
          ${statusHTML}
        </div>
      </article>
    `;
  }

  function bindRecipeCardEvents(container) {
    container.querySelectorAll('.recipe-card').forEach((card) => {
      card.addEventListener('click', () => openRecipeDetail(card.dataset.recipeId));
    });
    container.querySelectorAll('[data-fav-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSavedRecipe(btn.dataset.favId);
      });
    });
  }

  // ---------- TAB 2: Suggest Tab ----------
  function renderSuggestTab() {
    renderCuisineBar('suggestCuisineBar', state.suggestCuisine, (val) => {
      state.suggestCuisine = val;
      renderSuggestTab();
    });

    const container = document.getElementById('suggestContainer');
    const summaryEl = document.getElementById('suggestSummary');

    if (state.selectedIds.size === 0) {
      summaryEl.textContent = '請先至「選食材」勾選您冰箱現有的食材';
      container.innerHTML = `
        <div class="empty-box">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
            <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
            <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
            <path d="M14 17.5l2.2 2.2L21 15"></path>
          </svg>
          <h3>尚未選擇冰箱食材</h3>
          <p>回到「選食材」勾選現有食材後，這裡會自動列出 100% 可做與只差 1～2 樣的推薦料理</p>
          <button type="button" class="primary-btn" id="backToIngBtn">前往選擇食材</button>
        </div>
      `;
      document.getElementById('backToIngBtn').addEventListener('click', () => switchTab('ingredients'));
      return;
    }

    const ranked = getRankedMatches(state.suggestCuisine);
    const exact = ranked.filter((x) => x.missingCount === 0);
    const almost = ranked.filter((x) => x.missingCount >= 1 && x.missingCount <= 2 && x.matchedCount > 0);
    const partial = ranked.filter((x) => x.missingCount > 2 && x.matchedCount > 0).slice(0, 8);

    summaryEl.textContent = `已依據 ${state.selectedIds.size} 項現有食材完成配對`;

    if (exact.length === 0 && almost.length === 0 && partial.length === 0) {
      container.innerHTML = `
        <div class="empty-box">
          <h3>目前菜系暫無高度配對食譜</h3>
          <p>可以切換為「全部菜系」，或再多勾選 1～2 項常見食材（如雞蛋、大蒜、醬油）</p>
          <button type="button" class="primary-btn" id="resetCuisineBtn">查看全部菜系</button>
        </div>
      `;
      document.getElementById('resetCuisineBtn').addEventListener('click', () => {
        state.suggestCuisine = 'all';
        renderSuggestTab();
      });
      return;
    }

    let html = '';

    if (exact.length > 0) {
      html += `
        <div class="recipe-group">
          <div class="recipe-group-head">
            <div class="recipe-group-title">
              <span>現有食材即可做</span>
              <span class="group-pill exact">${exact.length} 道 · 100% 符合</span>
            </div>
          </div>
          <div class="recipe-grid">
            ${exact.map((item) => buildRecipeCardHTML(item, true)).join('')}
          </div>
        </div>
      `;
    }

    if (almost.length > 0) {
      html += `
        <div class="recipe-group">
          <div class="recipe-group-head">
            <div class="recipe-group-title">
              <span>只差 1～2 樣就能做</span>
              <span class="group-pill almost">${almost.length} 道</span>
            </div>
          </div>
          <div class="recipe-grid">
            ${almost.map((item) => buildRecipeCardHTML(item, true)).join('')}
          </div>
        </div>
      `;
    }

    if (exact.length === 0 && almost.length === 0 && partial.length > 0) {
      html += `
        <div class="recipe-group">
          <div class="recipe-group-head">
            <div class="recipe-group-title">
              <span>包含已選食材的延伸靈感</span>
              <span class="group-pill almost">${partial.length} 道</span>
            </div>
          </div>
          <div class="recipe-grid">
            ${partial.map((item) => buildRecipeCardHTML(item, true)).join('')}
          </div>
        </div>
      `;
    }

    container.innerHTML = html;
    bindRecipeCardEvents(container);
  }

  // ---------- TAB 3: Explore & Saved ----------
  function renderExploreTab() {
    document.getElementById('savedCountInline').textContent = String(state.savedRecipeIds.size);
    const controls = document.getElementById('exploreSearchControls');
    const container = document.getElementById('exploreContainer');

    if (state.exploreSubtab === 'saved') {
      controls.style.display = 'none';
      const savedList = RECIPES.filter((r) => state.savedRecipeIds.has(r.id)).map(evaluateRecipe);
      if (savedList.length === 0) {
        container.innerHTML = `
          <div class="empty-box">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
            <h3>尚無收藏食譜</h3>
            <p>在任何食譜卡片或詳情頁點擊書籤圖示，即可永久收藏</p>
          </div>
        `;
        return;
      }
      container.innerHTML = `<div class="recipe-grid">${savedList.map((item) => buildRecipeCardHTML(item, state.selectedIds.size > 0)).join('')}</div>`;
      bindRecipeCardEvents(container);
      return;
    }

    controls.style.display = 'block';
    renderCuisineBar('exploreCuisineBar', state.exploreCuisine, (val) => {
      state.exploreCuisine = val;
      renderExploreTab();
    });

    const q = state.recipeSearch.trim().toLowerCase().replace(/意式/g, '義式').replace(/義大利面/g, '義大利麵');
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const filtered = RECIPES.filter((r) => {
      if (state.exploreCuisine !== 'all' && r.cuisine !== state.exploreCuisine) return false;
      if (!q) return true;
      const ingText = r.ingredients.map((i) => getIngredientName(i.id)).join(' ');
      const haystack = `${r.name} ${r.subtitle} ${r.cuisineLabel} ${ingText}`.toLowerCase();
      // 1) Direct substring or space-separated token match
      if (tokens.every((t) => haystack.includes(t))) return true;
      // 2) Smart Chinese character-set match (e.g. "青醬義大利麵" -> "羅勒青醬嫩雞義大利麵", "泡菜炒飯" -> "韓式泡菜豬五花炒飯")
      const compact = q.replace(/\s+/g, '');
      if (compact.length >= 2) {
        return Array.from(compact).every((ch) => haystack.includes(ch));
      }
      return false;
    }).map(evaluateRecipe);

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-box">
          <h3>找不到符合「${escapeHTML(state.recipeSearch)}」的食譜</h3>
          <p>試試看搜尋其他菜名、食材或切換為「全部菜系」</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `<div class="recipe-grid">${filtered.map((item) => buildRecipeCardHTML(item, state.selectedIds.size > 0)).join('')}</div>`;
    bindRecipeCardEvents(container);
  }

  function toggleSavedRecipe(recipeId) {
    if (state.savedRecipeIds.has(recipeId)) {
      state.savedRecipeIds.delete(recipeId);
      showToast('已從收藏移除');
    } else {
      state.savedRecipeIds.add(recipeId);
      showToast('已加入我的收藏');
    }
    saveJSON(STORAGE_KEYS.saved, Array.from(state.savedRecipeIds));

    if (state.activeTab === 'suggest') renderSuggestTab();
    if (state.activeTab === 'explore') renderExploreTab();
    if (state.activeRecipeId === recipeId) renderRecipeDetailModal();
  }

  // ---------- Recipe Detail Modal ----------
  function openRecipeDetail(recipeId) {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    state.activeRecipeId = recipeId;
    state.activeServings = recipe.baseServings;
    state.checkedSteps = new Set();
    renderRecipeDetailModal();
    document.getElementById('recipeModalBody').scrollTop = 0;
    openModal('recipeModal');
  }

  function renderRecipeDetailModal() {
    const recipe = RECIPES.find((r) => r.id === state.activeRecipeId);
    if (!recipe) return;
    const evalItem = evaluateRecipe(recipe);
    const scale = state.activeServings / recipe.baseServings;
    const isSaved = state.savedRecipeIds.has(recipe.id);

    const nutriKcal = Math.round(recipe.nutrition.kcal * scale);
    const nutriPro = Math.round(recipe.nutrition.protein * scale);
    const nutriCarb = Math.round(recipe.nutrition.carbs * scale);
    const nutriFat = Math.round(recipe.nutrition.fat * scale);

    const ingRowsHTML = recipe.ingredients
      .map((req) => {
        const have = state.selectedIds.has(req.id);
        const cls = state.selectedIds.size > 0 ? (have ? 'have' : 'missing') : '';
        const icon =
          state.selectedIds.size > 0
            ? have
              ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--sage)" stroke-width="2.6"><polyline points="20 6 9 17 4 12"></polyline></svg>'
              : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" stroke-width="2.4"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
            : '';
        const scaledAmt = formatAmount(req.amount * scale);
        return `
          <li class="ing-check-row ${cls}">
            <span class="ing-row-left">${icon}<span>${escapeHTML(getIngredientName(req.id))}</span></span>
            <span class="ing-row-amt">${scaledAmt} ${escapeHTML(req.unit)}</span>
          </li>
        `;
      })
      .join('');

    const missingBtnHTML =
      state.selectedIds.size > 0 && evalItem.missingCount > 0
        ? `<button type="button" class="secondary-btn" style="height:32px;font-size:12px;padding:0 11px;color:var(--amber);background:var(--amber-soft);" id="addMissingShopBtn">將 ${evalItem.missingCount} 項缺料加入採買清單</button>`
        : '';

    const stepsHTML = recipe.steps
      .map((st, idx) => {
        const done = state.checkedSteps.has(idx);
        const timerBtn =
          st.timerSeconds > 0
            ? `<button type="button" class="step-timer-btn" data-timer-sec="${st.timerSeconds}">
                 <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2 2"></path></svg>
                 <span>啟動計時 ${formatTimerDisplay(st.timerSeconds)}</span>
               </button>`
            : '';
        return `
          <li class="step-item ${done ? 'is-done' : ''}" data-step-idx="${idx}">
            <span class="step-checkbox" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </span>
            <div class="step-text-wrap">
              <div class="step-text"><strong>步驟 ${idx + 1}：</strong>${escapeHTML(st.text)}</div>
              ${timerBtn}
            </div>
          </li>
        `;
      })
      .join('');

    const body = document.getElementById('recipeModalBody');
    body.innerHTML = `
      <div class="detail-hero">
        <img src="${escapeHTML(recipe.img)}" alt="${escapeHTML(recipe.name)}" width="640" height="420">
      </div>
      <div class="detail-content">
        <div class="detail-title-row">
          <div>
            <span class="cuisine-badge" style="background:var(--sage-soft);color:var(--sage-dark);display:inline-block;margin-bottom:8px;">${escapeHTML(recipe.cuisineLabel)} · ${recipe.time} 分鐘 · ${escapeHTML(recipe.difficulty)}</span>
            <h2 class="detail-title" id="detailTitle">${escapeHTML(recipe.name)}</h2>
          </div>
          <button type="button" class="icon-pill-btn" id="detailFavBtn" style="flex-shrink:0;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? 'var(--sage)' : 'none'}" stroke="${isSaved ? 'var(--sage)' : 'currentColor'}" stroke-width="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
            <span>${isSaved ? '已收藏' : '收藏'}</span>
          </button>
        </div>
        <p class="detail-sub">${escapeHTML(recipe.subtitle)}</p>

        <div class="nutrition-grid">
          <div class="nutri-card"><div class="nutri-val">${nutriKcal}</div><div class="nutri-lbl">熱量 kcal</div></div>
          <div class="nutri-card"><div class="nutri-val">${nutriPro}g</div><div class="nutri-lbl">蛋白質</div></div>
          <div class="nutri-card"><div class="nutri-val">${nutriCarb}g</div><div class="nutri-lbl">碳水化合物</div></div>
          <div class="nutri-card"><div class="nutri-val">${nutriFat}g</div><div class="nutri-lbl">脂肪</div></div>
        </div>

        <div class="servings-bar">
          <span style="font-size:13.5px;font-weight:700;">烹飪份量換算</span>
          <div class="servings-stepper">
            <button type="button" class="stepper-btn" id="servMinusBtn" aria-label="減少份量">−</button>
            <strong style="min-width:52px;text-align:center;font-size:14.5px;">${state.activeServings} 人份</strong>
            <button type="button" class="stepper-btn" id="servPlusBtn" aria-label="增加份量">+</button>
          </div>
        </div>

        <div class="detail-section-title">
          <span>準備食材</span>
          ${missingBtnHTML}
        </div>
        <ul class="ing-checklist">${ingRowsHTML}</ul>

        <div class="detail-section-title" style="margin-top:14px;font-size:13.5px;color:var(--ink-secondary);">
          <span>家中常備調味</span>
        </div>
        <div class="pantry-list">
          ${recipe.pantry.map((p) => `<span class="pantry-pill">${escapeHTML(p)}</span>`).join('')}
        </div>

        <div class="detail-section-title">
          <span>烹飪步驟（點擊可打勾記錄進度）</span>
        </div>
        <ul class="step-list">${stepsHTML}</ul>

        <div class="tip-box">
          <strong>主廚小撇步：</strong>${escapeHTML(recipe.tip)}
        </div>
      </div>
    `;

    document.getElementById('detailFavBtn').addEventListener('click', () => toggleSavedRecipe(recipe.id));
    document.getElementById('servMinusBtn').addEventListener('click', () => {
      if (state.activeServings > 1) {
        state.activeServings--;
        renderRecipeDetailModal();
      }
    });
    document.getElementById('servPlusBtn').addEventListener('click', () => {
      if (state.activeServings < 6) {
        state.activeServings++;
        renderRecipeDetailModal();
      }
    });

    const addMissingBtn = document.getElementById('addMissingShopBtn');
    if (addMissingBtn) {
      addMissingBtn.addEventListener('click', () => {
        let added = 0;
        for (const req of evalItem.missing) {
          if (!state.shoppingList.some((x) => x.id === req.id)) {
            state.shoppingList.push({ id: req.id, name: getIngredientName(req.id), bought: false });
            added++;
          }
        }
        saveJSON(STORAGE_KEYS.shopping, state.shoppingList);
        updateShoppingBadge();
        showToast(added > 0 ? `已加入 ${added} 項缺料至採買清單` : '缺料皆已在採買清單中');
      });
    }

    body.querySelectorAll('.step-item').forEach((li) => {
      li.addEventListener('click', () => {
        const idx = Number(li.dataset.stepIdx);
        if (state.checkedSteps.has(idx)) {
          state.checkedSteps.delete(idx);
          li.classList.remove('is-done');
        } else {
          state.checkedSteps.add(idx);
          li.classList.add('is-done');
        }
      });
    });

    body.querySelectorAll('[data-timer-sec]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        startTimer(Number(btn.dataset.timerSec));
      });
    });
  }

  // ---------- Shopping List ----------
  function updateShoppingBadge() {
    const remaining = state.shoppingList.filter((x) => !x.bought).length;
    const badge = document.getElementById('shoppingBadge');
    badge.textContent = String(remaining);
    badge.classList.toggle('is-zero', remaining === 0);
  }

  function renderShoppingModal() {
    const body = document.getElementById('shoppingModalBody');
    if (state.shoppingList.length === 0) {
      body.innerHTML = `
        <div class="empty-box" style="padding:28px 16px;">
          <h3>目前沒有待採買食材</h3>
          <p style="margin-bottom:0;">點進「只差 1～2 樣就能做」的食譜詳情，即可一鍵將缺少食材加入採買清單</p>
        </div>
      `;
      return;
    }

    const itemsHTML = state.shoppingList
      .map(
        (item, idx) => `
          <li class="shopping-item ${item.bought ? 'is-bought' : ''}">
            <label style="display:flex;align-items:center;gap:10px;cursor:pointer;flex:1;">
              <input type="checkbox" ${item.bought ? 'checked' : ''} data-shop-toggle="${idx}" style="width:18px;height:18px;accent-color:var(--sage);">
              <span style="font-size:14px;font-weight:600;">${escapeHTML(item.name)}</span>
            </label>
            <button type="button" class="secondary-btn" style="height:28px;padding:0 9px;font-size:12px;" data-shop-del="${idx}">移除</button>
          </li>
        `
      )
      .join('');

    const boughtCount = state.shoppingList.filter((x) => x.bought).length;
    body.innerHTML = `
      <ul class="shopping-list">${itemsHTML}</ul>
      <div style="display:flex;gap:8px;margin-top:16px;">
        <button type="button" class="primary-btn" style="flex:1;" id="importBoughtBtn" ${boughtCount === 0 ? 'disabled style="opacity:0.45;flex:1;"' : ''}>將已買項目加入冰箱 (${boughtCount})</button>
        <button type="button" class="secondary-btn" id="clearShopBtn">清空</button>
      </div>
    `;

    body.querySelectorAll('[data-shop-toggle]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const idx = Number(cb.dataset.shopToggle);
        state.shoppingList[idx].bought = cb.checked;
        saveJSON(STORAGE_KEYS.shopping, state.shoppingList);
        updateShoppingBadge();
        renderShoppingModal();
      });
    });

    body.querySelectorAll('[data-shop-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.shopDel);
        state.shoppingList.splice(idx, 1);
        saveJSON(STORAGE_KEYS.shopping, state.shoppingList);
        updateShoppingBadge();
        renderShoppingModal();
      });
    });

    document.getElementById('clearShopBtn').addEventListener('click', () => {
      state.shoppingList = [];
      saveJSON(STORAGE_KEYS.shopping, []);
      updateShoppingBadge();
      renderShoppingModal();
    });

    const importBtn = document.getElementById('importBoughtBtn');
    if (importBtn && boughtCount > 0) {
      importBtn.addEventListener('click', () => {
        const boughtItems = state.shoppingList.filter((x) => x.bought);
        for (const it of boughtItems) {
          if (ingCardMap.has(it.id)) {
            state.selectedIds.add(it.id);
            syncIngredientCardUI(it.id);
          }
        }
        state.shoppingList = state.shoppingList.filter((x) => !x.bought);
        saveJSON(STORAGE_KEYS.selected, Array.from(state.selectedIds));
        saveJSON(STORAGE_KEYS.shopping, state.shoppingList);
        updateShoppingBadge();
        renderSelectedStripAndCTA();
        if (state.activeTab === 'suggest') renderSuggestTab();
        renderShoppingModal();
        showToast(`已將 ${boughtItems.length} 項已購食材加入冰箱`);
      });
    }
  }

  // ---------- Built-in Cooking Timer ----------
  function formatTimerDisplay(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function playTimerBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (_) { /* audio not available */ }
  }

  function updateTimerUI() {
    const banner = document.getElementById('timerBanner');
    const text = document.getElementById('timerText');
    const pauseBtn = document.getElementById('timerPauseBtn');
    if (state.timerSecondsLeft <= 0 && !state.timerRunning) {
      banner.classList.remove('is-visible');
      return;
    }
    banner.classList.add('is-visible');
    text.textContent = formatTimerDisplay(state.timerSecondsLeft);
    pauseBtn.textContent = state.timerRunning ? '暫停' : '繼續';
  }

  function startTimer(seconds) {
    clearInterval(state.timerInterval);
    state.timerSecondsLeft = seconds;
    state.timerRunning = true;
    updateTimerUI();
    showToast(`已啟動烹飪計時 ${formatTimerDisplay(seconds)}`);

    state.timerInterval = setInterval(() => {
      if (!state.timerRunning) return;
      state.timerSecondsLeft--;
      if (state.timerSecondsLeft <= 0) {
        clearInterval(state.timerInterval);
        state.timerRunning = false;
        state.timerSecondsLeft = 0;
        updateTimerUI();
        playTimerBeep();
        showToast('烹飪計時時間到！');
      } else {
        updateTimerUI();
      }
    }, 1000);
  }

  // ---------- Tab & Modal Navigation ----------
  function switchTab(tabName) {
    state.activeTab = tabName;

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === 'panel-' + tabName);
    });
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === tabName);
    });

    document.getElementById('floatingCtaWrap').classList.toggle('is-hidden', tabName !== 'ingredients');
    document.getElementById('appMain').scrollTop = 0;

    if (tabName === 'suggest') renderSuggestTab();
    if (tabName === 'explore') renderExploreTab();
  }

  function openModal(id) {
    document.getElementById(id).classList.add('is-open');
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('is-open');
    if (id === 'recipeModal') state.activeRecipeId = null;
  }

  // ---------- Offline Service Worker & Warm Cache ----------
  function registerServiceWorker() {
    const statusEl = document.getElementById('offlineStatusText');
    if (!('serviceWorker' in navigator)) {
      statusEl.textContent = '目前瀏覽器為本機檔案模式，已直接讀取本機圖檔';
      return;
    }
    if (location.protocol !== 'http:' && location.protocol !== 'https:') {
      statusEl.textContent = '本機檔案開啟模式：全部圖片皆為本機資產，無需聯網';
      return;
    }
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => {
        statusEl.textContent = '圖片快取引擎已就緒（零閃爍極速開啟）';
      })
      .catch(() => {
        statusEl.textContent = '本機圖片直讀模式已啟用';
      });
  }

  async function warmAllImagesCache() {
    const btn = document.getElementById('warmCacheBtn');
    btn.disabled = true;
    btn.textContent = '快取預載中…';
    const urls = [
      ...DEFAULT_INGREDIENTS.map((i) => i.img),
      ...RECIPES.map((r) => r.img)
    ];
    let done = 0;
    await Promise.all(
      urls.map(
        (src) =>
          new Promise((resolve) => {
            const im = new Image();
            im.onload = im.onerror = () => {
              done++;
              resolve();
            };
            im.src = src;
          })
      )
    );
    btn.disabled = false;
    btn.textContent = '預載全部圖片加速開啟';
    showToast(`已完成 ${done} 張食材與菜品實拍圖快取`);
  }

  // ---------- Bind Global Events ----------
  function bindEvents() {
    // Bottom Tab Bar
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Ingredient Search
    const ingInput = document.getElementById('ingSearchInput');
    const ingClear = document.getElementById('ingSearchClear');
    ingInput.addEventListener('input', () => {
      state.ingSearch = ingInput.value;
      ingClear.classList.toggle('is-visible', state.ingSearch.length > 0);
      applyIngredientFilter();
    });
    ingClear.addEventListener('click', () => {
      ingInput.value = '';
      state.ingSearch = '';
      ingClear.classList.remove('is-visible');
      applyIngredientFilter();
    });

    // Clear selected & Go Suggest
    document.getElementById('clearSelectedBtn').addEventListener('click', clearAllSelected);
    document.getElementById('goSuggestBtn').addEventListener('click', () => switchTab('suggest'));

    // Custom Ingredient Modal
    const openCustom = () => {
      const prefill = state.ingSearch.trim();
      document.getElementById('customIngName').value = prefill;
      openModal('customIngModal');
      setTimeout(() => document.getElementById('customIngName').focus(), 50);
    };
    document.getElementById('openCustomIngBtn').addEventListener('click', openCustom);
    document.getElementById('emptyAddCustomBtn').addEventListener('click', openCustom);

    document.getElementById('customIngForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('customIngName').value;
      const cat = document.getElementById('customIngCat').value;
      addCustomIngredient(name, cat);
      document.getElementById('customIngName').value = '';
      closeModal('customIngModal');
    });

    // Shopping Modal
    document.getElementById('openShoppingBtn').addEventListener('click', () => {
      renderShoppingModal();
      openModal('shoppingModal');
    });

    // Explore Subtabs & Search
    document.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.exploreSubtab = btn.dataset.subtab;
        document.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderExploreTab();
      });
    });

    const recInput = document.getElementById('recipeSearchInput');
    const recClear = document.getElementById('recipeSearchClear');
    recInput.addEventListener('input', () => {
      state.recipeSearch = recInput.value;
      recClear.classList.toggle('is-visible', state.recipeSearch.length > 0);
      renderExploreTab();
    });
    recClear.addEventListener('click', () => {
      recInput.value = '';
      state.recipeSearch = '';
      recClear.classList.remove('is-visible');
      renderExploreTab();
    });

    // Timer controls
    document.getElementById('timerPauseBtn').addEventListener('click', () => {
      state.timerRunning = !state.timerRunning;
      updateTimerUI();
    });
    document.getElementById('timerStopBtn').addEventListener('click', () => {
      clearInterval(state.timerInterval);
      state.timerRunning = false;
      state.timerSecondsLeft = 0;
      updateTimerUI();
    });

    // Warm Cache
    document.getElementById('warmCacheBtn').addEventListener('click', warmAllImagesCache);

    // Modal Backdrop & Close buttons
    document.getElementById('closeDetailBtn').addEventListener('click', () => closeModal('recipeModal'));
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeModal(bd.id);
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('recipeModal');
        closeModal('customIngModal');
        closeModal('shoppingModal');
      }
    });
  }

  // ---------- Launch Intro Animation Controller ----------
  function initLaunchSplash() {
    const splash = document.getElementById('launchSplash');
    if (!splash) {
      document.body.classList.remove('is-launching');
      return;
    }

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      splash.classList.add('is-leaving');
      document.body.classList.remove('is-launching');
      setTimeout(() => {
        if (splash.parentNode) splash.parentNode.removeChild(splash);
      }, 520);
    };

    // Allow impatient users to tap anywhere to enter immediately
    splash.addEventListener('click', dismiss, { once: true });

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setTimeout(dismiss, 360);
      return;
    }

    // Wait for first-fold ingredient images to finish decoding during splash for zero-flicker reveal
    const minDuration = new Promise((r) => setTimeout(r, 1280));
    const maxWait = new Promise((r) => setTimeout(r, 1600));
    const firstImages = Array.from(document.querySelectorAll('#ingredientGrid img')).slice(0, 18);
    const decodeBatch = Promise.all(
      firstImages.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()))
    );

    Promise.race([Promise.all([minDuration, decodeBatch]), maxWait]).then(dismiss);
  }

  // ---------- Bootstrap ----------
  function init() {
    renderCategoryBar();
    renderQuickSearchTags();
    initIngredientGridOnce();
    renderSelectedStripAndCTA();
    updateShoppingBadge();
    bindEvents();
    registerServiceWorker();
    initLaunchSplash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
