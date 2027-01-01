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
    APPLIANCE_FILTERS,
    APPLIANCE_LABELS,
    QUICK_FILTERS,
    QUICK_SEARCH_TAGS,
    RECIPES
  } = window.FRIDGE_DATA;

  const APPLIANCE_ICONS = {
    all: '',
    stove: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="12" r="6"></circle><path d="M16 12h6"></path></svg>',
    airfryer: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"></rect><line x1="5" y1="12" x2="19" y2="12"></line><line x1="10" y1="16" x2="14" y2="16"></line></svg>',
    ricecooker: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-5z"></path><path d="M6 11a6 6 0 0 1 12 0"></path><line x1="10" y1="5" x2="14" y2="5"></line></svg>',
    microwave: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><rect x="5" y="8" width="10" height="8" rx="1"></rect><circle cx="18.5" cy="9.5" r="0.8" fill="currentColor"></circle><circle cx="18.5" cy="13.5" r="0.8" fill="currentColor"></circle></svg>'
  };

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
    suggestAppliance: 'all',
    suggestQuick: new Set(),
    exploreSubtab: 'search',
    exploreCuisine: 'all',
    exploreAppliance: 'all',
    exploreQuick: new Set(),
    recipeSearch: '',
    selectedIds: new Set(loadJSON(STORAGE_KEYS.selected, [])),
    customIngredients: loadJSON(STORAGE_KEYS.customIngs, []),
    savedRecipeIds: new Set(loadJSON(STORAGE_KEYS.saved, [])),
    shoppingList: loadJSON(STORAGE_KEYS.shopping, []), // [{ id, name, bought }]
    activeRecipeId: null,
    activeServings: 2,
    checkedStepsByRecipe: new Map(), // recipeId -> Set<number>
    // Cooking Timer (wall-clock based to avoid iOS background drift)
    timerSecondsLeft: 0,
    timerEndTime: 0,
    timerRunning: false,
    timerInterval: null
  };

  // Persistent DOM card map: ingredientId -> card element (never destroyed on filter/toggle)
  const ingCardMap = new Map();
  // Modal trigger element map for restoring keyboard focus on close
  const modalLastFocus = new Map();
  // Singleton AudioContext unlocked on user gesture for iOS Safari compatibility
  let sharedAudioCtx = null;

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

  // Taiwan common variant & synonym normalization for search and duplicate detection
  function normalizeQuery(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .replace(/花椰菜/g, '青花菜')
      .replace(/蕃茄/g, '番茄')
      .replace(/蛤蜊/g, '蛤蠣')
      .replace(/節瓜/g, '櫛瓜')
      .replace(/義大利面/g, '義大利麵')
      .replace(/意式/g, '義式')
      .replace(/起士|乳酪/g, '起司')
      .replace(/中卷/g, '透抽');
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

  function pruneStoredState() {
    if (!Array.isArray(state.customIngredients)) {
      state.customIngredients = [];
    }
    if (!Array.isArray(state.shoppingList)) {
      state.shoppingList = [];
    }

    const validIngIds = new Set(getAllIngredients().map((x) => x.id));
    let selectedChanged = false;
    for (const id of Array.from(state.selectedIds)) {
      if (!validIngIds.has(id)) {
        state.selectedIds.delete(id);
        selectedChanged = true;
      }
    }
    if (selectedChanged) {
      saveJSON(STORAGE_KEYS.selected, Array.from(state.selectedIds));
    }

    const validRecipeIds = new Set(RECIPES.map((r) => r.id));
    let savedChanged = false;
    for (const id of Array.from(state.savedRecipeIds)) {
      if (!validRecipeIds.has(id)) {
        state.savedRecipeIds.delete(id);
        savedChanged = true;
      }
    }
    if (savedChanged) {
      saveJSON(STORAGE_KEYS.saved, Array.from(state.savedRecipeIds));
    }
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
    const safe = escapeHTML(String(label || '食材').slice(0, 6));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="100%" height="100%" fill="#E8ECE6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#3A6B52" font-family="sans-serif" font-size="24" font-weight="700">${safe}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function bindImageFallbacks(container) {
    container.querySelectorAll('img').forEach((img) => {
      const applyFallback = () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        img.src = createFallbackSvg(img.alt || '料理');
      };
      img.addEventListener('error', applyFallback, { once: true });
      if (img.complete && img.naturalWidth === 0) {
        applyFallback();
      }
    });
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // fall through to execCommand fallback
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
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

  function matchesQuickAndAppliance(recipe, applianceFilter, quickSet) {
    if (applianceFilter && applianceFilter !== 'all') {
      if (!Array.isArray(recipe.appliances) || !recipe.appliances.includes(applianceFilter)) {
        return false;
      }
    }
    if (quickSet && quickSet.size > 0) {
      if (quickSet.has('time15') && recipe.time > 15) return false;
      if (quickSet.has('time20') && recipe.time > 20) return false;
      if (quickSet.has('onepot') && !recipe.onePot) return false;
      if (quickSet.has('handsfree') && !recipe.handsFree) return false;
    }
    return true;
  }

  function toggleQuickFilterSet(quickSet, filterId) {
    if (quickSet.has(filterId)) {
      quickSet.delete(filterId);
    } else {
      if (filterId === 'time15') quickSet.delete('time20');
      if (filterId === 'time20') quickSet.delete('time15');
      quickSet.add(filterId);
    }
  }

  function getRankedMatches(cuisineFilter, applianceFilter, quickSet) {
    const list = RECIPES.filter((r) => {
      if (cuisineFilter !== 'all' && r.cuisine !== cuisineFilter) return false;
      return matchesQuickAndAppliance(r, applianceFilter, quickSet);
    }).map(evaluateRecipe);

    list.sort((a, b) => {
      if (b.percent !== a.percent) return b.percent - a.percent;
      if (a.missingCount !== b.missingCount) return a.missingCount - b.missingCount;
      if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount;
      return a.recipe.time - b.recipe.time;
    });
    return list;
  }

  // ---------- Zero-Flicker Ingredient Grid ----------
  function createIngredientCardElement(ing, index) {
    const isCustom = !ing.img;
    const isSelected = state.selectedIds.has(ing.id);

    const card = document.createElement(isCustom ? 'div' : 'button');
    if (!isCustom) {
      card.type = 'button';
      card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    }
    card.className = 'ing-card' + (isCustom ? ' is-custom' : '') + (isSelected ? ' is-selected' : '');
    card.dataset.id = ing.id;
    card.dataset.category = ing.category;
    card.dataset.lowfat = ing.isLowFat ? '1' : '0';
    card.dataset.name = normalizeQuery(ing.name);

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
      // First 18 cards sync-decode during launch splash; remaining async-decode for 60fps smoothness
      img.decoding = typeof index === 'number' && index < 18 ? 'sync' : 'async';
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
      // Separate focusable toggle button and delete button (avoids nesting interactive elements)
      const triggerBtn = document.createElement('button');
      triggerBtn.type = 'button';
      triggerBtn.className = 'ing-card-btn';
      triggerBtn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      triggerBtn.appendChild(mediaDiv);
      triggerBtn.appendChild(body);
      triggerBtn.addEventListener('click', () => toggleIngredient(ing.id));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ing-del-btn';
      delBtn.title = '移除自訂食材';
      delBtn.setAttribute('aria-label', `移除自訂食材 ${ing.name}`);
      delBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeCustomIngredient(ing.id);
      });

      card.appendChild(triggerBtn);
      card.appendChild(delBtn);
    } else {
      card.appendChild(mediaDiv);
      card.appendChild(body);
      card.addEventListener('click', () => toggleIngredient(ing.id));
    }

    return card;
  }

  function initIngredientGridOnce() {
    const grid = document.getElementById('ingredientGrid');
    const frag = document.createDocumentFragment();
    const all = getAllIngredients();
    all.forEach((ing, idx) => {
      const card = createIngredientCardElement(ing, idx);
      ingCardMap.set(ing.id, card);
      frag.appendChild(card);
    });
    grid.appendChild(frag);
    applyIngredientFilter();
  }

  // Only toggles CSS class — NEVER touches <img> DOM
  function syncIngredientCardUI(id) {
    const card = ingCardMap.get(id);
    if (!card) return;
    const isSel = state.selectedIds.has(id);
    card.classList.toggle('is-selected', isSel);
    const pressTarget = card.querySelector('.ing-card-btn') || card;
    pressTarget.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  }

  function syncAllIngredientCardsUI() {
    for (const [id, card] of ingCardMap.entries()) {
      const isSel = state.selectedIds.has(id);
      card.classList.toggle('is-selected', isSel);
      const pressTarget = card.querySelector('.ing-card-btn') || card;
      pressTarget.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    }
  }

  // Only toggles visibility class — NEVER re-renders <img> DOM
  function applyIngredientFilter() {
    const q = normalizeQuery(state.ingSearch);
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
    const normalizedInput = normalizeQuery(trimmed);
    const exists = getAllIngredients().find((x) => normalizeQuery(x.name) === normalizedInput);
    if (exists) {
      state.selectedIds.add(exists.id);
      saveJSON(STORAGE_KEYS.selected, Array.from(state.selectedIds));
      syncIngredientCardUI(exists.id);
      renderSelectedStripAndCTA();
      showToast(`已勾選「${exists.name}」`);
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

    // Append only the new card without touching existing 66 images
    const card = createIngredientCardElement(newIng, ingCardMap.size);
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
    bar.innerHTML = INGREDIENT_CATEGORIES.map((c) => {
      const isActive = state.ingCategory === c.id;
      return `<button type="button" class="chip-btn ${isActive ? 'is-active' : ''}" role="tab" aria-selected="${isActive ? 'true' : 'false'}" data-cat="${c.id}">${escapeHTML(c.label)}</button>`;
    }).join('');

    bar.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ingCategory = btn.dataset.cat;
        bar.querySelectorAll('.chip-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        applyIngredientFilter();
      });
    });
  }

  function renderCuisineBar(containerId, currentValue, onChange, countMap) {
    const bar = document.getElementById(containerId);
    bar.innerHTML = CUISINE_FILTERS.map((c) => {
      const isActive = currentValue === c.id;
      const suffix = countMap && typeof countMap[c.id] === 'number' ? ` (${countMap[c.id]})` : '';
      return `<button type="button" class="chip-btn ${isActive ? 'is-active' : ''}" aria-pressed="${isActive ? 'true' : 'false'}" data-cuisine="${c.id}">${escapeHTML(c.label + suffix)}</button>`;
    }).join('');
    bar.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => onChange(btn.dataset.cuisine));
    });
  }

  function renderApplianceBar(containerId, currentValue, onChange, countMap) {
    const bar = document.getElementById(containerId);
    if (!bar) return;
    bar.innerHTML = APPLIANCE_FILTERS.map((a) => {
      const isActive = currentValue === a.id;
      const suffix = countMap && typeof countMap[a.id] === 'number' ? ` (${countMap[a.id]})` : '';
      const icon = APPLIANCE_ICONS[a.id] || '';
      return `<button type="button" class="chip-btn ${isActive ? 'is-active' : ''}" aria-pressed="${isActive ? 'true' : 'false'}" data-appliance="${a.id}">${icon}<span>${escapeHTML(a.label + suffix)}</span></button>`;
    }).join('');
    bar.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => onChange(btn.dataset.appliance));
    });
  }

  function renderQuickBar(containerId, activeSet, onToggle) {
    const bar = document.getElementById(containerId);
    if (!bar) return;
    bar.innerHTML = QUICK_FILTERS.map((q) => {
      const isOn = activeSet.has(q.id);
      const checkSvg = isOn
        ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
        : '';
      return `<button type="button" class="chip-btn ${isOn ? 'is-quick-on' : ''}" aria-pressed="${isOn ? 'true' : 'false'}" data-quick="${q.id}">${checkSvg}<span>${escapeHTML(q.label)}</span></button>`;
    }).join('');
    bar.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => onToggle(btn.dataset.quick));
    });
  }

  function buildRecipeAttributeTagsHTML(recipe) {
    const tags = [];
    const apps = Array.isArray(recipe.appliances) ? recipe.appliances : ['stove'];
    apps.forEach((a) => {
      const lbl = APPLIANCE_LABELS[a] || a;
      const icon = APPLIANCE_ICONS[a] || '';
      tags.push(`<span class="recipe-attr-tag is-appliance">${icon}<span>${escapeHTML(lbl)}</span></span>`);
    });
    if (recipe.handsFree) {
      tags.push('<span class="recipe-attr-tag is-handsfree">免顧火</span>');
    }
    if (recipe.onePot) {
      tags.push('<span class="recipe-attr-tag is-onepot">一鍋到底</span>');
    }
    return tags.join('');
  }

  function syncQuickTagActiveState() {
    const bar = document.getElementById('quickTagsBar');
    if (!bar) return;
    const currentNorm = normalizeQuery(state.recipeSearch);
    bar.querySelectorAll('.quick-tag-btn').forEach((btn) => {
      const active = currentNorm.length > 0 && normalizeQuery(btn.dataset.q) === currentNorm;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderQuickSearchTags() {
    const bar = document.getElementById('quickTagsBar');
    bar.innerHTML = QUICK_SEARCH_TAGS.map(
      (t) => `<button type="button" class="quick-tag-btn" aria-pressed="false" data-q="${escapeHTML(t)}">${escapeHTML(t)}</button>`
    ).join('');
    bar.querySelectorAll('.quick-tag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById('recipeSearchInput');
        input.value = btn.dataset.q;
        state.recipeSearch = btn.dataset.q;
        state.exploreCuisine = 'all';
        state.exploreAppliance = 'all';
        state.exploreQuick.clear();
        document.getElementById('recipeSearchClear').classList.add('is-visible');
        syncQuickTagActiveState();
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
      <article class="recipe-card" tabindex="0" data-recipe-id="${escapeHTML(recipe.id)}">
        <div class="recipe-media">
          <img src="${escapeHTML(recipe.img)}" alt="${escapeHTML(recipe.name)}" width="640" height="420" loading="lazy" decoding="async">
          <div class="recipe-top-badges">
            <span class="cuisine-badge">${escapeHTML(recipe.cuisineLabel)}</span>
            ${badgeHTML}
          </div>
          <button type="button" class="fav-fab ${isSaved ? 'is-saved' : ''}" data-fav-id="${escapeHTML(recipe.id)}" aria-label="${isSaved ? '取消收藏' : '收藏食譜'}" aria-pressed="${isSaved ? 'true' : 'false'}">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
          </button>
        </div>
        <div class="recipe-body">
          <h3 class="recipe-title">${escapeHTML(recipe.name)}</h3>
          <p class="recipe-sub">${escapeHTML(recipe.subtitle)}</p>
          <div class="recipe-tags-row">${buildRecipeAttributeTagsHTML(recipe)}</div>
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
    bindImageFallbacks(container);
    container.querySelectorAll('.recipe-card').forEach((card) => {
      card.addEventListener('click', () => openRecipeDetail(card.dataset.recipeId));
      card.addEventListener('keydown', (e) => {
        if (e.target.closest('.fav-fab')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openRecipeDetail(card.dataset.recipeId);
        }
      });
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
    const container = document.getElementById('suggestContainer');
    const summaryEl = document.getElementById('suggestSummary');
    const filterPanel = document.getElementById('suggestFilterPanel');

    if (state.selectedIds.size === 0) {
      if (filterPanel) filterPanel.style.display = 'none';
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

    if (filterPanel) filterPanel.style.display = 'flex';

    // Compute cookable pool (exact + almost) for dynamic cross-filter counts
    const allCookable = RECIPES.map(evaluateRecipe).filter(
      (item) => item.missingCount === 0 || (item.missingCount <= 2 && item.matchedCount > 0)
    );

    const cuisineCounts = { all: 0 };
    CUISINE_FILTERS.forEach((c) => {
      if (c.id !== 'all') cuisineCounts[c.id] = 0;
    });
    allCookable.forEach((item) => {
      if (!matchesQuickAndAppliance(item.recipe, state.suggestAppliance, state.suggestQuick)) return;
      cuisineCounts.all++;
      if (typeof cuisineCounts[item.recipe.cuisine] === 'number') {
        cuisineCounts[item.recipe.cuisine]++;
      }
    });

    const applianceCounts = { all: 0 };
    APPLIANCE_FILTERS.forEach((a) => {
      if (a.id !== 'all') applianceCounts[a.id] = 0;
    });
    allCookable.forEach((item) => {
      if (state.suggestCuisine !== 'all' && item.recipe.cuisine !== state.suggestCuisine) return;
      if (!matchesQuickAndAppliance(item.recipe, 'all', state.suggestQuick)) return;
      applianceCounts.all++;
      (item.recipe.appliances || ['stove']).forEach((a) => {
        if (typeof applianceCounts[a] === 'number') applianceCounts[a]++;
      });
    });

    renderCuisineBar(
      'suggestCuisineBar',
      state.suggestCuisine,
      (val) => {
        state.suggestCuisine = val;
        renderSuggestTab();
      },
      cuisineCounts
    );
    renderApplianceBar(
      'suggestApplianceBar',
      state.suggestAppliance,
      (val) => {
        state.suggestAppliance = val;
        renderSuggestTab();
      },
      applianceCounts
    );
    renderQuickBar('suggestQuickBar', state.suggestQuick, (qId) => {
      toggleQuickFilterSet(state.suggestQuick, qId);
      renderSuggestTab();
    });

    const ranked = getRankedMatches(state.suggestCuisine, state.suggestAppliance, state.suggestQuick);
    const exact = ranked.filter((x) => x.missingCount === 0);
    const almost = ranked.filter((x) => x.missingCount >= 1 && x.missingCount <= 2 && x.matchedCount > 0);
    const partial = ranked.filter((x) => x.missingCount > 2 && x.matchedCount > 0).slice(0, 8);

    const hasFilter =
      state.suggestCuisine !== 'all' || state.suggestAppliance !== 'all' || state.suggestQuick.size > 0;
    const noteEl = document.getElementById('suggestFilterNote');
    const resetBtn = document.getElementById('suggestResetFilterBtn');
    if (noteEl) {
      noteEl.textContent = `目前條件符合 ${exact.length + almost.length} 道推薦料理（${exact.length} 道現有即可做）`;
    }
    if (resetBtn) resetBtn.style.display = hasFilter ? 'inline-flex' : 'none';

    summaryEl.textContent = `已依據 ${state.selectedIds.size} 項現有食材完成配對`;

    if (exact.length === 0 && almost.length === 0 && partial.length === 0) {
      container.innerHTML = `
        <div class="empty-box">
          <h3>目前條件暫無符合的配對食譜</h3>
          <p>可以重設菜系、廚具或快手條件，或再多勾選 1～2 項常見食材</p>
          <button type="button" class="primary-btn" id="resetSuggestAllBtn">重設全部篩選</button>
        </div>
      `;
      document.getElementById('resetSuggestAllBtn').addEventListener('click', () => {
        state.suggestCuisine = 'all';
        state.suggestAppliance = 'all';
        state.suggestQuick.clear();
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
    syncQuickTagActiveState();

    const q = normalizeQuery(state.recipeSearch);
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const matchesSearch = (r) => {
      if (!q) return true;
      const ingText = r.ingredients.map((i) => getIngredientName(i.id)).join(' ');
      const appText = (r.appliances || ['stove']).map((a) => APPLIANCE_LABELS[a] || a).join(' ');
      const attrText = `${r.handsFree ? '免顧火' : ''} ${r.onePot ? '一鍋到底' : ''}`;
      const haystack = normalizeQuery(`${r.name} ${r.subtitle} ${r.cuisineLabel} ${appText} ${attrText} ${ingText}`);
      if (tokens.every((t) => haystack.includes(t))) return true;
      const compact = q.replace(/\s+/g, '');
      if (compact.length >= 2) {
        return Array.from(compact).every((ch) => haystack.includes(ch));
      }
      return false;
    };

    const searchPool = RECIPES.filter(matchesSearch);

    const cuisineCounts = { all: 0 };
    CUISINE_FILTERS.forEach((c) => {
      if (c.id !== 'all') cuisineCounts[c.id] = 0;
    });
    searchPool.forEach((r) => {
      if (!matchesQuickAndAppliance(r, state.exploreAppliance, state.exploreQuick)) return;
      cuisineCounts.all++;
      if (typeof cuisineCounts[r.cuisine] === 'number') cuisineCounts[r.cuisine]++;
    });

    const applianceCounts = { all: 0 };
    APPLIANCE_FILTERS.forEach((a) => {
      if (a.id !== 'all') applianceCounts[a.id] = 0;
    });
    searchPool.forEach((r) => {
      if (state.exploreCuisine !== 'all' && r.cuisine !== state.exploreCuisine) return;
      if (!matchesQuickAndAppliance(r, 'all', state.exploreQuick)) return;
      applianceCounts.all++;
      (r.appliances || ['stove']).forEach((a) => {
        if (typeof applianceCounts[a] === 'number') applianceCounts[a]++;
      });
    });

    renderCuisineBar(
      'exploreCuisineBar',
      state.exploreCuisine,
      (val) => {
        state.exploreCuisine = val;
        renderExploreTab();
      },
      cuisineCounts
    );
    renderApplianceBar(
      'exploreApplianceBar',
      state.exploreAppliance,
      (val) => {
        state.exploreAppliance = val;
        renderExploreTab();
      },
      applianceCounts
    );
    renderQuickBar('exploreQuickBar', state.exploreQuick, (qId) => {
      toggleQuickFilterSet(state.exploreQuick, qId);
      renderExploreTab();
    });

    const filtered = searchPool
      .filter((r) => {
        if (state.exploreCuisine !== 'all' && r.cuisine !== state.exploreCuisine) return false;
        return matchesQuickAndAppliance(r, state.exploreAppliance, state.exploreQuick);
      })
      .map(evaluateRecipe);

    const hasExploreFilter =
      state.exploreCuisine !== 'all' ||
      state.exploreAppliance !== 'all' ||
      state.exploreQuick.size > 0 ||
      state.recipeSearch.trim().length > 0;
    const exploreNote = document.getElementById('exploreFilterNote');
    const exploreReset = document.getElementById('exploreResetFilterBtn');
    if (exploreNote) {
      exploreNote.textContent = `符合條件共 ${filtered.length} 道料理（全站共 ${RECIPES.length} 道）`;
    }
    if (exploreReset) exploreReset.style.display = hasExploreFilter ? 'inline-flex' : 'none';

    if (filtered.length === 0) {
      const label = state.recipeSearch.trim() ? `「${escapeHTML(state.recipeSearch)}」與所選條件` : '目前所選條件組合';
      container.innerHTML = `
        <div class="empty-box">
          <h3>找不到符合${label}的食譜</h3>
          <p>試試看放寬時間、切換其他廚具或重設全部篩選</p>
          <button type="button" class="primary-btn" id="emptyResetExploreBtn">重設全部篩選</button>
        </div>
      `;
      document.getElementById('emptyResetExploreBtn').addEventListener('click', resetExploreFilters);
      return;
    }

    container.innerHTML = `<div class="recipe-grid">${filtered.map((item) => buildRecipeCardHTML(item, state.selectedIds.size > 0)).join('')}</div>`;
    bindRecipeCardEvents(container);
  }

  function resetExploreFilters() {
    state.exploreCuisine = 'all';
    state.exploreAppliance = 'all';
    state.exploreQuick.clear();
    state.recipeSearch = '';
    const recInput = document.getElementById('recipeSearchInput');
    const recClear = document.getElementById('recipeSearchClear');
    if (recInput) recInput.value = '';
    if (recClear) recClear.classList.remove('is-visible');
    syncQuickTagActiveState();
    renderExploreTab();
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
    if (state.activeRecipeId === recipeId) updateRecipeDetailFav(recipeId);
  }

  // ---------- Recipe Detail Modal (Zero-Flicker Partial Updates) ----------
  function getCheckedStepsSet(recipeId) {
    if (!state.checkedStepsByRecipe.has(recipeId)) {
      state.checkedStepsByRecipe.set(recipeId, new Set());
    }
    return state.checkedStepsByRecipe.get(recipeId);
  }

  function buildIngredientRowInnerHTML(req, scale) {
    const have = state.selectedIds.has(req.id);
    const icon =
      state.selectedIds.size > 0
        ? have
          ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--sage)" stroke-width="2.6"><polyline points="20 6 9 17 4 12"></polyline></svg>'
          : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" stroke-width="2.4"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
        : '';
    const scaledAmt = formatAmount(req.amount * scale);
    return `
      <span class="ing-row-left">${icon}<span>${escapeHTML(getIngredientName(req.id))}</span></span>
      <span class="ing-row-amt" data-base-amt="${req.amount}" data-unit="${escapeHTML(req.unit)}">${scaledAmt} ${escapeHTML(req.unit)}</span>
    `;
  }

  function areAllMissingInShoppingList(missing) {
    if (!missing || missing.length === 0) return false;
    return missing.every((req) => state.shoppingList.some((x) => x.id === req.id));
  }

  function openRecipeDetail(recipeId) {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    state.activeRecipeId = recipeId;
    state.activeServings = recipe.baseServings;
    renderRecipeDetailShell(recipe);
    document.getElementById('recipeModalBody').scrollTop = 0;
    openModal('recipeModal');
  }

  function renderRecipeDetailShell(recipe) {
    const evalItem = evaluateRecipe(recipe);
    const scale = state.activeServings / recipe.baseServings;
    const isSaved = state.savedRecipeIds.has(recipe.id);
    const checkedSteps = getCheckedStepsSet(recipe.id);

    const ingRowsHTML = recipe.ingredients
      .map((req) => {
        const have = state.selectedIds.has(req.id);
        const cls = state.selectedIds.size > 0 ? (have ? 'have' : 'missing') : '';
        return `<li class="ing-check-row ${cls}" data-ing-id="${escapeHTML(req.id)}">${buildIngredientRowInnerHTML(req, scale)}</li>`;
      })
      .join('');

    const allInShop = areAllMissingInShoppingList(evalItem.missing);
    const missingBtnHTML =
      state.selectedIds.size > 0 && evalItem.missingCount > 0
        ? `<button type="button" class="secondary-btn add-missing-btn ${allInShop ? 'is-added' : ''}" id="addMissingShopBtn">${allInShop ? '已加入採買清單 ✓' : `將 ${evalItem.missingCount} 項缺料加入採買清單`}</button>`
        : '';

    const stepsHTML = recipe.steps
      .map((st, idx) => {
        const done = checkedSteps.has(idx);
        const timerBtn =
          st.timerSeconds > 0
            ? `<button type="button" class="step-timer-btn" data-timer-sec="${st.timerSeconds}">
                 <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2 2"></path></svg>
                 <span>啟動計時 ${formatTimerDisplay(st.timerSeconds)}</span>
               </button>`
            : '';
        return `
          <li class="step-item ${done ? 'is-done' : ''}" role="checkbox" aria-checked="${done ? 'true' : 'false'}" tabindex="0" data-step-idx="${idx}">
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
            <div class="detail-badges-row">
              <span class="cuisine-badge" style="background:var(--sage-soft);color:var(--sage-dark);">${escapeHTML(recipe.cuisineLabel)} · ${recipe.time} 分鐘 · ${escapeHTML(recipe.difficulty)}</span>
              ${buildRecipeAttributeTagsHTML(recipe)}
            </div>
            <h2 class="detail-title" id="detailTitle">${escapeHTML(recipe.name)}</h2>
          </div>
          <button type="button" class="icon-pill-btn" id="detailFavBtn" aria-pressed="${isSaved ? 'true' : 'false'}" style="flex-shrink:0;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? 'var(--sage)' : 'none'}" stroke="${isSaved ? 'var(--sage)' : 'currentColor'}" stroke-width="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
            <span id="detailFavText">${isSaved ? '已收藏' : '收藏'}</span>
          </button>
        </div>
        <p class="detail-sub">${escapeHTML(recipe.subtitle)}</p>

        <div class="nutrition-head">
          <span>每份營養估算</span>
          <span class="nutrition-total" id="nutriTotalLabel">共 ${state.activeServings} 人份總計 ${recipe.nutrition.kcal * state.activeServings} kcal</span>
        </div>
        <div class="nutrition-grid">
          <div class="nutri-card"><div class="nutri-val">${recipe.nutrition.kcal}</div><div class="nutri-lbl">熱量 kcal</div></div>
          <div class="nutri-card"><div class="nutri-val">${recipe.nutrition.protein}g</div><div class="nutri-lbl">蛋白質</div></div>
          <div class="nutri-card"><div class="nutri-val">${recipe.nutrition.carbs}g</div><div class="nutri-lbl">碳水化合物</div></div>
          <div class="nutri-card"><div class="nutri-val">${recipe.nutrition.fat}g</div><div class="nutri-lbl">脂肪</div></div>
        </div>

        <div class="servings-bar">
          <span style="font-size:13.5px;font-weight:700;">烹飪份量換算</span>
          <div class="servings-stepper">
            <button type="button" class="stepper-btn" id="servMinusBtn" aria-label="減少份量" ${state.activeServings <= 1 ? 'disabled' : ''}>−</button>
            <strong id="servCountLabel" style="min-width:52px;text-align:center;font-size:14.5px;">${state.activeServings} 人份</strong>
            <button type="button" class="stepper-btn" id="servPlusBtn" aria-label="增加份量" ${state.activeServings >= 6 ? 'disabled' : ''}>+</button>
          </div>
        </div>

        <div class="detail-section-title" id="detailIngHead">
          <span>準備食材</span>
          <span id="detailMissingSlot">${missingBtnHTML}</span>
        </div>
        <ul class="ing-checklist" id="detailIngList">${ingRowsHTML}</ul>

        <div class="detail-section-title" style="margin-top:14px;font-size:13.5px;color:var(--ink-secondary);">
          <span>家中常備調味<span class="pantry-note">（依份量酌情增減）</span></span>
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

    bindImageFallbacks(body);

    document.getElementById('detailFavBtn').addEventListener('click', () => toggleSavedRecipe(recipe.id));
    document.getElementById('servMinusBtn').addEventListener('click', () => {
      if (state.activeServings > 1) {
        state.activeServings--;
        updateRecipeDetailServings(recipe);
      }
    });
    document.getElementById('servPlusBtn').addEventListener('click', () => {
      if (state.activeServings < 6) {
        state.activeServings++;
        updateRecipeDetailServings(recipe);
      }
    });

    bindAddMissingButton(recipe);

    body.querySelectorAll('.step-item').forEach((li) => {
      const toggleStep = () => {
        const idx = Number(li.dataset.stepIdx);
        const set = getCheckedStepsSet(recipe.id);
        const nextDone = !set.has(idx);
        if (nextDone) {
          set.add(idx);
        } else {
          set.delete(idx);
        }
        li.classList.toggle('is-done', nextDone);
        li.setAttribute('aria-checked', nextDone ? 'true' : 'false');
      };
      li.addEventListener('click', toggleStep);
      li.addEventListener('keydown', (e) => {
        if (e.target.closest('.step-timer-btn')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleStep();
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

  function bindAddMissingButton(recipe) {
    const addMissingBtn = document.getElementById('addMissingShopBtn');
    if (!addMissingBtn) return;
    addMissingBtn.addEventListener('click', () => {
      const evalItem = evaluateRecipe(recipe);
      let added = 0;
      for (const req of evalItem.missing) {
        if (!state.shoppingList.some((x) => x.id === req.id)) {
          state.shoppingList.push({ id: req.id, name: getIngredientName(req.id), bought: false });
          added++;
        }
      }
      saveJSON(STORAGE_KEYS.shopping, state.shoppingList);
      updateShoppingBadge();
      addMissingBtn.classList.add('is-added');
      addMissingBtn.textContent = '已加入採買清單 ✓';
      showToast(added > 0 ? `已加入 ${added} 項缺料至採買清單` : '缺料皆已在採買清單中');
    });
  }

  // Partial update on serving change — NEVER rebuilds hero image or steps DOM
  function updateRecipeDetailServings(recipe) {
    const scale = state.activeServings / recipe.baseServings;
    const countLabel = document.getElementById('servCountLabel');
    const totalLabel = document.getElementById('nutriTotalLabel');
    const minusBtn = document.getElementById('servMinusBtn');
    const plusBtn = document.getElementById('servPlusBtn');

    if (countLabel) countLabel.textContent = `${state.activeServings} 人份`;
    if (totalLabel) {
      totalLabel.textContent = `共 ${state.activeServings} 人份總計 ${recipe.nutrition.kcal * state.activeServings} kcal`;
    }
    if (minusBtn) minusBtn.disabled = state.activeServings <= 1;
    if (plusBtn) plusBtn.disabled = state.activeServings >= 6;

    document.querySelectorAll('#detailIngList .ing-row-amt').forEach((el) => {
      const baseAmt = Number(el.dataset.baseAmt);
      const unit = el.dataset.unit || '';
      el.textContent = `${formatAmount(baseAmt * scale)} ${unit}`;
    });
  }

  // Partial update on favorite toggle — NEVER rebuilds hero image
  function updateRecipeDetailFav(recipeId) {
    const btn = document.getElementById('detailFavBtn');
    if (!btn) return;
    const isSaved = state.savedRecipeIds.has(recipeId);
    btn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
    const svg = btn.querySelector('svg');
    if (svg) {
      svg.setAttribute('fill', isSaved ? 'var(--sage)' : 'none');
      svg.setAttribute('stroke', isSaved ? 'var(--sage)' : 'currentColor');
    }
    const textEl = document.getElementById('detailFavText');
    if (textEl) textEl.textContent = isSaved ? '已收藏' : '收藏';
  }

  // Partial update when fridge/shopping status changes while detail modal is open
  function updateRecipeDetailIngredientsStatus(recipe) {
    const listEl = document.getElementById('detailIngList');
    const missingSlot = document.getElementById('detailMissingSlot');
    if (!listEl || !missingSlot) return;

    const scale = state.activeServings / recipe.baseServings;
    const evalItem = evaluateRecipe(recipe);

    recipe.ingredients.forEach((req) => {
      const row = Array.from(listEl.children).find((el) => el.dataset.ingId === req.id);
      if (!row) return;
      const have = state.selectedIds.has(req.id);
      row.classList.toggle('have', state.selectedIds.size > 0 && have);
      row.classList.toggle('missing', state.selectedIds.size > 0 && !have);
      row.innerHTML = buildIngredientRowInnerHTML(req, scale);
    });

    const allInShop = areAllMissingInShoppingList(evalItem.missing);
    missingSlot.innerHTML =
      state.selectedIds.size > 0 && evalItem.missingCount > 0
        ? `<button type="button" class="secondary-btn add-missing-btn ${allInShop ? 'is-added' : ''}" id="addMissingShopBtn">${allInShop ? '已加入採買清單 ✓' : `將 ${evalItem.missingCount} 項缺料加入採買清單`}</button>`
        : '';
    bindAddMissingButton(recipe);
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
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:16px;">
        <button type="button" class="primary-btn" style="width:100%;" id="importBoughtBtn" ${boughtCount === 0 ? 'disabled' : ''}>將已買項目加入冰箱 (${boughtCount})</button>
        <div style="display:flex;gap:8px;">
          <button type="button" class="secondary-btn" style="flex:1;" id="copyShopBtn">複製清單</button>
          <button type="button" class="secondary-btn" id="clearShopBtn">清空</button>
        </div>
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
        if (state.activeRecipeId) {
          const activeRecipe = RECIPES.find((r) => r.id === state.activeRecipeId);
          if (activeRecipe) updateRecipeDetailIngredientsStatus(activeRecipe);
        }
      });
    });

    document.getElementById('copyShopBtn').addEventListener('click', async () => {
      const pending = state.shoppingList.filter((x) => !x.bought);
      const targetList = pending.length > 0 ? pending : state.shoppingList;
      const lines = ['【鮮煮 FridgeChef 採買清單】', ...targetList.map((x) => `- ${x.name}${x.bought ? '（已買）' : ''}`)];
      const ok = await copyTextToClipboard(lines.join('\n'));
      showToast(ok ? '已複製採買清單至剪貼簿' : '無法自動複製，請手動選取清單');
    });

    document.getElementById('clearShopBtn').addEventListener('click', () => {
      state.shoppingList = [];
      saveJSON(STORAGE_KEYS.shopping, []);
      updateShoppingBadge();
      renderShoppingModal();
      if (state.activeRecipeId) {
        const activeRecipe = RECIPES.find((r) => r.id === state.activeRecipeId);
        if (activeRecipe) updateRecipeDetailIngredientsStatus(activeRecipe);
      }
    });

    const importBtn = document.getElementById('importBoughtBtn');
    if (importBtn && boughtCount > 0) {
      importBtn.addEventListener('click', () => {
        const boughtItems = state.shoppingList.filter((x) => x.bought);
        let importedCount = 0;
        for (const it of boughtItems) {
          if (ingCardMap.has(it.id)) {
            state.selectedIds.add(it.id);
            syncIngredientCardUI(it.id);
            importedCount++;
          }
        }
        state.shoppingList = state.shoppingList.filter((x) => !x.bought);
        saveJSON(STORAGE_KEYS.selected, Array.from(state.selectedIds));
        saveJSON(STORAGE_KEYS.shopping, state.shoppingList);
        updateShoppingBadge();
        renderSelectedStripAndCTA();
        if (state.activeTab === 'suggest') renderSuggestTab();
        if (state.activeTab === 'explore') renderExploreTab();
        if (state.activeRecipeId) {
          const activeRecipe = RECIPES.find((r) => r.id === state.activeRecipeId);
          if (activeRecipe) updateRecipeDetailIngredientsStatus(activeRecipe);
        }
        renderShoppingModal();
        showToast(importedCount > 0 ? `已將 ${importedCount} 項已購食材加入冰箱` : '已清除已完成採買項目');
      });
    }
  }

  // ---------- Built-in Cooking Timer (Drift-Free Wall Clock + Singleton Audio) ----------
  function formatTimerDisplay(sec) {
    const clamped = Math.max(0, Math.floor(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function unlockAudioContext() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
      }
    } catch (_) { /* audio not available */ }
  }

  function playTimerBeep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
      }
      const now = sharedAudioCtx.currentTime;
      const tones = [880, 880, 1046.5];
      tones.forEach((freq, idx) => {
        const start = now + idx * 0.28;
        const osc = sharedAudioCtx.createOscillator();
        const gain = sharedAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain);
        gain.connect(sharedAudioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.25);
      });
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

  function tickTimer() {
    if (!state.timerRunning) return;
    const remaining = Math.max(0, Math.ceil((state.timerEndTime - Date.now()) / 1000));
    if (remaining <= 0) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      state.timerRunning = false;
      state.timerSecondsLeft = 0;
      state.timerEndTime = 0;
      updateTimerUI();
      playTimerBeep();
      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
      }
      showToast('烹飪計時時間到！');
    } else if (remaining !== state.timerSecondsLeft) {
      state.timerSecondsLeft = remaining;
      updateTimerUI();
    }
  }

  function startTimer(seconds) {
    unlockAudioContext();
    clearInterval(state.timerInterval);
    state.timerSecondsLeft = seconds;
    state.timerEndTime = Date.now() + seconds * 1000;
    state.timerRunning = true;
    updateTimerUI();
    showToast(`已啟動烹飪計時 ${formatTimerDisplay(seconds)}`);
    state.timerInterval = setInterval(tickTimer, 500);
  }

  // ---------- Tab & Modal Navigation ----------
  function switchTab(tabName) {
    state.activeTab = tabName;

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === 'panel-' + tabName);
    });
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    document.getElementById('floatingCtaWrap').classList.toggle('is-hidden', tabName !== 'ingredients');
    document.getElementById('appMain').scrollTop = 0;

    if (tabName === 'suggest') renderSuggestTab();
    if (tabName === 'explore') renderExploreTab();
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    if (!modal.classList.contains('is-open')) {
      modalLastFocus.set(id, document.activeElement);
    }
    modal.classList.add('is-open');

    // Move focus inside modal for keyboard & screen-reader users
    requestAnimationFrame(() => {
      let target = null;
      if (id === 'recipeModal') {
        target = document.getElementById('closeDetailBtn');
      } else if (id === 'customIngModal') {
        target = document.getElementById('customIngName');
      } else {
        target = modal.querySelector('[data-close-modal]');
      }
      if (target && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
    });
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    if (id === 'recipeModal') state.activeRecipeId = null;

    const prev = modalLastFocus.get(id);
    modalLastFocus.delete(id);
    if (prev && prev.isConnected && typeof prev.focus === 'function') {
      prev.focus({ preventScroll: true });
    }
  }

  // ---------- Service Worker & Warm Cache ----------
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
    const urls = [
      ...DEFAULT_INGREDIENTS.map((i) => i.img),
      ...RECIPES.map((r) => r.img)
    ];
    const total = urls.length;
    const BATCH_SIZE = 8;

    btn.disabled = true;
    btn.textContent = `預載中 0/${total}…`;

    let processed = 0;
    let loaded = 0;
    let failed = 0;

    for (let i = 0; i < total; i += BATCH_SIZE) {
      const batch = urls.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(
          (src) =>
            new Promise((resolve) => {
              const im = new Image();
              im.onload = () => {
                loaded++;
                processed++;
                resolve();
              };
              im.onerror = () => {
                failed++;
                processed++;
                resolve();
              };
              im.src = src;
            })
        )
      );
      btn.textContent = `預載中 ${processed}/${total}…`;
    }

    btn.disabled = false;
    btn.textContent = '預載全部圖片加速開啟';
    if (failed === 0) {
      showToast(`已完成 ${loaded} 張食材與菜品實拍圖快取`);
    } else {
      showToast(`已快取 ${loaded} 張圖片（${failed} 張載入失敗）`);
    }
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
      ingInput.focus();
    });

    // Clear selected & Go Suggest
    document.getElementById('clearSelectedBtn').addEventListener('click', clearAllSelected);
    document.getElementById('goSuggestBtn').addEventListener('click', () => switchTab('suggest'));

    // Custom Ingredient Modal
    const openCustom = () => {
      const prefill = state.ingSearch.trim();
      document.getElementById('customIngName').value = prefill;
      openModal('customIngModal');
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
        document.querySelectorAll('.seg-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderExploreTab();
      });
    });

    const recInput = document.getElementById('recipeSearchInput');
    const recClear = document.getElementById('recipeSearchClear');
    recInput.addEventListener('input', () => {
      state.recipeSearch = recInput.value;
      recClear.classList.toggle('is-visible', state.recipeSearch.length > 0);
      syncQuickTagActiveState();
      renderExploreTab();
    });
    recClear.addEventListener('click', () => {
      recInput.value = '';
      state.recipeSearch = '';
      recClear.classList.remove('is-visible');
      syncQuickTagActiveState();
      renderExploreTab();
      recInput.focus();
    });

    // Timer controls
    document.getElementById('timerPauseBtn').addEventListener('click', () => {
      if (state.timerRunning) {
        state.timerSecondsLeft = Math.max(1, Math.ceil((state.timerEndTime - Date.now()) / 1000));
        state.timerRunning = false;
        state.timerEndTime = 0;
        clearInterval(state.timerInterval);
        state.timerInterval = null;
      } else if (state.timerSecondsLeft > 0) {
        unlockAudioContext();
        state.timerRunning = true;
        state.timerEndTime = Date.now() + state.timerSecondsLeft * 1000;
        clearInterval(state.timerInterval);
        state.timerInterval = setInterval(tickTimer, 500);
      }
      updateTimerUI();
    });

    document.getElementById('timerStopBtn').addEventListener('click', () => {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      state.timerRunning = false;
      state.timerSecondsLeft = 0;
      state.timerEndTime = 0;
      updateTimerUI();
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.timerRunning) {
        tickTimer();
      }
    });

    // Filter Panel Reset Buttons
    const suggestResetBtn = document.getElementById('suggestResetFilterBtn');
    if (suggestResetBtn) {
      suggestResetBtn.addEventListener('click', () => {
        state.suggestCuisine = 'all';
        state.suggestAppliance = 'all';
        state.suggestQuick.clear();
        renderSuggestTab();
      });
    }
    const exploreResetBtn = document.getElementById('exploreResetFilterBtn');
    if (exploreResetBtn) {
      exploreResetBtn.addEventListener('click', resetExploreFilters);
    }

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
        for (const id of ['shoppingModal', 'customIngModal', 'recipeModal']) {
          const el = document.getElementById(id);
          if (el && el.classList.contains('is-open')) {
            closeModal(id);
            break;
          }
        }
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
    pruneStoredState();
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
