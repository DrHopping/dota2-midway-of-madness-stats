(function () {
  "use strict";

  const DATA = window.MIDWAY_DATA;
  if (!DATA) {
    document.body.innerHTML = "<div style='padding:40px;color:#f87171'>Failed to load data/bundle.js</div>";
    return;
  }

  const { strategy, heroes, icons = {}, guides = {}, catalog = {}, uk = {} } = DATA;
  const heroByName = Object.fromEntries(heroes.map((h) => [h.name, h]));
  const heroBySlug = Object.fromEntries(heroes.map((h) => [h.slug, h]));

  const souvenirsMap = catalog.souvenirs || {};
  const souvenirByName = catalog.souvenirByName || {};
  const augmentsMap = catalog.augments || {};
  const saugMap = Object.fromEntries((catalog.souvenirAugments || []).map((sa) => [sa.id, sa]));
  const itemsMap = catalog.items || {};
  const heroAbilityChanges = catalog.heroAbilityChanges || {};
  const heroPools = catalog.heroPools || {};

  // Index hero ability augments by heroSlug for O(1) lookup
  const heroAugmentsBySlug = {};
  for (const a of Object.values(augmentsMap)) {
    (heroAugmentsBySlug[a.heroSlug] ||= []).push(a);
  }

  // ==================== LOCALIZATION (EN / UK) ====================
  const I18N = {
    en: {
      navOverview: "Overview",
      navBlessings: "Blessing Planner",
      navExplorer: "Catalog & NPCs",
      navStrategy: "Difficulty & Strategy",
      navGuides: "Guides & Meta Builds",
      heroesCount: "Heroes (31)",
      searchPh: "Search heroes, souvenirs, antiques...",
      ovTitle: "Midway of Madness Statistics",
      ovDesc: "Every hero cheat sheet, blessing build, hidden luck test, Eldritch augment finding, reroll formula, and survival curve parsed from TheWonderCow's video analysis.",
      btnBlessings: "Open Blessing Planner",
      btnHeroes: "Browse All 31 Heroes",
      btnCatalog: "Antiques, Items & Souvenirs",
      btnGuides: "Guides & Meta Builds",
      btnStrategy: "Strategy & Mechanics",
      keyFindings: "Key Findings",
      heroLeaderboard: "Hero Leaderboard",
      viewCardsFilters: "View cards & filters →",
      all31Heroes: "All 31 Heroes",
      all31HeroesSub: "Click any hero for survival curves, per-round stats, souvenirs, antiques, event changes & 1080p cheat sheets",
      blessSub: "Points can be freely reset before every match. Optimal priority is identical across all 31 heroes on Harlequin and above.",
      expTitle: "Catalog, Items, Antiques & NPCs",
      expSub: "Official Valve game catalog + cross-hero stats from all 31 cheat sheets",
      expTopSouv: "Top Souvenirs",
      expAllSouv: "All Souvenirs (184)",
      expAntiques: "Antiques & Recipes (25)",
      expShopItems: "Shop Items (38)",
      expPairs: "Pairs",
      expTopAug: "Top Augments",
      expAllAug: "All Augments (555)",
      expNpcs: "NPC Matrix",
      subOverview: "Overview",
      subChanges: "Event Changes",
      subItems: "Items & Antiques",
      subCatalog: "Souvenirs & Augments",
      subTopBuilds: "Top Win-Rate Builds",
      subRounds: "Per-Round Stats",
      subNpcs: "NPC Strategy",
      subSlides: "Visual Cheat Sheets",
      back: "← Back",
      details: "Details →",
      clickDetails: "Click for details →",
      clickRecipeHeroes: "Click for recipe & heroes →",
      officialDesc: "Official Dota 2 Description",
      inGameStats: "In-Game Stats",
      notes: "Notes",
      craftingRecipe: "Crafting Recipe",
      subRecipes: "Component Sub-Recipes",
      buildsInto: "Builds Into",
      whoCanGet: "Who Can Get This Item",
      antiquePoolLbl: "Antique Pool",
      shopPoolLbl: "Shop Item Pool",
      modeOverrides: "Midway of Madness Overrides",
      recipeScroll: "Recipe",
      totalCost: "Total",
      orPath: "OR",
      antiqueTag: "Antique",
      shopItemTag: "Shop Item",
      craftableTag: "Craftable",
      componentTag: "Component",
      souvenirTag: "Souvenir",
      heroAugTag: "Hero Ability Augment",
      souvAugTag: "Souvenir Augment",
      newInEvent: "New in Event",
      modifiedInEvent: "Changed in Event",
      eventTalents: "Custom Event Talents",
      allHeroesOpt: "All 31 Heroes",
      heroAntiquesTitle: "Antiques Pool",
      heroShopTitle: "Shop Items Pool",
      noChanges: "No event-specific ability overrides for this hero.",
      sigSouvenirs: "Signature Souvenirs",
      allAbilityAugs: "All Ability Augments",
      corePool: "Core Souvenir Pool",
      flexPool: "Flex Souvenir Pool",
      showFlex: "Show Flex Souvenirs",
      hideFlex: "Hide Flex Pool",
      rarityValues: "Official Rarity Values",
      modifiedStat: "Modified Stat",
      rarC: "Common",
      rarU: "Uncommon",
      rarR: "Rare",
      rarL: "Legendary",
      heroesUnit: "heroes",
      heroUnit: "hero",
      souvAugUnit: "souvenir augments",
      onlyOverrides: "Mode Overrides Only",
      heroPoolAntiques: "Hero Pool Antiques (25)",
      extraCraftables: "Extra Craftables (23)",
      allCraftable: "All Craftable (48)",
    },
    uk: {
      navOverview: "Огляд",
      navBlessings: "Благословення",
      navExplorer: "Каталог і NPC",
      navStrategy: "Складність і стратегія",
      navGuides: "Гайди та білди",
      heroesCount: "Герої (31)",
      searchPh: "Пошук героїв, сувенірів, антикваріату...",
      ovTitle: "Статистика Midway of Madness",
      ovDesc: "Шпаргалки по всіх 31 героях, дерево благословень, механіка удачі, рероли, сувеніри, аугменти, антикваріат та рецепти з файлів Dota 2 і відео TheWonderCow.",
      btnBlessings: "Планувальник благословень",
      btnHeroes: "Усі 31 герой",
      btnCatalog: "Антикваріат, предмети й сувеніри",
      btnGuides: "Гайди та мета-білди",
      btnStrategy: "Стратегія і механіки",
      keyFindings: "Головні висновки",
      heroLeaderboard: "Рейтинг героїв",
      viewCardsFilters: "Картки та фільтри →",
      all31Heroes: "Усі 31 герой",
      all31HeroesSub: "Натисніть на героя для кривих виживання, сувенірів, антикваріату, змін здібностей і шпаргалок 1080p",
      blessSub: "Очки можна безкоштовно скидати перед кожним матчем. Оптимальний порядок однаковий для всіх 31 героїв від Арлекіна і вище.",
      expTitle: "Каталог, предмети, антикваріат і NPC",
      expSub: "Офіційний каталог з файлів Dota 2 + статистика по всіх 31 героях",
      expTopSouv: "Топ сувенірів",
      expAllSouv: "Усі сувеніри (184)",
      expAntiques: "Антикваріат і рецепти (25)",
      expShopItems: "Предмети крамниці (38)",
      expPairs: "Пари",
      expTopAug: "Топ аугментів",
      expAllAug: "Усі аугменти (555)",
      expNpcs: "Матриця NPC",
      subOverview: "Огляд",
      subChanges: "Зміни в івенті",
      subItems: "Предмети й антикваріат",
      subCatalog: "Сувеніри й аугменти",
      subTopBuilds: "Топ білди (WR)",
      subRounds: "По раундах",
      subNpcs: "Стратегія NPC",
      subSlides: "Слайди 1080p",
      back: "← Назад",
      details: "Детальніше →",
      clickDetails: "Натисніть для деталей →",
      clickRecipeHeroes: "Натисніть: рецепт і герої →",
      officialDesc: "Офіційний опис Dota 2",
      inGameStats: "Характеристики",
      notes: "Примітки",
      craftingRecipe: "Рецепт крафту",
      subRecipes: "Підрецепти компонентів",
      buildsInto: "Використовується для крафту",
      whoCanGet: "Хто може отримати цей предмет",
      antiquePoolLbl: "Пул антикваріату",
      shopPoolLbl: "Пул предметів крамниці",
      modeOverrides: "Особливі правила режиму Midway of Madness",
      recipeScroll: "Рецепт",
      totalCost: "Разом",
      orPath: "АБО",
      antiqueTag: "Антикваріат",
      shopItemTag: "Предмет крамниці",
      craftableTag: "Крафтовий",
      componentTag: "Компонент",
      souvenirTag: "Сувенір",
      heroAugTag: "Аугмент здібності героя",
      souvAugTag: "Аугмент сувеніра",
      newInEvent: "Нова в івенті",
      modifiedInEvent: "Змінена в івенті",
      eventTalents: "Особливі таланти івенту",
      allHeroesOpt: "Усі 31 герой",
      heroAntiquesTitle: "Доступний антикваріат",
      heroShopTitle: "Доступні предмети крамниці",
      noChanges: "Для цього героя немає змінених здібностей івенту.",
      sigSouvenirs: "Ексклюзивні сувеніри",
      allAbilityAugs: "Усі аугменти здібностей",
      corePool: "Основний пул сувенірів",
      flexPool: "Додатковий (Flex) пул",
      showFlex: "Показати Flex-сувеніри",
      hideFlex: "Сховати Flex-пул",
      rarityValues: "Офіційні значення за рідкістю",
      modifiedStat: "Змінений параметр",
      rarC: "Звичайний",
      rarU: "Незвичайний",
      rarR: "Рідкісний",
      rarL: "Легендарний",
      heroesUnit: "героїв",
      heroUnit: "герой",
      souvAugUnit: "аугм. сувеніра",
      onlyOverrides: "Лише зі змінами режиму",
      heroPoolAntiques: "Антикваріат героїв (25)",
      extraCraftables: "Додаткові крафтові (23)",
      allCraftable: "Усі крафтові (48)",
    },
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function locSouv(s) {
    if (!s || state.lang !== "uk" || !uk.souvenirs || !uk.souvenirs[s.id]) return s;
    const u = uk.souvenirs[s.id];
    return {
      ...s,
      name: u.name || s.name,
      description: u.description || s.description,
      notes: u.notes && u.notes.length ? u.notes : s.notes,
      stats: u.stats && u.stats.length ? u.stats : s.stats,
    };
  }

  function locAug(a) {
    if (!a || state.lang !== "uk" || !uk.augments || !uk.augments[a.id]) return a;
    const u = uk.augments[a.id];
    const effects = (a.effects || []).map((ef, i) => ({
      ...ef,
      stat: (u.effects && u.effects[i] && u.effects[i].stat) || ef.stat,
    }));
    return {
      ...a,
      name: u.name || a.name,
      ability: u.ability || a.ability,
      description: u.description || a.description,
      effects,
    };
  }

  function locSaug(sa) {
    if (!sa || state.lang !== "uk" || !uk.souvenirAugments || !uk.souvenirAugments[sa.id]) return sa;
    const u = uk.souvenirAugments[sa.id];
    const effects = (sa.effects || []).map((ef, i) => ({
      ...ef,
      stat: (u.effects && u.effects[i] && u.effects[i].stat) || ef.stat,
    }));
    return {
      ...sa,
      name: u.name || sa.name,
      description: u.description || sa.description,
      effects,
    };
  }

  function locItem(it) {
    if (!it || state.lang !== "uk" || !uk.items || !uk.items[it.id]) return it;
    const u = uk.items[it.id];
    return {
      ...it,
      name: u.name || it.name,
      description: u.description || it.description,
      notes: u.notes && u.notes.length ? u.notes : it.notes,
      stats: u.stats && u.stats.length ? u.stats : it.stats,
      modeOverrides: u.modeOverrides && u.modeOverrides.length ? u.modeOverrides : it.modeOverrides,
    };
  }

  function locAb(ab) {
    if (!ab || state.lang !== "uk" || !uk.heroAbilityChanges || !uk.heroAbilityChanges[ab.id]) return ab;
    const u = uk.heroAbilityChanges[ab.id];
    return {
      ...ab,
      name: u.name || ab.name,
      description: u.description || ab.description,
      notes: u.notes && u.notes.length ? u.notes : ab.notes,
      stats: u.stats && u.stats.length ? u.stats : ab.stats,
    };
  }

  function formatDcText(text) {
    if (!text) return "";
    return esc(text).replace(/\[\[DC\]\]([\s\S]*?)\[\[\/DC\]\]/g, `<span class="dc-change">$1</span>`);
  }

  function getSouvenirByName(name) {
    if (!name) return null;
    const id = souvenirByName[String(name).toLowerCase()];
    return id ? souvenirsMap[id] : null;
  }

  function getEntity(type, id) {
    if (type === "souvenir") return souvenirsMap[id] || getSouvenirByName(id);
    if (type === "augment") return augmentsMap[id] || null;
    if (type === "saugment") return saugMap[id] || null;
    if (type === "item") return itemsMap[id] || null;
    return null;
  }

  function itemChipHtml(itemId, { compact = false } = {}) {
    const raw = itemsMap[itemId];
    if (!raw) return `<span class="tag-muted">${esc(itemId)}</span>`;
    const it = locItem(raw);
    const img = it.icon
      ? `<img src="${esc(it.icon)}" alt="" class="${compact ? "w-6 h-[18px]" : "w-7 h-5"} rounded-[3px] object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />`
      : "";
    return `<span class="entity-link px-1.5 py-0.5 rounded-md border border-[var(--border)] bg-[var(--bg-elev)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]" data-entity-type="item" data-entity-id="${esc(it.id)}">${img}<span class="entity-name text-[11.5px] text-[var(--fg)] font-medium">${esc(it.name)}</span>${!compact && it.cost ? `<span class="font-mono text-[10.5px] gold-txt">${it.cost}</span>` : ""}</span>`;
  }

  function recipeStripHtml(rawItem, { maxPaths = 2, compact = true } = {}) {
    if (!rawItem || !rawItem.recipes || !rawItem.recipes.length) return "";
    const shown = rawItem.recipes.slice(0, maxPaths);
    const more = rawItem.recipes.length - shown.length;
    return shown
      .map((path, idx) => {
        const parts = path.map((cid) => itemChipHtml(cid, { compact })).join(`<span class="text-[var(--fg-dim)] font-mono text-[11px]">+</span>`);
        const rscroll = rawItem.recipeCost
          ? `<span class="text-[var(--fg-dim)] font-mono text-[11px]">+</span><span class="tag-muted !text-[10.5px]">${esc(t("recipeScroll"))} <span class="gold-txt ml-1">${rawItem.recipeCost}g</span></span>`
          : "";
        const prefix = idx > 0 ? `<span class="text-[10px] font-mono uppercase text-[var(--fg-dim)] mr-1">${esc(t("orPath"))}</span>` : "";
        return `<div class="flex flex-wrap items-center gap-1">${prefix}${parts}${rscroll}</div>`;
      })
      .join("") + (more > 0 ? `<div class="text-[10.5px] font-mono text-[var(--fg-dim)] mt-0.5">+${more} more path${more > 1 ? "s" : ""}</div>` : "");
  }

  function resolveTopAugmentEntity(heroSlug, ta) {
    if (!ta) return null;
    if (ta.augmentId && augmentsMap[ta.augmentId]) return { type: "augment", id: ta.augmentId, item: augmentsMap[ta.augmentId] };
    if (ta.souvenirAugmentId && saugMap[ta.souvenirAugmentId]) return { type: "saugment", id: ta.souvenirAugmentId, item: saugMap[ta.souvenirAugmentId] };
    // Fallback: match hero ability augments by ability name
    const abNorm = String(ta.ability || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const list = heroAugmentsBySlug[heroSlug] || [];
    const hit = list.find((a) => a.ability.toLowerCase().replace(/[^a-z0-9]/g, "") === abNorm);
    if (hit) return { type: "augment", id: hit.id, item: hit };
    // Or if ability is actually a Souvenir name
    const souv = getSouvenirByName(ta.ability);
    if (souv) return { type: "souvenir", id: souv.id, item: souv };
    return null;
  }

  const souvIconUrl = (name) => {
    const s = getSouvenirByName(name);
    if (s && s.icon) return s.icon;
    return (name && icons.souvenirs && icons.souvenirs[name]) || null;
  };
  const augIconUrl = (heroSlug, ability) => {
    if (!ability) return null;
    if (icons.augments && heroSlug && icons.augments[`${heroSlug}::${ability}`]) {
      return icons.augments[`${heroSlug}::${ability}`];
    }
    if (icons.augmentsByAbility && icons.augmentsByAbility[ability.toLowerCase()]) {
      return icons.augmentsByAbility[ability.toLowerCase()];
    }
    const souv = getSouvenirByName(ability);
    if (souv && souv.icon) return souv.icon;
    return null;
  };
  const souvImg = (name, cls = "w-5 h-5") => {
    const u = souvIconUrl(name);
    return u ? `<img src="${esc(u)}" alt="" class="${cls} rounded-full object-cover shrink-0 border border-[var(--border-strong)]" loading="lazy" />` : "";
  };
  const augImg = (heroSlug, ability, cls = "w-5 h-5") => {
    const u = augIconUrl(heroSlug, ability);
    return u ? `<img src="${esc(u)}" alt="" class="${cls} rounded-full object-cover shrink-0 border border-[var(--border-strong)]" loading="lazy" />` : "";
  };

  function souvLinkHtml(name, { imgCls = "w-5 h-5", textCls = "text-[var(--fg)] font-medium", extra = "" } = {}) {
    if (!name) return `<span class="text-[var(--fg-dim)]">—</span>`;
    const raw = getSouvenirByName(name);
    if (!raw) return `<span class="inline-flex items-center gap-1.5">${souvImg(name, imgCls)}<span class="${textCls}">${esc(name)}</span>${extra}</span>`;
    const s = locSouv(raw);
    return `<span class="entity-link" data-entity-type="souvenir" data-entity-id="${esc(s.id)}">${souvImg(name, imgCls)}<span class="entity-name ${textCls}">${esc(s.name)}</span>${extra}</span>`;
  }

  function augLinkHtml(heroSlug, ta, { imgCls = "w-5 h-5", showAbility = true } = {}) {
    if (!ta) return `<span class="text-[var(--fg-dim)]">—</span>`;
    const ref = resolveTopAugmentEntity(heroSlug, ta);
    const icon = augImg(heroSlug, ta.ability, imgCls);
    if (!ref) {
      const abText = showAbility && ta.ability ? ` <span class="text-[var(--fg-dim)]">· ${esc(ta.ability)}</span>` : "";
      return `<span class="inline-flex items-center gap-1.5">${icon}<span>${esc(ta.name)}${abText}</span></span>`;
    }
    const loc = ref.type === "augment" ? locAug(ref.item) : ref.type === "saugment" ? locSaug(ref.item) : locSouv(ref.item);
    const dispName = state.lang === "uk" && loc?.name ? loc.name : ta.name;
    const dispAb = state.lang === "uk" && loc?.ability ? loc.ability : ta.ability;
    const abText = showAbility && dispAb ? ` <span class="text-[var(--fg-dim)]">· ${esc(dispAb)}</span>` : "";
    return `<span class="entity-link" data-entity-type="${esc(ref.type)}" data-entity-id="${esc(ref.id)}">${icon}<span class="entity-name text-[var(--fg)] font-medium">${esc(dispName)}</span>${abText}</span>`;
  }

  function abilityAugLinkHtml(heroSlug, abilityName, { imgCls = "w-4.5 h-4.5" } = {}) {
    if (!abilityName) return `<span class="text-[var(--fg-dim)]">—</span>`;
    const souv = getSouvenirByName(abilityName);
    if (souv) {
      const ls = locSouv(souv);
      return `<span class="entity-link" data-entity-type="souvenir" data-entity-id="${esc(souv.id)}">${souvImg(souv.name, imgCls)}<span class="entity-name tag-muted">${esc(ls.name)}</span></span>`;
    }
    const abNorm = abilityName.toLowerCase().replace(/[^a-z0-9]/g, "");
    const list = heroAugmentsBySlug[heroSlug] || [];
    const hit = list.find((a) => a.ability.toLowerCase().replace(/[^a-z0-9]/g, "") === abNorm || a.ability.toLowerCase().includes(abilityName.toLowerCase()));
    const icon = augImg(heroSlug, abilityName, imgCls);
    if (hit) {
      const la = locAug(hit);
      return `<span class="entity-link" data-entity-type="augment" data-entity-id="${esc(hit.id)}">${icon}<span class="entity-name tag-muted">${esc(state.lang === "uk" ? la.ability : abilityName)}</span></span>`;
    }
    return `<span class="inline-flex items-center gap-1.5">${icon}<span class="tag-muted">${esc(abilityName)}</span></span>`;
  }

  const state = {
    lang: localStorage.getItem("midway-lang") === "uk" ? "uk" : "en",
    activeTab: "overview",
    sidebarSort: "wr-desc",
    lbSortCol: "winRate",
    lbSortDir: "desc",
    heroTableSortCol: null,
    heroTableSortDir: "desc",
    heroViewMode: "cards",
    heroFilter: "",
    heroSort: "wr-desc",
    selectedHeroSlug: null,
    heroSubtab: "overview",
    heroCatalogFilter: "",
    heroItemsFilter: "",
    showFlexSouvenirs: false,
    heroSlideIdx: 1,
    itemDetail: null, // { type, id }
    returnView: null, // { tab, heroSlug, heroSubtab }
    npcFilter: "all",
    showHarlequinRow: true,
    explorerMode: "souvenirs",
    explorerQuery: "",
    explorerSouvScope: "all",
    explorerAntiqueScope: "antiques",
    explorerAntiqueHero: "all",
    explorerShopHero: "all",
    explorerShopOnlyOverrides: false,
    explorerAugHero: "all",
    explorerNpc: "Crumpy",
    guideAntiqueRole: "all",
    guideHeroQuery: "",
    deathMode: "harlequinPK",
    points: 26,
    lightboxSlides: [],
    lightboxIndex: 0,
    lightboxHeroName: "",
  };

  // Helpers
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const parseGames = (str) => {
    const s = String(str || "0").trim().toUpperCase();
    if (s.endsWith("M")) return parseFloat(s) * 1_000_000;
    if (s.endsWith("K")) return parseFloat(s) * 1_000;
    return parseFloat(s) || 0;
  };

  const wrCls = (wr) => (wr >= 35 ? "txt-pos font-medium" : wr >= 30 ? "text-[var(--fg)] font-medium" : "txt-neg font-medium");
  const deltaHtml = (val) => {
    if (val === null || val === undefined || Number.isNaN(Number(val))) return `<span class="text-[var(--fg-dim)]">—</span>`;
    const n = Number(val);
    const sign = n > 0 ? "+" : "";
    const cls = n > 0 ? "txt-pos" : n < 0 ? "txt-neg" : "text-[var(--fg-dim)]";
    return `<span class="${cls} font-mono">${sign}${n.toFixed(1)}</span>`;
  };
  const pctHtml = (val) =>
    val === null || val === undefined
      ? `<span class="text-[var(--fg-dim)]">—</span>`
      : `<span class="${wrCls(val)} font-mono">${val}%</span>`;

  const verdictTag = (verdict, delta) => {
    const cls = verdict === "Take" ? "tag-pos" : verdict === "Skip" ? "tag-neg" : "tag-muted";
    const d = delta ? ` ${delta}` : "";
    return `<span class="${cls}">${esc(verdict)}${esc(d)}</span>`;
  };

  // ==================== THEME TOGGLE ====================
  const htmlEl = document.documentElement;
  function syncThemeIcons() {
    const isDark = htmlEl.classList.contains("dark");
    document.getElementById("themeIconSun").classList.toggle("hidden", !isDark);
    document.getElementById("themeIconMoon").classList.toggle("hidden", isDark);
  }
  const savedTheme = localStorage.getItem("midway-theme");
  if (savedTheme === "light") htmlEl.classList.remove("dark");
  syncThemeIcons();

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    htmlEl.classList.toggle("dark");
    localStorage.setItem("midway-theme", htmlEl.classList.contains("dark") ? "dark" : "light");
    syncThemeIcons();
    // Re-render SVG charts to pick up current theme colors
    renderBlessings();
    renderStrategy();
    if (state.selectedHeroSlug) renderHeroDetail(heroBySlug[state.selectedHeroSlug]);
  });

  // ==================== LANGUAGE TOGGLE (EN / UK) ====================
  function applyStaticI18n() {
    htmlEl.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (k) el.textContent = t(k);
    });
    const sbSearch = document.getElementById("sidebarSearch");
    if (sbSearch) sbSearch.placeholder = t("searchPh");
    document.querySelectorAll("#langToggle [data-lang]").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === state.lang);
    });
  }

  document.getElementById("langToggle")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (!b || b.dataset.lang === state.lang) return;
    state.lang = b.dataset.lang;
    localStorage.setItem("midway-lang", state.lang);
    applyStaticI18n();
    searchIndex = buildSearchIndex();
    hidePopover();
    updateTopbar();
    renderOverview();
    renderHeroesDirectory();
    renderExplorer();
    if (state.selectedHeroSlug) renderHeroDetail(heroBySlug[state.selectedHeroSlug]);
    if (state.activeTab === "item-detail" && state.itemDetail) renderItemDetail();
  });

  // ==================== MOBILE SIDEBAR ====================
  const sidebarEl = document.getElementById("sidebar");
  const backdropEl = document.getElementById("sidebarBackdrop");
  function openMobileSidebar() {
    sidebarEl.classList.remove("-translate-x-full");
    backdropEl.classList.remove("hidden");
  }
  function closeMobileSidebar() {
    sidebarEl.classList.add("-translate-x-full");
    backdropEl.classList.add("hidden");
  }
  document.getElementById("openSidebarBtn").addEventListener("click", openMobileSidebar);
  document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileSidebar);
  backdropEl.addEventListener("click", closeMobileSidebar);

  // ==================== SIDEBAR HERO LIST ====================
  function renderSidebarHeroes() {
    const sorted = [...heroes].sort((a, b) => {
      if (state.sidebarSort === "wr-desc") return b.winRate - a.winRate || b.winRateDelta - a.winRateDelta;
      if (state.sidebarSort === "delta-desc") return b.winRateDelta - a.winRateDelta || b.winRate - a.winRate;
      return a.name.localeCompare(b.name);
    });

    const listEl = document.getElementById("sidebarHeroList");
    listEl.innerHTML = sorted
      .map((h) => {
        const active = state.activeTab === "heroes" && state.selectedHeroSlug === h.slug;
        const sign = h.winRateDelta > 0 ? "+" : "";
        const dCls = h.winRateDelta > 0 ? "txt-pos" : h.winRateDelta < 0 ? "txt-neg" : "text-[var(--fg-dim)]";
        return `
        <button class="sidebar-hero-row ${active ? "active" : ""}" data-hero="${esc(h.slug)}">
          <span class="flex items-center gap-2 min-w-0">
            <img src="${esc(h.portrait)}" alt="" class="w-7 h-4 rounded-[3px] object-cover shrink-0 border border-[var(--border)]" loading="lazy" />
            <span class="truncate font-medium">${esc(h.name)}</span>
          </span>
          <span class="flex items-center gap-1.5 font-mono text-[11px] shrink-0">
            <span class="${active ? "text-[var(--fg)]" : "text-[var(--fg-muted)]"}">${h.winRate}%</span>
            <span class="${dCls} w-8 text-right">${sign}${h.winRateDelta.toFixed(1)}</span>
          </span>
        </button>`;
      })
      .join("");
  }

  document.getElementById("sidebarHeroList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-hero]");
    if (btn) {
      openHeroDetail(btn.dataset.hero);
      closeMobileSidebar();
    }
  });

  document.getElementById("sidebarSortBtns").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sort]");
    if (!b) return;
    state.sidebarSort = b.dataset.sort;
    document.querySelectorAll("#sidebarSortBtns .sort-pill").forEach((x) => x.classList.toggle("active", x === b));
    renderSidebarHeroes();
  });

  // ==================== NAVIGATION & TOPBAR ====================
  function updateTopbar() {
    const bc = document.getElementById("topbarBreadcrumb");
    const act = document.getElementById("topbarActions");

    const titles = {
      overview: t("navOverview"),
      heroes: t("all31Heroes"),
      blessings: t("navBlessings"),
      explorer: t("navExplorer"),
      strategy: t("navStrategy"),
      guides: t("navGuides"),
      "item-detail": t("details"),
    };

    if (state.activeTab === "item-detail" && state.itemDetail) {
      const rawEnt = getEntity(state.itemDetail.type, state.itemDetail.id);
      const ent =
        state.itemDetail.type === "souvenir"
          ? locSouv(rawEnt)
          : state.itemDetail.type === "augment"
          ? locAug(rawEnt)
          : state.itemDetail.type === "saugment"
          ? locSaug(rawEnt)
          : locItem(rawEnt);
      const kindLbl =
        state.itemDetail.type === "souvenir"
          ? t("souvenirTag").toLowerCase()
          : state.itemDetail.type === "item"
          ? t("antiqueTag").toLowerCase()
          : "augments";
      bc.innerHTML = `
        <button id="bcBackFromItem" class="text-[var(--fg-dim)] hover:text-[var(--fg)] transition-colors cursor-pointer">${esc(t("back"))}</button>
        <span class="text-[var(--fg-dim)] opacity-40">/</span>
        <span class="text-[var(--fg-dim)]">${esc(kindLbl)}</span>
        <span class="text-[var(--fg-dim)] opacity-40">/</span>
        <span class="font-medium text-[var(--fg)] truncate">${esc(ent?.name || "Item")}</span>`;
      act.innerHTML = `<span class="hidden sm:inline font-mono text-[11px] text-[var(--fg-dim)]">Valve game files</span>`;
      document.getElementById("bcBackFromItem").addEventListener("click", goBackFromItemDetail);
    } else if (state.activeTab === "heroes" && state.selectedHeroSlug) {
      const h = heroBySlug[state.selectedHeroSlug];
      bc.innerHTML = `
        <button id="bcHeroes" class="text-[var(--fg-dim)] hover:text-[var(--fg)] transition-colors cursor-pointer">heroes</button>
        <span class="text-[var(--fg-dim)] opacity-40">/</span>
        <span class="font-medium text-[var(--fg)] truncate">${esc(h.name)}</span>
        <span class="hidden sm:inline font-mono text-[11.5px] text-[var(--fg-dim)] ml-1">${h.winRate}% WR</span>`;
      act.innerHTML = `
        <button id="tbPrevHero" class="btn-outline !h-7 !px-2 text-[12px]" title="Previous hero">‹</button>
        <button id="tbNextHero" class="btn-outline !h-7 !px-2 text-[12px]" title="Next hero">›</button>
        <button id="tbOpenSlides" class="btn-outline !h-7 !px-2.5 text-[12px]">1080p Slides</button>`;
      document.getElementById("bcHeroes").addEventListener("click", () => {
        closeHeroDetail();
        updateTopbar();
        renderSidebarHeroes();
      });
      document.getElementById("tbPrevHero").addEventListener("click", () => {
        const idx = heroes.findIndex((x) => x.slug === state.selectedHeroSlug);
        openHeroDetail(heroes[(idx - 1 + heroes.length) % heroes.length].slug);
      });
      document.getElementById("tbNextHero").addEventListener("click", () => {
        const idx = heroes.findIndex((x) => x.slug === state.selectedHeroSlug);
        openHeroDetail(heroes[(idx + 1) % heroes.length].slug);
      });
      document.getElementById("tbOpenSlides").addEventListener("click", () => {
        state.heroSubtab = "slides";
        renderHeroDetail(h);
      });
    } else {
      bc.innerHTML = `
        <span class="text-[var(--fg-dim)]">midway</span>
        <span class="text-[var(--fg-dim)] opacity-40">/</span>
        <span class="font-medium text-[var(--fg)]">${esc(titles[state.activeTab] || "Overview")}</span>`;
      act.innerHTML = `<span class="hidden sm:inline font-mono text-[11.5px] text-[var(--fg-dim)]">859M datapoints · 31 heroes</span>`;
    }
  }

  function setTab(tabName, opts = {}) {
    state.activeTab = tabName;
    document.querySelectorAll("#mainNav .nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName && !(tabName === "heroes" && state.selectedHeroSlug));
    });
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
    if (tabName === "heroes" && !opts.keepDetail) {
      closeHeroDetail();
    } else if (tabName !== "heroes") {
      state.selectedHeroSlug = null;
    }
    updateTopbar();
    renderSidebarHeroes();
    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.getElementById("mainNav").addEventListener("click", (e) => {
    const btn = e.target.closest(".nav-item");
    if (btn) setTab(btn.dataset.tab);
  });
  document.getElementById("brandHome").addEventListener("click", () => setTab("overview"));
  document.getElementById("openAllHeroesBtn").addEventListener("click", () => setTab("heroes"));
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => setTab(btn.dataset.goto));
  });

  // ==================== TAB 1: OVERVIEW ====================
  const defaultRankMap = Object.fromEntries(
    [...heroes]
      .sort((a, b) => b.winRate - a.winRate || b.winRateDelta - a.winRateDelta)
      .map((h, i) => [h.slug, i + 1])
  );

  function sortHeroList(list, col, dir) {
    const mult = dir === "asc" ? 1 : -1;
    const strCmp = (a, b) => a.localeCompare(b, undefined, { sensitivity: "base" });
    return [...list].sort((a, b) => {
      let diff = 0;
      if (col === "rank") diff = defaultRankMap[a.slug] - defaultRankMap[b.slug];
      else if (col === "name") diff = strCmp(a.name, b.name);
      else if (col === "winRate") diff = a.winRate - b.winRate || a.winRateDelta - b.winRateDelta;
      else if (col === "winRateDelta") diff = a.winRateDelta - b.winRateDelta || a.winRate - b.winRate;
      else if (col === "games") diff = parseGames(a.totalGames) - parseGames(b.totalGames);
      else if (col === "runs") diff = (a.postUpdateRuns || 0) - (b.postUpdateRuns || 0);
      else if (col === "boss1") diff = (a.survivalByRound["Boss 1"] ?? -1) - (b.survivalByRound["Boss 1"] ?? -1);
      else if (col === "boss2") diff = (a.survivalByRound["Boss 2"] ?? -1) - (b.survivalByRound["Boss 2"] ?? -1);
      else if (col === "finale") diff = (a.survivalByRound["Finale"] ?? -1) - (b.survivalByRound["Finale"] ?? -1);
      else if (col === "encore") diff = (a.survivalByRound["Encore"] ?? -1) - (b.survivalByRound["Encore"] ?? -1);
      else if (col === "topSouvenir") {
        const sa = a.startingSouvenirs[0]?.name || "";
        const sb = b.startingSouvenirs[0]?.name || "";
        diff = strCmp(sa, sb) || ((a.startingSouvenirs[0]?.overall ?? 0) - (b.startingSouvenirs[0]?.overall ?? 0));
      } else if (col === "topAugment") {
        const aa = a.topAugments[0]?.name || "";
        const ab = b.topAugments[0]?.name || "";
        diff = strCmp(aa, ab) || ((a.topAugments[0]?.overall ?? 0) - (b.topAugments[0]?.overall ?? 0));
      } else if (col === "bestAlly") {
        const ba = a.bestAllies[0]?.hero || "";
        const bb = b.bestAllies[0]?.hero || "";
        diff = strCmp(ba, bb) || ((a.bestAllies[0]?.delta ?? 0) - (b.bestAllies[0]?.delta ?? 0));
      } else if (col === "topPair") {
        const pa = a.topSouvenirPairs[0] ? `${a.topSouvenirPairs[0].souvenir1} + ${a.topSouvenirPairs[0].souvenir2}` : "";
        const pb = b.topSouvenirPairs[0] ? `${b.topSouvenirPairs[0].souvenir1} + ${b.topSouvenirPairs[0].souvenir2}` : "";
        diff = strCmp(pa, pb);
      }
      if (diff !== 0) return diff * mult;
      return b.winRate - a.winRate || a.name.localeCompare(b.name);
    });
  }

  function syncSortHeaders(tableSelector, activeCol, activeDir) {
    document.querySelectorAll(`${tableSelector} th.sortable`).forEach((th) => {
      const col = th.dataset.sortCol;
      const isActive = col === activeCol;
      th.classList.toggle("sort-active", isActive);
      th.setAttribute("aria-sort", isActive ? (activeDir === "asc" ? "ascending" : "descending") : "none");
      let ind = th.querySelector(".sort-ind");
      if (!ind) {
        ind = document.createElement("span");
        ind.className = "sort-ind";
        th.appendChild(ind);
      }
      ind.textContent = isActive ? (activeDir === "asc" ? "↑" : "↓") : "↕";
    });
  }

  function renderOverviewLeaderboard() {
    const sorted = sortHeroList(heroes, state.lbSortCol, state.lbSortDir);
    syncSortHeaders("#overviewLeaderboard", state.lbSortCol, state.lbSortDir);
    const tbody = document.querySelector("#overviewLeaderboard tbody");
    tbody.innerHTML = sorted
      .map((h) => {
        const s1 = h.startingSouvenirs[0];
        const a1 = h.topAugments[0];
        const ally1 = h.bestAllies[0];
        return `
        <tr class="clickable" data-hero="${esc(h.slug)}">
          <td class="font-mono text-[var(--fg-dim)]">${defaultRankMap[h.slug]}</td>
          <td>
            <div class="flex items-center gap-2.5 whitespace-nowrap">
              <img class="w-9 h-5 rounded-[3px] object-cover border border-[var(--border)] shrink-0" src="${esc(h.portrait)}" alt="${esc(h.name)}" loading="lazy" />
              <span class="font-medium text-[var(--fg)]">${esc(h.name)}</span>
            </div>
          </td>
          <td class="num">${pctHtml(h.winRate)}</td>
          <td class="num">${deltaHtml(h.winRateDelta)}</td>
          <td class="num text-[var(--fg-dim)]">${esc(h.totalGames)}</td>
          <td class="num font-mono text-[var(--fg-muted)]">${h.survivalByRound["Encore"] ?? "—"}%</td>
          <td class="whitespace-nowrap">
            ${souvLinkHtml(s1?.name, { imgCls: "w-5 h-5", extra: ` <span class="font-mono text-[var(--fg-dim)]">${s1?.overall ?? "—"}%</span>` })}
          </td>
          <td class="whitespace-nowrap">
            ${augLinkHtml(h.slug, a1, { imgCls: "w-5 h-5", showAbility: true })}
          </td>
          <td class="whitespace-nowrap text-[var(--fg-muted)]">${esc(ally1?.hero || "—")} ${deltaHtml(ally1?.delta)}</td>
        </tr>`;
      })
      .join("");
  }

  document.querySelector("#overviewLeaderboard thead").addEventListener("click", (e) => {
    const th = e.target.closest("th.sortable");
    if (!th) return;
    const col = th.dataset.sortCol;
    if (state.lbSortCol === col) {
      state.lbSortDir = state.lbSortDir === "asc" ? "desc" : "asc";
    } else {
      state.lbSortCol = col;
      state.lbSortDir = th.dataset.defaultDir || "desc";
    }
    renderOverviewLeaderboard();
  });

  document.querySelector("#overviewLeaderboard tbody").addEventListener("click", (e) => {
    if (e.target.closest("[data-entity-type]")) return;
    const tr = e.target.closest("tr[data-hero]");
    if (tr) openHeroDetail(tr.dataset.hero);
  });

  function renderOverview() {
    const st = strategy.meta.stats;
    const kpis = [
      { val: st.gameEndDatapoints, label: "Game-end datapoints" },
      { val: st.parsedPlayerGames, label: "Parsed player games" },
      { val: st.shopStagesTracked, label: "Shop stages tracked" },
      { val: st.postUpdateRuns, label: "Post-patch runs" },
      { val: `${st.heroesAnalyzed}`, label: "Hero cheat sheets" },
      { val: "98.1%", label: "Suboptimal blessings" },
    ];
    document.getElementById("overviewKpis").innerHTML = kpis
      .map(
        (k) => `
      <div class="bg-[var(--bg-panel)] px-3.5 py-3">
        <div class="font-mono text-[17px] font-semibold text-[var(--fg)] tracking-tight">${esc(k.val)}</div>
        <div class="text-[11px] text-[var(--fg-dim)] mt-0.5">${esc(k.label)}</div>
      </div>`
      )
      .join("");

    const takeaways = [
      {
        stat: "+4.3% to +5.0% WR",
        cls: "txt-pos",
        title: "Optimal First 20–32 Points",
        body: "Power 1–3 → Shop 1–4 → Power 4–7 → Resources 1–2 → Fortune 1–4 → Spells 1–4. Universal for every hero on Harlequin+.",
      },
      {
        stat: "0% Legendary Gain",
        cls: "txt-neg",
        title: "Hidden Luck Ignores Legendaries",
        body: "Luck only shifts Commons to Uncommon/Rare (7.3% → 10.0%). Fortune 5–8 costs 12 points and loses -2.9% win rate.",
      },
      {
        stat: "3.3% → 4.1%",
        cls: "txt-amber",
        title: "Fortune 4 Doesn't Double Odds",
        body: "Across 279,532 shop stages, item legendaries rise from 3.3% to 4.1% (not 6.6%). Shop 8 beats Fortune 8 (3.55 vs 3.15/run).",
      },
      {
        stat: "0% Penalty",
        cls: "txt-pos",
        title: "Buy Mixed Eldritch Augments",
        body: "Mixed Eldritch + positive augments show zero win-rate loss. Hold 1–2 clean components (2.9×–4.2× weight) to dodge full curses.",
      },
      {
        stat: "90%+ Loss Rate",
        cls: "txt-neg",
        title: "Enter Encore With 5+ Team Lives",
        body: "3+ team spare lives gives 85%+ Boss 1/2 survival, but entering Puppet King Encore with <5 lives loses over 90% of runs.",
      },
      {
        stat: "+2.9 vs +1.6",
        cls: "text-[var(--fg)]",
        title: "Experience Beats Raw Points",
        body: "On Harlequin+, doubling games played (+2.9 WR pts) beats +10 upgrade points (+1.6). Same team wins ~28 pp less on Insanity.",
      },
    ];
    document.getElementById("takeawaysGrid").innerHTML = takeaways
      .map(
        (t) => `
      <div class="panel p-4 flex flex-col gap-1.5">
        <div class="font-mono text-[13px] font-semibold ${t.cls}">${esc(t.stat)}</div>
        <div class="text-[13px] font-medium text-[var(--fg)]">${esc(t.title)}</div>
        <p class="text-[12.5px] text-[var(--fg-muted)] leading-relaxed">${esc(t.body)}</p>
      </div>`
      )
      .join("");

    renderOverviewLeaderboard();
  }

  // ==================== TAB 2: HEROES DIRECTORY & DETAIL ====================
  function getFilteredSortedHeroes() {
    const q = state.heroFilter.trim().toLowerCase();
    let list = heroes.filter((h) => {
      if (!q) return true;
      if (h.name.toLowerCase().includes(q)) return true;
      if (h.startingSouvenirs.some((s) => s.name.toLowerCase().includes(q) || (s.augmentToChase || "").toLowerCase().includes(q))) return true;
      if (h.topAugments.some((a) => a.name.toLowerCase().includes(q) || a.ability.toLowerCase().includes(q))) return true;
      return false;
    });

    if (state.heroViewMode === "table" && state.heroTableSortCol) {
      return sortHeroList(list, state.heroTableSortCol, state.heroTableSortDir);
    }

    const sort = state.heroSort;
    list.sort((a, b) => {
      if (sort === "wr-desc") return b.winRate - a.winRate || b.winRateDelta - a.winRateDelta;
      if (sort === "wr-asc") return a.winRate - b.winRate || a.winRateDelta - b.winRateDelta;
      if (sort === "delta-desc") return b.winRateDelta - a.winRateDelta || b.winRate - a.winRate;
      if (sort === "games-desc") return parseGames(b.totalGames) - parseGames(a.totalGames);
      if (sort === "encore-desc") return (b.survivalByRound["Encore"] || 0) - (a.survivalByRound["Encore"] || 0);
      return a.name.localeCompare(b.name);
    });
    return list;
  }

  function renderHeroesDirectory() {
    const list = getFilteredSortedHeroes();
    const grid = document.getElementById("heroCardsGrid");
    const tableWrap = document.getElementById("heroTableContainer");

    if (state.heroViewMode === "cards") {
      grid.classList.remove("hidden");
      tableWrap.classList.add("hidden");
      if (!list.length) {
        grid.innerHTML = `<div class="panel p-5 text-[var(--fg-dim)]">No heroes match "${esc(state.heroFilter)}".</div>`;
        return;
      }
      grid.innerHTML = list
        .map((h) => {
          const s1 = h.startingSouvenirs[0];
          const a1 = h.topAugments[0];
          const encore = h.survivalByRound["Encore"] ?? 0;
          return `
          <div class="panel p-3.5 cursor-pointer hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] transition-colors flex flex-col gap-2.5" data-hero="${esc(h.slug)}">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <img class="w-11 h-6 rounded-[4px] object-cover border border-[var(--border)] shrink-0" src="${esc(h.portrait)}" alt="${esc(h.name)}" loading="lazy" />
                <div class="min-w-0">
                  <div class="text-[13.5px] font-medium text-[var(--fg)] truncate">${esc(h.name)}</div>
                  <div class="text-[11px] font-mono text-[var(--fg-dim)]">${esc(h.totalGames)} · ${h.postUpdateRuns.toLocaleString()} runs</div>
                </div>
              </div>
              <div class="text-right shrink-0">
                <div class="font-mono text-[16px] leading-none ${wrCls(h.winRate)}">${h.winRate}%</div>
                <div class="text-[11px] mt-0.5">${deltaHtml(h.winRateDelta)}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 text-[11px] font-mono text-[var(--fg-dim)]">
              <span>Encore</span>
              <div class="flex-1 h-1 rounded-full bg-[var(--border)] overflow-hidden">
                <div class="h-full rounded-full bg-[var(--fg-muted)]" style="width:${Math.min(100, encore * 2)}%"></div>
              </div>
              <span>${encore}%</span>
            </div>
            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)] text-[11.5px]">
              <div class="min-w-0">
                <div class="text-[10px] text-[var(--fg-dim)] uppercase tracking-wider mb-0.5">#1 Souvenir</div>
                <div class="flex items-center gap-1.5 min-w-0">${souvImg(s1?.name, "w-4 h-4")}<span class="truncate text-[var(--fg-muted)]">${esc(s1?.name || "—")}</span></div>
              </div>
              <div class="min-w-0">
                <div class="text-[10px] text-[var(--fg-dim)] uppercase tracking-wider mb-0.5">#1 Augment</div>
                <div class="flex items-center gap-1.5 min-w-0">${augImg(h.slug, a1?.ability, "w-4 h-4")}<span class="truncate text-[var(--fg-muted)]">${esc(a1?.name || "—")}</span></div>
              </div>
            </div>
          </div>`;
        })
        .join("");
    } else {
      grid.classList.add("hidden");
      tableWrap.classList.remove("hidden");
      const activeCol = state.heroTableSortCol || (state.heroSort === "wr-desc" || state.heroSort === "wr-asc" ? "winRate" : state.heroSort === "delta-desc" ? "winRateDelta" : state.heroSort === "games-desc" ? "games" : state.heroSort === "encore-desc" ? "encore" : "name");
      const activeDir = state.heroTableSortCol ? state.heroTableSortDir : (state.heroSort === "wr-asc" || state.heroSort === "name-asc" ? "asc" : "desc");
      syncSortHeaders("#heroFullTable", activeCol, activeDir);
      const tbody = document.querySelector("#heroFullTable tbody");
      tbody.innerHTML = list
        .map((h) => {
          const s1 = h.startingSouvenirs[0];
          const p1 = h.topSouvenirPairs[0];
          return `
          <tr class="clickable" data-hero="${esc(h.slug)}">
            <td>
              <div class="flex items-center gap-2 whitespace-nowrap">
                <img class="w-9 h-5 rounded-[3px] object-cover border border-[var(--border)] shrink-0" src="${esc(h.portrait)}" alt="${esc(h.name)}" loading="lazy" />
                <span class="font-medium text-[var(--fg)]">${esc(h.name)}</span>
              </div>
            </td>
            <td class="num">${pctHtml(h.winRate)}</td>
            <td class="num">${deltaHtml(h.winRateDelta)}</td>
            <td class="num text-[var(--fg-dim)]">${esc(h.totalGames)}</td>
            <td class="num text-[var(--fg-dim)]">${h.postUpdateRuns.toLocaleString()}</td>
            <td class="num font-mono text-[var(--fg-muted)]">${h.survivalByRound["Boss 1"] ?? "—"}%</td>
            <td class="num font-mono text-[var(--fg-muted)]">${h.survivalByRound["Boss 2"] ?? "—"}%</td>
            <td class="num font-mono text-[var(--fg-muted)]">${h.survivalByRound["Finale"] ?? "—"}%</td>
            <td class="num font-mono text-[var(--fg)]">${h.survivalByRound["Encore"] ?? "—"}%</td>
            <td class="whitespace-nowrap">${souvLinkHtml(s1?.name, { imgCls: "w-4.5 h-4.5" })}</td>
            <td class="whitespace-nowrap text-[var(--fg-muted)]">${p1 ? `<div class="inline-flex items-center gap-1.5">${souvLinkHtml(p1.souvenir1, { imgCls: "w-4.5 h-4.5" })}<span class="text-[var(--fg-dim)]">+</span>${souvLinkHtml(p1.souvenir2, { imgCls: "w-4.5 h-4.5" })}</div>` : "—"}</td>
          </tr>`;
        })
        .join("");
    }
  }

  document.getElementById("heroCardsGrid").addEventListener("click", (e) => {
    const card = e.target.closest("[data-hero]");
    if (card) openHeroDetail(card.dataset.hero);
  });
  document.querySelector("#heroFullTable thead").addEventListener("click", (e) => {
    const th = e.target.closest("th.sortable");
    if (!th) return;
    const col = th.dataset.sortCol;
    if (state.heroTableSortCol === col) {
      state.heroTableSortDir = state.heroTableSortDir === "asc" ? "desc" : "asc";
    } else {
      state.heroTableSortCol = col;
      state.heroTableSortDir = th.dataset.defaultDir || "desc";
    }
    renderHeroesDirectory();
  });
  document.querySelector("#heroFullTable tbody").addEventListener("click", (e) => {
    if (e.target.closest("[data-entity-type]")) return;
    const tr = e.target.closest("tr[data-hero]");
    if (tr) openHeroDetail(tr.dataset.hero);
  });
  document.getElementById("heroFilterInput").addEventListener("input", (e) => {
    state.heroFilter = e.target.value;
    renderHeroesDirectory();
  });
  document.getElementById("heroSortSelect").addEventListener("change", (e) => {
    state.heroSort = e.target.value;
    state.heroTableSortCol = null;
    renderHeroesDirectory();
  });
  document.getElementById("heroViewToggle").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-item");
    if (!btn) return;
    state.heroViewMode = btn.dataset.mode;
    document.querySelectorAll("#heroViewToggle .seg-item").forEach((b) => b.classList.toggle("active", b === btn));
    renderHeroesDirectory();
  });

  function closeHeroDetail() {
    state.selectedHeroSlug = null;
    document.getElementById("heroDetailView").classList.add("hidden");
    document.getElementById("heroesDirectoryView").classList.remove("hidden");
  }

  function openHeroDetail(slug, subtab) {
    const hero = heroBySlug[slug];
    if (!hero) return;
    state.selectedHeroSlug = slug;
    if (subtab) state.heroSubtab = subtab;
    if (state.heroSubtab === "changes" && !heroAbilityChanges[slug]?.abilities?.length) {
      state.heroSubtab = "overview";
    }
    setTab("heroes", { keepDetail: true });
    document.getElementById("heroesDirectoryView").classList.add("hidden");
    document.getElementById("heroDetailView").classList.remove("hidden");
    renderHeroDetail(hero);
  }

  function themeColors() {
    const dark = htmlEl.classList.contains("dark");
    return {
      grid: dark ? "rgba(255,255,255,0.08)" : "#e4e4e7",
      axis: dark ? "rgba(255,255,255,0.16)" : "#d4d4d8",
      fg: dark ? "#ededed" : "#111113",
      muted: dark ? "#71717a" : "#71717a",
      line: dark ? "#e4e4e7" : "#18181b",
      bar: dark ? "#3f3f46" : "#a1a1aa",
      barHi: dark ? "#e4e4e7" : "#18181b",
      pos: dark ? "#4ade80" : "#16a34a",
      neg: dark ? "#f87171" : "#dc2626",
      amber: dark ? "#fbbf24" : "#d97706",
      bgDot: dark ? "#0a0a0a" : "#ffffff",
    };
  }

  function renderSurvivalSvg(hero) {
    const c = themeColors();
    const rounds = hero.roundStats.rounds;
    const vals = rounds.map((r) => hero.survivalByRound[r]);
    const W = 900, H = 205, padL = 40, padR = 24, padT = 24, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const pts = vals.map((v, i) => ({
      x: padL + (i / (rounds.length - 1)) * plotW,
      y: v === null || v === undefined ? null : padT + (1 - v / 100) * plotH,
      v,
      r: rounds[i],
    }));
    const valid = pts.filter((p) => p.y !== null);
    const poly = valid.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto block" xmlns="http://www.w3.org/2000/svg">
        ${[0, 25, 50, 75, 100]
          .map((g) => {
            const y = padT + (1 - g / 100) * plotH;
            return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${c.grid}" />
                    <text x="${padL - 8}" y="${y + 3.5}" text-anchor="end" fill="${c.muted}" font-size="10.5" font-family="JetBrains Mono, monospace">${g}%</text>`;
          })
          .join("")}
        <polyline points="${poly}" fill="none" stroke="${c.line}" stroke-width="2" />
        ${valid
          .map(
            (p) => `
          <circle cx="${p.x}" cy="${p.y}" r="3.5" fill="${c.bgDot}" stroke="${c.line}" stroke-width="2" />
          <text x="${p.x}" y="${p.y - 9}" text-anchor="middle" fill="${c.fg}" font-size="10.5" font-family="JetBrains Mono, monospace">${p.v}%</text>`
          )
          .join("")}
        ${pts
          .map((p) => {
            const isBoss = p.r.includes("Boss") || p.r === "Finale" || p.r === "Encore" || p.r === "Aghanim";
            return `<text x="${p.x}" y="${H - 8}" text-anchor="middle" fill="${isBoss ? c.fg : c.muted}" font-size="10.5" font-weight="${isBoss ? "600" : "400"}">${esc(p.r)}</text>`;
          })
          .join("")}
      </svg>`;
  }

  function renderHeroDetail(hero) {
    const mount = document.getElementById("heroDetailMount");
    const sb = hero.skillBuilds || {};
    const primarySb = sb.primary ? `${sb.primary.winRate}% (${sb.primary.runs})` : "—";
    const secondarySb = sb.secondary ? `${sb.secondary.winRate}% (${sb.secondary.runs})` : "—";

    mount.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 pb-5 mb-2">
        <div class="flex items-center gap-3.5">
          <img class="w-20 h-11 rounded-md object-cover border border-[var(--border-strong)] shrink-0" src="${esc(hero.portrait)}" alt="${esc(hero.name)}" />
          <div>
            <h1 class="text-[20px] font-semibold tracking-tight text-[var(--fg)] leading-tight">${esc(hero.name)}</h1>
            <div class="text-[12px] font-mono text-[var(--fg-dim)] mt-0.5">
              ${esc(hero.totalGames)} games · ${hero.postUpdateRuns.toLocaleString()} post-update runs
            </div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-5 font-mono">
          <div>
            <div class="text-[10.5px] text-[var(--fg-dim)]">Win Rate</div>
            <div class="text-[18px] ${wrCls(hero.winRate)}">${hero.winRate}%</div>
          </div>
          <div>
            <div class="text-[10.5px] text-[var(--fg-dim)]">Δ Dec 10</div>
            <div class="text-[18px]">${deltaHtml(hero.winRateDelta)}</div>
          </div>
          <div>
            <div class="text-[10.5px] text-[var(--fg-dim)]">Encore</div>
            <div class="text-[18px] text-[var(--fg)]">${hero.survivalByRound["Encore"] ?? "—"}%</div>
          </div>
          <div>
            <div class="text-[10.5px] text-[var(--fg-dim)]">Top Skill Build</div>
            <div class="text-[14px] text-[var(--fg)] mt-0.5">${esc(primarySb)}</div>
          </div>
        </div>
      </div>

      ${(() => {
        const ch = heroAbilityChanges[hero.slug];
        const chCnt = ch ? (ch.abilities?.length || 0) : 0;
        const pool = heroPools[hero.slug] || {};
        const itemCnt = (pool.antiques?.length || 0) + (pool.shopItems?.length || 0);
        return `
      <div class="underline-tabs" id="heroSubtabs">
        <button class="underline-tab ${state.heroSubtab === "overview" ? "active" : ""}" data-sub="overview">${esc(t("subOverview"))}</button>
        ${chCnt ? `<button class="underline-tab ${state.heroSubtab === "changes" ? "active" : ""}" data-sub="changes">${esc(t("subChanges"))} <span class="font-mono text-[11px] txt-amber ml-0.5">(${chCnt})</span></button>` : ""}
        <button class="underline-tab ${state.heroSubtab === "items" ? "active" : ""}" data-sub="items">${esc(t("subItems"))} <span class="font-mono text-[11px] text-[var(--fg-dim)] ml-0.5">(${itemCnt})</span></button>
        <button class="underline-tab ${state.heroSubtab === "catalog" ? "active" : ""}" data-sub="catalog">${esc(t("subCatalog"))}</button>
        <button class="underline-tab ${state.heroSubtab === "souvenirs" ? "active" : ""}" data-sub="souvenirs">${esc(t("subTopBuilds"))}</button>
        <button class="underline-tab ${state.heroSubtab === "rounds" ? "active" : ""}" data-sub="rounds">${esc(t("subRounds"))}</button>
        <button class="underline-tab ${state.heroSubtab === "npcs" ? "active" : ""}" data-sub="npcs">${esc(t("subNpcs"))}</button>
        <button class="underline-tab ${state.heroSubtab === "slides" ? "active" : ""}" data-sub="slides">${esc(t("subSlides"))}</button>
      </div>`;
      })()}
      <div id="heroSubtabBody"></div>
    `;

    document.getElementById("heroSubtabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".underline-tab");
      if (!btn) return;
      state.heroSubtab = btn.dataset.sub;
      renderHeroDetail(hero);
    });

    const body = document.getElementById("heroSubtabBody");

    if (state.heroSubtab === "overview") {
      const s1 = hero.startingSouvenirs[0];
      const p1 = hero.topSouvenirPairs[0];
      const a1 = hero.topAugments[0];

      const allyRow = (a, isBest) => {
        const ref = heroByName[a.hero];
        return `
          <button class="flex items-center justify-between w-full px-2.5 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-elev)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] transition-colors cursor-pointer text-left" ${ref ? `data-jump-hero="${esc(ref.slug)}"` : ""}>
            <span class="flex items-center gap-2 min-w-0">
              ${ref ? `<img src="${esc(ref.portrait)}" alt="${esc(a.hero)}" class="w-8 h-4.5 rounded-[3px] object-cover border border-[var(--border)] shrink-0" />` : ""}
              <span class="text-[12.5px] font-medium text-[var(--fg)] truncate">${esc(a.hero)}</span>
            </span>
            <span class="font-mono text-[12px] font-medium ${isBest ? "txt-pos" : "txt-neg"}">${a.delta > 0 ? "+" : ""}${a.delta.toFixed(1)}</span>
          </button>`;
      };

      body.innerHTML = `
        <div class="panel p-4 mb-5">
          <div class="flex items-baseline justify-between mb-2">
            <h2 class="text-[13px] font-semibold">Survival Rate by Round</h2>
            <span class="text-[11px] font-mono text-[var(--fg-dim)]">All runs · Harlequin+ grouped</span>
          </div>
          ${renderSurvivalSvg(hero)}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7">
            <h3 class="text-[13px] font-semibold mb-2">Build Summary</h3>
            <table class="min-table">
              <tbody>
                <tr><td class="text-[var(--fg-dim)] w-40">Top Starting Souvenir</td><td>${souvLinkHtml(s1?.name, { imgCls: "w-5 h-5" })}</td><td class="num">${pctHtml(s1?.overall)} <span class="text-[var(--fg-dim)] font-mono">H+ ${s1?.harlequin ?? "—"}%</span></td></tr>
                <tr><td class="text-[var(--fg-dim)]">Augment to Chase</td><td colspan="2">${abilityAugLinkHtml(hero.slug, s1?.augmentToChase, { imgCls: "w-5 h-5" })}</td></tr>
                <tr><td class="text-[var(--fg-dim)]">Best Souvenir Pair</td><td>${p1 ? `<div class="inline-flex flex-wrap items-center gap-1.5">${souvLinkHtml(p1.souvenir1, { imgCls: "w-5 h-5" })}<span class="text-[var(--fg-dim)]">+</span>${souvLinkHtml(p1.souvenir2, { imgCls: "w-5 h-5" })}</div>` : "—"}</td><td class="num">${pctHtml(p1?.overall)} <span class="text-[var(--fg-dim)] font-mono">${esc(p1?.peakDmg || "")}</span></td></tr>
                <tr><td class="text-[var(--fg-dim)]">Top Augment</td><td>${augLinkHtml(hero.slug, a1, { imgCls: "w-5 h-5", showAbility: true })}</td><td class="num">${pctHtml(a1?.overall)}</td></tr>
                <tr><td class="text-[var(--fg-dim)]">Skill Builds</td><td colspan="2" class="font-mono text-[var(--fg-muted)]">Primary ${esc(primarySb)} · Secondary ${esc(secondarySb)}</td></tr>
              </tbody>
            </table>
            <div class="mt-4 flex flex-wrap gap-2">
              <button class="btn-solid" id="openHeroItemsQuick">${esc(t("subItems"))}</button>
              <button class="btn-outline" id="openHeroCatalogQuick">${esc(t("subCatalog"))}</button>
              ${heroAbilityChanges[hero.slug]?.abilities?.length ? `<button class="btn-outline !border-amber-400/40" id="openHeroChangesQuick">${esc(t("subChanges"))} (${heroAbilityChanges[hero.slug].abilities.length})</button>` : ""}
              <button class="btn-outline" id="openSlide2Quick">${esc(t("subSlides"))} →</button>
            </div>
          </div>

          <div class="lg:col-span-5">
            <h3 class="text-[13px] font-semibold mb-2">Ally Synergies</h3>
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1.5">
                <div class="text-[11px] font-mono text-[var(--fg-dim)] uppercase tracking-wider">Best Allies</div>
                ${hero.bestAllies.map((a) => allyRow(a, true)).join("")}
              </div>
              <div class="space-y-1.5">
                <div class="text-[11px] font-mono text-[var(--fg-dim)] uppercase tracking-wider">Worst Allies</div>
                ${hero.worstAllies.map((a) => allyRow(a, false)).join("")}
              </div>
            </div>
          </div>
        </div>
        ${
          guides.heroGuides && guides.heroGuides[hero.slug]
            ? (() => {
                const hg = guides.heroGuides[hero.slug];
                return `
                <div class="panel p-4 mt-5">
                  <div class="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 mb-3 border-b border-[var(--border)]">
                    <div>
                      <span class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">Community Guide &amp; Top Build</span>
                      <h3 class="text-[14px] font-semibold text-[var(--fg)] mt-0.5">${esc(hg.buildName)}</h3>
                    </div>
                    <span class="tag-muted">${esc(hg.role)}</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 mb-3">
                    <span class="text-[11px] font-mono text-[var(--fg-dim)] mr-1">Core Items:</span>
                    ${hg.coreItems.map((it) => `<span class="tag-muted !text-[var(--fg)]">${esc(it)}</span>`).join("")}
                  </div>
                  <ul class="space-y-1.5 text-[12.5px] text-[var(--fg-muted)] list-disc pl-4">
                    ${hg.tips.map((t) => `<li>${esc(t)}</li>`).join("")}
                  </ul>
                </div>`;
              })()
            : ""
        }`;

      body.querySelectorAll("[data-jump-hero]").forEach((el) => {
        el.addEventListener("click", () => openHeroDetail(el.dataset.jumpHero));
      });
      document.getElementById("openHeroItemsQuick")?.addEventListener("click", () => {
        state.heroSubtab = "items";
        renderHeroDetail(hero);
      });
      document.getElementById("openHeroChangesQuick")?.addEventListener("click", () => {
        state.heroSubtab = "changes";
        renderHeroDetail(hero);
      });
      document.getElementById("openHeroCatalogQuick")?.addEventListener("click", () => {
        state.heroSubtab = "catalog";
        renderHeroDetail(hero);
      });
      document.getElementById("openSlide2Quick")?.addEventListener("click", () => {
        state.heroSubtab = "slides";
        state.heroSlideIdx = 1;
        renderHeroDetail(hero);
      });
    } else if (state.heroSubtab === "changes") {
      const ch = heroAbilityChanges[hero.slug];
      const abs = ch?.abilities || [];
      const talents =
        state.lang === "uk" && uk.heroAbilityChanges && uk.heroAbilityChanges[`__talents__${hero.slug}`]
          ? uk.heroAbilityChanges[`__talents__${hero.slug}`]
          : ch?.talents || [];

      if (!abs.length && !talents.length) {
        body.innerHTML = `<div class="panel p-5 text-[var(--fg-dim)]">${esc(t("noChanges"))}</div>`;
      } else {
        body.innerHTML = `
          <div class="text-[12px] text-[var(--fg-dim)] mb-4">
            ${esc(hero.name)} · Midway of Madness (${abs.length} ${state.lang === "uk" ? "змінених/нових здібностей" : "event-modified abilities"})
          </div>
          <div class="space-y-4">
            ${abs
              .map((rawAb) => {
                const ab = locAb(rawAb);
                return `
                <div class="panel p-4">
                  <div class="flex flex-wrap items-start justify-between gap-3 pb-3 mb-3 border-b border-[var(--border)]">
                    <div class="flex items-center gap-3 min-w-0">
                      ${ab.icon ? `<img src="${esc(ab.icon)}" alt="${esc(ab.name)}" class="w-11 h-11 rounded-md object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />` : ""}
                      <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                          <h3 class="text-[15px] font-semibold text-[var(--fg)]">${esc(ab.name)}</h3>
                          ${ab.isNew ? `<span class="tag-amber">${esc(t("newInEvent"))}</span>` : `<span class="tag-muted">${esc(t("modifiedInEvent"))}</span>`}
                        </div>
                        <div class="text-[11px] font-mono text-[var(--fg-dim)] mt-0.5 flex flex-wrap items-center gap-3">
                          ${ab.cooldown ? `<span>CD: <strong class="text-[var(--fg-muted)]">${esc(ab.cooldown)}s</strong></span>` : ""}
                          ${ab.manaCost ? `<span>MP: <strong class="text-[var(--fg-muted)]">${esc(ab.manaCost)}</strong></span>` : ""}
                          <span class="opacity-60">${esc(ab.id)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div class="${ab.stats && ab.stats.length ? "lg:col-span-7" : "lg:col-span-12"} space-y-2.5">
                      <p class="text-[13px] text-[var(--fg-muted)] leading-relaxed whitespace-pre-line">${formatDcText(ab.description || "—")}</p>
                      ${
                        ab.notes && ab.notes.length
                          ? `<div class="pt-2 border-t border-[var(--border)] space-y-1">
                              ${ab.notes.map((n) => `<div class="text-[12px] text-[var(--fg-dim)]">• ${formatDcText(n)}</div>`).join("")}
                            </div>`
                          : ""
                      }
                    </div>
                    ${
                      ab.stats && ab.stats.length
                        ? `<div class="lg:col-span-5">
                            <table class="min-table">
                              <tbody>
                                ${ab.stats
                                  .map(
                                    (st) => `
                                  <tr>
                                    <td class="${st.isChanged ? "txt-amber font-medium" : "text-[var(--fg-dim)]"}">${esc(st.label)}</td>
                                    <td class="num font-mono ${st.isChanged ? "txt-amber font-semibold" : "text-[var(--fg)]"}">${esc(st.value)}</td>
                                  </tr>`
                                  )
                                  .join("")}
                              </tbody>
                            </table>
                          </div>`
                        : ""
                    }
                  </div>
                </div>`;
              })
              .join("")}
          </div>
          ${
            talents.length
              ? `<div class="panel p-4 mt-5">
                  <div class="text-[12px] font-semibold text-[var(--fg)] mb-2">${esc(t("eventTalents"))}</div>
                  <div class="flex flex-wrap gap-2">
                    ${talents.map((tl) => `<span class="tag-amber">${esc(tl.text)}</span>`).join("")}
                  </div>
                </div>`
              : ""
          }`;
      }
    } else if (state.heroSubtab === "items") {
      const pool = heroPools[hero.slug] || { antiques: [], shopItems: [] };
      const heroAnts = (pool.antiques || []).map((id) => itemsMap[id]).filter(Boolean);
      const heroShop = (pool.shopItems || []).map((id) => itemsMap[id]).filter(Boolean);

      body.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div class="text-[12px] text-[var(--fg-dim)]">${esc(hero.name)} · ${heroAnts.length} ${esc(t("antiqueTag").toLowerCase())} · ${heroShop.length} ${esc(t("shopItemTag").toLowerCase())}</div>
          <input type="search" id="heroItemsSearch" value="${esc(state.heroItemsFilter)}" placeholder="${state.lang === "uk" ? "Фільтр антикваріату, предметів, рецептів..." : `Filter ${hero.name} antiques, items & recipes...`}" class="h-8 w-64 px-2.5 text-[12.5px] bg-[var(--bg-elev)] border border-[var(--border)] rounded-md text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none focus:border-[var(--border-strong)]" />
        </div>
        <div id="heroItemsSections"></div>`;

      const renderHeroItemsSections = () => {
        const q = state.heroItemsFilter.trim().toLowerCase();
        const matchItem = (raw) => {
          if (!q) return true;
          const it = locItem(raw);
          const compNames = (raw.recipes || [])
            .flat()
            .map((cid) => `${itemsMap[cid]?.name || ""} ${locItem(itemsMap[cid])?.name || ""}`)
            .join(" ");
          return (
            raw.name.toLowerCase().includes(q) ||
            it.name.toLowerCase().includes(q) ||
            (it.description || "").toLowerCase().includes(q) ||
            compNames.toLowerCase().includes(q)
          );
        };
        const fAnts = heroAnts.filter(matchItem);
        const fShop = heroShop.filter(matchItem);

        const sec = document.getElementById("heroItemsSections");
        if (!sec) return;
        sec.innerHTML = `
          <!-- 1. HERO ANTIQUES POOL WITH RECIPES -->
          <div class="mb-7">
            <div class="flex items-baseline justify-between mb-2.5">
              <h3 class="text-[13.5px] font-semibold">${esc(t("heroAntiquesTitle"))} <span class="font-mono text-[var(--fg-dim)] font-normal">(${fAnts.length})</span></h3>
              <span class="text-[11px] font-mono text-[var(--fg-dim)]">m_Antiques · ${esc(t("craftingRecipe"))}</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${
                fAnts.length
                  ? fAnts
                      .map((raw) => {
                        const it = locItem(raw);
                        const desc = (it.description || "").replace(/\n+/g, " ").trim();
                        return `
                        <div class="panel p-3.5 hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between gap-2.5">
                          <div>
                            <div class="flex items-start justify-between gap-2 mb-2 cursor-pointer" data-entity-type="item" data-entity-id="${esc(raw.id)}">
                              <div class="flex items-center gap-2.5 min-w-0">
                                ${raw.icon ? `<img src="${esc(raw.icon)}" alt="" class="w-10 h-7 rounded-[4px] object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />` : ""}
                                <div class="min-w-0">
                                  <div class="text-[13.5px] font-semibold text-[var(--fg)] truncate hover:underline">${esc(it.name)}</div>
                                  <div class="text-[10.5px] font-mono text-[var(--fg-dim)]">${raw.antiqueHeroes.length} ${esc(t("heroesUnit"))}</div>
                                </div>
                              </div>
                              ${raw.cost ? `<span class="font-mono text-[12px] gold-txt shrink-0">${raw.cost.toLocaleString()}g</span>` : ""}
                            </div>
                            ${desc ? `<p class="text-[12px] text-[var(--fg-muted)] leading-relaxed line-clamp-2 mb-2.5">${esc(desc)}</p>` : ""}
                            ${
                              raw.recipes && raw.recipes.length
                                ? `<div class="pt-2 border-t border-[var(--border)] space-y-1">
                                    <div class="text-[10px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">${esc(t("craftingRecipe"))}</div>
                                    ${recipeStripHtml(raw, { maxPaths: 2, compact: true })}
                                  </div>`
                                : ""
                            }
                          </div>
                          <div class="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[11px] font-mono text-[var(--fg-dim)] cursor-pointer" data-entity-type="item" data-entity-id="${esc(raw.id)}">
                            <span>${raw.modeOverrides?.length ? `<span class="txt-amber">${esc(it.modeOverrides[0])}</span>` : esc(t("antiqueTag"))}</span>
                            <span class="text-[var(--fg-muted)]">${esc(t("details"))}</span>
                          </div>
                        </div>`;
                      })
                      .join("")
                  : `<div class="text-[12px] text-[var(--fg-dim)]">No matching antiques.</div>`
              }
            </div>
          </div>

          <!-- 2. HERO SHOP ITEMS POOL -->
          <div>
            <div class="flex items-baseline justify-between mb-2.5">
              <h3 class="text-[13.5px] font-semibold">${esc(t("heroShopTitle"))} <span class="font-mono text-[var(--fg-dim)] font-normal">(${fShop.length})</span></h3>
              <span class="text-[11px] font-mono text-[var(--fg-dim)]">m_Items</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              ${
                fShop.length
                  ? fShop
                      .map((raw) => {
                        const it = locItem(raw);
                        return `
                        <div class="panel p-3 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer flex flex-col justify-between gap-2" data-entity-type="item" data-entity-id="${esc(raw.id)}">
                          <div class="flex items-center justify-between gap-2">
                            <div class="flex items-center gap-2.5 min-w-0">
                              ${raw.icon ? `<img src="${esc(raw.icon)}" alt="" class="w-9 h-[26px] rounded-[4px] object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />` : ""}
                              <div class="min-w-0">
                                <div class="text-[12.5px] font-semibold text-[var(--fg)] truncate">${esc(it.name)}</div>
                                <div class="text-[10.5px] font-mono text-[var(--fg-dim)]">${raw.shopHeroes.length} ${esc(t("heroesUnit"))}</div>
                              </div>
                            </div>
                            ${raw.cost ? `<span class="font-mono text-[11.5px] gold-txt shrink-0">${raw.cost.toLocaleString()}g</span>` : ""}
                          </div>
                          ${
                            it.modeOverrides && it.modeOverrides.length
                              ? `<div class="flex flex-wrap gap-1">${it.modeOverrides.map((ov) => `<span class="tag-amber !text-[10px]">${esc(ov)}</span>`).join("")}</div>`
                              : ""
                          }
                        </div>`;
                      })
                      .join("")
                  : `<div class="text-[12px] text-[var(--fg-dim)]">No matching shop items.</div>`
              }
            </div>
          </div>`;
      };

      renderHeroItemsSections();
      document.getElementById("heroItemsSearch").addEventListener("input", (e) => {
        state.heroItemsFilter = e.target.value;
        renderHeroItemsSections();
      });
    } else if (state.heroSubtab === "catalog") {
      const pool = heroPools[hero.slug] || { coreSouvenirs: [], flexSouvenirs: [] };
      const s3BySouv = Object.fromEntries(hero.startingSouvenirs.map((s) => [s.name.toLowerCase(), s]));

      const allCore = pool.coreSouvenirs.map((id) => souvenirsMap[id]).filter(Boolean);
      const exclusiveSouvs = allCore.filter((s) => s.exclusiveHero === hero.slug);
      const sharedCoreSouvs = allCore.filter((s) => s.exclusiveHero !== hero.slug);
      const flexSouvs = pool.flexSouvenirs.map((id) => souvenirsMap[id]).filter(Boolean);

      const souvCardHtml = (rawS, isExcl) => {
        const s = locSouv(rawS);
        const st = s3BySouv[rawS.name.toLowerCase()];
        const cleanDesc = (s.description || "No description available.").replace(/\n+/g, " ").trim();
        return `
        <div class="panel p-3.5 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer flex flex-col justify-between gap-2" data-entity-type="souvenir" data-entity-id="${esc(rawS.id)}">
          <div>
            <div class="flex items-start justify-between gap-2 mb-1.5">
              <div class="flex items-center gap-2.5 min-w-0">
                ${rawS.icon ? `<img src="${esc(rawS.icon)}" alt="" class="w-8 h-8 rounded-full object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />` : ""}
                <div class="min-w-0">
                  <div class="text-[13px] font-semibold text-[var(--fg)] truncate">${esc(s.name)}</div>
                  <div class="text-[10.5px] font-mono text-[var(--fg-dim)]">${isExcl ? "Hero Exclusive" : `${rawS.coreHeroes.length} core · ${rawS.flexHeroes.length} flex`} · ${esc(rawS.behavior)}</div>
                </div>
              </div>
              ${st ? `<span class="font-mono text-[12px] shrink-0 ${wrCls(st.overall)}">${st.overall}%</span>` : ""}
            </div>
            <p class="text-[12px] text-[var(--fg-muted)] leading-relaxed line-clamp-3">${esc(cleanDesc)}</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[11px] font-mono text-[var(--fg-dim)]">
            <span>${rawS.souvenirAugments.length} ${esc(t("souvAugUnit"))}</span>
            <span class="text-[var(--fg-muted)]">${esc(t("details"))}</span>
          </div>
        </div>`;
      };

      body.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div class="text-[12px] text-[var(--fg-dim)]">Official Valve game files · ${esc(t("clickDetails"))}</div>
          <input type="search" id="heroCatalogSearch" value="${esc(state.heroCatalogFilter)}" placeholder="${state.lang === "uk" ? "Фільтр сувенірів і аугментів..." : `Filter ${hero.name} souvenirs & augments...`}" class="h-8 w-64 px-2.5 text-[12.5px] bg-[var(--bg-elev)] border border-[var(--border)] rounded-md text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none focus:border-[var(--border-strong)]" />
        </div>
        <div id="heroCatalogSections"></div>`;

      const renderCatalogSections = () => {
        const q = state.heroCatalogFilter.trim().toLowerCase();
        const filterSouv = (rawS) => {
          if (!q) return true;
          const ls = locSouv(rawS);
          return rawS.name.toLowerCase().includes(q) || ls.name.toLowerCase().includes(q) || (ls.description || "").toLowerCase().includes(q);
        };
        const fExcl = exclusiveSouvs.filter(filterSouv);
        const fCore = sharedCoreSouvs.filter(filterSouv);
        const fFlex = flexSouvs.filter(filterSouv);

        const heroAugs = (heroAugmentsBySlug[hero.slug] || []).filter((rawA) => {
          if (!q) return true;
          const la = locAug(rawA);
          return (
            rawA.name.toLowerCase().includes(q) ||
            la.name.toLowerCase().includes(q) ||
            rawA.ability.toLowerCase().includes(q) ||
            la.ability.toLowerCase().includes(q) ||
            la.description.toLowerCase().includes(q)
          );
        });
        const augsByAb = new Map();
        for (const rawA of heroAugs) {
          if (!augsByAb.has(rawA.ability)) augsByAb.set(rawA.ability, []);
          augsByAb.get(rawA.ability).push(rawA);
        }

        const secEl = document.getElementById("heroCatalogSections");
        if (!secEl) return;
        secEl.innerHTML = `
          <!-- 1. SIGNATURE / EXCLUSIVE SOUVENIRS -->
          <div class="mb-7">
            <div class="flex items-baseline justify-between mb-2.5">
              <h3 class="text-[13.5px] font-semibold">${esc(t("sigSouvenirs"))} (${esc(hero.name)}) <span class="font-mono text-[var(--fg-dim)] font-normal">(${fExcl.length})</span></h3>
              <span class="text-[11px] font-mono text-[var(--fg-dim)]">${esc(hero.name)}</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${fExcl.length ? fExcl.map((s) => souvCardHtml(s, true)).join("") : `<div class="text-[12px] text-[var(--fg-dim)]">No matching exclusive souvenirs.</div>`}
            </div>
          </div>

          <!-- 2. ALL HERO ABILITY AUGMENTS -->
          <div class="mb-7">
            <div class="flex items-baseline justify-between mb-2.5">
              <h3 class="text-[13.5px] font-semibold">${esc(t("allAbilityAugs"))} <span class="font-mono text-[var(--fg-dim)] font-normal">(${heroAugs.length})</span></h3>
              <span class="text-[11px] font-mono text-[var(--fg-dim)]">${esc(t("rarC"))} / <span class="rar-uncommon">${esc(t("rarU"))}</span> / <span class="rar-rare">${esc(t("rarR"))}</span> / <span class="rar-legendary">${esc(t("rarL"))}</span></span>
            </div>
            <div class="space-y-3">
              ${Array.from(augsByAb.entries())
                .map(([abEn, list]) => {
                  const abDisp = locAug(list[0]).ability;
                  return `
                <div class="panel overflow-hidden">
                  <div class="px-3.5 py-2 bg-[var(--bg-elev)] border-b border-[var(--border)] flex items-center gap-2">
                    ${augImg(hero.slug, abEn, "w-5 h-5")}
                    <span class="text-[12.5px] font-semibold text-[var(--fg)]">${esc(abDisp)}</span>
                    <span class="text-[11px] font-mono text-[var(--fg-dim)]">${list.length}</span>
                  </div>
                  <div class="divide-y divide-[var(--border)]">
                    ${list
                      .map((rawA) => {
                        const a = locAug(rawA);
                        return `
                      <div class="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 hover:bg-[var(--bg-hover)] cursor-pointer transition-colors" data-entity-type="augment" data-entity-id="${esc(rawA.id)}">
                        <div class="min-w-0">
                          <span class="text-[12.5px] font-medium text-[var(--fg)]">${esc(a.name)}</span>
                          ${rawA.slideStats ? `<span class="tag-pos ml-2">${rawA.slideStats.overall}% WR</span>` : ""}
                          <div class="text-[11.5px] font-mono text-[var(--fg-muted)] mt-0.5">${esc(a.description)}</div>
                        </div>
                        <span class="text-[11px] font-mono text-[var(--fg-dim)] shrink-0">${esc(t("details"))}</span>
                      </div>`;
                      })
                      .join("")}
                  </div>
                </div>`;
                })
                .join("") || `<div class="text-[12px] text-[var(--fg-dim)]">No matching ability augments.</div>`}
            </div>
          </div>

          <!-- 3. SHARED CORE SOUVENIR POOL -->
          <div class="mb-6">
            <div class="flex items-baseline justify-between mb-2.5">
              <h3 class="text-[13.5px] font-semibold">${esc(t("corePool"))} <span class="font-mono text-[var(--fg-dim)] font-normal">(${fCore.length})</span></h3>
              <span class="text-[11px] font-mono text-[var(--fg-dim)]">m_Souvenirs</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              ${fCore.length ? fCore.map((s) => souvCardHtml(s, false)).join("") : `<div class="text-[12px] text-[var(--fg-dim)]">No matching core souvenirs.</div>`}
            </div>
          </div>

          <!-- 4. FLEX SOUVENIR POOL -->
          <div>
            <div class="flex items-center justify-between mb-2.5">
              <h3 class="text-[13.5px] font-semibold">${esc(t("flexPool"))} <span class="font-mono text-[var(--fg-dim)] font-normal">(${fFlex.length})</span></h3>
              <button id="toggleFlexPoolBtn" class="btn-outline !h-7 text-[12px]">${state.showFlexSouvenirs || q ? esc(t("hideFlex")) : `${esc(t("showFlex"))} (${fFlex.length})`}</button>
            </div>
            ${
              state.showFlexSouvenirs || q
                ? `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">${fFlex.length ? fFlex.map((s) => souvCardHtml(s, false)).join("") : `<div class="text-[12px] text-[var(--fg-dim)]">No matching flex souvenirs.</div>`}</div>`
                : `<div class="text-[12px] text-[var(--fg-dim)]">Flex pool (${fFlex.length}) · ${esc(hero.name)}</div>`
            }
          </div>`;

        document.getElementById("toggleFlexPoolBtn")?.addEventListener("click", () => {
          state.showFlexSouvenirs = !state.showFlexSouvenirs;
          renderCatalogSections();
        });
      };

      renderCatalogSections();
      document.getElementById("heroCatalogSearch").addEventListener("input", (e) => {
        state.heroCatalogFilter = e.target.value;
        renderCatalogSections();
      });
    } else if (state.heroSubtab === "rounds") {
      const rounds = hero.roundStats.rounds;
      const metrics = [
        { key: "damage", label: "Damage" },
        { key: "physical", label: "Physical" },
        { key: "magical", label: "Magical" },
        { key: "kills", label: "Kills" },
        { key: "damageTaken", label: "Dmg Taken" },
        { key: "deaths", label: "Deaths" },
        { key: "goldEarned", label: "Gold" },
      ];
      body.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="text-[12px] text-[var(--fg-dim)]">Top: avg · Middle: 25th–75th IQR · Bottom: Harlequin+ avg · median</div>
          <label class="inline-flex items-center gap-2 text-[12px] text-[var(--fg-muted)] cursor-pointer">
            <input type="checkbox" id="toggleHarlRows" class="accent-white" ${state.showHarlequinRow ? "checked" : ""} />
            Show Harlequin+
          </label>
        </div>
        <div class="overflow-x-auto panel">
          <table class="min-table">
            <thead>
              <tr>
                <th>Metric</th>
                ${rounds.map((r) => `<th class="num ${r.includes("Boss") || r === "Finale" || r === "Encore" || r === "Aghanim" ? "!text-[var(--fg)]" : ""}">${esc(r)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${metrics
                .map(
                  (m) => `
                <tr>
                  <td class="font-medium text-[var(--fg)] whitespace-nowrap">${esc(m.label)}</td>
                  ${hero.roundStats[m.key]
                    .map((cell) => {
                      const harl =
                        state.showHarlequinRow && (cell.hAvg !== null || cell.hMed !== null)
                          ? `<div class="text-[10px] txt-neg font-mono">${esc(cell.hAvg ?? "—")}·${esc(cell.hMed ?? "—")}</div>`
                          : "";
                      return `<td class="num whitespace-nowrap leading-tight"><div class="font-mono text-[12.5px] text-[var(--fg)]">${esc(cell.avg)}</div><div class="text-[10px] font-mono text-[var(--fg-dim)]">${esc(cell.iqr)}</div>${harl}</td>`;
                    })
                    .join("")}
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;

      document.getElementById("toggleHarlRows").addEventListener("change", (e) => {
        state.showHarlequinRow = e.target.checked;
        renderHeroDetail(hero);
      });
    } else if (state.heroSubtab === "souvenirs") {
      body.innerHTML = `
        <div class="mb-7">
          <h3 class="text-[13.5px] font-semibold mb-2.5">Top 12 Starting Souvenirs</h3>
          <div class="overflow-x-auto">
            <table class="min-table">
              <thead>
                <tr>
                  <th class="w-8">#</th>
                  <th>Souvenir</th>
                  <th class="num">Runs</th>
                  <th class="num">Overall</th>
                  <th class="num">Δ</th>
                  <th class="num">Harlequin+</th>
                  <th class="num">H+ Δ</th>
                  <th>Augment to Chase</th>
                </tr>
              </thead>
              <tbody>
                ${hero.startingSouvenirs
                  .map(
                    (s) => `
                  <tr>
                    <td class="font-mono text-[var(--fg-dim)]">${s.rank}</td>
                    <td class="whitespace-nowrap">${souvLinkHtml(s.name, { imgCls: "w-6 h-6" })}</td>
                    <td class="num text-[var(--fg-dim)]">${s.runs.toLocaleString()}</td>
                    <td class="num">${pctHtml(s.overall)}</td>
                    <td class="num">${deltaHtml(s.overallDelta)}</td>
                    <td class="num">${pctHtml(s.harlequin)}</td>
                    <td class="num">${deltaHtml(s.harlequinDelta)}</td>
                    <td>${abilityAugLinkHtml(hero.slug, s.augmentToChase, { imgCls: "w-5 h-5" })}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 class="text-[13.5px] font-semibold mb-2.5">Top 5 Souvenir Pairs</h3>
            <table class="min-table">
              <thead><tr><th>Pair</th><th class="num">All</th><th class="num">H+</th><th class="num">Peak</th><th class="num">Med</th></tr></thead>
              <tbody>
                ${hero.topSouvenirPairs
                  .map(
                    (p) => `
                  <tr>
                    <td>
                      <div class="inline-flex flex-wrap items-center gap-1.5">
                        ${souvLinkHtml(p.souvenir1, { imgCls: "w-5 h-5" })}
                        <span class="text-[var(--fg-dim)]">+</span>
                        ${souvLinkHtml(p.souvenir2, { imgCls: "w-5 h-5" })}
                      </div>
                    </td>
                    <td class="num">${pctHtml(p.overall)}</td>
                    <td class="num">${pctHtml(p.harlequin)}</td>
                    <td class="num font-mono text-[var(--fg)]">${esc(p.peakDmg)}</td>
                    <td class="num font-mono text-[var(--fg-dim)]">${esc(p.medianDmg)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>

          <div>
            <h3 class="text-[13.5px] font-semibold mb-2.5">Top 5 Augments</h3>
            <table class="min-table">
              <thead><tr><th>Augment</th><th class="num">All</th><th class="num">H+</th><th class="num">Pick</th></tr></thead>
              <tbody>
                ${hero.topAugments
                  .map(
                    (a) => `
                  <tr>
                    <td>${augLinkHtml(hero.slug, a, { imgCls: "w-6 h-6", showAbility: true })}</td>
                    <td class="num">${pctHtml(a.overall)}</td>
                    <td class="num">${pctHtml(a.harlequin)}</td>
                    <td class="num font-mono text-[var(--fg-dim)]">${esc(a.picked)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    } else if (state.heroSubtab === "npcs") {
      const filtered = Object.entries(hero.npcs)
        .map(([npc, opts]) => [npc, state.npcFilter === "all" ? opts : opts.filter((o) => o.verdict === state.npcFilter)])
        .filter(([, opts]) => opts.length > 0);

      body.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div class="text-[12px] text-[var(--fg-dim)]">Choices ranked by comparing players who took different choices in the same round</div>
          <div class="seg-group" id="npcFilterSeg">
            ${["all", "Take", "Even", "Skip", "Few runs"]
              .map((f) => `<button class="seg-item ${state.npcFilter === f ? "active" : ""}" data-nf="${f}">${f === "all" ? "All" : f}</button>`)
              .join("")}
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          ${filtered
            .map(
              ([npc, opts]) => `
            <div class="panel p-3">
              <div class="text-[12.5px] font-semibold text-[var(--fg)] pb-2 mb-1.5 border-b border-[var(--border)]">${esc(npc)}</div>
              <div class="space-y-1.5">
                ${opts
                  .map(
                    (o) => `
                  <div class="flex items-center justify-between gap-2 text-[12px]">
                    <span class="text-[var(--fg-muted)] truncate">${esc(o.option)}</span>
                    ${verdictTag(o.verdict, o.delta)}
                  </div>`
                  )
                  .join("")}
              </div>
            </div>`
            )
            .join("")}
        </div>`;

      document.getElementById("npcFilterSeg").addEventListener("click", (e) => {
        const b = e.target.closest(".seg-item");
        if (!b) return;
        state.npcFilter = b.dataset.nf;
        renderHeroDetail(hero);
      });
    } else if (state.heroSubtab === "slides") {
      const titles = [
        "1 · Survival & Round Stats",
        "2 · Shop Items, Skill Order, Antiques & NPCs",
        "3 · Souvenirs, Pairs, Augments & Allies",
      ];
      const idx = state.heroSlideIdx;
      body.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="seg-group" id="slideTabBtns">
            ${titles.map((t, i) => `<button class="seg-item ${i === idx ? "active" : ""}" data-sidx="${i}">${esc(t)}</button>`).join("")}
          </div>
          <button class="btn-outline" id="openLightboxBtn">Fullscreen ⤢</button>
        </div>
        <div id="slidePreviewFrame" class="panel overflow-hidden cursor-zoom-in relative group">
          <img src="${esc(hero.slides[idx])}" alt="${esc(hero.name)} ${esc(titles[idx])}" class="w-full block" />
          <div class="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/80 text-white text-[11.5px] font-mono border border-white/15 opacity-80 group-hover:opacity-100 transition-opacity">
            Click to zoom
          </div>
        </div>`;

      document.getElementById("slideTabBtns").addEventListener("click", (e) => {
        const b = e.target.closest("[data-sidx]");
        if (!b) return;
        state.heroSlideIdx = Number(b.dataset.sidx);
        renderHeroDetail(hero);
      });
      const triggerLb = () => openLightbox(hero.slides, state.heroSlideIdx, hero.name);
      document.getElementById("openLightboxBtn").addEventListener("click", triggerLb);
      document.getElementById("slidePreviewFrame").addEventListener("click", triggerLb);
    }
  }

  // ==================== LIGHTBOX ====================
  const lightboxEl = document.getElementById("lightbox");
  function openLightbox(slides, idx, heroName) {
    state.lightboxSlides = slides;
    state.lightboxIndex = idx;
    state.lightboxHeroName = heroName;
    updateLightbox();
    lightboxEl.classList.remove("hidden");
  }
  function updateLightbox() {
    const names = ["Slide 1: Survival & Round Stats", "Slide 2: Shop Items, Skills, Antiques & NPCs", "Slide 3: Souvenirs, Augments & Allies"];
    document.getElementById("lightboxImg").src = state.lightboxSlides[state.lightboxIndex];
    document.getElementById("lightboxCaption").textContent = `${state.lightboxHeroName} — ${names[state.lightboxIndex]}`;
  }
  function closeLightbox() { lightboxEl.classList.add("hidden"); }
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", () => {
    state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxSlides.length) % state.lightboxSlides.length;
    updateLightbox();
  });
  document.getElementById("lbNext").addEventListener("click", () => {
    state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxSlides.length;
    updateLightbox();
  });
  document.getElementById("lightboxBody").addEventListener("click", (e) => {
    if (e.target === document.getElementById("lightboxBody")) closeLightbox();
  });

  // ==================== TAB 3: BLESSING PLANNER ====================
  function computeOptimalBuild(budget) {
    const trackMap = Object.fromEntries(strategy.blessingTree.tracks.map((t) => [t.name, t.nodes]));
    const picked = new Set();
    let used = 0;

    const chains = [
      { track: "Power", tiers: [1, 2, 3], wholeOnly: true },
      { track: "Shop", tiers: [1, 2, 3, 4], wholeOnly: true },
      { track: "Power", tiers: [4, 5, 6, 7], wholeOnly: false },
      { track: "Resources", tiers: [1, 2], wholeOnly: false },
      { track: "Fortune", tiers: [1, 2, 3, 4], wholeOnly: true },
      { track: "Spells", tiers: [1, 2, 3, 4], wholeOnly: true },
      { track: "Attack", tiers: [1, 2, 3, 4, 5, 6, 7], wholeOnly: false },
      { track: "Discounts", tiers: [1, 2], wholeOnly: false },
      { track: "Attack", tiers: [8], wholeOnly: true },
      { track: "Discounts", tiers: [3, 4], wholeOnly: false },
      { track: "Resources", tiers: [3, 4], wholeOnly: false },
      { track: "Spells", tiers: [5, 6, 7, 8], wholeOnly: false },
      { track: "Discounts", tiers: [5, 6, 7, 8], wholeOnly: false },
      { track: "Resources", tiers: [5, 6, 7, 8], wholeOnly: false },
    ];

    for (const ch of chains) {
      const nodes = trackMap[ch.track];
      const chainCost = ch.tiers.reduce((acc, t) => acc + nodes[t - 1].cost, 0);
      if (ch.wholeOnly) {
        if (used + chainCost <= budget) {
          ch.tiers.forEach((t) => picked.add(`${ch.track}:${t}`));
          used += chainCost;
        }
      } else {
        for (const t of ch.tiers) {
          const c = nodes[t - 1].cost;
          if (used + c <= budget) {
            picked.add(`${ch.track}:${t}`);
            used += c;
          } else break;
        }
      }
    }

    const fallback = [
      ["Resources", 1], ["Resources", 2], ["Attack", 1], ["Attack", 2], ["Attack", 3],
      ["Spells", 1], ["Spells", 2], ["Spells", 3], ["Discounts", 1], ["Discounts", 2], ["Discounts", 3],
    ];
    for (const [tr, ti] of fallback) {
      const key = `${tr}:${ti}`;
      if (picked.has(key) || (ti > 1 && !picked.has(`${tr}:${ti - 1}`))) continue;
      const c = trackMap[tr][ti - 1].cost;
      if (used + c <= budget) {
        picked.add(key);
        used += c;
      }
    }

    const curve = strategy.blessingTree.winRateCurve;
    let gain = 0;
    if (used >= curve[curve.length - 1].points) gain = curve[curve.length - 1].gain;
    else {
      for (let i = 0; i < curve.length - 1; i++) {
        const a = curve[i], b = curve[i + 1];
        if (used >= a.points && used <= b.points) {
          gain = a.gain + ((used - a.points) / (b.points - a.points || 1)) * (b.gain - a.gain);
          break;
        }
      }
    }

    const summary = [];
    for (const tr of strategy.blessingTree.tracks) {
      const tiers = tr.nodes.filter((n) => picked.has(`${tr.name}:${n.tier}`)).map((n) => n.tier);
      if (tiers.length) {
        const pts = tiers.reduce((acc, ti) => acc + tr.nodes[ti - 1].cost, 0);
        summary.push({ track: tr.name, range: tiers.length === 1 ? "1" : `1–${Math.max(...tiers)}`, pts });
      }
    }
    return { picked, used, gain, summary };
  }

  function renderPlannerCurveSvg(currentPts) {
    const c = themeColors();
    const curve = strategy.blessingTree.winRateCurve;
    const W = 440, H = 145, padL = 38, padR = 14, padT = 14, padB = 24;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const px = (p) => padL + (Math.min(p, 55) / 55) * plotW;
    const py = (g) => padT + (1 - g / 6) * plotH;
    const poly = curve.map((d) => `${px(d.points).toFixed(1)},${py(d.gain).toFixed(1)}`).join(" ");

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto block" xmlns="http://www.w3.org/2000/svg">
        ${[0, 2, 4, 6]
          .map(
            (g) => `<line x1="${padL}" y1="${py(g)}" x2="${W - padR}" y2="${py(g)}" stroke="${c.grid}" />
                    <text x="${padL - 7}" y="${py(g) + 3.5}" text-anchor="end" fill="${c.muted}" font-size="10" font-family="JetBrains Mono, monospace">+${g}%</text>`
          )
          .join("")}
        <line x1="${px(currentPts)}" y1="${padT}" x2="${px(currentPts)}" y2="${padT + plotH}" stroke="${c.pos}" stroke-width="1.2" stroke-dasharray="3,3" />
        <polyline points="${poly}" fill="none" stroke="${c.line}" stroke-width="1.8" />
        ${curve.map((d) => `<circle cx="${px(d.points)}" cy="${py(d.gain)}" r="3" fill="${d.points <= currentPts ? c.pos : c.line}" />`).join("")}
        ${[0, 10, 20, 32, 50]
          .map((p) => `<text x="${px(p)}" y="${H - 6}" text-anchor="middle" fill="${c.muted}" font-size="10" font-family="JetBrains Mono, monospace">${p}</text>`)
          .join("")}
      </svg>`;
  }

  function renderBlessings() {
    const budget = state.points;
    document.getElementById("pointsValue").textContent = budget;
    document.getElementById("pointsSlider").value = budget;

    const presets = [3, 9, 18, 20, 26, 32, 46, 50];
    document.getElementById("pointPresets").innerHTML = presets
      .map(
        (p) =>
          `<button class="px-2 py-0.5 rounded font-mono text-[11.5px] border transition-colors cursor-pointer ${
            budget === p
              ? "bg-[var(--solid-bg)] text-[var(--solid-fg)] border-[var(--solid-bg)]"
              : "bg-[var(--bg-elev)] text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          }" data-pts="${p}">${p}</button>`
      )
      .join("");

    const { picked, used, gain, summary } = computeOptimalBuild(budget);
    document.getElementById("plannerWrGain").textContent = `+${gain.toFixed(1)}%`;
    document.getElementById("plannerWarningNote").textContent = strategy.blessingTree.avoidWarning;
    document.getElementById("plannerCurveMount").innerHTML = renderPlannerCurveSvg(budget);

    document.getElementById("plannerSummary").innerHTML = summary.length
      ? `<div class="text-[var(--fg-dim)] mb-1.5 font-mono text-[11.5px]">BUY · ${used}/${budget} PTS USED</div>
         <div class="flex flex-wrap gap-1.5">
           ${summary.map((s) => `<span class="tag-muted !text-[var(--fg)]">${esc(s.track)} ${esc(s.range)} <span class="text-[var(--fg-dim)] ml-1">${s.pts}p</span></span>`).join("")}
         </div>
         ${budget - used > 0 ? `<div class="text-[11.5px] text-[var(--fg-dim)] mt-2">${budget - used} unspent (remaining nodes are traps or waiting for a whole chain).</div>` : ""}`
      : `<div class="text-[var(--fg-dim)]">Drag the slider above 0 points to see your optimal build.</div>`;

    const cols = ["", "1 · 1p", "2 · 1p", "3 · 1p", "4 · 3p", "5 · 2p", "6 · 2/4p", "7 · 2p", "8 · 6p"];
    let html = cols.map((c) => `<div class="text-center font-mono text-[10.5px] text-[var(--fg-dim)] py-1">${esc(c)}</div>`).join("");

    for (const tr of strategy.blessingTree.tracks) {
      html += `<div class="flex items-center text-[12px] font-medium text-[var(--fg)]">${esc(tr.name)}</div>`;
      for (const n of tr.nodes) {
        const isPicked = picked.has(`${tr.name}:${n.tier}`);
        const cls = isPicked ? "bt-cell picked" : n.bad ? "bt-cell bad" : "bt-cell";
        html += `
          <div class="${cls}" title="${esc(tr.name)} ${n.tier}: ${esc(n.name)} (${n.cost}p)${n.bad ? " — AVOID" : ""}">
            <div class="bt-name text-[11px] font-medium leading-tight">${esc(n.name)}</div>
            <div class="bt-cost text-[10px] font-mono text-[var(--fg-dim)] mt-1">${n.cost}p${n.bad ? " · avoid" : ""}</div>
          </div>`;
      }
    }
    document.getElementById("blessingTreeGrid").innerHTML = html;

    document.getElementById("priorityStepsGrid").innerHTML = strategy.blessingTree.prioritySteps
      .map((st) => {
        const reached = budget >= st.cumulative;
        return `
        <div class="panel p-3.5 ${reached ? "!border-[var(--border-strong)]" : "opacity-75"}">
          <div class="flex items-center justify-between mb-1.5 font-mono text-[11px]">
            <span class="${reached ? "text-[var(--fg)] font-semibold" : "text-[var(--fg-dim)]"}">0${st.step} · ${st.cumulative} pts</span>
            <span class="txt-pos">${esc(st.wrGain)}</span>
          </div>
          <div class="text-[13.5px] font-medium text-[var(--fg)] mb-1">${esc(st.label)} <span class="font-mono text-[11.5px] text-[var(--fg-dim)]">(${st.cost}p)</span></div>
          <p class="text-[12px] text-[var(--fg-muted)] leading-relaxed">${esc(st.why)}</p>
        </div>`;
      })
      .join("");
  }

  document.getElementById("pointsSlider").addEventListener("input", (e) => {
    state.points = Number(e.target.value);
    renderBlessings();
  });
  document.getElementById("pointPresets").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pts]");
    if (!b) return;
    state.points = Number(b.dataset.pts);
    renderBlessings();
  });

  // ==================== TAB 4: EXPLORER ====================
  function renderExplorer() {
    const mode = state.explorerMode;
    const ctrl = document.getElementById("explorerControls");
    const out = document.getElementById("explorerOutput");

    if (mode === "npcs") {
      const npcNames = Object.keys(heroes[0].npcs);
      ctrl.innerHTML = `
        <label class="text-[12.5px] text-[var(--fg-muted)]">NPC</label>
        <select id="expNpcSelect" class="h-8 px-2.5 text-[12.5px] bg-[var(--bg-elev)] border border-[var(--border)] rounded-md text-[var(--fg)]">
          ${npcNames.map((n) => `<option value="${esc(n)}" ${n === state.explorerNpc ? "selected" : ""}>${esc(n)}</option>`).join("")}
        </select>
        <span class="text-[12px] text-[var(--fg-dim)]">31-hero decision matrix</span>`;
      document.getElementById("expNpcSelect").addEventListener("change", (e) => {
        state.explorerNpc = e.target.value;
        renderExplorer();
      });

      out.innerHTML = `
        <div class="overflow-x-auto">
          <table class="min-table">
            <thead><tr><th>Hero</th><th class="num">WR</th><th>${esc(state.explorerNpc)} Choices</th></tr></thead>
            <tbody>
              ${heroes
                .map(
                  (h) => `
                <tr class="clickable" data-hero="${esc(h.slug)}">
                  <td>
                    <div class="flex items-center gap-2 whitespace-nowrap">
                      <img class="w-9 h-5 rounded-[3px] object-cover border border-[var(--border)] shrink-0" src="${esc(h.portrait)}" alt="" loading="lazy" />
                      <span class="font-medium text-[var(--fg)]">${esc(h.name)}</span>
                    </div>
                  </td>
                  <td class="num">${pctHtml(h.winRate)}</td>
                  <td>
                    <div class="flex flex-wrap gap-2">
                      ${(h.npcs[state.explorerNpc] || []).map((o) => `<span class="inline-flex items-center gap-1.5 text-[12px] text-[var(--fg-muted)]">${esc(o.option)} ${verdictTag(o.verdict, o.delta)}</span>`).join("")}
                    </div>
                  </td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    } else {
      const ph =
        mode === "souvenirs"
          ? "Filter souvenir, hero, or augment..."
          : mode === "all-souvenirs"
          ? state.lang === "uk" ? "Пошук серед усіх 184 сувенірів..." : "Search all 184 souvenirs by name, description, or hero..."
          : mode === "antiques"
          ? state.lang === "uk" ? "Пошук антикваріату, рецепта або компонента..." : "Search antiques, recipes, or components..."
          : mode === "shop-items"
          ? state.lang === "uk" ? "Пошук предметів крамниці або компонентів..." : "Search shop items, stats, or components..."
          : mode === "pairs"
          ? "Filter souvenir pair or hero..."
          : mode === "all-augments"
          ? state.lang === "uk" ? "Пошук серед усіх 555 аугментів..." : "Search all 555 ability augments by hero, ability, or effect..."
          : "Filter augment, ability, or hero...";
      const heroOpts = [...heroes]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((h) => `<option value="${esc(h.slug)}">${esc(h.name)}</option>`)
        .join("");
      const scopeHtml =
        mode === "all-souvenirs"
          ? `<div class="seg-group" id="expSouvScope">
               <button class="seg-item ${state.explorerSouvScope === "all" ? "active" : ""}" data-sc="all">All</button>
               <button class="seg-item ${state.explorerSouvScope === "exclusive" ? "active" : ""}" data-sc="exclusive">Hero-Exclusive</button>
               <button class="seg-item ${state.explorerSouvScope === "shared" ? "active" : ""}" data-sc="shared">Shared Pool</button>
             </div>`
          : mode === "antiques"
          ? `<div class="seg-group" id="expAntiqueScope">
               <button class="seg-item ${state.explorerAntiqueScope === "antiques" ? "active" : ""}" data-asc="antiques">${esc(t("heroPoolAntiques"))}</button>
               <button class="seg-item ${state.explorerAntiqueScope === "craftable" ? "active" : ""}" data-asc="craftable">${esc(t("extraCraftables"))}</button>
               <button class="seg-item ${state.explorerAntiqueScope === "all" ? "active" : ""}" data-asc="all">${esc(t("allCraftable"))}</button>
             </div>
             <select id="expAntiqueHeroSelect" class="h-8 px-2.5 text-[12.5px] bg-[var(--bg-elev)] border border-[var(--border)] rounded-md text-[var(--fg)] focus:outline-none focus:border-[var(--border-strong)]">
               <option value="all">${esc(t("allHeroesOpt"))}</option>
               ${heroOpts}
             </select>`
          : mode === "shop-items"
          ? `<select id="expShopHeroSelect" class="h-8 px-2.5 text-[12.5px] bg-[var(--bg-elev)] border border-[var(--border)] rounded-md text-[var(--fg)] focus:outline-none focus:border-[var(--border-strong)]">
               <option value="all">${esc(t("allHeroesOpt"))}</option>
               ${heroOpts}
             </select>
             <label class="inline-flex items-center gap-1.5 text-[12px] text-[var(--fg-muted)] cursor-pointer select-none">
               <input type="checkbox" id="expShopOverridesChk" class="accent-amber-400" ${state.explorerShopOnlyOverrides ? "checked" : ""} />
               <span>${esc(t("onlyOverrides"))}</span>
             </label>`
          : mode === "all-augments"
          ? `<select id="expAugHeroSelect" class="h-8 px-2.5 text-[12.5px] bg-[var(--bg-elev)] border border-[var(--border)] rounded-md text-[var(--fg)] focus:outline-none focus:border-[var(--border-strong)]">
               <option value="all">${esc(t("allHeroesOpt"))}</option>
               ${[...heroes]
                 .sort((a, b) => a.name.localeCompare(b.name))
                 .map((h) => `<option value="${esc(h.slug)}" ${state.explorerAugHero === h.slug ? "selected" : ""}>${esc(h.name)}</option>`)
                 .join("")}
             </select>`
          : "";
      ctrl.innerHTML = `
        <input type="search" id="expSearchInput" value="${esc(state.explorerQuery)}" placeholder="${ph}" class="h-8 w-full max-w-sm px-2.5 text-[12.5px] bg-[var(--bg-elev)] border border-[var(--border)] rounded-md text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none focus:border-[var(--border-strong)]" />
        ${scopeHtml}
        <span id="expCountLabel" class="text-[12px] font-mono text-[var(--fg-dim)]"></span>`;
      const antSel = document.getElementById("expAntiqueHeroSelect");
      if (antSel) antSel.value = state.explorerAntiqueHero;
      const shpSel = document.getElementById("expShopHeroSelect");
      if (shpSel) shpSel.value = state.explorerShopHero;

      document.getElementById("expSearchInput").addEventListener("input", (e) => {
        state.explorerQuery = e.target.value;
        renderExplorerTableOnly();
      });
      document.getElementById("expSouvScope")?.addEventListener("click", (e) => {
        const b = e.target.closest("[data-sc]");
        if (!b) return;
        state.explorerSouvScope = b.dataset.sc;
        document.querySelectorAll("#expSouvScope .seg-item").forEach((x) => x.classList.toggle("active", x === b));
        renderExplorerTableOnly();
      });
      document.getElementById("expAntiqueScope")?.addEventListener("click", (e) => {
        const b = e.target.closest("[data-asc]");
        if (!b) return;
        state.explorerAntiqueScope = b.dataset.asc;
        document.querySelectorAll("#expAntiqueScope .seg-item").forEach((x) => x.classList.toggle("active", x === b));
        renderExplorerTableOnly();
      });
      antSel?.addEventListener("change", (e) => {
        state.explorerAntiqueHero = e.target.value;
        renderExplorerTableOnly();
      });
      shpSel?.addEventListener("change", (e) => {
        state.explorerShopHero = e.target.value;
        renderExplorerTableOnly();
      });
      document.getElementById("expShopOverridesChk")?.addEventListener("change", (e) => {
        state.explorerShopOnlyOverrides = e.target.checked;
        renderExplorerTableOnly();
      });
      document.getElementById("expAugHeroSelect")?.addEventListener("change", (e) => {
        state.explorerAugHero = e.target.value;
        renderExplorerTableOnly();
      });
      renderExplorerTableOnly();
    }

    out.onclick = (e) => {
      if (e.target.closest("[data-entity-type]")) return;
      const tr = e.target.closest("tr[data-hero]");
      if (tr) openHeroDetail(tr.dataset.hero, mode === "npcs" ? "npcs" : "souvenirs");
    };
  }

  function renderExplorerTableOnly() {
    const mode = state.explorerMode;
    const q = state.explorerQuery.trim().toLowerCase();
    const out = document.getElementById("explorerOutput");
    const lbl = document.getElementById("expCountLabel");

    if (mode === "antiques") {
      let rows = Object.values(itemsMap).filter((raw) => {
        if (state.explorerAntiqueScope === "antiques" && raw.category !== "antique") return false;
        if (state.explorerAntiqueScope === "craftable" && raw.category !== "craftable") return false;
        if (state.explorerAntiqueScope === "all" && raw.category !== "antique" && raw.category !== "craftable") return false;
        if (state.explorerAntiqueHero !== "all" && !(raw.antiqueHeroes || []).includes(state.explorerAntiqueHero)) return false;
        if (!q) return true;
        const it = locItem(raw);
        const compStr = (raw.recipes || [])
          .flat()
          .map((cid) => `${itemsMap[cid]?.name || ""} ${locItem(itemsMap[cid])?.name || ""}`)
          .join(" ");
        return (
          raw.name.toLowerCase().includes(q) ||
          it.name.toLowerCase().includes(q) ||
          (it.description || "").toLowerCase().includes(q) ||
          compStr.toLowerCase().includes(q)
        );
      });
      rows.sort((a, b) => (b.antiqueHeroes.length - a.antiqueHeroes.length) || a.name.localeCompare(b.name));
      lbl.textContent = `${rows.length} ${t("antiqueTag").toLowerCase()}`;
      out.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${rows
            .map((raw) => {
              const it = locItem(raw);
              const desc = (it.description || "").replace(/\n+/g, " ").trim();
              return `
              <div class="panel p-3.5 hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between gap-2.5">
                <div>
                  <div class="flex items-start justify-between gap-2 mb-2 cursor-pointer" data-entity-type="item" data-entity-id="${esc(raw.id)}">
                    <div class="flex items-center gap-2.5 min-w-0">
                      ${raw.icon ? `<img src="${esc(raw.icon)}" alt="" class="w-10 h-7 rounded-[4px] object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />` : ""}
                      <div class="min-w-0">
                        <div class="text-[13.5px] font-semibold text-[var(--fg)] truncate hover:underline">${esc(it.name)}</div>
                        <div class="text-[10.5px] font-mono text-[var(--fg-dim)]">${raw.antiqueHeroes.length ? `${raw.antiqueHeroes.length} ${esc(t("heroesUnit"))}` : esc(t("craftableTag"))}</div>
                      </div>
                    </div>
                    ${raw.cost ? `<span class="font-mono text-[12px] gold-txt shrink-0">${raw.cost.toLocaleString()}g</span>` : ""}
                  </div>
                  ${desc ? `<p class="text-[12px] text-[var(--fg-muted)] leading-relaxed line-clamp-2 mb-2.5">${esc(desc)}</p>` : ""}
                  ${
                    raw.recipes && raw.recipes.length
                      ? `<div class="pt-2 border-t border-[var(--border)] space-y-1">
                          <div class="text-[10px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">${esc(t("craftingRecipe"))}</div>
                          ${recipeStripHtml(raw, { maxPaths: 2, compact: true })}
                        </div>`
                      : ""
                  }
                </div>
                <div class="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[11px] font-mono text-[var(--fg-dim)] cursor-pointer" data-entity-type="item" data-entity-id="${esc(raw.id)}">
                  <span>${raw.antiqueHeroes.length ? `${esc(t("whoCanGet"))}: ${raw.antiqueHeroes.length}` : esc(t("craftableTag"))}</span>
                  <span class="text-[var(--fg-muted)]">${esc(t("details"))}</span>
                </div>
              </div>`;
            })
            .join("")}
        </div>`;
      return;
    }

    if (mode === "shop-items") {
      let rows = Object.values(itemsMap).filter((raw) => {
        if (raw.category !== "shop" && !(state.explorerShopOnlyOverrides && raw.modeOverrides?.length)) return false;
        if (state.explorerShopOnlyOverrides && !raw.modeOverrides?.length) return false;
        if (state.explorerShopHero !== "all" && !(raw.shopHeroes || []).includes(state.explorerShopHero)) return false;
        if (!q) return true;
        const it = locItem(raw);
        return (
          raw.name.toLowerCase().includes(q) ||
          it.name.toLowerCase().includes(q) ||
          (it.description || "").toLowerCase().includes(q) ||
          (it.modeOverrides || []).join(" ").toLowerCase().includes(q)
        );
      });
      rows.sort((a, b) => (b.shopHeroes.length - a.shopHeroes.length) || a.name.localeCompare(b.name));
      lbl.textContent = `${rows.length} ${t("shopItemTag").toLowerCase()}`;
      out.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          ${rows
            .map((raw) => {
              const it = locItem(raw);
              return `
              <div class="panel p-3.5 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer flex flex-col justify-between gap-2" data-entity-type="item" data-entity-id="${esc(raw.id)}">
                <div>
                  <div class="flex items-start justify-between gap-2 mb-1.5">
                    <div class="flex items-center gap-2.5 min-w-0">
                      ${raw.icon ? `<img src="${esc(raw.icon)}" alt="" class="w-10 h-7 rounded-[4px] object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />` : ""}
                      <div class="min-w-0">
                        <div class="text-[13px] font-semibold text-[var(--fg)] truncate">${esc(it.name)}</div>
                        <div class="text-[10.5px] font-mono text-[var(--fg-dim)]">${raw.shopHeroes.length} ${esc(t("heroesUnit"))}</div>
                      </div>
                    </div>
                    ${raw.cost ? `<span class="font-mono text-[12px] gold-txt shrink-0">${raw.cost.toLocaleString()}g</span>` : ""}
                  </div>
                  ${
                    it.modeOverrides && it.modeOverrides.length
                      ? `<div class="flex flex-wrap gap-1 mb-1.5">${it.modeOverrides.map((ov) => `<span class="tag-amber !text-[10px]">${esc(ov)}</span>`).join("")}</div>`
                      : ""
                  }
                  ${
                    it.stats && it.stats.length
                      ? `<div class="flex flex-wrap gap-1 mt-1">${it.stats.slice(0, 4).map((st) => `<span class="tag-muted !text-[10px]">${esc(st.value)} ${esc(st.label)}</span>`).join("")}</div>`
                      : ""
                  }
                </div>
                <div class="text-[11px] font-mono text-[var(--fg-dim)] pt-1.5 border-t border-[var(--border)] flex justify-between">
                  <span>${raw.buildsInto?.length ? `${esc(t("buildsInto"))}: ${raw.buildsInto.length}` : esc(t("shopItemTag"))}</span>
                  <span class="text-[var(--fg-muted)]">${esc(t("details"))}</span>
                </div>
              </div>`;
            })
            .join("")}
        </div>`;
      return;
    }

    if (mode === "all-souvenirs") {
      let rows = Object.values(souvenirsMap).filter((rawS) => {
        if (state.explorerSouvScope === "exclusive" && !rawS.exclusiveHero) return false;
        if (state.explorerSouvScope === "shared" && rawS.exclusiveHero) return false;
        if (!q) return true;
        const s = locSouv(rawS);
        const exName = rawS.exclusiveHero && heroBySlug[rawS.exclusiveHero] ? heroBySlug[rawS.exclusiveHero].name.toLowerCase() : "";
        return (
          rawS.name.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          (s.description || "").toLowerCase().includes(q) ||
          exName.includes(q)
        );
      });
      rows.sort((a, b) => locSouv(a).name.localeCompare(locSouv(b).name));
      lbl.textContent = `${rows.length} souvenirs`;
      out.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${rows
            .map((rawS) => {
              const s = locSouv(rawS);
              const exHero = rawS.exclusiveHero ? heroBySlug[rawS.exclusiveHero] : null;
              return `
              <div class="panel p-3.5 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer flex flex-col justify-between gap-2" data-entity-type="souvenir" data-entity-id="${esc(rawS.id)}">
                <div>
                  <div class="flex items-start justify-between gap-2 mb-1.5">
                    <div class="flex items-center gap-2.5 min-w-0">
                      ${rawS.icon ? `<img src="${esc(rawS.icon)}" alt="" class="w-8 h-8 rounded-full object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />` : ""}
                      <div class="min-w-0">
                        <div class="text-[13px] font-semibold text-[var(--fg)] truncate">${esc(s.name)}</div>
                        <div class="text-[10.5px] font-mono text-[var(--fg-dim)]">${exHero ? `Exclusive · ${esc(exHero.name)}` : `${rawS.coreHeroes.length} core · ${rawS.flexHeroes.length} flex`} · ${esc(rawS.behavior)}</div>
                      </div>
                    </div>
                    <span class="tag-muted shrink-0">${rawS.souvenirAugments.length} aug</span>
                  </div>
                  <p class="text-[12px] text-[var(--fg-muted)] leading-relaxed line-clamp-3">${esc((s.description || "No description.").replace(/\n+/g, " ").trim())}</p>
                </div>
                <div class="text-[11px] font-mono text-[var(--fg-dim)] pt-1.5 border-t border-[var(--border)] flex justify-between">
                  <span>${rawS.heroStats.length ? `Top 12 on ${rawS.heroStats.length} hero${rawS.heroStats.length === 1 ? "" : "es"}` : "Game catalog"}</span>
                  <span class="text-[var(--fg-muted)]">${esc(t("details"))}</span>
                </div>
              </div>`;
            })
            .join("")}
        </div>`;
      return;
    }

    if (mode === "all-augments") {
      const allAugs = Object.values(augmentsMap);
      let rows = allAugs.filter((rawA) => {
        if (state.explorerAugHero !== "all" && rawA.heroSlug !== state.explorerAugHero) return false;
        const h = heroBySlug[rawA.heroSlug];
        if (!q) return true;
        const a = locAug(rawA);
        return (
          rawA.name.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          rawA.ability.toLowerCase().includes(q) ||
          a.ability.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          (h && h.name.toLowerCase().includes(q))
        );
      });
      rows.sort((a, b) => a.heroSlug.localeCompare(b.heroSlug) || a.ability.localeCompare(b.ability) || a.name.localeCompare(b.name));
      const limit = q || state.explorerAugHero !== "all" ? rows.length : 150;
      const shown = rows.slice(0, limit);
      lbl.textContent =
        shown.length < allAugs.length
          ? `Showing ${shown.length} of ${allAugs.length} augments${rows.length !== shown.length ? ` (${rows.length} matching)` : ""}`
          : `${allAugs.length} augments`;
      out.innerHTML = `
        <div class="overflow-x-auto">
          <table class="min-table">
            <thead><tr><th>Hero</th><th>Ability</th><th>Augment</th><th>${esc(t("rarC"))} / ${esc(t("rarU"))} / ${esc(t("rarR"))} / ${esc(t("rarL"))}</th></tr></thead>
            <tbody>
              ${shown
                .map((rawA) => {
                  const a = locAug(rawA);
                  const h = heroBySlug[rawA.heroSlug];
                  return `
                  <tr class="clickable" data-entity-type="augment" data-entity-id="${esc(rawA.id)}">
                    <td>${h ? `<div class="flex items-center gap-2 whitespace-nowrap"><img class="w-8 h-4.5 rounded-[3px] object-cover border border-[var(--border)] shrink-0" src="${esc(h.portrait)}" alt="" loading="lazy" /><span class="font-medium text-[var(--fg)]">${esc(h.name)}</span></div>` : esc(rawA.heroSlug)}</td>
                    <td><div class="flex items-center gap-1.5 whitespace-nowrap">${rawA.icon ? `<img src="${esc(rawA.icon)}" alt="" class="w-5 h-5 rounded-full object-cover border border-[var(--border-strong)] shrink-0" loading="lazy" />` : ""}<span class="text-[var(--fg-muted)]">${esc(a.ability)}</span></div></td>
                    <td class="font-medium text-[var(--fg)] whitespace-nowrap">${esc(a.name)}${rawA.slideStats ? ` <span class="tag-pos ml-1">${rawA.slideStats.overall}%</span>` : ""}</td>
                    <td class="font-mono text-[12px] text-[var(--fg-muted)]">${esc(a.description)}</td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>`;
      return;
    }

    if (mode === "souvenirs") {
      let rows = [];
      for (const h of heroes) {
        for (const s of h.startingSouvenirs) {
          if (!q || s.name.toLowerCase().includes(q) || h.name.toLowerCase().includes(q) || (s.augmentToChase || "").toLowerCase().includes(q)) {
            rows.push({ hero: h, ...s });
          }
        }
      }
      rows.sort((a, b) => (b.overall || 0) - (a.overall || 0) || (b.overallDelta || 0) - (a.overallDelta || 0));
      lbl.textContent = `${Math.min(rows.length, 120)} / ${rows.length} rows`;
      out.innerHTML = `
        <div class="overflow-x-auto">
          <table class="min-table">
            <thead><tr><th>Hero</th><th>Starting Souvenir</th><th class="num">#</th><th class="num">Runs</th><th class="num">All</th><th class="num">Δ</th><th class="num">H+</th><th>Augment to Chase</th></tr></thead>
            <tbody>
              ${rows
                .slice(0, 120)
                .map(
                  (r) => `
                <tr class="clickable" data-hero="${esc(r.hero.slug)}">
                  <td><div class="flex items-center gap-2 whitespace-nowrap"><img class="w-8 h-4.5 rounded-[3px] object-cover border border-[var(--border)] shrink-0" src="${esc(r.hero.portrait)}" alt="" loading="lazy" /><span class="font-medium text-[var(--fg)]">${esc(r.hero.name)}</span></div></td>
                  <td class="whitespace-nowrap">${souvLinkHtml(r.name, { imgCls: "w-5 h-5" })}</td>
                  <td class="num text-[var(--fg-dim)]">${r.rank}</td>
                  <td class="num text-[var(--fg-dim)]">${r.runs.toLocaleString()}</td>
                  <td class="num">${pctHtml(r.overall)}</td>
                  <td class="num">${deltaHtml(r.overallDelta)}</td>
                  <td class="num">${pctHtml(r.harlequin)}</td>
                  <td>${abilityAugLinkHtml(r.hero.slug, r.augmentToChase, { imgCls: "w-4.5 h-4.5" })}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    } else if (mode === "pairs") {
      let rows = [];
      for (const h of heroes) {
        for (const p of h.topSouvenirPairs) {
          if (!q || `${p.souvenir1} ${p.souvenir2}`.toLowerCase().includes(q) || h.name.toLowerCase().includes(q)) rows.push({ hero: h, ...p });
        }
      }
      rows.sort((a, b) => (b.overall || 0) - (a.overall || 0));
      lbl.textContent = `${rows.length} pairs`;
      out.innerHTML = `
        <div class="overflow-x-auto">
          <table class="min-table">
            <thead><tr><th>Hero</th><th>Souvenir Pair</th><th class="num">All</th><th class="num">H+</th><th class="num">Peak</th><th class="num">Median</th></tr></thead>
            <tbody>
              ${rows
                .map(
                  (r) => `
                <tr class="clickable" data-hero="${esc(r.hero.slug)}">
                  <td><div class="flex items-center gap-2 whitespace-nowrap"><img class="w-8 h-4.5 rounded-[3px] object-cover border border-[var(--border)] shrink-0" src="${esc(r.hero.portrait)}" alt="" loading="lazy" /><span class="font-medium text-[var(--fg)]">${esc(r.hero.name)}</span></div></td>
                  <td class="whitespace-nowrap"><div class="inline-flex items-center gap-1.5">${souvLinkHtml(r.souvenir1, { imgCls: "w-5 h-5" })}<span class="text-[var(--fg-dim)]">+</span>${souvLinkHtml(r.souvenir2, { imgCls: "w-5 h-5" })}</div></td>
                  <td class="num">${pctHtml(r.overall)}</td>
                  <td class="num">${pctHtml(r.harlequin)}</td>
                  <td class="num font-mono text-[var(--fg)]">${esc(r.peakDmg)}</td>
                  <td class="num font-mono text-[var(--fg-dim)]">${esc(r.medianDmg)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    } else {
      let rows = [];
      for (const h of heroes) {
        for (const a of h.topAugments) {
          if (!q || a.name.toLowerCase().includes(q) || a.ability.toLowerCase().includes(q) || h.name.toLowerCase().includes(q)) rows.push({ hero: h, ...a });
        }
      }
      rows.sort((a, b) => (b.overall || 0) - (a.overall || 0));
      lbl.textContent = `${rows.length} augments`;
      out.innerHTML = `
        <div class="overflow-x-auto">
          <table class="min-table">
            <thead><tr><th>Hero</th><th>Augment</th><th>Ability</th><th class="num">All</th><th class="num">H+</th><th class="num">Picked</th></tr></thead>
            <tbody>
              ${rows
                .map(
                  (r) => `
                <tr class="clickable" data-hero="${esc(r.hero.slug)}">
                  <td><div class="flex items-center gap-2 whitespace-nowrap"><img class="w-8 h-4.5 rounded-[3px] object-cover border border-[var(--border)] shrink-0" src="${esc(r.hero.portrait)}" alt="" loading="lazy" /><span class="font-medium text-[var(--fg)]">${esc(r.hero.name)}</span></div></td>
                  <td class="whitespace-nowrap">${augLinkHtml(r.hero.slug, r, { imgCls: "w-5 h-5", showAbility: false })}</td>
                  <td class="text-[var(--fg-dim)]">${esc(r.ability)}</td>
                  <td class="num">${pctHtml(r.overall)}</td>
                  <td class="num">${pctHtml(r.harlequin)}</td>
                  <td class="num font-mono text-[var(--fg-dim)]">${esc(r.picked)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    }
  }

  document.getElementById("explorerModeToggle").addEventListener("click", (e) => {
    const b = e.target.closest(".seg-item");
    if (!b) return;
    state.explorerMode = b.dataset.mode;
    state.explorerQuery = "";
    document.querySelectorAll("#explorerModeToggle .seg-item").forEach((x) => x.classList.toggle("active", x === b));
    renderExplorer();
  });

  // ==================== TAB 5: STRATEGY & MECHANICS ====================
  function renderBarSvg(items, { valueKey, labelKey, maxVal, suffix = "", hiFn, height = 185 }) {
    const c = themeColors();
    const W = 640, H = height, padL = 24, padR = 10, padT = 22, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const gap = 10;
    const bw = Math.max(18, (plotW - gap * (items.length - 1)) / items.length);

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto block" xmlns="http://www.w3.org/2000/svg">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="${c.axis}" />
        ${items
          .map((it, i) => {
            const v = it[valueKey];
            const x = padL + i * (bw + gap);
            const h = (v / maxVal) * plotH;
            const y = padT + plotH - h;
            const fill = hiFn && hiFn(it, i) ? c.barHi : c.bar;
            return `
              <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="3" fill="${fill}" />
              <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" fill="${c.fg}" font-size="10.5" font-family="JetBrains Mono, monospace">${v}${suffix}</text>
              <text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="${c.muted}" font-size="10">${esc(it[labelKey])}</text>`;
          })
          .join("")}
      </svg>`;
  }

  function renderSpareLivesSvg() {
    const c = themeColors();
    const pts = strategy.spareLivesAndEncore.survivalBySpareLives;
    const W = 720, H = 225, padL = 42, padR = 34, padT = 18, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const px = (l) => padL + (l / 6) * plotW;
    const py = (p) => padT + (1 - p / 100) * plotH;

    const line = (key, stroke, dashed = false) => {
      const poly = pts.map((d) => `${px(d.lives)},${py(d[key])}`).join(" ");
      const dots = pts.map((d) => `<circle cx="${px(d.lives)}" cy="${py(d[key])}" r="3.2" fill="${stroke}" />`).join("");
      return `<polyline points="${poly}" fill="none" stroke="${stroke}" stroke-width="2" ${dashed ? 'stroke-dasharray="4,3"' : ""} />${dots}`;
    };

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto block" xmlns="http://www.w3.org/2000/svg">
        <rect x="${px(0)}" y="${padT}" width="${px(4) - px(0)}" height="${plotH}" fill="rgba(248,113,113,0.08)" />
        <text x="${px(2.4)}" y="${py(27)}" text-anchor="middle" fill="${c.neg}" font-size="11.5" font-family="JetBrains Mono, monospace">Encore &lt;5 lives = 90%+ loss rate</text>
        ${[0, 20, 40, 60, 80, 100]
          .map(
            (g) => `<line x1="${padL}" y1="${py(g)}" x2="${W - padR}" y2="${py(g)}" stroke="${c.grid}" />
                    <text x="${padL - 8}" y="${py(g) + 3.5}" text-anchor="end" fill="${c.muted}" font-size="10" font-family="JetBrains Mono, monospace">${g}%</text>`
          )
          .join("")}
        ${line("boss1", c.line, false)}
        ${line("boss2", c.muted, true)}
        ${line("encore", c.neg, false)}
        ${pts.map((d) => `<text x="${px(d.lives)}" y="${H - 8}" text-anchor="middle" fill="${d.lives < 5 ? c.fg : c.muted}" font-size="10.5" font-family="JetBrains Mono, monospace">${d.lives} ${d.lives === 1 ? "life" : "lives"}</text>`).join("")}
      </svg>`;
  }

  function renderStrategy() {
    const ds = strategy.difficultyScaling;
    const reg = strategy.playerSkillAndRegression;
    const lk = strategy.luckAndEldritch;
    const rr = strategy.rerolls;
    const sl = strategy.spareLivesAndEncore;

    document.getElementById("strategyContent").innerHTML = `
      <!-- 1. SCALING -->
      <div class="strat-section" id="sec-scaling">
        <h2 class="text-[14px] font-semibold mb-3">1 · Difficulty &amp; Boss Scaling</h2>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <div class="panel p-4">
            <div class="flex items-baseline justify-between mb-2">
              <div class="text-[13px] font-medium">Normal Enemy HP vs Clown</div>
              <span class="font-mono text-[11px] text-[var(--fg-dim)]">linear +3%/Insanity</span>
            </div>
            ${renderBarSvg(ds.normalEnemyHp, { valueKey: "bonusPct", labelKey: "tier", maxVal: 58, suffix: "%", hiFn: (d) => d.tier.startsWith("Insanity") })}
            <p class="text-[12px] text-[var(--fg-muted)] mt-2.5">${esc(ds.enemyDamageNote)}</p>
          </div>

          <div class="panel p-4">
            <div class="flex items-baseline justify-between mb-2">
              <div class="text-[13px] font-medium">Automaton Boss HP / Insanity Tier</div>
              <span class="font-mono text-[11px] text-[var(--fg-dim)]">~6%/tier post Dec 17</span>
            </div>
            <table class="min-table">
              <thead><tr><th>Boss</th><th>Round</th><th class="num">+HP / Tier</th><th class="num">Clear Rate</th></tr></thead>
              <tbody>
                ${ds.bossScaling.bosses
                  .map(
                    (b) => `<tr><td class="font-medium text-[var(--fg)]">${esc(b.name)}</td><td class="text-[var(--fg-dim)]">${esc(b.act)}</td><td class="num font-mono text-[var(--fg)]">+${b.hpPerInsanity.toLocaleString()}</td><td class="num font-mono text-[var(--fg-muted)]">${b.clearRateAllHeroes.toFixed(1)}%</td></tr>`
                  )
                  .join("")}
              </tbody>
            </table>
            <p class="text-[11.5px] text-[var(--fg-dim)] mt-2.5">${esc(ds.bossScaling.note)}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="panel p-4">
            <div class="flex items-baseline justify-between mb-2">
              <div class="text-[13px] font-medium">Eldritch Enemies per Run</div>
              <span class="font-mono text-[11px] text-[var(--fg-dim)]">optional · skippable</span>
            </div>
            ${renderBarSvg(ds.eldritchEnemiesPerRun, { valueKey: "count", labelKey: "tier", maxVal: 18, hiFn: (d) => d.tier === "Puppet King" })}
            <p class="text-[11.5px] text-[var(--fg-dim)] mt-2">${esc(ds.eldritchNote)}</p>
          </div>

          <div class="panel p-4">
            <div class="flex items-baseline justify-between mb-2">
              <div class="text-[13px] font-medium">Shop Offers With Eldritch Augment</div>
              <span class="font-mono text-[11px] text-[var(--fg-dim)]">flat ~27.4% from Jester+</span>
            </div>
            ${renderBarSvg(ds.eldritchShopOfferPct, { valueKey: "pct", labelKey: "tier", maxVal: 32, suffix: "%", hiFn: (d) => d.tier === "Jester" })}
            <p class="text-[11.5px] text-[var(--fg-muted)] mt-2">${esc(ds.summary)}</p>
          </div>
        </div>
      </div>

      <!-- 2. REGRESSION -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="sec-regression">
        <h2 class="text-[14px] font-semibold mb-3">2 · Skill, Upgrade Points &amp; Multiple Regression</h2>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="panel p-4">
            <div class="text-[13px] font-medium mb-2">Selection Bias by Difficulty</div>
            <table class="min-table">
              <thead><tr><th>Difficulty</th><th class="num">Raw WR</th><th>Avg Rank</th><th class="num">Avg Pts</th></tr></thead>
              <tbody>
                ${reg.byDifficulty
                  .map(
                    (d) => `<tr><td class="font-medium text-[var(--fg)]">${esc(d.tier)}</td><td class="num font-mono">${d.rawWinRate.toFixed(1)}%</td><td class="text-[var(--fg-muted)]">${esc(d.avgRank)}</td><td class="num font-mono text-[var(--fg)]">${d.avgUpgradePoints.toFixed(1)}</td></tr>`
                  )
                  .join("")}
              </tbody>
            </table>
            <p class="text-[12px] text-[var(--fg-muted)] mt-3 leading-relaxed">
              Controlling for rank, draft (+2%), and upgrade points reveals the same team wins <strong class="text-[var(--fg)]">~28 percentage points less</strong> on Insanity than on Harlequin.
            </p>
          </div>

          <div class="panel p-4">
            <div class="flex items-baseline justify-between mb-3">
              <div class="text-[13px] font-medium">Experience vs Upgrade Points (Harlequin+)</div>
              <span class="font-mono text-[11px] text-[var(--fg-dim)]">52,520 runs</span>
            </div>
            <div class="space-y-3 mb-4">
              <div>
                <div class="flex justify-between text-[12.5px] mb-1"><span>×2 Games Played</span><span class="font-mono txt-pos">+${reg.experienceVsUpgrades.harlequinPlus.doubleGames} pts</span></div>
                <div class="h-2 rounded-full bg-[var(--bg-elev)] overflow-hidden"><div class="h-full bg-[var(--fg)] rounded-full" style="width:92%"></div></div>
              </div>
              <div>
                <div class="flex justify-between text-[12.5px] mb-1"><span>+10 Upgrade Points</span><span class="font-mono text-[var(--fg-muted)]">+${reg.experienceVsUpgrades.harlequinPlus.tenUpgradePoints} pts</span></div>
                <div class="h-2 rounded-full bg-[var(--bg-elev)] overflow-hidden"><div class="h-full bg-[var(--fg-dim)] rounded-full" style="width:52%"></div></div>
              </div>
            </div>
            <div class="font-mono text-[11.5px] px-3 py-2 rounded-md bg-[var(--bg-elev)] border border-[var(--border)] text-[var(--fg-muted)] overflow-x-auto">
              ${esc(reg.experienceVsUpgrades.formula)}
            </div>
            <p class="text-[11.5px] text-[var(--fg-dim)] mt-2.5">${esc(reg.experienceVsUpgrades.sampleSize)}.</p>
          </div>
        </div>
      </div>

      <!-- 3. LUCK & FORTUNE -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="sec-luck">
        <h2 class="text-[14px] font-semibold mb-3">3 · Hidden Luck Stat &amp; Fortune Misconceptions</h2>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="panel p-4">
            <div class="flex items-baseline justify-between mb-2">
              <div class="text-[13px] font-medium">How Luck Actually Works</div>
              <span class="tag-neg">Fortune 5–8: -2.9% WR</span>
            </div>
            <table class="min-table">
              <tbody>
                <tr><td class="text-[var(--fg-dim)] w-28">Luck / Node</td><td class="text-[var(--fg-muted)]">${esc(lk.luckMechanics.perNode)}</td></tr>
                <tr><td class="text-[var(--fg-dim)]">Rarity Shift</td><td class="text-[var(--fg-muted)]">${esc(lk.luckMechanics.rarityEffect)}</td></tr>
                <tr><td class="text-[var(--fg-dim)]">Legendaries</td><td class="txt-neg font-medium">${esc(lk.luckMechanics.legendaryEffect)}</td></tr>
                <tr><td class="text-[var(--fg-dim)]">Pity Counter</td><td class="text-[var(--fg-muted)]">${esc(lk.luckMechanics.pityCounter)}</td></tr>
              </tbody>
            </table>
          </div>

          <div class="panel p-4">
            <div class="text-[13px] font-medium mb-2">Fortune 4 Myth &amp; Legendaries / Run</div>
            <p class="text-[12px] text-[var(--fg-muted)] mb-3.5">
              Across ${esc(lk.fortune4Myth.tracked)}, Fortune 4 raises item legendaries from <span class="font-mono text-[var(--fg)]">${lk.fortune4Myth.itemAugmentsF3}% → ${lk.fortune4Myth.itemAugmentsF4}%</span> (raw: <span class="font-mono text-[var(--fg)]">${lk.fortune4Myth.rawAugmentsF3}% → ${lk.fortune4Myth.rawAugmentsF4}%</span>), far short of doubling.
            </p>
            <div class="space-y-3">
              ${lk.legendariesPerRun
                .map(
                  (r, i) => `
                <div>
                  <div class="flex justify-between text-[12.5px] mb-1">
                    <span class="font-medium text-[var(--fg)]">${esc(r.build)}</span>
                    <span class="font-mono ${i === 2 ? "txt-pos" : "text-[var(--fg)]"}">${r.offered} / run</span>
                  </div>
                  <div class="h-1.5 rounded-full bg-[var(--bg-elev)] overflow-hidden">
                    <div class="h-full rounded-full ${i === 2 ? "bg-emerald-400" : i === 1 ? "bg-[var(--fg-muted)]" : "bg-[var(--fg-dim)]"}" style="width:${(r.offered / 4) * 100}%"></div>
                  </div>
                  <div class="text-[11px] text-[var(--fg-dim)] mt-0.5">${esc(r.note)}</div>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>

      <!-- 4. ELDRITCH & SHOP RNG -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="sec-eldritch">
        <h2 class="text-[14px] font-semibold mb-3">4 · Eldritch Augments &amp; Shop RNG Manipulation</h2>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="panel p-4">
            <div class="text-[13px] font-medium mb-2.5">Impact on Win Rate</div>
            <div class="space-y-2 text-[12.5px] mb-3.5">
              <div class="p-2.5 rounded-md bg-[var(--bg-elev)] border border-[var(--border)]"><span class="txt-pos font-medium">Mixed Eldritch + Positive:</span> <span class="text-[var(--fg-muted)]">${esc(lk.eldritchAugments.mixedAugmentImpact)}</span></div>
              <div class="p-2.5 rounded-md bg-[var(--bg-elev)] border border-[var(--border)]"><span class="txt-amber font-medium">Full Eldritch Curse:</span> <span class="text-[var(--fg-muted)]">${esc(lk.eldritchAugments.fullEldritchImpact)}</span></div>
            </div>
            <table class="min-table">
              <thead><tr><th>Full Eldritch Bought</th><th class="num">Fortune 0</th><th class="num">Fortune 4</th></tr></thead>
              <tbody>
                <tr><td class="text-[var(--fg-muted)]">Per round</td><td class="num font-mono">${lk.eldritchAugments.fortune0vs4PerRound.fortune0}</td><td class="num font-mono">${lk.eldritchAugments.fortune0vs4PerRound.fortune4}</td></tr>
                <tr><td class="text-[var(--fg-muted)]">Per game</td><td class="num font-mono">${lk.eldritchAugments.fortune0vs4PerGame.fortune0}</td><td class="num font-mono">${lk.eldritchAugments.fortune0vs4PerGame.fortune4}</td></tr>
              </tbody>
            </table>
          </div>

          <div class="panel p-4">
            <div class="flex items-baseline justify-between mb-3">
              <div class="text-[13px] font-medium">Recipe Weight Multiplier</div>
              <span class="font-mono text-[11px] text-[var(--fg-dim)]">component holding</span>
            </div>
            <div class="space-y-2.5 mb-3.5">
              ${lk.eldritchAugments.shopRngManipulation.multipliers
                .map(
                  (m) => `
                <div>
                  <div class="flex justify-between text-[12px] mb-1"><span class="text-[var(--fg-muted)]">${esc(m.state)}</span><span class="font-mono text-[var(--fg)]">${m.multiplier}×</span></div>
                  <div class="h-1.5 rounded-full bg-[var(--bg-elev)] overflow-hidden"><div class="h-full rounded-full ${m.multiplier > 1 ? "bg-[var(--fg)]" : "bg-[var(--fg-dim)]"}" style="width:${(m.multiplier / 4.5) * 100}%"></div></div>
                </div>`
                )
                .join("")}
            </div>
            <div class="flex flex-wrap gap-1.5 mb-2">
              ${lk.eldritchAugments.shopRngManipulation.cleanComponentOddsByShop.map((c) => `<span class="tag-muted">${c.shops} shops: ${c.pct}%</span>`).join("")}
            </div>
            <p class="text-[11.5px] text-[var(--fg-dim)]">${esc(lk.eldritchAugments.shopRngManipulation.tip)}</p>
          </div>
        </div>
      </div>

      <!-- 5. REROLLS -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="sec-rerolls">
        <h2 class="text-[14px] font-semibold mb-3">5 · Reroll Cost Formula &amp; Pinning</h2>
        <div class="panel p-4 grid grid-cols-1 lg:grid-cols-2 gap-5 items-center">
          <div>
            <div class="text-[12px] font-mono text-[var(--fg-dim)] mb-2">Old flat base: ${rr.oldBasePrice}g → New scaling base</div>
            ${renderBarSvg(rr.newBasePrices, { valueKey: "price", labelKey: "act", maxVal: 230, suffix: "g", height: 165, hiFn: (_, i) => i === 2 })}
          </div>
          <ul class="space-y-2 text-[12.5px] text-[var(--fg-muted)] list-disc pl-4">
            ${rr.rules.map((r) => `<li>${esc(r)}</li>`).join("")}
          </ul>
        </div>
      </div>

      <!-- 6. DEATH VALUE -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="sec-deaths">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 class="text-[14px] font-semibold">6 · When Is Dying Worth It?</h2>
            <div class="text-[12px] text-[var(--fg-dim)]">Team deaths each objective is worth (dashed line = 1.0 break-even)</div>
          </div>
          <div class="seg-group" id="deathDiffToggle">
            <button class="seg-item ${state.deathMode === "harlequinPK" ? "active" : ""}" data-dm="harlequinPK">Harlequin &amp; Puppet King</button>
            <button class="seg-item ${state.deathMode === "insanity" ? "active" : ""}" data-dm="insanity">Insanity</button>
          </div>
        </div>
        <div class="panel p-4 space-y-3" id="deathBarsMount"></div>
      </div>

      <!-- 7. SPARE LIVES -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="sec-lives">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 class="text-[14px] font-semibold">7 · Boss Survival by Team Spare Lives</h2>
          <div class="flex items-center gap-4 text-[11.5px] font-mono text-[var(--fg-dim)]">
            <span class="inline-flex items-center gap-1.5"><span class="w-3 h-0.5 bg-[var(--fg)] inline-block"></span>Boss 1</span>
            <span class="inline-flex items-center gap-1.5"><span class="w-3 h-0.5 bg-[var(--fg-dim)] inline-block"></span>Boss 2</span>
            <span class="inline-flex items-center gap-1.5"><span class="w-3 h-0.5 bg-red-400 inline-block"></span>Encore</span>
          </div>
        </div>
        <div class="panel p-4">
          ${renderSpareLivesSvg()}
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-3.5 border-t border-[var(--border)] text-[12.5px]">
            <div><span class="txt-pos font-medium">Boss 1 &amp; 2 (3+ lives):</span> <span class="text-[var(--fg-muted)]">${esc(sl.boss1And2Rule)}</span></div>
            <div><span class="txt-neg font-medium">The Encore (&lt;5 lives):</span> <span class="text-[var(--fg-muted)]">${esc(sl.encoreRule)}</span></div>
          </div>
        </div>
      </div>
    `;

    renderDeathBars();
    document.getElementById("deathDiffToggle").addEventListener("click", (e) => {
      const b = e.target.closest(".seg-item");
      if (!b) return;
      state.deathMode = b.dataset.dm;
      document.querySelectorAll("#deathDiffToggle .seg-item").forEach((x) => x.classList.toggle("active", x === b));
      renderDeathBars();
    });
  }

  function renderDeathBars() {
    const mode = state.deathMode;
    const maxDeaths = 2.6;
    const refPct = (1 / maxDeaths) * 100;
    document.getElementById("deathBarsMount").innerHTML = strategy.deathValue.objectives
      .map((o) => {
        const val = mode === "harlequinPK" ? o.harlequinPK : o.insanity;
        const verdict = mode === "harlequinPK" ? o.verdictHPK : o.verdictInsanity;
        const barCls = val >= 1.2 ? "bg-emerald-400/85" : val >= 1.0 ? "bg-amber-400/85" : "bg-red-400/80";
        const txtCls = val >= 1.2 ? "txt-pos" : val >= 1.0 ? "txt-amber" : "txt-neg";
        return `
        <div>
          <div class="flex items-center justify-between text-[12.5px] mb-1">
            <span class="font-medium text-[var(--fg)]">${esc(o.name)} <span class="font-normal text-[var(--fg-dim)] ml-1.5">${esc(verdict)}</span></span>
            <span class="font-mono font-medium ${txtCls}">${val.toFixed(2)}</span>
          </div>
          <div class="h-2.5 rounded-full bg-[var(--bg-elev)] relative overflow-hidden">
            <div class="h-full rounded-full ${barCls}" style="width:${(val / maxDeaths) * 100}%"></div>
            <div class="absolute inset-y-0 border-l border-dashed border-[var(--fg-muted)]" style="left:${refPct}%"></div>
          </div>
        </div>`;
      })
      .join("");
  }

  // ==================== SIDEBAR QUICK SEARCH ====================
  const searchInput = document.getElementById("sidebarSearch");
  const searchDrop = document.getElementById("globalSearchResults");

  function buildSearchIndex() {
    const idx = [];
    for (const h of heroes) {
      idx.push({ type: "Hero", title: h.name, search: h.name, sub: `${h.winRate}% · ${h.totalGames}`, portrait: h.portrait, action: () => openHeroDetail(h.slug, "overview") });
    }
    for (const raw of Object.values(itemsMap)) {
      if (raw.category === "component" && !raw.recipes?.length) continue;
      const it = locItem(raw);
      const badge = raw.category === "antique" ? t("antiqueTag") : raw.category === "shop" ? t("shopItemTag") : t("craftableTag");
      const ukNm = uk.items?.[raw.id]?.name || "";
      idx.push({
        type: badge,
        title: it.name,
        search: `${raw.name} ${ukNm} ${it.name}`,
        sub: `${raw.cost ? `${raw.cost.toLocaleString()}g · ` : ""}${raw.antiqueHeroes.length ? `${raw.antiqueHeroes.length} ${t("heroesUnit")}` : raw.shopHeroes.length ? `${raw.shopHeroes.length} ${t("heroesUnit")}` : badge}`,
        icon: raw.icon,
        isRect: true,
        action: () => openItemDetail("item", raw.id),
      });
    }
    for (const rawS of Object.values(souvenirsMap)) {
      const s = locSouv(rawS);
      const ukNm = uk.souvenirs?.[rawS.id]?.name || "";
      const ex = rawS.exclusiveHero && heroBySlug[rawS.exclusiveHero] ? `Exclusive · ${heroBySlug[rawS.exclusiveHero].name}` : `${rawS.coreHeroes.length} core · ${rawS.flexHeroes.length} flex`;
      idx.push({
        type: t("souvenirTag"),
        title: s.name,
        search: `${rawS.name} ${ukNm} ${s.name}`,
        sub: ex,
        icon: rawS.icon,
        action: () => openItemDetail("souvenir", rawS.id),
      });
    }
    for (const rawA of Object.values(augmentsMap)) {
      const a = locAug(rawA);
      const ukNm = uk.augments?.[rawA.id]?.name || "";
      const ukAb = uk.augments?.[rawA.id]?.ability || "";
      const h = heroBySlug[rawA.heroSlug];
      idx.push({
        type: "Augment",
        title: `${a.name} (${a.ability})`,
        search: `${rawA.name} ${rawA.ability} ${ukNm} ${ukAb} ${h ? h.name : ""}`,
        sub: `${h ? h.name : rawA.heroSlug} · ${a.description}`,
        icon: rawA.icon,
        action: () => openItemDetail("augment", rawA.id),
      });
    }
    for (const npc of Object.keys(heroes[0].npcs)) {
      idx.push({
        type: "NPC",
        title: npc,
        search: npc,
        sub: "31-hero matrix",
        action: () => {
          state.explorerMode = "npcs";
          state.explorerNpc = npc;
          document.querySelectorAll("#explorerModeToggle .seg-item").forEach((x) => x.classList.toggle("active", x.dataset.mode === "npcs"));
          setTab("explorer");
          renderExplorer();
        },
      });
    }
    return idx;
  }

  let searchIndex = buildSearchIndex();

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      searchDrop.classList.add("hidden");
      return;
    }
    const matches = searchIndex
      .filter((it) => (it.search || it.title).toLowerCase().includes(q) || it.sub.toLowerCase().includes(q))
      .slice(0, 10);
    if (!matches.length) {
      searchDrop.innerHTML = `<div class="px-2.5 py-2 text-[12px] text-[var(--fg-dim)]">No matches</div>`;
    } else {
      searchDrop.innerHTML = matches
        .map(
          (m, i) => `
        <button class="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--bg-hover)] text-left cursor-pointer" data-sidx="${i}">
          <span class="flex items-center gap-2 min-w-0">
            ${
              m.portrait
                ? `<img src="${esc(m.portrait)}" alt="" class="w-7 h-4 rounded-[3px] object-cover border border-[var(--border)] shrink-0" />`
                : m.icon
                ? `<img src="${esc(m.icon)}" alt="" class="${m.isRect ? "w-7 h-5 rounded-[3px]" : "w-5 h-5 rounded-full"} object-cover border border-[var(--border-strong)] shrink-0" />`
                : ""
            }
            <span class="min-w-0">
              <div class="text-[12.5px] font-medium text-[var(--fg)] truncate">${esc(m.title)}</div>
              <div class="text-[10.5px] text-[var(--fg-dim)] truncate">${esc(m.sub)}</div>
            </span>
          </span>
          <span class="text-[10px] font-mono text-[var(--fg-dim)] shrink-0">${esc(m.type)}</span>
        </button>`
        )
        .join("");
      searchDrop.querySelectorAll("[data-sidx]").forEach((el) => {
        el.addEventListener("click", () => {
          matches[Number(el.dataset.sidx)].action();
          searchDrop.classList.add("hidden");
          searchInput.value = "";
        });
      });
    }
    searchDrop.classList.remove("hidden");
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#sidebarSearch") && !e.target.closest("#globalSearchResults")) searchDrop.classList.add("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "SELECT") {
      e.preventDefault();
      openMobileSidebar();
      searchInput.focus();
    } else if (e.key === "Escape") {
      closeLightbox();
      searchDrop.classList.add("hidden");
    } else if (!lightboxEl.classList.contains("hidden")) {
      if (e.key === "ArrowLeft") document.getElementById("lbPrev").click();
      if (e.key === "ArrowRight") document.getElementById("lbNext").click();
    }
  });

  // ==================== TAB 6: GUIDES & META BUILDS ====================
  function renderGuides() {
    const mount = document.getElementById("guidesContent");
    if (!mount || !guides || !guides.bossGuide) return;

    const sevBadge = (sev) =>
      sev === "critical" ? `<span class="tag-neg">CRITICAL</span>` : sev === "tip" ? `<span class="tag-pos">TIP</span>` : `<span class="tag-muted">INFO</span>`;

    const roles = ["all", "Caster", "Physical Carry", "Tank"];
    const filteredRecipes = guides.antiquesGuide.recipes.filter(
      (r) => state.guideAntiqueRole === "all" || r.role.toLowerCase().includes(state.guideAntiqueRole.toLowerCase())
    );

    const hgEntries = Object.entries(guides.heroGuides || {})
      .map(([slug, g]) => ({ hero: heroBySlug[slug], slug, ...g }))
      .filter((x) => x.hero)
      .filter((x) => {
        const q = state.guideHeroQuery.trim().toLowerCase();
        if (!q) return true;
        return (
          x.hero.name.toLowerCase().includes(q) ||
          x.buildName.toLowerCase().includes(q) ||
          x.role.toLowerCase().includes(q) ||
          x.coreItems.some((it) => it.toLowerCase().includes(q)) ||
          x.tips.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.hero.winRate - a.hero.winRate);

    mount.innerHTML = `
      <!-- 1. BOSS & ENCORE -->
      <div class="strat-section" id="g-boss">
        <div class="mb-3">
          <h2 class="text-[14px] font-semibold">1 · ${esc(guides.bossGuide.title)}</h2>
          <p class="text-[12px] text-[var(--fg-dim)]">${esc(guides.bossGuide.subtitle)}</p>
        </div>
        <div class="panel divide-y divide-[var(--border)]">
          ${guides.bossGuide.mechanics
            .map(
              (m) => `
            <div class="p-4 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4">
              <div class="shrink-0 pt-0.5">${sevBadge(m.severity)}</div>
              <div>
                <div class="text-[13px] font-medium text-[var(--fg)] mb-0.5">${esc(m.title)}</div>
                <p class="text-[12.5px] text-[var(--fg-muted)] leading-relaxed">${esc(m.detail)}</p>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <!-- 2. RUN PLAYBOOK -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="g-playbook">
        <h2 class="text-[14px] font-semibold mb-3">2 · Run &amp; Economy Playbook</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${guides.runPlaybook
            .map(
              (p) => `
            <div class="panel p-4">
              <div class="text-[10.5px] font-mono uppercase tracking-wider text-[var(--fg-dim)] mb-1">${esc(p.phase)}</div>
              <div class="text-[13.5px] font-medium text-[var(--fg)] mb-1">${esc(p.title)}</div>
              <p class="text-[12.5px] text-[var(--fg-muted)] leading-relaxed">${esc(p.detail)}</p>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <!-- 3. ANTIQUES RECIPES -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="g-antiques">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 class="text-[14px] font-semibold">3 · Antiques Crafting &amp; Achievement Guide</h2>
            <p class="text-[12px] text-[var(--fg-dim)]">${esc(guides.antiquesGuide.summary)}</p>
          </div>
          <div class="seg-group" id="guideAntiqueFilter">
            ${roles.map((r) => `<button class="seg-item ${state.guideAntiqueRole === r ? "active" : ""}" data-role="${esc(r)}">${r === "all" ? "All" : esc(r)}</button>`).join("")}
          </div>
        </div>
        <div class="overflow-x-auto panel">
          <table class="min-table">
            <thead><tr><th>Antique</th><th>Role</th><th>Recipe</th><th>Key Effect</th></tr></thead>
            <tbody>
              ${filteredRecipes
                .map(
                  (r) => `
                <tr>
                  <td class="font-medium text-[var(--fg)] whitespace-nowrap">${esc(r.name)}</td>
                  <td class="whitespace-nowrap"><span class="tag-muted">${esc(r.role)}</span></td>
                  <td class="font-mono text-[12px] text-[var(--fg-muted)] whitespace-nowrap">${esc(r.recipe)}</td>
                  <td class="text-[var(--fg-muted)]">${esc(r.effect)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 4. TEAM COMPS -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="g-comps">
        <h2 class="text-[14px] font-semibold mb-3">4 · Recommended 4-Player Team Compositions</h2>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-3">
          ${guides.teamComps
            .map(
              (tc) => `
            <div class="panel p-4 flex flex-col gap-3">
              <div class="text-[13.5px] font-semibold text-[var(--fg)]">${esc(tc.name)}</div>
              <div class="grid grid-cols-2 gap-1.5">
                ${tc.heroes
                  .map((hn) => {
                    const h = heroByName[hn];
                    return h
                      ? `<button class="flex items-center gap-2 px-2 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-elev)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] transition-colors text-left cursor-pointer" data-guide-hero="${esc(h.slug)}">
                          <img src="${esc(h.portrait)}" alt="" class="w-7 h-4 rounded-[3px] object-cover border border-[var(--border)] shrink-0" />
                          <span class="text-[12px] font-medium text-[var(--fg)] truncate">${esc(h.name)}</span>
                        </button>`
                      : `<span class="tag-muted">${esc(hn)}</span>`;
                  })
                  .join("")}
              </div>
              <p class="text-[12px] text-[var(--fg-muted)] leading-relaxed">${esc(tc.why)}</p>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <!-- 5. TOP HERO BUILDS -->
      <div class="strat-section pt-6 border-t border-[var(--border)]" id="g-builds">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 class="text-[14px] font-semibold">5 · Community Top Hero Builds (${Object.keys(guides.heroGuides || {}).length} Featured Heroes)</h2>
            <p class="text-[12px] text-[var(--fg-dim)]">Meta builds &amp; tips paired with each hero's full statistical cheat sheet</p>
          </div>
          <input type="search" id="guideHeroFilter" value="${esc(state.guideHeroQuery)}" placeholder="Filter hero, item, build..." class="h-8 w-56 px-2.5 text-[12.5px] bg-[var(--bg-elev)] border border-[var(--border)] rounded-md text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none focus:border-[var(--border-strong)]" />
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          ${hgEntries
            .map((g) => {
              const h = g.hero;
              const topS = h.startingSouvenirs[0];
              return `
              <div class="panel p-4 flex flex-col justify-between gap-3">
                <div>
                  <div class="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--border)]">
                    <button class="flex items-center gap-2.5 text-left group cursor-pointer" data-guide-hero="${esc(h.slug)}">
                      <img src="${esc(h.portrait)}" alt="${esc(h.name)}" class="w-11 h-6 rounded-[4px] object-cover border border-[var(--border)] shrink-0" loading="lazy" />
                      <div>
                        <div class="text-[13.5px] font-semibold text-[var(--fg)] group-hover:underline">${esc(h.name)}</div>
                        <div class="text-[11px] text-[var(--fg-dim)]">${esc(g.role)}</div>
                      </div>
                    </button>
                    <div class="text-right font-mono">
                      <div class="text-[14px] ${wrCls(h.winRate)}">${h.winRate}%</div>
                      <div class="text-[10.5px]">${deltaHtml(h.winRateDelta)}</div>
                    </div>
                  </div>
                  <div class="text-[13px] font-medium text-[var(--fg)] mb-2">${esc(g.buildName)}</div>
                  <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
                    ${g.coreItems.map((it) => `<span class="tag-muted !text-[var(--fg)]">${esc(it)}</span>`).join("")}
                  </div>
                  ${
                    topS
                      ? `<div class="flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)] mb-2.5">
                          <span class="text-[var(--fg-dim)] font-mono">#1 Data Souvenir:</span>
                          ${souvLinkHtml(topS.name, { imgCls: "w-4.5 h-4.5", extra: ` <span class="font-mono txt-pos">${topS.overall}%</span>` })}
                        </div>`
                      : ""
                  }
                  <ul class="space-y-1.5 text-[12px] text-[var(--fg-muted)] list-disc pl-4 leading-relaxed">
                    ${g.tips.map((t) => `<li>${esc(t)}</li>`).join("")}
                  </ul>
                </div>
                <div class="pt-2 border-t border-[var(--border)] flex justify-end">
                  <button class="text-[12px] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer" data-guide-hero="${esc(h.slug)}">Open full cheat sheet →</button>
                </div>
              </div>`;
            })
            .join("")}
        </div>
      </div>
    `;

    document.getElementById("guideAntiqueFilter").addEventListener("click", (e) => {
      const b = e.target.closest("[data-role]");
      if (!b) return;
      state.guideAntiqueRole = b.dataset.role;
      renderGuides();
    });
    const gf = document.getElementById("guideHeroFilter");
    gf.addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      state.guideHeroQuery = e.target.value;
      renderGuides();
      const nextInput = document.getElementById("guideHeroFilter");
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });
    mount.querySelectorAll("[data-guide-hero]").forEach((el) => {
      el.addEventListener("click", () => openHeroDetail(el.dataset.guideHero, "overview"));
    });
  }

  // ==================== HOVER POPOVER & ITEM DETAIL PAGES ====================
  const popoverEl = document.getElementById("hoverPopover");
  let activePopoverKey = null;

  function renderRarityRowHtml(ef) {
    const cls = ["rar-common", "rar-uncommon", "rar-rare", "rar-legendary"];
    const lbls = ["C", "U", "R", "L"];
    const pills = ef.tiers
      .map((t, i) => (t ? `<span class="${cls[i]} font-mono">${lbls[i]}: ${esc(t)}</span>` : ""))
      .filter(Boolean)
      .join(` <span class="text-[var(--fg-dim)] opacity-40">/</span> `);
    return `<div class="flex flex-col gap-0.5"><div class="text-[11px] text-[var(--fg-dim)]">${esc(ef.stat)}</div><div class="text-[11.5px]">${pills || esc(ef.summary)}</div></div>`;
  }

  function buildPopoverHtml(type, id) {
    const rawEnt = getEntity(type, id);
    if (!rawEnt) return null;

    if (type === "item") {
      const it = locItem(rawEnt);
      const catLbl =
        rawEnt.category === "antique"
          ? t("antiqueTag")
          : rawEnt.category === "shop"
          ? t("shopItemTag")
          : rawEnt.category === "craftable"
          ? t("craftableTag")
          : t("componentTag");
      const heroCnt = rawEnt.antiqueHeroes?.length || rawEnt.shopHeroes?.length || 0;
      const firstPath = rawEnt.recipes && rawEnt.recipes[0];
      const recLine = firstPath
        ? firstPath.map((cid) => locItem(itemsMap[cid])?.name || cid).join(" + ") + (rawEnt.recipeCost ? ` + ${t("recipeScroll")} (${rawEnt.recipeCost}g)` : "")
        : "";
      return `
        <div class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--border)]">
          <div class="flex items-center gap-2.5 min-w-0">
            ${rawEnt.icon ? `<img src="${esc(rawEnt.icon)}" alt="" class="w-10 h-7 rounded-[4px] object-cover border border-[var(--border-strong)] shrink-0" />` : ""}
            <div class="min-w-0">
              <div class="text-[13px] font-semibold text-[var(--fg)] truncate">${esc(it.name)}</div>
              <div class="text-[10.5px] font-mono text-[var(--fg-dim)]">${esc(catLbl)}${rawEnt.cooldown ? ` · CD ${esc(rawEnt.cooldown)}s` : ""}${rawEnt.manaCost ? ` · MP ${esc(rawEnt.manaCost)}` : ""}</div>
            </div>
          </div>
          ${rawEnt.cost ? `<span class="font-mono text-[12px] gold-txt shrink-0">${rawEnt.cost.toLocaleString()}g</span>` : ""}
        </div>
        ${
          it.modeOverrides && it.modeOverrides.length
            ? `<div class="flex flex-wrap gap-1 mb-2">${it.modeOverrides.map((ov) => `<span class="tag-amber !text-[10px]">${esc(ov)}</span>`).join("")}</div>`
            : ""
        }
        ${it.description ? `<div class="text-[12px] text-[var(--fg-muted)] leading-relaxed whitespace-pre-line mb-2 line-clamp-5">${esc(it.description)}</div>` : ""}
        ${
          it.stats && it.stats.length
            ? `<div class="flex flex-wrap gap-1 mb-2">${it.stats.slice(0, 6).map((st) => `<span class="tag-muted">${esc(st.label)}: <strong class="text-[var(--fg)] ml-1">${esc(st.value)}</strong></span>`).join("")}</div>`
            : ""
        }
        ${recLine ? `<div class="text-[11px] font-mono text-[var(--fg-dim)] mb-2"><span class="text-[var(--fg-muted)]">${esc(t("craftingRecipe"))}:</span> ${esc(recLine)}</div>` : ""}
        <div class="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[10.5px] font-mono text-[var(--fg-dim)]">
          <span>${heroCnt ? `${heroCnt} ${esc(t("heroesUnit"))}` : esc(catLbl)}</span>
          <span class="text-[var(--fg-muted)]">${esc(t("clickRecipeHeroes"))}</span>
        </div>`;
    }

    if (type === "souvenir") {
      const ent = locSouv(rawEnt);
      const exHero = rawEnt.exclusiveHero ? heroBySlug[rawEnt.exclusiveHero] : null;
      const scope = exHero ? `Exclusive · ${exHero.name}` : `${rawEnt.coreHeroes.length} core · ${rawEnt.flexHeroes.length} flex`;
      return `
        <div class="flex items-center gap-2.5 pb-2 mb-2 border-b border-[var(--border)]">
          ${rawEnt.icon ? `<img src="${esc(rawEnt.icon)}" alt="" class="w-9 h-9 rounded-full object-cover border border-[var(--border-strong)] shrink-0" />` : ""}
          <div class="min-w-0">
            <div class="text-[13px] font-semibold text-[var(--fg)] truncate">${esc(ent.name)}</div>
            <div class="text-[10.5px] font-mono text-[var(--fg-dim)]">${esc(scope)} · ${esc(rawEnt.behavior)}</div>
          </div>
        </div>
        <div class="text-[12px] text-[var(--fg-muted)] leading-relaxed whitespace-pre-line mb-2.5">${esc(ent.description || "No in-game description.")}</div>
        ${
          ent.stats && ent.stats.length
            ? `<div class="flex flex-wrap gap-1.5 mb-2.5">${ent.stats.slice(0, 6).map((st) => `<span class="tag-muted">${esc(st.label)}: <strong class="text-[var(--fg)] ml-1">${esc(st.value)}</strong></span>`).join("")}</div>`
            : ""
        }
        <div class="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[10.5px] font-mono text-[var(--fg-dim)]">
          <span>${rawEnt.souvenirAugments.length} ${esc(t("souvAugUnit"))}</span>
          <span class="text-[var(--fg-muted)]">${esc(t("clickDetails"))}</span>
        </div>`;
    }

    if (type === "augment" || type === "saugment") {
      const isSaug = type === "saugment";
      const ent = isSaug ? locSaug(rawEnt) : locAug(rawEnt);
      const h = !isSaug && rawEnt.heroSlug ? heroBySlug[rawEnt.heroSlug] : null;
      const parentSouv = isSaug ? locSouv(souvenirsMap[rawEnt.targetRelic]) : null;
      const subtitle = isSaug
        ? `${t("souvAugTag")} · ${parentSouv ? parentSouv.name : rawEnt.souvenirName || ""}`
        : `${h ? h.name : rawEnt.heroSlug} · ${ent.ability}`;
      return `
        <div class="flex items-center gap-2.5 pb-2 mb-2 border-b border-[var(--border)]">
          ${rawEnt.icon ? `<img src="${esc(rawEnt.icon)}" alt="" class="w-9 h-9 rounded-full object-cover border border-[var(--border-strong)] shrink-0" />` : ""}
          <div class="min-w-0">
            <div class="text-[13px] font-semibold text-[var(--fg)] truncate">${esc(ent.name)}</div>
            <div class="text-[10.5px] font-mono text-[var(--fg-dim)] truncate">${esc(subtitle)}</div>
          </div>
        </div>
        <div class="space-y-2 mb-2.5">
          ${(ent.effects || []).map(renderRarityRowHtml).join("")}
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[10.5px] font-mono text-[var(--fg-dim)]">
          <span>${rawEnt.slideStats ? `Top 5 · ${rawEnt.slideStats.overall}% WR` : `${t("rarC")} / ${t("rarU")} / ${t("rarR")} / ${t("rarL")}`}</span>
          <span class="text-[var(--fg-muted)]">${esc(t("clickDetails"))}</span>
        </div>`;
    }
    return null;
  }

  function positionPopover(e) {
    const pad = 14;
    const rect = popoverEl.getBoundingClientRect();
    let x = e.clientX + 16;
    let y = e.clientY + 16;
    if (x + rect.width > window.innerWidth - pad) x = Math.max(pad, e.clientX - rect.width - 14);
    if (y + rect.height > window.innerHeight - pad) y = Math.max(pad, window.innerHeight - rect.height - pad);
    popoverEl.style.left = `${x}px`;
    popoverEl.style.top = `${y}px`;
  }

  function hidePopover() {
    activePopoverKey = null;
    popoverEl.classList.add("hidden");
  }

  document.addEventListener("mouseover", (e) => {
    const el = e.target.closest("[data-entity-type]");
    if (!el) return;
    const key = `${el.dataset.entityType}::${el.dataset.entityId}`;
    if (key !== activePopoverKey) {
      const html = buildPopoverHtml(el.dataset.entityType, el.dataset.entityId);
      if (!html) return;
      activePopoverKey = key;
      popoverEl.innerHTML = html;
      popoverEl.classList.remove("hidden");
    }
    positionPopover(e);
  });

  document.addEventListener("mousemove", (e) => {
    if (!activePopoverKey) return;
    if (!e.target.closest("[data-entity-type]")) {
      hidePopover();
      return;
    }
    positionPopover(e);
  });

  document.addEventListener("mouseout", (e) => {
    if (!activePopoverKey) return;
    const from = e.target.closest("[data-entity-type]");
    const to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("[data-entity-type]") : null;
    if (from && from !== to) hidePopover();
  });

  window.addEventListener("scroll", hidePopover, { passive: true });

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-entity-type]");
    if (!el) return;
    e.stopPropagation();
    hidePopover();
    openItemDetail(el.dataset.entityType, el.dataset.entityId);
  });

  function openItemDetail(type, id) {
    if (state.activeTab !== "item-detail") {
      state.returnView = {
        tab: state.activeTab,
        heroSlug: state.selectedHeroSlug,
        heroSubtab: state.heroSubtab,
      };
    }
    state.itemDetail = { type, id };
    setTab("item-detail", { keepDetail: true });
    renderItemDetail();
  }

  function goBackFromItemDetail() {
    const rv = state.returnView;
    state.itemDetail = null;
    if (rv && rv.tab === "heroes" && rv.heroSlug) {
      openHeroDetail(rv.heroSlug, rv.heroSubtab || "overview");
    } else if (rv && rv.tab) {
      setTab(rv.tab);
    } else {
      setTab("overview");
    }
  }

  function renderItemDetail() {
    const mount = document.getElementById("itemDetailMount");
    if (!state.itemDetail) return;
    const { type, id } = state.itemDetail;
    const rawEnt = getEntity(type, id);
    if (!rawEnt) {
      mount.innerHTML = `<div class="panel p-5 text-[var(--fg-dim)]">Item details not found.</div>`;
      return;
    }

    const heroChip = (slug) => {
      const h = heroBySlug[slug];
      if (!h) return "";
      return `<button class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-elev)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] transition-colors cursor-pointer" data-detail-hero="${esc(h.slug)}">
        <img src="${esc(h.portrait)}" alt="" class="w-6 h-3.5 rounded-[2px] object-cover border border-[var(--border)]" />
        <span class="text-[12px] text-[var(--fg)]">${esc(h.name)}</span>
      </button>`;
    };

    if (type === "item") {
      const it = locItem(rawEnt);
      const catLbl =
        rawEnt.category === "antique"
          ? t("antiqueTag")
          : rawEnt.category === "shop"
          ? t("shopItemTag")
          : rawEnt.category === "craftable"
          ? t("craftableTag")
          : t("componentTag");

      // Collect sub-recipes for any component used in this item's recipes
      const subCompIds = [];
      const seenSub = new Set();
      for (const path of rawEnt.recipes || []) {
        for (const cid of path) {
          if (!seenSub.has(cid) && itemsMap[cid]?.recipes?.length) {
            seenSub.add(cid);
            subCompIds.push(cid);
          }
        }
      }

      mount.innerHTML = `
        <div class="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-[var(--border)]">
          <div class="flex items-center gap-4">
            ${rawEnt.icon ? `<img src="${esc(rawEnt.icon)}" alt="${esc(it.name)}" class="w-16 h-12 rounded-md object-cover border border-[var(--border-strong)] shrink-0" />` : ""}
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="${rawEnt.category === "antique" ? "tag-amber" : "tag-muted"}">${esc(catLbl)}</span>
                ${rawEnt.cost ? `<span class="tag-muted font-mono gold-txt">${rawEnt.cost.toLocaleString()}g</span>` : ""}
                ${rawEnt.cooldown ? `<span class="tag-muted font-mono">CD ${esc(rawEnt.cooldown)}s</span>` : ""}
                ${rawEnt.manaCost ? `<span class="tag-muted font-mono">MP ${esc(rawEnt.manaCost)}</span>` : ""}
              </div>
              <h1 class="text-[22px] font-semibold tracking-tight text-[var(--fg)]">${esc(it.name)}</h1>
            </div>
          </div>
          <button id="detailBackBtn" class="btn-outline">${esc(t("back"))}</button>
        </div>

        ${
          it.modeOverrides && it.modeOverrides.length
            ? `<div class="panel p-3.5 mb-5 border-amber-400/35 bg-amber-500/5 flex flex-wrap items-center gap-2">
                <span class="text-[11px] font-mono uppercase tracking-wider txt-amber font-semibold">${esc(t("modeOverrides"))}:</span>
                ${it.modeOverrides.map((ov) => `<span class="tag-amber">${esc(ov)}</span>`).join("")}
              </div>`
            : ""
        }

        ${
          rawEnt.recipes && rawEnt.recipes.length
            ? `<div class="panel p-4 mb-6 space-y-3">
                <div class="flex items-baseline justify-between">
                  <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">${esc(t("craftingRecipe"))}</div>
                  ${rawEnt.cost ? `<span class="text-[11.5px] font-mono text-[var(--fg-dim)]">${esc(t("totalCost"))}: <strong class="gold-txt">${rawEnt.cost.toLocaleString()}g</strong></span>` : ""}
                </div>
                <div class="space-y-2">
                  ${recipeStripHtml(rawEnt, { maxPaths: 6, compact: false })}
                </div>
                ${
                  subCompIds.length
                    ? `<div class="pt-3 border-t border-[var(--border)] space-y-2">
                        <div class="text-[10.5px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">${esc(t("subRecipes"))}</div>
                        ${subCompIds
                          .map(
                            (cid) => `
                          <div class="flex flex-wrap items-center gap-2 text-[12px]">
                            ${itemChipHtml(cid, { compact: false })}
                            <span class="font-mono text-[var(--fg-dim)]">=</span>
                            <div class="flex flex-wrap items-center gap-1.5">${recipeStripHtml(itemsMap[cid], { maxPaths: 3, compact: true })}</div>
                          </div>`
                          )
                          .join("")}
                      </div>`
                    : ""
                }
              </div>`
            : ""
        }

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
          <div class="lg:col-span-7 panel p-4 space-y-3">
            <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">${esc(t("officialDesc"))}</div>
            <p class="text-[13.5px] text-[var(--fg)] leading-relaxed whitespace-pre-line">${esc(it.description || "—")}</p>
            ${
              it.notes && it.notes.length
                ? `<div class="pt-3 border-t border-[var(--border)] space-y-1.5">
                    <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">${esc(t("notes"))}</div>
                    ${it.notes.map((n) => `<p class="text-[12px] text-[var(--fg-muted)]">• ${esc(n)}</p>`).join("")}
                  </div>`
                : ""
            }
          </div>

          <div class="lg:col-span-5 panel p-4">
            <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)] mb-2.5">${esc(t("inGameStats"))}</div>
            ${
              it.stats && it.stats.length
                ? `<table class="min-table"><tbody>${it.stats.map((st) => `<tr><td class="text-[var(--fg-dim)]">${esc(st.label)}</td><td class="num font-mono text-[var(--fg)] font-medium">${esc(st.value)}</td></tr>`).join("")}</tbody></table>`
                : `<div class="text-[12px] text-[var(--fg-dim)]">—</div>`
            }
          </div>
        </div>

        ${
          rawEnt.buildsInto && rawEnt.buildsInto.length
            ? `<div class="panel p-4 mb-6">
                <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)] mb-2.5">${esc(t("buildsInto"))} (${rawEnt.buildsInto.length})</div>
                <div class="flex flex-wrap gap-2">
                  ${rawEnt.buildsInto.map((bid) => itemChipHtml(bid, { compact: false })).join("")}
                </div>
              </div>`
            : ""
        }

        ${
          rawEnt.antiqueHeroes?.length || rawEnt.shopHeroes?.length
            ? `<div class="panel p-4 space-y-4">
                ${
                  rawEnt.antiqueHeroes?.length
                    ? `<div>
                        <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)] mb-2">${esc(t("whoCanGet"))} · ${esc(t("antiquePoolLbl"))} (${rawEnt.antiqueHeroes.length} ${esc(t("heroesUnit"))})</div>
                        <div class="flex flex-wrap gap-1.5">${rawEnt.antiqueHeroes.map(heroChip).join("")}</div>
                      </div>`
                    : ""
                }
                ${
                  rawEnt.shopHeroes?.length
                    ? `<div class="${rawEnt.antiqueHeroes?.length ? "pt-3 border-t border-[var(--border)]" : ""}">
                        <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)] mb-2">${esc(t("whoCanGet"))} · ${esc(t("shopPoolLbl"))} (${rawEnt.shopHeroes.length} ${esc(t("heroesUnit"))})</div>
                        <div class="flex flex-wrap gap-1.5">${rawEnt.shopHeroes.map(heroChip).join("")}</div>
                      </div>`
                    : ""
                }
              </div>`
            : ""
        }
      `;
    } else if (type === "souvenir") {
      const ent = locSouv(rawEnt);
      const exHero = rawEnt.exclusiveHero ? heroBySlug[rawEnt.exclusiveHero] : null;
      // Find all Top 5 souvenir pairs across all 31 heroes containing this souvenir
      const pairsWith = [];
      for (const h of heroes) {
        for (const p of h.topSouvenirPairs) {
          if (p.souvenir1.toLowerCase() === rawEnt.name.toLowerCase() || p.souvenir2.toLowerCase() === rawEnt.name.toLowerCase()) {
            const partner = p.souvenir1.toLowerCase() === rawEnt.name.toLowerCase() ? p.souvenir2 : p.souvenir1;
            pairsWith.push({ hero: h, partner, ...p });
          }
        }
      }
      pairsWith.sort((a, b) => (b.overall || 0) - (a.overall || 0));

      mount.innerHTML = `
        <div class="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-[var(--border)]">
          <div class="flex items-center gap-4">
            ${rawEnt.icon ? `<img src="${esc(rawEnt.icon)}" alt="${esc(ent.name)}" class="w-14 h-14 rounded-full object-cover border border-[var(--border-strong)] shrink-0" />` : ""}
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="tag-muted">${esc(t("souvenirTag"))}</span>
                <span class="tag-muted">${esc(rawEnt.behavior)}</span>
                ${exHero ? `<button class="tag-pos cursor-pointer" data-detail-hero="${esc(exHero.slug)}">Exclusive · ${esc(exHero.name)}</button>` : `<span class="tag-muted">Shared · ${rawEnt.coreHeroes.length} core / ${rawEnt.flexHeroes.length} flex</span>`}
              </div>
              <h1 class="text-[22px] font-semibold tracking-tight text-[var(--fg)]">${esc(ent.name)}</h1>
            </div>
          </div>
          <button id="detailBackBtn" class="btn-outline">${esc(t("back"))}</button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-7">
          <div class="lg:col-span-7 panel p-4 space-y-3">
            <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">${esc(t("officialDesc"))}</div>
            <p class="text-[13.5px] text-[var(--fg)] leading-relaxed whitespace-pre-line">${esc(ent.description || "No description available.")}</p>
            ${
              ent.notes && ent.notes.length
                ? `<div class="pt-3 border-t border-[var(--border)] space-y-1.5">
                    <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)]">${esc(t("notes"))}</div>
                    ${ent.notes.map((n) => `<p class="text-[12px] text-[var(--fg-muted)]">• ${esc(n)}</p>`).join("")}
                  </div>`
                : ""
            }
          </div>

          <div class="lg:col-span-5 panel p-4">
            <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)] mb-2.5">${esc(t("inGameStats"))}</div>
            ${
              ent.stats && ent.stats.length
                ? `<table class="min-table"><tbody>${ent.stats.map((st) => `<tr><td class="text-[var(--fg-dim)]">${esc(st.label)}</td><td class="num font-mono text-[var(--fg)] font-medium">${esc(st.value)}</td></tr>`).join("")}</tbody></table>`
                : `<div class="text-[12px] text-[var(--fg-dim)]">Values embedded in description above.</div>`
            }
          </div>
        </div>

        ${
          rawEnt.souvenirAugments && rawEnt.souvenirAugments.length
            ? `<div class="mb-7">
                <h2 class="text-[14px] font-semibold mb-2.5">${esc(t("souvAugTag"))} (${rawEnt.souvenirAugments.length})</h2>
                <div class="overflow-x-auto panel">
                  <table class="min-table">
                    <thead><tr><th>Augment</th><th>${esc(t("modifiedStat"))}</th><th class="num rar-common">${esc(t("rarC"))}</th><th class="num rar-uncommon">${esc(t("rarU"))}</th><th class="num rar-rare">${esc(t("rarR"))}</th><th class="num rar-legendary">${esc(t("rarL"))}</th></tr></thead>
                    <tbody>
                      ${rawEnt.souvenirAugments
                        .flatMap((rawSa) => {
                          const sa = locSaug(rawSa);
                          return sa.effects.map(
                            (ef, idx) => `
                            <tr class="clickable" data-entity-type="saugment" data-entity-id="${esc(rawSa.id)}">
                              <td class="font-medium text-[var(--fg)]">${idx === 0 ? esc(sa.name) : ""}</td>
                              <td class="text-[var(--fg-muted)]">${esc(ef.stat)}</td>
                              <td class="num font-mono rar-common">${esc(ef.tiers[0] || "—")}</td>
                              <td class="num font-mono rar-uncommon">${esc(ef.tiers[1] || "—")}</td>
                              <td class="num font-mono rar-rare">${esc(ef.tiers[2] || "—")}</td>
                              <td class="num font-mono rar-legendary">${esc(ef.tiers[3] || "—")}</td>
                            </tr>`
                          );
                        })
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>`
            : ""
        }

        ${
          rawEnt.heroStats && rawEnt.heroStats.length
            ? `<div class="mb-7">
                <h2 class="text-[14px] font-semibold mb-2.5">Win-Rate Performance Across Heroes (Top 12 Appearances)</h2>
                <div class="overflow-x-auto panel">
                  <table class="min-table">
                    <thead><tr><th>Hero</th><th class="num">Rank</th><th class="num">Runs</th><th class="num">Overall</th><th class="num">Δ</th><th class="num">Harlequin+</th><th>Augment to Chase</th></tr></thead>
                    <tbody>
                      ${rawEnt.heroStats
                        .map((hs) => {
                          const h = heroBySlug[hs.heroSlug];
                          return `
                          <tr class="clickable" data-detail-hero="${esc(hs.heroSlug)}">
                            <td><div class="flex items-center gap-2 whitespace-nowrap">${h ? `<img src="${esc(h.portrait)}" alt="" class="w-8 h-4.5 rounded-[3px] object-cover border border-[var(--border)]" />` : ""}<span class="font-medium text-[var(--fg)]">${esc(hs.heroName)}</span></div></td>
                            <td class="num text-[var(--fg-dim)]">#${hs.rank}</td>
                            <td class="num text-[var(--fg-dim)]">${hs.runs.toLocaleString()}</td>
                            <td class="num">${pctHtml(hs.overall)}</td>
                            <td class="num">${deltaHtml(hs.overallDelta)}</td>
                            <td class="num">${pctHtml(hs.harlequin)}</td>
                            <td>${abilityAugLinkHtml(hs.heroSlug, hs.augmentToChase, { imgCls: "w-4.5 h-4.5" })}</td>
                          </tr>`;
                        })
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>`
            : ""
        }

        ${
          pairsWith.length
            ? `<div class="mb-7">
                <h2 class="text-[14px] font-semibold mb-2.5">Top Souvenir Pairs Featuring ${esc(ent.name)} (${pairsWith.length})</h2>
                <div class="overflow-x-auto panel">
                  <table class="min-table">
                    <thead><tr><th>Hero</th><th>Partner Souvenir</th><th class="num">Overall</th><th class="num">Harlequin+</th><th class="num">Peak Dmg</th><th class="num">Median Dmg</th></tr></thead>
                    <tbody>
                      ${pairsWith
                        .map(
                          (pw) => `
                        <tr class="clickable" data-detail-hero="${esc(pw.hero.slug)}">
                          <td><div class="flex items-center gap-2 whitespace-nowrap"><img src="${esc(pw.hero.portrait)}" alt="" class="w-8 h-4.5 rounded-[3px] object-cover border border-[var(--border)]" /><span class="font-medium text-[var(--fg)]">${esc(pw.hero.name)}</span></div></td>
                          <td class="whitespace-nowrap">${souvLinkHtml(pw.partner, { imgCls: "w-5 h-5" })}</td>
                          <td class="num">${pctHtml(pw.overall)}</td>
                          <td class="num">${pctHtml(pw.harlequin)}</td>
                          <td class="num font-mono text-[var(--fg)]">${esc(pw.peakDmg)}</td>
                          <td class="num font-mono text-[var(--fg-dim)]">${esc(pw.medianDmg)}</td>
                        </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>`
            : ""
        }

        <div class="panel p-4 space-y-4">
          <div>
            <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)] mb-2">${esc(t("corePool"))} (${rawEnt.coreHeroes.length} ${esc(t("heroesUnit"))})</div>
            <div class="flex flex-wrap gap-1.5">${rawEnt.coreHeroes.length ? rawEnt.coreHeroes.map(heroChip).join("") : `<span class="text-[12px] text-[var(--fg-dim)]">None</span>`}</div>
          </div>
          ${
            rawEnt.flexHeroes.length
              ? `<div class="pt-3 border-t border-[var(--border)]">
                  <div class="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-dim)] mb-2">${esc(t("flexPool"))} (${rawEnt.flexHeroes.length} ${esc(t("heroesUnit"))})</div>
                  <div class="flex flex-wrap gap-1.5">${rawEnt.flexHeroes.map(heroChip).join("")}</div>
                </div>`
              : ""
          }
        </div>
      `;
    } else {
      // Augment or Souvenir Augment Detail Page
      const isSaug = type === "saugment";
      const ent = isSaug ? locSaug(rawEnt) : locAug(rawEnt);
      const h = !isSaug && rawEnt.heroSlug ? heroBySlug[rawEnt.heroSlug] : null;
      const parentSouv = isSaug ? souvenirsMap[rawEnt.targetRelic] : null;
      const siblings = isSaug
        ? (parentSouv ? parentSouv.souvenirAugments : []).filter((x) => x.id !== rawEnt.id)
        : (heroAugmentsBySlug[rawEnt.heroSlug] || []).filter((x) => x.id !== rawEnt.id && x.ability === rawEnt.ability);
      const otherHeroAugs = !isSaug
        ? (heroAugmentsBySlug[rawEnt.heroSlug] || []).filter((x) => x.ability !== rawEnt.ability)
        : [];

      mount.innerHTML = `
        <div class="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-[var(--border)]">
          <div class="flex items-center gap-4">
            ${rawEnt.icon ? `<img src="${esc(rawEnt.icon)}" alt="" class="w-14 h-14 rounded-full object-cover border border-[var(--border-strong)] shrink-0" />` : ""}
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="tag-muted">${esc(isSaug ? t("souvAugTag") : t("heroAugTag"))}</span>
                ${h ? `<button class="inline-flex items-center gap-1.5 tag-muted !text-[var(--fg)] cursor-pointer hover:border-[var(--border-strong)]" data-detail-hero="${esc(h.slug)}"><img src="${esc(h.portrait)}" alt="" class="w-4.5 h-2.5 rounded-[2px] object-cover" />${esc(h.name)}</button>` : ""}
                ${parentSouv ? souvLinkHtml(parentSouv.name, { imgCls: "w-4.5 h-4.5" }) : `<span class="tag-muted">${esc(ent.ability)}</span>`}
              </div>
              <h1 class="text-[22px] font-semibold tracking-tight text-[var(--fg)]">${esc(ent.name)}</h1>
            </div>
          </div>
          <button id="detailBackBtn" class="btn-outline">${esc(t("back"))}</button>
        </div>

        <div class="panel overflow-hidden mb-6">
          <div class="px-4 py-2.5 bg-[var(--bg-elev)] border-b border-[var(--border)] flex items-center justify-between">
            <span class="text-[12.5px] font-semibold">${esc(t("rarityValues"))}</span>
            ${rawEnt.slideStats ? `<span class="tag-pos">Top 5 · ${rawEnt.slideStats.overall}% Overall · H+ ${rawEnt.slideStats.harlequin ?? "—"}% · Picked ${esc(rawEnt.slideStats.picked)}</span>` : `<span class="text-[11px] font-mono text-[var(--fg-dim)]">${esc(rawEnt.id)}</span>`}
          </div>
          <div class="overflow-x-auto">
            <table class="min-table">
              <thead>
                <tr>
                  <th>${esc(t("modifiedStat"))}</th>
                  <th class="num rar-common">${esc(t("rarC"))}</th>
                  <th class="num rar-uncommon">${esc(t("rarU"))}</th>
                  <th class="num rar-rare">${esc(t("rarR"))}</th>
                  <th class="num rar-legendary">${esc(t("rarL"))}</th>
                </tr>
              </thead>
              <tbody>
                ${(ent.effects || [])
                  .map(
                    (ef) => `
                  <tr>
                    <td class="font-medium text-[var(--fg)]">${esc(ef.stat)}</td>
                    <td class="num font-mono rar-common">${esc(ef.tiers[0] || "—")}</td>
                    <td class="num font-mono rar-uncommon">${esc(ef.tiers[1] || "—")}</td>
                    <td class="num font-mono rar-rare">${esc(ef.tiers[2] || "—")}</td>
                    <td class="num font-mono rar-legendary">${esc(ef.tiers[3] || "—")}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        ${
          siblings.length
            ? `<div class="mb-6">
                <h2 class="text-[14px] font-semibold mb-2.5">${esc(isSaug ? (locSouv(parentSouv)?.name || "Souvenir") : ent.ability)} (${siblings.length})</h2>
                <div class="panel divide-y divide-[var(--border)]">
                  ${siblings
                    .map((rawS) => {
                      const s = isSaug ? locSaug(rawS) : locAug(rawS);
                      return `
                    <div class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 hover:bg-[var(--bg-hover)] cursor-pointer transition-colors" data-entity-type="${isSaug ? "saugment" : "augment"}" data-entity-id="${esc(rawS.id)}">
                      <div>
                        <span class="text-[13px] font-medium text-[var(--fg)]">${esc(s.name)}</span>
                        ${rawS.slideStats ? `<span class="tag-pos ml-2">${rawS.slideStats.overall}% WR</span>` : ""}
                        <div class="text-[11.5px] font-mono text-[var(--fg-muted)] mt-0.5">${esc(s.description)}</div>
                      </div>
                      <span class="text-[11px] font-mono text-[var(--fg-dim)]">${esc(t("details"))}</span>
                    </div>`;
                    })
                    .join("")}
                </div>
              </div>`
            : ""
        }

        ${
          otherHeroAugs.length && h
            ? `<div>
                <h2 class="text-[14px] font-semibold mb-2.5">${esc(h.name)} (${otherHeroAugs.length})</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  ${otherHeroAugs
                    .map((rawOa) => {
                      const oa = locAug(rawOa);
                      return `
                    <div class="panel p-3 hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] cursor-pointer transition-colors flex items-center gap-2.5" data-entity-type="augment" data-entity-id="${esc(rawOa.id)}">
                      ${rawOa.icon ? `<img src="${esc(rawOa.icon)}" alt="" class="w-7 h-7 rounded-full object-cover border border-[var(--border-strong)] shrink-0" />` : ""}
                      <div class="min-w-0">
                        <div class="text-[12.5px] font-medium text-[var(--fg)] truncate">${esc(oa.name)} <span class="text-[var(--fg-dim)] font-normal">· ${esc(oa.ability)}</span></div>
                        <div class="text-[11px] font-mono text-[var(--fg-muted)] truncate">${esc(oa.description)}</div>
                      </div>
                    </div>`;
                    })
                    .join("")}
                </div>
              </div>`
            : ""
        }
      `;
    }

    document.getElementById("detailBackBtn")?.addEventListener("click", goBackFromItemDetail);
    mount.querySelectorAll("[data-detail-hero]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("[data-entity-type]")) return;
        openHeroDetail(el.dataset.detailHero, "overview");
      });
    });
  }

  // ==================== INIT ====================
  applyStaticI18n();
  renderSidebarHeroes();
  updateTopbar();
  renderOverview();
  renderHeroesDirectory();
  renderBlessings();
  renderExplorer();
  renderStrategy();
  renderGuides();
})();
