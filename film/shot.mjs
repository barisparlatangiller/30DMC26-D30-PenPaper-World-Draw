import { createRequire } from 'module'; const { chromium } = createRequire('/home/claude/d15/')('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = '/home/claude/d30/docs', types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; fs.readFile(path.join(root, u), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(8991);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8991/'); await p.waitForFunction(() => window.__ready);
const box = await p.locator('#ink').boundingBox(); const sc = box.width / 2000;
const ring = await p.evaluate(() => APP.WORLD.rings[1]);
for (const tool of ['pen']) { await p.click(`[data-t=${tool}]`); await p.mouse.move(box.x + ring[0][0] * sc, box.y + ring[0][1] * sc); await p.mouse.down();
  for (const [x, y] of ring) await p.mouse.move(box.x + x * sc + 2, box.y + y * sc + 1, { steps: 2 }); await p.mouse.up(); }
await p.click('[data-t=pencil]'); const r0 = await p.evaluate(() => APP.WORLD.rings[0]); await p.mouse.move(box.x + r0[0][0] * sc, box.y + r0[0][1] * sc); await p.mouse.down();
for (const [x, y] of r0.slice(0, 260)) await p.mouse.move(box.x + x * sc, box.y + y * sc, { steps: 2 }); await p.mouse.up();
await p.click('[data-t=text]'); await p.mouse.click(box.x + 300 * sc, box.y + 560 * sc); await p.keyboard.type('Pacific Ocean'); await p.keyboard.press('Enter');
await p.waitForTimeout(500); await p.screenshot({ path: 'out/site.jpg', type: 'jpeg' });
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); await p.screenshot({ path: 'out/mobile.jpg', type: 'jpeg' });
await b.close(); srv.close();
