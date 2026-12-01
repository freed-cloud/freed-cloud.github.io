# Broncode van de 3D-laptop

Deze map gaat niet naar de website (zie `.github/workflows/deploy-transip.yml`). Hij bevat de leesbare code van de 3D-laptop bovenaan freddydenhaan.com.

| Bestand | Wat het is |
|---|---|
| `hero3d.js` | De 3D-scène: laptop, scherm met de Stream-check, beweging bij scrollen |
| `package.json` | Vaste versies van three.js en esbuild, en het bouwcommando |

## Opnieuw bouwen na een wijziging

```
cd bron
npm install
npm run bouw
```

Dit maakt `assets/js/hero3d.js`: één klein gemaakt bestand met three.js erin, zodat de site geen scripts van buiten hoeft te laden (de CSP staat alleen eigen scripts toe).

## De stilstaande afbeelding

`assets/img/laptop-3d.webp` (en de kleinere `-640`) is dezelfde laptop als één plaatje. Die staat er meteen, en blijft staan als:

- iemand "minder beweging" heeft aangezet,
- databesparing aan staat,
- het apparaat geen 3D (WebGL 2) kan tonen.

Verander je hoe de laptop eruitziet, maak die afbeelding dan opnieuw: start `hero3d.js` met `start(element, { vastleggen: true })` in een element van 550 x 440 pixels, op schermschaal 2, en sla het canvas op als WebP (1100 x 880 en 640 x 512).

## Licentie

three.js valt onder de MIT-licentie, zie `assets/js/LICENSE-three.txt`.
