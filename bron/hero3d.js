// 3D-laptop bovenaan freddydenhaan.com
// Dit is de leesbare broncode. De site laadt de gebundelde versie: assets/js/hero3d.js
// Opnieuw bouwen: zie bron/LEESMIJ.md
//
// Wat er gebeurt:
// - Een laptop in de kleuren van de site, met op het scherm Kliplab (de Stream-check staat open).
// - De vinkjes gaan vanzelf aan, en sneller als je scrolt. Daarna wordt de ring groen: opgelost.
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

const INK = '#151A33';
const VIOLET = '#5B3BE0';
const GREEN = '#17724D';
const GREEN_SOFT = '#DDF3E8';
const AMBER = '#8F5200';
const AMBER_SOFT = '#FCEBD2';
const HEAD = '"Bricolage", system-ui, sans-serif';
const BODY = '"Atkinson", system-ui, sans-serif';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

// ---------- Het scherm: Kliplab met de Stream-check open, getekend op een canvas ----------
const CHECKS = ['Windows', 'Geluid en headset', 'Internet', 'OBS'];
const MENU = ['Clip-hulp', 'Momenten zoeken', 'Clip-poster', 'Stream-check'];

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

  function pill(center, cy, text, fg, bg, alpha) {
    g.font = `700 27px ${BODY}`;
    const tw = g.measureText(text).width;
    const w = tw + 66, h = 50, x = center - w / 2;
    g.globalAlpha = alpha;
    g.fillStyle = bg; roundRect(g, x, cy - h / 2, w, h, h / 2); g.fill();
    g.fillStyle = fg;
    g.beginPath(); g.arc(x + 27, cy, 7, 0, Math.PI * 2); g.fill();
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(text, x + 44, cy + 1);
    g.globalAlpha = 1;
  }

  function draw(s) {
    // Kliplab: menu links, de Stream-check open rechts
    const SIDE = 268;
    g.fillStyle = '#F4F6FB'; g.fillRect(0, 0, W, H);

    // titelbalk
    g.fillStyle = INK; g.fillRect(0, 0, W, 64);
    [['#FF6A6A', 34], ['#F6B73C', 62], ['#37D07F', 90]].forEach(([c, x]) => {
      g.fillStyle = c; g.beginPath(); g.arc(x, 32, 9, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = '#FFFFFF'; g.font = `700 27px ${BODY}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('Kliplab', 120, 33);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = `400 24px ${BODY}`; g.textAlign = 'right';
    g.fillText('playingparentsnl', W - 30, 33);

    // menu
    g.fillStyle = '#1D2344'; g.fillRect(0, 64, SIDE, H - 64);
    g.fillStyle = '#FFFFFF'; g.font = `800 46px ${HEAD}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText('Kliplab', 30, 136);
    g.fillStyle = 'rgba(255,255,255,.62)'; g.font = `400 22px ${BODY}`;
    g.fillText('Van stream naar clips', 31, 170);
    MENU.forEach((naam, i) => {
      const y = 222 + i * 66;
      const actief = naam === 'Stream-check';
      if (actief) { g.fillStyle = VIOLET; roundRect(g, 16, y - 25, SIDE - 32, 50, 14); g.fill(); }
      g.fillStyle = actief ? '#FFFFFF' : 'rgba(255,255,255,.74)';
      g.font = `700 24px ${BODY}`; g.textBaseline = 'middle';
      g.fillText(naam, 34, y + 1);
    });

    // kop
    const X = SIDE + 32;
    g.fillStyle = INK; g.font = `800 42px ${HEAD}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText('Klaar om live te gaan?', X, 128);

    // de vier controles, met een rondje (bezig) of vinkje (in orde) voor de naam
    for (let i = 0; i < CHECKS.length; i++) {
      const y = 158 + i * 92, cy = y + 39, ix = X + 36;
      g.fillStyle = '#FFFFFF'; roundRect(g, X, y, 420, 78, 16); g.fill();
      g.strokeStyle = '#D9DFEE'; g.lineWidth = 2; g.stroke();
      g.fillStyle = INK; g.font = `700 30px ${BODY}`; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(CHECKS[i], X + 76, cy + 1);
      const d = s.done[i];
      if (d < 1) {
        g.globalAlpha = 1 - d;
        g.strokeStyle = '#CDD3E4'; g.lineWidth = 6;
        g.beginPath(); g.arc(ix, cy, 17, 0, Math.PI * 2); g.stroke();
        const a = s.phase * 5 + i * 1.3;
        g.strokeStyle = VIOLET; g.lineCap = 'round';
        g.beginPath(); g.arc(ix, cy, 17, a, a + 1.7); g.stroke(); g.lineCap = 'butt';
        g.globalAlpha = 1;
      }
      if (d > 0) {
        const k = easeOutBack(clamp(d));
        g.save(); g.translate(ix, cy); g.scale(k, k);
        g.fillStyle = GREEN; g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(-9, 1); g.lineTo(-2.5, 7.5); g.lineTo(10, -7); g.stroke();
        g.restore();
      }
    }

    // een ring die volloopt, en de status eronder
    const cx = 874, cy = 322, R = 94;
    const klaar = s.done.reduce((n, d) => n + d, 0) / CHECKS.length;
    g.lineCap = 'round';
    g.strokeStyle = '#E2E6F1'; g.lineWidth = 19;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = s.solved > 0 ? GREEN : VIOLET;
    g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, klaar)); g.stroke();
    g.lineCap = 'butt';
    if (s.solved > 0) {
      const k = easeOutBack(clamp(s.solved));
      g.save(); g.translate(cx, cy); g.scale(k, k);
      g.fillStyle = GREEN; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-28, 2); g.lineTo(-8, 22); g.lineTo(29, -21); g.stroke();
      g.restore();
    } else {
      const n = s.done.filter((d) => d >= 1).length;
      g.fillStyle = INK; g.font = `800 62px ${HEAD}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillText(`${n}/4`, cx, cy + 18);
      g.fillStyle = '#6B7392'; g.font = `400 22px ${BODY}`;
      g.fillText('controles', cx, cy + 48);
    }
    pill(cx, 470, s.solved > 0.5 ? 'Opgelost' : 'In behandeling',
      s.solved > 0.5 ? GREEN : AMBER, s.solved > 0.5 ? GREEN_SOFT : AMBER_SOFT, 1);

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

  // Lettertypes van de site laden voor de tekst op het scherm
  if (document.fonts && document.fonts.load) {
    await Promise.race([
      Promise.all([
        document.fonts.load(`800 50px ${HEAD}`),
        document.fonts.load(`700 30px ${BODY}`),
        document.fonts.load(`400 30px ${BODY}`),
      ]).catch(() => {}),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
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
