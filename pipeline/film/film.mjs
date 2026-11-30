import { createRequire } from 'module'; const { chromium } = createRequire('/home/claude/d15/')('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const FPS = 30, DUR = 18, NAME = 'day30_world_in_pen_and_paper';
const root = '/home/claude/d30/docs', types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; fs.readFile(path.join(root, u), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(8995);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8995/'); await p.waitForFunction(() => window.__ready);
await p.addStyleTag({ path: '/home/claude/d30/film/film.css' }); await p.addScriptTag({ path: '/home/claude/d30/film/film.js' }); await p.waitForTimeout(500);
const shot = async t => { await p.evaluate(t => FILM(t), t); return p.screenshot({ type: 'jpeg', quality: 92 }); };
const stills = (process.env.STILLS || '').split(',').filter(Boolean).map(Number);
if (stills.length) { for (const t of stills) fs.writeFileSync(`out/still_${t}.jpg`, await shot(t)); await b.close(); srv.close(); process.exit(0); }
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `out/${NAME}.tmp.mp4`]);
for (let n = 0; n < DUR * FPS; n++) { const buf = await shot(n / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.renameSync(`out/${NAME}.tmp.mp4`, `out/${NAME}.mp4`);
await b.close(); srv.close(); process.exit(0);
