/* Food Match (formerly Table Match) – a gentle three-of-a-kind stacking game for the Common Ground concept.
   Runs in the browser with no account and no server. Every board is dealt from a hidden solution,
   so it can always be cleared. Settings and cleared tables are kept in this browser only.
   On the public site (and only there) anonymous event counts go to GoatCounter. */
(function () {
'use strict';
const D = window.TM_DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const PLURAL = { apple: 'apples', pear: 'heads of broccoli', carrot: 'carrots', bread: 'potatoes', teapot: 'cucumbers', boot: 'cabbages', fish: 'pieces of meat', flower: 'blueberries', egg: 'eggs', jam: 'wedges of cheese' };
const SHORT = { apple: 'Apple', pear: 'Broccoli', carrot: 'Carrot', bread: 'Potato', teapot: 'Cucumber', boot: 'Cabbage', fish: 'Meat', flower: 'Blueberry', egg: 'Egg', jam: 'Cheese' };
const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = n => Math.floor(Math.random() * n);
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- kept in this browser: settings and which tables are cleared ---------- */
const STORE_KEY = 'cg-table-match';
const store = (() => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; } })();
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* private mode: keep going */ } }
/* Players: each has their own cleared tables, best scores and one auto-saved game. Older saves become Player 1. */
store.players = Array.isArray(store.players) ? store.players.filter(p => p && p.id && p.name) : [];
if (!store.players.length) store.players.push({ id: 'p1', name: 'Player 1', cleared: store.cleared || {}, best: {}, save: null });
delete store.cleared;
store.players.forEach(p => { p.cleared = p.cleared || {}; p.best = p.best || {}; if (p.save === undefined) p.save = null; });
if (!store.players.some(p => p.id === store.current)) store.current = store.players[0].id;
const player = () => store.players.find(p => p.id === store.current) || store.players[0];
save();
const settings = { tray: store.tray === 9 ? 9 : 7, names: !!store.names, size: ['m', 'l', 'xl'].includes(store.size) ? store.size : 'm', sound: store.sound !== false };

/* ---------- sound: small synthesised effects, no audio files ---------- */
let AC = null;
function audio() {
  if (!settings.sound) return null;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; }
}
function tone(freq, start, dur, type, vol, slideTo) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + start, o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
}
const SFX = {
  tap: () => { tone(540, 0, 0.09, 'triangle', 0.16, 380); tone(1080, 0, 0.04, 'sine', 0.05); },
  match: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.18 + i * 0.07, 0.3, 'triangle', 0.13)),
  win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.13)); tone(1568, 0.62, 0.7, 'sine', 0.08); },
  nope: () => tone(190, 0, 0.15, 'sine', 0.2, 120),
  undo: () => tone(720, 0, 0.16, 'sine', 0.12, 420),
  hint: () => { tone(1319, 0, 0.3, 'sine', 0.1); tone(1760, 0.08, 0.35, 'sine', 0.07); },
  room: () => tone(300, 0, 0.22, 'triangle', 0.12, 640),
  full: () => { tone(392, 0, 0.25, 'triangle', 0.12); tone(330, 0.18, 0.35, 'triangle', 0.12); }
};
function sfx(name) { if (settings.sound && SFX[name]) { try { SFX[name](); } catch (e) { /* no sound is fine */ } } }

/* ---------- visual effects (skipped when reduced motion is on) ---------- */
const KIND_COLOUR = { apple: '#C9361E', pear: '#5FA82E', carrot: '#F07A1E', bread: '#D2A93A', teapot: '#3F8A22', boot: '#7B2E8E', fish: '#D9574A', flower: '#4A3AA8', egg: '#F5C23A', jam: '#F2C230' };
const CHEERS = ['Lovely!', 'Nice one!', 'Well spotted!', 'Spot on!', 'Brilliant!'];
let cheerN = 0;
function burst(x, y, colour) {
  if (reduceMotion()) return;
  const fx = $('#fx');
  for (let i = 0; i < 10; i++) {
    const p = document.createElement('span'), a = (i / 10) * Math.PI * 2 + Math.random() * 0.4, d = 50 + Math.random() * 45;
    p.className = 'petal';
    p.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--r:${rand(240) - 120}deg;--s:${16 + rand(12)}px;--c:${i % 3 ? colour : '#E8B54A'}`;
    fx.appendChild(p); setTimeout(() => p.remove(), 800);
  }
}
function cheer(x, y) {
  if (reduceMotion()) return;
  const c = document.createElement('span');
  c.className = 'cheer'; c.textContent = CHEERS[cheerN++ % CHEERS.length];
  c.style.left = x + 'px'; c.style.top = y + 'px';
  $('#fx').appendChild(c); setTimeout(() => c.remove(), 1200);
}
function confetti() {
  if (reduceMotion()) return;
  const fx = $('#fx'), cols = ['#B5664E', '#E8B54A', '#90A575', '#F4ECC8', '#6F8A8C', '#FFFBEB'];
  for (let i = 0; i < 46; i++) {
    const p = document.createElement('span');
    p.className = 'confetti';
    p.style.cssText = `left:${rand(100)}vw;--s:${14 + rand(16)}px;--c:${cols[i % cols.length]};--t:${1.8 + Math.random() * 1.4}s;--d:${rand(700)}ms;--dx:${rand(160) - 80}px;--r:${rand(720) - 360}deg`;
    fx.appendChild(p); setTimeout(() => p.remove(), 4200);
  }
}
function showBanner(b, i) {
  const el = $('#levelBanner');
  $('#bannerText').textContent = `Table ${i + 1}: ${b.name}`;
  $('#bannerSub').textContent = `${b.layout.length} tiles`;
  el.hidden = true; void el.offsetWidth; el.hidden = false;
  clearTimeout(showBanner.t); showBanner.t = setTimeout(() => { el.hidden = true; }, 1950);
}
function renderSound() {
  $$('[data-sound]').forEach(b => {
    b.setAttribute('aria-pressed', settings.sound ? 'true' : 'false');
    b.querySelector('use').setAttribute('href', settings.sound ? '#u-sound' : '#u-mute');
    const label = b.querySelector('span');
    if (b.classList.contains('sound-btn')) label.textContent = settings.sound ? 'Sound on' : 'Sound off';
  });
  const o = $('#soundOpt'); if (o) o.checked = settings.sound;
}
function setSound(on) { settings.sound = on; store.sound = on; save(); renderSound(); track('sound/' + (on ? 'on' : 'off')); if (on) sfx('tap'); }

/* ---------- anonymous counting (public site only). Only event names are sent. ---------- */
const ANALYTICS = { goatcounter: 'future-community', hosts: ['echo-yz.github.io'] };
const OPT_KEY = 'cg-no-count';   // shared with the planner on the same site
function optedOut() { try { return localStorage.getItem(OPT_KEY) === '1'; } catch (e) { return false; } }
function setOptOut(on) { try { on ? localStorage.setItem(OPT_KEY, '1') : localStorage.removeItem(OPT_KEY); } catch (e) { /* ignore */ } }
function privacySignal() { return navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true; }
function analyticsReady() { return !!ANALYTICS.goatcounter && ANALYTICS.hosts.includes(location.hostname); }
function canTrack() { return analyticsReady() && !optedOut() && !privacySignal(); }
function track(name) {
  if (!canTrack()) return;
  const isPage = name === '/';
  const q = new URLSearchParams({ p: isPage ? '/food-match/' : '/food-match/' + name, t: isPage ? 'Food Match' : 'Food Match: ' + name, e: isPage ? 'false' : 'true', rnd: Math.random().toString(36).slice(2) });
  const url = `https://${ANALYTICS.goatcounter}.goatcounter.com/count?${q}`;
  try { if (navigator.sendBeacon && navigator.sendBeacon(url)) return; } catch (e) { /* fall through */ }
  try { const img = new Image(); img.referrerPolicy = 'no-referrer'; img.src = url; } catch (e) { /* ignore */ }
}
function renderPrivacy() {
  const s = $('#countState'), b = $('#countToggle');
  if (!analyticsReady()) { s.textContent = 'This copy of the game doesn’t count anything.'; b.hidden = true; }
  else if (privacySignal()) { s.textContent = 'Your browser asks not to be tracked, so nothing is counted.'; b.hidden = true; }
  else if (optedOut()) { s.textContent = 'You’ve turned counting off in this browser.'; b.hidden = false; b.textContent = 'Turn counting back on'; }
  else { s.textContent = 'Anonymous counting is on.'; b.hidden = false; b.textContent = 'Stop counting my visits'; }
}

let G = null;            // current game
let tableEls = {};       // tile id -> element on the table
let coached = false;     // the first-ever game shows where to start

/* ---------- geometry ---------- */
const overlaps = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
function isFree(t, tiles) {
  if (t.where === 'held') return true;
  if (t.where !== 'board') return false;
  return !tiles.some(u => u.where === 'board' && u.z > t.z && overlaps(u, t));
}

/* ---------- dealing: build a hidden removal order, then give kinds to it in threes ---------- */
// Deal from a hidden solution. Kinds are mixed within each window of the solution; on the deeper tables
// (window 12) a deal is only kept if following the solution never needs more than 6 tray spaces.
function deal(boardIndex) {
  const b = D.boards[boardIndex];
  for (let tries = 0; tries < 400; tries++) {
    const d = dealOnce(b, b.window);
    if (b.window <= 9 || solutionTray(d) <= 6) return d;
  }
  return dealOnce(b, 9);
}
function solutionTray(d) {
  const c = {}; let n = 0, max = 0;
  d.solution.forEach(id => { const k = d.tiles[id].kind; c[k] = (c[k] || 0) + 1; n++; if (c[k] === 3) { c[k] = 0; n -= 3; } max = Math.max(max, n); });
  return max;
}
function dealOnce(b, windowSize) {
  const tiles = b.layout.map((p, i) => ({ id: i, x: p[0], y: p[1], z: p[2], kind: null, where: 'board', clearing: false }));
  const order = [];
  tiles.forEach(t => { t.where = 'board'; });
  while (order.length < tiles.length) {
    const free = tiles.filter(t => t.where === 'board' && isFree(t, tiles));
    const pick = free[rand(free.length)];
    pick.where = 'gone'; order.push(pick.id);
  }
  const kinds = shuffle(b.kinds.slice());
  const triples = tiles.length / 3, perWindow = Math.max(1, windowSize / 3);
  for (let start = 0; start < triples; start += perWindow) {
    const n = Math.min(perWindow, triples - start);
    const bag = [];
    for (let k = start; k < start + n; k++) bag.push(kinds[k % kinds.length], kinds[k % kinds.length], kinds[k % kinds.length]);
    shuffle(bag);
    bag.forEach((kind, i) => { tiles[order[start * 3 + i]].kind = kind; });
  }
  tiles.forEach(t => { t.where = 'board'; });
  return { tiles, solution: order };
}

function newGame(boardIndex, sameDeal) {
  const b = D.boards[boardIndex];
  const dealt = sameDeal && G && G.board === boardIndex ? { tiles: G.start.map(t => ({ ...t })), solution: G.solution } : deal(boardIndex);
  G = {
    board: boardIndex, capacity: settings.tray, tiles: dealt.tiles, solution: dealt.solution,
    start: dealt.tiles.map(t => ({ ...t })), tray: [], held: [], roomLeft: 2, history: [], hintId: null, lost: false, won: false,
    used: { hint: 0, undo: 0, room: 0 }
  };
  player().save = null; save();   // a new table replaces this player's saved game
  $('#gameTitle').textContent = b.name;
  buildTable();
  closePanel();
  if (!sameDeal) showBanner(b, boardIndex);
  status(b.id === 'warm-up' ? 'Tap a tile that isn’t covered. It goes into the tray below.' : 'Tap a tile that isn’t covered.');
  render();
  // the very first game: ring one tile so it's clear where to start
  if (!coached && boardIndex === 0 && !Object.keys(player().cleared).length) {
    coached = true;
    const t = bestMove();
    if (t) { G.hintId = t.id; render(); status(`Start here: tap the ${D.kinds[t.kind].name.toLowerCase()} with the ring around it.`); }
  }
  layout();   // measure again now the tray and status line are filled in
}

/* ---------- state changes ---------- */
const snapshot = () => JSON.stringify({ w: G.tiles.map(t => [t.where, t.clearing]), tray: G.tray, held: G.held, room: G.roomLeft, lost: G.lost });
function restore(s) {
  const o = JSON.parse(s);
  G.tiles.forEach((t, i) => { t.where = o.w[i][0]; t.clearing = false; if (t.where === 'tray' && o.w[i][1]) t.where = 'gone'; });
  G.tray = o.tray.filter(id => G.tiles[id].where === 'tray'); G.held = o.held; G.roomLeft = o.room; G.lost = false; G.won = false;
}
/* ---------- auto-save: the current player's game is kept after every move ---------- */
function autosave() {
  if (!G || G.won) return;
  const p = player();
  p.save = { v: 1, board: D.boards[G.board].id, capacity: G.capacity, start: G.start, solution: G.solution, now: snapshot(),
    history: G.history.slice(-40), used: G.used, at: Date.now() };
  save();
}
function loadSave() {
  const s = player().save; G = null;
  if (!s) return false;
  const bi = D.boards.findIndex(b => b.id === s.board);
  if (bi < 0 || !Array.isArray(s.start) || s.start.length !== D.boards[bi].layout.length) { player().save = null; save(); return false; }
  G = { board: bi, capacity: s.capacity === 9 ? 9 : 7, tiles: s.start.map(t => ({ ...t })), solution: s.solution, start: s.start.map(t => ({ ...t })),
    tray: [], held: [], roomLeft: 2, history: Array.isArray(s.history) ? s.history : [], hintId: null, lost: false, won: false,
    used: Object.assign({ hint: 0, undo: 0, room: 0 }, s.used) };
  restore(s.now);
  G.lost = trayCount() >= G.capacity;
  $('#gameTitle').textContent = D.boards[bi].name;
  buildTable(); render();
  status(`Welcome back. ${D.boards[bi].name} is just as you left it.`);
  return true;
}
// Every move is saved straight away. If the game is open in another tab, pick up its changes rather than overwrite them.
window.addEventListener('storage', e => {
  if (e.key !== STORE_KEY || !e.newValue) return;
  let next; try { next = JSON.parse(e.newValue); } catch (err) { return; }
  if (!next || !Array.isArray(next.players) || !next.players.length) return;
  const playing = !$('[data-view="play"]').hidden;
  const mine = playing && G ? player().save : undefined;
  Object.keys(store).forEach(k => delete store[k]); Object.assign(store, next);
  if (playing && G) { const p = player(); if (p) p.save = mine; }
  else loadSave();
  renderCover(); renderBoards();
});

/* ---------- scores: quality of the clear, never time ---------- */
function scoreFor(g) {
  const n = g.tiles.length, u = g.used;
  const parts = [['Cleared ' + n + ' tiles', 10 * n, true], ['No hints', 5 * n, !u.hint], ['No undo', 5 * n, !u.undo], ['No Make room', 3 * n, !u.room]];
  const total = parts.reduce((a, p) => a + (p[2] ? p[1] : 0), 0);
  const stars = 1 + (!u.hint ? 1 : 0) + (!u.undo && !u.room ? 1 : 0);
  return { total, stars, parts };
}
let lastResult = null;
function record() {
  const b = D.boards[G.board], p = player(), sc = scoreFor(G), prev = p.best[b.id];
  const isBest = !prev || sc.total > prev.score;
  if (isBest) p.best[b.id] = { score: sc.total, stars: Math.max(sc.stars, prev ? prev.stars : 0), at: Date.now() };
  else if (sc.stars > prev.stars) prev.stars = sc.stars;
  p.cleared[b.id] = true; p.save = null; save();
  lastResult = { sc, isBest, prev: prev ? prev.score : null };
  track('stars/' + sc.stars);
}
const starRow = (n, label) => `<span class="stars" role="img" aria-label="${label || n + ' of 3 stars'}">${[1, 2, 3].map(i => `<svg class="${i <= n ? 'on' : ''}"><use href="#u-star"/></svg>`).join('')}</span>`;
const totals = p => ({ score: D.boards.reduce((a, b) => a + (p.best[b.id] ? p.best[b.id].score : 0), 0),
  stars: D.boards.reduce((a, b) => a + (p.best[b.id] ? p.best[b.id].stars : 0), 0), tables: D.boards.filter(b => p.cleared[b.id]).length });

const trayCount = () => G.tray.filter(id => !G.tiles[id].clearing).length;

function pick(id) {
  if (!G || G.lost || G.won) return;
  const t = G.tiles[id];
  if (t.where === 'board' && !isFree(t, G.tiles)) { nope(id); return; }
  if (t.where !== 'board' && t.where !== 'held') return;
  const fromRect = elFor(id) ? elFor(id).getBoundingClientRect() : null;
  G.history.push(snapshot());
  G.hintId = null;
  if (t.where === 'held') G.held = G.held.filter(x => x !== id);
  // keep tiles of a kind together in the tray, as in the classic game
  let at = G.tray.length;
  for (let i = G.tray.length - 1; i >= 0; i--) if (G.tiles[G.tray[i]].kind === t.kind && !G.tiles[G.tray[i]].clearing) { at = i + 1; break; }
  G.tray.splice(at, 0, id);
  t.where = 'tray';
  const same = G.tray.filter(x => G.tiles[x].kind === t.kind && !G.tiles[x].clearing);
  let msg;
  if (same.length >= 3) {
    same.slice(0, 3).forEach(x => { G.tiles[x].clearing = true; });
    msg = `Three ${PLURAL[t.kind]} matched and cleared.`;
    setTimeout(finishClear, reduceMotion() ? 0 : 600);
    sfx('tap'); sfx('match');
    const kind = t.kind;
    setTimeout(() => {      // celebrate where the three were
      const els = $$('#tray .slot.clearing'); if (!els.length) return;
      const r1 = els[0].getBoundingClientRect(), r2 = els[els.length - 1].getBoundingClientRect();
      const x = (r1.left + r2.right) / 2, y = (r1.top + r1.bottom) / 2;
      burst(x, y, KIND_COLOUR[kind]); cheer(x, y - r1.height * 0.9);
    }, reduceMotion() ? 0 : 230);
  } else {
    sfx('tap');
    const left = G.capacity - trayCount();
    msg = `${D.kinds[t.kind].name} added to the tray. ${left} ${left === 1 ? 'space' : 'spaces'} left.`;
    if (left <= 0) G.lost = true;
  }
  render(id, fromRect);
  autosave();
  status(msg, !G.lost && G.capacity - trayCount() <= 2 && same.length < 3);
  if (G.lost) setTimeout(showLost, reduceMotion() ? 0 : 300);
}
function finishClear() {
  if (!G) return;
  let changed = false;
  G.tiles.forEach(t => { if (t.clearing && t.where === 'tray') { t.where = 'gone'; t.clearing = false; changed = true; } });
  G.tray = G.tray.filter(id => G.tiles[id].where === 'tray');
  if (!changed) return;
  if (G.tiles.every(t => t.where === 'gone')) { G.won = true; record(); render(); sfx('win'); confetti(); setTimeout(showWon, reduceMotion() ? 0 : 650); return; }
  render(); autosave();
}
function nope(id) {
  const el = elFor(id); if (el) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); }
  sfx('nope');
  status('That tile is covered. Clear the tiles on top of it first.', true);
}
function undo() {
  if (!G || !G.history.length) { status('Nothing to undo yet.'); return; }
  restore(G.history.pop()); G.used.undo++;
  if (!G.undoCounted) { G.undoCounted = true; track('undo'); }
  closePanel(); render(); sfx('undo'); autosave();
  status('Undone. Take your time.');
}
function makeRoom() {
  if (!G || G.won) return;
  if (G.roomLeft <= 0) { status('Make room has been used on this board. Undo is still there.'); return; }
  if (G.held.length) { status('Use the tiles you moved out first.'); return; }
  const movable = G.tray.filter(id => !G.tiles[id].clearing);
  if (!movable.length) { status('The tray is empty, so there’s nothing to move.'); return; }
  G.history.push(snapshot());
  const moved = movable.slice(0, 3);
  moved.forEach(id => { G.tiles[id].where = 'held'; });
  G.tray = G.tray.filter(id => !moved.includes(id));
  G.held = moved; G.roomLeft--; G.lost = false; G.used.room++; track('make-room'); sfx('room');
  closePanel(); render(); autosave();
  status(`Moved ${moved.length} ${moved.length === 1 ? 'tile' : 'tiles'} out of the tray. Tap ${moved.length === 1 ? 'it' : 'them'} to use ${moved.length === 1 ? 'it' : 'them'} again.`);
}
function bestMove() {
  const cands = G.tiles.filter(t => isFree(t, G.tiles));
  if (!cands.length) return null;
  const inTray = k => G.tray.filter(id => G.tiles[id].kind === k && !G.tiles[id].clearing).length;
  const byKind = k => cands.filter(t => t.kind === k);
  for (const need of [2, 1]) { const c = cands.find(t => inTray(t.kind) === need); if (c) return c; }
  const triple = cands.find(t => byKind(t.kind).length >= 3); if (triple) return triple;
  const pair = cands.find(t => byKind(t.kind).length >= 2 && G.capacity - trayCount() >= 3); if (pair) return pair;
  // fall back to the hidden solution: the earliest tile in it that can be tapped now
  for (const id of G.solution) { const t = G.tiles[id]; if (isFree(t, G.tiles)) return t; }
  return cands[0];
}
/* A small search for a way to clear the whole table from here. Returns the first tile of a winning path,
   null when there is none, or undefined when the search ran out of steps (then we fall back to bestMove). */
function solveFirst(limit = 60000) {
  const tiles = G.tiles, cap = G.capacity;
  const where = tiles.map(t => t.where === 'board' ? 1 : (t.where === 'held' ? 2 : 0));
  const counts = {}; let inTray = 0;
  G.tray.filter(id => !tiles[id].clearing).forEach(id => { const k = tiles[id].kind; counts[k] = (counts[k] || 0) + 1; inTray++; });
  const coverers = tiles.map(t => tiles.filter(u => u.z > t.z && overlaps(u, t)).map(u => u.id));
  const covers = tiles.map(t => tiles.filter(u => u.z < t.z && overlaps(u, t)).map(u => u.id));
  const free = i => where[i] === 2 || (where[i] === 1 && coverers[i].every(j => where[j] !== 1));
  const seen = new Set(); let nodes = 0;
  const key = () => where.join('') + '|' + Object.keys(counts).filter(k => counts[k]).sort().map(k => k + counts[k]).join(',');
  function dfs() {
    if (++nodes > limit) throw new Error('limit');
    if (where.every(w => w === 0)) return [];
    const k = key(); if (seen.has(k)) return null; seen.add(k);
    const cands = [];
    for (let i = 0; i < where.length; i++) if (free(i)) cands.push(i);
    const score = i => (counts[tiles[i].kind] === 2 ? 1000 : 0) + (counts[tiles[i].kind] === 1 ? 300 : 0)
      + 20 * covers[i].filter(j => where[j] === 1).length + 10 * cands.filter(j => tiles[j].kind === tiles[i].kind).length;
    cands.sort((a, b) => score(b) - score(a));
    for (const i of cands) {
      const kd = tiles[i].kind, before = counts[kd] || 0, prevW = where[i];
      const matched = before + 1 === 3, after = matched ? inTray - 2 : inTray + 1;
      if (!matched && after >= cap) continue;
      where[i] = 0; counts[kd] = matched ? 0 : before + 1; inTray = after;
      const r = dfs();
      where[i] = prevW; counts[kd] = before; inTray = matched ? inTray + 2 : inTray - 1;
      if (r) return [i, ...r];
    }
    return null;
  }
  try { const path = dfs(); return path ? (path.length ? tiles[path[0]] : null) : null; }
  catch (e) { return undefined; }
}
function hint() {
  if (!G || G.won) return;
  if (G.lost) { status('The tray is full. Press Undo to take back your last move.'); return; }
  track('hint'); G.used.hint++; autosave();
  let t = solveFirst();
  if (t === null) {
    G.hintId = null; render();
    status(G.roomLeft > 0 && !G.held.length && trayCount() ? 'From here the table can’t be cleared. Undo a few moves, or try Make room.' : 'From here the table can’t be cleared. Undo a few moves and try another way.', true);
    return;
  }
  if (t === undefined) t = bestMove();
  if (!t) return;
  G.hintId = t.id; render(); sfx('hint');
  const el = elFor(t.id); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); }
  status(`Try the ${D.kinds[t.kind].name.toLowerCase()} with the ring around it.`);
}

/* ---------- drawing ---------- */
function face(kind) {
  return `<span class="tile-face"><svg aria-hidden="true" focusable="false"><use href="#i-${kind}"></use></svg><span class="tile-name">${SHORT[kind]}</span></span>`;
}
const elFor = id => { const t = G.tiles[id]; return t.where === 'held' ? $(`#held [data-id="${id}"]`) : (t.where === 'tray' ? $(`#tray [data-id="${id}"]`) : tableEls[id]); };
const MIN_TILE = 56;
// Landscape phones: the table sits beside the tray, and a tall table is turned a quarter so it uses the width.
// Turning swaps x and y for drawing only; which tiles cover which is unchanged.
const SIDEWAYS = '(orientation: landscape) and (max-height: 560px)';
const sideways = () => !!(window.matchMedia && window.matchMedia(SIDEWAYS).matches);
let turned = false;
const view = t => turned ? { x: t.y, y: t.x } : { x: t.x, y: t.y };
function geometry() {
  const b = D.boards[G.board];
  const xs0 = b.layout.map(p => p[0]), ys0 = b.layout.map(p => p[1]);
  const box = (xs, ys) => ({ minX: Math.min(...xs), minY: Math.min(...ys), spanX: Math.max(...xs) + 2 - Math.min(...xs), spanY: Math.max(...ys) + 2 - Math.min(...ys) });
  const stage = $('#stage'), cs = getComputedStyle(stage);
  const side = sideways(), pad = side ? 6 : 10, minUnit = (MIN_TILE + 5) / 2 + 0.5;
  const availW = Math.min(stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), side ? 900 : 640);
  let availH;
  if (side) availH = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 4;
  else {
    const top = stage.getBoundingClientRect().top + window.scrollY;
    availH = window.innerHeight - top - $('#dock').offsetHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 10;
  }
  const fit = k => Math.min((availW - pad * 2) / k.spanX, (availH - pad * 2 - 6) / k.spanY);
  let k = box(xs0, ys0), unit;
  if (side) {
    // sideways: draw the table whichever way round gives bigger tiles; never smaller than MIN_TILE (the table scrolls instead)
    const t = box(ys0, xs0);
    turned = fit(t) > fit(k) + 0.01;
    if (turned) k = t;
    unit = Math.max(fit(k), minUnit);
  } else {
    turned = false;
    unit = (availW - pad * 2) / k.spanX;
    const unitH = (availH - pad * 2 - 6) / k.spanY;
    if (unitH < unit) unit = Math.max(unitH, Math.min(unit, minUnit));
  }
  return { minX: k.minX, minY: k.minY, unit, pad, w: k.spanX * unit + pad * 2, h: k.spanY * unit + pad * 2 + 6 };
}
function buildTable() {
  const table = $('#table'); table.innerHTML = ''; tableEls = {}; table.dataset.order = 'upright';
  table.classList.toggle('names', settings.names);
  // reading order for keyboard and screen readers: top to bottom, left to right, upper layers first
  const order = G.tiles.slice().sort((a, b) => (a.y - b.y) || (a.x - b.x) || (b.z - a.z));
  order.forEach(t => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'tile'; el.dataset.id = t.id;
    el.innerHTML = face(t.kind);
    el.addEventListener('click', () => pick(t.id));
    if (!reduceMotion()) {   // tiles drop onto the table, lower layers first
      el.classList.add('deal'); el.style.setProperty('--d', Math.min(900, (t.z * order.length / 3 + order.indexOf(t)) * 14) + 'ms');
      el.addEventListener('animationend', e => { if (e.target === el) el.classList.remove('deal'); });
    }
    table.appendChild(el); tableEls[t.id] = el;
  });
  layout();
}
function layout() {
  if (!G) return;
  const g = geometry(), table = $('#table');
  table.style.width = g.w + 'px'; table.style.height = g.h + 'px';
  table.classList.toggle('turned', turned);
  const size = g.unit * 2 - 5;
  G.tiles.forEach(t => {
    const el = tableEls[t.id]; if (!el) return;
    const v = view(t);
    el.style.width = el.style.height = size + 'px';
    el.style.left = (g.pad + (v.x - g.minX) * g.unit + 3 - t.z * 3) + 'px';
    el.style.top = (g.pad + (v.y - g.minY) * g.unit + 3 - t.z * 4) + 'px';
    el.style.zIndex = 10 + t.z * 10;
  });
  const want = turned ? 'turned' : 'upright';
  if (table.dataset.order !== want) {   // keep Tab order matching what is on screen: top to bottom, left to right, upper layers first
    table.dataset.order = want;
    const f = document.activeElement;
    G.tiles.slice().sort((a, b) => view(a).y - view(b).y || view(a).x - view(b).x || b.z - a.z)
      .forEach(t => { if (tableEls[t.id]) table.appendChild(tableEls[t.id]); });
    if (f && table.contains(f)) f.focus({ preventScroll: true });
  }
}
function render(movedId, fromRect) {
  const b = D.boards[G.board];
  // table
  G.tiles.forEach(t => {
    const el = tableEls[t.id]; if (!el) return;
    const onBoard = t.where === 'board';
    el.hidden = !onBoard;
    if (!onBoard) { el.tabIndex = -1; return; }
    const free = isFree(t, G.tiles);
    if (free && el.classList.contains('covered') && !reduceMotion()) { el.classList.remove('reveal'); void el.offsetWidth; el.classList.add('reveal'); }
    el.classList.toggle('covered', !free);
    el.classList.toggle('hint', G.hintId === t.id);
    el.tabIndex = free ? 0 : -1;
    el.setAttribute('aria-hidden', free ? 'false' : 'true');
    el.setAttribute('aria-label', free ? `${D.kinds[t.kind].name}${G.hintId === t.id ? ', suggested' : ''}` : 'Covered tile');
    // a small count on stacks, so piles are easy to read
    const below = G.tiles.filter(u => u.where === 'board' && u.x === t.x && u.y === t.y && u.z < t.z).length;
    let badge = el.querySelector('.pile-count');
    if (free && below > 0) { if (!badge) { badge = document.createElement('span'); badge.className = 'pile-count'; badge.setAttribute('aria-hidden', 'true'); el.appendChild(badge); } badge.textContent = below + 1; }
    else if (badge) badge.remove();
  });
  // held
  const held = $('#held');
  held.hidden = !G.held.length;
  $$('.tile', held).forEach(e => e.remove());
  G.held.forEach(id => {
    const t = G.tiles[id], el = document.createElement('button');
    el.type = 'button'; el.className = 'tile' + (G.hintId === id ? ' hint' : ''); el.dataset.id = id;
    el.setAttribute('aria-label', `${D.kinds[t.kind].name}, moved out of the tray`);
    el.innerHTML = face(t.kind); el.addEventListener('click', () => pick(id));
    held.appendChild(el);
  });
  // tray
  const tray = $('#tray');
  tray.style.setProperty('--cols', G.capacity <= 7 ? G.capacity : 5);
  tray.style.setProperty('--lcols', G.capacity <= 7 ? 4 : 5);
  const slots = [];
  for (let i = 0; i < G.capacity; i++) {
    const id = G.tray[i];
    if (id === undefined) { slots.push('<div class="slot" role="listitem" aria-label="Empty space"></div>'); continue; }
    const t = G.tiles[id];
    slots.push(`<div class="slot${t.clearing ? ' clearing' : ''}" role="listitem" data-id="${id}" aria-label="${D.kinds[t.kind].name}">${face(t.kind)}</div>`);
  }
  tray.innerHTML = slots.join('');
  tray.classList.toggle('names', settings.names);
  const left = G.capacity - trayCount();
  const low = left <= 2 && !G.won;
  tray.classList.toggle('low', low);
  const tl = $('#trayLeft'); tl.textContent = left <= 0 ? 'Tray full' : `${left} ${left === 1 ? 'space' : 'spaces'} left`; tl.classList.toggle('low', low);
  // actions and progress
  const cleared = G.tiles.filter(t => t.where === 'gone' || t.clearing).length;
  $('#progress').textContent = `${cleared} of ${G.tiles.length} cleared`;
  $('#meterFill').style.width = (100 * cleared / G.tiles.length) + '%';
  $('#undoBtn').disabled = !G.history.length;
  $('#roomBtn').disabled = G.roomLeft <= 0 || G.held.length > 0 || !trayCount();
  $('#roomLeft').textContent = `${G.roomLeft} left`;
  $('#hintBtn').disabled = G.won;
  // fly the tapped tile into its slot so people can see where it went
  if (movedId != null && fromRect && !reduceMotion()) {
    const target = $(`#tray [data-id="${movedId}"]`);
    if (target) {
      const to = target.getBoundingClientRect();
      const fly = document.createElement('div');
      fly.className = 'fly'; fly.innerHTML = face(G.tiles[movedId].kind);
      Object.assign(fly.style, { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px' });
      const sx = fromRect.width / to.width, sy = fromRect.height / to.height;
      fly.style.transform = `translate(${fromRect.left - to.left}px, ${fromRect.top - to.top}px) scale(${sx}, ${sy})`;
      fly.style.transformOrigin = '0 0';
      target.style.visibility = 'hidden';
      document.body.appendChild(fly);
      requestAnimationFrame(() => requestAnimationFrame(() => { fly.style.transform = 'none'; }));
      const done = () => { if (!fly.isConnected) return; fly.remove(); const t2 = $(`#tray [data-id="${movedId}"]`); if (t2) { t2.style.visibility = ''; t2.classList.add('land'); } };
      fly.addEventListener('transitionend', done, { once: true }); setTimeout(done, 400);
    }
  }
}
function status(msg, warn) { const s = $('#status'); s.textContent = msg; s.classList.toggle('warn', !!warn); }

/* ---------- dialogs: result panels and sheets ---------- */
let lastFocus = null;
const openLayer = () => $$('.overlay').find(o => !o.hidden);
function openPanel(title, body, actions, art) {
  lastFocus = document.activeElement;
  $('#panelTitle').textContent = title; $('#panelBody').innerHTML = body;
  $('#panelArt').innerHTML = art ? `<div class="stamp-wrap"><div class="stamp"><svg aria-hidden="true"><use href="#i-${art}"></use></svg></div></div><p class="ribbon"><span>${art === 'stamp' ? 'Table cleared!' : ''}</span></p>` : '';
  $('#panelActions').innerHTML = actions.map(a => `<button type="button" class="btn ${a.secondary ? 'secondary' : ''}" data-panel="${a.id}">${a.label}</button>`).join('');
  $('#overlay').hidden = false;
  const first = $('#panelActions .btn'); (first || $('#panelTitle')).focus();
}
function closePanel() { if ($('#overlay').hidden) return; $('#overlay').hidden = true; if (lastFocus && document.contains(lastFocus) && !lastFocus.closest('[hidden]')) lastFocus.focus(); }
function showLost() {
  if (!G || !G.lost) return;
  track('tray-full/' + D.boards[G.board].id); sfx('full');
  const acts = [{ id: 'undo', label: 'Undo my last move' }];
  if (G.roomLeft > 0 && !G.held.length) acts.push({ id: 'room', label: `Make room (${G.roomLeft} left)`, secondary: true });
  acts.push({ id: 'restart', label: 'Start this table again', secondary: true });
  openPanel('The tray is full', '<p>No harm done. Undo your last move and try a different tile, or make room in the tray.</p>', acts);
}
function showWon() {
  const b = D.boards[G.board], next = G.board + 1 < D.boards.length;
  renderBoards(); track('won/' + b.id);
  const r = lastResult || { sc: scoreFor(G), isBest: false, prev: null };
  const acts = [];
  if (next) acts.push({ id: 'next', label: `Next table: ${D.boards[G.board + 1].name}` });
  else acts.push({ id: 'menu', label: 'Back to the menu' });
  acts.push({ id: 'again', label: 'Play this table again', secondary: true });
  if (next) acts.push({ id: 'menu', label: 'Back to the menu', secondary: true });
  const allDone = D.boards.every(x => player().cleared[x.id]);
  const lines = r.sc.parts.map(p => `<li class="${p[2] ? '' : 'missed'}"><span>${p[0]}</span><b>${p[2] ? '+' + p[1] : '–'}</b></li>`).join('');
  const best = r.isBest ? `<p class="new-best">${r.prev === null ? 'First score on this table' : 'New best score'}</p>` : `<p class="old-best">Your best here: ${r.prev}</p>`;
  openPanel('The table is clear', `<div class="result">${starRow(r.sc.stars)}<p class="score"><span>Score</span> <b>${r.sc.total}</b></p>${best}<ul class="breakdown">${lines}</ul></div>
    <p>Well played, ${esc(player().name)}. You cleared all ${G.tiles.length} tiles${allDone && !next ? ', and every table in the game' : ''}.</p><p class="fact">${b.fact}<small>${b.factSource}</small></p>`, acts, 'stamp');
}
const SHEETS = { tables: 'Choose a table', how: 'How to play', settings: 'Settings', players: 'Players', scores: 'Scores', facts: 'Food facts' };
function openSheet(name) {
  lastFocus = document.activeElement;
  $('#sheetTitle').textContent = SHEETS[name];
  $$('[data-body]').forEach(s => { s.hidden = s.dataset.body !== name; });
  if (name === 'settings') { renderPrivacy(); $('#trayNote').hidden = true; }
  if (name === 'tables') renderBoards();
  if (name === 'players') { removing = null; renamingId = null; $('#addPlayer label').textContent = 'Add a player'; $('#addPlayer button').textContent = 'Add'; renderPlayers(); $('#nameMsg').textContent = ''; $('#newName').value = ''; }
  if (name === 'scores') renderScores();
  if (name === 'facts') renderFacts();
  $('#sheetLayer').hidden = false;
  $('#sheetLayer .panel').scrollTop = 0;
  $('#sheetTitle').focus();
  track('menu/' + name);
}
function closeSheet() { if ($('#sheetLayer').hidden) return; $('#sheetLayer').hidden = true; if (lastFocus && document.contains(lastFocus) && !lastFocus.closest('[hidden]')) lastFocus.focus(); }

/* ---------- cover and tables ---------- */
const inProgress = () => !!(G && !G.won && G.history.length > 0);
function nextBoard() { const i = D.boards.findIndex(b => !player().cleared[b.id]); return i < 0 ? 0 : i; }
function renderCover() {
  $('#playerName').textContent = player().name;
  const n = D.boards.filter(b => player().cleared[b.id]).length;
  $('#stampRow').innerHTML = D.boards.map(b => `<i class="${player().cleared[b.id] ? 'on' : ''}"></i>`).join('') + `<span>${n} of ${D.boards.length} tables cleared</span>`;
  if (inProgress()) {
    const b = D.boards[G.board], cleared = G.tiles.filter(t => t.where === 'gone').length;
    $('#playLabel').textContent = 'Continue';
    $('#playNext').textContent = `${b.name}: ${cleared} of ${G.tiles.length} tiles cleared`;
  } else {
    const i = nextBoard(), all = D.boards.every(b => player().cleared[b.id]);
    $('#playLabel').textContent = 'Play';
    $('#playNext').textContent = all ? 'All tables cleared. Play the warm-up again' : `${D.boards[i].name}, table ${i + 1} of ${D.boards.length}`;
  }
  $('#playBtn').classList.toggle('long', $('#playLabel').textContent.length > 5);
}
function renderFacts() {
  $('#factList').innerHTML = D.boards.map(b => `<li${player().cleared[b.id] ? ' class="done"' : ''}><b>${b.name}</b><span>${b.fact}</span><small>${b.factSource}</small></li>`).join('');
}
const PARTS = { 1: ['Part 1: Around the neighbourhood', ''], 2: ['Part 2: Tall tables', 'Taller piles, in shapes inspired by classic mahjong-solitaire layouts. Plan a few moves ahead.'] };
function renderBoards() {
  $('#boardList').innerHTML = Object.keys(PARTS).map(part => {
    const items = D.boards.map((b, i) => [b, i]).filter(([b]) => String(b.part) === part);
    return `<h3 class="part-head">${PARTS[part][0]}</h3>${PARTS[part][1] ? `<p class="part-note">${PARTS[part][1]}</p>` : ''}<div class="boards">` + items.map(([b, i]) => {
      const done = !!player().cleared[b.id], best = player().best[b.id];
      return `<button type="button" class="board-pick${done ? ' done' : ''}" data-play="${i}">
        <span class="num" aria-hidden="true">${done ? '<svg><use href="#u-tick"/></svg>' : i + 1}</span>
        <b>${b.name}</b>${starRow(best ? best.stars : 0, best ? best.stars + ' of 3 stars' : 'Not cleared yet')}<small>${best ? 'Best ' + best.score : b.layout.length + ' tiles'}</small></button>`;
    }).join('') + '</div>';
  }).join('');
}

/* ---------- players ---------- */
let removing = null;
function renderPlayers() {
  $('#playerList').innerHTML = store.players.map(p => {
    const t = totals(p), cur = p.id === store.current;
    if (removing === p.id) return `<div class="player-row confirm"><p>Remove <b>${esc(p.name)}</b> and all of their progress and scores? This can’t be undone.</p>
      <div class="row-btns"><button type="button" class="btn" data-premove="${p.id}">Remove</button><button type="button" class="btn secondary" data-pkeep>Keep</button></div></div>`;
    return `<div class="player-row${cur ? ' current' : ''}">
      <button type="button" class="player-pick" data-pselect="${p.id}" aria-pressed="${cur}"><svg aria-hidden="true"><use href="#u-person"/></svg>
        <span><b>${esc(p.name)}</b><small>${cur ? 'Playing now. ' : ''}${t.tables} of ${D.boards.length} tables, ${t.stars} stars${p.save ? ', a game saved' : ''}</small></span></button>
      <div class="row-btns"><button type="button" class="btn secondary" data-prename="${p.id}">Rename</button>${store.players.length > 1 ? `<button type="button" class="btn secondary" data-pask="${p.id}">Remove</button>` : ''}</div></div>`;
  }).join('');
}
function cleanName(v, exceptId) {
  const n = v.replace(/\s+/g, ' ').trim().slice(0, 16);
  if (!n) return [null, 'Type a name first.'];
  if (store.players.some(p => p.id !== exceptId && p.name.toLowerCase() === n.toLowerCase())) return [null, `There’s already a player called ${n}.`];
  return [n, ''];
}
function switchPlayer(id) {
  if (id === store.current) return;
  autosave();
  store.current = id; save();
  loadSave(); renderPlayers(); renderCover(); renderBoards();
  $('#nameMsg').textContent = `Now playing as ${player().name}.`;
  track('players/switch');
}
let renamingId = null;
$('#addPlayer').addEventListener('submit', e => {
  e.preventDefault();
  const [n, err] = cleanName($('#newName').value, renamingId);
  if (!n) { $('#nameMsg').textContent = err; $('#newName').focus(); return; }
  if (renamingId) {
    const p = store.players.find(x => x.id === renamingId); if (p) p.name = n;
    renamingId = null; $('#addPlayer label').textContent = 'Add a player'; $('#addPlayer button').textContent = 'Add';
    save(); renderPlayers(); renderCover(); $('#newName').value = ''; $('#nameMsg').textContent = `Renamed to ${n}.`;
    return;
  }
  if (store.players.length >= 8) { $('#nameMsg').textContent = 'There’s room for 8 players. Remove one to add another.'; return; }
  const id = 'p' + Date.now().toString(36);
  store.players.push({ id, name: n, cleared: {}, best: {}, save: null });
  $('#newName').value = ''; track('players/add');
  switchPlayer(id);
  $('#nameMsg').textContent = `Added ${n}. Now playing as ${n}.`;
});

let scoreView = 'all';
function renderScores() {
  $$('[data-scoreview]').forEach(b => b.setAttribute('aria-pressed', b.dataset.scoreview === scoreView ? 'true' : 'false'));
  $('#tableSelectWrap').hidden = scoreView !== 'one';
  const sel = $('#tableSelect');
  if (!sel.options.length) sel.innerHTML = D.boards.map((b, i) => `<option value="${b.id}">${i + 1}. ${b.name}</option>`).join('');
  let rows;
  if (scoreView === 'all') rows = store.players.map(p => ({ p, ...totals(p) })).filter(r => r.score > 0).map(r => ({ p: r.p, score: r.score, sub: `${r.tables} tables, ${r.stars} stars`, stars: null }));
  else rows = store.players.filter(p => p.best[sel.value]).map(p => ({ p, score: p.best[sel.value].score, stars: p.best[sel.value].stars, sub: '' }));
  rows.sort((a, b) => b.score - a.score);
  $('#rankList').innerHTML = rows.length ? rows.map((r, i) => `<li class="rank${r.p.id === store.current ? ' me' : ''}">
      <span class="pos pos${i + 1}">${i + 1}</span><span class="who"><b>${esc(r.p.name)}</b>${r.sub ? `<small>${r.sub}</small>` : starRow(r.stars)}</span><span class="pts">${r.score}</span></li>`).join('')
    : `<li class="empty">No scores yet. Clear a table to get on the board.</li>`;
}

/* ---------- views ---------- */
function show(view) {
  $$('[data-view]').forEach(v => { v.hidden = v.dataset.view !== view; });
  window.scrollTo(0, 0);
}
function enterPlay() {
  show('play');
  if (location.hash !== '#play') location.hash = 'play';
  layout();
  if (G && G.lost) setTimeout(showLost, 150);
  $('#gameTitle').focus({ preventScroll: true });
}
function startBoard(i) {
  closeSheet(); closePanel();
  show('play');
  newGame(i);
  track('start/' + D.boards[i].id);
  if (location.hash !== '#play') location.hash = 'play';
  $('#gameTitle').focus({ preventScroll: true });
}
function play() { if (inProgress()) enterPlay(); else startBoard(nextBoard()); }
function goHome() {
  closePanel(); closeSheet(); show('cover'); renderCover();
  if (location.hash === '#play') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; } }
  $('#coverTitle').focus({ preventScroll: true });
}
function applySize() {
  document.documentElement.dataset.size = settings.size;
  $$('.textsize button').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === settings.size ? 'true' : 'false'));
}

/* ---------- wiring ---------- */
document.addEventListener('click', e => {
  if (e.target.classList && e.target.classList.contains('overlay')) {   // tap outside a sheet closes it; result panels stay
    if (e.target.id === 'sheetLayer') closeSheet();
    return;
  }
  const t = e.target.closest('button,a'); if (!t) return;
  const d = t.dataset;
  if (d.play !== undefined) { startBoard(+d.play); return; }
  if (d.sheet) { openSheet(d.sheet); return; }
  if (d.closePlay !== undefined) { closeSheet(); play(); return; }
  if (d.size && t.closest('.textsize')) {
    settings.size = d.size; store.size = d.size; save(); applySize(); track('text-size/' + d.size);
    if (G && !$('[data-view="play"]').hidden) layout();
    return;
  }
  if (d.pselect) { switchPlayer(d.pselect); return; }
  if (d.pask) { removing = d.pask; renderPlayers(); const k = $('[data-pkeep]'); if (k) k.focus(); return; }
  if (d.pkeep !== undefined) { removing = null; renderPlayers(); return; }
  if (d.premove) {
    const gone = store.players.find(p => p.id === d.premove);
    store.players = store.players.filter(p => p.id !== d.premove); removing = null;
    if (store.current === d.premove) { store.current = store.players[0].id; loadSave(); }
    save(); renderPlayers(); renderCover(); renderBoards();
    $('#nameMsg').textContent = `Removed ${gone ? gone.name : 'the player'}.`;
    return;
  }
  if (d.prename) {
    const p = store.players.find(x => x.id === d.prename); if (!p) return;
    renamingId = p.id; $('#addPlayer label').textContent = `New name for ${p.name}`; $('#addPlayer button').textContent = 'Save name';
    $('#newName').value = p.name; $('#newName').focus(); $('#newName').select();
    return;
  }
  if (d.scoreview) { scoreView = d.scoreview; renderScores(); return; }
  if (d.panel) {
    const act = d.panel;
    if (act === 'undo') undo();
    else if (act === 'room') makeRoom();
    else if (act === 'restart' || act === 'again') { newGame(G.board, act === 'restart'); $('#gameTitle').focus(); }
    else if (act === 'next') { newGame(G.board + 1); track('start/' + D.boards[G.board].id); $('#gameTitle').focus(); }
    else if (act === 'menu') goHome();
  }
});
$('#tableSelect').addEventListener('change', renderScores);
$('#playBtn').addEventListener('click', () => { audio(); play(); });
$$('[data-sound]').forEach(b => b.addEventListener('click', () => setSound(!settings.sound)));
$('#soundOpt').addEventListener('change', e => setSound(e.target.checked));
$('#sheetClose').addEventListener('click', closeSheet);
$('#undoBtn').addEventListener('click', undo);
$('#hintBtn').addEventListener('click', hint);
$('#roomBtn').addEventListener('click', makeRoom);
$('#backBtn').addEventListener('click', goHome);
$('#restartBtn').addEventListener('click', () => { newGame(G.board, true); track('restart'); status('Started this table again, with the same tiles.'); });
$$('input[name="tray"]').forEach(r => r.addEventListener('change', () => {
  settings.tray = +r.value; store.tray = settings.tray; save(); track('settings/tray-' + settings.tray);
  $('#trayNote').hidden = !inProgress();
}));
$('#names').addEventListener('change', e => {
  settings.names = e.target.checked; store.names = settings.names; save(); track('settings/names-' + (settings.names ? 'on' : 'off'));
  if (G) { $('#table').classList.toggle('names', settings.names); render(); }
});
$('#countToggle').addEventListener('click', () => {
  if (optedOut()) { setOptOut(false); track('counting-back-on'); } else { track('counting-turned-off'); setOptOut(true); }
  renderPrivacy();
});
document.addEventListener('keydown', e => {
  const layer = openLayer();
  if (e.key === 'Escape' && layer) {
    if (layer.id === 'sheetLayer') closeSheet();
    else if (G && !G.won) closePanel();
    return;
  }
  if (e.key === 'Tab' && layer) {      // keep keyboard focus inside the open dialog
    const f = $$('button:not([disabled]),input:not([disabled]),select,a[href]', layer).filter(x => !x.closest('[hidden]'));
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !layer.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !layer.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    return;
  }
  if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey) && !$('[data-view="play"]').hidden && !layer) { e.preventDefault(); undo(); }
});
window.addEventListener('hashchange', () => { if (location.hash !== '#play' && !$('[data-view="play"]').hidden) goHome(); });
let rT = null;
if (window.matchMedia) { const mq = window.matchMedia(SIDEWAYS); const relayout = () => { if (G && !$('[data-view="play"]').hidden) layout(); }; mq.addEventListener ? mq.addEventListener('change', relayout) : mq.addListener(relayout); }
window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (G && !$('[data-view="play"]').hidden) layout(); }, 60); });

/* ---------- start ---------- */
$('#icons').innerHTML = window.TM_ICONS;
const art = (k, cls) => `<span class="ct ${cls}">${face(k).replace('<span class="tile-name">' + SHORT[k] + '</span>', '')}</span>`;
$('input[name="tray"][value="' + settings.tray + '"]').checked = true;
$('#names').checked = settings.names;
loadSave();
applySize(); renderBoards(); renderCover(); renderSound();
if (location.hash === '#play') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ } }
track('/');

/* For automated checks only. */
window.TM = { get game() { return G; }, pick, undo, hint, makeRoom, isFree: id => isFree(G.tiles[id], G.tiles), deal, store, scoreFor, player };
})();
