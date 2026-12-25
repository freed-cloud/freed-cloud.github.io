# freddydenhaan.com

De website van Freddy den Haan: portfolio, en de pagina's van het programma [Kliplab](https://github.com/freed-cloud/stream-tools). Gewone HTML en CSS, zonder cookies, trackers of scripts van buiten.

| Map of bestand | Wat |
| --- | --- |
| `index.html` | Homepagina |
| `kliplab/` | Kliplab: uitleg en download |
| `clip-poster/` | Handleiding, privacybeleid en voorwaarden. Kliplab linkt naar deze adressen, dus niet hernoemen |
| `clip-poster/terug/` | Terugpagina na inloggen bij Instagram |
| `404.html` | Pagina voor adressen die niet bestaan |
| `.htaccess` | Beveiliging en doorsturen (Apache) |
| `bewaker/` | Controles, zie hieronder |

## Bekijken en controleren

```
python3 -m http.server
python3 bewaker/test_site.py
```

De controle zoekt kapotte HTML, dode links en ankers, en ontbrekende of verkeerde foto's. Alleen Python nodig.

## Online zetten

Alles wat op `main` komt, gaat meteen live via GitHub Actions (`deploy-transip.yml`). Vindt de controle een fout, dan gaat er niets online. Het wachtwoord voor de upload staat als geheim `SFTP_WACHTWOORD` in GitHub, nooit in de code. `README.md`, `AGENT-TAKEN.md`, `.github/` en `bewaker/` gaan niet mee naar de webserver.

## Bewaker

`bewaker.yml` controleert een paar keer per dag of de site bereikbaar, veilig en onveranderd is, en of de download van Kliplab werkt. Bij een probleem komt er een issue in deze repo, en die sluit vanzelf als het is opgelost.
