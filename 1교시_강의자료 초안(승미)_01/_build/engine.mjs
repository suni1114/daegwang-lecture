// 슬라이드를 "절대 좌표 요소 목록"으로 만들고, 같은 목록을 HTML과 PPTX로 그린다.
// 좌표는 1920×1080 px 기준. (PPTX: 144px = 1인치, 1px = 0.5pt)
import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';

export const C = {
  accent: '#DE4422', tint: '#FCECE9', ink: '#171719', strong: '#333438', body: '#2E2F33',
  muted: '#70737C', surface: '#F7F7F8', line: '#DADBDE', white: '#FFFFFF',
};
export const FONT = 'Malgun Gothic';
const PX = 144; // px per inch

/* ---------- 요소 만들기 ---------- */
export const rect = (x, y, w, h, o = {}) => ({ k: 'rect', x, y, w, h, ...o });
export const img = (x, y, w, h, src, o = {}) => ({ k: 'img', x, y, w, h, src, ...o });
export const text = (x, y, w, h, paras, o = {}) => ({ k: 'text', x, y, w, h, paras: Array.isArray(paras) ? paras : [paras], ...o });
// 비어 있는 자리(사진·내용). 나중에 직접 채우는 곳
export const ph = (x, y, w, h, label) => [
  rect(x, y, w, h, { fill: C.tint, line: C.accent, dash: true, r: 16 }),
  text(x + 20, y, w - 40, h, [{ t: label, s: 26, c: C.accent, align: 'center' }], { valign: 'middle' }),
];

// 문단: 문자열 또는 {t, s, b, c, align, gap, bullet}
// 문자열 안의 표시: **굵게**  [[강조색]]  {{비워 둔 곳}}
export function runs(str, base = {}) {
  const out = [];
  const re = /(\*\*.+?\*\*|\[\[.+?\]\]|\{\{.+?\}\})/g;
  let last = 0, m;
  while ((m = re.exec(str))) {
    if (m.index > last) out.push({ t: str.slice(last, m.index), ...base });
    const tok = m[0];
    if (tok.startsWith('**')) out.push({ t: tok.slice(2, -2), ...base, b: true });
    else if (tok.startsWith('[[')) out.push({ t: tok.slice(2, -2), ...base, b: true, c: C.accent });
    else out.push({ t: tok.slice(2, -2), ...base, blank: true });
    last = m.index + tok.length;
  }
  if (last < str.length) out.push({ t: str.slice(last), ...base });
  return out;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const hex = (c) => { c = c.replace('#', ''); return c.length === 3 ? c.split('').map((x) => x + x).join('') : c; };

/* ---------- HTML ---------- */
function htmlEl(e, root) {
  const pos = `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;`;
  if (e.k === 'rect') {
    const st = [pos];
    if (e.fill) st.push(`background:${e.fill};`);
    if (e.line) st.push(`border:${e.lw || 2}px ${e.dash ? 'dashed' : 'solid'} ${e.line};`);
    if (e.r) st.push(`border-radius:${e.r}px;`);
    return `<div class="el" style="${st.join('')}"></div>`;
  }
  if (e.k === 'img') {
    const rel = path.relative(root.outDir, e.src).split(path.sep).join('/');
    return `<img class="el" style="${pos}object-fit:${e.contain ? 'contain' : 'cover'};" src="${encodeURI(rel)}" alt="">`;
  }
  const va = { top: 'flex-start', middle: 'center', bottom: 'flex-end' }[e.valign || 'top'];
  const ps = e.paras.map((p0) => {
    const p = typeof p0 === 'string' ? { t: p0 } : p0;
    const s = p.s || e.s || 32, c = p.c || e.c || C.body, b = p.b ?? e.b ?? false;
    const lh = p.lh || e.lh || 1.4;
    const rs = runs(p.t, { }).map((r) => {
      const st = [];
      if (r.b || b) st.push('font-weight:700');
      if (r.c) st.push(`color:${r.c}`);
      if (r.blank) st.push(`color:${C.accent}`, `background:${C.tint}`, 'border-radius:6px', 'padding:0 8px');
      return `<span${st.length ? ` style="${st.join(';')}"` : ''}>${esc(r.t)}</span>`;
    }).join('');
    const st = [`font-size:${s}px`, `color:${c}`, `line-height:${lh}`, `text-align:${p.align || e.align || 'left'}`,
      `margin:0 0 ${p.gap ?? e.gap ?? 0}px`, 'white-space:pre-line'];
    if (b) st.push('font-weight:700');
    if (p.bullet || e.bullet) st.push(`padding-left:${Math.round(s * 0.85)}px`, 'position:relative');
    const dot = p.bullet || e.bullet ? `<i class="dot" style="font-size:${s}px;color:${p.bc || e.bc || C.accent}">•</i>` : '';
    return `<p style="${st.join(';')}">${dot}${rs}</p>`;
  }).join('');
  return `<div class="el tx" style="${pos}justify-content:${va};">${ps}</div>`;
}

export function toHtml(slides, root) {
  const secs = slides.map((s, i) => {
    const els = s.els.map((e) => htmlEl(e, root)).join('\n');
    const notes = esc(s.notes || '').replace(/\n/g, '<br>');
    return `<section class="slide" data-i="${i}" style="background:${s.bg || '#fff'}">\n${els}\n<aside class="notes">${notes}</aside>\n</section>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(root.title)}</title>
<style>
  @page{size:1920px 1080px;margin:0}
  *{box-sizing:border-box}
  html,body{margin:0;height:100%;background:#16171A;overflow:hidden}
  body{font-family:"${FONT}","Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif;color:${C.body}}
  #stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
  #wrap{position:relative;width:1920px;height:1080px;transform-origin:center center}
  .slide{position:absolute;inset:0;width:1920px;height:1080px;overflow:hidden;display:none;
    word-break:keep-all;overflow-wrap:break-word;line-break:strict;letter-spacing:-.005em}
  .slide.on{display:block}
  .el{position:absolute}
  .tx{display:flex;flex-direction:column}
  .tx p:last-child{margin-bottom:0}
  .dot{position:absolute;left:0;font-style:normal;line-height:inherit}
  .notes{display:none}
  #panel{position:fixed;left:0;right:0;bottom:0;max-height:34vh;overflow:auto;background:rgba(20,20,22,.94);color:#fff;
    padding:18px 28px;font-size:20px;line-height:1.6;display:none;z-index:9}
  #panel.on{display:block}
  #hud{position:fixed;right:12px;top:10px;color:#cfd1d6;background:rgba(22,23,26,.78);padding:4px 10px;border-radius:8px;font-size:14px;z-index:9;user-select:none;opacity:.0;transition:opacity .2s}body:hover #hud{opacity:1}
  #hud b{color:#fff}
  @media print{
    html,body{height:auto;overflow:visible;background:#fff}
    #stage{position:static;display:block}
    #wrap{transform:none!important;width:auto;height:auto}
    .slide{display:block!important;position:relative;break-after:page;page-break-after:always}
    #panel,#hud{display:none!important}
  }
</style>
</head>
<body>
<div id="stage"><div id="wrap">
${secs}
</div></div>
<div id="hud"><b id="no">1</b> / ${slides.length} · ←→ 이동 · F 전체화면 · N 발표자 노트</div>
<div id="panel"></div>
<script>
(function(){
  var S=[].slice.call(document.querySelectorAll('.slide')),i=0,wrap=document.getElementById('wrap'),panel=document.getElementById('panel');
  function fit(){var s=Math.min(innerWidth/1920,innerHeight/1080);wrap.style.transform='scale('+s+')';}
  function go(n){i=Math.max(0,Math.min(S.length-1,n));S.forEach(function(e,k){e.classList.toggle('on',k===i)});
    document.getElementById('no').textContent=i+1;panel.innerHTML=S[i].querySelector('.notes').innerHTML;
    try{history.replaceState(null,'','#'+(i+1))}catch(e){}}
  addEventListener('resize',fit);
  addEventListener('keydown',function(e){
    if(['ArrowRight','PageDown',' ','Enter'].indexOf(e.key)>-1){go(i+1);e.preventDefault()}
    else if(['ArrowLeft','PageUp','Backspace'].indexOf(e.key)>-1){go(i-1);e.preventDefault()}
    else if(e.key==='Home')go(0);else if(e.key==='End')go(S.length-1);
    else if(e.key==='n'||e.key==='N')panel.classList.toggle('on');
    else if(e.key==='f'||e.key==='F'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}
  });
  document.getElementById('stage').addEventListener('click',function(e){go(e.clientX>innerWidth/2?i+1:i-1)});
  fit();go((parseInt(location.hash.slice(1),10)||1)-1);
})();
</script>
</body>
</html>`;
}

/* ---------- PPTX ---------- */
function addPptEl(sl, pptx, e) {
  const X = (v) => v / PX;
  if (e.k === 'rect') {
    const o = { x: X(e.x), y: X(e.y), w: X(e.w), h: X(e.h) };
    if (e.fill) o.fill = { color: hex(e.fill) }; else o.fill = { type: 'none' };
    if (e.line) o.line = { color: hex(e.line), width: (e.lw || 2) * 0.5, dashType: e.dash ? 'dash' : 'solid' };
    else o.line = { type: 'none' };
    if (e.r) { o.rectRadius = X(Math.min(e.r, e.h / 2, e.w / 2)); sl.addShape(pptx.ShapeType.roundRect, o); }
    else sl.addShape(pptx.ShapeType.rect, o);
    return;
  }
  if (e.k === 'img') {
    const o = { path: e.src, x: X(e.x), y: X(e.y), w: X(e.w), h: X(e.h) };
    if (!e.contain) o.sizing = { type: 'cover', w: X(e.w), h: X(e.h) };
    sl.addImage(o);
    return;
  }
  const arr = [];
  e.paras.forEach((p0, pi) => {
    const p = typeof p0 === 'string' ? { t: p0 } : p0;
    const s = p.s || e.s || 32, c = p.c || e.c || C.body, b = p.b ?? e.b ?? false;
    const lh = p.lh || e.lh || 1.4;
    const bullet = p.bullet || e.bullet;
    const para = {
      align: p.align || e.align || 'left',
      paraSpaceAfter: (p.gap ?? e.gap ?? 0) * 0.5,
      lineSpacingMultiple: lh / 1.33,
      ...(bullet ? { bullet: { indent: Math.round(s * 0.85 * 0.5) } } : {}),
    };
    const rs = runs(p.t, {});
    rs.forEach((r, ri) => {
      const o = { ...para, fontFace: FONT, fontSize: s * 0.5, bold: !!(r.b || b), color: hex(r.c || c) };
      if (r.blank) { o.color = hex(C.accent); o.highlight = hex(C.tint); }
      if (ri === rs.length - 1) o.breakLine = pi < e.paras.length - 1 || true;
      arr.push({ text: r.t, options: o });
    });
  });
  sl.addText(arr, {
    x: X(e.x), y: X(e.y), w: X(e.w), h: X(e.h), margin: 0, valign: e.valign || 'top',
    fontFace: FONT, wrap: true, fit: 'none',
  });
}

export async function toPptx(slides, file, root) {
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: 'W', width: 1920 / PX, height: 1080 / PX });
  pptx.layout = 'W';
  pptx.title = root.title;
  pptx.author = root.author;
  slides.forEach((s) => {
    const sl = pptx.addSlide();
    sl.background = { color: hex(s.bg || '#FFFFFF') };
    s.els.forEach((e) => addPptEl(sl, pptx, e));
    if (s.notes) sl.addNotes(s.notes);
  });
  await pptx.writeFile({ fileName: file });
}
