# creativebootcamp.nl

De website van Creative Bootcamp. Statische site op GitHub Pages.

## Tekst aanpassen

1. Open `teksten.yml` en klik op het potloodje.
2. Wijzig de tekst achter de dubbele punt.
3. Klik op **Commit changes**. Na ongeveer een minuut staat het live.

Gaat er iets mis, dan blijft de oude versie online. Onder het tabblad **Actions** staat in gewone taal wat er niet klopt.

## Wat staat waar

| Bestand | Wat het is |
| --- | --- |
| `teksten.yml` | Alle teksten, de Calendly-link, het mailadres en de formuliersleutel |
| `src/template.html` | De opbouw van de pagina |
| `src/style.css` | Vormgeving |
| `src/site.js`, `src/forms.js`, `src/head.js` | Animaties en formulieren |
| `src/img/`, `src/fonts/` | Foto's en lettertypes (lokaal, niets van Google) |
| `scripts/build.js` | Zet teksten en template om naar de site, zonder externe pakketten |
| `.github/workflows/publiceren.yml` | Bouwt en publiceert bij elke wijziging |

## Formulieren

Formulieren gaan via [Web3Forms](https://web3forms.com) naar de mailbox van Harm. De sleutel in `teksten.yml` is geen wachtwoord: hij mag openbaar zijn en werkt alleen als doorgeefluik naar dat ene mailadres.

## Veiligheid in het kort

- Deze repository is openbaar. Zet er nooit wachtwoorden, klantgegevens of interne documenten in.
- De site laadt geen scripts, fonts of trackers van andere partijen en plaatst geen cookies.
- De pagina staat alleen verbinding toe met `api.web3forms.com` (Content Security Policy).
- Lettertypes: SIL Open Font License (Anybody, Instrument Sans, DM Mono, Reenie Beanie).

## Lokaal bekijken

```
node scripts/build.js
npx serve dist
```
