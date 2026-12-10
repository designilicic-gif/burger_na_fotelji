# Burger Na Fotelji — demo sajt

Demo multi-page sajta za Burger Na Fotelji, Subotica.
Koncept: **„Burger salon“** — smaragdni somot, mesing, crni mermer, sivi malter i roze akcenti, uzeti iz samog enterijera lokala.

## Stranice
- `index.html` — Početna
- `meni.html` — Meni
- `galerija.html` — Galerija
- `o-nama.html` — O nama (priča, kontakt forma, mapa)

## Struktura
- `assets/data/meni.json` — **ceo meni i karta pića** (menjaj cene i stavke samo ovde)
- `assets/css/style.css` — sav dizajn (boje i fontovi su na vrhu fajla, u `:root`)
- `assets/js/main.js` — mobilni meni, animacije, galerija, današnje radno vreme
- `assets/js/meni.js` — crta meni iz JSON-a i tri preporuke na početnoj
- `assets/img/` — slike

## Kako se menja meni
U `assets/data/meni.json` postoje dva dela: `hrana` (Meni) i `pica` (Karta pića).
Svaki ima `kategorije`, a svaka kategorija `stavke`:

```json
{ "naziv": "Classic Burger", "opis": "zemička, juneće meso…", "cena": 750 }
```

Opciona polja stavke:
- `"oznaka": "Specijal kuće"` — roze etiketa pored naziva
- `"preporuka": true` i `"slogan": "…"` — stavka se prikazuje među tri kartice na početnoj

Opciona polja kategorije: `"opis"` (tekst desno od naslova) i `"napomena"` (tekst umesto stavki, npr. Ovali).

Link direktno na pića: `meni.html#pica`; na kategoriju: `meni.html#kokteli`.

**Pregled:** meni se učitava iz JSON-a, pa sajt otvaraj preko **Go Live** u VS Code-u
(dupli klik na `index.html` ne može da učita JSON). Na hostingu radi normalno.

## Još privremeno
- tekst „O nama“
- slike hrane u galeriji
