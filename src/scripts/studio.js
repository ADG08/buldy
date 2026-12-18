import './storage';
import { libItem, groupHead, stickerRow, chip, toEl } from '../components/markup';
import { openMenu, askText, askConfirm, toast } from './ui';
// Buldy : moteur du studio (chargé par src/pages/index.astro)
const $ = s => document.querySelector(s);
const TAU = Math.PI * 2;
const N = 1000;            // unités logiques du canvas
let K = 1;                 // échelle pixels / unités (pour shadowBlur & filter)
const cv = $('#c'), ctx = cv.getContext('2d');

/* ---------- état ---------- */
const BASE = {
  shape: 'avatar', material: 'brillant', color: '#1f5cff', accent: '#c9f4ff', size: 1, x: 500, y: 520,
  eyes: { style: 'pilule', color: '#0b1a4a', size: 1, w: 1, h: 1, spacing: 1, height: 0, highlight: true, glow: false },
  faceSize: 1, mouth: false, mouthSize: 1, mouthPos: 1, expression: 'neutre', look: 'souris',
  gaze: { speed: 1, count: 5, amp: 1 }, etat: 'repos',
  anim: { float: 0.5, breathe: 0.5, wobble: 1, blink: true }, loop: 3,
  bg: { type: 'uni', c1: '#ffffff', c2: '#9db8ff', src: null, blur: 0, dim: 0 },
  grain: 0, frame: 'cercle', shadow: true, stickers: [],
  // rendu de la matière : lumière (degrés, 0 = en haut), reflet, liseré, profondeur, lueur, opacité, contour
  render: { light: -39, spec: 1, specSize: 1, specSoft: .5, rim: 1, rimW: 1, depth: 1, glow: 0, opacity: 1, outline: 0, outlineColor: '#ffffff' },
  cheeks: false,
  // contour : côtés (0 = rond), pointes, bosses, orientation, étirement, fonte, œuf, rotation animée, frémissement
  contour: { sides: 0, round: .5, spikes: 0, spikeLen: .2, spikeSharp: .5, bumps: 0, bumpH: .05, rot: 0, spin: 0, sx: 1, sy: 1, tilt: 0, melt: 0, egg: 0, tremble: 0 }
};

const PRESETS = {
  Orange: { shape: 'blob', material: 'brillant', color: '#e69914', accent: '#dc1818', size: .94, x: 501, y: 512, eyes: { style: 'point', color: '#1a2340', size: .86, spacing: .54, height: -.49, highlight: false, glow: false }, mouth: true, mouthSize: .86, mouthPos: .86, look: 'balade', anim: { float: .15, breathe: .53, wobble: .96, blink: true }, bg: { type: 'degrade', c1: '#000000', c2: '#0042eb' }, grain: .2, frame: 'carre', shadow: false },
  Buldy:  { shape: 'avatar', material: 'brillant', color: '#1f5cff', accent: '#c9f4ff', bg: { type: 'uni', c1: '#ffffff' }, frame: 'cercle', eyes: { style: 'pilule', color: '#0b1a4a', glow: false, size: 1, spacing: 1, height: 0, highlight: true }, grain: 0 },
  Glaçon: { shape: 'orbe', material: 'verre', color: '#7ea8ff', accent: '#ffffff', size: .9, bg: { type: 'radial', c1: '#eef4ff', c2: '#7f9ff0' }, frame: 'icone', eyes: { style: 'pilule', color: '#1b3a7a', glow: false, size: .9, spacing: .9, height: -.1, highlight: true }, grain: .25 },
  Yuzu:   { shape: 'galet', material: 'mat', color: '#eef27c', accent: '#a7c4ff', size: .75, bg: { type: 'uni', c1: '#000000' }, frame: 'carre', eyes: { style: 'point', color: '#1a2340', glow: false, size: .55, spacing: .6, height: -.1, highlight: false }, grain: 0 },
  Bonbon: { shape: 'orbe', material: 'holo', color: '#ff8fcf', accent: '#ffffff', size: .8, bg: { type: 'uni', c1: '#151515' }, frame: 'carre', eyes: { style: 'pilule', color: '#ffffff', glow: false, size: .8, spacing: .8, height: -.2, highlight: false }, grain: 0 },
  Néon:   { shape: 'avatar', material: 'brillant', color: '#5a0000', accent: '#ff2a2a', size: .9, bg: { type: 'uni', c1: '#000000' }, frame: 'carre', eyes: { style: 'point', color: '#ffffff', glow: true, size: .7, spacing: .9, height: 0, highlight: false }, grain: 0 },
  Ciel:   { shape: 'blob', material: 'brillant', color: '#4fb6ff', accent: '#ffffff', size: .55, bg: { type: 'uni', c1: '#0a95ff' }, frame: 'icone', eyes: { style: 'point', color: '#ffffff', glow: false, size: 1, spacing: .9, height: -.3, highlight: false }, grain: 0 },
  Abysse: { shape: 'blob', material: 'brillant', color: '#2f5c66', accent: '#c4ceff', size: .95, bg: { type: 'radial', c1: '#1d2a3c', c2: '#0c121c' }, frame: 'carre', eyes: { style: 'pilule', color: '#ffffff', glow: false, size: .8, spacing: .7, height: 0, highlight: false }, render: { spec: .85, specSize: 1.15, specSoft: .85, rim: 1.5, rimW: 1.7, depth: 1.5 }, anim: { wobble: 1.4 }, grain: 0 },
  Ruban:  { shape: 'orbe', material: 'holo', color: '#c9b8ff', accent: '#ffffff', size: 1.1, bg: { type: 'degrade', c1: '#b9cfff', c2: '#e9e4ff' }, frame: 'icone', eyes: { style: 'aucun' }, grain: .45 },
};

const EXPR = {
  neutre:   { label: 'Neutre',   L: 'base',  R: 'base',  mouth: 'smile' },
  joie:     { label: 'Joie',     L: 'happy', R: 'happy', mouth: 'grand' },
  endormi:  { label: 'Endormi',  L: 'sleep', R: 'sleep', mouth: 'flat' },
  surpris:  { label: 'Surpris',  L: 'round', R: 'round', scale: 1.3, mouth: 'o' },
  fache:    { label: 'Fâché',    L: 'base',  R: 'base',  lid: 'angry', mouth: 'flat' },
  triste:   { label: 'Triste',   L: 'base',  R: 'base',  lid: 'sad', open: .85, mouth: 'sad' },
  louche:   { label: 'Méfiant',  L: 'base',  R: 'base',  open: .42, mouth: 'flat' },
  amoureux: { label: 'Amoureux', L: 'heart', R: 'heart', mouth: 'smile', blush: true },
  clin:     { label: "Clin d'œil", L: 'base', R: 'happy', mouth: 'grand' },
  gene:     { label: 'Gêné',     L: 'base',  R: 'base',  open: .8, mouth: 'wavy', blush: true, away: { x: -.6, y: .45 } },
};

const clone = o => JSON.parse(JSON.stringify(o));
const merge = (a, b) => { for (const k in b) (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) ? merge(a[k] ??= {}, b[k]) : (a[k] = b[k]); return a; };

// anciennes têtes : la bouche suivait la taille des yeux, on garde le même rendu
function migrate(o) {
  if (o && o.mouthSize === undefined && o.eyes && o.eyes.size != null) { o.mouthSize = o.eyes.size; o.mouthPos = o.eyes.size; }
  // avant, le visage grandissait avec la boule : on garde le même rendu
  if (o && o.faceSize === undefined && o.size != null) o.faceSize = o.size;
  if (o) delete o.emo;   // les formes émotives n'existent plus : le contour se règle à la main
  // la timeline (et l'ancienne « séquence d'expressions ») n'existe plus : on ouvre sur sa première étape
  if (o && Array.isArray(o.timeline)) {
    const st = o.timeline[0];
    if (st) { o.etat = st.etat; o.expression = st.expr; }
    delete o.timeline;
  }
  if (o && Array.isArray(o.seq)) { if (o.seq[0]) o.expression = o.seq[0]; delete o.seq; }
  return o;
}
let S = merge(clone(BASE), migrate(load()) || {});
const imgs = {};           // id -> Image
let selected = null;

function load() { try { return JSON.parse(localStorage.getItem('buldy-studio')); } catch { return null; } }
let saveT;
function save() {
  if (typeof invalidate === 'function') invalidate();
  histTouch();
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    if (typeof renderStatus === 'function' && lib) renderStatus();
    try { localStorage.setItem('buldy-studio', JSON.stringify(S)); }
    catch { // quota : on sauve sans les images
      const lite = clone(S); lite.bg.src = null; lite.stickers = lite.stickers.filter(s => s.kind !== 'img');
      try { localStorage.setItem('buldy-studio', JSON.stringify(lite)); } catch { /* stockage plein : l'état reste en mémoire */ }
    }
  }, 300);
}
function loadImg(id, src) { const im = new Image(); im.onload = () => invalidate(); im.src = src; imgs[id] = im; return im; }
if (S.bg.src) loadImg('bg', S.bg.src);
S.stickers.forEach(st => st.src && loadImg(st.id, st.src));

/* ---------- annuler / rétablir ----------
   Chaque changement entre dans l'historique 400 ms après le dernier geste : glisser un slider
   ou déplacer le personnage compte pour une seule étape. 100 étapes au plus. Les images (fond, éléments)
   ne sont pas recopiées à chaque étape : toutes les étapes partagent la même chaîne. */
const HIST_MAX = 100;
let hist = [], histIdx = -1, histT = 0, histMute = false;
const snap = o => Array.isArray(o) ? o.map(snap) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, snap(v)])) : o;
const sig = o => JSON.stringify(o, (_k, v) => typeof v === 'string' && v.length > 2000 ? `#img:${v.length}:${v.slice(-48)}` : v);
function histCommit() {
  clearTimeout(histT); histT = 0;
  const s = sig(S);
  if (histIdx >= 0 && hist[histIdx].sig === s) return;
  hist = hist.slice(0, histIdx + 1); hist.push({ state: snap(S), sig: s });
  if (hist.length > HIST_MAX) hist.shift();
  histIdx = hist.length - 1; histButtons();
}
function histTouch() { if (histMute) return; clearTimeout(histT); histT = setTimeout(histCommit, 400); }
function histGo(d) {
  if (histT) histCommit();                         // un geste en cours compte d'abord comme une étape
  const j = histIdx + d; if (j < 0 || j >= hist.length) return false;
  histIdx = j; histMute = true;
  const keep = { ...imgs };
  S = snap(hist[j].state);
  for (const k in imgs) delete imgs[k];
  if (S.bg.src) { if (keep.bg?.src === S.bg.src) imgs.bg = keep.bg; else loadImg('bg', S.bg.src); }
  S.stickers.forEach(st => { if (!st.src) return; if (keep[st.id]?.src === st.src) imgs[st.id] = keep[st.id]; else loadImg(st.id, st.src); });
  selected = null; sync(); save(); histMute = false; histButtons();
  return true;
}
const undo = () => histGo(-1), redo = () => histGo(1);
function histButtons() {
  const u = document.getElementById('undoBtn'), r = document.getElementById('redoBtn');
  if (u) u.disabled = histIdx <= 0;
  if (r) r.disabled = histIdx >= hist.length - 1;
}

/* ---------- couleurs ---------- */
function rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
const rgba = (h, a) => `rgba(${rgb(h).join(',')},${a})`;
const mix = (h1, h2, t) => { const a = rgb(h1), b = rgb(h2); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; };

/* ---------- grain ---------- */
const grainTile = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const g = c.getContext('2d'), d = g.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
})();

/* ---------- rendu ---------- */
function framePath(c) {
  c.beginPath();
  if (S.frame === 'cercle') c.arc(500, 500, 500, 0, TAU);
  else if (S.frame === 'icone') c.roundRect(0, 0, N, N, 225);
  else c.rect(0, 0, N, N);
}

let noBg = false;   // export transparent : ni fond, ni fond vu à travers le verre
function drawBg(c) {
  const b = S.bg;
  if (b.type === 'vide' || noBg) return;
  if (b.type === 'degrade') { const g = c.createLinearGradient(0, 0, 0, N); g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); c.fillStyle = g; }
  else if (b.type === 'radial') { const g = c.createRadialGradient(500, 430, 0, 500, 500, 720); g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); c.fillStyle = g; }
  else c.fillStyle = b.c1;
  c.fillRect(0, 0, N, N);
  if (b.type === 'image') {
    const im = imgs.bg;
    if (im && im.complete && im.naturalWidth) {
      const s = Math.max(N / im.naturalWidth, N / im.naturalHeight) * (b.blur ? 1.08 : 1);
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      if (b.blur) c.filter = `blur(${b.blur * K}px)`;
      c.drawImage(im, (N - w) / 2, (N - h) / 2, w, h);
      c.filter = 'none';
    }
    if (b.dim) { c.fillStyle = `rgba(0,0,0,${b.dim})`; c.fillRect(0, 0, N, N); }
  }
}

function geom(ph) {
  const R = 200 * S.size, a = S.anim;
  const bob = Math.sin(TAU * ph) * 16 * a.float * S.size;
  const br = Math.sin(TAU * ph * 2) * 0.03 * a.breathe;
  if (S.shape === 'avatar') return {
    R, bob,
    head: { x: S.x, y: S.y - R * .45 + bob, r: R * .6, sx: 1, sy: 1 },
    body: { x: S.x, y: S.y + R * 1.5 + bob * .4, rx: R * 1.38 * (1 + br), ry: R * 1.28 * (1 - br) }
  };
  return { R, bob, head: { x: S.x, y: S.y + bob, r: R, sx: 1 + br, sy: 1 - br } };
}

// points du contour + jusqu'où il s'étend (pour que la lumière couvre aussi les pointes et les coins)
function contour(h, ph) {
  const C = S.contour, W = TAU * ph, pts = [];
  let ext = 1;
  const rot = C.rot * Math.PI / 180 + C.spin * W;           // orientation des côtés, pointes et bosses (+ tours par boucle)
  const tilt = C.tilt * Math.PI / 180, cr = Math.cos(tilt), sr = Math.sin(tilt);
  const n = Math.round(C.sides), ns = Math.round(C.spikes), nb = Math.round(C.bumps);
  const sharp = 1 + C.spikeSharp * 6;
  for (let i = 0; i <= 240; i++) {
    const t = i / 240 * TAU, ct = Math.cos(t), st = Math.sin(t), a = t - rot + Math.PI / 2; // a = 0 : en haut
    let rr = 1, base = 1;
    if (S.shape === 'blob') { const w = S.anim.wobble; base = 1 + w * (.045 * Math.sin(3 * t + W) + .03 * Math.sin(5 * t - 2 * W) + .02 * Math.cos(2 * t + W)); }
    else if (S.shape === 'galet') base = .92 * (ct ** 4 + st ** 4) ** -.25;
    if (n >= 3) { // polygone aux coins arrondis, un sommet en haut
      const seg = TAU / n, u = ((a % seg) + seg) % seg - seg / 2;
      const poly = Math.cos(Math.PI / n) / Math.cos(u) / Math.cos(Math.PI / n) ** .5;
      rr *= poly + (1 - poly) * C.round;
    }
    if (ns > 0) rr *= 1 + C.spikeLen * ((1 - Math.abs(Math.sin(ns * a / 2))) ** sharp - .12);
    if (nb > 0) rr *= 1 + C.bumpH * Math.cos(nb * a);
    if (C.tremble) rr *= 1 + C.tremble * .03 * Math.sin(9 * t + 16 * W);
    if (C.melt) rr *= 1 + C.melt * (.1 * Math.max(0, st) ** 2 - .1 * Math.max(0, -st));   // > 0 : il coule vers le bas
    let x = ct * rr * h.sx * C.sx, y = st * rr * h.sy * C.sy;
    if (C.melt) x *= 1 + C.melt * .1 * Math.max(0, st);
    if (C.egg) x *= 1 + C.egg * .18 * st;                                                  // > 0 : plus fin en haut
    ext = Math.max(ext, Math.hypot(x, y) / Math.hypot(ct * h.sx, st * h.sy));
    x *= base; y *= base;
    pts.push(h.x + (x * cr - y * sr) * h.r, h.y + (x * sr + y * cr) * h.r + C.melt * h.r * .04);
  }
  return { pts, ext };
}
function tracePts(c, pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); }

// holo : verre irisé. Des nappes de couleur qui coulent lentement dans la matière,
// et un film irisé qui ne vit que sur le bord (aucune couleur ne part du centre).
let holoCv = null;
function holo(c, cx, cy, r, ph, box) {
  const nappes = [['#ff6fc4', 0], ['#4fc8ff', .34], ['#8a6cff', .67]];
  c.save();
  for (const [col, off] of nappes) {
    const a = TAU * (ph + off), bx = cx + Math.cos(a) * r * .42, by = cy + Math.sin(a) * r * .34;
    const g = c.createRadialGradient(bx, by, 0, bx, by, r * .8);
    g.addColorStop(0, rgba(col, .62)); g.addColorStop(.55, rgba(col, .25)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; box();
  }
  c.restore();
  // film irisé : dégradé conique dessiné à part, puis gardé seulement dans un anneau près du bord
  const W = c.canvas.width, H = c.canvas.height;
  holoCv ??= document.createElement('canvas');
  if (holoCv.width !== W || holoCv.height !== H) { holoCv.width = W; holoCv.height = H; }
  const o = holoCv.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, H);
  o.setTransform(c.getTransform());
  // un tour entier par boucle, dans l'autre sens que les nappes : la fin retombe exactement sur le début
  const cg = o.createConicGradient(-TAU * ph - .6, cx, cy);
  ['#ff9ad5', '#ffd59a', '#b6fff0', '#8fc8ff', '#c7a6ff', '#ff9ad5'].forEach((s, i, a) => cg.addColorStop(i / (a.length - 1), s));
  o.fillStyle = cg; o.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
  o.globalCompositeOperation = 'destination-in';
  const ring = o.createRadialGradient(cx, cy, r * .6, cx, cy, r * 1.02);
  ring.addColorStop(0, 'rgba(0,0,0,0)'); ring.addColorStop(.7, 'rgba(0,0,0,.55)'); ring.addColorStop(1, 'rgba(0,0,0,1)');
  o.fillStyle = ring; o.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= .85; c.drawImage(holoCv, 0, 0); c.restore();
}

// fond flouté vu à travers le verre : le flou est le dessin le plus lourd, on ne le refait que si le fond change
const blurBg = { key: '', cv: null };
function blurredBg(W) {
  const b = S.bg, im = imgs.bg;
  const key = [W, b.type, b.c1, b.c2, b.blur, b.dim, b.type === 'image' && im && im.complete ? im.src.length : 0].join('|');
  if (blurBg.key !== key) {
    const o = blurBg.cv ??= document.createElement('canvas'); o.width = o.height = W;
    const g = o.getContext('2d'), k = K;
    g.setTransform(W / N, 0, 0, W / N, 0, 0); g.filter = `blur(${16 * W / N}px)`;
    K = W / N; drawBg(g); K = k;
    blurBg.key = key;
  }
  return blurBg.cv;
}

// matière appliquée à une forme (path) de centre cx,cy et rayon r
const LIGHT0 = -39 * Math.PI / 180;   // lumière par défaut : en haut à gauche
const clamp1 = v => Math.max(0, Math.min(1, v));
function shade(c, path, cx, cy, r, ph) {
  const col = S.color, acc = S.accent, m = S.material, R = S.render;
  const la = R.light * Math.PI / 180, da = la - LIGHT0;           // tourner la lumière fait tourner reflet et contre-jour
  const hx = cx + Math.sin(la) * r * .51, hy = cy - Math.cos(la) * r * .51;
  c.save();
  if (R.glow > 0) { // lueur : seule l'ombre est dessinée (la forme est décalée hors du cadre)
    c.save(); c.translate(-10000, 0); path();
    c.shadowOffsetX = 10000 * K; c.shadowColor = rgba(acc, clamp1(R.glow)); c.shadowBlur = r * .5 * (.4 + R.glow) * K;
    c.fillStyle = col; c.fill(); c.fill(); c.restore();
  }
  c.globalAlpha = R.opacity;
  if (m === 'verre') {
    path(); c.save(); c.clip();
    if (!noBg) { const y = -r * .08 * K; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(blurredBg(c.canvas.width), 0, y); }
    c.restore();
    const g = c.createRadialGradient(hx, hy, r * .05, cx, cy, r * 1.1);
    g.addColorStop(0, rgba(col, .05)); g.addColorStop(1, rgba(col, clamp1(.55 * R.depth)));
    path(); c.fillStyle = g; c.fill();
  } else if (m === 'mat') {
    path(); c.fillStyle = col; c.fill();
  } else {
    const base = col;
    const g = c.createRadialGradient(hx, hy, r * .05, cx, cy, r * 1.1);
    g.addColorStop(0, mix(base.startsWith('#') ? base : col, '#ffffff', .6));
    g.addColorStop(.5, base); g.addColorStop(1, m === 'holo' ? mix(col, '#4a3ad0', clamp1(.6 * R.depth)) : mix(col, '#000000', clamp1(.35 * R.depth)));
    path(); c.fillStyle = g; c.fill();
  }
  path(); c.clip();
  const box = () => c.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
  if (m === 'holo') holo(c, cx, cy, r, ph, box);
  if (m !== 'mat') {
    const bx = cx - Math.sin(da) * r * .95, by = cy + Math.cos(da) * r * .95;   // contre-jour, à l'opposé de la lumière
    let g = c.createRadialGradient(bx, by, 0, bx, by, r);
    g.addColorStop(0, rgba(acc, clamp1(.65 * R.rim))); g.addColorStop(1, rgba(acc, 0)); c.fillStyle = g; box();
    g = c.createRadialGradient(cx, cy, r * Math.max(.1, 1 - .3 * R.rimW), cx, cy, r * 1.02);   // liseré
    g.addColorStop(0, rgba(acc, 0)); g.addColorStop(1, rgba(acc, clamp1((m === 'verre' ? .95 : m === 'holo' ? .4 : .8) * R.rim))); c.fillStyle = g; box();
    if (R.spec > 0) { // reflet : intensité, taille, douceur
      const sf = R.specSoft, a0 = clamp1(R.spec * (.95 - .5 * Math.max(0, sf - .5))), p1 = .55 - .3 * sf;
      c.save(); c.translate(hx, hy); c.rotate(-.55 + da); c.scale(1, .6);
      g = c.createRadialGradient(0, 0, 0, 0, 0, r * .42 * R.specSize);
      g.addColorStop(0, `rgba(255,255,255,${a0})`); g.addColorStop(p1, `rgba(255,255,255,${clamp1(R.spec * (.9 - .7 * sf))})`); g.addColorStop(Math.min(1, .75 + .5 * sf), 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(-2 * r, -2 * r, 4 * r, 4 * r); c.restore();
    }
  } else {
    const g = c.createLinearGradient(cx, cy - r, cx, cy + r);
    g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${clamp1(.1 * R.depth)})`); c.fillStyle = g; box();
  }
  c.restore();
  if (R.outline > 0) { c.save(); path(); c.lineWidth = R.outline; c.lineJoin = 'round'; c.strokeStyle = R.outlineColor; c.stroke(); c.restore(); }
}

/* ---------- yeux ---------- */
function heart(c, s) {
  c.beginPath(); c.moveTo(0, s * .35);
  c.bezierCurveTo(-s * .9, -s * .2, -s * .45, -s * .85, 0, -s * .35);
  c.bezierCurveTo(s * .45, -s * .85, s * .9, -s * .2, 0, s * .35);
  c.fill();
}

function drawEye(c, kind, side, es, o, lid, look) {
  const st = S.eyes.style;
  c.lineCap = 'round';
  if (kind === 'happy') { c.lineWidth = es * .26; c.beginPath(); c.arc(0, es * .3, es * .4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); return; }
  if (kind === 'sleep') { c.lineWidth = es * .22; c.beginPath(); c.arc(0, -es * .25, es * .4, Math.PI * .15, Math.PI * .85); c.stroke(); return; }
  if (kind === 'heart') { c.save(); c.fillStyle = '#ff3d7f'; heart(c, es * 1.1); c.restore(); return; }
  if (o < .14) { c.lineWidth = es * .2; c.beginPath(); c.moveTo(-es * .3, 0); c.lineTo(es * .3, 0); c.stroke(); return; }
  c.save();
  if (lid) {
    const a = lid === 'angry' ? -side * .5 : side * .42;
    c.rotate(a); c.beginPath(); c.rect(-es * 2, lid === 'angry' ? -es * .12 : -es * .28, es * 4, es * 4); c.rotate(-a); c.clip();
  }
  let hx = -es * .1, hy = -es * .25 * o, hr = es * .1;
  if (st === 'anneau') {
    c.save(); c.fillStyle = '#ffffff'; c.shadowBlur = 0; c.beginPath(); c.ellipse(0, 0, es * .6, es * .6 * o, 0, 0, TAU); c.fill(); c.restore();
    const px = look.x * es * .22, py = look.y * es * .22 * o, pr = es * (kind === 'round' ? .24 : .32);
    c.beginPath(); c.ellipse(px, py, pr, pr * Math.min(1, o * 1.2), 0, 0, TAU); c.fill();
    hx = px - pr * .3; hy = py - pr * .35; hr = pr * .28;
  } else if (st === 'point' || kind === 'round') {
    c.beginPath(); c.ellipse(0, 0, es * .42, es * .42 * o, 0, 0, TAU); c.fill();
  } else {
    const w = es * .5, h = Math.max(es * 1.2 * o, w * .5);
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w / 2); c.fill();
    hy = -h * .22;
  }
  if (S.eyes.highlight) { c.save(); c.shadowBlur = 0; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}

function drawFace(c, h, look, exprKey, open, fx = {}) {
  const E = EXPR[exprKey] || EXPR.neutre;
  // rayon du visage : ne dépend pas de la taille de la boule, seulement du réglage « Visage »
  const fr = (S.shape === 'avatar' ? 120 : 200) * S.faceSize;
  const es = fr * .24 * S.eyes.size;
  const lx = look.x, ly = look.y;
  const sp = fr * .3 * S.eyes.spacing * (1 - .12 * Math.abs(lx));
  const bx = h.x + lx * fr * .3, by = h.y + fr * S.eyes.height * .4 + ly * fr * .22;
  c.save();
  c.fillStyle = c.strokeStyle = S.eyes.color;
  if (S.eyes.glow) { c.shadowColor = S.eyes.color; c.shadowBlur = es * 1.2 * K; }
  if (S.eyes.style !== 'aucun') for (const s of [-1, 1]) {
    c.save(); c.translate(bx + s * sp, by); c.scale((1 - .3 * Math.abs(lx)) * S.eyes.w, S.eyes.h);
    drawEye(c, s < 0 ? E.L : E.R, s, es * (E.scale || 1), open * (E.open ?? 1), E.lid, look);
    c.restore();
  }
  if ((E.blush || S.cheeks) && S.eyes.style !== 'aucun') { // joues roses
    c.save(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,111,159,.45)';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(bx + s * sp * 1.15, by + es * .95, es * .5, es * .24, 0, 0, TAU); c.fill(); }
    c.restore();
  }
  if (S.mouth) {
    const es = fr * .24 * S.mouthSize; // taille propre à la bouche
    const mx = bx, my = by + fr * .264 * S.mouthPos;
    c.lineWidth = es * .17; c.lineCap = 'round'; c.beginPath();
    if (fx.talk > .03) { c.ellipse(mx, my, es * .2 * (1 - fx.talk * .25), es * (.04 + .24 * fx.talk), 0, 0, TAU); c.fill(); c.restore(); return; }
    switch (fx.mouth || E.mouth) {
      case 'smile': c.arc(mx, my - es * .25, es * .3, Math.PI * .2, Math.PI * .8); c.stroke(); break;
      case 'grand': c.arc(mx, my - es * .15, es * .3, 0, Math.PI); c.closePath(); c.fill(); break;
      case 'o': c.ellipse(mx, my + es * .05, es * .16, es * .22, 0, 0, TAU); c.fill(); break;
      case 'wavy': for (let k = 0; k <= 16; k++) { const u = k / 16; c.lineTo(mx + (u - .5) * es * .6, my + Math.sin(u * TAU * 1.5) * es * .06); } c.stroke(); break;
      case 'sad': c.arc(mx, my + es * .3, es * .28, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); break;
      default: c.moveTo(mx - es * .22, my); c.lineTo(mx + es * .22, my); c.stroke();
    }
  }
  c.restore();
}

/* ---------- regard ---------- */
const WANDER = [{ x: -.7, y: -.25 }, { x: .65, y: -.45 }, { x: .55, y: .5 }, { x: 0, y: 0 }, { x: -.5, y: .45 }, { x: .8, y: .05 }, { x: -.15, y: -.6 }, { x: .3, y: .35 }];
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function hop(P, ph) {
  const n = P.length, seg = ph * n, i = Math.floor(seg) % n, f = seg - Math.floor(seg);
  // durée du mouvement des yeux en secondes, convertie en fraction du segment
  const trans = Math.min(.95, (.35 / S.gaze.speed) / (curT / n));
  const a = P[(i - 1 + n) % n], b = P[i], e = ease(Math.min(1, f / trans));
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
}
function vecTo(h, x, y) {
  const dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / (h.r * 2));
  return { x: dx / d * m, y: dy / d * m };
}
const stickerPos = (st, i, ph) => ({ x: st.x, y: st.y + Math.sin(TAU * ph + i * 1.7) * 8 * S.anim.float });

function lookTarget(h, ph, live) {
  const v = rawLook(h, ph, live), a = S.gaze.amp;
  return { x: v.x * a, y: v.y * a };
}
function rawLook(h, ph, live) {
  if (S.look === 'fixe') return { x: 0, y: 0 };
  if (S.look === 'souris' && live && mouse.in) return vecTo(h, mouse.x, mouse.y);
  if (S.look === 'elements' && S.stickers.length) return hop(S.stickers.map((st, i) => { const p = stickerPos(st, i, ph); return vecTo(h, p.x, p.y); }), ph);
  return hop(WANDER.slice(0, Math.max(1, Math.round(S.gaze.count))), ph);
}
function blinkAmt(ph) {
  if (!S.anim.blink) return 0;
  let b = 0;
  for (const tb of [.42, .5]) { if (tb === .5 && curT < 3) continue; b = Math.max(b, 1 - Math.abs(ph - tb) * curT / .08); }
  return Math.max(0, b);
}

/* ---------- éléments ---------- */
function drawSticker(c, st, i, ph, live) {
  const p = stickerPos(st, i, ph), s = st.s;
  c.save(); c.translate(p.x, p.y);
  if (st.kind === 'spark') {
    c.fillStyle = st.color;
    c.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 2, a2 = a + Math.PI / 2;
      if (!k) c.moveTo(Math.cos(a) * s / 2, Math.sin(a) * s / 2);
      c.quadraticCurveTo(Math.cos(a + Math.PI / 4) * s * .07, Math.sin(a + Math.PI / 4) * s * .07, Math.cos(a2) * s / 2, Math.sin(a2) * s / 2);
    }
    c.fill();
  } else {
    const im = imgs[st.id];
    if (im && im.complete && im.naturalWidth) {
      const k = s / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 24 * K; c.shadowOffsetY = 8 * K;
      c.drawImage(im, -w / 2, -h / 2, w, h);
    }
  }
  c.restore();
  if (live && selected === st.id) {
    c.save(); c.strokeStyle = 'rgba(80,120,255,.9)'; c.lineWidth = 2; c.setLineDash([8, 6]);
    c.strokeRect(p.x - s / 2 - 8, p.y - s / 2 - 8, s + 16, s + 16); c.restore();
  }
}

/* ---------- états ---------- */
let curT = 3;
const loopDur = (st = S) => st.loop;
const ETATS = { repos: 'Repos', ecoute: 'Écoute', reflechit: 'Réfléchit', parle: 'Parle' };
const THINK = [{ x: .55, y: -.65 }, { x: -.4, y: -.6 }, { x: .25, y: -.75 }];
const lerp = (a, b, k) => a + (b - a) * k;

// parole simulée : syllabes + petites pauses
function talkSynth(lt) {
  const syl = .5 + .5 * Math.sin(lt * 9.5) * Math.sin(lt * 3.1 + 1);
  const v = .55 + .45 * Math.sin(lt * 23 + Math.sin(lt * 7) * 2);
  const pause = Math.sin(lt * 1.7) > .75 ? .1 : 1;
  return Math.max(0, Math.min(1, syl * v * pause * 1.4));
}
// ce que fait le personnage dans un état donné, lt = secondes écoulées dans l'état
function poseOf(etat, expr, lt, h, ph, live) {
  const p = { look: lookTarget(h, ph, live), open: 1, talk: 0, pulse: 0, dots: 0, expr, mouth: null };
  if (etat === 'ecoute') {
    if (!(S.look === 'souris' && live && mouse.in)) p.look = { x: 0, y: .06 };
    p.pulse = .5 + .5 * Math.sin(lt * TAU * .9); p.open = 1.12;
  } else if (etat === 'reflechit') {
    const k = Math.floor(lt / .9), f = (lt % .9) / .9, a = THINK[(k + 2) % 3], b = THINK[k % 3], e = ease(Math.min(1, f / .35));
    p.look = { x: lerp(a.x, b.x, e) * S.gaze.amp, y: lerp(a.y, b.y, e) * S.gaze.amp };
    p.open = .82; p.dots = 1; p.mouth = 'flat';
  } else if (etat === 'parle') {
    const l = lookTarget(h, ph, live); p.look = { x: l.x * .35, y: l.y * .35 + .04 };
    p.talk = live && mic.on ? mic.level : talkSynth(lt);
    p.pulse = p.talk;
  }
  return p;
}
function currentPose(tt, h, ph, live) {
  // le micro prend la main en direct : il écoute, puis parle quand on parle
  return poseOf(live && mic.on ? (mic.speaking ? 'parle' : 'ecoute') : S.etat, S.expression, tt, h, ph, live);
}
function darkBg() {
  if (S.bg.type === 'image') return true;
  const l = hx => rgb(hx).reduce((a, b) => a + b) / 3;
  const v = S.bg.type === 'uni' || S.bg.type === 'vide' ? l(S.bg.c1) : (l(S.bg.c1) + l(S.bg.c2)) / 2;
  return v < 110;
}

/* ---------- micro ---------- */
const mic = { on: false, level: 0, speaking: false, loud: -9 };
async function toggleMic(btn) {
  if (mic.on) { mic.stream.getTracks().forEach(t => t.stop()); mic.ac.close(); mic.on = false; mic.level = 0; btn.classList.remove('active'); btn.textContent = '🎤 Micro'; return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ac = new AudioContext(), an = ac.createAnalyser(); an.fftSize = 1024;
    ac.createMediaStreamSource(stream).connect(an);
    Object.assign(mic, { on: true, stream, ac, an, buf: new Float32Array(an.fftSize) });
    btn.classList.add('active'); btn.textContent = '🎤 Micro actif'; requestDraw();
  } catch { toast("Impossible d'accéder au micro.", 'error'); }
}
function micUpdate(now) {
  if (!mic.on) return;
  mic.an.getFloatTimeDomainData(mic.buf);
  let s = 0; for (const v of mic.buf) s += v * v;
  const lv = Math.min(1, Math.sqrt(s / mic.buf.length) * 10);
  mic.level += (lv - mic.level) * (lv > mic.level ? .6 : .25);
  if (mic.level > .08) mic.loud = now;
  mic.speaking = now - mic.loud < .35;
}

/* ---------- image complète ---------- */
const eye = { x: 0, y: 0 };
let lastT = 0;

// opt.clock : horloge réelle pour lisser le regard (t, lui, est l'instant dans la boucle)
function draw(c, W, t, live, opt = {}) {
  noBg = !!opt.noBg;
  K = W / N;
  curT = loopDur();
  const tt = ((t % curT) + curT) % curT, ph = tt / curT;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W); c.scale(K, K);
  framePath(c); c.clip();

  const g = geom(ph), h = g.head;
  const pose = currentPose(tt, h, ph, live);
  const expr = pose.expr;
  h.r *= 1 + pose.pulse * .035;
  if (g.body) { g.body.rx *= 1 + pose.pulse * .012; g.body.ry *= 1 + pose.pulse * .012; }

  drawBg(c);
  if (S.shadow && S.shape !== 'avatar') {
    const gy = S.y + g.R * 1.22, k = 1 - g.bob / (g.R * 2.5);
    const sg = c.createRadialGradient(S.x, gy, 0, S.x, gy, g.R * .8 * k);
    const dark = S.bg.type === 'uni' && rgb(S.bg.c1).reduce((a, b) => a + b) < 200;
    sg.addColorStop(0, dark ? rgba(S.color, .35) : 'rgba(0,0,0,.18)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(0, gy); c.scale(1, .18); c.translate(0, -gy);
    c.fillStyle = sg; c.fillRect(S.x - g.R, gy - g.R, g.R * 2, g.R * 2); c.restore();
  }
  if (g.body) shade(c, () => { c.beginPath(); c.ellipse(g.body.x, g.body.y, g.body.rx, g.body.ry, 0, 0, TAU); }, g.body.x, g.body.y, g.body.rx, ph);
  const cont = contour(h, ph);
  shade(c, () => tracePts(c, cont.pts), h.x, h.y, h.r * Math.max(S.shape === 'galet' ? 1.1 : 1, cont.ext * (S.shape === 'galet' ? 1.1 : 1)), ph);

  let lk = pose.look;
  const away = EXPR[expr]?.away;
  if (away) lk = { x: away.x * S.gaze.amp, y: away.y * S.gaze.amp };   // gêné : il détourne le regard
  if (live) {
    const clk = opt.clock ?? t, dt = Math.min(.1, Math.max(0, clk - lastT)), a = 1 - Math.exp(-dt * 14 * S.gaze.speed);
    eye.x += (lk.x - eye.x) * a; eye.y += (lk.y - eye.y) * a; lk = { ...eye }; lastT = clk;
  }
  drawFace(c, h, lk, expr, (1 - blinkAmt(ph)) * pose.open, { talk: pose.talk, mouth: pose.mouth });

  if (pose.dots > .01) { // petits points « je réfléchis »
    const r = h.r, d = Math.max(7, r * .065);
    c.save(); c.globalAlpha = pose.dots; c.fillStyle = darkBg() ? 'rgba(255,255,255,.92)' : S.eyes.color;
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.arc(h.x + r * .78 + i * d * 2.6, h.y - r * .92 - Math.max(0, Math.sin(tt * 7 - i * .9)) * d * 1.5, d, 0, TAU); c.fill();
    }
    c.restore();
  }

  S.stickers.forEach((st, i) => drawSticker(c, st, i, ph, live));

  if (S.grain > 0) {
    c.save(); c.globalAlpha = S.grain * .35; c.globalCompositeOperation = 'overlay';
    c.fillStyle = c.createPattern(grainTile, 'repeat'); c.fillRect(0, 0, N, N); c.restore();
  }
  c.restore();
  noBg = false;
}

/* ---------- lecture : en pause par défaut ----------
   En pause, l'aperçu n'est redessiné que quand quelque chose change (réglage, souris pour les yeux).
   En lecture, il est dessiné en direct à 24 images par seconde. Pas de cache d'images : mesuré,
   un dessin complet coûte 1,5 à 4 ms, le cache ne faisait gagner qu'1 à 2 ms pour 72 à 288 Mo de mémoire. */
const FPS = 24;
const player = { playing: false, t: 0, t0: 0 };
let rafId = 0, needDraw = true, lastFi = -1, settleUntil = 0, expFi = -1, focused = document.hasFocus();
const nFrames = () => Math.max(1, Math.round(loopDur() * FPS));
function requestDraw() { needDraw = true; if (!rafId) rafId = requestAnimationFrame(frame); }
function invalidate() { try { requestDraw(); } catch { /* appelé avant l'initialisation de la lecture */ } }
function render(now) {
  const W = cv.width, t0 = performance.now(); // PERF
  // le micro et le glisser suivent le temps réel ; sinon on cale l'instant sur une image de la boucle (24 i/s)
  const live = mic.on || (drag && drag.char), n = nFrames(), i = Math.floor(player.t / loopDur() * n) % n;
  draw(ctx, W, live ? player.t : i / n * loopDur(), true, { clock: now / 1000 });
  perf.drawn(performance.now() - t0, live ? -1 : i); // PERF
}
function frame(now) {
  rafId = 0;
  micUpdate(now / 1000);
  const playing = (player.playing || mic.on) && !document.hidden && focused;
  if (playing) player.t = ((now / 1000 - player.t0) % loopDur() + loopDur()) % loopDur();
  const fi = Math.floor(player.t * FPS);
  if (needDraw || (playing && fi !== lastFi) || now < settleUntil) { render(now); needDraw = false; lastFi = fi; showTime(); }
  if (expDlg.open && !exp.busy) { // aperçu de la fenêtre d'export, à 24 images/s
    const ei = Math.floor(now / 1000 * FPS);
    if (ei !== expFi) { expFi = ei; draw(expCtx, expCv.width, ei / FPS, false, { noBg: exp.bg === 'off' }); }
  }
  if (playing || now < settleUntil || (expDlg.open && !document.hidden)) rafId = requestAnimationFrame(frame);
}
function setPlaying(on) {
  player.playing = on;
  if (on) player.t0 = performance.now() / 1000 - player.t;
  const b = $('#playBtn');
  b.innerHTML = on ? '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="4" y="3" width="3" height="10" rx="1" fill="currentColor"/><rect x="9" y="3" width="3" height="10" rx="1" fill="currentColor"/></svg>'
    : '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" fill="currentColor"/></svg>';
  b.setAttribute('aria-label', on ? 'Pause' : 'Lecture'); b.title = (on ? 'Pause' : 'Lecture') + ' (Espace)';
  b.setAttribute('aria-pressed', on);
  requestDraw();
}
function showTime() {
  const sc = $('#scrub'), d = loopDur();
  if (document.activeElement !== sc) sc.value = player.t / d;
  $('#ptime').textContent = `${player.t.toFixed(1).replace('.', ',')} / ${d.toLocaleString('fr')} s`;
}
$('#playBtn').addEventListener('click', () => setPlaying(!player.playing));
setPlaying(false);   // en pause à l'ouverture
$('#scrub').addEventListener('input', e => {
  player.t = +e.target.value * loopDur() * .9999;
  if (player.playing) player.t0 = performance.now() / 1000 - player.t;
  requestDraw();
});
document.addEventListener('keydown', e => {
  if (e.code !== 'Space' || e.metaKey || e.ctrlKey || e.target.closest('input, select, textarea, button, [contenteditable], dialog')) return;
  e.preventDefault(); setPlaying(!player.playing);
});
// rien ne tourne quand la fenêtre n'est pas au premier plan
window.addEventListener('blur', () => { focused = false; });
window.addEventListener('focus', () => { focused = true; if (player.playing) player.t0 = performance.now() / 1000 - player.t; requestDraw(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (player.playing) player.t0 = performance.now() / 1000 - player.t; requestDraw(); } });
// en pause, les yeux suivent quand même la souris : on dessine seulement pendant qu'elle bouge
const eyesFollow = () => { if (S.look === 'souris') { settleUntil = performance.now() + 700; requestDraw(); } };

/* ---------- PANNEAU DE PERF : TEMPORAIRE, à retirer (ce bloc, les lignes « // PERF » et .perf dans global.css) ----------
   ⌘⇧P (Ctrl+Maj+P) l'affiche ou le cache. */
const perf = (() => {
  const st = { renders: 0, drawMs: [], stamps: [], lastI: -1 };
  const el = document.createElement('aside');
  el.className = 'perf'; el.setAttribute('aria-label', 'Statistiques de performance (temporaire)');
  el.innerHTML = `<header><b>Perf</b><span>temporaire · ⌘⇧P</span><button type="button" aria-label="Fermer">×</button></header>
    <canvas width="232" height="18"></canvas><dl></dl>`;
  document.body.append(el);
  el.hidden = localStorage.getItem('buldy-perf') === 'off';
  const strip = el.querySelector('canvas').getContext('2d'), dl = el.querySelector('dl');
  const toggle = () => { el.hidden = !el.hidden; localStorage.setItem('buldy-perf', el.hidden ? 'off' : 'on'); };
  el.querySelector('button').onclick = e => { e.stopPropagation(); el.classList.add('mini'); };
  el.addEventListener('click', () => el.classList.remove('mini'));
  if (matchMedia('(max-width: 1099px)').matches) el.classList.add('mini');
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p') { e.preventDefault(); toggle(); } });
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const api = {
    drawn(ms, i) {
      st.renders++; st.lastI = i; st.drawMs.push(ms); if (st.drawMs.length > 48) st.drawMs.shift();
      const now = performance.now(); st.stamps.push(now); while (st.stamps.length && now - st.stamps[0] > 1000) st.stamps.shift();
    },
  };
  // mise à jour du panneau 4 fois par seconde, seulement s'il est visible
  setInterval(() => {
    if (el.hidden || document.hidden) return;
    const now = performance.now(); while (st.stamps.length && now - st.stamps[0] > 1000) st.stamps.shift();
    const n = nFrames(), heap = performance.memory ? `${(performance.memory.usedJSHeapSize / 1e6).toFixed(0)} Mo` : 'n/d';
    const rows = [
      ['Mode', mic.on ? 'micro' : player.playing ? (focused && !document.hidden ? 'lecture' : 'lecture suspendue (fenêtre)') : 'pause'],
      ['Dessins / s', st.stamps.length],
      ['Dernier dessin', `${(st.drawMs.at(-1) ?? 0).toFixed(1)} ms${st.lastI >= 0 ? ' · image ' + (st.lastI + 1) + '/' + n : ''}`],
      ['Moyenne dessin', `${avg(st.drawMs).toFixed(1)} ms`],
      ['Dessins au total', st.renders],
      ['Canvas', `${cv.width} × ${cv.height} px`],
      ['Mémoire JS', heap],
    ];
    dl.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    // bande : une case par image de la boucle, l'image affichée en violet
    const w = 232 / n; strip.clearRect(0, 0, 232, 18);
    for (let i = 0; i < n; i++) { strip.fillStyle = i === st.lastI ? '#6c5ce7' : 'rgba(30,30,40,.1)'; strip.fillRect(i * w, 0, Math.max(1, w - (w > 3 ? 1 : 0)), 18); }
  }, 250);
  // PERF : banc d'essai, à lancer depuis la console : await __buldyBench(48), pour le coût réel d'une image (en attendant la fin du dessin)
  window.__buldyBench = async (n = 48, W = cv.width) => {
    const c = offscreen(W).getContext('2d'), T = loopDur();
    draw(c, W, 0, true, { clock: 0 }); c.getImageData(0, 0, 1, 1); // chauffe
    const t0 = performance.now();
    for (let i = 0; i < n; i++) { draw(c, W, i / n * T, true, { clock: i / 24 }); c.getImageData(0, 0, 1, 1); }
    const ms = (performance.now() - t0) / n;
    return { W, matiere: S.material, msParImage: +ms.toFixed(2), partDuBudget24is: `${(ms / (1000 / 24) * 100).toFixed(0)} %` };
  };
  return api;
})();

/* ---------- interactions canvas ---------- */
const mouse = { x: 500, y: 500, in: false };
let drag = null;
const toLocal = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * N, y: (e.clientY - r.top) / r.height * N }; };
function hitSticker(p) { for (let i = S.stickers.length - 1; i >= 0; i--) { const st = S.stickers[i]; if (Math.abs(p.x - st.x) < st.s / 2 + 6 && Math.abs(p.y - st.y) < st.s / 2 + 6) return st; } return null; }
function hitChar(p) {
  const g = geom(0, false), h = g.head;
  if (Math.hypot(p.x - h.x, p.y - h.y) < h.r * 1.05) return true;
  if (g.body) return ((p.x - g.body.x) / g.body.rx) ** 2 + ((p.y - g.body.y) / g.body.ry) ** 2 < 1;
  return false;
}
cv.addEventListener('pointerdown', e => {
  const p = toLocal(e), st = hitSticker(p);
  if (st) { drag = { t: st, ox: p.x - st.x, oy: p.y - st.y, moved: false }; selected = st.id; renderStickers(); }
  else if (hitChar(p)) drag = { t: S, ox: p.x - S.x, oy: p.y - S.y, moved: false, char: true };
  else { selected = null; renderStickers(); }
  if (drag) { cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); }
  requestDraw();
});
cv.addEventListener('pointermove', e => {
  const p = toLocal(e); mouse.x = p.x; mouse.y = p.y; mouse.in = true;
  if (drag) {
    drag.t.x = Math.round(p.x - drag.ox); drag.t.y = Math.round(p.y - drag.oy); drag.moved = true; requestDraw();
    if (drag.char) document.querySelectorAll('[data-k="x"], [data-k="y"]').forEach(el => { el.value = S[el.dataset.k]; });   // les sliders suivent le glisser
  }
  eyesFollow();
});
cv.addEventListener('pointerup', () => {
  if (drag) { if (drag.char) { S.x = Math.max(0, Math.min(1000, S.x)); S.y = Math.max(0, Math.min(1000, S.y)); } sync(); save(); }
  drag = null; cv.classList.remove('drag');
  requestDraw();
});
cv.addEventListener('pointerleave', () => { mouse.in = false; eyesFollow(); });
window.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { mouse.in = false; eyesFollow(); } });
window.addEventListener('pointercancel', () => { mouse.in = false; eyesFollow(); });
// la souris est suivie même hors du canvas
window.addEventListener('pointermove', e => { if (e.target !== cv) { const p = toLocal(e); mouse.x = p.x; mouse.y = p.y; mouse.in = true; eyesFollow(); } }, { passive: true });

/* ---------- panneau ---------- */
const get = path => path.split('.').reduce((o, k) => o?.[k], S);
function set(path, v) { const ks = path.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], S)[last] = v; save(); }

$('#exprs').innerHTML = Object.entries(EXPR).map(([k, e]) => `<button type="button" data-v="${k}" aria-pressed="false">${e.label}</button>`).join('');
$('#presets').innerHTML = Object.entries(PRESETS).map(([k, p]) => chip({ label: k, color: p.color })).join('');
$('#presets').addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  const keep = { stickers: S.stickers, bg: { src: S.bg.src } };
  S = merge(merge(clone(BASE), migrate(clone(PRESETS[b.dataset.p]))), keep);
  sync(); save();
});

// un champ numérique à côté de chaque slider (on peut taper une valeur, même au-delà du slider)
document.querySelectorAll('input[type=range][data-k]').forEach(r => {
  const n = document.createElement('input');
  n.type = 'number'; n.className = 'num'; n.step = r.step; n.min = r.min; n.dataset.k = r.dataset.k;
  r.after(n);
});
const decimals = el => (String(el.step).split('.')[1] || '').length;

document.querySelectorAll('[data-k]').forEach(el => {
  if (el.classList.contains('seg')) el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { set(el.dataset.k, b.dataset.v); sync(); } });
  else el.addEventListener('input', () => {
    if (el.type === 'number') { if (el.value === '' || isNaN(+el.value)) return; set(el.dataset.k, Math.max(+el.min, +el.value)); }
    else set(el.dataset.k, el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value);
    sync();
  });
});

function sync() {
  document.querySelectorAll('[data-k]').forEach(el => {
    const v = get(el.dataset.k);
    if (el.classList.contains('seg')) el.querySelectorAll('button').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    else if (el.type === 'checkbox') el.checked = !!v;
    else if (document.activeElement !== el) el.value = el.type === 'number' ? +(+v).toFixed(decimals(el)) : v;
  });
  document.querySelectorAll('[data-show]').forEach(el => {
    const [k, vals] = el.dataset.show.split('=');
    el.style.display = vals.split('|').includes(String(get(k))) ? '' : 'none';
  });
  renderStickers();
  window.placePills?.();
}

/* ---------- import ---------- */
const readFile = f => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
// réduit les grosses images pour garder la sauvegarde légère
async function shrink(src, max) {
  const im = new Image(); im.src = src; await im.decode();
  const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
  if (k === 1) return src;
  const c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k;
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return c.toDataURL(src.startsWith('data:image/png') ? 'image/png' : 'image/jpeg', .88);
}
$('#bgFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  S.bg.src = await shrink(await readFile(f), 1400); S.bg.type = 'image';
  loadImg('bg', S.bg.src); sync(); save(); e.target.value = '';
});
$('#stickerFile').addEventListener('change', async e => {
  for (const f of e.target.files) {
    const id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const src = await shrink(await readFile(f), 400);
    loadImg(id, src);
    S.stickers.push({ id, kind: 'img', src, x: 180 + Math.random() * 640, y: 160 + Math.random() * 200, s: 150 });
    selected = id;
  }
  e.target.value = ''; if (S.look === 'fixe') S.look = 'elements'; sync(); save();
});
$('#addSpark').addEventListener('click', () => {
  const id = 's' + Date.now().toString(36);
  S.stickers.push({ id, kind: 'spark', color: '#ff5a7a', x: 150 + Math.random() * 700, y: 150 + Math.random() * 250, s: 110 });
  selected = id; sync(); save();
});

function renderStickers() {
  const box = $('#stickers');
  box.innerHTML = '';
  S.stickers.forEach(st => {
    const row = toEl(stickerRow({ kind: st.kind, src: st.src, color: st.color, s: st.s, selected: selected === st.id }));
    row.onclick = e => { if (e.target.tagName !== 'INPUT' && selected !== st.id) { selected = st.id; renderStickers(); } };
    const rg = row.querySelector('input[type=range]'), nb = row.querySelector('input[type=number]');
    rg.oninput = () => { st.s = +rg.value; nb.value = st.s; save(); };
    nb.oninput = () => { if (nb.value === '' || isNaN(+nb.value)) return; st.s = Math.max(10, +nb.value); rg.value = st.s; save(); };
    const col = row.querySelector('input[type=color]');
    if (col) { col.oninput = e => { st.color = e.target.value; save(); }; }
    row.querySelector('.x').onclick = e => { e.stopPropagation(); S.stickers = S.stickers.filter(x => x !== st); delete imgs[st.id]; sync(); save(); };
    box.appendChild(row);
  });
}

/* ---------- aléatoire ---------- */
// Tire tous les réglages (forme, contour, rendu, yeux, bouche, regard, animation, fond, cadre).
// L'état, l'expression, les éléments posés et l'image de fond importée sont gardés. Les réglages extrêmes sont plus rares, pour rester joli.
$('#random').addEventListener('click', () => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b, d = 2) => +(a + Math.random() * (b - a)).toFixed(d);
  const chance = p => Math.random() < p;
  const hsl = (h, s, l) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = `hsl(${h},${s}%,${l}%)`; return c.fillStyle; };
  const hue = Math.random() * 360, dark = chance(.4);
  // forme et matière
  S.shape = pick(['orbe', 'avatar', 'blob', 'blob', 'galet']);
  S.material = pick(['brillant', 'brillant', 'verre', 'mat', 'holo']);
  S.color = hsl(hue, rnd(55, 100, 0), rnd(30, 68, 0));
  S.accent = chance(.7) ? hsl(hue + rnd(-60, 60, 0), 100, rnd(80, 94, 0)) : '#ffffff';
  S.size = S.shape === 'avatar' ? rnd(.8, 1) : rnd(.6, 1.05);
  S.x = 500; S.y = 520;
  // contour : une « famille » par tirage, la moitié du temps une forme simple
  const C = S.contour = { ...BASE.contour };
  const fam = pick(['simple', 'simple', 'simple', 'polygone', 'pointes', 'bosses', 'etoile', 'molle']);
  if (fam === 'polygone') Object.assign(C, { sides: pick([3, 4, 5, 6, 8]), round: rnd(.2, .8), rot: pick([0, 0, 180, rnd(-30, 30, 0)]) });
  if (fam === 'pointes') Object.assign(C, { spikes: Math.round(rnd(6, 20, 0)), spikeLen: rnd(.1, .4), spikeSharp: rnd(.3, 1), spin: pick([0, 0, 1, -1]) });
  if (fam === 'bosses') Object.assign(C, { bumps: Math.round(rnd(3, 10, 0)), bumpH: rnd(.03, .12, 3), spin: pick([0, 1, -1]) });
  if (fam === 'etoile') { const k = pick([4, 5, 6]); Object.assign(C, { sides: k, round: rnd(0, .4), spikes: k, spikeLen: rnd(.2, .45), spikeSharp: rnd(.2, .7) }); }
  if (fam === 'molle') Object.assign(C, { melt: rnd(-.4, 1), egg: rnd(-.6, .8) });
  if (chance(.35)) { C.sx = rnd(.8, 1.25); C.sy = rnd(.8, 1.25); }
  if (chance(.2)) C.tilt = rnd(-20, 20, 0);
  if (chance(.12)) C.tremble = rnd(.2, .8);
  // rendu
  S.render = {
    light: rnd(-80, 20, 0), spec: rnd(.5, 1.3), specSize: rnd(.6, 1.6), specSoft: rnd(.1, 1), rim: rnd(.4, 1.8), rimW: rnd(.5, 2),
    depth: rnd(.5, 1.6), glow: chance(dark ? .4 : .1) ? rnd(.2, .9) : 0, opacity: S.material === 'verre' ? rnd(.6, 1) : 1,
    outline: chance(.15) ? rnd(2, 10, 0) : 0, outlineColor: chance(.5) ? '#ffffff' : hsl(hue, 70, 15),
  };
  // yeux, visage et bouche
  S.eyes = {
    style: pick(['pilule', 'pilule', 'point', 'anneau']), color: dark || chance(.3) ? '#ffffff' : hsl(hue, 70, 12),
    size: rnd(.55, 1.3), w: chance(.25) ? rnd(.7, 1.6) : 1, h: chance(.25) ? rnd(.6, 1.6) : 1,
    spacing: rnd(.55, 1.2), height: rnd(-.5, .3), highlight: chance(.6), glow: dark && chance(.5),
  };
  S.faceSize = S.shape === 'avatar' ? rnd(.8, 1.1) : +(S.size * rnd(.8, 1.15)).toFixed(2);
  S.mouth = chance(.45); S.mouthSize = rnd(.6, 1.3); S.mouthPos = rnd(.6, 1.3);
  S.cheeks = chance(.2);
  // regard et animation
  S.look = pick(S.stickers.length ? ['souris', 'balade', 'balade', 'elements', 'fixe'] : ['souris', 'balade', 'balade', 'fixe']);
  S.gaze = { speed: rnd(.6, 2.2, 1), count: Math.round(rnd(3, 7, 0)), amp: rnd(.5, 1.2) };
  S.anim = { float: rnd(0, .9), breathe: rnd(0, .9), wobble: rnd(.4, 1.8), blink: chance(.85) };
  S.loop = pick([2, 2.5, 3, 3, 3.5, 4]);
  // fond et cadre (une image importée reste possible si tu en as une)
  const types = ['uni', 'degrade', 'radial', 'radial', ...(S.bg.src ? ['image'] : [])];
  S.bg = { ...S.bg, type: pick(types), c1: dark ? hsl(hue + rnd(-30, 30, 0), 30, rnd(4, 14, 0)) : hsl(hue + 180 * Math.random(), rnd(40, 80, 0), rnd(86, 96, 0)), c2: hsl(hue + rnd(-40, 60, 0), 70, dark ? rnd(15, 32, 0) : rnd(62, 80, 0)) };
  S.frame = pick(['carre', 'icone', 'cercle']);
  S.shadow = chance(.7);
  S.grain = chance(.35) ? rnd(.15, .5) : 0;
  fitToControls();
  sync(); save();
});
// ramène chaque valeur dans ce que son slider accepte : entre min et max, sur un multiple du pas
function fitToControls() {
  document.querySelectorAll('input[type=range][data-k]').forEach(r => {
    const v = get(r.dataset.k); if (typeof v !== 'number' || isNaN(v)) return;
    const min = +r.min, max = +r.max, step = +r.step || 1, d = (String(r.step).split('.')[1] || '').length;
    const ks = r.dataset.k.split('.'), last = ks.pop();   // sans save() : un seul enregistrement à la fin du tirage
    ks.reduce((o, k) => o[k], S)[last] = +Math.min(max, Math.max(min, min + Math.round((v - min) / step) * step)).toFixed(d);
  });
}

/* ---------- exports ---------- */
// sur téléphone ou tablette : la feuille de partage du système (Enregistrer l'image, Messages…), sinon un téléchargement
async function saveFile(blob, name) {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); return; }
      catch (e) { if (e.name === 'AbortError') return; /* partage refusé : on télécharge */ }
    }
  }
  download(blob, name);
}
const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const offscreen = W => { const c = document.createElement('canvas'); c.width = c.height = W; return c; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- fenêtre d'export : format, taille, images/s, durée, fond ---------- */
const expDlg = $('#exportDlg'), expCv = $('#expCanvas'), expCtx = expCv.getContext('2d');
const EXP = {
  png:   { sizes: [512, 1024, 2048], size: 1024 },
  gif:   { sizes: [256, 400, 512, 640], size: 400, fps: [15, 24, 30], fpsD: 24, loops: [1, 2, 3], loopsD: 1 },
  video: { sizes: [720, 1080], size: 1080, fps: [24, 30, 60], fpsD: 24, loops: [1, 2, 4], loopsD: 2 },
};
const exp = Object.assign({ format: 'gif', size: 400, fps: 24, loops: 1, bg: 'on', busy: false, abort: false },
  (() => { try { return JSON.parse(localStorage.getItem('buldy-export')) || {}; } catch { return {}; } })(), { busy: false, abort: false });
const segFill = (id, list, val, fmt) => {
  $(id).innerHTML = list.map(v => `<button type="button" data-v="${v}" class="${v == val ? 'on' : ''}" aria-pressed="${v == val}">${fmt(v)}</button>`).join('');
};
const mo = b => b > 1e6 ? `${(b / 1e6).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(b / 1e3))} Ko`;
function expRender() {
  const F = EXP[exp.format];
  if (!F.sizes.includes(+exp.size)) exp.size = F.size;
  if (F.fps && !F.fps.includes(+exp.fps)) exp.fps = F.fpsD;
  if (F.loops && !F.loops.includes(+exp.loops)) exp.loops = F.loopsD;
  if (exp.format !== 'png') exp.bg = 'on';   // seul le PNG garde la transparence
  ['#expFormat', '#expBg'].forEach(id => $(id).querySelectorAll('button').forEach(b => {
    const on = b.dataset.v === (id === '#expFormat' ? exp.format : exp.bg); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  }));
  $('#expBg [data-v=off]').disabled = exp.format !== 'png';
  segFill('#expSize', F.sizes, exp.size, v => v);
  if (F.fps) { segFill('#expFps', F.fps, exp.fps, v => v); segFill('#expLoops', F.loops, exp.loops, v => `${v} × ${+(loopDur() * v).toFixed(1)} s`.replace('.', ',')); }
  expDlg.querySelectorAll('[data-for]').forEach(el => el.hidden = !el.dataset.for.split(' ').includes(exp.format));
  $('#expFrame').classList.toggle('clear', exp.bg === 'off');
  // estimation grossière du poids du fichier
  const W = +exp.size, dur = loopDur() * (exp.loops || 1), n = Math.round(dur * (exp.fps || 0));
  const size = exp.format === 'png' ? W * W * .6 : exp.format === 'gif' ? n * W * W * .3 : dur * 10e6 / 8;
  $('#expMeta').textContent = exp.format === 'png' ? `${W} × ${W} px · ≈ ${mo(size)}`
    : `${W} × ${W} px · ${(+dur.toFixed(1)).toLocaleString('fr')} s · ${n} images · ≈ ${mo(size)}`;
  $('#expHint').textContent = exp.format === 'png' ? "Une image, à l'instant où tu cliques. « Transparent » enlève le fond, le personnage reste dans son cadre."
    : exp.format === 'gif' ? 'Le GIF boucle sans fin. Plus il est grand et fluide, plus il est lourd. Pas de transparence en GIF.'
    : "Vidéo .mp4 (ou .webm selon le navigateur), enregistrée en temps réel : garde l'onglet ouvert pendant l'export.";
  $('#expName').placeholder = 'buldy';
  localStorage.setItem('buldy-export', JSON.stringify({ format: exp.format, size: exp.size, fps: exp.fps, loops: exp.loops, bg: exp.bg }));
  requestAnimationFrame(() => window.placePills?.());
}
[['#expFormat', 'format'], ['#expSize', 'size'], ['#expFps', 'fps'], ['#expLoops', 'loops'], ['#expBg', 'bg']].forEach(([id, k]) =>
  $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled && !exp.busy) { exp[k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; expRender(); } }));
function openExport() {
  if (expDlg.open) return;
  const name = lib.find(x => x.id === currentId)?.name;
  $('#expName').value = name ? slug(name) : (localStorage.getItem('buldy-export-nom') || 'buldy');
  expDlg.showModal(); expRender(); $('#expGo').focus(); requestDraw();
}
$('#exportOpen').addEventListener('click', openExport);
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') { e.preventDefault(); openExport(); } });
expDlg.addEventListener('pointerdown', e => { if (e.target === expDlg && !exp.busy) expDlg.close(); });
// Échap ou Annuler pendant un export : on arrête l'export au lieu de fermer
expDlg.addEventListener('cancel', e => { if (exp.busy) { e.preventDefault(); exp.abort = true; } });
expDlg.querySelectorAll('button[value=cancel]').forEach(b => b.addEventListener('click', e => { if (exp.busy) { e.preventDefault(); exp.abort = true; } }));

function progress(p) {
  const bar = $('#expProgress'); bar.hidden = p == null; if (p != null) bar.style.setProperty('--p', p);
}
async function runExport() {
  const name = slug($('#expName').value.trim() || 'buldy'), W = +exp.size, o = { noBg: exp.bg === 'off' };
  localStorage.setItem('buldy-export-nom', name);
  const go = $('#expGo');
  let file = '';
  exp.busy = true; exp.abort = false; go.disabled = true; go.setAttribute('aria-busy', 'true'); go.textContent = 'Export…'; progress(0);
  try {
    if (exp.format === 'png') {
      const oc = offscreen(W); draw(oc.getContext('2d'), W, player.t, true, o);
      await new Promise(r => oc.toBlob(b => { saveFile(b, file = name + '.png'); r(); }));
    } else if (exp.format === 'gif') {
      const fps = exp.fps, n = Math.round(loopDur() * exp.loops * fps);
      const oc = offscreen(W), c = oc.getContext('2d', { willReadFrequently: true }), frames = [];
      for (let i = 0; i < n; i++) {
        if (exp.abort) throw 'stop';
        draw(c, W, i / fps, false, o); frames.push(c.getImageData(0, 0, W, W).data);
        if (i % 4 === 0) { progress(i / n * .85); await sleep(0); }
      }
      progress(.9); go.textContent = 'Compression…'; await sleep(30);
      await saveFile(window.encodeGIF(frames, W, W, Math.round(100 / fps)), file = name + '.gif');
    } else {
      const mime = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
      if (!mime) { toast("L'enregistrement vidéo n'est pas pris en charge par ce navigateur.", 'error'); return; }
      const oc = offscreen(W), c = oc.getContext('2d');
      const rec = new MediaRecorder(oc.captureStream(exp.fps), { mimeType: mime, videoBitsPerSecond: 10e6 }), chunks = [];
      rec.ondataavailable = ev => chunks.push(ev.data);
      const done = new Promise(r => rec.onstop = r);
      draw(c, W, 0, false, o); rec.start();
      const t0 = performance.now(), dur = loopDur() * exp.loops;
      await new Promise(r => { const step = now => { const s = (now - t0) / 1000; draw(c, W, Math.min(s, dur), false, o); progress(Math.min(1, s / dur)); s < dur && !exp.abort ? requestAnimationFrame(step) : r(); }; requestAnimationFrame(step); });
      rec.stop(); await done;
      if (exp.abort) throw 'stop';
      await saveFile(new Blob(chunks, { type: mime }), file = name + (mime.includes('mp4') ? '.mp4' : '.webm'));
    }
    progress(1); toast(`Exporté : ${file}`); expDlg.close();
  } catch (err) {
    if (err === 'stop') toast('Export annulé'); else { console.error(err); toast("L'export a échoué.", 'error'); }
  } finally {
    exp.busy = false; go.disabled = false; go.removeAttribute('aria-busy'); go.textContent = 'Exporter'; progress(null);
  }
}
$('#expGo').addEventListener('click', runExport);
$('#expName').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runExport(); } });


/* ---------- états & micro ---------- */
$('#micBtn').addEventListener('click', e => toggleMic(e.currentTarget));
$('#etats').innerHTML = Object.entries(ETATS).map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="false">${l}</button>`).join('');

/* ---------- mise en page : panneaux repliables & taille de l'aperçu ---------- */
const app = $('#app');
const ui = (() => { try { return JSON.parse(localStorage.getItem('buldy-ui')) || {}; } catch { return {}; } })();
// Ordinateur : panneaux repliables, état gardé. Tablette et mobile (< 1100 px) : panneaux en tiroirs ou en feuilles,
// fermés au départ, un seul ouvert à la fois, fermés par le voile, Échap ou l'onglet.
const compactMQ = matchMedia('(max-width: 1099px)');
const isCompact = () => compactMQ.matches;
const scrim = $('#scrim');
function setPanels(left, right) {   // true = ouvert
  app.classList.toggle('hide-left', !left); app.classList.toggle('hide-right', !right);
  const open = isCompact() && (left || right);
  scrim.hidden = !open;
  document.querySelectorAll('.mtabs [data-open]').forEach(b => b.setAttribute('aria-expanded', b.dataset.open === 'left' ? left : right));
  $('#leftPanel').inert = isCompact() && !left; $('#rightPanel').inert = isCompact() && !right;
}
function applyLayout() {
  if (isCompact()) setPanels(false, false);
  else setPanels(!ui.left, !ui.right);
}
applyLayout();
compactMQ.addEventListener('change', applyLayout);
const isOpen = k => !app.classList.contains('hide-' + k);
function togglePanel(k) {
  if (isCompact()) { const o = !isOpen(k); setPanels(k === 'left' && o, k === 'right' && o); return; }
  ui[k] = !ui[k]; setPanels(!ui.left, !ui.right);
  localStorage.setItem('buldy-ui', JSON.stringify(ui));
}
document.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => togglePanel(b.dataset.toggle)));
document.querySelectorAll('.mtabs [data-open]').forEach(b => b.addEventListener('click', () => togglePanel(b.dataset.open)));
scrim.addEventListener('click', () => setPanels(false, false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && isCompact() && !scrim.hidden && !document.querySelector('dialog[open]')) setPanels(false, false); });
function fitCanvas() {
  // le cadre (padding de .canvas-wrap) est compris dans la taille : l'aperçu ne déborde jamais de sa zone.
  // On garde 16 px sous le cadre pour que son ombre ne touche pas les barres.
  const sb = $('#stagebox'), s = Math.floor(Math.min(sb.clientWidth, sb.clientHeight - 16));
  const w = $('#canvasWrap'); w.style.width = w.style.height = Math.max(160, s) + 'px';
  // on dessine à la taille vraiment affichée (écran Retina compris), jamais plus de 1000 px
  const px = Math.min(1000, Math.round(Math.max(160, s) * devicePixelRatio));
  if (cv.width !== px) { cv.width = cv.height = px; invalidate(); }
}
new ResizeObserver(fitCanvas).observe($('#stagebox'));

/* ---------- agents & groupes ---------- */
const LIB_KEY = 'buldy-tetes';
let lib = (() => { try { return JSON.parse(localStorage.getItem(LIB_KEY)) || null; } catch { return null; } })();
let currentId = localStorage.getItem('buldy-courante');
let groups = (() => { try { return JSON.parse(localStorage.getItem('buldy-groupes')) || ['Général']; } catch { return ['Général']; } })();
let lastGroup = localStorage.getItem('buldy-groupe-actif') || groups[0];          // groupe proposé à l'enregistrement
const folded = new Set((() => { try { return JSON.parse(localStorage.getItem('buldy-groupes-replies')) || []; } catch { return []; } })());
let query = '';
const uid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function thumb(state) {
  const keep = S; S = state;
  const oc = offscreen(220); draw(oc.getContext('2d'), 220, loopDur(state) * .25, false);
  S = keep;
  return oc.toDataURL('image/png');
}
function saveLib() {
  try {
    localStorage.setItem(LIB_KEY, JSON.stringify(lib)); localStorage.setItem('buldy-courante', currentId || '');
    localStorage.setItem('buldy-groupes', JSON.stringify(groups)); localStorage.setItem('buldy-groupe-actif', lastGroup);
    localStorage.setItem('buldy-groupes-replies', JSON.stringify([...folded]));
  } catch { toast('Plus de place dans le navigateur. Exporte tes agents en .json, puis supprimes-en quelques-uns (les images importées prennent beaucoup de place).', 'error'); }
}
function fixGroups() {
  lib.forEach(t => { if (!t.group) t.group = groups[0] || 'Général'; if (!groups.includes(t.group)) groups.push(t.group); });
  if (!groups.length) groups = ['Général'];
  if (!groups.includes(lastGroup)) lastGroup = groups[0];
}
const current = () => lib.find(x => x.id === currentId);
// l'agent ouvert a-t-il changé depuis son dernier enregistrement ?
const isDirty = () => { const t = current(); return !!t && JSON.stringify(migrate(clone(t.state))) !== JSON.stringify(S); };
function renderStatus() {
  const t = current(), dirty = isDirty();
  $('#libStatus').innerHTML =
    `<div class="lib-status-row"><span class="lbl">Ouvert</span><span class="state${dirty ? ' dirty' : ''}">${t ? (dirty ? '● modifié' : 'à jour') : 'pas enregistré'}</span></div>` +
    `<b>${t ? t.name.replace(/[&<>]/g, '') : 'Nouveau personnage'}</b>`;
  // un agent ouvert et modifié : « Mettre à jour » devient l'action principale, l'autre enregistre une copie
  const save = $('#libSave'), upd = $('#libUpdate');
  upd.hidden = !dirty; upd.classList.toggle('primary', dirty);
  save.textContent = t ? 'Enregistrer sous…' : 'Enregistrer'; save.classList.toggle('primary', !dirty);
  const it = document.querySelector('.lib-item.on .name');
  if (it) { it.querySelector('.dot')?.remove(); if (dirty) it.insertAdjacentHTML('afterbegin', '<i class="dot" title="Modifié, pas encore mis à jour"></i>'); }
}
const groupMenuItems = (move, now) => [{ heading: 'Déplacer vers' }, ...groups.map(g => ({ label: g, checked: g === now, onClick: () => move(g) }))];

function renderLib() {
  fixGroups();
  const box = $('#lib'); box.innerHTML = '';
  const q = norm(query.trim());
  let shown = 0;
  groups.forEach(g => {
    const all = lib.filter(t => t.group === g), items = q ? all.filter(t => norm(t.name).includes(q)) : all;
    if (q && !items.length) return;
    shown += items.length;
    const open = q ? true : !folded.has(g);
    const sec = document.createElement('section');
    sec.className = 'group' + (open ? '' : ' folded');
    sec.innerHTML = groupHead({ name: g, count: all.length, open }) + '<div class="lib-grid"></div>';
    sec.querySelector('.gopen').onclick = () => { folded.has(g) ? folded.delete(g) : folded.add(g); saveLib(); renderLib(); };
    sec.querySelector('.group-head .more').onclick = e => openMenu(e.currentTarget, [
      { label: 'Renommer', onClick: () => renameGroup(g) },
      { label: 'Exporter le groupe (.json)', onClick: () => download(jsonBlob({ groupes: [g], tetes: all.map(({ name, group, state }) => ({ name, group, state })) }), slug(g) + '.json') },
      'sep',
      { label: 'Supprimer le groupe', danger: true, disabled: groups.length === 1, onClick: () => deleteGroup(g) },
    ]);
    // glisser un agent sur un groupe (même replié) pour le ranger
    sec.ondragover = e => { e.preventDefault(); sec.classList.add('over'); };
    sec.ondragleave = e => { if (!sec.contains(e.relatedTarget)) sec.classList.remove('over'); };
    sec.ondrop = e => { e.preventDefault(); sec.classList.remove('over'); const t = lib.find(x => x.id === e.dataTransfer.getData('text/plain')); if (t && t.group !== g) moveTo(t, g); };
    const grid = sec.querySelector('.lib-grid');
    if (!items.length) grid.innerHTML = '<div class="lib-empty">Vide · glisse un agent ici</div>';
    items.forEach(t => {
      const on = t.id === currentId;
      const d = toEl(libItem({ name: t.name, thumb: t.thumb, on, dirty: on && isDirty() }));
      const openBtn = d.querySelector('.lib-open');
      d.ondragstart = e => { e.dataTransfer.setData('text/plain', t.id); d.classList.add('dragging'); };
      d.ondragend = () => d.classList.remove('dragging');
      openBtn.onclick = () => openHead(t);
      openBtn.ondblclick = () => renameHead(t);
      openBtn.onkeydown = e => { if (e.key === 'F2') renameHead(t); if (e.key === 'Delete' || e.key === 'Backspace') deleteHead(t); };
      d.querySelector('.more').onclick = e => openMenu(e.currentTarget, [
        { label: 'Ouvrir', onClick: () => openHead(t) },
        { label: 'Renommer', onClick: () => renameHead(t) },
        { label: 'Dupliquer', onClick: () => { const c = addHead(t.name + ' (copie)', t.state, t.group); lib.splice(lib.indexOf(c), 1); lib.splice(lib.indexOf(t) + 1, 0, c); saveLib(); renderLib(); toast(`« ${c.name} » créé`); } },
        { label: 'Exporter (.json)', onClick: () => download(jsonBlob({ name: t.name, state: t.state }), slug(t.name) + '.json') },
        'sep', ...groupMenuItems(g2 => moveTo(t, g2), t.group), 'sep',
        { label: 'Supprimer', danger: true, onClick: () => deleteHead(t) },
      ]);
      grid.appendChild(d);
    });
    box.appendChild(sec);
  });
  if (q && !shown) box.innerHTML = `<p class="lib-empty">Aucun agent ne s'appelle « ${query.replace(/[&<>]/g, '')} ».</p>`;
  renderStatus();
}
function moveTo(t, g) { t.group = g; folded.delete(g); saveLib(); renderLib(); toast(`« ${t.name} » rangé dans ${g}`); }
async function renameHead(t) {
  const r = await askText({ title: "Renommer l'agent", label: 'Nom', value: t.name, ok: 'Renommer' });
  if (r) { t.name = r.text; saveLib(); renderLib(); }
}
async function deleteHead(t) {
  if (!await askConfirm({ title: `Supprimer « ${t.name} » ?`, text: "L'agent disparaît de ta bibliothèque. Exporte-le en .json avant si tu veux le garder." })) return;
  lib = lib.filter(x => x !== t); if (currentId === t.id) currentId = null; saveLib(); renderLib(); toast(`« ${t.name} » supprimé`);
}
async function renameGroup(g) {
  const r = await askText({ title: 'Renommer le groupe', label: 'Nom', value: g, ok: 'Renommer' });
  if (!r || r.text === g) return;
  if (groups.includes(r.text)) return toast('Un groupe porte déjà ce nom.', 'error');
  groups[groups.indexOf(g)] = r.text; lib.forEach(t => { if (t.group === g) t.group = r.text; });
  if (folded.delete(g)) folded.add(r.text); if (lastGroup === g) lastGroup = r.text;
  saveLib(); renderLib();
}
async function deleteGroup(g) {
  const items = lib.filter(t => t.group === g), dest = groups.find(x => x !== g);
  if (items.length && !await askConfirm({ title: `Supprimer le groupe « ${g} » ?`, text: `Ses ${items.length} agent${items.length > 1 ? 's' : ''} iront dans « ${dest} ».` })) return;
  items.forEach(t => t.group = dest); groups = groups.filter(x => x !== g); folded.delete(g); saveLib(); renderLib();
}
async function newGroup() {
  const r = await askText({ title: 'Nouveau groupe', label: 'Nom', value: 'Groupe ' + (groups.length + 1), ok: 'Créer' });
  if (!r) return;
  if (!groups.includes(r.text)) groups.push(r.text);
  lastGroup = r.text; saveLib(); renderLib();
}
$('#groupAdd').addEventListener('click', newGroup);
function useState(state) {
  S = merge(clone(BASE), migrate(clone(state)));
  for (const k in imgs) delete imgs[k];
  if (S.bg.src) loadImg('bg', S.bg.src);
  S.stickers.forEach(st => st.src && loadImg(st.id, st.src));
  selected = null; sync(); save();
}
function openHead(t) { currentId = t.id; lastGroup = t.group; useState(t.state); saveLib(); renderLib(); }
function addHead(name, state, group) {
  const t = { id: uid(), name, group: group || lastGroup, date: Date.now(), state: migrate(clone(state)), thumb: thumb(merge(clone(BASE), migrate(clone(state)))) };
  lib.unshift(t); return t;
}

// première visite : ta tête « Orange » est déjà dans la bibliothèque
if (!lib) { lib = []; addHead('Orange', merge(clone(BASE), PRESETS.Orange)); saveLib(); }

$('#libSave').addEventListener('click', async () => {
  fixGroups();
  const r = await askText({ title: 'Enregistrer comme nouvel agent', label: 'Nom', value: 'Agent ' + (lib.length + 1), ok: 'Enregistrer',
    choice: { label: 'Groupe', options: groups, value: current()?.group || lastGroup } });
  if (!r) return;
  lastGroup = r.choice || lastGroup; folded.delete(lastGroup);
  const t = addHead(r.text, S, lastGroup); currentId = t.id; saveLib(); renderLib(); toast(`« ${t.name} » enregistré dans ${t.group}`);
});
$('#libUpdate').addEventListener('click', () => {
  const t = current(); if (!t) return;
  t.state = clone(S); t.date = Date.now(); t.thumb = thumb(S); saveLib(); renderLib(); toast(`« ${t.name} » mis à jour`);
});
$('#libSearch').addEventListener('input', e => { query = e.target.value; renderLib(); });

const jsonBlob = o => new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' });
const slug = n => (n || 'tete').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '-').toLowerCase();
$('#libMenu').addEventListener('click', e => openMenu(e.currentTarget, [
  { label: 'Nouveau groupe', onClick: newGroup },
  { label: 'Importer des agents (.json)…', onClick: () => $('#jsonImport').click() },
  'sep',
  { label: "Exporter l'agent ouvert (.json)", onClick: () => { const name = current()?.name || 'agent'; download(jsonBlob({ name, state: S }), slug(name) + '.json'); } },
  { label: 'Exporter tous les agents (.json)', onClick: () => download(jsonBlob({ groupes: groups, tetes: lib.map(({ name, group, state }) => ({ name, group, state })) }), 'mes-agents.json') },
  'sep',
  { label: 'Tout déplier', onClick: () => { folded.clear(); saveLib(); renderLib(); } },
  { label: 'Tout replier', onClick: () => { groups.forEach(g => folded.add(g)); saveLib(); renderLib(); } },
]));
$('#jsonImport').addEventListener('change', async e => {
  let last = null, n = 0;
  for (const f of e.target.files) {
    try {
      const data = JSON.parse(await f.text());
      const items = data.tetes || [data.state ? data : { name: f.name.replace(/\.json$/, ''), state: data }];
      for (const g of data.groupes || []) if (!groups.includes(g)) groups.push(g);
      for (const it of items) if (it.state && typeof it.state === 'object') { last = addHead(it.name || 'Importé', it.state, it.group); n++; }
    } catch { toast(`« ${f.name} » n'est pas un fichier d'agent valide.`, 'error'); }
  }
  e.target.value = '';
  if (last) { openHead(last); toast(`${n} agent${n > 1 ? 's' : ''} importé${n > 1 ? 's' : ''}`); }
});
renderLib();

sync();

/* ---------- raccourcis clavier ----------
   ⌘ sur Mac, Ctrl ailleurs. Les raccourcis à une touche sont ignorés pendant qu'on tape dans un champ,
   et ⌘Z dans un champ texte garde l'annulation du navigateur. */
const typing = el => el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|email|url|password|)$/.test(el.type)));
const keysDlg = $('#keysDlg');
$('#undoBtn').addEventListener('click', undo);
$('#redoBtn').addEventListener('click', redo);
$('#keysBtn').addEventListener('click', () => keysDlg.showModal());
$('#centerBtn').addEventListener('click', () => centerChar());
function centerChar() { S.x = 500; S.y = 520; sync(); save(); toast('Personnage recentré'); }
cv.addEventListener('dblclick', e => { if (hitChar(toLocal(e))) centerChar(); });
document.addEventListener('keydown', e => {
  const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase(), inDialog = document.querySelector('dialog[open]');
  if (mod && !e.altKey) {
    if (k === 'z' || k === 'y') {
      if (typing(e.target) || inDialog) return;
      e.preventDefault(); (k === 'y' || e.shiftKey) ? redo() : undo(); return;
    }
    if (k === 's') { e.preventDefault(); if (inDialog) return; ($('#libUpdate').hidden ? $('#libSave') : $('#libUpdate')).click(); return; }
    return;
  }
  if (e.altKey || inDialog || typing(e.target) || e.target.closest?.('select')) return;
  if (e.key === '?') { e.preventDefault(); keysDlg.showModal(); return; }
  if (k === 'r') { e.preventDefault(); $('#random').click(); return; }
  if (k === 'c') { e.preventDefault(); centerChar(); return; }
  if (/^[1-4]$/.test(e.key)) { S.etat = Object.keys(ETATS)[+e.key - 1]; sync(); save(); return; }
  if (e.key === '[') { togglePanel('left'); return; }
  if (e.key === ']') { togglePanel('right'); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && selected && !e.target.closest('.lib-item, .group')) {
    const st = S.stickers.find(x => x.id === selected); if (!st) return;
    e.preventDefault(); S.stickers = S.stickers.filter(x => x !== st); delete imgs[st.id]; selected = null; sync(); save(); toast('Élément supprimé. ⌘Z pour annuler');
  }
});
histCommit();
