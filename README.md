# 🤿 PLUNGE

**Der tägliche Tauchgang · the daily plunge**
Kostenloses Wortspiel auf Deutsch & Englisch: ohne Werbung, ohne Konto, Open Source.
Free word game in German & English: no ads, no account, open source.

---

## 🇩🇪 So geht's

- Jeden Tag **7 Begriffe**, für alle gleich.
- **25 Sekunden** pro Begriff, um **eine** passende Sache zu nennen.
- Häufige Antworten treiben oben, seltene sinken tief:
  🫧 10 · 🐠 25 · 🐬 45 · 🐙 70 · 🦑 100 Punkte
- Jeder Punkt = **15 m** Tiefe. 700 Punkte = **10.500 m**, der Grabenboden.
- Unterwegs kommst du durch Dämmerzone, Mitternachtszone, Abyssal und Hadal, jeweils mit echten Tiefsee-Fakten.

### Modi
| | |
|---|---|
| 🤿 Täglicher Tauchgang | ein Tauchgang pro Tag |
| ♾️ Endlos | so lange du willst |
| 🎒 Themenpakete | Essen, Tiere, Natur, Alltag, Freizeit, Wissen |
| ⟲ Archiv | verpasste Tage nachholen |
| 🐡 Tauchparty | 2–8 Spieler abwechselnd an einem Gerät, mit Rangliste |
| 📊 Statistik | Serie, tiefster Tauchgang, Fundverteilung |
| 📋 Teilen | Ergebnis als Emoji-Reihe |

## 🇬🇧 How to play

- **7 prompts** a day, the same for everyone.
- **25 seconds** to name **one** thing.
- Obvious answers float, rare ones sink: 🫧 10 · 🐠 25 · 🐬 45 · 🐙 70 · 🦑 100 points.
- Every point = **15 m**. 700 points = **10,500 m**, the trench floor.
- Modes: daily dive, unlimited, themed packs, archive, local dive party, stats, share.

---

## Starten / Run

Es ist kein Build und kein Server nötig: `index.html` öffnen oder über **GitHub Pages** veröffentlichen
(Settings → Pages → Branch `main`, `/ (root)`).

No build, no server: open `index.html` or publish via GitHub Pages.

## Begriffe erweitern / Add prompts

- `data.js`: Deutsch (+ Themenpaket `p`)
- `data-en.js`: English (**gleiche Reihenfolge / same order** as `data.js`)

```js
{ q: "A fruit", t: [
  "apple,banana",                  // 🫧 everyone says it
  "strawberry,orange,pear",        // 🐠
  "kiwi,mango,peach",              // 🐬
  "apricot,fig,lychee/litchi",     // 🐙  ("/" = same answer, other spelling)
  "quince,durian,rambutan",        // 🦑 almost nobody
]},
```

Tippfehler, Mehrzahl, ä/ae, ß/ss und Artikel werden automatisch erkannt.
Typos, plurals and articles are matched automatically.

## Pixel-Look

Alle Pixel-Sprites (Boot, U-Boot, Fische, Quallen, Tiefseetiere, Wolken) sind selbst gezeichnet in `scene.js`.
Schriften: *Press Start 2P* und *VT323* (SIL Open Font License, siehe `fonts/OFL-LICENSE.txt`), lokal eingebunden – kein Google-Tracking.

## Antwort-Erkennung / Answer matching

- `matcher.js`: erkennt Tippfehler, Mehrzahl (Äpfel → Apfel, leaves → leaf), Artikel und Antworten aus mehreren Wörtern („a red apple“).
- Regel-Begriffe („-ing“, „-ung“, „Haus-“, „Schnee-“, „sun-“, „snow-“) werden nach Regel geprüft: jedes echte Wort zählt.
  - `words-en.js`: englische Wörter für die Regel-Begriffe (-ing, sun-, snow-) ([an-array-of-english-words](https://github.com/words/an-array-of-english-words), MIT)
  - `words-ung.js`, `plurals-de.js`, `trigrams-de.js`: aus [german-pos-dict](https://github.com/languagetool-org/german-pos-dict) (LanguageTool) über german-words-dict, **CC BY-SA 4.0**

## Wie die Antworten geprüft werden (wie bei Krillion)

1. **Grosse Antwortlisten** aus offenen Kategorielisten ([dariusk/corpora](https://github.com/dariusk/corpora), CC0): Vögel, Berufe, Sportarten, Hunderassen (auch deutsch), Dinosaurier, Edelsteine, Getränke, Hauptstädte …
2. **Seltenheit über Worthäufigkeit**: neue Antworten werden über [wordfreq](https://github.com/rspeer/wordfreq) (CC BY-SA 4.0) eingestuft. Je seltener ein Wort in echten Texten ist, desto mehr Punkte.
3. **Verwandte Begriffe**: z. B. „Ein Hobby“ akzeptiert auch alle Sportarten, Tänze, Instrumente und Spiele.
4. **Zusammengesetzte Wörter** (Deutsch): Marienkäfer, Zitronenbaum, Zwergpudel … werden über das Hauptwort erkannt; Fantasiewörter fallen über eine Buchstaben-Plausibilitätsprüfung raus.

## Lizenz / License

Code: MIT · Fonts: OFL 1.1 · Deutsche Wortdaten: CC BY-SA 4.0
