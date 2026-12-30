<div align="center">

<a href="https://mayday-gaming.github.io/mercante-in-fiera/"><img src="docs/cover.jpg" alt="The fairground table: an auction under the big wheel, with illustrated cards in hand" width="860"></a>

# Mercante in fiera

**The Italian Christmas card game of auctions and bluff, against 3, 4 or 5 AI opponents.**

[![Play in your browser](https://img.shields.io/badge/▶_play-in_your_browser-9c2f45?style=for-the-badge)](https://mayday-gaming.github.io/mercante-in-fiera/)

![version: 0.1.0](https://img.shields.io/badge/version-0.1.0-3f8f88) ![platform: phone + desktop](https://img.shields.io/badge/platform-phone_+_desktop-555) ![language: Italian](https://img.shields.io/badge/language-Italian-555)

</div>

*Mercante in fiera* (the merchant at the fair) is a classic Italian Christmas card game. Buy cards at auction, trade with your rivals, and hope yours are the ones hidden away when the deck runs out.

## Features

- Forty illustrated cards, portraits and fairground backgrounds
- Auctions, trading and a prize finale
- Particles, burning cards, sound effects and a barrel organ, all generated
- Plays on phones and PCs

## How to play

1. Everyone pays a stake into the pot and gets a few cards.
2. The Merchant auctions the rest, some of them face down. What is spent goes into the pot.
3. From a second, identical deck, five cards are hidden away: they are worth 45, 25, 15, 10 and 5% of the pot.
4. The other 35 are turned one by one: whoever holds the card that comes out loses it. In between, everyone trades.
5. Whoever holds the five hidden cards cashes in. After three hands, the richest player wins.

## Run it locally

It is plain HTML, CSS and JavaScript: no dependencies and no build step.

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

To redraw the cards (drawn as SVG by `tools/cards.mjs`, made painterly by `tools/paint.py`; needs Node,
Python 3, `opencv-python` and `numpy`):

```sh
cd tools
npm install
npx playwright install chromium
npm run art
```

## Built with

- HTML, CSS and JavaScript, no dependencies
- Web Audio for effects and music

## Project layout

| File | Contents |
| --- | --- |
| `rules.js` | Rules, deck, opponents and evaluations; never touches the page |
| `app.js` | Interface, game phases, card animations |
| `fx.js` | Particles, burning, sound effects and the barrel organ |
| `style.css` | Look |
| `art/` | The 40 cards, portraits, card back and backgrounds |
| `tools/` | Sources of the illustrations |

## Changelog and authors

- What changed in each version: [CHANGELOG.md](CHANGELOG.md)
- Who made what, and the work by others it uses: [AUTHORS.md](AUTHORS.md)

---

<div align="center">

<sub>Part of <a href="https://mayday-gaming.github.io/"><b>Mayday Gaming</b></a>, hand-made games that run in the browser · made by <a href="https://github.com/its-me-mayday">Luca Maggio</a></sub>

</div>
