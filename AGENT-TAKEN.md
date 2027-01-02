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
- [ ] Freddy: kloppen je opleiding, regio en "Volgende stap" op de homepagina nog?

## 3. Bewaker

- [x] `kliplab/index.html`, de voorwaarden en de terugpagina voor Instagram (die de inlogcode doorgeeft) werden niet of niet volledig bewaakt.
- [x] Korte storing: eerst drie keer proberen, daarna een duidelijke melding in plaats van een lijst met gevolgen.
- [x] De bewaker controleert ook of de downloadknop van Kliplab werkt en of een verkeerd adres 404 geeft.
- [ ] Het schema vraagt elke 15 minuten, maar GitHub draait hem in de praktijk elke 4 tot 8 uur. Vaker kan alleen met een dienst buiten GitHub.

## 4. Afwerking

- [ ] Pull request 3 (3D-laptop) staat open sinds 1 december en heeft conflicten met main. Freddy: nog gewenst, of sluiten?
- [ ] Er is geen README.
- [ ] `assets/img/clip-poster.png` staat op geen enkele pagina meer, maar de upload en de bewaker controleren hem nog.

## 5. Gedaan op 25 december

Los onder elkaar gezet, zodat pull request 16 en 17 zonder conflict samen kunnen.

- [x] README toegevoegd, en `assets/img/clip-poster.png` weggehaald, ook uit de controles (de laatste twee regels van punt 4).
- [x] Eigen pagina voor adressen die niet bestaan (`404.html`).
- [x] Na een update kon een bezoeker de oude opmaak bij een nieuwe pagina zien. Pagina's en stijl worden nu elke keer nagevraagd.

## 6. Gedaan op 27 december

- [x] Kliplab 1.26.0 is uit: Kliplab-pagina, handleiding, privacybeleid (versie 10) en alle schermafbeeldingen bijgewerkt. De beelden komen van de branch `schermafbeeldingen-pr-claude-verbeter-20261226-17` in stream-tools (dezelfde code als de release).
- [x] Uit punt 2: de zin over de audit is aangepast, en in het privacybeleid staat dat keuren uitzetten de voorvertoningen van de server haalt.
- [x] Bewaker meldde sinds 25 december drie keer dat de site onbereikbaar was, terwijl hij het bij de volgende controle weer deed (en op 27 december om 15:15 gewoon vanaf de pc). Hij probeert het nu 8 minuten in plaats van 1, en zegt waarom het niet lukt.
- [ ] Homepagina: het beeld van Kliplab is nog van 1.25 (`assets/img/kliplab-1.25/overzicht.jpg`). Pull request 17 haalt dat blok weg, dus eerst die afwachten. Daarna ook `og:image` omzetten en de map `kliplab-1.25` weghalen.
- [ ] Bij Kliplab 1.27 (stream-tools pull request 81): tekstvak bij het keuren in de handleiding en het privacybeleid zetten.

## 7. Gedaan op 29 december

- [x] Kliplab 1.30.0 is uit: Kliplab-pagina, handleiding, privacybeleid (versie 11) en alle schermafbeeldingen bijgewerkt. De beelden zijn gemaakt met precies de code van de release. Dit vervangt ook het laatste punt van 6 (tekstvak bij het keuren).
- [x] Privacybeleid klopte niet meer sinds 1.28: Kliplab leest het aantal volgers op Instagram en soms de lijst van je laatste posts. Dat staat er nu in, net als het verhaal op Instagram en wat er via ntfy.sh gaat.
- [x] Main van stream-tools staat op 1.35.1, maar die is nog niet uitgebracht. Bij die release nalopen: vanzelf bijwerken, geen leeg webcamvak, namenlijst en ondertitels. Gedaan op 30 december, zie 8.

## 8. Gedaan op 30 december

- [x] Kliplab 1.35.2 is uit: Kliplab-pagina, handleiding en 12 schermafbeeldingen bijgewerkt (beelden gemaakt met precies de code van de release). Het spraakmodel is 3 GB, niet 1,6 GB.
- [x] Privacybeleid (versie 12): de toestemming `yt-analytics.readonly` ontbrak, terwijl Kliplab die al langer vraagt. Wat 1.38.0 verandert (chat, wie er kijkt, Reels voor TikTok, limieten op de server) staat er vast in, met "vanaf Kliplab 1.38" erbij.
- [x] (Gedaan op 2 januari, zie 10.) Als Kliplab 1.38.0 uit is: Kliplab-pagina, handleiding en schermafbeeldingen bijwerken (de beelden zijn nu van 1.35.2). "Vanaf Kliplab 1.38" mag dan uit het privacybeleid.
- [ ] Freddy: staat `yt-analytics.readonly` ook in de aanvraag voor de verificatie bij Google? Dat is niet vanuit de code te zien.

## 9. Gedaan op 1 januari

- [x] Privacybeleid (versie 13): Kliplab 1.40 en 1.41 staan klaar op main van stream-tools en doen iets met je microfoon (spraakcommando, elke microfoon op een eigen spoor). Dat stond er nog niet in. Het staat er nu vast in, met "vanaf Kliplab 1.41" en "vanaf Kliplab 1.40" erbij. Nagelopen in `spraak.ps1`, `spraak.py`, `obs-sporen.ps1` en `woord-verbeteren.ps1`.
- [x] (Gedaan op 2 januari, zie 10.) Het laatste uitgebrachte Kliplab is 1.35.2. Komt 1.41.0 uit, doe dan in een keer: Kliplab-pagina, handleiding en schermafbeeldingen (dit vervangt het open punt van 8), met het spraakcommando, microfoons apart opnemen, het tijdstip van het verhaal en een nieuwe game toevoegen.

## 10. Gedaan op 2 januari

- [x] Kliplab 1.41.0 is uit: Kliplab-pagina, handleiding en 14 schermafbeeldingen bijgewerkt (beelden gemaakt met precies de code van de release). Nieuw in tekst en beeld: spraakcommando en het tijdstip van het verhaal. Alleen in tekst: microfoons apart, chatbericht in beeld en gewone zinnen bij het keuren.
- [ ] Een nieuwe game toevoegen bij *Game kiezen* en de game in beeld herkennen bij League of Legends zitten niet in 1.41.0 (stream-tools pull request 115). Pas op de site zetten als die versie uit is.
- [ ] "Vanaf Kliplab 1.38/1.40/1.41" staat nog in het privacybeleid. Dat klopt, en kan weg als bijna niemand meer een oudere versie heeft.
- [ ] Het tabblad TikTok in de telefoonapp (beste Reels uitkiezen) staat nog niet op de site: dat werkt pas als de Kliplab-server is bijgewerkt (`wrangler deploy`), en dat is vanuit de cloud niet te zien. Freddy: is dat gedaan? Dan kan het erbij.
