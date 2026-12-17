/* Plunge – Antwort-Erkennung. Läuft im Browser (window.PlungeMatcher) und in Node (Tests). */
(function (root) {
  "use strict";

  function norm(s) {
    return String(s).toLowerCase().trim()
      .replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/^(der|die|das|den|dem|ein|eine|einen|einem|the|a|an|some|my|mein|meine)\s+/, "")
      .replace(/[^a-z0-9]/g, "");
  }
  function words(s) {
    return String(s).toLowerCase().replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
      .normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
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

  // Ist ein Wortteil plausibel deutsch? (alle Buchstaben-Dreiergruppen kommen in echten Wörtern vor)
  function plausible(part, trigrams) {
    if (!trigrams) return true;
    const x = "^" + part + "$";
    for (let i = 0; i + 3 <= x.length; i++) if (!trigrams.has(x.slice(i, i + 3))) return false;
    return true;
  }

  const EN_IRREGULAR = {
    mice: "mouse", geese: "goose", teeth: "tooth", feet: "foot", children: "child", men: "man", women: "woman",
    people: "person", oxen: "ox", lice: "louse", dice: "die", cacti: "cactus", fungi: "fungus", knives: "knife",
    leaves: "leaf", wolves: "wolf", calves: "calf", halves: "half", loaves: "loaf", shelves: "shelf", octopi: "octopus",
  };

  // Mögliche Grundformen eines (normalisierten) Wortes
  function stems(k, lang, plurals) {
    const out = [k];
    if (lang === "en") {
      if (EN_IRREGULAR[k]) out.push(EN_IRREGULAR[k]);
      if (k.endsWith("ies")) out.push(k.slice(0, -3) + "y");
      if (k.endsWith("ves")) out.push(k.slice(0, -3) + "f", k.slice(0, -3) + "fe");
      if (k.endsWith("oes")) out.push(k.slice(0, -2));
      if (k.endsWith("es")) out.push(k.slice(0, -2));
      if (k.endsWith("s")) out.push(k.slice(0, -1));
      out.push(k + "s", k + "es");
    } else {
      if (plurals && plurals[k]) out.push(plurals[k]);
      for (const suf of ["nen", "en", "er", "n", "e", "s"]) if (k.endsWith(suf) && k.length - suf.length >= 3) out.push(k.slice(0, -suf.length));
      // Umlaut-Mehrzahl (aepfel -> apfel, baeume -> baum)
      const de = (w) => w.replace(/ae/, "a").replace(/oe/, "o").replace(/ue/, "u");
      out.slice().forEach((w) => { const d = de(w); if (d !== w) out.push(d); });
      out.push(k + "n", k + "en", k + "e", k + "s");
    }
    return [...new Set(out)];
  }

  function buildIndex(prompt, related) {
    const map = new Map(); const groups = [];
    const add = (p, own) => p.t.forEach((line, tier) => {
      line.split(",").map((x) => x.trim()).filter(Boolean).forEach((group) => {
        const variants = group.split("/").map((v) => v.trim()).filter(Boolean);
        const entry = { tier, label: variants[0].charAt(0).toUpperCase() + variants[0].slice(1) };
        let isNew = false;
        variants.forEach((v) => { const k = norm(v); if (k && !map.has(k)) { map.set(k, entry); isNew = true; } });
        if (isNew && own) groups.push(entry);
      });
    });
    add(prompt, true);
    (related || []).forEach((p) => add(p, false));
    return { map, groups, keys: [...map.keys()] };
  }

  function exact(idx, k, lang, plurals) {
    for (const s of stems(k, lang, plurals)) if (idx.map.has(s)) return idx.map.get(s);
    return null;
  }
  // Tippfehler: ab 6 Buchstaben 1 Fehler, ab 10 Buchstaben 2 Fehler, erster Buchstabe muss stimmen
  function fuzzy(idx, k) {
    const max = k.length >= 10 ? 2 : k.length >= 6 ? 1 : 0;
    if (!max) return null;
    let best = null, bestD = max + 1;
    for (const key of idx.keys) {
      if (key[0] !== k[0] || key.length < 5) continue;
      if (Math.abs(key.length - k.length) > max) continue;
      const d = lev(k, key, max);
      if (d < bestD) { bestD = d; best = key; }
    }
    return best ? idx.map.get(best) : null;
  }

  // Regel-Begriffe: Wortende ("suffix:ing") oder Wortanfang ("prefix:haus")
  function ruleCheck(prompt, input, dict) {
    if (!prompt.rule || !dict) return null;
    const [type, arg] = prompt.rule.split(":");
    const ws = words(input);
    if (ws.length !== 1) return null;
    const w = ws[0];
    const isSuffix = type === "suffix";
    if (isSuffix ? !w.endsWith(arg) : !w.startsWith(arg)) return null;
    if (w.length < arg.length + 1) return null;
    if (dict.exact.has(w)) return true;
    const rest = isSuffix ? w.slice(0, -arg.length) : w.slice(arg.length);
    // Zusammensetzungen (Kinder+betreuung): endet mit einem bekannten Wort
    if (isSuffix && dict.compound) for (let i = 2; i <= w.length - arg.length - 2; i++) if (dict.exact.has(w.slice(i))) return true;
    // Grosszügig (Deutsch): jede plausible Wortbildung, Fantasiewörter fallen über die Buchstaben-Dreiergruppen raus
    if (dict.lenient && rest.length >= dict.lenient && /[aeiouy]/.test(rest) && !/(.)\1\1/.test(w)) {
      return plausible(rest, dict.trigrams) ? true : null;
    }
    return null;
  }

  // Zusammengesetzte Wörter über das Hauptwort ("Marienkäfer" -> käfer, "lemon tree" -> tree)
  const STOP = /^(the|a|an|some|my|der|die|das|ein|eine|einen|mein|meine)$/;
  function headCheck(prompt, input, lang, trigrams) {
    if (!prompt.h) return null;
    const heads = prompt._heads || (prompt._heads = prompt.h.split(" ").map(norm).filter(Boolean));
    const ws = words(input).filter((w) => !STOP.test(w));
    if (!ws.length) return null;
    const label = String(input).trim().replace(/^\w/, (c) => c.toUpperCase());
    const last = ws[ws.length - 1];
    const lastStems = stems(last, lang);
    if (ws.length > 1) return heads.some((h) => lastStems.includes(h)) ? { tier: 3, label, head: true } : null;
    if (lang !== "de") return null;
    for (const w of lastStems) for (const h of heads) {
      if (h.length < 4 && !["hai", "wal", "bau"].includes(h)) continue;
      if (w.endsWith(h) && w.length - h.length >= 3) {
        if (!plausible(w.slice(0, -h.length), trigrams)) return null;
        return { tier: 3, label, head: true };
      }
    }
    return null;
  }

  function lookup(idx, prompt, input, lang, opts = {}) {
    const k = norm(input);
    if (k.length < 2) return null;
    let hit = exact(idx, k, lang, opts.plurals);
    if (hit) return hit;
    // Regel zuerst vor der Tippfehler-Suche (damit "jumping" nicht zu "camping" wird)
    if (ruleCheck(prompt, input, opts.dict)) {
      const w = words(input)[0];
      return { tier: 3, label: w.charAt(0).toUpperCase() + w.slice(1), rule: true };
    }
    hit = headCheck(prompt, input, lang, opts.trigrams);
    if (hit) return hit;
    hit = fuzzy(idx, k);
    if (hit) return hit;
    // Mehrere Wörter: das Hauptwort steht am Ende ("a red apple", "kalte Dusche") – nur exakte Treffer
    const ws = words(input).filter((w) => !/^(the|a|an|some|my|der|die|das|ein|eine|einen|mein|meine)$/.test(w));
    if (ws.length > 1) {
      for (let start = 1; start < ws.length; start++) {
        const part = ws.slice(start).join("");
        if (part.length < 3) continue;
        const h = exact(idx, part, lang, opts.plurals);
        if (h) return h;
      }
    }
    return null;
  }

  const api = { norm, words, lev, stems, buildIndex, lookup, ruleCheck, headCheck };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PlungeMatcher = api;
})(typeof window !== "undefined" ? window : globalThis);
