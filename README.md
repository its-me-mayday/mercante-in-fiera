# Mercante in fiera

Il classico gioco di carte natalizio, da giocare nel browser contro 3, 4 o 5 avversari guidati dall'IA. Funziona su telefono e su PC.

**Gioca:** https://its-me-mayday.github.io/mercante-in-fiera/

## Come si gioca

1. Tutti versano la quota nel montepremi e ricevono alcune carte.
2. Il Mercante mette all'asta le altre, anche coperte. Quello che si spende va nel montepremi.
3. Da un secondo mazzo identico vengono nascoste cinque carte: valgono il 45, 25, 15, 10 e 5% del montepremi.
4. Le altre 35 si girano una a una: chi possiede la carta uscita la perde. Tra una e l'altra si contratta.
5. Chi ha le cinque carte nascoste incassa. Dopo tre manche vince chi ha più gettoni.

## Struttura

| File | Contenuto |
| --- | --- |
| `rules.js` | Regole, mazzo, avversari e valutazioni. Non tocca la pagina |
| `app.js` | Interfaccia, fasi della partita, animazioni delle carte |
| `fx.js` | Particelle, combustione, effetti sonori e organetto (Web Audio) |
| `style.css` | Aspetto |
| `art/` | Le 40 carte, i ritratti, il dorso e gli sfondi |
| `tools/` | Sorgenti delle illustrazioni |

Nessuna dipendenza e nessuna build. Per provarlo in locale:

```sh
python3 -m http.server 8000
```

## Rigenerare le illustrazioni

Le carte sono disegnate in SVG da `tools/cards.mjs` e rese pittoriche da `tools/paint.py`. Servono Node, Python 3, `opencv-python` e `numpy`.

```sh
cd tools
npm install
npx playwright install chromium
npm run art
```
