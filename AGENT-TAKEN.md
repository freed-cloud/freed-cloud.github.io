# Taken voor de verbeter-agent (freddydenhaan.com)

Bovenste open taak eerst. Afgevinkt = klaar en in een pull request. Dit bestand gaat niet naar de webserver.

## 1. Kapot

- [x] Sinds 20 december miste een aanhalingsteken na de alt-tekst van de foto van Kliplab. Op de homepagina stond "Zo pak ik een probleem aan" daardoor onleesbaar in het donkere Kliplab-blok, en op de Kliplab-pagina was een bijschrift weg.
- [x] `bewaker/test_site.py` vindt dit soort fouten (en dode links, ankers, ontbrekende foto's, verkeerde maten). Draait bij elke pull request en voor elke upload.

## 2. Klopt niet meer

- [x] Handleiding, Kliplab-pagina en schermafbeeldingen gingen over 1.23. In 1.25 bestaat het tabblad Posten niet meer. Schermafbeeldingen komen van de branch `schermafbeeldingen-pr-claude-project-thread-dcmyna` in stream-tools (de code van de release 1.25.0).
- [x] Privacybeleid noemde Cloudflare R2; de voorvertoningen staan sinds 21 december in Workers KV (stream-tools pull request 61).
- [ ] Bij de volgende Kliplab-release: teksten en schermafbeeldingen opnieuw nalopen, en in het privacybeleid zetten dat keuren uitzetten de voorvertoningen van de server haalt (zit nog niet in 1.25.0).
- [x] Homepagina: eerst waarom Freddy overstapt, het MDT-traject en zijn werkervaring, daarna de projecten. Kliplab is korter.
- [x] Verhaal gebaseerd op wat Freddy vertelde: de keuze voor de ICT staat voorop, het ondernemingsplan is alleen de aanleiding. Scores en persoonlijke gegevens uit de MDT-documenten horen niet op de site of in deze repo.

## 3. Bewaker

- [x] `kliplab/index.html`, de voorwaarden en de terugpagina voor Instagram (die de inlogcode doorgeeft) werden niet of niet volledig bewaakt.
- [x] Korte storing: eerst drie keer proberen, daarna een duidelijke melding in plaats van een lijst met gevolgen.
- [ ] Het schema vraagt elke 15 minuten, maar GitHub draait hem in de praktijk elke 4 tot 8 uur. Vaker kan alleen met een dienst buiten GitHub.

## 4. Afwerking

- [x] Pull request 3 (3D-laptop) is op verzoek van Freddy gesloten. De branch `3d-laptop-kliplab` moet Freddy zelf verwijderen (knop Delete branch in de pull request).
- [ ] Er is geen README.
- [ ] `assets/img/clip-poster.png` staat op geen enkele pagina meer, maar de upload en de bewaker controleren hem nog.
