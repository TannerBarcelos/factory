// Builds diagram/factory.excalidraw programmatically.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const si = (await import('simple-icons'));

const BG = '#0b0f17';
const FONT = 6; // Nunito
let seed = 1000;
const els = [];
const files = {};
const id = (p) => `${p}-${(seed++).toString(36)}`;
const base = (o) => ({
  angle: 0, strokeColor: '#e6edf3', backgroundColor: 'transparent', fillStyle: 'solid',
  strokeWidth: 2, strokeStyle: 'solid', roughness: 0, opacity: 100, groupIds: [], frameId: null,
  roundness: null, seed: seed++, version: 1, versionNonce: seed++, isDeleted: false,
  boundElements: null, updated: 1764900000000, link: null, locked: false, ...o,
});
function rect(x, y, w, h, o = {}) {
  const e = base({ id: id('r'), type: 'rectangle', x, y, width: w, height: h, roundness: { type: 3 }, ...o });
  els.push(e); return e;
}
function text(x, y, s, o = {}) {
  const size = o.fontSize ?? 18;
  const lines = s.split('\n');
  const lh = o.lineHeight ?? 1.25;
  const w = o.width ?? Math.max(...lines.map(l => l.length)) * size * 0.55;
  const align = o.textAlign ?? 'left';
  let xx = x;
  if (align === 'center') xx = x - w / 2;
  const e = base({ id: id('t'), type: 'text', x: xx, y, width: w, height: lines.length * size * lh,
    text: s, originalText: s, fontSize: size, fontFamily: o.fontFamily ?? FONT, textAlign: align,
    verticalAlign: 'top', containerId: null, autoResize: true, lineHeight: lh, strokeWidth: 1, ...o });
  delete e.width_; els.push(e); return e;
}
function arrow(pts, o = {}) {
  const [x0, y0] = pts[0];
  const rel = pts.map(([x, y]) => [x - x0, y - y0]);
  const xs = rel.map(p => p[0]), ys = rel.map(p => p[1]);
  const e = base({ id: id('a'), type: 'arrow', x: x0, y: y0,
    width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys),
    points: rel, lastCommittedPoint: null, startBinding: null, endBinding: null,
    startArrowhead: null, endArrowhead: 'triangle', elbowed: false, strokeWidth: 2.5, ...o });
  els.push(e); return e;
}
function svgDataUrl(svg) { return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'); }
function siLogo(slug, fill) {
  const key = 'si' + slug[0].toUpperCase() + slug.slice(1);
  const icon = si[key];
  return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96"><path fill="${fill}" d="${icon.path}"/></svg>`);
}
function addFile(fid, dataURL, mime = 'image/svg+xml') {
  files[fid] = { mimeType: mime, id: fid, dataURL, created: 1764900000000 };
}
addFile('logo-sentry', siLogo('sentry', '#ffffff'));
addFile('logo-posthog', siLogo('posthog', '#F9BD2B'));
addFile('logo-planetscale', siLogo('planetscale', '#ffffff'));
addFile('logo-github', siLogo('github', '#ffffff'));
addFile('logo-ghactions', siLogo('githubactions', '#2088FF'));
addFile('logo-cloudflare', siLogo('cloudflare', '#F38020'));
addFile('logo-x', siLogo('x', '#ffffff'));
addFile('logo-excalidraw', siLogo('excalidraw', '#a5a2ff'));
addFile('logo-t3', 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'logos/t3code.png')).toString('base64'), 'image/png');
const logoFile = (name, mime) => `data:${mime};base64,` + fs.readFileSync(path.join(root, 'logos', name)).toString('base64');
addFile('logo-claude', logoFile('claude.svg', 'image/svg+xml'));
addFile('logo-codex', logoFile('codex.png', 'image/png'), 'image/png');
addFile('logo-antigravity', logoFile('antigravity.svg', 'image/svg+xml'));
function img(fid, x, y, s) {
  const e = base({ id: id('i'), type: 'image', x, y, width: s, height: s, fileId: fid, status: 'saved',
    scale: [1, 1], strokeColor: 'transparent', crop: null });
  els.push(e); return e;
}
function tile(fid, x, y, s, bg) { rect(x, y, s, s, { backgroundColor: bg, strokeColor: bg, strokeWidth: 1 }); img(fid, x + s * 0.18, y + s * 0.18, s * 0.64); }

// palette
const C = {
  card: '#141b26', border: '#2b3646', mute: '#8b98a9', text: '#e6edf3',
  lead: '#a78bfa', build: '#34d399', review: '#60a5fa', ops: '#fb923c', human: '#fbbf24', loop: '#f472b6',
};
function card(x, y, w, h, accent, o = {}) {
  return rect(x, y, w, h, { backgroundColor: C.card, strokeColor: accent ?? C.border, strokeWidth: o.sw ?? 2, ...o });
}
function pill(x, y, s, color, o = {}) {
  const size = o.fontSize ?? 15;
  const w = s.length * size * 0.49 + 26;
  rect(x, y, w, size + 14, { backgroundColor: color + '22', strokeColor: color, strokeWidth: 1.5, roundness: { type: 3 } });
  text(x + 12, y + 6, s, { fontSize: size, strokeColor: color });
  return w;
}
function stage(x, y, n, label, color) {
  text(x, y, `${n}  ${label}`, { fontSize: 16, strokeColor: color, fontFamily: 6 });
}

// ---------- title ----------
text(40, 34, 'The Factory', { fontSize: 44, strokeColor: C.text });
text(42, 94, 'Grok Bot agents + T3 Code coding agents · fully event-driven, no polling · errors go Leader → Ops → Builder', { fontSize: 20, strokeColor: C.mute });

// ---------- 1 SOURCES ----------
stage(40, 160, '01', 'SOURCE', C.mute);
const srcs = [
  ['logo-sentry', '#362D59', 'Sentry', 'native listener', 'new or regressed issue'],
  ['logo-posthog', '#1d1f27', 'PostHog', 'webhook', 'alerts · error issue created/reopened'],
  ['logo-planetscale', '#000000', 'PlanetScale', 'webhook', 'deploy request · branch · migration'],
  [null, '#3b2f12', 'Tanner', 'files issues', 'feature + bug requests\n(ad-hoc chat requests too)'],
];
const srcY = [190, 310, 430, 550];
srcs.forEach(([logo, bg, name, kind, ev], i) => {
  const y = srcY[i];
  const human = !logo; // Tanner is the only source without a logo
  // The human card's event text wraps to two lines, so its rows sit a little higher.
  const [nameY, kindY, evY] = human ? [10, 39, 60] : [16, 46, 68];
  card(40, y, 345, 100, C.border);
  if (logo) tile(logo, 56, y + 18, 64, bg);
  else { rect(56, y + 18, 64, 64, { backgroundColor: bg, strokeColor: C.human, strokeWidth: 1.5 }); text(88, y + 34, 'TB', { fontSize: 24, strokeColor: C.human, textAlign: 'center', width: 40 }); }
  text(136, y + nameY, name, { fontSize: 22 });
  text(136, y + kindY, kind, { fontSize: 14, strokeColor: human ? C.human : C.lead });
  text(136, y + evY, ev, { fontSize: 14, strokeColor: C.mute, lineHeight: human ? 1.2 : 1.25 });
});

// ---------- 2 TRIAGE (Leader) ----------
stage(440, 160, '02', 'ROUTE', C.lead);
card(440, 190, 320, 460, C.lead, { sw: 2.5 });
tile('logo-x', 460, 210, 56, '#000000');
text(530, 210, 'Leader', { fontSize: 26 });
text(530, 244, 'Grok Bot · "Chief"', { fontSize: 15, strokeColor: C.lead });
text(462, 290, 'The front door. Routes every\nsignal. Never codes, reviews,\ndeploys or fixes.', { fontSize: 15, strokeColor: C.text, lineHeight: 1.4 });
text(462, 380, 'Routing:', { fontSize: 15, strokeColor: C.mute });
text(462, 406, '● errors + deploy failures', { fontSize: 15, strokeColor: C.ops });
text(484, 428, '→ Ops first', { fontSize: 14, strokeColor: C.ops });
text(462, 456, '● feature + bug requests', { fontSize: 15, strokeColor: C.build });
text(484, 478, '→ Builder', { fontSize: 14, strokeColor: C.build });
text(462, 506, '● noise + duplicates → skip', { fontSize: 15, strokeColor: C.mute });
pill(462, 552, 'dedupe log per source', C.lead, { fontSize: 14 });
pill(462, 598, 'Tanner OKs payments', C.human, { fontSize: 14 });

// sources -> leader
srcY.forEach((y, i) => arrow([[385, y + 50], [440, 330 + i * 40]], { strokeColor: '#5b6b80', strokeWidth: 2 }));

// ---------- 3 BUILD (emphasized) ----------
stage(840, 160, '03', 'MAKE THE PR  ·  Grok Bot + T3 Code', C.build);
rect(830, 186, 620, 652, { backgroundColor: '#0f2a22', strokeColor: C.build, strokeWidth: 3, strokeStyle: 'solid' });
// Builder
card(860, 210, 560, 116, C.build, { sw: 2.5 });
tile('logo-x', 880, 230, 56, '#000000');
text(950, 226, 'Builder', { fontSize: 26 });
text(950, 260, 'Grok Bot · coding dispatcher + code reader', { fontSize: 15, strokeColor: C.build });
text(950, 284, 'Writes a brief: goal, acceptance criteria, stack trace,\nregression test. Never edits code itself.', { fontSize: 13, strokeColor: C.mute, lineHeight: 1.35 });
text(966, 344, '1 thread / task', { fontSize: 13, strokeColor: C.build });
text(1156, 344, 'all in parallel', { fontSize: 13, strokeColor: C.build });
// T3 agents
const ax = [860, 1050, 1240];
const tasks = [['task A', 'fix/sentry-1234'], ['task B', 'feat/notion-cms'], ['task C', 'fix/ci-main']];
ax.forEach((x, i) => {
  arrow([[x + 90, 326], [x + 90, 384]], { strokeColor: C.build, strokeWidth: 2 });
  card(x, 384, 180, 196, '#3a4a5c');
  tile('logo-t3', x + 14, 398, 48, '#000000');
  text(x + 72, 400, 'T3 Code', { fontSize: 18 });
  text(x + 72, 424, 'agent', { fontSize: 14, strokeColor: C.mute });
  text(x + 14, 458, tasks[i][0], { fontSize: 15, strokeColor: C.text });
  text(x + 14, 482, 'own worktree +\nbranch', { fontSize: 13, strokeColor: C.mute, lineHeight: 1.35 });
  text(x + 14, 526, tasks[i][1], { fontSize: 12, strokeColor: C.build, fontFamily: 3 });
  text(x + 14, 548, 'code · tests · push', { fontSize: 12, strokeColor: C.mute });
  arrow([[x + 90, 666], [x + 90, 692]], { strokeColor: C.build, strokeWidth: 2 });
});
// PRs
card(860, 692, 560, 120, '#3a4a5c');
tile('logo-github', 880, 712, 56, '#24292f');
text(950, 706, 'Small PRs to main on GitHub', { fontSize: 20 });
text(950, 736, 'CI fails? Builder sends the log back to the same\nT3 thread until checks are green.', { fontSize: 13, strokeColor: C.mute, lineHeight: 1.35 });
tile('logo-ghactions', 1356, 712, 44, '#0d1b2e');
text(1340, 764, 'Actions', { fontSize: 12, strokeColor: C.mute });

// leader -> builder
arrow([[760, 268], [860, 268]], { strokeColor: C.build, strokeWidth: 3 });
text(766, 224, 'features\n+ bug asks', { fontSize: 12, strokeColor: C.build, lineHeight: 1.25 });

// ---------- 4 REVIEW ----------
stage(1520, 470, '04', 'REVIEW THE PR', C.review);
card(1520, 500, 340, 230, C.review, { sw: 2.5 });
tile('logo-x', 1540, 520, 56, '#000000');
text(1610, 518, 'PR Reviewer', { fontSize: 26 });
text(1610, 552, 'Grok Bot · AI checks AI', { fontSize: 15, strokeColor: C.review });
text(1542, 594, 'Watches GitHub itself. Reviews every\nPR, merges when it is good and CI\nis green. Fixes go to Builder,\nnever as PR comments.', { fontSize: 14, strokeColor: C.text, lineHeight: 1.4 });
pill(1542, 744, 'Tanner OKs risk-tier merges', C.human, { fontSize: 14 });
// PR -> reviewer
arrow([[1420, 752], [1520, 682]], { strokeColor: C.review, strokeWidth: 3 });
text(1430, 682, 'opens PR', { fontSize: 13, strokeColor: C.review });
// fix loop reviewer -> builder
arrow([[1820, 500], [1820, 268], [1420, 268]], { strokeColor: C.loop, strokeWidth: 2.5, strokeStyle: 'dashed' });
text(1500, 214, 'changes needed → fix task\n(same T3 thread, same branch)', { fontSize: 13, strokeColor: C.loop, lineHeight: 1.35 });

// ---------- OPS (triage, bottom-left) ----------
stage(440, 850, '02b', 'TRIAGE', C.ops);
card(440, 880, 340, 220, C.ops, { sw: 2.5 });
tile('logo-x', 460, 900, 56, '#000000');
text(530, 898, 'Ops', { fontSize: 26 });
text(530, 932, 'Grok Bot · triage, cloud, DB', { fontSize: 15, strokeColor: C.ops });
text(462, 976, 'Triages every error + deploy failure:', { fontSize: 14, strokeColor: C.mute });
text(462, 1002, '→ code bug: fix task to Builder', { fontSize: 14, strokeColor: C.build });
text(462, 1026, '→ config / cloud / DB: fixes it itself', { fontSize: 14, strokeColor: C.ops });
text(462, 1054, 'real bug · clear fix · real impact\nmax 2 error-driven code fixes / day', { fontSize: 12, strokeColor: C.mute, lineHeight: 1.35 });
arrow([[600, 650], [600, 880]], { strokeColor: C.ops, strokeWidth: 3 });
text(612, 740, 'every error +\ndeploy failure', { fontSize: 13, strokeColor: C.ops, lineHeight: 1.3 });
arrow([[780, 960], [850, 960], [850, 842]], { strokeColor: C.build, strokeWidth: 3 });
text(706, 850, 'code fixes → Builder', { fontSize: 13, strokeColor: C.build });

// ---------- 5 DEPLOY ----------
stage(1650, 842, '05', 'DEPLOY', C.ops);
card(1520, 870, 340, 200, C.ops, { sw: 2.5 });
tile('logo-x', 1540, 890, 56, '#000000');
text(1610, 888, 'Deploy', { fontSize: 26 });
text(1610, 922, 'run by Ops · Grok Bot', { fontSize: 15, strokeColor: C.ops });
tile('logo-cloudflare', 1542, 966, 44, '#2a1a0c');
text(1594, 968, 'Cloudflare: DNS · TLS · deploys', { fontSize: 13, strokeColor: C.mute });
tile('logo-planetscale', 1542, 1016, 44, '#000000');
text(1594, 1018, 'PlanetScale: migrations', { fontSize: 13, strokeColor: C.mute });
pill(1542, 1084, 'Tanner OKs risky prod changes', C.human, { fontSize: 14 });
arrow([[1810, 730], [1810, 870]], { strokeColor: C.ops, strokeWidth: 3 });
text(1822, 790, 'merge\n(CI green)', { fontSize: 13, strokeColor: C.ops, lineHeight: 1.3 });

// ---------- PRODUCTION + 06 EVALUATE ----------
stage(900, 870, '06', 'EVALUATE', C.loop);
card(900, 900, 440, 140, C.loop, { sw: 2 });
text(924, 916, 'Production', { fontSize: 24 });
text(924, 950, 'Sentry, PostHog and PlanetScale watch it.', { fontSize: 14, strokeColor: C.mute });
tile('logo-sentry', 924, 980, 44, '#362D59');
tile('logo-posthog', 978, 980, 44, '#1d1f27');
tile('logo-planetscale', 1032, 980, 44, '#000000');
text(1088, 992, 'errors · regressions · failures', { fontSize: 13, strokeColor: C.loop });
arrow([[1520, 970], [1340, 970]], { strokeColor: C.ops, strokeWidth: 3 });
text(1400, 942, 'ship', { fontSize: 13, strokeColor: C.ops });
// loop back
arrow([[1120, 1040], [1120, 1150], [200, 1150], [200, 650]], { strokeColor: C.loop, strokeWidth: 3, strokeStyle: 'dashed' });
text(230, 1160, 'the loop closes: production signals become new work', { fontSize: 14, strokeColor: C.loop });

// ---------- legend / credit ----------
text(40, 1190, 'Human gates in amber. Everything else runs on events, end to end.', { fontSize: 14, strokeColor: C.human });
text(40, 1216, 'Loop shape after Chris Coyier\'s "software factory": source → make PR → review PR → deploy → evaluate.  Logos are trademarks of their owners.', { fontSize: 13, strokeColor: C.mute });

// Agent harness row and hands-on path. Added last so earlier element ids stay stable.
// Each T3 thread runs one of three agents: the cards share a bus that feeds every agent box.
ax.forEach((x) => arrow([[x + 90, 580], [x + 90, 594]], { strokeColor: C.build, strokeWidth: 2, endArrowhead: null }));
arrow([[ax[0] + 90, 594], [ax[2] + 90, 594]], { strokeColor: C.build, strokeWidth: 2, endArrowhead: null });
const agents = [['logo-claude', 'Claude'], ['logo-codex', 'Codex'], ['logo-antigravity', 'Antigravity']];
agents.forEach(([logo, name], i) => {
  const x = ax[i];
  arrow([[x + 90, 594], [x + 90, 620]], { strokeColor: C.build, strokeWidth: 2 });
  card(x, 620, 180, 46, '#3a4a5c');
  tile(logo, x + 8, 625, 36, '#000000');
  text(x + 54, 632, name, { fontSize: 17 });
});
text(1045, 600, 'each runs one', { fontSize: 11, strokeColor: C.build, textAlign: 'center', width: 80 });
// Second lane: Tanner's deep work goes straight to T3, skipping Leader and Builder.
// The Leader → Ops arrow spans the whole gap, so this goes under Ops to avoid crossing it.
arrow([[385, 632], [422, 632], [422, 1125], [875, 1125], [875, 825], [843, 825], [843, 482], [860, 482]], { strokeColor: C.human, strokeWidth: 1.5, strokeStyle: 'dashed' });
text(238, 880, 'deep work · hands-on in T3 ·\nmerges own PRs', { fontSize: 12, strokeColor: C.human, lineHeight: 1.3 });
// Note under the Tanner card, right of the loop arrow.
text(212, 668, 'Two lanes, in parallel:\ndeep work hands-on in T3;\nthe factory runs everything else.', { fontSize: 13, strokeColor: C.human, lineHeight: 1.35 });

const doc = { type: 'excalidraw', version: 2, source: 'https://excalidraw.com',
  elements: els, appState: { gridSize: 20, viewBackgroundColor: BG }, files };

fs.writeFileSync(path.join(root, 'factory.excalidraw'), JSON.stringify(doc, null, 2));
console.log('elements', els.length);
