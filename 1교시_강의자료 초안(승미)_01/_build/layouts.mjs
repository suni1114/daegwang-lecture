import path from 'node:path';
import { C, rect, img, text, ph } from './engine.mjs';

export const ASSETS = path.resolve(import.meta.dirname, '..', 'assets');
const A = (f) => path.join(ASSETS, f);
const FOOT = '1교시 · 서승미 · 24년차 디자이너가 본 디자인 현장과 뽑고 싶은 디자이너';

// 공통 머리(섹션 이름 + 제목) 와 바닥글
function head(d, n) {
  const e = [];
  e.push(text(120, 84, 1500, 40, [{ t: d.sec || '', s: 28, b: true, c: C.accent }]));
  e.push(text(120, 128, 1680, 96, [{ t: d.title, s: 60, b: true, c: C.ink, lh: 1.2 }]));
  e.push(text(120, 1020, 1300, 30, [{ t: FOOT, s: 20, c: C.muted }]));
  e.push(text(1700, 1020, 100, 30, [{ t: String(n), s: 20, c: C.muted, align: 'right' }]));
  return e;
}

const L = {};

L.cover = (d) => [
  img(140, 110, 172, 64, A('로고-woori-red.png'), { contain: true }),
  rect(140, 410, 64, 4, { fill: C.accent }),
  text(228, 388, 1400, 50, [{ t: d.kicker, s: 36, b: true, c: C.strong }], { valign: 'middle' }),
  text(140, 450, 1640, 330, [{ t: d.title, s: 104, b: true, c: C.ink, lh: 1.18 }]),
  text(140, 800, 1640, 120, [{ t: d.sub, s: 38, c: C.body, lh: 1.45 }]),
  text(140, 960, 1640, 40, [{ t: d.meta, s: 28, c: C.muted }]),
];

L.section = (d) => [
  rect(0, 0, 1920, 1080, { fill: C.accent }),
  text(140, 250, 600, 260, [{ t: d.num, s: 220, b: true, c: '#F6B8A8' }], { valign: 'middle' }),
  text(140, 520, 1640, 240, [{ t: d.title, s: 92, b: true, c: '#fff', lh: 1.2 }]),
  text(140, 780, 1500, 120, [{ t: d.sub, s: 38, c: '#FCECE9', lh: 1.45 }]),
  rect(140, 930, 190, 52, { fill: '#fff', r: 26 }),
  text(140, 930, 190, 52, [{ t: d.time, s: 26, b: true, c: C.accent, align: 'center' }], { valign: 'middle' }),
];

L.profile = (d, n) => [
  ...head(d, n),
  img(120, 270, 560, 560, A('강사-seo-seungmi.jpg')),
  text(760, 280, 1040, 70, [{ t: d.name, s: 64, b: true, c: C.ink }]),
  text(760, 360, 1040, 50, [{ t: d.role, s: 32, c: C.muted }]),
  text(760, 450, 1040, 420, d.items.map((t) => ({ t, s: 36, c: C.strong, gap: 20, bullet: true })), {}),
  rect(760, 880, 1040, 90, { fill: C.tint, r: 16 }),
  text(790, 880, 980, 90, [{ t: d.foot, s: 28, c: C.strong }], { valign: 'middle' }),
];

L.agenda = (d, n) => {
  const e = head(d, n);
  const y0 = 270, h = 120, gap = 18;
  d.rows.forEach((r, i) => {
    const y = y0 + i * (h + gap);
    e.push(rect(120, y, 1680, h, { fill: r.on ? C.tint : C.surface, r: 18 }));
    e.push(text(150, y, 140, h, [{ t: r.no, s: 44, b: true, c: C.accent }], { valign: 'middle' }));
    e.push(text(300, y, 760, h, [{ t: r.t, s: 36, b: true, c: C.ink }], { valign: 'middle' }));
    e.push(text(1060, y, 560, h, [{ t: r.d, s: 28, c: C.strong }], { valign: 'middle' }));
    e.push(text(1640, y, 130, h, [{ t: r.time, s: 30, b: true, c: C.muted, align: 'right' }], { valign: 'middle' }));
  });
  return e;
};

L.bullets = (d, n) => {
  const e = head(d, n);
  let y = 270;
  if (d.lead) { e.push(text(120, y, 1680, 120, [{ t: d.lead, s: 34, c: C.strong, lh: 1.45 }])); y += 140; }
  const w = d.side ? 1000 : 1680;
  e.push(text(120, y, w, 960 - y, d.bullets.map((t) => ({ t, s: d.fs || 40, c: C.body, gap: 24, bullet: true, lh: 1.4 }))));
  if (d.side) e.push(...ph(1200, 290, 600, 640, d.side));
  return e;
};

L.cards = (d, n) => {
  const e = head(d, n);
  let y = 270;
  if (d.lead) { e.push(text(120, y, 1680, 100, [{ t: d.lead, s: 32, c: C.strong, lh: 1.45 }])); y += 120; }
  const k = d.cards.length, gap = 24, w = (1680 - gap * (k - 1)) / k, h = 960 - y;
  d.cards.forEach((c, i) => {
    const x = 120 + i * (w + gap);
    e.push(rect(x, y, w, h, { fill: c.on ? C.tint : C.surface, r: 20 }));
    e.push(text(x + 36, y + 34, w - 72, 36, [{ t: c.tag, s: 24, b: true, c: c.on ? C.accent : C.muted }]));
    e.push(text(x + 36, y + 80, w - 72, 130, [{ t: c.title, s: 38, b: true, c: C.ink, lh: 1.3 }]));
    e.push(text(x + 36, y + 220, w - 72, h - 250, c.body.map((t) => ({ t, s: d.fs || 29, c: C.strong, gap: 14, bullet: true, lh: 1.4 })), {}));
  });
  return e;
};

L.table = (d, n) => {
  const e = head(d, n);
  let y = 270;
  if (d.lead) { e.push(text(120, y, 1680, 100, [{ t: d.lead, s: 32, c: C.strong, lh: 1.45 }])); y += 110; }
  const ws = d.widths, tot = ws.reduce((a, b) => a + b, 0);
  const W = ws.map((v) => (v / tot) * 1680);
  const xs = W.map((_, i) => 120 + W.slice(0, i).reduce((a, b) => a + b, 0));
  d.cols.forEach((c, i) => e.push(text(xs[i] + 4, y, W[i] - 16, 44, [{ t: c, s: 26, b: true, c: i === d.hl ? C.accent : C.strong }], { valign: 'middle' })));
  e.push(rect(120, y + 50, 1680, 3, { fill: C.strong }));
  const rh = (960 - y - 60) / d.rows.length;
  d.rows.forEach((r, ri) => {
    const yy = y + 60 + ri * rh;
    if (d.hl != null) e.push(rect(xs[d.hl] - 12, yy + 6, W[d.hl] - 8, rh - 12, { fill: C.tint, r: 14 }));
    r.forEach((c, i) => e.push(text(xs[i] + 4, yy, W[i] - 24, rh, [{ t: c, s: d.fs || 30, b: i === 0, c: i === 0 ? C.ink : C.body, lh: 1.35 }], { valign: 'middle' })));
    if (ri < d.rows.length - 1) e.push(rect(120, yy + rh - 1, 1680, 2, { fill: C.line }));
  });
  return e;
};

L.compare = (d, n) => {
  const e = head(d, n);
  let y = 270;
  if (d.lead) { e.push(text(120, y, 1680, 100, [{ t: d.lead, s: 32, c: C.strong, lh: 1.45 }])); y += 110; }
  const foot = d.foot ? 130 : 0, h = 960 - y - foot - (d.foot ? 20 : 0), w = 828;
  [[d.left, 120, false], [d.right, 120 + w + 24, true]].forEach(([col, x, on]) => {
    e.push(rect(x, y, w, h, { fill: on ? C.tint : C.surface, r: 20 }));
    e.push(rect(x, y, w, 84, { fill: on ? C.accent : C.strong, r: 20 }));
    e.push(rect(x, y + 50, w, 34, { fill: on ? C.accent : C.strong }));
    e.push(text(x + 36, y, w - 72, 84, [{ t: col.head, s: 36, b: true, c: '#fff' }], { valign: 'middle' }));
    e.push(text(x + 36, y + 112, w - 72, h - 136, col.items.map((t) => ({ t, s: d.fs || 32, c: C.body, gap: 18, bullet: true, lh: 1.4 })), {}));
  });
  if (d.foot) {
    const fy = 960 - foot;
    e.push(rect(120, fy, 1680, foot, { fill: C.surface, r: 20 }));
    e.push(text(160, fy, 1600, foot, [{ t: d.foot, s: 32, b: true, c: C.ink, lh: 1.4 }], { valign: 'middle' }));
  }
  return e;
};

L.timeline = (d, n) => {
  const e = head(d, n);
  let y = 270;
  if (d.lead) { e.push(text(120, y, 1680, 100, [{ t: d.lead, s: 32, c: C.strong, lh: 1.45 }])); y += 100; }
  const k = d.steps.length, gap = 20, w = (1680 - gap * (k - 1)) / k;
  const ly = y + 70;
  e.push(rect(120, ly, 1680, 4, { fill: C.line }));
  d.steps.forEach((s, i) => {
    const x = 120 + i * (w + gap);
    const on = i === k - 1;
    e.push(text(x, y - 6, w, 56, [{ t: s.when, s: 30, b: true, c: on ? C.accent : C.strong }], { valign: 'middle' }));
    e.push(rect(x, ly - 10, 24, 24, { fill: on ? C.accent : C.strong, r: 12 }));
    e.push(rect(x, ly + 50, w, 960 - ly - 50 - (d.foot ? 150 : 0), { fill: on ? C.tint : C.surface, r: 18 }));
    e.push(text(x + 24, ly + 76, w - 48, 110, [{ t: s.title, s: 32, b: true, c: C.ink, lh: 1.3 }]));
    e.push(text(x + 24, ly + 190, w - 48, 500, [{ t: s.desc, s: 26, c: C.strong, lh: 1.5 }]));
  });
  if (d.foot) {
    e.push(rect(120, 830, 1680, 130, { fill: C.tint, r: 20 }));
    e.push(text(160, 830, 1600, 130, [{ t: d.foot, s: 30, b: true, c: C.ink, lh: 1.4 }], { valign: 'middle' }));
  }
  return e;
};

L.flow = (d, n) => {
  const e = head(d, n);
  let y = 270;
  if (d.lead) { e.push(text(120, y, 1680, 100, [{ t: d.lead, s: 32, c: C.strong, lh: 1.45 }])); y += 130; }
  const k = d.steps.length, gap = 16, w = (1680 - gap * (k - 1)) / k, h = 250;
  d.steps.forEach((s, i) => {
    const x = 120 + i * (w + gap), on = d.on?.includes(i);
    e.push(rect(x, y, w, h, { fill: on ? C.accent : C.surface, r: 18 }));
    e.push(text(x + 20, y + 22, w - 40, 36, [{ t: String(i + 1).padStart(2, '0'), s: 24, b: true, c: on ? '#F6B8A8' : C.muted }]));
    e.push(text(x + 20, y + 66, w - 40, 90, [{ t: s.t, s: 32, b: true, c: on ? '#fff' : C.ink, lh: 1.25 }]));
    e.push(text(x + 20, y + 150, w - 40, 90, [{ t: s.d, s: 22, c: on ? '#FCECE9' : C.strong, lh: 1.35 }]));
  });
  if (d.note) {
    const ny = y + h + 50;
    e.push(rect(120, ny, 1680, 960 - ny, { fill: C.tint, r: 20 }));
    e.push(text(170, ny, 1580, 960 - ny, d.note.map((t) => ({ t, s: 32, c: C.strong, lh: 1.45, gap: 12 })), { valign: 'middle' }));
  }
  return e;
};

// 이미지 자리(비워 둔 곳) 모음
L.gallery = (d, n) => {
  const e = head(d, n);
  let y = 270;
  if (d.lead) { e.push(text(120, y, 1680, 80, [{ t: d.lead, s: 32, c: C.strong, lh: 1.45 }])); y += 100; }
  const cols = d.cols, rows = Math.ceil(d.tiles.length / cols), gap = 24, cap = 64;
  const w = (1680 - gap * (cols - 1)) / cols, h = (960 - y - (rows - 1) * gap) / rows - cap;
  d.tiles.forEach((t, i) => {
    const x = 120 + (i % cols) * (w + gap), yy = y + Math.floor(i / cols) * (h + cap + gap);
    e.push(...ph(x, yy, w, h, t.ph || '이미지 넣기'));
    e.push(text(x, yy + h + 8, w, cap - 8, [{ t: t.cap, s: 28, b: true, c: C.ink, align: 'center' }], { valign: 'middle' }));
  });
  return e;
};

L.quiz = (d, n) => {
  const e = [
    rect(0, 0, 1920, 1080, { fill: C.surface }),
    ...head({ sec: d.sec || 'QUIZ', title: '' }, n),
    text(120, 170, 1680, 280, [{ t: d.q, s: 56, b: true, c: C.ink, lh: 1.3 }]),
  ];
  const k = d.options.length, gap = 24, y = 500, h = 340;
  const w = (1680 - gap * (k - 1)) / k;
  d.options.forEach((o, i) => {
    const x = 120 + i * (w + gap);
    e.push(rect(x, y, w, h, { fill: '#fff', line: C.line, r: 22 }));
    e.push(rect(x + 30, y + 30, 64, 64, { fill: C.accent, r: 32 }));
    e.push(text(x + 30, y + 30, 64, 64, [{ t: 'ABCD'[i], s: 34, b: true, c: '#fff', align: 'center' }], { valign: 'middle' }));
    e.push(text(x + 30, y + 120, w - 60, h - 140, [{ t: o, s: 34, b: true, c: C.strong, lh: 1.35 }]));
  });
  if (d.hint) e.push(text(120, 890, 1680, 60, [{ t: d.hint, s: 28, c: C.muted }]));
  return e;
};

L.message = (d, n) => {
  const e = [
    ...head({ sec: d.sec, title: '' }, n),
    rect(120, 330, 8, 420, { fill: C.accent }),
    text(180, 300, 1600, 480, d.lines.map((t) => ({ t, s: d.fs || 64, b: true, c: C.ink, lh: 1.35, gap: 18 })), { valign: 'middle' }),
  ];
  if (d.sub) e.push(text(180, 800, 1600, 140, [{ t: d.sub, s: 32, c: C.strong, lh: 1.5 }]));
  return e;
};

// 기간 막대 비교 (예: 1개월 → 3일)
L.bars = (d, n) => {
  const e = head(d, n);
  e.push(text(120, 270, 1680, 100, [{ t: d.lead, s: 32, c: C.strong, lh: 1.45 }]));
  const max = Math.max(...d.bars.map((b) => b.v)), x0 = 520, W = 1180;
  d.bars.forEach((b, i) => {
    const y = 420 + i * 190;
    e.push(text(120, y, 380, 120, [{ t: b.name, s: 38, b: true, c: C.ink }, { t: b.sub, s: 26, c: C.muted }], { valign: 'middle' }));
    const w = Math.max(70, (b.v / max) * W);
    e.push(rect(x0, y + 10, w, 100, { fill: b.on ? C.accent : '#B9BCC3', r: 14 }));
    e.push(text(x0 + 24, y + 10, Math.max(w - 24, 400), 100, [{ t: b.label, s: 40, b: true, c: b.on ? '#fff' : C.ink }], { valign: 'middle' }));
  });
  e.push(rect(120, 830, 1680, 130, { fill: C.tint, r: 20 }));
  e.push(text(160, 830, 1600, 130, [{ t: d.foot, s: 32, b: true, c: C.ink, lh: 1.4 }], { valign: 'middle' }));
  return e;
};

// 큰 숫자 + 설명
L.stat = (d, n) => {
  const e = head(d, n);
  e.push(rect(120, 270, 640, 690, { fill: C.accent, r: 24 }));
  e.push(text(120, 330, 640, 330, [{ t: d.big, s: 250, b: true, c: '#fff', align: 'center' }], { valign: 'middle' }));
  e.push(text(120, 660, 640, 100, [{ t: d.unit, s: 44, b: true, c: '#fff', align: 'center' }], { valign: 'middle' }));
  e.push(text(120, 780, 640, 140, [{ t: d.cap, s: 28, c: '#FCECE9', align: 'center', lh: 1.4 }], { valign: 'top' }));
  e.push(text(820, 270, 980, 330, d.bullets.map((t) => ({ t, s: 36, c: C.body, gap: 22, bullet: true })), {}));
  e.push(...ph(820, 620, 980, 340, d.ph));
  return e;
};

L.closing = (d) => [
  rect(0, 0, 1920, 1080, { fill: C.accent }),
  img(140, 110, 172, 64, A('로고-woori-white.png'), { contain: true }),
  text(140, 360, 1640, 200, [{ t: d.title, s: 120, b: true, c: '#fff' }], { valign: 'middle' }),
  text(140, 580, 1640, 200, d.lines.map((t) => ({ t, s: 38, c: '#FCECE9', lh: 1.5, gap: 8 })), {}),
  text(140, 960, 1640, 40, [{ t: d.meta, s: 28, c: '#F6B8A8' }]),
];

export function build(slideDefs) {
  return slideDefs.map((d, i) => {
    const els = L[d.layout](d, i + 1);
    const dark = ['cover', 'section', 'closing'].includes(d.layout);
    return { els, notes: d.notes, bg: d.layout === 'quiz' ? C.surface : '#fff', dark };
  });
}
