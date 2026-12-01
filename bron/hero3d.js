// 3D-laptop bovenaan freddydenhaan.com
// Dit is de leesbare broncode. De site laadt de gebundelde versie: assets/js/hero3d.js
// Opnieuw bouwen: zie bron/LEESMIJ.md
//
// Wat er gebeurt:
// - Een laptop in de kleuren van de site, met op het scherm Kliplab, zoals de echte app.
// - De stappen van de laatste stream komen een voor een binnen, sneller als je scrolt.
//   Daarna staat er: "Alles is bij. Kliplab wacht op je volgende stream."
// - De laptop draait mee als je scrolt, zweeft licht en volgt de muis op een computer.
// - Op telefoons: minder rondingen en 30 beelden per seconde, om de batterij te sparen.
// - Buiten beeld of in een ander tabblad staat alles stil.

import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D,
  PlaneGeometry, CylinderGeometry, CircleGeometry, MeshStandardMaterial, MeshBasicMaterial,
  CanvasTexture, SRGBColorSpace, NeutralToneMapping, PMREMGenerator, DirectionalLight,
  Vector3, MathUtils
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const VIOLET = '#5B3BE0';
// Kliplab gebruikt het lettertype van Windows (Segoe UI); op andere apparaten het systeemlettertype
const UI = '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

// ---------- Het scherm: Kliplab (het Overzicht), getekend op een canvas ----------
// Kleuren en teksten uit Kliplab zelf (screenshot van 1 december 2026)
const K = {
  titel: '#1D1E22', zijbalk: '#0F1115', hoofd: '#0B0C0F', kaart: '#15171C', knop: '#1A1D23',
  rand: '#333944', lime: '#C8F560', wit: '#F2F4F7', grijs: '#A9B1BE',
};
const STAPPEN = ['Opgenomen in OBS', 'Geluid en beeld gelezen', 'AI heeft momenten gekozen', 'Geknipt (10 clips in AI-clips)'];

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function makeScreen(maxAnisotropy) {
  const W = 1024, H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  // Maten komen uit een screenshot van Kliplab (venster van 1225 pixels breed),
  // omgerekend naar dit scherm. Tekst iets groter, zodat hij op de laptop leesbaarder is.
  const S = W / 1225;
  const X = (x) => (x - 22) * S;
  const Y = (y) => (y - 14) * S;
  const F = (px) => Math.round(px * S * 1.12);

  function vlak(x1, y1, x2, y2, r, kleur, rand) {
    roundRect(g, X(x1), Y(y1), (x2 - x1) * S, (y2 - y1) * S, r * S);
    g.fillStyle = kleur; g.fill();
    if (rand) { g.strokeStyle = rand; g.lineWidth = 1.2; g.stroke(); }
  }
  // tot: tot waar de tekst mag lopen (in screenshot-pixels); anders wordt hij iets smaller gezet
  function tekst(t, x, y, px, kleur, gewicht = 400, uitlijning = 'left', basis = 'middle', tot = 0) {
    g.font = `${gewicht} ${F(px)}px ${UI}`;
    g.fillStyle = kleur; g.textAlign = uitlijning; g.textBaseline = basis;
    if (tot) g.fillText(t, X(x), Y(y), (tot - x) * S);
    else g.fillText(t, uitlijning === 'center' ? x : X(x), Y(y));
  }
  function knop(x1, x2, y1, y2, t, gevuld) {
    vlak(x1, y1, x2, y2, 3, gevuld ? K.lime : K.knop, gevuld ? null : K.rand);
    g.font = `${gevuld ? 600 : 400} ${F(13)}px ${UI}`;
    g.fillStyle = gevuld ? K.zijbalk : K.wit; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(t, (X(x1) + X(x2)) / 2, Y((y1 + y2) / 2) + 1, (x2 - x1 - 10) * S);
  }
  function vinkje(x, y, schaal, kleur) {
    g.save(); g.translate(X(x), Y(y)); g.scale(schaal, schaal);
    g.strokeStyle = kleur; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-4.5, 0.5); g.lineTo(-1.5, 4); g.lineTo(5, -5); g.stroke();
    g.restore();
  }
  function logo(x, y, maat) {
    const zx = X(x), zy = Y(y), m = maat * S;
    roundRect(g, zx, zy, m, m, m * 0.24); g.fillStyle = K.lime; g.fill();
    g.fillStyle = '#05060A';
    g.beginPath();
    g.moveTo(zx + m * 0.27, zy + m * 0.22); g.lineTo(zx + m * 0.27, zy + m * 0.80); g.lineTo(zx + m * 0.72, zy + m * 0.51);
    g.closePath(); g.fill();
    const sx = zx + m * 0.78, sy = zy + m * 0.22, r = m * 0.11; // klein sterretje
    g.beginPath();
    g.moveTo(sx, sy - r); g.quadraticCurveTo(sx, sy, sx + r, sy); g.quadraticCurveTo(sx, sy, sx, sy + r);
    g.quadraticCurveTo(sx, sy, sx - r, sy); g.quadraticCurveTo(sx, sy, sx, sy - r); g.fill();
  }

  function draw(s) {
    // titelbalk van Windows
    g.fillStyle = K.titel; g.fillRect(0, 0, W, Y(44));
    logo(31, 21, 14);
    tekst('Kliplab', 52, 29, 12, '#FFFFFF');
    g.strokeStyle = '#E9E8E8'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(X(1127), Y(29)); g.lineTo(X(1139), Y(29)); g.stroke();
    g.strokeRect(X(1172), Y(23), 11 * S, 11 * S);
    g.beginPath(); g.moveTo(X(1218), Y(23)); g.lineTo(X(1229), Y(34)); g.moveTo(X(1229), Y(23)); g.lineTo(X(1218), Y(34)); g.stroke();

    // zijbalk met menu
    g.fillStyle = K.zijbalk; g.fillRect(0, Y(44), X(255), H);
    g.fillStyle = K.hoofd; g.fillRect(X(255), Y(44), W, H);
    logo(42, 65, 38);
    tekst('Kliplab', 93, 85, 22, K.wit, 600);
    tekst('Werkruimte: playingparentsnl  -  v1.2.0', 45, 125, 12, K.grijs, 400, 'left', 'middle', 248);
    vlak(39, 154, 237, 196, 7, K.knop);
    ['Overzicht', 'Live-check', 'Clips', 'Posten', 'Opslag', 'Logboek', 'Instellingen'].forEach((n, i) => {
      tekst(n, 55, 175 + i * 46, 13, i === 0 ? K.wit : K.grijs, i === 0 ? 700 : 400);
    });
    vlak(39, 705, 237, 783, 8, K.kaart);
    g.globalAlpha = s.solved > 0 ? 1 : 0.45 + 0.55 * Math.abs(Math.sin(s.phase * 3));
    g.fillStyle = K.lime; g.beginPath(); g.arc(X(58), Y(727), 3.6 * S * 1.2, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    tekst('Clip-hulp', 71, 727, 13, K.wit, 600);
    g.globalAlpha = s.solved;
    tekst('Alles is bij. Kliplab wacht op je', 55, 754, 12, K.grijs, 400, 'left', 'middle', 232);
    tekst('volgende stream.', 55, 770, 12, K.grijs);
    g.globalAlpha = 1;

    // kop
    tekst('dinsdag 1 december', 286, 73, 12, K.grijs);
    tekst('Goedemiddag, freddy de clipper baas', 286, 113, 28, K.wit, 600, 'left', 'alphabetic');

    // kaart: Clip-hulp
    vlak(285, 150, 590, 364, 12, K.kaart);
    tekst('Clip-hulp', 308, 180, 16, K.wit, 600);
    tekst('Draait', 309, 217, 20, K.lime, 600);
    knop(305, 425, 246, 286, 'Starten', true);
    knop(433, 553, 246, 286, 'Stoppen', false);
    vlak(305, 312, 318, 325, 2, '#005FB8');
    vinkje(311.5, 318.5, 0.75 * S * 1.4, '#FFFFFF');
    tekst('Vanzelf starten met de computer', 322, 318, 13, '#C9CED6', 400, 'left', 'middle', 580);

    // kaart: Laatste stream (de stappen komen een voor een binnen)
    vlak(606, 150, 902, 364, 12, K.kaart);
    tekst('Laatste stream', 629, 180, 16, K.wit, 600);
    tekst('dinsdag 1 december, 01:44', 629, 205, 12, K.grijs);
    STAPPEN.forEach((stap, i) => {
      const d = s.done[i];
      if (d <= 0) return;
      const y = [235, 271, 306, 342][i];
      g.globalAlpha = clamp(d * 1.4);
      vinkje(635, y, easeOutBack(clamp(d)) * S * 1.4, K.wit);
      g.save(); g.translate((1 - easeOutCubic(clamp(d))) * -10, 0);
      tekst(stap, 650, y, 13, K.wit);
      g.restore();
      g.globalAlpha = 1;
    });

    // kaart: Opslag
    vlak(918, 150, 1215, 364, 12, K.kaart);
    tekst('Opslag', 941, 180, 16, K.wit, 600);
    tekst('300 GB aan hele opnames', 941, 217, 19, K.wit, 600, 'left', 'middle', 1200);
    tekst('Nog 507 GB vrij op de schijf', 941, 249, 12, K.grijs);
    knop(938, 1075, 290, 330, 'Opslag bekijken', false);

    // kaart: Waar staat het systeem?
    vlak(285, 380, 1215, 515, 12, K.kaart);
    tekst('Waar staat het systeem?', 308, 409, 16, K.wit, 600);
    if (s.solved > 0) {
      g.globalAlpha = s.solved;
      tekst('Alles is bij. Kliplab wacht op je volgende stream.', 308, 437, 13, K.wit);
      g.globalAlpha = 1;
    } else {
      for (let i = 0; i < 3; i++) { // bezig: drie puntjes
        g.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.sin(s.phase * 5 - i * 0.7));
        g.fillStyle = K.grijs; g.beginPath(); g.arc(X(312 + i * 10), Y(437), 2.6 * S * 1.2, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
    }

    // kaart: Mappen
    vlak(285, 531, 1215, 777, 12, K.kaart);
    tekst('Mappen', 308, 559, 16, K.wit, 600);
    [[305, 425, 'AI-clips'], [433, 553, 'F9-clips'], [561, 705, 'Clips voor socials'], [713, 851, 'Vandaag posten'],
      [859, 985, 'Hele opnames'], [993, 1113, 'Hele streams']].forEach(([a, b, t]) => knop(a, b, 578, 618, t, false));

    texture.needsUpdate = true;
  }

  return { texture, draw };
}

// Zachte schaduw onder de laptop (een vervaagde vlek, goedkoper dan echte schaduwen)
function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(21,26,51,0.42)');
  grad.addColorStop(0.55, 'rgba(21,26,51,0.16)');
  grad.addColorStop(1, 'rgba(21,26,51,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

// ---------- De laptop ----------
function buildLaptop(screenTexture, light) {
  const seg = light ? 2 : 4; // minder rondingen op telefoons
  const body = new MeshStandardMaterial({ color: '#2B3257', metalness: 0.62, roughness: 0.34 });
  const deck = new MeshStandardMaterial({ color: '#0E1124', roughness: 0.85, emissive: VIOLET, emissiveIntensity: 0.55 });
  const keyMat = new MeshStandardMaterial({ color: '#1A1F3B', roughness: 0.5, metalness: 0.15 });
  const pad = new MeshStandardMaterial({ color: '#363F6B', metalness: 0.4, roughness: 0.3 });
  const glass = new MeshStandardMaterial({ color: '#07080F', metalness: 0.1, roughness: 0.12 });

  const laptop = new Group();

  // onderkant
  const base = new Mesh(new RoundedBoxGeometry(3.2, 0.11, 2.2, seg, 0.05), body);
  base.position.y = 0.055;
  laptop.add(base);

  // toetsenbord met paarse verlichting ertussen
  const deckMesh = new Mesh(new PlaneGeometry(2.74, 1.02), deck);
  deckMesh.rotation.x = -Math.PI / 2;
  deckMesh.position.set(0, 0.1105, -0.42);
  laptop.add(deckMesh);

  const K = 2.62, px = K / 13, gap = 0.032;
  const keyW = px - gap;
  const rows = [
    Array(13).fill(1),
    [1.5, ...Array(10).fill(1), 1.5],
    [1.75, ...Array(10).fill(1), 1.25],
    [2.25, ...Array(9).fill(1), 1.75],
    [1, 1, 1.25, 6.5, 1.25, 1, 1],
  ];
  const count = rows.reduce((n, r) => n + r.length, 0);
  const keys = new InstancedMesh(new RoundedBoxGeometry(keyW, 0.035, 0.158, 2, 0.018), keyMat, count);
  const dummy = new Object3D();
  let idx = 0;
  rows.forEach((row, r) => {
    let u = 0;
    row.forEach((w) => {
      dummy.position.set(-K / 2 + (u + w / 2) * px, 0.118, -0.82 + r * 0.192);
      dummy.scale.set((w * px - gap) / keyW, 1, 1);
      dummy.updateMatrix();
      keys.setMatrixAt(idx++, dummy.matrix);
      u += w;
    });
  });
  keys.instanceMatrix.needsUpdate = true;
  laptop.add(keys);

  // touchpad
  const padMesh = new Mesh(new RoundedBoxGeometry(1.18, 0.008, 0.66, 2, 0.003), pad);
  padMesh.position.set(0, 0.112, 0.6);
  laptop.add(padMesh);

  // scharnier
  const hinge = new Mesh(new CylinderGeometry(0.046, 0.046, 2.7, light ? 10 : 18), body);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.125, -1.06);
  laptop.add(hinge);

  // deksel met scherm; draait rond het scharnier
  const lid = new Group();
  lid.position.set(0, 0.13, -1.07);
  const lidBody = new Mesh(new RoundedBoxGeometry(3.2, 2.1, 0.065, seg, 0.04), body);
  lidBody.position.y = 1.05;
  lid.add(lidBody);
  const bezel = new Mesh(new PlaneGeometry(3.1, 2.0), glass);
  bezel.position.set(0, 1.05, 0.0336);
  lid.add(bezel);
  const screen = new Mesh(new PlaneGeometry(2.9, 1.8125), new MeshBasicMaterial({ map: screenTexture, toneMapped: false }));
  screen.position.set(0, 1.085, 0.0342);
  lid.add(screen);
  const cam = new Mesh(new CircleGeometry(0.02, 12), new MeshBasicMaterial({ color: '#1E2442' }));
  cam.position.set(0, 2.03, 0.0342);
  lid.add(cam);
  laptop.add(lid);

  return { laptop, lid };
}

// ---------- Start ----------
// stage: het element waarin de laptop komt (met daarin een stilstaande afbeelding als terugval)
// opties.vastleggen: alleen één beeld maken (gebruikt om die stilstaande afbeelding te maken)
export async function start(stage, opties = {}) {
  const vastleggen = !!opties.vastleggen;
  const telefoon = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
  const licht = telefoon && !vastleggen;

  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: vastleggen,
    powerPreference: 'default',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.9;
  room.dispose(); pmrem.dispose();

  const key = new DirectionalLight('#FFFFFF', 1.1);
  key.position.set(3, 6, 5);
  scene.add(key);
  const rim = new DirectionalLight('#8B6BFF', 2.6);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const screen = makeScreen(renderer.capabilities.getMaxAnisotropy());
  const { laptop, lid } = buildLaptop(screen.texture, licht);
  const pivot = new Group(); // draait mee met scrollen
  pivot.add(laptop);
  scene.add(pivot);

  const shadow = new Mesh(new PlaneGeometry(4.9, 3.6), new MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false, toneMapped: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  const shadowPivot = new Group();
  shadowPivot.add(shadow);
  scene.add(shadowPivot);

  const camera = new PerspectiveCamera(26, 1.25, 0.1, 100);
  const target = new Vector3(0, 0.82, 0.12);
  const richting = new Vector3(0.0, 0.36, 1).normalize();

  function maat() {
    const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const v = MathUtils.degToRad(camera.fov);
    const hf = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
    const afstand = 1.93 / Math.sin(Math.min(v, hf) / 2);
    camera.position.copy(target).addScaledVector(richting, afstand);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }

  // Toestand
  const state = { done: [1, 0, 0, 0], solved: 0, phase: 0 };
  const startTijd = [-10, null, null, null];
  const AUTO = [0, 1.2, 2.1, 3.0];       // seconden na het verschijnen
  const DREMPEL = [0, 0.22, 0.42, 0.62]; // scroll-voortgang
  let opgelostVanaf = null;
  let p = 0, pDoel = 0, mx = 0, my = 0, mxDoel = 0, myDoel = 0;
  let bereik = 300;

  function scrollBereik() {
    const r = stage.getBoundingClientRect();
    const onderkant = r.bottom + scrollY;
    bereik = clamp(onderkant - innerHeight * 0.25, 180, 420);
  }
  function leesScroll() { pDoel = clamp(scrollY / bereik); }

  function pose(t, dt) {
    const k = 1 - Math.exp(-dt * 7);
    p += (pDoel - p) * k;
    mx += (mxDoel - mx) * k * 0.6;
    my += (myDoel - my) * k * 0.6;
    const e = easeInOut(p);
    const zweef = vastleggen ? 0 : Math.sin(t * 1.1) * 0.045;
    pivot.rotation.y = MathUtils.lerp(-0.5, -0.05, e) + mx * 0.14 + (vastleggen ? 0 : Math.sin(t * 0.6) * 0.03);
    pivot.rotation.x = MathUtils.lerp(0.0, 0.07, e) + my * 0.05;
    pivot.position.y = zweef;
    lid.rotation.x = -MathUtils.lerp(0.3, 0.2, e);
    shadowPivot.rotation.y = pivot.rotation.y;
    shadow.material.opacity = 0.9 - zweef * 3;
  }

  let laatsteTekening = -1;
  function scherm(t) {
    let veranderd = false;
    for (let i = 1; i < 4; i++) {
      if (startTijd[i] === null && (t >= AUTO[i] || p >= DREMPEL[i]) && startTijd[i - 1] !== null && t - startTijd[i - 1] > 0.3) {
        startTijd[i] = t;
      }
    }
    for (let i = 0; i < 4; i++) {
      const d = startTijd[i] === null ? 0 : clamp((t - startTijd[i]) / 0.45);
      if (d !== state.done[i]) { state.done[i] = d; veranderd = true; }
    }
    if (opgelostVanaf === null && startTijd[3] !== null && t - startTijd[3] > 0.55) opgelostVanaf = t;
    const s = opgelostVanaf === null ? 0 : clamp((t - opgelostVanaf) / 0.5);
    if (s !== state.solved) { state.solved = s; veranderd = true; }
    const bezig = state.done.some((d) => d < 1);
    if (bezig && t - laatsteTekening > 0.08) veranderd = true; // draaiende rondjes
    if (veranderd || laatsteTekening < 0) {
      state.phase = t;
      screen.draw(state);
      laatsteTekening = t;
    }
  }

  maat();
  scrollBereik();
  leesScroll();
  p = pDoel;

  if (vastleggen) {
    p = 0; pDoel = 0;
    pose(0, 0);
    scherm(0);
    renderer.render(scene, camera);
    stage.appendChild(canvas);
    return { canvas, renderer };
  }

  // eerste beeld klaarzetten, daarna laten verschijnen
  pose(0, 0);
  scherm(0);
  stage.appendChild(canvas);
  renderer.render(scene, camera);
  requestAnimationFrame(() => stage.classList.add('is-3d'));

  // Stilstaan buiten beeld of in een ander tabblad
  let zichtbaar = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((e) => { zichtbaar = e[0].isIntersecting; if (zichtbaar) lus(); }).observe(stage);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lus(); });

  addEventListener('scroll', leesScroll, { passive: true });
  addEventListener('resize', () => { maat(); scrollBereik(); leesScroll(); }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(() => { maat(); scrollBereik(); }).observe(stage);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      mxDoel = (e.clientX / innerWidth - 0.5) * 2;
      myDoel = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  // Als de grafische kaart de 3D kwijtraakt: terug naar de stilstaande afbeelding
  let kapot = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); kapot = true; stage.classList.remove('is-3d'); });

  const t0 = performance.now();
  let vorige = t0, laatsteBeeld = 0, actief = false;
  const minStap = licht ? 1000 / 30 : 0;

  function lus() {
    if (actief || kapot) return;
    actief = true;
    vorige = performance.now();
    requestAnimationFrame(frame);
  }
  function frame(nu) {
    if (!zichtbaar || document.hidden || kapot) { actief = false; return; }
    requestAnimationFrame(frame);
    if (nu - laatsteBeeld < minStap) return;
    laatsteBeeld = nu;
    const dt = Math.min(0.1, (nu - vorige) / 1000);
    vorige = nu;
    const t = (nu - t0) / 1000;
    pose(t, dt);
    scherm(t);
    renderer.render(scene, camera);
  }
  lus();
  return { canvas, renderer };
}

// Vanzelf starten op de site (niet als een testpagina dat zelf wil doen)
// Pas starten als de browser even niets te doen heeft, zodat de pagina eerst soepel laadt.
const stage = document.querySelector('.stage');
if (stage && !window.__hero3dHandmatig) {
  const go = () => start(stage).catch(() => { /* stilstaande afbeelding blijft staan */ });
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1200 });
  else setTimeout(go, 200);
}

// Alleen voor tests: het scherm los tekenen
export { makeScreen as _scherm };
