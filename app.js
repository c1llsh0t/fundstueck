/* Plunge – der tägliche Tauchgang / the daily plunge.
   Kostenlos, Open Source (MIT). Kein Server, alle Daten bleiben im Browser. */
(() => {
  "use strict";

  // ================= Daten & Konstanten =================
  const DE = window.FUNDSTUECK_PROMPTS;
  const EN = window.PLUNGE_PROMPTS_EN;
  const PACK_KEYS = Object.keys(window.FUNDSTUECK_PACKS);
  const PER_DIVE = 7;
  const SECONDS = 25;
  const EPOCH = "2026-12-01";          // Tauchgang Nr. 1
  const POINTS = [10, 25, 45, 70, 100]; // pro Schicht
  const MAX_SCORE = PER_DIVE * 100;     // 700
  const M_PER_POINT = 15;               // 700 Punkte = 10 500 m
  const MAX_DEPTH = MAX_SCORE * M_PER_POINT;
  const EMOJI = ["🫧", "🐠", "🐬", "🐙", "🦑"];
  const MISS_EMOJI = "❌";

  const STR = {
    de: {
      sub: "der tägliche Tauchgang",
      rules: `${PER_DIVE} Begriffe · ${SECONDS} Sekunden · seltene Antworten sinken tiefer`,
      dive: "▼ Abtauchen ▼", resume: "▼ Weitertauchen ▼", seeResult: "Heutigen Tauchgang ansehen",
      diveNo: "Tauchgang", archive: "Archiv", archiveSub: "Verpasste Tage", packs: "Themenpakete", packsSub: "Nach Thema tauchen",
      endless: "Endlos", endlessSub: "Ohne Grund", party: "Tauchparty", partySub: "Mehrere Spieler, ein Gerät",
      stats: "Meine Tauchgänge", settings: "Einstellungen", helpTitle: "Anleitung & FAQ", today: "Heutiger Tauchgang",
      foot: "Kostenlos & Open Source · keine Werbung · kein Konto",
      prompt: "Begriff", of: "von", placeholder: "Deine Antwort …", unknown: (w) => `„${w}“ kennen wir hier nicht – schnell, was anderes!`,
      oneThing: "Nenne eine Sache. Das Offensichtliche treibt oben.", pass: "Passen", end: "Beenden",
      timeUp: "Zeit abgelaufen", passed: "Gepasst", yours: "Deine Antwort",
      tiers: ["Treibt oben", "Flach", "Gut getaucht", "Tief", "Abgrund-Fund"], missTier: "Nichts gefunden",
      next: "Weiter abtauchen ▼", toResult: "Auftauchen & Ergebnis", layers: ["Oberfläche", "Mittelwasser", "Abgrund"],
      points: "Punkte", depth: "Tiefe", score: "Punkte",
      share: "📋 Teilen", copied: "Kopiert!", again: "Nochmal", toArchive: "Zum Archiv", endlessOn: "♾️ Endlos weiter",
      tomorrow: "Neuer Tauchgang in", notPlayed: "Noch nicht getaucht",
      packsIntro: "Sieben zufällige Begriffe aus einem Thema.", archiveIntro: "Jeder Tauchgang bleibt spielbar.",
      played: "Tauchgänge", streak: "Tage am Stück", best: "Tiefster", avg: "Durchschnitt", finds: "Alle Funde",
      endlessBest: "Endlos-Bestschnitt pro Begriff", lang: "Sprache", reset: "Alle Daten löschen", resetBtn: "Löschen",
      resetQ: "Wirklich alle Ergebnisse löschen?", deleted: "Gelöscht", privacy: "Alles wird nur in deinem Browser gespeichert. Kein Konto, keine Werbung, kein Tracking.",
      partyIntro: "Alle spielen dieselben sieben Begriffe nacheinander auf diesem Gerät. Wer kommt am tiefsten?",
      player: "Spieler", addPlayer: "+ Spieler", start: "Party starten", handTo: (n) => `Gib das Gerät an ${n}`,
      ready: "Bereit – abtauchen!", leaderboard: "Rangliste", newParty: "Neue Party", needTwo: "Mindestens 2 Namen eingeben",
      endlessTitle: "Endlos", dailyTitle: (n) => `Tauchgang #${n}`,
      help: [
        ["Wie funktioniert's?", `Jeden Tag gibt es ${PER_DIVE} Begriffe – für alle gleich. Du hast ${SECONDS} Sekunden, um eine passende Sache zu nennen.`],
        ["Wie wird gezählt?", `Häufige Antworten bringen wenig, seltene viel: ${POINTS.join(" / ")} Punkte. Jeder Punkt lässt dich ${M_PER_POINT} m sinken. ${MAX_SCORE} Punkte = ${MAX_DEPTH.toLocaleString("de-CH")} m, der Grabenboden.`],
        ["Was, wenn meine Antwort nicht erkannt wird?", "Einfach schnell etwas anderes eintippen, solange die Zeit läuft. Tippfehler, Mehrzahl und ä/ae werden erkannt."],
        ["Kann ich nochmal tauchen?", "Ein Tauchgang pro Tag. Für mehr gibt's Endlos, Themenpakete und das Archiv."],
        ["Kostet das was?", "Nein. Plunge ist komplett kostenlos und Open Source (MIT-Lizenz)."],
      ],
      ranks: ["Planschbecken", "Schnorchler", "Sporttaucher", "Tiefseetaucher", "U-Boot-Kapitän", "Grabenforscher", "Legende der Tiefe"],
      zones: ["Oberfläche", "Dämmerzone", "Mitternachtszone", "Abyssal", "Hadal", "Grabenboden"],
      facts: [
        [40, "Rotes Licht ist hier fast vollständig verschluckt"],
        [200, "DÄMMERZONE – zu dunkel, damit Pflanzen wachsen"],
        [500, "Wasserdruck: rund 50-mal so stark wie an der Oberfläche"],
        [830, "Der Burj Khalifa wäre hier komplett unter Wasser"],
        [1000, "MITTERNACHTSZONE – kein Sonnenlicht mehr"],
        [2000, "Viele Tiere leuchten hier selbst (Biolumineszenz)"],
        [3000, "Das Wasser hat nur noch etwa 2–4 °C"],
        [3700, "Durchschnittliche Tiefe der Weltmeere"],
        [4000, "ABYSSAL – die weite Tiefseeebene"],
        [6000, "HADAL – nur noch in Tiefseegräben"],
        [8849, "Der Mount Everest wäre hier ganz versunken"],
        [10500, "GRABENBODEN – perfekter Tauchgang!"],
      ],
    },
    en: {
      sub: "the daily plunge",
      rules: `${PER_DIVE} prompts · ${SECONDS} seconds · rare answers sink deeper`,
      dive: "▼ Start the plunge ▼", resume: "▼ Keep diving ▼", seeResult: "See today's dive",
      diveNo: "Dive", archive: "Archive", archiveSub: "Missed days", packs: "Themed packs", packsSub: "Dive by topic",
      endless: "Unlimited", endlessSub: "Bottomless", party: "Dive party", partySub: "Several players, one device",
      stats: "My dives", settings: "Settings", helpTitle: "How to play & FAQ", today: "Today's dive",
      foot: "Free & open source · no ads · no account",
      prompt: "Prompt", of: "of", placeholder: "Your answer …", unknown: (w) => `We don't know "${w}" – quick, try another!`,
      oneThing: "Name one thing. The obvious floats.", pass: "Pass", end: "End",
      timeUp: "Time's up", passed: "Passed", yours: "Your answer",
      tiers: ["Floats", "Shallow", "Good dive", "Deep", "Abyss find"], missTier: "Nothing found",
      next: "Dive deeper ▼", toResult: "Surface & results", layers: ["Surface", "Midwater", "Abyss"],
      points: "points", depth: "Depth", score: "Score",
      share: "📋 Share", copied: "Copied!", again: "Again", toArchive: "To the archive", endlessOn: "♾️ Keep going",
      tomorrow: "New dive in", notPlayed: "Not dived yet",
      packsIntro: "Seven random prompts from one topic.", archiveIntro: "Every dive stays playable.",
      played: "Dives", streak: "Day streak", best: "Deepest", avg: "Average", finds: "All finds",
      endlessBest: "Unlimited best average per prompt", lang: "Language", reset: "Delete all data", resetBtn: "Delete",
      resetQ: "Really delete all results?", deleted: "Deleted", privacy: "Everything is stored only in your browser. No account, no ads, no tracking.",
      partyIntro: "Everyone plays the same seven prompts in turn on this device. Who sinks deepest?",
      player: "Player", addPlayer: "+ Player", start: "Start party", handTo: (n) => `Pass the device to ${n}`,
      ready: "Ready – dive!", leaderboard: "Leaderboard", newParty: "New party", needTwo: "Enter at least 2 names",
      endlessTitle: "Unlimited", dailyTitle: (n) => `Dive #${n}`,
      help: [
        ["How does it work?", `Every day there are ${PER_DIVE} prompts – the same for everyone. You have ${SECONDS} seconds to name one thing that fits.`],
        ["How is it scored?", `Common answers score little, rare ones a lot: ${POINTS.join(" / ")} points. Every point sinks you ${M_PER_POINT} m. ${MAX_SCORE} points = ${MAX_DEPTH.toLocaleString("en")} m, the trench floor.`],
        ["What if my answer isn't recognised?", "Just type something else while the clock runs. Typos and plurals are recognised."],
        ["Can I dive again?", "One dive per day. For more, try Unlimited, themed packs and the archive."],
        ["Does it cost anything?", "No. Plunge is completely free and open source (MIT licence)."],
      ],
      ranks: ["Paddling pool", "Snorkeller", "Sport diver", "Deep-sea diver", "Sub captain", "Trench explorer", "Legend of the deep"],
      zones: ["Surface", "Twilight zone", "Midnight zone", "Abyssal zone", "Hadal zone", "Trench floor"],
      facts: [
        [40, "Red light is almost completely absorbed by now"],
        [200, "TWILIGHT ZONE – too dark for plants to grow"],
        [500, "Water pressure: about 50 times the surface"],
        [830, "The Burj Khalifa would be fully underwater here"],
        [1000, "MIDNIGHT ZONE – no more sunlight"],
        [2000, "Many animals make their own light here"],
        [3000, "The water is only about 2–4 °C"],
        [3700, "Average depth of the world's oceans"],
        [4000, "ABYSSAL ZONE – the vast deep-sea plain"],
        [6000, "HADAL ZONE – only found in ocean trenches"],
        [8849, "Mount Everest would be completely submerged"],
        [10500, "TRENCH FLOOR – a perfect dive!"],
      ],
    },
  };
  const ZONE_START = [0, 200, 1000, 4000, 6000, 10500];

  // ================= Speicher =================
  const store = {
    get(k, d) { try { const v = localStorage.getItem("plunge:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("plunge:" + k, JSON.stringify(v)); } catch { /* privat */ } },
    del(k) { try { localStorage.removeItem("plunge:" + k); } catch { /* */ } },
  };
  let lang = store.get("lang", (navigator.language || "de").toLowerCase().startsWith("de") ? "de" : "en");
  const S = () => STR[lang];
  const PROMPTS = () => (lang === "en" ? EN : DE);

  // ================= Hilfen =================
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fmtM = (m) => Math.round(m).toLocaleString(lang === "de" ? "de-CH" : "en") + " m";
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = () => ymd(new Date());
  const dayNo = (s) => Math.round((parseYmd(s) - parseYmd(EPOCH)) / 86400000) + 1;
  const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const fmtDate = (s) => parseYmd(s).toLocaleDateString(lang === "de" ? "de-CH" : "en-GB", { weekday: "short", day: "numeric", month: "short" });

  function norm(s) {
    return s.toLowerCase().trim()
      .replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/^(der|die|das|ein|eine|einen|the|a|an|some)\s+/, "")
      .replace(/[^a-z0-9]/g, "");
  }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffled(arr, rand) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ================= Antwort-Index =================
  const INDEX = { de: [], en: [] };
  function index(pi) {
    if (INDEX[lang][pi]) return INDEX[lang][pi];
    const map = new Map(); const groups = [];
    PROMPTS()[pi].t.forEach((line, tier) => {
      line.split(",").map((x) => x.trim()).filter(Boolean).forEach((group) => {
        const variants = group.split("/").map((v) => v.trim()).filter(Boolean);
        const entry = { tier, label: cap(variants[0]) }; let isNew = false;
        variants.forEach((v) => { const k = norm(v); if (k && !map.has(k)) { map.set(k, entry); isNew = true; } });
        if (isNew) groups.push(entry);
      });
    });
    return (INDEX[lang][pi] = { map, groups, keys: [...map.keys()] });
  }
  function lookup(pi, input) {
    const { map, keys } = index(pi);
    const k = norm(input);
    if (k.length < 2) return null;
    if (map.has(k)) return map.get(k);
    for (const suf of ["s", "es", "n", "en", "e", "er", "nen", "ies"]) {
      if (map.has(k + suf)) return map.get(k + suf);
      if (k.endsWith(suf) && map.has(k.slice(0, -suf.length))) return map.get(k.slice(0, -suf.length));
    }
    if (k.endsWith("ies") && map.has(k.slice(0, -3) + "y")) return map.get(k.slice(0, -3) + "y");
    const max = k.length >= 9 ? 2 : k.length >= 5 ? 1 : 0;
    if (!max) return null;
    let best = null, bestD = max + 1;
    for (const key of keys) { const d = lev(k, key, max); if (d < bestD) { bestD = d; best = key; } }
    return best ? map.get(best) : null;
  }

  // ================= Tiefe =================
  const depthOf = (score) => score * M_PER_POINT;
  const zoneOf = (m) => { let z = 0; ZONE_START.forEach((s, i) => { if (m >= s) z = i; }); return S().zones[z]; };
  const rankOf = (score, max = MAX_SCORE) => { const r = S().ranks; return r[Math.min(r.length - 1, Math.floor((score / max) * r.length))]; };
  const sumScore = (answers) => answers.reduce((s, a) => s + (a.tier < 0 ? 0 : POINTS[a.tier]), 0);

  function setSea(m) {
    const sea = $("#sea");
    if (m == null) { sea.classList.add("surface"); sea.style.cssText = ""; return; }
    sea.classList.remove("surface");
    const f = Math.min(1, m / MAX_DEPTH);
    const l1 = 42 - 38 * Math.pow(f, 0.6), l2 = 26 - 24 * Math.pow(f, 0.5);
    const h = 200 + 25 * f;
    sea.style.setProperty("--sea-top", `hsl(${h} 70% ${l1}%)`);
    sea.style.setProperty("--sea-bot", `hsl(${h + 10} 70% ${Math.max(2, l2)}%)`);
  }
  function setGauge(m) {
    const g = $("#gauge");
    if (m == null) { g.classList.remove("show"); return; }
    g.classList.add("show");
    const p = Math.min(100, (m / MAX_DEPTH) * 100);
    $("#gaugeFill").style.height = p + "%";
    $("#gaugeDiver").style.top = p + "%";
  }

  // ================= Ergebnisse =================
  const results = () => store.get("results", {});
  function saveResult(key, data) { const r = results(); r[key] = data; store.set("results", r); }
  function countFinds(answers) {
    const f = store.get("finds", [0, 0, 0, 0, 0, 0]);
    answers.forEach((a) => f[a.tier < 0 ? 5 : a.tier]++);
    store.set("finds", f);
  }

  // ================= Runden =================
  const dailyPrompts = (date) => shuffled(DE.map((_, i) => i), rng(hash("plunge-" + date))).slice(0, PER_DIVE);
  const packPrompts = (pack) => shuffled(DE.map((p, i) => (p.p === pack ? i : -1)).filter((i) => i >= 0), Math.random).slice(0, PER_DIVE);
  const randomPrompts = (n) => shuffled(DE.map((_, i) => i), Math.random).slice(0, n);

  let run = null;
  let timer = null;

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function startDaily(date = today()) {
    const key = "day:" + date;
    const saved = results()[key];
    run = { mode: date === today() ? "daily" : "archive", key, date, prompts: dailyPrompts(date), i: 0, answers: [], phase: "ask" };
    if (saved) { run.i = saved.answers.length; run.answers = saved.answers; if (saved.done) { run.done = true; run.score = saved.score; return render("summary"); } }
    render("play");
  }
  function startPack(k) { run = { mode: "pack", pack: k, prompts: packPrompts(k), i: 0, answers: [], phase: "ask" }; render("play"); }
  let recent = [];
  function nextEndless() {
    let i, guard = 0;
    do { i = Math.floor(Math.random() * DE.length); } while (recent.includes(i) && ++guard < 200);
    recent.push(i); if (recent.length > 20) recent.shift();
    return i;
  }
  function startEndless() { recent = []; run = { mode: "endless", prompts: [nextEndless()], i: 0, answers: [], phase: "ask" }; render("play"); }
  function startParty(names) {
    const prompts = randomPrompts(PER_DIVE);
    run = { mode: "party", prompts, players: names.map((n) => ({ name: n, answers: [] })), p: 0, i: 0, answers: [], phase: "handover" };
    render("play");
  }

  function title() {
    const s = S();
    if (run.mode === "daily" || run.mode === "archive") return s.dailyTitle(dayNo(run.date));
    if (run.mode === "pack") return lang === "de" ? window.FUNDSTUECK_PACKS[run.pack] : PACK_EN[run.pack];
    if (run.mode === "endless") return s.endlessTitle;
    return `${s.party} · ${run.players[run.p].name}`;
  }
  const PACK_EN = { essen: "Food & drink", tiere: "Animals", natur: "Nature & world", alltag: "Everyday life", freizeit: "Sport & leisure", wissen: "Knowledge & culture" };

  function persist() {
    if (!run.key) return;
    saveResult(run.key, { answers: run.answers, done: !!run.done, score: run.score || 0 });
  }

  function answer(entry, input) {
    stopTimer();
    run.answers.push(entry ? { input, label: entry.label, tier: entry.tier } : { input, label: null, tier: -1 });
    run.phase = "reveal";
    persist();
    render("play");
  }

  function next() {
    run.i++;
    if (run.mode === "endless") { run.prompts.push(nextEndless()); run.phase = "ask"; return render("play"); }
    if (run.i >= run.prompts.length) {
      if (run.mode === "party") {
        run.players[run.p].answers = run.answers;
        if (run.p < run.players.length - 1) { run.p++; run.i = 0; run.answers = []; run.phase = "handover"; return render("play"); }
        run.players.forEach((pl) => countFinds(pl.answers));
        return render("party-result");
      }
      return finish();
    }
    run.phase = "ask";
    render("play");
  }

  function finish() {
    stopTimer();
    run.done = true;
    run.score = sumScore(run.answers);
    persist();
    countFinds(run.answers);
    if (run.mode === "endless" && run.answers.length >= 5) {
      const avg = Math.round((run.score / run.answers.length) * 10) / 10;
      if (avg > store.get("endlessBest", 0)) store.set("endlessBest", avg);
    }
    render("summary");
  }

  // ================= Ansichten =================
  const app = $("#app");

  function render(view) {
    stopTimer();
    closeDrawer();
    document.documentElement.lang = lang;
    $("#langBtn").textContent = lang.toUpperCase();
    buildDrawer();
    app.innerHTML = VIEWS[view]();
    (BIND[view] || (() => {}))();
    const ingame = view === "play" || view === "summary";
    if (view === "home") { setSea(null); setGauge(null); }
    else if (!ingame) { setSea(800); setGauge(null); }
    window.scrollTo({ top: 0 });
  }

  function layerList(pi) {
    const g = index(pi).groups; const s = S();
    return `<div class="layers">${[[0, 0], [2, 1], [4, 2]].map(([t, li]) => {
      const w = g.filter((x) => x.tier === t).slice(0, 5).map((x) => x.label);
      return w.length ? `<div><b class="tier-${t}">${EMOJI[t]} ${s.layers[li]}</b><span>${esc(w.join(", "))}${t === 4 ? " …" : ""}</span></div>` : "";
    }).join("")}</div>`;
  }

  const VIEWS = {
    home() {
      const s = S(); const d = today(); const r = results()["day:" + d];
      const main = r && r.done ? `<button class="btn daily-btn" data-act="daily">${s.seeResult} · ${fmtM(depthOf(r.score))}</button>`
        : r && r.answers.length ? `<button class="btn daily-btn" data-act="daily">${s.resume}</button>`
        : `<button class="btn daily-btn" data-act="daily">${s.dive}</button>`;
      return `
        <section class="hero">
          <h1>PLUNGE</h1>
          <p class="sub">${s.sub}</p>
          <p class="rules">${s.rules}</p>
        </section>
        <div class="home-actions">
          ${main}
          <p class="dive-no center">${s.diveNo.toUpperCase()} #${dayNo(d)} · ${fmtDate(d)}</p>
          <div class="mini-links">
            <button data-act="party">🐡 <b>${s.party}</b><small>${s.partySub}</small></button>
            <button data-act="endless">♾️ <b>${s.endless}</b><small>${s.endlessSub}</small></button>
            <button data-view="packs">🎒 <b>${s.packs}</b><small>${s.packsSub}</small></button>
            <button data-view="archive">⟲ <b>${s.archive}</b><small>${s.archiveSub}</small></button>
          </div>
        </div>`;
    },

    play() {
      const s = S();
      const score = sumScore(run.answers);
      const depth = depthOf(score);
      if (run.phase === "handover") {
        setSea(0); setGauge(0);
        return `<div class="card center" style="margin-top:18vh">
          <p class="prompt-label">${s.party}</p>
          <h1>${esc(s.handTo(run.players[run.p].name))}</h1>
          <p class="muted">${s.player} ${run.p + 1} ${s.of} ${run.players.length}</p>
          <button class="btn block" id="readyBtn">${s.ready}</button></div>`;
      }
      setSea(depth); setGauge(depth);
      const pi = run.prompts[run.i];
      const p = PROMPTS()[pi];
      const hud = `
        <div class="hud">
          <div><div class="depth" id="depthNum">${fmtM(depth)}</div><div class="zone">${zoneOf(depth)}</div></div>
          <div class="score"><small class="muted">${s.score}</small><b>${score}</b></div>
        </div>
        ${run.mode === "endless" ? "" : `<div class="dots">${run.prompts.map((_, k) => `<i class="${k < run.i || (k === run.i && run.phase === "reveal") ? "done" : k === run.i ? "now" : ""}"></i>`).join("")}</div>`}`;

      if (run.phase === "reveal") {
        const a = run.answers[run.answers.length - 1];
        const prev = depthOf(score - (a.tier < 0 ? 0 : POINTS[a.tier]));
        const crossed = s.facts.filter(([m]) => m > prev && m <= depth);
        const last = run.mode !== "endless" && run.i === run.prompts.length - 1;
        return `${hud.replace(`id="depthNum">${fmtM(depth)}`, `id="depthNum" data-from="${prev}" data-to="${depth}">${fmtM(prev)}`)}
          <p class="prompt-label">${esc(title())}</p>
          <p class="prompt">${esc(p.q)}</p>
          <div class="card reveal">
            <span class="emoji">${a.tier < 0 ? MISS_EMOJI : EMOJI[a.tier]}</span>
            <div class="tier ${a.tier < 0 ? "tier-x" : "tier-" + a.tier}">${a.tier < 0 ? s.missTier : s.tiers[a.tier]}</div>
            <div class="muted">${a.label ? `${s.yours}: <b style="color:var(--text)">${esc(a.label)}</b>` : a.input === "⏱" ? s.timeUp : s.passed}</div>
            <div class="pts">+${a.tier < 0 ? 0 : POINTS[a.tier]} ${s.points} · ▼ ${fmtM(depth - prev)}</div>
            ${crossed.length ? `<ul class="facts">${crossed.map(([m, t]) => `<li><b>${fmtM(m)}</b> · ${esc(t)}</li>`).join("")}</ul>` : ""}
            ${layerList(pi)}
          </div>
          <button class="btn block" id="nextBtn">${last ? s.toResult : s.next}</button>
          ${run.mode === "endless" ? `<p class="center"><button class="linkish" id="endBtn">${s.end}</button></p>` : ""}`;
      }

      return `${hud}
        <p class="prompt-label">${esc(title())} · ${s.prompt} ${run.i + 1}${run.mode === "endless" ? "" : ` ${s.of} ${run.prompts.length}`}</p>
        <p class="prompt">${esc(p.q)}</p>
        <div class="timer" id="timer"><div id="timerBar"></div></div>
        <form class="answer-form" id="answerForm" autocomplete="off">
          <input id="answer" placeholder="${s.placeholder}" maxlength="40" autocapitalize="off" spellcheck="false" enterkeyhint="go">
          <button class="btn" type="submit">▼</button>
        </form>
        <div class="hint" id="hint">${s.oneThing} <span class="timer-num" id="timerNum">${SECONDS}</span></div>
        <p class="center"><button class="linkish" id="passBtn">${s.pass}</button>${run.mode === "endless" && run.answers.length ? ` · <button class="linkish" id="endBtn">${s.end}</button>` : ""}</p>`;
    },

    summary() {
      const s = S();
      const n = run.answers.length;
      const max = Math.max(1, n) * 100;
      const depth = depthOf(run.score);
      setSea(depth); setGauge(depth);
      const isDay = run.mode === "daily" || run.mode === "archive";
      return `
        <p class="prompt-label center" style="margin-top:4vh">${esc(title())}</p>
        <div class="final-depth">${fmtM(depth)}</div>
        <div class="final-zone">${zoneOf(depth)}</div>
        <p class="final-score">${run.score} / ${max} ${s.points} · <b>${rankOf(run.score, max)}</b></p>
        <div class="share-row">${run.answers.map((a) => (a.tier < 0 ? MISS_EMOJI : EMOJI[a.tier])).join("")}</div>
        <ul class="summary-list card">${run.answers.map((a, k) => `
          <li><div><div class="q">${esc(PROMPTS()[run.prompts[k]].q)}</div><div>${a.label ? esc(a.label) : "—"}</div></div>
          <div class="a ${a.tier < 0 ? "tier-x" : "tier-" + a.tier}">${a.tier < 0 ? MISS_EMOJI + " 0" : EMOJI[a.tier] + " " + POINTS[a.tier]}</div></li>`).join("")}</ul>
        <div class="row">
          <button class="btn" id="shareBtn">${s.share}</button>
          ${run.mode === "daily" ? `<button class="btn ghost" data-act="endless">${s.endlessOn}</button>`
            : run.mode === "archive" ? `<button class="btn ghost" data-view="archive">${s.toArchive}</button>`
            : `<button class="btn ghost" id="againBtn">${s.again}</button>`}
        </div>
        ${isDay && run.mode === "daily" ? `<p class="center muted" style="margin-top:20px">${s.tomorrow} <b id="countdown"></b></p>` : ""}`;
    },

    packs() {
      const s = S();
      return `<h1>${s.packs}</h1><p class="muted">${s.packsIntro}</p><div class="grid">${PACK_KEYS.map((k) => {
        const n = DE.filter((p) => p.p === k).length;
        return `<button class="tile" data-pack="${k}"><b>${esc(lang === "de" ? window.FUNDSTUECK_PACKS[k] : PACK_EN[k])}</b><small>${n}</small></button>`;
      }).join("")}</div>`;
    },

    archive() {
      const s = S(); const r = results(); const items = [];
      for (let d = today(); d >= EPOCH && items.length < 90; d = addDays(d, -1)) items.push(d);
      return `<h1>${s.archive}</h1><p class="muted">${s.archiveIntro}</p><div class="grid">${items.map((d) => {
        const x = r["day:" + d];
        const st = x && x.done ? `✅ ${fmtM(depthOf(x.score))}` : x && x.answers.length ? `⏸️ ${x.answers.length}/${PER_DIVE}` : s.notPlayed;
        return `<button class="tile" data-day="${d}"><b>#${dayNo(d)}</b><small>${fmtDate(d)}<br>${st}</small></button>`;
      }).join("")}</div>`;
    },

    party() {
      const s = S();
      const names = store.get("partyNames", ["", ""]);
      return `<h1>🐡 ${s.party}</h1><p class="muted">${s.partyIntro}</p>
        <div class="players" id="players">${names.map((n, i) => `<input maxlength="16" placeholder="${s.player} ${i + 1}" value="${esc(n)}">`).join("")}</div>
        <div class="row" style="margin-top:10px">
          <button class="btn ghost" id="addPlayer">${s.addPlayer}</button>
          <button class="btn" id="startParty">${s.start}</button>
        </div>`;
    },

    "party-result"() {
      const s = S();
      const ranked = run.players.map((p) => ({ ...p, score: sumScore(p.answers) })).sort((a, b) => b.score - a.score);
      setSea(depthOf(ranked[0].score)); setGauge(null);
      const medal = ["🥇", "🥈", "🥉"];
      return `<h1 class="center" style="margin-top:4vh">${s.leaderboard}</h1>
        <ul class="summary-list card leader">${ranked.map((p, i) => `
          <li><div><b>${medal[i] || i + 1 + "."} ${esc(p.name)}</b><div class="q">${p.answers.map((a) => (a.tier < 0 ? MISS_EMOJI : EMOJI[a.tier])).join("")}</div></div>
          <div class="a">${fmtM(depthOf(p.score))}<div class="q">${p.score} ${s.points}</div></div></li>`).join("")}</ul>
        <button class="btn block" data-act="party">${s.newParty}</button>`;
    },

    stats() {
      const s = S(); const r = results();
      const days = Object.entries(r).filter(([k, v]) => k.startsWith("day:") && v.done).map(([k, v]) => ({ d: k.slice(4), s: v.score }));
      const set = new Set(days.map((x) => x.d));
      let streak = 0, d = set.has(today()) ? today() : addDays(today(), -1);
      while (set.has(d)) { streak++; d = addDays(d, -1); }
      const best = days.length ? Math.max(...days.map((x) => x.s)) : 0;
      const avg = days.length ? days.reduce((a, x) => a + x.s, 0) / days.length : 0;
      const f = store.get("finds", [0, 0, 0, 0, 0, 0]); const mx = Math.max(1, ...f);
      const cols = ["var(--t0)", "var(--t1)", "var(--t2)", "var(--t3)", "var(--t4)", "var(--bad)"];
      const lbl = [...s.tiers.map((t, i) => EMOJI[i] + " " + t), MISS_EMOJI + " " + s.missTier];
      return `<h1>${s.stats}</h1>
        <div class="stats">
          <div class="stat"><b>${days.length}</b><small>${s.played}</small></div>
          <div class="stat"><b>${streak}</b><small>${s.streak}</small></div>
          <div class="stat"><b>${fmtM(depthOf(best))}</b><small>${s.best}</small></div>
          <div class="stat"><b>${fmtM(depthOf(avg))}</b><small>${s.avg}</small></div>
        </div>
        <h2>${s.finds}</h2>
        ${f.map((n, i) => `<div class="bar"><span class="lbl">${lbl[i]}</span><span class="track"><span class="fill" style="width:${(n / mx) * 100}%;background:${cols[i]}"></span></span><span class="n">${n}</span></div>`).join("")}
        <p class="muted">${s.endlessBest}: <b>${store.get("endlessBest", 0)}</b></p>`;
    },

    settings() {
      const s = S();
      return `<h1>${s.settings}</h1>
        <div class="switch"><span>${s.lang}</span>
          <div><button class="btn small ${lang === "de" ? "" : "ghost"}" data-lang="de">Deutsch</button>
          <button class="btn small ${lang === "en" ? "" : "ghost"}" data-lang="en">English</button></div></div>
        <div class="switch"><span>${s.reset}</span><button class="btn small ghost" id="resetBtn">${s.resetBtn}</button></div>
        <p class="muted">${s.privacy}</p>`;
    },

    help() {
      const s = S();
      return `<h1>${s.helpTitle}</h1>
        ${s.help.map(([q, a], i) => `<details ${i < 2 ? "open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("")}
        <h2>${lang === "de" ? "Punkte" : "Points"}</h2>
        ${s.tiers.map((t, i) => `<div class="bar"><span class="lbl tier-${i}">${EMOJI[i]} ${t}</span><span class="track"><span class="fill" style="width:${POINTS[i]}%;background:var(--t${i})"></span></span><span class="n">${POINTS[i]}</span></div>`).join("")}`;
    },
  };

  // ================= Ereignisse pro Ansicht =================
  const BIND = {
    play() {
      const rb = $("#readyBtn");
      if (rb) return rb.addEventListener("click", () => { run.phase = "ask"; render("play"); });
      const form = $("#answerForm");
      if (form) {
        const input = $("#answer"); input.focus();
        const pi = run.prompts[run.i];
        const deadline = Date.now() + SECONDS * 1000;
        const bar = $("#timerBar"), tbox = $("#timer");
        timer = setInterval(() => {
          const left = Math.max(0, deadline - Date.now());
          bar.style.width = (left / (SECONDS * 1000)) * 100 + "%";
          const num = $("#timerNum"); if (num) num.textContent = Math.ceil(left / 1000);
          tbox.classList.toggle("low", left < 6000);
          if (left <= 0) answer(null, "⏱");
        }, 100);
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const v = input.value.trim(); if (!v) return;
          const hit = lookup(pi, v);
          if (hit) return answer(hit, v);
          const cur = $("#timerNum").textContent;
          $("#hint").innerHTML = `<span class="bad">${esc(S().unknown(v))}</span> <span class="timer-num" id="timerNum">${cur}</span>`;
          form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
          input.select();
        });
        $("#passBtn").addEventListener("click", () => answer(null, ""));
      }
      const dn = $("#depthNum");
      if (dn && dn.dataset.to) {
        const from = +dn.dataset.from, to = +dn.dataset.to, t0 = performance.now();
        const step = (t) => { const k = Math.min(1, (t - t0) / 1200); dn.textContent = fmtM(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1 && document.body.contains(dn)) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
      const nb = $("#nextBtn"); if (nb) { nb.addEventListener("click", next); nb.focus(); }
      const eb = $("#endBtn");
      if (eb) eb.addEventListener("click", () => { run.prompts.length = run.answers.length; finish(); });
    },
    summary() {
      $("#shareBtn").addEventListener("click", share);
      const again = $("#againBtn");
      if (again) again.addEventListener("click", () => (run.mode === "endless" ? startEndless() : startPack(run.pack)));
      const cd = $("#countdown");
      if (cd) {
        const tick = () => {
          if (!document.body.contains(cd)) return clearInterval(t);
          const now = new Date(), m = new Date(now); m.setHours(24, 0, 0, 0);
          const sec = Math.max(0, Math.floor((m - now) / 1000));
          cd.textContent = `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;
        };
        const t = setInterval(tick, 1000); tick();
      }
    },
    party() {
      const box = $("#players");
      const names = () => [...box.querySelectorAll("input")].map((i) => i.value.trim());
      $("#addPlayer").addEventListener("click", () => {
        if (box.children.length >= 8) return;
        const inp = document.createElement("input"); inp.maxLength = 16; inp.placeholder = `${S().player} ${box.children.length + 1}`;
        box.appendChild(inp); inp.focus();
      });
      $("#startParty").addEventListener("click", () => {
        const n = names().filter(Boolean);
        if (n.length < 2) return toast(S().needTwo);
        store.set("partyNames", n);
        startParty(n);
      });
    },
    settings() {
      document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang, "settings")));
      $("#resetBtn").addEventListener("click", () => {
        if (!confirm(S().resetQ)) return;
        ["results", "finds", "endlessBest"].forEach(store.del);
        toast(S().deleted); render("home");
      });
    },
  };

  function share() {
    const s = S();
    const n = run.answers.length;
    const head = run.mode === "daily" || run.mode === "archive" ? `Plunge ${s.dailyTitle(dayNo(run.date))}` : `Plunge · ${title()}`;
    const text = `${head} 🌊 ${fmtM(depthOf(run.score))}\n${run.answers.map((a) => (a.tier < 0 ? MISS_EMOJI : EMOJI[a.tier])).join("")}\n${run.score}/${n * 100} · ${rankOf(run.score, n * 100)}\n${location.href.split("#")[0]}`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast(s.copied), () => {});
  }

  // ================= Navigation =================
  function setLang(l, view) { lang = l; store.set("lang", l); render(view); }

  function buildDrawer() {
    const s = S();
    $("#drawerInner").innerHTML = `
      <p class="drawer-title">PLUNGE</p>
      <button data-act="daily">🤿 ${s.today}</button>
      <button data-act="endless">♾️ ${s.endless}</button>
      <button data-view="packs">🎒 ${s.packs}</button>
      <button data-view="archive">⟲ ${s.archive}</button>
      <button data-view="party">🐡 ${s.party}</button>
      <button data-view="stats">📊 ${s.stats}</button>
      <button data-view="settings">⚙️ ${s.settings}</button>
      <button data-view="help">❓ ${s.helpTitle}</button>
      <p class="drawer-foot">${s.foot}</p>`;
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act],[data-view],[data-pack],[data-day]");
    if (!t) return;
    if (t.dataset.act === "daily") return startDaily();
    if (t.dataset.act === "endless") return startEndless();
    if (t.dataset.act === "party") return render("party");
    if (t.dataset.view) return render(t.dataset.view);
    if (t.dataset.pack) return startPack(t.dataset.pack);
    if (t.dataset.day) return startDaily(t.dataset.day);
  });

  const drawer = $("#drawer"), scrim = $("#scrim");
  function openDrawer() { drawer.classList.add("open"); scrim.classList.add("show"); drawer.setAttribute("aria-hidden", "false"); }
  function closeDrawer() { drawer.classList.remove("open"); scrim.classList.remove("show"); drawer.setAttribute("aria-hidden", "true"); }
  $("#menuBtn").addEventListener("click", openDrawer);
  scrim.addEventListener("click", closeDrawer);
  $("#logoBtn").addEventListener("click", () => render("home"));
  $("#helpBtn").addEventListener("click", () => render("help"));
  $("#langBtn").addEventListener("click", () => {
    const inGame = run && !run.done && (run.phase === "ask");
    if (inGame) return toast(lang === "de" ? "Sprache nach dem Begriff wechseln" : "Switch language after this prompt");
    const view = app.querySelector(".hero") ? "home" : app.querySelector(".final-depth") ? "summary" : app.querySelector(".reveal") ? "play" : "home";
    setLang(lang === "de" ? "en" : "de", view);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1800); }

  window.__plunge = { lookup, norm, dailyPrompts, setLang: (l) => { lang = l; }, DE, EN };
  render("home");
})();
