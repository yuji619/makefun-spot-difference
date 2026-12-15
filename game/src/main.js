import { LEVELS } from './scenes.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const DIFFS = {
  cozy:     { label: 'Cozy',     timeMul: 1.4,  hints: 3, radiusMul: 1.3,  scoreMul: 0.8 },
  standard: { label: 'Standard', timeMul: 1.0,  hints: 2, radiusMul: 1.0,  scoreMul: 1.0 },
  sharp:    { label: 'Sharp',    timeMul: 0.72, hints: 1, radiusMul: 0.78, scoreMul: 1.45 },
};
const SAVE_KEY = 'twin-lanterns-v1';
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let save = { unlocked: 1, stars: {}, best: {}, muted: false, difficulty: 'standard' };
try { save = { ...save, ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') }; } catch { /* private mode */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ } }

const G = {
  level: 0, difficulty: DIFFS[save.difficulty] ? save.difficulty : 'standard',
  found: new Set(), score: 0, combo: 0, mistakes: 0, hintsLeft: 2, hintsUsed: 0,
  timeLeft: 0, playing: false, paused: false, hintId: null, hintTimer: 0,
  cursor: { side: 0, x: 300, y: 225 }, lastTickSecond: -1,
};
setMuted(!!save.muted);

const level = () => LEVELS[G.level];
const diffCfg = () => DIFFS[G.difficulty];
const fmt = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.ceil(Math.max(0, s)) % 60).padStart(2, '0')}`;

function message(text, cls = '') {
  const m = $('message');
  m.textContent = text;
  m.className = cls;
}

/* ---------- rendering ---------- */
function renderStages() {
  const lv = level();
  $('stage-left').innerHTML =
    `<svg viewBox="0 0 600 450" role="img" aria-label="${lv.name}, original picture">${lv.draw(false, 'a')}</svg>`;
  $('stage-right').innerHTML =
    `<svg viewBox="0 0 600 450" role="img" aria-label="${lv.name}, twin picture">${lv.draw(true, 'b')}</svg>`;
  for (const side of [0, 1]) {
    const ring = document.createElement('div');
    ring.className = 'marker cursor-ring';
    ring.id = side === 0 ? 'cursor-0' : 'cursor-1';
    ring.style.width = '11%';
    ring.style.aspectRatio = '1';
    $(side === 0 ? 'stage-left' : 'stage-right').appendChild(ring);
  }
  placeCursor();
}

function marker(side, x, y, r, cls, text = '') {
  const el = document.createElement('div');
  el.className = `marker ${cls}`;
  el.style.left = `${(x / 600) * 100}%`;
  el.style.top = `${(y / 450) * 100}%`;
  if (r) { el.style.width = `${((r * 2) / 600) * 100}%`; el.style.aspectRatio = '1'; }
  el.textContent = text;
  $(side === 0 ? 'stage-left' : 'stage-right').appendChild(el);
  return el;
}

function renderLevelButtons() {
  const nav = $('levels');
  nav.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button');
    const stars = save.stars[lv.id] || 0;
    b.innerHTML = `${i + 1}. ${lv.name}` +
      (stars ? `<span class="stars">${'★'.repeat(stars)}</span>` : '') +
      (i >= save.unlocked ? ' 🔒' : '');
    b.className = i === G.level ? 'on' : '';
    b.disabled = i >= save.unlocked;
    b.title = i >= save.unlocked ? 'Finish the previous scene to unlock' : lv.sub;
    b.onclick = () => { sfx.click(); startLevel(i); };
    nav.appendChild(b);
  });
  const icons = ['⚓', '🧺', '🏕️', '🍰', '🎡'];
  const trail = $('trail');
  trail.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button');
    const stars = save.stars[lv.id] || 0;
    b.className = i === G.level ? 'on' : '';
    b.disabled = i >= save.unlocked;
    b.innerHTML = `<span class="ic">${icons[i]}</span><span>` +
      `<span class="nm">${i + 1}. ${lv.name}</span>` +
      `<span class="meta">${lv.diffs.length} differences` +
      (stars ? ` · <span class="st">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>` : '') +
      (i >= save.unlocked ? ' · 🔒 locked' : i === G.level ? ' · playing' : '') +
      `</span></span>`;
    b.onclick = () => { sfx.click(); startLevel(i); };
    trail.appendChild(b);
  });
}

function renderHud() {
  const lv = level();
  const remain = lv.diffs.length - G.found.size;
  $('level-title').textContent = `${G.level + 1}. ${lv.name}`;
  $('level-sub').textContent = lv.sub;
  $('remain-count').textContent = remain;
  $('remain-of').textContent = `of ${lv.diffs.length}`;
  $('found-count').textContent = `${G.found.size}/${lv.diffs.length}`;
  $('timer').textContent = fmt(G.timeLeft);
  $('timer').className = 'stat-value' + (G.timeLeft <= 20 && G.playing ? ' low' : '');
  $('score').textContent = G.score;
  $('combo').textContent = `×${G.combo}`;
  $('hints-left').textContent = G.hintsLeft;
  $('btn-hint').disabled = !G.playing || G.hintsLeft <= 0;
  $('btn-mute').innerHTML = isMuted() ? '&#128263;' : '&#128266;';
  document.querySelectorAll('.diff-pick button').forEach((b) =>
    b.classList.toggle('on', b.dataset.diff === G.difficulty));
  const dots = $('dots');
  dots.innerHTML = '';
  lv.diffs.forEach((d) => {
    const s = document.createElement('span');
    if (G.found.has(d.id)) s.className = 'found';
    dots.appendChild(s);
  });
}

function placeCursor() {
  for (const side of [0, 1]) {
    const ring = $(`cursor-${side}`);
    if (!ring) continue;
    ring.style.left = `${(G.cursor.x / 600) * 100}%`;
    ring.style.top = `${(G.cursor.y / 450) * 100}%`;
    ring.style.opacity = side === G.cursor.side ? '1' : '0.25';
  }
}

/* ---------- game flow ---------- */
function startLevel(i) {
  G.level = i;
  G.found = new Set();
  G.score = 0; G.combo = 0; G.mistakes = 0; G.hintsUsed = 0;
  G.hintsLeft = diffCfg().hints;
  G.timeLeft = Math.round(level().time * diffCfg().timeMul);
  G.playing = true; G.paused = false; G.hintId = null;
  G.cursor = { side: 0, x: 300, y: 225 };
  $('overlay').classList.add('hidden');
  $('board').style.filter = '';
  renderStages();
  renderLevelButtons();
  renderHud();
  message(`Scene ${i + 1}: ${level().diffs.length} differences are hiding. Click one in either picture!`);
}

function markFound(d, side) {
  G.found.add(d.id);
  G.combo += 1;
  const gained = Math.round((100 + (G.combo - 1) * 25) * diffCfg().scoreMul);
  G.score += gained;
  for (const s of [0, 1]) marker(s, d.x, d.y, Math.max(d.r, 26), 'found');
  const fl = document.createElement('div');
  fl.className = 'float-score';
  fl.textContent = `+${gained}`;
  fl.style.left = `${(d.x / 600) * 100}%`;
  fl.style.top = `${(d.y / 450) * 100}%`;
  $(side === 0 ? 'stage-left' : 'stage-right').appendChild(fl);
  setTimeout(() => fl.remove(), 1050);
  clearHint();
  sfx.found(G.combo - 1);
  const remain = level().diffs.length - G.found.size;
  if (remain > 0) {
    message(`✓ ${d.label}. ${remain} still hiding${G.combo > 1 ? ` — combo ×${G.combo}!` : '.'}`, 'good');
    renderHud();
  } else {
    winLevel();
  }
}

function markWrong(x, y, side) {
  G.combo = 0;
  G.mistakes += 1;
  G.score = Math.max(0, G.score - 40);
  G.timeLeft = Math.max(0, G.timeLeft - 5);
  const xEl = marker(side, x, y, 0, 'wrong-x', '✕');
  setTimeout(() => xEl.remove(), 820);
  const stage = $(side === 0 ? 'stage-left' : 'stage-right');
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
  sfx.wrong();
  message(`✕ Nothing different there — minus 5 seconds. ${level().diffs.length - G.found.size} still hiding.`, 'bad');
  renderHud();
  if (G.timeLeft <= 0) loseLevel();
}

function guess(x, y, side) {
  if (!G.playing || G.paused) return;
  const radiusMul = diffCfg().radiusMul;
  let best = null, bestDist = Infinity;
  for (const d of level().diffs) {
    if (G.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= Math.max(d.r, 24) * radiusMul && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) markFound(best, side);
  else markWrong(x, y, side);
}

function clearHint() {
  G.hintId = null;
  document.querySelectorAll('.hint-ring').forEach((e) => e.remove());
  clearTimeout(G.hintTimer);
}

function useHint(forcedId = null) {
  if (!G.playing || G.paused) return;
  const open = level().diffs.filter((d) => !G.found.has(d.id));
  if (!open.length) return;
  if (!forcedId) {
    if (G.hintsLeft <= 0) { message('No hints left — trust your eyes!', 'bad'); return; }
    G.hintsLeft -= 1;
    G.hintsUsed += 1;
    G.score = Math.max(0, G.score - 75);
  }
  clearHint();
  const d = forcedId ? open.find((o) => o.id === forcedId) || open[0]
                     : open[Math.floor(Math.random() * open.length)];
  G.hintId = d.id;
  for (const s of [0, 1]) marker(s, d.x, d.y, Math.max(d.r, 28), 'hint-ring');
  sfx.hint();
  message(`💡 A lantern glows over one hiding spot… (${G.hintsLeft} hint${G.hintsLeft === 1 ? '' : 's'} left)`);
  renderHud();
  if (!shot) G.hintTimer = setTimeout(clearHint, 2600);
}

function starsFor() {
  let stars = 1;
  if (G.mistakes <= 3) stars += 1;
  if (G.mistakes <= 1 && G.hintsUsed === 0 && G.timeLeft > level().time * 0.22) stars += 1;
  return stars;
}

function winLevel() {
  G.playing = false;
  const bonus = Math.ceil(G.timeLeft) * 5;
  G.score += bonus;
  const stars = starsFor();
  const lv = level();
  save.stars[lv.id] = Math.max(save.stars[lv.id] || 0, stars);
  save.best[lv.id] = Math.max(save.best[lv.id] || 0, G.score);
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, G.level + 2));
  persist();
  sfx.win();
  renderHud();
  renderLevelButtons();
  $('overlay-stars').innerHTML =
    '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
  $('overlay-title').textContent =
    G.level === LEVELS.length - 1 ? 'Every scene solved! 🎉' : `${lv.name} complete!`;
  $('overlay-body').innerHTML =
    `All ${lv.diffs.length} differences found with <b>${fmt(G.timeLeft)}</b> to spare ` +
    `(time bonus +${bonus}). Score <b>${G.score}</b> on ${diffCfg().label}` +
    (G.mistakes ? `, ${G.mistakes} wrong click${G.mistakes === 1 ? '' : 's'}` : ', flawless') + '.';
  $('overlay-list').innerHTML = lv.diffs.map((d) => `<li>${d.label}</li>`).join('');
  $('btn-next').textContent =
    G.level === LEVELS.length - 1 ? 'Play again from scene 1' : 'Next scene →';
  $('overlay').classList.remove('hidden');
  message(`🎉 ${lv.name} solved — 0 still hiding!`, 'good');
}

function loseLevel() {
  if (!G.playing) return;
  G.playing = false;
  sfx.lose();
  const remain = level().diffs.length - G.found.size;
  $('overlay-stars').innerHTML = '<span class="off">★★★</span>';
  $('overlay-title').textContent = 'The lanterns burned down…';
  $('overlay-body').innerHTML =
    `Time ran out with <b>${remain}</b> difference${remain === 1 ? '' : 's'} still hiding ` +
    `in ${level().name}. Score <b>${G.score}</b> — the twins keep their secrets, this time.`;
  $('overlay-list').innerHTML = level().diffs
    .filter((d) => !G.found.has(d.id)).map((d) => `<li>Still hiding: ${d.label}</li>`).join('');
  $('btn-next').textContent = 'Try again';
  $('overlay').classList.remove('hidden');
  renderHud();
}

/* ---------- input ---------- */
for (const side of [0, 1]) {
  $(side === 0 ? 'stage-left' : 'stage-right').addEventListener('pointerdown', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 600;
    const y = ((e.clientY - rect.top) / rect.height) * 450;
    G.cursor = { side, x, y };
    placeCursor();
    guess(x, y, side);
  });
}
$('btn-hint').onclick = () => useHint();
$('btn-restart').onclick = () => { sfx.click(); startLevel(G.level); };
$('btn-replay').onclick = () => { sfx.click(); startLevel(G.level); };
$('btn-next').onclick = () => {
  sfx.click();
  if (!G.playing && G.found.size < level().diffs.length) startLevel(G.level);
  else startLevel((G.level + 1) % LEVELS.length);
};
$('btn-help').onclick = () => { sfx.click(); $('help').classList.remove('hidden'); };
$('btn-close-help').onclick = () => { sfx.click(); $('help').classList.add('hidden'); };
$('btn-mute').onclick = () => {
  setMuted(!isMuted());
  save.muted = isMuted();
  persist();
  renderHud();
  if (!isMuted()) sfx.click();
};
document.querySelectorAll('.diff-pick button').forEach((b) => {
  b.onclick = () => {
    if (G.difficulty === b.dataset.diff) return;
    G.difficulty = b.dataset.diff;
    save.difficulty = G.difficulty;
    persist();
    sfx.click();
    startLevel(G.level);
    message(`${diffCfg().label} mode: ${diffCfg().hints} hint${diffCfg().hints === 1 ? '' : 's'}, ` +
      `${fmt(level().time * diffCfg().timeMul)} on the clock.`);
  };
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k.startsWith('arrow')) {
    document.body.classList.add('keys');
    const step = e.shiftKey ? 48 : 18;
    if (k === 'arrowleft') G.cursor.x -= step;
    if (k === 'arrowright') G.cursor.x += step;
    if (k === 'arrowup') G.cursor.y -= step;
    if (k === 'arrowdown') G.cursor.y += step;
    G.cursor.x = Math.min(592, Math.max(8, G.cursor.x));
    G.cursor.y = Math.min(442, Math.max(8, G.cursor.y));
    placeCursor();
  } else if (k === ' ' || k === 'enter') {
    document.body.classList.add('keys');
    guess(G.cursor.x, G.cursor.y, G.cursor.side);
  } else if (k === 'tab') {
    e.preventDefault();
    document.body.classList.add('keys');
    G.cursor.side = 1 - G.cursor.side;
    placeCursor();
    message(G.cursor.side === 0 ? 'Lantern ring on the Original.' : 'Lantern ring on the Twin.');
  } else if (k === 'i') useHint();
  else if (k === 'r') startLevel(G.level);
  else if (k === 'm') $('btn-mute').click();
  else if (k === 'h') $('help').classList.toggle('hidden');
  else if (k === 'escape') $('help').classList.add('hidden');
  else if (k === 'p' && G.playing) {
    G.paused = !G.paused;
    $('board').style.filter = G.paused ? 'blur(7px)' : '';
    message(G.paused ? 'Paused — press P to keep spotting.' : 'Back to spotting!');
  }
});

/* ---------- clock ---------- */
setInterval(() => {
  if (!G.playing || G.paused || shot) return;
  G.timeLeft -= 0.25;
  const sec = Math.ceil(G.timeLeft);
  if (sec <= 10 && sec > 0 && sec !== G.lastTickSecond) { G.lastTickSecond = sec; sfx.tick(); }
  if (G.timeLeft <= 0) { G.timeLeft = 0; renderHud(); loseLevel(); return; }
  $('timer').textContent = fmt(G.timeLeft);
  $('timer').className = 'stat-value' + (G.timeLeft <= 20 ? ' low' : '');
}, 250);

/* ---------- deterministic screenshot states (?shot=…) ---------- */
function applyShot(name) {
  const preset = {
    start:   { level: 0, found: [],           score: 0,    combo: 0, time: 112, hints: 2 },
    play:    { level: 0, found: [0, 2, 4],    score: 390,  combo: 3, time: 83,  hints: 2 },
    hint:    { level: 1, found: [0, 2],       score: 260,  combo: 2, time: 121, hints: 1, hintIdx: 3 },
    victory: { level: 2, found: 'all',        score: 1125, combo: 8, time: 64,  hints: 2 },
  }[name];
  if (!preset) return false;
  save.unlocked = LEVELS.length;
  G.difficulty = 'standard';
  save.stars = { start: {}, play: {}, hint: { harbor: 3 },
                 victory: { harbor: 3, market: 2 } }[name] || {};
  startLevel(preset.level);
  const lv = level();
  const idx = preset.found === 'all' ? lv.diffs.map((_, i) => i) : preset.found;
  for (const i of idx) {
    const d = lv.diffs[i];
    G.found.add(d.id);
    for (const s of [0, 1]) marker(s, d.x, d.y, Math.max(d.r, 26), 'found');
  }
  G.score = preset.score;
  G.combo = preset.combo;
  G.timeLeft = preset.time;
  G.hintsLeft = preset.hints;
  if (preset.hintIdx !== undefined) {
    G.hintsUsed = 1;
    renderHud();
    useHint(lv.diffs[preset.hintIdx].id);
    message(`💡 Hint glowing over one spot — ${lv.diffs.length - G.found.size} still hiding in ${lv.name}.`);
  } else if (name === 'play') {
    message(`✓ Three ringed in ${lv.name} — ${lv.diffs.length - G.found.size} still hiding!`, 'good');
  } else if (name === 'start') {
    message(`Scene 1: ${lv.diffs.length} differences are hiding. Click one in either picture!`);
  }
  renderHud();
  renderLevelButtons();
  if (name === 'victory') { G.mistakes = 0; G.hintsUsed = 0; winLevel(); }
  return true;
}

if (!shot || !applyShot(shot)) startLevel(0);

/* Small handle for automated play-testing. */
window.__spot = {
  state: () => ({
    level: G.level, found: [...G.found], score: G.score, combo: G.combo,
    mistakes: G.mistakes, hintsLeft: G.hintsLeft, timeLeft: Math.round(G.timeLeft),
    playing: G.playing, remain: level().diffs.length - G.found.size,
    overlay: !$('overlay').classList.contains('hidden'),
  }),
  diffs: () => level().diffs.map((d) => ({ ...d })),
  levels: () => LEVELS.map((l) => ({ id: l.id, name: l.name, count: l.diffs.length })),
};
