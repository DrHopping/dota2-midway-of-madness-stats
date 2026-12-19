(function () {
  "use strict";

  const DATA = window.MIDWAY_DATA;
  if (!DATA) {
    document.body.innerHTML = "<div style='padding:40px;color:#f87171'>Failed to load data/bundle.js</div>";
    return;
  }

  const { strategy, heroes } = DATA;
  const heroByName = Object.fromEntries(heroes.map((h) => [h.name, h]));
  const heroBySlug = Object.fromEntries(heroes.map((h) => [h.slug, h]));

  const state = {
    activeTab: "overview",
    heroViewMode: "cards",
    heroFilter: "",
    heroSort: "wr-desc",
    selectedHeroSlug: null,
    heroSubtab: "overview",
    heroSlideIdx: 1, // default to Slide 2 (items/antiques/skills) or 0
    npcFilter: "all",
    showHarlequinRow: true,
    explorerMode: "souvenirs",
    explorerQuery: "",
    explorerNpc: "Crumpy",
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

  const wrClass = (wr) => (wr >= 35 ? "wr-high" : wr >= 30 ? "wr-mid" : "wr-low");
  const deltaHtml = (val) => {
    if (val === null || val === undefined || Number.isNaN(Number(val))) return `<span class="neutral">—</span>`;
    const n = Number(val);
    const sign = n > 0 ? "+" : "";
    const cls = n > 0 ? "pos" : n < 0 ? "neg" : "neutral";
    return `<span class="${cls} mono">${sign}${n.toFixed(1)}</span>`;
  };
  const pctHtml = (val) => (val === null || val === undefined ? `<span class="neutral">—</span>` : `<span class="${wrClass(val)} mono">${val}%</span>`);

  const verdictBadge = (verdict, delta) => {
    const cls =
      verdict === "Take"
        ? "badge-green"
        : verdict === "Skip"
        ? "badge-red"
        : verdict === "Even"
        ? "badge-cyan"
        : "badge-muted";
    const d = delta ? ` ${delta}` : "";
    return `<span class="badge ${cls}">${esc(verdict)}${esc(d)}</span>`;
  };

  // ==================== NAVIGATION ====================
  function setTab(tabName, opts = {}) {
    state.activeTab = tabName;
    document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
    if (tabName === "heroes" && !opts.keepDetail) {
      closeHeroDetail();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.getElementById("mainNav").addEventListener("click", (e) => {
    const btn = e.target.closest(".nav-tab");
    if (btn) setTab(btn.dataset.tab);
  });
  document.getElementById("brandHome").addEventListener("click", () => setTab("overview"));
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => setTab(btn.dataset.goto));
  });

  // ==================== TAB 1: OVERVIEW ====================
  function renderOverview() {
    const st = strategy.meta.stats;
    const kpis = [
      { val: st.gameEndDatapoints, label: "Game-End Datapoints" },
      { val: st.parsedPlayerGames, label: "Parsed Player Games" },
      { val: st.shopStagesTracked, label: "Shop Stages Tracked" },
      { val: st.postUpdateRuns, label: "Post-Patch Player Runs" },
      { val: `${st.heroesAnalyzed}`, label: "Complete Hero Cheat Sheets" },
      { val: "98.1%", label: "Players Using Suboptimal Blessings" },
    ];
    document.getElementById("overviewKpis").innerHTML = kpis
      .map((k) => `<div class="kpi-card"><div class="kpi-val">${esc(k.val)}</div><div class="kpi-label">${esc(k.label)}</div></div>`)
      .join("");

    const takeaways = [
      {
        stat: "+4.3% to +5.0% WR",
        color: "var(--green)",
        title: "Optimal First 20–32 Blessing Points",
        body: "Go Power 1–3 → Shop 1–4 → Power 4–7 → Resources 1–2 → Fortune 1–4 → Spells 1–4. Works universally for every hero on Harlequin and above.",
      },
      {
        stat: "0% Legendary Gain",
        color: "var(--red)",
        title: "Hidden Luck Stat Does NOT Boost Legendaries",
        body: "21% of runs max out Fortune, yet Luck only shifts Commons into Uncommons/Rares (7.3% → 10.0%). Fortune 5–8 costs 12 points and loses -2.9% win rate.",
      },
      {
        stat: "3.3% → 4.1%",
        color: "var(--gold)",
        title: "Fortune 4 Does Not Double Legendaries",
        body: "Across 279,532 shop stages, Fortune 4 raises item legendary rate from 3.3% to 4.1% (not 6.6%). Shop 8 beats Fortune 8 on legendaries offered per run (3.55 vs 3.15).",
      },
      {
        stat: "0% Penalty",
        color: "var(--cyan)",
        title: "Always Buy Mixed Eldritch + Positive Augments",
        body: "Mixed Eldritch downsides have zero detectable win-rate impact. For full Eldritch items, hold 1–2 clean components (2.9×–4.2× recipe weight) to re-roll clean.",
      },
      {
        stat: "90%+ Loss Rate",
        color: "var(--red)",
        title: "Enter The Encore With 5+ Team Spare Lives",
        body: "Entering Boss 1 or Boss 2 with 3+ spare lives gives 85%+ survival, but entering Puppet King Phase 2 (Encore) with <5 team lives loses over 90% of runs.",
      },
      {
        stat: "×2 Games (+2.9) > +10 Pts (+1.6)",
        color: "var(--purple)",
        title: "On Harlequin+, Experience Beats Raw Points",
        body: "Same team wins ~28 pp less on Insanity than Harlequin. High-tier lobbies look similar in raw WR only because players average 38.2 pts & Ancient 1 rank.",
      },
    ];
    document.getElementById("takeawaysGrid").innerHTML = takeaways
      .map(
        (t) => `
      <div class="takeaway-card">
        <div class="takeaway-stat" style="color:${t.color}">${esc(t.stat)}</div>
        <div class="takeaway-title">${esc(t.title)}</div>
        <p class="takeaway-body">${esc(t.body)}</p>
      </div>`
      )
      .join("");

    const sorted = [...heroes].sort((a, b) => b.winRate - a.winRate || b.winRateDelta - a.winRateDelta);
    const tbody = document.querySelector("#overviewLeaderboard tbody");
    tbody.innerHTML = sorted
      .map((h, i) => {
        const s1 = h.startingSouvenirs[0];
        const a1 = h.topAugments[0];
        const ally1 = h.bestAllies[0];
        return `
        <tr class="clickable" data-hero="${esc(h.slug)}">
          <td class="mono muted">${i + 1}</td>
          <td>
            <div class="hero-cell">
              <img class="portrait-xs" src="${esc(h.portrait)}" alt="${esc(h.name)}" loading="lazy" />
              <span>${esc(h.name)}</span>
            </div>
          </td>
          <td class="num">${pctHtml(h.winRate)}</td>
          <td class="num">${deltaHtml(h.winRateDelta)}</td>
          <td class="num muted">${esc(h.totalGames)}</td>
          <td class="num mono">${h.survivalByRound["Encore"] ?? "—"}%</td>
          <td><strong>${esc(s1?.name || "—")}</strong> <span class="muted mono">(${s1?.overall ?? "—"}%)</span></td>
          <td>${esc(a1?.name || "—")} <span class="muted">(${esc(a1?.ability || "")})</span></td>
          <td>${esc(ally1?.hero || "—")} ${deltaHtml(ally1?.delta)}</td>
        </tr>`;
      })
      .join("");

    tbody.addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-hero]");
      if (tr) openHeroDetail(tr.dataset.hero);
    });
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
        grid.innerHTML = `<div class="card muted">No heroes match "${esc(state.heroFilter)}".</div>`;
        return;
      }
      grid.innerHTML = list
        .map((h) => {
          const s1 = h.startingSouvenirs[0];
          const a1 = h.topAugments[0];
          const encore = h.survivalByRound["Encore"] ?? 0;
          return `
          <div class="hero-card" data-hero="${esc(h.slug)}">
            <div class="hero-card-top">
              <div class="hero-card-id">
                <img class="portrait-sm" src="${esc(h.portrait)}" alt="${esc(h.name)}" loading="lazy" />
                <div style="min-width:0">
                  <div class="hero-card-name">${esc(h.name)}</div>
                  <div class="hero-card-games">${esc(h.totalGames)} games · ${h.postUpdateRuns.toLocaleString()} post-patch</div>
                </div>
              </div>
              <div class="hero-card-wr">
                <div class="wr-big ${wrClass(h.winRate)}">${h.winRate}%</div>
                <div class="wr-delta">${deltaHtml(h.winRateDelta)}</div>
              </div>
            </div>
            <div class="mini-surv-bar">
              <span>Encore</span>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, encore * 2)}%"></div></div>
              <span class="mono">${encore}%</span>
            </div>
            <div class="hero-card-meta">
              <div>
                <div class="meta-k">#1 Starting Souvenir</div>
                <div class="meta-v">${esc(s1?.name || "—")} <span class="muted mono">${s1?.overall ?? ""}%</span></div>
              </div>
              <div>
                <div class="meta-k">#1 Augment</div>
                <div class="meta-v">${esc(a1?.name || "—")}</div>
              </div>
            </div>
          </div>`;
        })
        .join("");
    } else {
      grid.classList.add("hidden");
      tableWrap.classList.remove("hidden");
      const tbody = document.querySelector("#heroFullTable tbody");
      tbody.innerHTML = list
        .map((h) => {
          const s1 = h.startingSouvenirs[0];
          const p1 = h.topSouvenirPairs[0];
          return `
          <tr class="clickable" data-hero="${esc(h.slug)}">
            <td>
              <div class="hero-cell">
                <img class="portrait-xs" src="${esc(h.portrait)}" alt="${esc(h.name)}" loading="lazy" />
                <span>${esc(h.name)}</span>
              </div>
            </td>
            <td class="num">${pctHtml(h.winRate)}</td>
            <td class="num">${deltaHtml(h.winRateDelta)}</td>
            <td class="num muted">${esc(h.totalGames)}</td>
            <td class="num muted">${h.postUpdateRuns.toLocaleString()}</td>
            <td class="num mono">${h.survivalByRound["Boss 1"] ?? "—"}%</td>
            <td class="num mono">${h.survivalByRound["Boss 2"] ?? "—"}%</td>
            <td class="num mono">${h.survivalByRound["Finale"] ?? "—"}%</td>
            <td class="num mono">${h.survivalByRound["Encore"] ?? "—"}%</td>
            <td>${esc(s1?.name || "—")} <span class="muted mono">(${s1?.overall ?? "—"}%)</span></td>
            <td>${p1 ? `${esc(p1.souvenir1)} + ${esc(p1.souvenir2)}` : "—"}</td>
          </tr>`;
        })
        .join("");
    }
  }

  document.getElementById("heroCardsGrid").addEventListener("click", (e) => {
    const card = e.target.closest(".hero-card[data-hero]");
    if (card) openHeroDetail(card.dataset.hero);
  });
  document.querySelector("#heroFullTable tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-hero]");
    if (tr) openHeroDetail(tr.dataset.hero);
  });
  document.getElementById("heroFilterInput").addEventListener("input", (e) => {
    state.heroFilter = e.target.value;
    renderHeroesDirectory();
  });
  document.getElementById("heroSortSelect").addEventListener("change", (e) => {
    state.heroSort = e.target.value;
    renderHeroesDirectory();
  });
  document.getElementById("heroViewToggle").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    state.heroViewMode = btn.dataset.mode;
    document.querySelectorAll("#heroViewToggle .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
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
    setTab("heroes", { keepDetail: true });
    document.getElementById("heroesDirectoryView").classList.add("hidden");
    document.getElementById("heroDetailView").classList.remove("hidden");
    document.getElementById("heroQuickJump").value = slug;
    renderHeroDetail(hero);
  }

  document.getElementById("backToHeroesBtn").addEventListener("click", closeHeroDetail);
  document.getElementById("heroQuickJump").addEventListener("change", (e) => openHeroDetail(e.target.value));
  document.getElementById("prevHeroBtn").addEventListener("click", () => {
    const idx = heroes.findIndex((h) => h.slug === state.selectedHeroSlug);
    const prev = heroes[(idx - 1 + heroes.length) % heroes.length];
    openHeroDetail(prev.slug);
  });
  document.getElementById("nextHeroBtn").addEventListener("click", () => {
    const idx = heroes.findIndex((h) => h.slug === state.selectedHeroSlug);
    const next = heroes[(idx + 1) % heroes.length];
    openHeroDetail(next.slug);
  });

  function renderSurvivalSvg(hero) {
    const rounds = hero.roundStats.rounds;
    const vals = rounds.map((r) => hero.survivalByRound[r]);
    const W = 920, H = 220, padL = 42, padR = 26, padT = 26, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const pts = vals.map((v, i) => {
      const x = padL + (i / (rounds.length - 1)) * plotW;
      const y = v === null || v === undefined ? null : padT + (1 - v / 100) * plotH;
      return { x, y, v, r: rounds[i] };
    });

    const validPts = pts.filter((p) => p.y !== null);
    const poly = validPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const area = validPts.length
      ? `${validPts[0].x.toFixed(1)},${padT + plotH} ${poly} ${validPts[validPts.length - 1].x.toFixed(1)},${padT + plotH}`
      : "";

    const gridLines = [0, 25, 50, 75, 100]
      .map((g) => {
        const y = padT + (1 - g / 100) * plotH;
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#25314d" stroke-dasharray="3,3" />
                <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#6e7da0" font-size="11" font-family="monospace">${g}%</text>`;
      })
      .join("");

    const labels = pts
      .map((p) => {
        const isBoss = p.r.includes("Boss") || p.r === "Finale" || p.r === "Encore" || p.r === "Aghanim";
        return `<text x="${p.x}" y="${H - 10}" text-anchor="middle" fill="${isBoss ? "#f4b942" : "#9aa8c7"}" font-size="11" font-weight="${isBoss ? "700" : "400"}">${esc(p.r)}</text>`;
      })
      .join("");

    const dots = validPts
      .map(
        (p) => `
        <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#090d16" stroke="#38bdf8" stroke-width="2.5" />
        <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="#edf2ff" font-size="11" font-weight="700" font-family="monospace">${p.v}%</text>`
      )
      .join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="survGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridLines}
        <polygon points="${area}" fill="url(#survGrad)" />
        <polyline points="${poly}" fill="none" stroke="#38bdf8" stroke-width="2.8" />
        ${dots}
        ${labels}
      </svg>`;
  }

  function renderHeroDetail(hero) {
    const mount = document.getElementById("heroDetailMount");
    const sb = hero.skillBuilds || {};
    const primarySb = sb.primary ? `${sb.primary.winRate}% (${sb.primary.runs})` : "—";
    const secondarySb = sb.secondary ? `${sb.secondary.winRate}% (${sb.secondary.runs})` : "—";

    const headerHtml = `
      <div class="hero-detail-header">
        <div class="hero-detail-left">
          <img class="portrait-lg" src="${esc(hero.portrait)}" alt="${esc(hero.name)}" />
          <div>
            <h2>${esc(hero.name)}</h2>
            <div class="muted">
              Post-update (Dec 9 patch) · <strong>${hero.postUpdateRuns.toLocaleString()}</strong> parsed runs ·
              <strong>${esc(hero.totalGames)}</strong> total games since Dec 10
            </div>
          </div>
        </div>
        <div class="hero-detail-stats">
          <div class="stat-pill">
            <div class="stat-pill-val ${wrClass(hero.winRate)}">${hero.winRate}%</div>
            <div class="stat-pill-lbl">Overall Win Rate</div>
          </div>
          <div class="stat-pill">
            <div class="stat-pill-val">${deltaHtml(hero.winRateDelta)}</div>
            <div class="stat-pill-lbl">Δ Since Dec 10</div>
          </div>
          <div class="stat-pill">
            <div class="stat-pill-val mono">${hero.survivalByRound["Encore"] ?? "—"}%</div>
            <div class="stat-pill-lbl">Encore Survival</div>
          </div>
          <div class="stat-pill">
            <div class="stat-pill-val mono" style="font-size:15px">${esc(primarySb)}</div>
            <div class="stat-pill-lbl">Top Skill Build WR</div>
          </div>
        </div>
      </div>

      <div class="subtabs" id="heroSubtabs">
        <button class="subtab ${state.heroSubtab === "overview" ? "active" : ""}" data-sub="overview">Overview &amp; Allies</button>
        <button class="subtab ${state.heroSubtab === "rounds" ? "active" : ""}" data-sub="rounds">Per-Round Stats (14 Rounds)</button>
        <button class="subtab ${state.heroSubtab === "souvenirs" ? "active" : ""}" data-sub="souvenirs">Souvenirs &amp; Augments</button>
        <button class="subtab ${state.heroSubtab === "npcs" ? "active" : ""}" data-sub="npcs">NPC Strategy (16 NPCs)</button>
        <button class="subtab ${state.heroSubtab === "slides" ? "active" : ""}" data-sub="slides">Visual Cheat Sheets (Items &amp; Antiques)</button>
      </div>
      <div id="heroSubtabBody"></div>
    `;

    mount.innerHTML = headerHtml;
    document.getElementById("heroSubtabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".subtab");
      if (!btn) return;
      state.heroSubtab = btn.dataset.sub;
      renderHeroDetail(hero);
    });

    const body = document.getElementById("heroSubtabBody");

    if (state.heroSubtab === "overview") {
      const s1 = hero.startingSouvenirs[0];
      const p1 = hero.topSouvenirPairs[0];
      const a1 = hero.topAugments[0];
      const allyCard = (a, isBest) => {
        const ref = heroByName[a.hero];
        const img = ref ? `<img src="${esc(ref.portrait)}" alt="${esc(a.hero)}" />` : "";
        return `
          <div class="ally-card" ${ref ? `data-jump-hero="${esc(ref.slug)}"` : ""}>
            ${img}
            <div class="ally-name">${esc(a.hero)}</div>
            <div class="ally-delta ${isBest ? "pos" : "neg"}">${a.delta > 0 ? "+" : ""}${a.delta.toFixed(1)}</div>
          </div>`;
      };

      body.innerHTML = `
        <div class="card">
          <div class="card-head">
            <h3>Survival Rate by Round (All Runs)</h3>
            <span class="badge badge-cyan">Harlequin+ grouped with Tier 4–Insanity</span>
          </div>
          <div class="chart-box">${renderSurvivalSvg(hero)}</div>
        </div>

        <div class="two-col">
          <div class="card">
            <div class="card-head"><h3>Best Build Highlights</h3></div>
            <table class="data-table">
              <tbody>
                <tr><td class="muted">#1 Starting Souvenir</td><td><strong>${esc(s1?.name || "—")}</strong></td><td class="num">${pctHtml(s1?.overall)} <span class="muted">(H+: ${s1?.harlequin ?? "—"}%)</span></td></tr>
                <tr><td class="muted">Augment to Chase</td><td colspan="2"><strong>${esc(s1?.augmentToChase || "—")}</strong></td></tr>
                <tr><td class="muted">#1 Souvenir Pair</td><td><strong>${p1 ? `${esc(p1.souvenir1)} + ${esc(p1.souvenir2)}` : "—"}</strong></td><td class="num">${pctHtml(p1?.overall)} <span class="muted">(Peak ${esc(p1?.peakDmg || "—")})</span></td></tr>
                <tr><td class="muted">#1 Top Augment</td><td><strong>${esc(a1?.name || "—")}</strong> <span class="muted">(${esc(a1?.ability || "")})</span></td><td class="num">${pctHtml(a1?.overall)}</td></tr>
                <tr><td class="muted">Primary Skill Build</td><td colspan="2" class="mono">${esc(primarySb)} <span class="muted">· Secondary: ${esc(secondarySb)}</span></td></tr>
              </tbody>
            </table>
            <div style="margin-top:12px">
              <button class="btn btn-gold btn-sm" id="openSlide2Quick">View Shop Items, Skill Order &amp; Antiques Slide →</button>
            </div>
          </div>

          <div class="card">
            <div class="card-head"><h3>Team Synergies (Click Ally to Inspect)</h3></div>
            <div class="eyebrow" style="color:var(--green)">Best Allies</div>
            <div class="allies-grid" style="margin-bottom:14px">${hero.bestAllies.map((a) => allyCard(a, true)).join("")}</div>
            <div class="eyebrow" style="color:var(--red)">Worst Allies</div>
            <div class="allies-grid">${hero.worstAllies.map((a) => allyCard(a, false)).join("")}</div>
          </div>
        </div>`;

      body.querySelectorAll("[data-jump-hero]").forEach((el) => {
        el.addEventListener("click", () => openHeroDetail(el.dataset.jumpHero));
      });
      document.getElementById("openSlide2Quick")?.addEventListener("click", () => {
        state.heroSubtab = "slides";
        state.heroSlideIdx = 1;
        renderHeroDetail(hero);
      });
    } else if (state.heroSubtab === "rounds") {
      const rounds = hero.roundStats.rounds;
      const metrics = [
        { key: "damage", label: "Damage (Total)" },
        { key: "physical", label: "Physical Damage" },
        { key: "magical", label: "Magical Damage" },
        { key: "kills", label: "Kills" },
        { key: "damageTaken", label: "Damage Taken" },
        { key: "deaths", label: "Deaths" },
        { key: "goldEarned", label: "Gold Earned" },
      ];
      body.innerHTML = `
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Per-Round Hero Statistics</h3>
              <div class="muted" style="font-size:12px">White = Average per run · Gray = 25th–75th percentile (middle half) · Red = Harlequin+ Avg · Harlequin+ Median</div>
            </div>
            <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer">
              <input type="checkbox" id="toggleHarlRows" ${state.showHarlequinRow ? "checked" : ""} /> Show Harlequin+ Avg · Med
            </label>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  ${rounds.map((r) => `<th class="num" style="${r.includes("Boss") || r === "Finale" || r === "Encore" || r === "Aghanim" ? "color:var(--gold)" : ""}">${esc(r)}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${metrics
                  .map(
                    (m) => `
                  <tr>
                    <td><strong>${esc(m.label)}</strong></td>
                    ${hero.roundStats[m.key]
                      .map((cell) => {
                        const harl =
                          state.showHarlequinRow && (cell.hAvg !== null || cell.hMed !== null)
                            ? `<div class="rc-harl mono">${esc(cell.hAvg ?? "—")} · ${esc(cell.hMed ?? "—")}</div>`
                            : "";
                        return `<td class="num round-cell"><div class="rc-avg mono">${esc(cell.avg)}</div><div class="rc-iqr mono">${esc(cell.iqr)}</div>${harl}</td>`;
                      })
                      .join("")}
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;

      document.getElementById("toggleHarlRows").addEventListener("change", (e) => {
        state.showHarlequinRow = e.target.checked;
        renderHeroDetail(hero);
      });
    } else if (state.heroSubtab === "souvenirs") {
      body.innerHTML = `
        <div class="card">
          <div class="card-head">
            <h3>Top 12 Starting Souvenirs</h3>
            <span class="muted" style="font-size:12px">Ranked by overall win rate on ${esc(hero.name)} (Δ = vs hero baseline)</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Starting Souvenir</th>
                  <th class="num">Runs</th>
                  <th class="num">Overall WR</th>
                  <th class="num">Overall Δ</th>
                  <th class="num">Harlequin+ WR</th>
                  <th class="num">Harlequin+ Δ</th>
                  <th>Augment to Chase</th>
                </tr>
              </thead>
              <tbody>
                ${hero.startingSouvenirs
                  .map(
                    (s) => `
                  <tr>
                    <td class="mono muted">${s.rank}</td>
                    <td><strong>${esc(s.name)}</strong></td>
                    <td class="num muted">${s.runs.toLocaleString()}</td>
                    <td class="num">${pctHtml(s.overall)}</td>
                    <td class="num">${deltaHtml(s.overallDelta)}</td>
                    <td class="num">${pctHtml(s.harlequin)}</td>
                    <td class="num">${deltaHtml(s.harlequinDelta)}</td>
                    <td>${s.augmentToChase ? `<span class="badge badge-cyan">${esc(s.augmentToChase)}</span>` : `<span class="muted">—</span>`}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="two-col">
          <div class="card">
            <div class="card-head"><h3>Top 5 Souvenir Pairs</h3></div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Souvenir Pair</th><th class="num">Overall</th><th class="num">Harlequin+</th><th class="num">Peak Dmg</th><th class="num">Median Dmg</th></tr>
                </thead>
                <tbody>
                  ${hero.topSouvenirPairs
                    .map(
                      (p) => `
                    <tr>
                      <td><strong>${esc(p.souvenir1)}</strong><br><span class="muted">+ ${esc(p.souvenir2)}</span></td>
                      <td class="num">${pctHtml(p.overall)}</td>
                      <td class="num">${pctHtml(p.harlequin)}</td>
                      <td class="num mono">${esc(p.peakDmg)}</td>
                      <td class="num mono muted">${esc(p.medianDmg)}</td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-head"><h3>Top 5 Augments</h3></div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Augment &amp; Ability</th><th class="num">Overall</th><th class="num">Harlequin+</th><th class="num">Picked</th></tr>
                </thead>
                <tbody>
                  ${hero.topAugments
                    .map(
                      (a) => `
                    <tr>
                      <td><strong>${esc(a.name)}</strong><br><span class="muted" style="font-size:12px">${esc(a.ability)}</span></td>
                      <td class="num">${pctHtml(a.overall)}</td>
                      <td class="num">${pctHtml(a.harlequin)}</td>
                      <td class="num mono muted">${esc(a.picked)}</td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>`;
    } else if (state.heroSubtab === "npcs") {
      const entries = Object.entries(hero.npcs);
      const filtered = entries
        .map(([npc, opts]) => [
          npc,
          state.npcFilter === "all" ? opts : opts.filter((o) => o.verdict === state.npcFilter),
        ])
        .filter(([, opts]) => opts.length > 0);

      body.innerHTML = `
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Event NPC Strategy (All 16 NPCs)</h3>
              <div class="muted" style="font-size:12px">Choices ranked by comparing players who took different choices in the same round</div>
            </div>
            <div class="segmented" id="npcFilterSeg">
              ${["all", "Take", "Even", "Skip", "Few runs"]
                .map((f) => `<button class="seg-btn ${state.npcFilter === f ? "active" : ""}" data-nf="${f}">${f === "all" ? "All" : f}</button>`)
                .join("")}
            </div>
          </div>
          <div class="npc-grid">
            ${filtered
              .map(
                ([npc, opts]) => `
              <div class="npc-card">
                <div class="npc-title"><span>${esc(npc)}</span></div>
                ${opts
                  .map(
                    (o) => `
                  <div class="npc-row">
                    <span>${esc(o.option)}</span>
                    ${verdictBadge(o.verdict, o.delta)}
                  </div>`
                  )
                  .join("")}
              </div>`
              )
              .join("")}
          </div>
        </div>`;

      document.getElementById("npcFilterSeg").addEventListener("click", (e) => {
        const b = e.target.closest(".seg-btn");
        if (!b) return;
        state.npcFilter = b.dataset.nf;
        renderHeroDetail(hero);
      });
    } else if (state.heroSubtab === "slides") {
      const titles = [
        "Slide 1: Survival Curve & Per-Round Stats",
        "Slide 2: Shop Items, Skill Builds, Item Value, Antiques & NPCs",
        "Slide 3: Starting Souvenirs, Pairs, Augments & Allies",
      ];
      const idx = state.heroSlideIdx;
      body.innerHTML = `
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Original 1080p Visual Cheat Sheet Slides</h3>
              <div class="muted" style="font-size:12px">Inspect exact Dota 2 shop item unlock rounds, icon-based skill orders, item value CIs, and Antique recipes</div>
            </div>
            <button class="btn btn-gold btn-sm" id="openLightboxBtn">Fullscreen Zoom ⤢</button>
          </div>
          <div class="slide-gallery-tabs" id="slideTabBtns">
            ${titles
              .map((t, i) => `<button class="subtab ${i === idx ? "active" : ""}" data-sidx="${i}">${esc(t)}</button>`)
              .join("")}
          </div>
          <div class="slide-frame" id="slidePreviewFrame">
            <img src="${esc(hero.slides[idx])}" alt="${esc(hero.name)} ${esc(titles[idx])}" />
            <div class="slide-zoom-hint">Click image for fullscreen zoom</div>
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
    const names = ["Slide 1: Survival & Per-Round Stats", "Slide 2: Shop Items, Skills, Item Value, Antiques & NPCs", "Slide 3: Souvenirs, Pairs, Augments & Allies"];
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
  lightboxEl.addEventListener("click", (e) => {
    if (e.target === lightboxEl || e.target.classList.contains("lightbox-body")) closeLightbox();
  });

  // ==================== TAB 3: INTERACTIVE BLESSING PLANNER ====================
  function computeOptimalBuild(budget) {
    // Follows exact Blessing Planner logic from video:
    // Core whole chains first: Power 1-3 (3), Shop 1-4 (6), Power 4-7 (9), Resources 1-2 (2), Fortune 1-4 (6), Spells 1-4 (6)
    // Then filler chains: Attack 1-7 (12), Discounts 1-2 (2), Attack 8 (6), Discounts 3-4 (4), Spells 5-7 (8), Resources 3-4 (4), Discounts 5-8 (12), Resources 5-8 (12), Spells 8 (6)
    const trackMap = Object.fromEntries(strategy.blessingTree.tracks.map((t) => [t.name, t.nodes]));
    const picked = new Set(); // "Track:tier"
    let used = 0;

    const chains = [
      { track: "Power", tiers: [1, 2, 3], wholeOnly: true, core: true },
      { track: "Shop", tiers: [1, 2, 3, 4], wholeOnly: true, core: true },
      { track: "Power", tiers: [4, 5, 6, 7], wholeOnly: false, core: true },
      { track: "Resources", tiers: [1, 2], wholeOnly: false, core: true },
      { track: "Fortune", tiers: [1, 2, 3, 4], wholeOnly: true, core: true },
      { track: "Spells", tiers: [1, 2, 3, 4], wholeOnly: true, core: true },
      { track: "Attack", tiers: [1, 2, 3, 4, 5, 6, 7], wholeOnly: false, core: false },
      { track: "Discounts", tiers: [1, 2], wholeOnly: false, core: false },
      { track: "Attack", tiers: [8], wholeOnly: true, core: false },
      { track: "Discounts", tiers: [3, 4], wholeOnly: false, core: false },
      { track: "Resources", tiers: [3, 4], wholeOnly: false, core: false },
      { track: "Spells", tiers: [5, 6, 7, 8], wholeOnly: false, core: false },
      { track: "Discounts", tiers: [5, 6, 7, 8], wholeOnly: false, core: false },
      { track: "Resources", tiers: [5, 6, 7, 8], wholeOnly: false, core: false },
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
          } else {
            break;
          }
        }
      }
    }

    // Spend any 1-2 leftover filler points on safe tier-1/2 nodes if available (e.g. Resources 1-2 or Discounts 1-2)
    const fallbackOrder = [
      ["Resources", 1], ["Resources", 2], ["Attack", 1], ["Attack", 2], ["Attack", 3],
      ["Spells", 1], ["Spells", 2], ["Spells", 3], ["Discounts", 1], ["Discounts", 2], ["Discounts", 3],
    ];
    for (const [tr, ti] of fallbackOrder) {
      const key = `${tr}:${ti}`;
      if (picked.has(key)) continue;
      if (ti > 1 && !picked.has(`${tr}:${ti - 1}`)) continue;
      const c = trackMap[tr][ti - 1].cost;
      if (used + c <= budget) {
        picked.add(key);
        used += c;
      }
    }

    // Interpolate WR gain from curve
    const curve = strategy.blessingTree.winRateCurve;
    let gain = 0;
    if (used >= curve[curve.length - 1].points) {
      gain = curve[curve.length - 1].gain;
    } else {
      for (let i = 0; i < curve.length - 1; i++) {
        const a = curve[i], b = curve[i + 1];
        if (used >= a.points && used <= b.points) {
          const frac = (used - a.points) / (b.points - a.points || 1);
          gain = a.gain + frac * (b.gain - a.gain);
          break;
        }
      }
    }

    // Summarize by track
    const summary = [];
    for (const tr of strategy.blessingTree.tracks) {
      const tiers = tr.nodes.filter((n) => picked.has(`${tr.name}:${n.tier}`)).map((n) => n.tier);
      if (tiers.length) {
        const pts = tiers.reduce((acc, ti) => acc + tr.nodes[ti - 1].cost, 0);
        summary.push({ track: tr.name, range: tiers.length === 1 ? `1` : `1–${Math.max(...tiers)}`, pts });
      }
    }

    return { picked, used, gain, summary };
  }

  function renderPlannerCurveSvg(currentPts) {
    const curve = strategy.blessingTree.winRateCurve;
    const W = 500, H = 165, padL = 42, padR = 18, padT = 16, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxPts = 55, maxGain = 6;
    const px = (p) => padL + (Math.min(p, maxPts) / maxPts) * plotW;
    const py = (g) => padT + (1 - g / maxGain) * plotH;

    const poly = curve.map((c) => `${px(c.points).toFixed(1)},${py(c.gain).toFixed(1)}`).join(" ");
    const curX = px(currentPts);

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${[0, 2, 4, 6]
          .map(
            (g) => `<line x1="${padL}" y1="${py(g)}" x2="${W - padR}" y2="${py(g)}" stroke="#25314d" stroke-dasharray="3,3" />
                    <text x="${padL - 7}" y="${py(g) + 4}" text-anchor="end" fill="#6e7da0" font-size="10" font-family="monospace">+${g}%</text>`
          )
          .join("")}
        <line x1="${curX}" y1="${padT}" x2="${curX}" y2="${padT + plotH}" stroke="#f4b942" stroke-width="1.5" stroke-dasharray="4,3" />
        <polyline points="${poly}" fill="none" stroke="#38bdf8" stroke-width="2.5" />
        ${curve
          .map(
            (c) => `<circle cx="${px(c.points)}" cy="${py(c.gain)}" r="3.8" fill="${c.points <= currentPts ? "#f4b942" : "#38bdf8"}" />`
          )
          .join("")}
        ${[0, 10, 20, 32, 50]
          .map(
            (p) => `<text x="${px(p)}" y="${H - 8}" text-anchor="middle" fill="#9aa8c7" font-size="10" font-family="monospace">${p} pts</text>`
          )
          .join("")}
      </svg>`;
  }

  function renderBlessings() {
    const budget = state.points;
    document.getElementById("pointsValue").textContent = budget;
    document.getElementById("pointsSlider").value = budget;

    const presets = [3, 9, 18, 20, 26, 32, 46, 50];
    document.getElementById("pointPresets").innerHTML = presets
      .map((p) => `<button class="preset-chip ${budget === p ? "active" : ""}" data-pts="${p}">${p} pts</button>`)
      .join("");

    const { picked, used, gain, summary } = computeOptimalBuild(budget);

    document.getElementById("plannerWrGain").textContent = `+${gain.toFixed(1)}%`;
    document.getElementById("plannerWarningNote").textContent = strategy.blessingTree.avoidWarning;
    document.getElementById("plannerCurveMount").innerHTML = renderPlannerCurveSvg(budget);

    document.getElementById("plannerSummary").innerHTML = summary.length
      ? `<div><strong>Buy (${used} of ${budget} pts used):</strong></div>
         <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">
           ${summary.map((s) => `<span class="badge badge-cyan">${esc(s.track)} ${esc(s.range)} (${s.pts} pts)</span>`).join("")}
         </div>
         ${budget - used > 0 ? `<div class="muted" style="margin-top:8px;font-size:12px">${budget - used} unspent pts (remaining nodes are traps or wait until next whole chain fits).</div>` : ""}`
      : `<div class="muted">Move the slider above 0 points to generate your optimal build.</div>`;

    // Render 8x8 Blessing Tree
    const cols = ["", "1 (1pt)", "2 (1pt)", "3 (1pt)", "4 (3pts)", "5 (2pts)", "6 (2/4pts)", "7 (2pts)", "8 (6pts)"];
    let gridHtml = cols.map((c) => `<div class="bt-col-head">${esc(c)}</div>`).join("");

    for (const tr of strategy.blessingTree.tracks) {
      gridHtml += `<div class="bt-row-label">${esc(tr.name)}</div>`;
      for (const n of tr.nodes) {
        const isPicked = picked.has(`${tr.name}:${n.tier}`);
        const cls = isPicked ? "bt-cell picked" : n.bad ? "bt-cell bad" : "bt-cell";
        gridHtml += `
          <div class="${cls}" title="${esc(tr.name)} ${n.tier}: ${esc(n.name)} (${n.cost} pt${n.cost > 1 ? "s" : ""})${n.bad ? " — AVOID (loses games on average)" : ""}">
            <div class="bt-cell-name">${esc(n.name)}</div>
            <div class="bt-cell-cost">${n.cost} pt${n.cost > 1 ? "s" : ""}${n.bad ? " · AVOID" : ""}</div>
          </div>`;
      }
    }
    document.getElementById("blessingTreeGrid").innerHTML = gridHtml;

    // Render Priority Steps
    document.getElementById("priorityStepsGrid").innerHTML = strategy.blessingTree.prioritySteps
      .map((st) => {
        const reached = budget >= st.cumulative;
        return `
        <div class="prio-card ${reached ? "reached" : ""}">
          <div class="prio-top">
            <span class="badge ${reached ? "badge-gold" : "badge-muted"}">PRIO ${st.step}</span>
            <span class="mono pos" style="font-weight:700">${esc(st.wrGain)} WR</span>
          </div>
          <div style="font-weight:700;font-size:15px;margin-bottom:3px">${esc(st.label)}</div>
          <div class="muted mono" style="font-size:11.5px;margin-bottom:6px">Cost: ${st.cost} pts · Cumulative: ${st.cumulative} pts</div>
          <div class="muted" style="font-size:12.5px">${esc(st.why)}</div>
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

  // ==================== TAB 4: CROSS-HERO SOUVENIR & NPC EXPLORER ====================
  function renderExplorer() {
    const mode = state.explorerMode;
    const ctrl = document.getElementById("explorerControls");
    const out = document.getElementById("explorerOutput");

    if (mode === "npcs") {
      const npcNames = Object.keys(heroes[0].npcs);
      ctrl.innerHTML = `
        <label style="font-weight:600">Select Event NPC:</label>
        <select id="expNpcSelect" class="select">
          ${npcNames.map((n) => `<option value="${esc(n)}" ${n === state.explorerNpc ? "selected" : ""}>${esc(n)}</option>`).join("")}
        </select>
        <span class="muted" style="font-size:12px">Compare every hero's optimal choice at <strong>${esc(state.explorerNpc)}</strong></span>`;
      document.getElementById("expNpcSelect").addEventListener("change", (e) => {
        state.explorerNpc = e.target.value;
        renderExplorer();
      });

      const rows = heroes.map((h) => ({ hero: h, opts: h.npcs[state.explorerNpc] || [] }));
      out.innerHTML = `
        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Hero</th><th class="num">Hero WR</th><th>NPC Options &amp; Verdicts (${esc(state.explorerNpc)})</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `
                  <tr class="clickable" data-hero="${esc(r.hero.slug)}">
                    <td>
                      <div class="hero-cell">
                        <img class="portrait-xs" src="${esc(r.hero.portrait)}" alt="${esc(r.hero.name)}" loading="lazy" />
                        <span>${esc(r.hero.name)}</span>
                      </div>
                    </td>
                    <td class="num">${pctHtml(r.hero.winRate)}</td>
                    <td>
                      <div style="display:flex;flex-wrap:wrap;gap:8px">
                        ${r.opts.map((o) => `<span>${esc(o.option)}: ${verdictBadge(o.verdict, o.delta)}</span>`).join("")}
                      </div>
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    } else {
      const placeholder =
        mode === "souvenirs"
          ? "Search starting souvenir (e.g. Chaotic Sacrifice, Phoenix Ash, Ball of Light)..."
          : mode === "pairs"
          ? "Search souvenir pair (e.g. Katana, Snowball, Scythe)..."
          : "Search augment or ability (e.g. Flak Cannon, Maximum Targets, Level)...";

      ctrl.innerHTML = `
        <input type="search" id="expSearchInput" class="input" style="max-width:440px" value="${esc(state.explorerQuery)}" placeholder="${placeholder}" />
        <span class="muted" style="font-size:12px" id="expCountLabel"></span>`;
      document.getElementById("expSearchInput").addEventListener("input", (e) => {
        state.explorerQuery = e.target.value;
        renderExplorerTableOnly();
      });
      renderExplorerTableOnly();
    }

    out.onclick = (e) => {
      const tr = e.target.closest("tr[data-hero]");
      if (tr) openHeroDetail(tr.dataset.hero, mode === "npcs" ? "npcs" : "souvenirs");
    };
  }

  function renderExplorerTableOnly() {
    const mode = state.explorerMode;
    const q = state.explorerQuery.trim().toLowerCase();
    const out = document.getElementById("explorerOutput");
    const lbl = document.getElementById("expCountLabel");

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
      lbl.textContent = `Showing ${Math.min(rows.length, 120)} of ${rows.length} hero–souvenir entries`;
      out.innerHTML = `
        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Hero</th><th>Starting Souvenir</th><th class="num">Rank</th><th class="num">Runs</th><th class="num">Overall WR</th><th class="num">Δ</th><th class="num">Harlequin+</th><th>Augment to Chase</th></tr></thead>
              <tbody>
                ${rows
                  .slice(0, 120)
                  .map(
                    (r) => `
                  <tr class="clickable" data-hero="${esc(r.hero.slug)}">
                    <td><div class="hero-cell"><img class="portrait-xs" src="${esc(r.hero.portrait)}" alt="${esc(r.hero.name)}" loading="lazy" /><span>${esc(r.hero.name)}</span></div></td>
                    <td><strong>${esc(r.name)}</strong></td>
                    <td class="num muted">#${r.rank}</td>
                    <td class="num muted">${r.runs.toLocaleString()}</td>
                    <td class="num">${pctHtml(r.overall)}</td>
                    <td class="num">${deltaHtml(r.overallDelta)}</td>
                    <td class="num">${pctHtml(r.harlequin)}</td>
                    <td>${r.augmentToChase ? `<span class="badge badge-cyan">${esc(r.augmentToChase)}</span>` : "—"}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    } else if (mode === "pairs") {
      let rows = [];
      for (const h of heroes) {
        for (const p of h.topSouvenirPairs) {
          const combo = `${p.souvenir1} + ${p.souvenir2}`;
          if (!q || combo.toLowerCase().includes(q) || h.name.toLowerCase().includes(q)) {
            rows.push({ hero: h, ...p });
          }
        }
      }
      rows.sort((a, b) => (b.overall || 0) - (a.overall || 0));
      lbl.textContent = `Showing ${rows.length} top souvenir pairs across 31 heroes`;
      out.innerHTML = `
        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Hero</th><th>Souvenir Pair</th><th class="num">Overall WR</th><th class="num">Harlequin+ WR</th><th class="num">Peak Dmg</th><th class="num">Median Dmg</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `
                  <tr class="clickable" data-hero="${esc(r.hero.slug)}">
                    <td><div class="hero-cell"><img class="portrait-xs" src="${esc(r.hero.portrait)}" alt="${esc(r.hero.name)}" loading="lazy" /><span>${esc(r.hero.name)}</span></div></td>
                    <td><strong>${esc(r.souvenir1)}</strong> + <strong>${esc(r.souvenir2)}</strong></td>
                    <td class="num">${pctHtml(r.overall)}</td>
                    <td class="num">${pctHtml(r.harlequin)}</td>
                    <td class="num mono">${esc(r.peakDmg)}</td>
                    <td class="num mono muted">${esc(r.medianDmg)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    } else if (mode === "augments") {
      let rows = [];
      for (const h of heroes) {
        for (const a of h.topAugments) {
          if (!q || a.name.toLowerCase().includes(q) || a.ability.toLowerCase().includes(q) || h.name.toLowerCase().includes(q)) {
            rows.push({ hero: h, ...a });
          }
        }
      }
      rows.sort((a, b) => (b.overall || 0) - (a.overall || 0));
      lbl.textContent = `Showing ${rows.length} top augments across 31 heroes`;
      out.innerHTML = `
        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Hero</th><th>Augment</th><th>Ability</th><th class="num">Overall WR</th><th class="num">Harlequin+ WR</th><th class="num">Picked</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `
                  <tr class="clickable" data-hero="${esc(r.hero.slug)}">
                    <td><div class="hero-cell"><img class="portrait-xs" src="${esc(r.hero.portrait)}" alt="${esc(r.hero.name)}" loading="lazy" /><span>${esc(r.hero.name)}</span></div></td>
                    <td><strong>${esc(r.name)}</strong></td>
                    <td class="muted">${esc(r.ability)}</td>
                    <td class="num">${pctHtml(r.overall)}</td>
                    <td class="num">${pctHtml(r.harlequin)}</td>
                    <td class="num mono muted">${esc(r.picked)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    }
  }

  document.getElementById("explorerModeToggle").addEventListener("click", (e) => {
    const b = e.target.closest(".seg-btn");
    if (!b) return;
    state.explorerMode = b.dataset.mode;
    document.querySelectorAll("#explorerModeToggle .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
    renderExplorer();
  });

  // ==================== TAB 5: STRATEGY & MECHANICS ====================
  function renderBarChartSvg(items, { valueKey, labelKey, maxVal, suffix = "", colorFn, height = 210 }) {
    const W = 680, H = height, padL = 36, padR = 14, padT = 26, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const barGap = 12;
    const barW = Math.max(20, (plotW - barGap * (items.length - 1)) / items.length);

    const bars = items
      .map((it, i) => {
        const v = it[valueKey];
        const x = padL + i * (barW + barGap);
        const h = (v / maxVal) * plotH;
        const y = padT + plotH - h;
        const fill = colorFn ? colorFn(it, i) : "#38bdf8";
        return `
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="4" fill="${fill}" />
          <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" fill="#edf2ff" font-size="11" font-weight="700" font-family="monospace">${v}${suffix}</text>
          <text x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#9aa8c7" font-size="10.5">${esc(it[labelKey])}</text>`;
      })
      .join("");

    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#36476d" />
      ${bars}
    </svg>`;
  }

  function renderSpareLivesSvg() {
    const pts = strategy.spareLivesAndEncore.survivalBySpareLives;
    const W = 740, H = 250, padL = 46, padR = 26, padT = 20, padB = 36;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const px = (l) => padL + (l / 6) * plotW;
    const py = (p) => padT + (1 - p / 100) * plotH;

    const line = (key, color) => {
      const poly = pts.map((d) => `${px(d.lives)},${py(d[key])}`).join(" ");
      const dots = pts.map((d) => `<circle cx="${px(d.lives)}" cy="${py(d[key])}" r="4" fill="${color}" />`).join("");
      return `<polyline points="${poly}" fill="none" stroke="${color}" stroke-width="2.6" />${dots}`;
    };

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <rect x="${px(0)}" y="${padT}" width="${px(4) - px(0)}" height="${plotH}" fill="rgba(248,113,113,0.12)" />
        <text x="${px(2.4)}" y="${py(27)}" text-anchor="middle" fill="#fca5a5" font-size="12.5" font-weight="700">Encore &lt;5 Lives = 90%+ Loss Rate</text>
        ${[0, 20, 40, 60, 80, 100]
          .map(
            (g) => `<line x1="${padL}" y1="${py(g)}" x2="${W - padR}" y2="${py(g)}" stroke="#25314d" stroke-dasharray="3,3" />
                    <text x="${padL - 8}" y="${py(g) + 4}" text-anchor="end" fill="#6e7da0" font-size="10.5" font-family="monospace">${g}%</text>`
          )
          .join("")}
        ${line("boss1", "#38bdf8")}
        ${line("boss2", "#a78bfa")}
        ${line("encore", "#f87171")}
        ${pts.map((d) => `<text x="${px(d.lives)}" y="${H - 10}" text-anchor="middle" fill="${d.lives < 5 ? "#f4b942" : "#9aa8c7"}" font-size="11" font-family="monospace">${d.lives} ${d.lives === 1 ? "life" : "lives"}</text>`).join("")}
      </svg>`;
  }

  function renderStrategy() {
    const ds = strategy.difficultyScaling;
    const reg = strategy.playerSkillAndRegression;
    const lk = strategy.luckAndEldritch;
    const rr = strategy.rerolls;
    const dv = strategy.deathValue;
    const sl = strategy.spareLivesAndEncore;

    const mount = document.getElementById("strategyContent");
    mount.innerHTML = `
      <!-- 1. DIFFICULTY & BOSS SCALING -->
      <div class="strat-section" id="sec-scaling">
        <div class="two-col">
          <div class="card">
            <div class="card-head">
              <h3>Normal Enemy HP vs Clown (Linear Scaling)</h3>
              <span class="badge badge-gold">+9%/tier → +3%/Insanity</span>
            </div>
            <div class="chart-box">
              ${renderBarChartSvg(ds.normalEnemyHp, {
                valueKey: "bonusPct",
                labelKey: "tier",
                maxVal: 60,
                suffix: "%",
                colorFn: (d) => (d.tier.startsWith("Insanity") ? "#f4b942" : "#38bdf8"),
              })}
            </div>
            <div class="callout">${esc(ds.enemyDamageNote)}</div>
          </div>

          <div class="card">
            <div class="card-head">
              <h3>Automaton Boss HP Gain per Insanity Tier</h3>
              <span class="badge badge-cyan">Post Dec 17 Patch (~6%/tier)</span>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Boss</th><th>Round</th><th class="num">+HP / Insanity Tier</th><th class="num">Clear Rate (All Heroes)</th></tr></thead>
                <tbody>
                  ${ds.bossScaling.bosses
                    .map(
                      (b) => `
                    <tr>
                      <td><strong>${esc(b.name)}</strong></td>
                      <td class="muted">${esc(b.act)}</td>
                      <td class="num mono" style="color:var(--gold)">+${b.hpPerInsanity.toLocaleString()}</td>
                      <td class="num mono">${b.clearRateAllHeroes.toFixed(1)}%</td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
            <p class="small-note">${esc(ds.bossScaling.note)}</p>
          </div>
        </div>

        <div class="two-col">
          <div class="card">
            <div class="card-head"><h3>Eldritch Enemies per Run</h3><span class="badge badge-muted">Optional — Can Be Avoided</span></div>
            <div class="chart-box">
              ${renderBarChartSvg(ds.eldritchEnemiesPerRun, {
                valueKey: "count",
                labelKey: "tier",
                maxVal: 18,
                colorFn: (d) => (d.tier === "Puppet King" ? "#f4b942" : "#64748b"),
              })}
            </div>
            <p class="small-note">${esc(ds.eldritchNote)}</p>
          </div>

          <div class="card">
            <div class="card-head"><h3>Shop Offers With an Eldritch Augment</h3><span class="badge badge-cyan">Flat ~27.4% From Jester+</span></div>
            <div class="chart-box">
              ${renderBarChartSvg(ds.eldritchShopOfferPct, {
                valueKey: "pct",
                labelKey: "tier",
                maxVal: 32,
                suffix: "%",
                colorFn: (d) => (d.tier === "Jester" ? "#f4b942" : "#38bdf8"),
              })}
            </div>
            <div class="callout callout-good">${esc(ds.summary)}</div>
          </div>
        </div>
      </div>

      <!-- 2. SKILL VS UPGRADES REGRESSION -->
      <div class="strat-section" id="sec-regression">
        <div class="two-col">
          <div class="card">
            <div class="card-head"><h3>Who Plays Each Difficulty? (Selection Bias)</h3></div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Difficulty</th><th class="num">Raw Win Rate</th><th>Avg Dota Rank</th><th class="num">Avg Upgrade Pts</th></tr></thead>
                <tbody>
                  ${reg.byDifficulty
                    .map(
                      (d) => `
                    <tr>
                      <td><strong>${esc(d.tier)}</strong></td>
                      <td class="num mono">${d.rawWinRate.toFixed(1)}%</td>
                      <td>${esc(d.avgRank)}</td>
                      <td class="num mono" style="color:var(--gold)">${d.avgUpgradePoints.toFixed(1)}</td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
            <div class="callout">
              Puppet King has a higher raw win rate than Harlequin (<strong>25.6% vs 21.7%</strong>) only because its lobbies average <strong>34.0 upgrade points</strong> and higher MMR. Controlling for skill, draft, and points reveals Insanity is <strong>~28 percentage points harder</strong> than Harlequin.
            </div>
          </div>

          <div class="card">
            <div class="card-head"><h3>Experience vs Upgrade Points (Harlequin+)</h3><span class="badge badge-cyan">52,520 Runs</span></div>
            <div class="hbar-list" style="margin:12px 0">
              <div class="hbar-row">
                <div><strong>×2 Games Played</strong></div>
                <div class="hbar-track"><div class="hbar-fill" style="width:92%;background:var(--cyan)">Experience</div></div>
                <div class="num pos mono">+${reg.experienceVsUpgrades.harlequinPlus.doubleGames} pts</div>
              </div>
              <div class="hbar-row">
                <div><strong>+10 Upgrade Points</strong></div>
                <div class="hbar-track"><div class="hbar-fill" style="width:52%;background:var(--gold)">Upgrades</div></div>
                <div class="num pos mono">+${reg.experienceVsUpgrades.harlequinPlus.tenUpgradePoints} pts</div>
              </div>
            </div>
            <div class="formula-box">${esc(reg.experienceVsUpgrades.formula)}</div>
            <p class="small-note">
              ${esc(reg.experienceVsUpgrades.sampleSize)}. Adding first-10-game skill control shifted +10 points from <strong>+3.5 → +2.0</strong> win pts and doubling games from <strong>+0.4 → +2.2</strong> win pts overall.
            </p>
          </div>
        </div>
      </div>

      <!-- 3. LUCK & FORTUNE MYTHS -->
      <div class="strat-section" id="sec-luck">
        <div class="two-col">
          <div class="card">
            <div class="card-head"><h3>What the Hidden Luck Stat Actually Does</h3><span class="badge badge-red">Fortune 5–8 = -2.9% WR</span></div>
            <p class="muted" style="margin-top:0">${esc(lk.commonMistakeStat)}</p>
            <table class="data-table">
              <tbody>
                <tr><td class="muted">Luck per Node</td><td>${esc(lk.luckMechanics.perNode)}</td></tr>
                <tr><td class="muted">Rarity Shift</td><td>${esc(lk.luckMechanics.rarityEffect)}</td></tr>
                <tr><td class="muted">Legendary Effect</td><td><strong class="neg">${esc(lk.luckMechanics.legendaryEffect)}</strong></td></tr>
                <tr><td class="muted">Pity Counter</td><td>${esc(lk.luckMechanics.pityCounter)}</td></tr>
              </tbody>
            </table>
          </div>

          <div class="card">
            <div class="card-head"><h3>Fortune 4 Tooltip Myth &amp; Legendaries per Run</h3></div>
            <div class="callout callout-danger" style="margin-top:0;margin-bottom:14px">
              <strong>Tooltip claims Fortune 4 doubles Legendary chance</strong> — across ${esc(lk.fortune4Myth.tracked)}, item legendaries rose only from <strong>${lk.fortune4Myth.itemAugmentsF3}% → ${lk.fortune4Myth.itemAugmentsF4}%</strong> (raw augments: <strong>${lk.fortune4Myth.rawAugmentsF3}% → ${lk.fortune4Myth.rawAugmentsF4}%</strong>).
            </div>
            <div class="hbar-list">
              ${lk.legendariesPerRun
                .map(
                  (r, i) => `
                <div>
                  <div class="hbar-row">
                    <div><strong>${esc(r.build)}</strong></div>
                    <div class="hbar-track"><div class="hbar-fill" style="width:${(r.offered / 4) * 100}%;background:${i === 2 ? "var(--green)" : i === 1 ? "var(--gold)" : "#64748b"}">${r.offered} / run</div></div>
                    <div class="num mono">${r.offered}</div>
                  </div>
                  <div class="muted" style="font-size:11.5px;margin-top:3px">${esc(r.note)}</div>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>

      <!-- 4. ELDRITCH AUGMENTS & SHOP RNG -->
      <div class="strat-section" id="sec-eldritch">
        <div class="two-col">
          <div class="card">
            <div class="card-head"><h3>Eldritch Augments: Should You Avoid Them?</h3></div>
            <div class="callout callout-good" style="margin-top:0">
              <strong>Mixed Eldritch + Positive Augment:</strong> ${esc(lk.eldritchAugments.mixedAugmentImpact)}
            </div>
            <div class="callout" style="margin-top:10px">
              <strong>Full Eldritch Augment (debuff only):</strong> ${esc(lk.eldritchAugments.fullEldritchImpact)}
            </div>
            <table class="data-table" style="margin-top:12px">
              <thead><tr><th>Metric</th><th class="num">Fortune 0</th><th class="num">Fortune 4</th></tr></thead>
              <tbody>
                <tr><td>Full Eldritch Augments Bought / Round</td><td class="num mono">${lk.eldritchAugments.fortune0vs4PerRound.fortune0}</td><td class="num mono">${lk.eldritchAugments.fortune0vs4PerRound.fortune4}</td></tr>
                <tr><td>Full Eldritch Augments Bought / Game</td><td class="num mono">${lk.eldritchAugments.fortune0vs4PerGame.fortune0}</td><td class="num mono">${lk.eldritchAugments.fortune0vs4PerGame.fortune4}</td></tr>
              </tbody>
            </table>
          </div>

          <div class="card">
            <div class="card-head"><h3>Shop RNG Manipulation (Clean Component Odds)</h3><span class="badge badge-cyan">Up to 4.2× Offer Weight</span></div>
            <div class="hbar-list" style="margin-bottom:14px">
              ${lk.eldritchAugments.shopRngManipulation.multipliers
                .map(
                  (m) => `
                <div class="hbar-row">
                  <div>${esc(m.state)}</div>
                  <div class="hbar-track"><div class="hbar-fill" style="width:${(m.multiplier / 4.5) * 100}%;background:${m.multiplier > 1 ? "var(--cyan)" : m.multiplier < 1 ? "var(--red)" : "#64748b"}">${m.multiplier}×</div></div>
                  <div class="num mono">${m.multiplier}×</div>
                </div>`
                )
                .join("")}
            </div>
            <p class="small-note" style="margin-bottom:8px"><strong>Chance to re-see clean remaining component after N shops/rerolls:</strong>
              ${lk.eldritchAugments.shopRngManipulation.cleanComponentOddsByShop.map((c) => `<span class="badge badge-muted" style="margin:2px">${c.shops} shops: ${c.pct}%</span>`).join("")}
            </p>
            <p class="small-note">${esc(lk.eldritchAugments.shopRngManipulation.tip)}</p>
          </div>
        </div>
      </div>

      <!-- 5. REROLLS -->
      <div class="strat-section" id="sec-rerolls">
        <div class="card">
          <div class="card-head">
            <h3>Updated Reroll Cost Formula &amp; Pinning Rules</h3>
            <span class="badge badge-gold">Old Flat Base: ${rr.oldBasePrice}g → New Scaling: 50g / 125g / 200g</span>
          </div>
          <div class="two-col">
            <div class="chart-box">
              ${renderBarChartSvg(rr.newBasePrices, {
                valueKey: "price",
                labelKey: "act",
                maxVal: 230,
                suffix: "g",
                height: 185,
                colorFn: (_, i) => (i === 0 ? "#34d399" : i === 1 ? "#38bdf8" : "#f4b942"),
              })}
            </div>
            <div>
              <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;color:var(--text-dim)">
                ${rr.rules.map((r) => `<li>${esc(r)}</li>`).join("")}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. WHEN IS DYING WORTH IT -->
      <div class="strat-section" id="sec-deaths">
        <div class="card">
          <div class="card-head">
            <div>
              <h3>When Is Dying Worth It? (Team Deaths Each Objective Is Worth)</h3>
              <div class="muted" style="font-size:12px">Gold dashed line = 1.0 team death break-even threshold</div>
            </div>
            <div class="segmented" id="deathDiffToggle">
              <button class="seg-btn ${state.deathMode === "harlequinPK" ? "active" : ""}" data-dm="harlequinPK">Harlequin &amp; Puppet King</button>
              <button class="seg-btn ${state.deathMode === "insanity" ? "active" : ""}" data-dm="insanity">Insanity</button>
            </div>
          </div>
          <div class="hbar-list" id="deathBarsMount"></div>
        </div>
      </div>

      <!-- 7. SPARE LIVES & ENCORE -->
      <div class="strat-section" id="sec-lives">
        <div class="card">
          <div class="card-head">
            <h3>Boss Fight Survival Rate by Team Spare Lives</h3>
            <div class="legend-inline">
              <span class="leg-item"><span class="swatch" style="background:#38bdf8"></span>Stage 1 Boss</span>
              <span class="leg-item"><span class="swatch" style="background:#a78bfa"></span>Stage 2 Boss</span>
              <span class="leg-item"><span class="swatch" style="background:#f87171"></span>Puppet King Encore</span>
            </div>
          </div>
          <div class="chart-box">${renderSpareLivesSvg()}</div>
          <div class="two-col" style="margin-top:12px">
            <div class="callout callout-good" style="margin:0"><strong>Stage 1 &amp; 2 Bosses (3+ Lives):</strong> ${esc(sl.boss1And2Rule)}</div>
            <div class="callout callout-danger" style="margin:0"><strong>The Encore (&lt;5 Lives):</strong> ${esc(sl.encoreRule)}</div>
          </div>
        </div>
      </div>
    `;

    renderDeathBars();
    document.getElementById("deathDiffToggle").addEventListener("click", (e) => {
      const b = e.target.closest(".seg-btn");
      if (!b) return;
      state.deathMode = b.dataset.dm;
      document.querySelectorAll("#deathDiffToggle .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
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
        const color = val >= 1.2 ? "var(--green)" : val >= 1.0 ? "var(--gold)" : "var(--red)";
        return `
        <div>
          <div class="hbar-row">
            <div><strong>${esc(o.name)}</strong></div>
            <div class="hbar-track">
              <div class="hbar-fill" style="width:${(val / maxDeaths) * 100}%;background:${color}">${val >= 0.4 ? `${val.toFixed(2)} deaths` : ""}</div>
              <div class="hbar-refline" style="left:${refPct}%"></div>
            </div>
            <div class="num mono" style="color:${color};font-weight:700">${val.toFixed(2)}</div>
          </div>
          <div class="muted" style="font-size:11.5px;margin-top:2px">${esc(verdict)}</div>
        </div>`;
      })
      .join("");
  }

  // ==================== GLOBAL SEARCH ====================
  const searchInput = document.getElementById("globalSearch");
  const searchDrop = document.getElementById("globalSearchResults");

  function buildSearchIndex() {
    const idx = [];
    for (const h of heroes) {
      idx.push({ type: "Hero", title: h.name, sub: `${h.winRate}% WR · ${h.totalGames} games`, portrait: h.portrait, action: () => openHeroDetail(h.slug, "overview") });
    }
    // Unique souvenirs
    const souvMap = new Map();
    for (const h of heroes) {
      for (const s of h.startingSouvenirs) {
        if (!souvMap.has(s.name)) souvMap.set(s.name, []);
        souvMap.get(s.name).push(`${h.name} (${s.overall}%)`);
      }
    }
    for (const [name, list] of souvMap.entries()) {
      idx.push({
        type: "Souvenir",
        title: name,
        sub: `Top 12 on ${list.length} hero${list.length > 1 ? "es" : ""}: ${list.slice(0, 2).join(", ")}`,
        action: () => {
          state.explorerMode = "souvenirs";
          state.explorerQuery = name;
          document.querySelectorAll("#explorerModeToggle .seg-btn").forEach((x) => x.classList.toggle("active", x.dataset.mode === "souvenirs"));
          setTab("explorer");
          renderExplorer();
        },
      });
    }
    // NPCs
    for (const npc of Object.keys(heroes[0].npcs)) {
      idx.push({
        type: "NPC",
        title: npc,
        sub: "Compare across all 31 heroes",
        action: () => {
          state.explorerMode = "npcs";
          state.explorerNpc = npc;
          document.querySelectorAll("#explorerModeToggle .seg-btn").forEach((x) => x.classList.toggle("active", x.dataset.mode === "npcs"));
          setTab("explorer");
          renderExplorer();
        },
      });
    }
    return idx;
  }

  const searchIndex = buildSearchIndex();

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      searchDrop.classList.add("hidden");
      return;
    }
    const matches = searchIndex.filter((it) => it.title.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q)).slice(0, 12);
    if (!matches.length) {
      searchDrop.innerHTML = `<div class="search-item muted">No results for "${esc(q)}"</div>`;
    } else {
      searchDrop.innerHTML = matches
        .map(
          (m, i) => `
        <div class="search-item" data-sidx="${i}">
          <div class="search-item-left">
            ${m.portrait ? `<img class="portrait-xs" src="${esc(m.portrait)}" alt="" />` : ""}
            <div style="min-width:0">
              <div class="search-item-title">${esc(m.title)}</div>
              <div class="search-item-sub">${esc(m.sub)}</div>
            </div>
          </div>
          <span class="search-tag">${esc(m.type)}</span>
        </div>`
        )
        .join("");
      searchDrop.querySelectorAll(".search-item[data-sidx]").forEach((el) => {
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
    if (!e.target.closest(".global-search-wrap")) searchDrop.classList.add("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "SELECT") {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === "Escape") {
      closeLightbox();
      searchDrop.classList.add("hidden");
    } else if (!lightboxEl.classList.contains("hidden")) {
      if (e.key === "ArrowLeft") document.getElementById("lbPrev").click();
      if (e.key === "ArrowRight") document.getElementById("lbNext").click();
    }
  });

  // ==================== INIT ====================
  document.getElementById("heroQuickJump").innerHTML = heroes
    .map((h) => `<option value="${esc(h.slug)}">${esc(h.name)} (${h.winRate}%)</option>`)
    .join("");

  renderOverview();
  renderHeroesDirectory();
  renderBlessings();
  renderExplorer();
  renderStrategy();
})();
