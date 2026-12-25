# Taken voor de verbeter-agent (freddydenhaan.com)

Bovenste open taak eerst. Afgevinkt = klaar en in een pull request. Dit bestand gaat niet naar de webserver.

## 1. Kapot

- [x] Sinds 20 december miste een aanhalingsteken na de alt-tekst van de foto van Kliplab. Op de homepagina stond "Zo pak ik een probleem aan" daardoor onleesbaar in het donkere Kliplab-blok, en op de Kliplab-pagina was een bijschrift weg.
- [x] `bewaker/test_site.py` vindt dit soort fouten (en dode links, ankers, ontbrekende foto's, verkeerde maten). Draait bij elke pull request en voor elke upload.

## 2. Klopt niet meer

- [x] Handleiding, Kliplab-pagina en schermafbeeldingen gingen over 1.23. In 1.25 bestaat het tabblad Posten niet meer. Schermafbeeldingen komen van de branch `schermafbeeldingen-pr-claude-project-thread-dcmyna` in stream-tools (de code van de release 1.25.0).
- [x] Privacybeleid noemde Cloudflare R2; de voorvertoningen staan sinds 21 december in Workers KV (stream-tools pull request 61).
- [x] Handleiding: de links "Uitleg" bij TikTok en Instagram in Kliplab gaan naar `#tiktok` en `#instagram`, maar die plekken bestonden niet. `bewaker/test_site.py` let daar nu op.
- [x] Handleiding: Kliplab verwijst erheen als YouTube een video op prive zet, maar er stond niets over. Nu wel. YouTube heeft de regel over niet-gecontroleerde projecten op 2 november 2026 geschrapt.
- [x] Handleiding: zonder goedkeuring van TikTok gaat een video naar de TikTok-inbox, niet via het postvenster.
- [ ] De melding in Kliplab zelf zegt nog "Vraag de gratis audit aan" (`ClipPoster.ps1`, repo stream-tools). Is die aangepast en uitgebracht, haal dan de zin over 1.25 uit de handleiding.
- [ ] Bij de volgende Kliplab-release: teksten en schermafbeeldingen opnieuw nalopen, en in het privacybeleid zetten dat keuren uitzetten de voorvertoningen van de server haalt (zit nog niet in 1.25.0).
- [x] Homepagina: eerst waarom Freddy overstapt, het MDT-traject en zijn werkervaring, daarna de projecten. Kliplab is korter.
- [x] Verhaal gebaseerd op wat Freddy vertelde: de keuze voor de ICT staat voorop, het ondernemingsplan is alleen de aanleiding. Scores en persoonlijke gegevens uit de MDT-documenten horen niet op de site of in deze repo.

## 3. Bewaker

- [x] `kliplab/index.html`, de voorwaarden en de terugpagina voor Instagram (die de inlogcode doorgeeft) werden niet of niet volledig bewaakt.
- [x] Korte storing: eerst drie keer proberen, daarna een duidelijke melding in plaats van een lijst met gevolgen.
- [x] De bewaker controleert ook of de downloadknop van Kliplab werkt en of een verkeerd adres 404 geeft.
- [ ] Het schema vraagt elke 15 minuten, maar GitHub draait hem in de praktijk elke 4 tot 8 uur. Vaker kan alleen met een dienst buiten GitHub.

## 4. Afwerking

- [x] Pull request 3 (3D-laptop) is op verzoek van Freddy gesloten. De branch `3d-laptop-kliplab` moet Freddy zelf verwijderen (knop Delete branch in de pull request).
- [ ] Er is geen README.
- [ ] `assets/img/clip-poster.png` staat op geen enkele pagina meer, maar de upload en de bewaker controleren hem nog.

## 5. Gedaan op 25 december

Los onder elkaar gezet, zodat pull request 16 en 17 zonder conflict samen kunnen.

- [x] README toegevoegd, en `assets/img/clip-poster.png` weggehaald, ook uit de controles (de laatste twee regels van punt 4).
- [x] Eigen pagina voor adressen die niet bestaan (`404.html`).
- [x] Na een update kon een bezoeker de oude opmaak bij een nieuwe pagina zien. Pagina's en stijl worden nu elke keer nagevraagd.
