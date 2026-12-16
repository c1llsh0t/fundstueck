/* Plunge – Pixel-Szene (eigene Sprites). Zeichnet Himmel/Meer/Tiefsee auf ein kleines Canvas,
   das hochskaliert und mit image-rendering: pixelated angezeigt wird. */
(() => {
  "use strict";
  const cv = document.getElementById("scene");
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, PX = 4;
  let mode = "surface";     // "surface" | "dive"
  let depth = 0, shownDepth = 0;
  const MAX = 10500;

  // ---------- Sprites (eigene) ----------
  const PAL = {
    k: "#0b1020", w: "#f4f8ff", g: "#c9d6e8", y: "#ffd23f", o: "#ff9f1c", r: "#e2433b", d: "#8c2a2a",
    b: "#2e86de", c: "#7ef0ff", p: "#ff7ad9", P: "#b84dff", l: "#fff6a0", a: "#3b2f5c", A: "#5c4b8a",
    s: "#a7f3d0", t: "#2dd4bf", m: "#ffe9a8", e: "#ff5e7e",
  };
  const SPR = {
    cloud: [
      "......wwww..........",
      "....wwwwwwww...ww...",
      "..wwwwwwwwwwwwwwwww.",
      "wwwwwwwwwwwwwwwwwwww",
      ".gggggggggggggggggg.",
    ],
    boat: [
      "......k.......",
      "......kw......",
      "......kww.....",
      "......kwww....",
      "......kwwww...",
      "......kwwwww..",
      "......kgggggg.",
      "......k.......",
      "rrrrrrrrrrrrrr",
      ".dddddddddddd.",
      "..dddddddddd..",
    ],
    sub: [
      "........kkkk........",
      "........kyyk........",
      "........kyyk........",
      "...kkkkkkyykkkkkkk..",
      "..kyyyyyyyyyyyyyyyk.",
      ".kyyccyyccyyccyyyyyk",
      "kkyyccyyccyyccyyyyyk",
      "k.kyyyyyyyyyyyyyyyyk",
      "kk.kyyyyyyyyyyyyyyk.",
      "....kkkkkkkkkkkkkk..",
    ],
    fish: [
      "o...oooo..",
      "oo.oooooo.",
      "ooooooookoo",
      "oo.oooooo.",
      "o...oooo..",
    ],
    fish2: [
      "t..ttt..",
      "tttttkt.",
      "t..ttt..",
    ],
    jelly: [
      "..ppppp..",
      ".ppppppp.",
      "pppwppwpp",
      "ppppppppp",
      "p.p.p.p.p",
      ".p.p.p.p.",
      "p...p...p",
      ".p..p..p.",
    ],
    squid: [
      "...PPP....",
      "..PPPPP...",
      ".PPPPPPP..",
      ".PPwPPwP..",
      ".PPPPPPP..",
      "..PPPPP...",
      "..P.P.P.P.",
      ".P..P.P..P",
      "P..P...P..",
      "..P.....P.",
    ],
    angler: [
      "..........l.",
      "........kk..",
      "...AAAAAk...",
      "..AAAAAAAA..",
      ".AAAwAAAAAA.",
      "AaaaaaaAAAAA",
      "AwwwwwwaAAA.",
      ".aaaaaaAAAA.",
      "...AAAAA..AA",
    ],
    lantern: [
      ".ss.",
      "ssss",
      ".ss.",
    ],
  };
  const flipCache = new Map();
  function draw(name, x, y, flip = false, alpha = 1) {
    const rows = SPR[name];
    ctx.globalAlpha = alpha;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[flip ? row.length - 1 - c : c];
        if (ch === "." || ch === " ") continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(Math.round(x) + c, Math.round(y) + r, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
  const sprW = (n) => Math.max(...SPR[n].map((r) => r.length));

  // ---------- Farben ----------
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(c1, c2, t) {
    return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
  }
  const WATER = [ // Tiefe -> Farbe
    [0, [46, 150, 214]], [200, [24, 96, 160]], [1000, [14, 44, 92]], [4000, [8, 18, 46]], [6000, [5, 8, 24]], [10500, [2, 2, 8]],
  ];
  function waterAt(m) {
    for (let i = 1; i < WATER.length; i++) {
      if (m <= WATER[i][0]) { const t = (m - WATER[i - 1][0]) / (WATER[i][0] - WATER[i - 1][0]); return [lerp(WATER[i - 1][1][0], WATER[i][1][0], t), lerp(WATER[i - 1][1][1], WATER[i][1][1], t), lerp(WATER[i - 1][1][2], WATER[i][1][2], t)]; }
    }
    return WATER[WATER.length - 1][1];
  }
  const css = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;

  // ---------- Objekte ----------
  let clouds = [], critters = [], bubbles = [], snow = [];
  function seed() {
    clouds = Array.from({ length: 4 }, (_, i) => ({ x: (i * W) / 3 + Math.random() * 30, y: 6 + Math.random() * H * 0.14, v: 0.04 + Math.random() * 0.05 }));
    snow = Array.from({ length: 50 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 0.03 + Math.random() * 0.06 }));
    critters = [];
  }
  function critterFor(m) {
    if (m < 200) return Math.random() < 0.6 ? "fish" : "fish2";
    if (m < 1000) return Math.random() < 0.5 ? "jelly" : "fish2";
    if (m < 4000) return Math.random() < 0.5 ? "squid" : "lantern";
    if (m < 9000) return Math.random() < 0.6 ? "angler" : "lantern";
    return "lantern";
  }

  function resize() {
    PX = innerWidth < 700 ? 3 : 4;
    W = Math.ceil(innerWidth / PX); H = Math.ceil(innerHeight / PX);
    cv.width = W; cv.height = H;
    seed();
  }

  // ---------- Zeichnen ----------
  let t = 0;
  function frame() {
    t++;
    shownDepth += (depth - shownDepth) * 0.04;
    if (Math.abs(depth - shownDepth) < 1) shownDepth = depth;
    if (mode === "surface") drawSurface(); else drawDive();
    drawScanlines();
  }

  function band(y0, y1, c1, c2, step = 4) {
    for (let y = y0; y < y1; y += step) {
      const k = Math.floor(((y - y0) / (y1 - y0)) * 6) / 6; // in 6 Stufen
      ctx.fillStyle = mix(c1, c2, k);
      ctx.fillRect(0, y, W, step);
    }
  }

  function drawSurface() {
    const hz = Math.round(H * 0.3);
    band(0, hz, [120, 200, 255], [205, 238, 255]);
    // Sonne
    const sx = Math.round(W * 0.8), sy = Math.round(H * 0.11), R = Math.max(7, Math.round(W * 0.05));
    for (let y = -R - 3; y <= R + 3; y++) for (let x = -R - 3; x <= R + 3; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d <= R) { ctx.fillStyle = d > R - 2 ? "#ffe066" : "#fff3b0"; ctx.fillRect(sx + x, sy + y, 1, 1); }
      else if (d <= R + 3 && (x + y + t / 8) % 3 < 1) { ctx.fillStyle = "#fff3b0"; ctx.fillRect(sx + x, sy + y, 1, 1); }
    }
    // Wolken
    clouds.forEach((c) => { c.x += c.v; if (c.x > W + 4) c.x = -24; draw("cloud", c.x, c.y); });
    // Meer
    band(hz, H, [46, 150, 214], [6, 28, 66]);
    // Wellen
    for (let x = 0; x < W; x++) {
      const w = Math.sin((x + t * 0.3) / 5) > 0.6;
      ctx.fillStyle = w ? "#d6f4ff" : "#5fb8ea";
      ctx.fillRect(x, hz, 1, 1);
      if (Math.sin((x * 1.7 + t * 0.2) / 7) > 0.92) { ctx.fillStyle = "#9fdcff"; ctx.fillRect(x, hz + 4 + ((x * 7) % 9), 2, 1); }
    }
    // Boot
    const bw = sprW("boat"), bx = Math.round(W / 2 - bw / 2), by = hz - 9 + (Math.sin(t / 25) > 0 ? 0 : 1);
    draw("boat", bx, by);
    // Angelschnur / Leine
    ctx.fillStyle = "rgba(255,255,255,.5)";
    for (let y = hz + 3; y < hz + H * 0.08; y += 2) ctx.fillRect(bx + 2, y, 1, 1);
    // ein paar Fische
    if (critters.length < 3 && Math.random() < 0.01) spawn(hz + 12 + Math.random() * (H - hz - 30), "fish");
    moveCritters(hz + 8);
  }

  function spawn(y, kind) {
    const dir = Math.random() < 0.5 ? 1 : -1;
    critters.push({ kind, y, x: dir > 0 ? -16 : W + 4, v: dir * (0.12 + Math.random() * 0.18), ph: Math.random() * 6 });
  }
  function moveCritters(minY) {
    critters = critters.filter((c) => c.x > -30 && c.x < W + 30);
    critters.forEach((c) => {
      c.x += c.v;
      const bob = c.kind === "jelly" ? Math.sin((t + c.ph * 40) / 30) * 3 : Math.sin((t + c.ph * 40) / 40);
      const y = Math.max(minY, c.y + bob);
      if (c.kind === "lantern") {
        const on = Math.sin((t + c.ph * 50) / 20) > -0.3;
        if (on) draw("lantern", c.x, y, false, 0.9);
      } else if (c.kind === "angler") {
        draw("angler", c.x, y, c.v < 0);
        // Leuchtschein
        ctx.fillStyle = "rgba(255,246,160,.18)";
        const lx = c.v < 0 ? c.x + 1 : c.x + 10;
        ctx.fillRect(lx - 2, y - 2, 5, 5);
      } else {
        draw(c.kind, c.x, y, c.v < 0);
      }
    });
  }

  function drawDive() {
    // Wasser: oben etwas heller als unten, in Stufen
    const top = waterAt(Math.max(0, shownDepth - 150)), bot = waterAt(shownDepth + 350);
    band(0, H, top, bot);
    // Lichtstrahlen nur nahe der Oberfläche
    if (shownDepth < 250) {
      const a = 0.12 * (1 - shownDepth / 250);
      ctx.fillStyle = `rgba(200,240,255,${a})`;
      for (let i = 0; i < 5; i++) {
        const x0 = ((i * W) / 4 + Math.sin(t / 90 + i) * 6) | 0;
        for (let y = 0; y < H * 0.8; y += 2) ctx.fillRect(x0 + ((y / 6) | 0), y, 3, 2);
      }
    }
    // Meeresschnee in der Tiefe
    if (shownDepth > 600) {
      ctx.fillStyle = `rgba(220,230,255,${Math.min(0.55, shownDepth / 5000)})`;
      snow.forEach((s) => { s.y += s.v; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } ctx.fillRect(s.x | 0, s.y | 0, 1, 1); });
    }
    // Tiere
    const want = shownDepth > 9500 ? 2 : 4;
    if (critters.length < want && Math.random() < 0.012) spawn(H * 0.35 + Math.random() * H * 0.6, critterFor(shownDepth));
    moveCritters(4);
    // U-Boot oben rechts, leicht schwebend + Scheinwerfer in der Tiefe
    const sw = sprW("sub");
    // Handy: U-Boot unten links (hinter dem Inhalt sichtbar), Desktop: links neben dem Inhalt
    const narrow = W * PX < 900;
    const sx = narrow ? 6 : Math.round(W * 0.12), sy = Math.round((narrow ? H * 0.9 : H * 0.42) + Math.sin(t / 30) * 2);
    if (shownDepth > 800) {
      ctx.fillStyle = "rgba(255,240,170,.10)";
      for (let i = 0; i < 26; i++) ctx.fillRect(sx - i - 1, sy + 5 - (i >> 2), 1, 2 + (i >> 1));
    }
    draw("sub", sx, sy);
    // Propeller
    ctx.fillStyle = t % 8 < 4 ? "#0b1020" : "#3a4258";
    ctx.fillRect(sx + sw, sy + 5, 1, 3);
    // Luftblasen
    if (t % 18 === 0) bubbles.push({ x: sx + 9, y: sy - 1, v: 0.25 + Math.random() * 0.2 });
    ctx.fillStyle = "rgba(220,245,255,.8)";
    bubbles = bubbles.filter((b) => b.y > -3);
    bubbles.forEach((b) => { b.y -= b.v; b.x += Math.sin((b.y + t) / 8) * 0.15; ctx.fillRect(b.x | 0, b.y | 0, 1, 1); if (((b.y | 0) % 5) === 0) ctx.fillRect((b.x | 0) + 1, (b.y | 0) - 1, 1, 1); });
    // Grund ganz unten
    if (shownDepth > 10000) {
      ctx.fillStyle = "#1a1626";
      for (let x = 0; x < W; x++) { const h = 4 + ((Math.sin(x / 7) + Math.sin(x / 3.3)) * 2 | 0); ctx.fillRect(x, H - h, 1, h); }
    }
  }

  function drawScanlines() {
    ctx.fillStyle = "rgba(0,0,0,.08)";
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);
  }

  // ---------- Schleife (~30 fps) ----------
  let last = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function loop(ts) {
    if (ts - last > 33) { last = ts; frame(); }
    requestAnimationFrame(loop);
  }

  window.PlungeScene = {
    surface() { if (mode !== "surface") { mode = "surface"; critters = []; } },
    dive(m) { if (mode !== "dive") { mode = "dive"; critters = []; shownDepth = m; } depth = Math.min(MAX, m); },
  };

  addEventListener("resize", resize);
  resize();
  if (reduce) { frame(); setInterval(frame, 500); } else requestAnimationFrame(loop);
})();
