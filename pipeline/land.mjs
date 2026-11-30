import { createRequire } from 'module'; const req = createRequire('/home/claude/d22/');
const d3 = req('d3-geo'), topo = req('topojson-client'); import fs from 'fs';
const t = JSON.parse(fs.readFileSync('/home/claude/d22/node_modules/world-atlas/land-110m.json'));
const land = topo.feature(t, t.objects.land);
const W = 2000, H = 1040, pr = d3.geoNaturalEarth1().fitExtent([[40, 40], [W - 40, H - 40]], { type: 'Sphere' });
const rings = [];
for (const f of land.features) { const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) { const r = poly[0].map(p => pr(p)).filter(Boolean).map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    const a = Math.abs(d3.geoArea({ type: 'Polygon', coordinates: [poly[0]] })); if (r.length > 3 && a > 2e-5) { let seg = [r[0]]; for (let i = 1; i < r.length; i++) { if (Math.abs(r[i][0] - r[i - 1][0]) > 300 || (r[i][1] > H - 160 && r[i - 1][1] > H - 160 && a > 1)) { if (seg.length > 3) rings.push({ a, p: seg }); seg = []; } seg.push(r[i]); } if (seg.length > 3) rings.push({ a, p: seg }); } } }
rings.sort((x, y) => y.a - x.a);
const sph = d3.geoPath(pr)({ type: 'Sphere' });
fs.writeFileSync('docs/data/world.json', JSON.stringify({ W, H, sphere: sph, rings: rings.map(r => r.p) }));
console.log(rings.length, fs.statSync('docs/data/world.json').size);
