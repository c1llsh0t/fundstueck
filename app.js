/* Fundstück – tägliches Wortschürfen. Kostenlos, ohne Server, Daten nur im Browser. */
(() => {
  "use strict";

  // ---------- Konstanten ----------
  const PROMPTS = window.FUNDSTUECK_PROMPTS;
  const PACKS = window.FUNDSTUECK_PACKS;
  const PER_ROUND = 7;
  const MAX_TRIES = 3;
  const EPOCH = "2026-12-01"; // Fundstück Nr. 1
  const TIERS = [
    { name: "Kiesel",  icon: "🪨", pts: 1,  share: "🪨" },
    { name: "Kupfer",  icon: "🟤", pts: 2,  share: "🟤" },
    { name: "Silber",  icon: "🥈", pts: 4,  share: "⚪" },
    { name: "Gold",    icon: "🥇", pts: 7,  share: "🟡" },
    { name: "Diamant", icon: "💎", pts: 10, share: "💎" },
  ];
  const MISS = { name: "Taubes Gestein", icon: "🕳️", pts: 0, share: "▪️" };
  const MAX_SCORE = PER_ROUND * TIERS[4].pts;
  const RANKS = [
    [0, "Sandschaufler"], [15, "Kieselsucher"], [25, "Stollengräber"],
    [35, "Silberschürfer"], [45, "Goldader-Finder"], [55, "Edelsteinjäger"], [65, "Legende der Tiefe"],
  ];

  // ---------- Hilfsfunktionen ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function norm(s) {
    return s.toLowerCase().trim()
      .replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/^(der|die|das|ein|eine|einen|the|a|an)\s+/, "")
      .replace(/[^a-z0-9]/g, "");
  }

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        rowMin = Math.min(rowMin, cur[j]);
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffled(arr, rand) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // Datum (lokal)
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = () => ymd(new Date());
  const dayNo = (s) => Math.round((parseYmd(s) - parseYmd(EPOCH)) / 86400000) + 1;
  const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const fmtDate = (s) => parseYmd(s).toLocaleDateString("de-CH", { weekday: "short", day: "numeric", month: "long" });

  // ---------- Index der Antworten ----------
  const INDEX = PROMPTS.map((p) => {
    const map = new Map();
    const groups = [];
    p.t.forEach((line, tier) => {
      line.split(",").map((x) => x.trim()).filter(Boolean).forEach((group) => {
        const variants = group.split("/").map((v) => v.trim()).filter(Boolean);
        const entry = { tier, label: cap(variants[0]) };
        let isNew = false;
        variants.forEach((v) => {
          const k = norm(v);
          if (k && !map.has(k)) { map.set(k, entry); isNew = true; }
        });
        if (isNew) groups.push(entry);
      });
    });
    return { map, groups, keys: [...map.keys()] };
  });

  function lookup(pi, input) {
    const { map, keys } = INDEX[pi];
    const k = norm(input);
    if (k.length < 2) return null;
    if (map.has(k)) return map.get(k);
    // Einzahl/Mehrzahl
    for (const suf of ["n", "en", "e", "s", "er", "nen"]) {
      if (map.has(k + suf)) return map.get(k + suf);
      if (k.endsWith(suf) && map.has(k.slice(0, -suf.length))) return map.get(k.slice(0, -suf.length));
    }
    // Tippfehler
    const max = k.length >= 9 ? 2 : k.length >= 5 ? 1 : 0;
    if (!max) return null;
    let best = null, bestD = max + 1;
    for (const key of keys) {
      const d = lev(k, key, max);
      if (d < bestD) { bestD = d; best = key; }
    }
    return best ? map.get(best) : null;
  }

  // ---------- Speicher ----------
  const store = {
    get(k, def) { try { const v = localStorage.getItem("fundstueck:" + k); return v ? JSON.parse(v) : def; } catch { return def; } },
    set(k, v) { try { localStorage.setItem("fundstueck:" + k, JSON.stringify(v)); } catch { /* privat-modus */ } },
  };
  const results = () => store.get("results", {});
  function saveResult(key, data) { const r = results(); r[key] = data; store.set("results", r); }
  function countFinds(answers) {
    const f = store.get("finds", [0, 0, 0, 0, 0, 0]);
    answers.forEach((a) => { f[a.tier < 0 ? 5 : a.tier]++; });
    store.set("finds", f);
  }

  // ---------- Runden ----------
  function dailyPrompts(date) {
    const idx = PROMPTS.map((_, i) => i);
    return shuffled(idx, rng(hash("fundstueck-" + date))).slice(0, PER_ROUND);
  }
  function packPrompts(pack) {
    const idx = PROMPTS.map((p, i) => (p.p === pack ? i : -1)).filter((i) => i >= 0);
    return shuffled(idx, Math.random).slice(0, PER_ROUND);
  }

  let run = null;  // { mode, key, title, prompts, i, answers, tries, wrong, phase }

  function startRun(mode, key, title, prompts) {
    const saved = key ? results()[key] : null;
    if (saved && saved.done) { run = { mode, key, title, ...saved }; return render("summary"); }
    run = saved && !saved.done
      ? { mode, key, title, ...saved, tries: 0, wrong: [], phase: "ask" }
      : { mode, key, title, prompts, i: 0, answers: [], tries: 0, wrong: [], phase: "ask" };
    render("play");
  }

  function persist() {
    if (!run.key) return;
    const { prompts, i, answers, done, score } = run;
    saveResult(run.key, { prompts, i, answers, done: !!done, score: score || 0 });
  }

  function submitAnswer(text) {
    const pi = run.prompts[run.i];
    const hit = lookup(pi, text);
    if (hit) {
      run.answers.push({ input: text.trim(), label: hit.label, tier: hit.tier });
      run.phase = "reveal";
    } else {
      run.tries++;
      run.wrong.push(text.trim());
      if (run.tries >= MAX_TRIES) {
        run.answers.push({ input: text.trim(), label: null, tier: -1 });
        run.phase = "reveal";
      } else {
        return render("play", { shake: true });
      }
    }
    persist();
    render("play");
  }

  function skip() {
    run.answers.push({ input: "", label: null, tier: -1 });
    run.phase = "reveal";
    persist();
    render("play");
  }

  function next() {
    run.i++;
    run.tries = 0; run.wrong = [];
    if (run.mode === "endless") {
      run.prompts.push(nextEndlessPrompt());
      run.phase = "ask";
      return render("play");
    }
    if (run.i >= run.prompts.length) return finish();
    run.phase = "ask";
    persist();
    render("play");
  }

  function finish() {
    run.done = true;
    run.score = run.answers.reduce((s, a) => s + (a.tier < 0 ? 0 : TIERS[a.tier].pts), 0);
    persist();
    countFinds(run.answers);
    if (run.mode === "endless") {
      const best = store.get("endlessBest", 0);
      if (run.answers.length >= 5) {
        const avg = run.score / run.answers.length;
        if (avg > best) store.set("endlessBest", Math.round(avg * 10) / 10);
      }
    }
    render("summary");
  }

  let endlessRecent = [];
  function nextEndlessPrompt() {
    let i;
    do { i = Math.floor(Math.random() * PROMPTS.length); } while (endlessRecent.includes(i) && endlessRecent.length < PROMPTS.length);
    endlessRecent.push(i);
    if (endlessRecent.length > Math.min(15, PROMPTS.length - 1)) endlessRecent.shift();
    return i;
  }

  // ---------- Darstellung ----------
  const app = $("#app");
  let current = "home";

  function render(view, opts = {}) {
    current = view;
    closeDrawer();
    const fn = VIEWS[view] || VIEWS.home;
    app.innerHTML = fn(opts);
    const bind = BIND[view];
    if (bind) bind(opts);
    window.scrollTo({ top: 0 });
  }

  function rankFor(score, max = MAX_SCORE) {
    const scaled = (score / max) * MAX_SCORE;
    let r = RANKS[0][1];
    for (const [min, name] of RANKS) if (scaled >= min) r = name;
    return r;
  }

  function tierOf(a) { return a.tier < 0 ? MISS : TIERS[a.tier]; }

  function strata(pi) {
    const g = INDEX[pi].groups;
    return `<div class="strata">${[0, 2, 4].map((t) => {
      const words = g.filter((x) => x.tier === t).slice(0, 6).map((x) => x.label);
      return words.length ? `<div><b class="tier-${t}">${TIERS[t].icon} ${TIERS[t].name}</b><span>${esc(words.join(", "))}${t === 4 ? " …" : ""}</span></div>` : "";
    }).join("")}</div>`;
  }

  const VIEWS = {
    home() {
      const d = today();
      const r = results()["day:" + d];
      const status = r && r.done
        ? `<p class="muted">Heute geschürft: <b>${r.score}/${MAX_SCORE}</b> · ${rankFor(r.score)}</p>
           <button class="btn" data-go="daily">Ergebnis ansehen</button>`
        : r ? `<button class="btn" data-go="daily">Schicht fortsetzen (${r.i}/${PER_ROUND})</button>`
        : `<button class="btn" data-go="daily">⛏️ Heutige Schicht starten</button>`;
      return `
        <section class="hero">
          <span class="gem">💎</span>
          <h1>Fundstück Nr. ${dayNo(d)}</h1>
          <p class="tag">${fmtDate(d)} · sieben Begriffe, für alle gleich.<br>Das Naheliegende ist Kiesel. Das Seltene ist Diamant.</p>
          ${status}
        </section>
        <div class="card">
          <b>So geht's</b>
          <p class="muted" style="margin:.4em 0 0">Zu jedem Begriff gibst du <b>eine</b> passende Antwort. Je weniger Leute darauf kommen würden, desto wertvoller dein Fund:</p>
          <p style="margin:.6em 0 0">${TIERS.map((t, i) => `<span class="tier-${i}">${t.icon} ${t.name} ${t.pts}</span>`).join(" · ")}</p>
        </div>
        <div class="grid">
          <button class="tile" data-go="endless"><b>♾️ Endlos</b><small>Schürfen ohne Ende</small></button>
          <button class="tile" data-go="packs"><b>🎒 Themen</b><small>${Object.keys(PACKS).length} Pakete</small></button>
          <button class="tile" data-go="archive"><b>🗓️ Archiv</b><small>Verpasste Tage</small></button>
          <button class="tile" data-go="stats"><b>📊 Funde</b><small>Deine Statistik</small></button>
        </div>`;
    },

    play(opts) {
      const pi = run.prompts[run.i];
      const p = PROMPTS[pi];
      const prog = run.mode === "endless"
        ? `<p class="center muted">Endlos · Begriff ${run.i + 1} · ${run.answers.reduce((s, a) => s + tierOf(a).pts, 0)} Punkte</p>`
        : `<div class="progress">${run.prompts.map((_, k) => `<i class="${k < run.i ? "done" : k === run.i ? "now" : ""}"></i>`).join("")}</div>`;

      if (run.phase === "reveal") {
        const a = run.answers[run.answers.length - 1];
        const t = tierOf(a);
        const cls = a.tier < 0 ? "tier-x" : "tier-" + a.tier;
        const last = run.mode !== "endless" && run.i === run.prompts.length - 1;
        return `
          ${prog}
          <p class="prompt-label center">${esc(run.title)}</p>
          <p class="prompt center">${esc(p.q)}</p>
          <div class="card reveal">
            <span class="find">${t.icon}</span>
            <div class="tier-name ${cls}">${t.name}</div>
            <div class="your">${a.label ? `Deine Antwort: <b>${esc(a.label)}</b>` : a.input ? "Keine passende Antwort gefunden." : "Übersprungen."}</div>
            <div class="pts">+${t.pts} Punkte</div>
            ${strata(pi)}
          </div>
          <button class="btn block" id="nextBtn">${last ? "Ergebnis ansehen" : "Weiter graben ⛏️"}</button>
          ${run.mode === "endless" ? `<p class="center"><button class="skip" id="endBtn">Endlos-Runde beenden</button></p>` : ""}`;
      }

      const left = MAX_TRIES - run.tries;
      return `
        ${prog}
        <p class="prompt-label center">${esc(run.title)} · Begriff ${run.i + 1}${run.mode === "endless" ? "" : " von " + run.prompts.length}</p>
        <p class="prompt center">${esc(p.q)}</p>
        <form class="answer-form ${opts.shake ? "shake" : ""}" id="answerForm" autocomplete="off">
          <input id="answer" placeholder="Deine Antwort …" maxlength="40" autocapitalize="off" spellcheck="false" aria-label="Antwort">
          <button class="btn" type="submit">⛏️</button>
        </form>
        <div class="tries">${run.wrong.length ? `<span class="bad">„${esc(run.wrong[run.wrong.length - 1])}“ kennen wir hier nicht.</span> Noch ${left} ${left === 1 ? "Versuch" : "Versuche"}.` : "Eine Antwort. Denk ums Eck."}</div>
        <p class="center"><button class="skip" id="skipBtn">Passen</button>${run.mode === "endless" && run.answers.length ? ` · <button class="skip" id="endBtn">Beenden</button>` : ""}</p>`;
    },

    summary() {
      const max = run.answers.length * TIERS[4].pts || MAX_SCORE;
      const isDaily = run.mode === "daily";
      return `
        <p class="prompt-label center">${esc(run.title)}</p>
        <div class="score-big">${run.score}<small style="font-size:1.2rem;color:var(--muted)"> / ${max}</small></div>
        <div class="rank">${rankFor(run.score, max)}</div>
        <p class="center" style="font-size:1.6rem;letter-spacing:4px">${run.answers.map((a) => tierOf(a).share).join("")}</p>
        <ul class="summary-list">${run.answers.map((a, k) => {
          const t = tierOf(a);
          return `<li><div><div class="q">${esc(PROMPTS[run.prompts[k]].q)}</div><div>${a.label ? esc(a.label) : "—"}</div></div>
                  <div class="a ${a.tier < 0 ? "tier-x" : "tier-" + a.tier}">${t.icon} ${t.name}</div></li>`;
        }).join("")}</ul>
        <div class="row">
          <button class="btn" id="shareBtn" style="flex:1">📋 Ergebnis teilen</button>
          ${isDaily ? `<button class="btn ghost" data-go="endless" style="flex:1">♾️ Endlos weiter</button>`
            : run.mode === "archive" ? `<button class="btn ghost" data-go="archive" style="flex:1">🗓️ Zum Archiv</button>`
            : `<button class="btn ghost" id="againBtn" style="flex:1">Nochmal</button>`}
        </div>
        ${isDaily ? `<p class="center muted" style="margin-top:22px">Morgen gibt's neue Begriffe. ⏳ <span id="countdown"></span></p>` : ""}`;
    },

    packs() {
      return `<h1>Themenpakete</h1><p class="muted">Sieben zufällige Begriffe aus einem Thema.</p>
        <div class="grid">${Object.entries(PACKS).map(([k, name]) => {
          const n = PROMPTS.filter((p) => p.p === k).length;
          return `<button class="tile" data-pack="${k}"><b>${esc(name)}</b><small>${n} Begriffe</small></button>`;
        }).join("")}</div>`;
    },

    archive() {
      const r = results();
      const t = today();
      const items = [];
      for (let d = t; d >= EPOCH && items.length < 60; d = addDays(d, -1)) items.push(d);
      return `<h1>Archiv</h1><p class="muted">Jede Tagesschicht bleibt spielbar.</p>
        <div class="grid">${items.map((d) => {
          const x = r["day:" + d];
          const st = x && x.done ? `✅ ${x.score}/${MAX_SCORE}` : x ? `⏸️ ${x.i}/${PER_ROUND}` : "Noch nicht gespielt";
          return `<button class="tile" data-day="${d}"><b>Nr. ${dayNo(d)}</b><small>${fmtDate(d)}<br>${st}</small></button>`;
        }).join("")}</div>`;
    },

    stats() {
      const r = results();
      const days = Object.entries(r).filter(([k, v]) => k.startsWith("day:") && v.done).map(([k, v]) => ({ d: k.slice(4), s: v.score }));
      const played = days.length;
      const best = played ? Math.max(...days.map((x) => x.s)) : 0;
      const avg = played ? Math.round(days.reduce((s, x) => s + x.s, 0) / played) : 0;
      const set = new Set(days.map((x) => x.d));
      let streak = 0;
      let d = set.has(today()) ? today() : addDays(today(), -1);
      while (set.has(d)) { streak++; d = addDays(d, -1); }
      const f = store.get("finds", [0, 0, 0, 0, 0, 0]);
      const maxF = Math.max(1, ...f);
      const colors = ["var(--t0)", "var(--t1)", "var(--t2)", "var(--t3)", "var(--t4)", "var(--bad)"];
      const labels = [...TIERS.map((t) => t.icon + " " + t.name), MISS.icon + " Taub"];
      return `<h1>Meine Funde</h1>
        <div class="stats">
          <div class="stat"><b>${played}</b><small>Schichten</small></div>
          <div class="stat"><b>${streak}</b><small>Tage am Stück</small></div>
          <div class="stat"><b>${best}</b><small>Bestwert</small></div>
          <div class="stat"><b>${avg}</b><small>Durchschnitt</small></div>
        </div>
        <h2>Alle Funde</h2>
        <div class="bars">${f.map((n, i) => `<div class="bar"><span class="lbl">${labels[i]}</span><span class="track"><span class="fill" style="display:block;width:${(n / maxF) * 100}%;background:${colors[i]}"></span></span><span class="n">${n}</span></div>`).join("")}</div>
        <p class="muted">Endlos-Bestschnitt: <b>${store.get("endlessBest", 0)}</b> Punkte pro Begriff</p>`;
    },

    settings() {
      const s = store.get("settings", {});
      return `<h1>Einstellungen</h1>
        <label class="switch"><span>Helles Design</span><input type="checkbox" id="lightToggle" ${s.light ? "checked" : ""}></label>
        <div class="switch"><span>Alle Daten löschen</span><button class="btn small ghost" id="resetBtn">Löschen</button></div>
        <p class="muted">Alles wird nur in deinem Browser gespeichert. Kein Konto, keine Werbung, kein Tracking.</p>`;
    },

    help() {
      return `<h1>Anleitung &amp; FAQ</h1>
        <details open><summary>Wie funktioniert Fundstück?</summary>
          <p>Jeden Tag gibt es sieben Begriffe – für alle gleich. Zu jedem gibst du eine Antwort. Häufige Antworten bringen wenig, seltene viel: ${TIERS.map((t) => `${t.icon} ${t.name} (${t.pts})`).join(", ")}.</p></details>
        <details><summary>Was, wenn meine Antwort nicht erkannt wird?</summary>
          <p>Du hast ${MAX_TRIES} Versuche pro Begriff. Tippfehler, Ein- und Mehrzahl und Schweizer/österreichische Varianten werden meist erkannt. Danach zählt der Begriff als taubes Gestein (0 Punkte).</p></details>
        <details><summary>Woher kommt die Seltenheit?</summary>
          <p>Jeder Begriff hat eine Liste möglicher Antworten in fünf Schichten, von „sagt fast jeder“ bis „kommt kaum jemand drauf“. Die Listen liegen offen in <code>data.js</code> und können erweitert werden.</p></details>
        <details><summary>Kostet das etwas?</summary>
          <p>Nein. Fundstück ist komplett kostenlos und Open Source (MIT-Lizenz). Alle Modi sind frei.</p></details>
        <details><summary>Kann ich eigene Begriffe hinzufügen?</summary>
          <p>Ja – im Repository einfach einen Eintrag in <code>data.js</code> ergänzen.</p></details>`;
    },
  };
  VIEWS.daily = VIEWS.home;

  // ---------- Ereignisse ----------
  const BIND = {
    play() {
      const form = $("#answerForm");
      if (form) {
        const input = $("#answer");
        input.focus();
        form.addEventListener("submit", (e) => { e.preventDefault(); if (input.value.trim()) submitAnswer(input.value); });
        $("#skipBtn").addEventListener("click", skip);
      }
      const nb = $("#nextBtn");
      if (nb) { nb.addEventListener("click", next); nb.focus(); }
      const eb = $("#endBtn");
      if (eb) eb.addEventListener("click", () => {
        if (run.phase === "ask") run.prompts.length = run.answers.length;
        finish();
      });
    },
    summary() {
      $("#shareBtn").addEventListener("click", share);
      const again = $("#againBtn");
      if (again) again.addEventListener("click", () => {
        if (run.mode === "endless") startEndless();
        else if (run.mode === "pack") startPack(run.packKey);
        else if (run.mode === "archive") startDaily(run.date);
      });
      const cd = $("#countdown");
      if (cd) {
        const tick = () => {
          if (!document.body.contains(cd)) return clearInterval(timer);
          const now = new Date(); const tm = new Date(now); tm.setHours(24, 0, 0, 0);
          const s = Math.max(0, Math.floor((tm - now) / 1000));
          cd.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
        };
        const timer = setInterval(tick, 1000); tick();
      }
    },
    settings() {
      $("#lightToggle").addEventListener("change", (e) => {
        const s = store.get("settings", {}); s.light = e.target.checked; store.set("settings", s); applyTheme();
      });
      $("#resetBtn").addEventListener("click", () => {
        if (!confirm("Wirklich alle Ergebnisse und Statistiken löschen?")) return;
        ["results", "finds", "endlessBest"].forEach((k) => { try { localStorage.removeItem("fundstueck:" + k); } catch {} });
        toast("Alles gelöscht"); render("home");
      });
    },
  };

  function share() {
    const title = run.mode === "daily" || run.mode === "archive" ? `Fundstück Nr. ${dayNo(run.date)}` : `Fundstück · ${run.title}`;
    const max = run.answers.length * TIERS[4].pts;
    const text = `${title} ⛏️ ${run.score}/${max}\n${run.answers.map((a) => tierOf(a).share).join("")}\n${rankFor(run.score, max)}\n${location.href.split("#")[0]}`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast("Kopiert!"), () => toast("Kopieren nicht möglich"));
  }

  function startDaily(date = today()) {
    const isToday = date === today();
    startRun(isToday ? "daily" : "archive", "day:" + date, `Fundstück Nr. ${dayNo(date)}`, dailyPrompts(date));
    run.date = date;
  }
  function startEndless() {
    endlessRecent = [];
    run = { mode: "endless", key: null, title: "Endlos", prompts: [nextEndlessPrompt()], i: 0, answers: [], tries: 0, wrong: [], phase: "ask" };
    render("play");
  }
  function startPack(k) {
    run = { mode: "pack", key: null, title: PACKS[k], packKey: k, prompts: packPrompts(k), i: 0, answers: [], tries: 0, wrong: [], phase: "ask" };
    render("play");
  }

  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) {
      const v = go.dataset.go;
      if (v === "daily") return startDaily();
      if (v === "endless") return startEndless();
      return render(v);
    }
    const pk = e.target.closest("[data-pack]");
    if (pk) return startPack(pk.dataset.pack);
    const dy = e.target.closest("[data-day]");
    if (dy) return startDaily(dy.dataset.day);
    const nav = e.target.closest(".drawer [data-view]");
    if (nav) {
      const v = nav.dataset.view;
      if (v === "endless") return startEndless();
      return render(v);
    }
  });

  // Menü
  const drawer = $("#drawer"), scrim = $("#scrim");
  function openDrawer() { drawer.classList.add("open"); scrim.classList.add("show"); drawer.setAttribute("aria-hidden", "false"); }
  function closeDrawer() { drawer.classList.remove("open"); scrim.classList.remove("show"); drawer.setAttribute("aria-hidden", "true"); }
  $("#menuBtn").addEventListener("click", openDrawer);
  scrim.addEventListener("click", closeDrawer);
  $("#logoBtn").addEventListener("click", () => render("home"));
  $("#helpBtn").addEventListener("click", () => render("help"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }

  function applyTheme() { document.documentElement.classList.toggle("light", !!store.get("settings", {}).light); }

  // Für Tests
  window.__fundstueck = { lookup, norm, dailyPrompts, INDEX };

  applyTheme();
  render("home");
})();
