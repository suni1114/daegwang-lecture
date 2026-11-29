import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { toHtml, toPptx } from './engine.mjs';
import { build } from './layouts.mjs';
import { SLIDES, META } from './slides.mjs';

const outDir = path.resolve(import.meta.dirname, '..');
const base = '1교시-서승미-강의자료';
const slides = build(SLIDES);
const root = { outDir, title: META.title, author: META.author };

fs.writeFileSync(path.join(outDir, base + '.html'), toHtml(slides, root));
await toPptx(slides, path.join(outDir, base + '.pptx'), root);

const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const html = path.join(outDir, base + '.html');
execFileSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${path.join(outDir, base + '.pdf')}`, '--virtual-time-budget=5000', 'file:///' + html.split(path.sep).join('/')], { stdio: 'inherit' });
console.log('slides:', slides.length);
