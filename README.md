# 💎 Fundstück

**Das tägliche Wortschürfen – komplett kostenlos, ohne Werbung, ohne Konto.**

Jeden Tag gibt es sieben Begriffe, für alle gleich. Zu jedem gibst du **eine** Antwort.
Das Naheliegende ist Kiesel, das Seltene ist Diamant:

| Fund | Punkte | Bedeutung |
|---|---|---|
| 🪨 Kiesel | 1 | sagt fast jeder |
| 🟤 Kupfer | 2 | häufig |
| 🥈 Silber | 4 | gut |
| 🥇 Gold | 7 | selten |
| 💎 Diamant | 10 | kommt kaum jemand drauf |

Maximal sind 70 Punkte pro Tag möglich.

## Modi

- ⛏️ **Heutige Schicht**: sieben Begriffe pro Tag, für alle gleich
- ♾️ **Endlos**: so lange spielen, wie du willst
- 🎒 **Themenpakete**: Essen, Tiere, Natur, Alltag, Freizeit, Wissen
- 🗓️ **Archiv**: verpasste Tage nachholen
- 📊 **Meine Funde**: Serie, Bestwert, Fundverteilung
- 📋 **Teilen**: Ergebnis als Emoji-Reihe kopieren
- ☀️/🌙 helles und dunkles Design

## Starten

Es ist kein Build und kein Server nötig. Einfach `index.html` im Browser öffnen
oder das Repo über GitHub Pages veröffentlichen.

## Eigene Begriffe hinzufügen

Alle Begriffe stehen in [`data.js`](data.js). Jeder Begriff hat fünf Schichten von häufig (0) bis selten (4):

```js
{ q: "Eine Obstsorte", p: "essen", t: [
  "apfel,banane",                 // Kiesel
  "erdbeere,birne,orange/apfelsine", // Kupfer  ( "/" = gleichwertige Schreibweisen )
  "kiwi,ananas,mango",            // Silber
  "aprikose/marille,feige",       // Gold
  "quitte,physalis,kaki",         // Diamant
]},
```

Tippfehler, Ein- und Mehrzahl, Umlaute (ä/ae, ß/ss) und Artikel („ein Okapi“) werden automatisch erkannt.

## Lizenz

MIT: frei nutzbar, veränderbar und weitergebbar.
