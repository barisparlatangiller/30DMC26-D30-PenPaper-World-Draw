(async () => {
  const WORLD = await (await fetch("data/world.json")).json();
  const W = WORLD.W, H = WORLD.H;                      // logical paper size
  const sheet = document.getElementById("sheet"), gC = document.getElementById("guide"), iC = document.getElementById("ink");
  const g = gC.getContext("2d"), c = iC.getContext("2d"), lbl = document.getElementById("lbl");
  let tool = "pencil", items = [], cur = null, scale = 1, showGuide = true, DPR = Math.min(2, devicePixelRatio || 1);
  // seeded random so strokes redraw identically
  const rnd = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;

  function fit() {
    const d = document.getElementById("desk").getBoundingClientRect();
    scale = Math.min((d.width - 24) / W, (d.height - 12) / H);
    sheet.style.width = W * scale + "px"; sheet.style.height = H * scale + "px";
    for (const cv of [gC, iC]) { cv.width = Math.round(W * scale * DPR); cv.height = Math.round(H * scale * DPR); }
    drawGuide(); redraw();
  }
  // hand-drawn line through points (logical coords)
  function hand(ctx, pts, o) {
    const r = rnd(o.seed || 7), k = scale * DPR;
    for (let pass = 0; pass < (o.passes || 1); pass++) {
      ctx.beginPath(); const j = o.jit || 0;
      const P = pts.map(([x, y]) => [(x + (r() - .5) * j) * k, (y + (r() - .5) * j) * k]);
      ctx.moveTo(P[0][0], P[0][1]);
      for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; ctx.quadraticCurveTo(P[i][0], P[i][1], mx, my); }
      if (P.length > 1) ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
      ctx.lineWidth = (o.w || 2) * k * (0.85 + r() * 0.3); ctx.strokeStyle = o.col; ctx.globalAlpha = o.a ?? 1;
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function drawGuide() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, gC.width, gC.height); if (!showGuide) return;
    const k = scale * DPR; g.save(); g.scale(k, k); g.setLineDash([2, 5]); g.strokeStyle = "rgba(120,112,98,.35)"; g.lineWidth = 1.2; g.stroke(new Path2D(WORLD.sphere)); g.restore();
    WORLD.rings.forEach((r, i) => hand(g, r, { col: "#9c968a", w: 1.1, a: 0.32, jit: 1.2, seed: i + 3 }));
  }
  const STY = { pencil: { col: "#4a4844", w: 2.0, a: 0.78, passes: 2, jit: 0.9 }, pen: { col: "#141414", w: 2.6, a: 1, passes: 1, jit: 0.25 }, erase: { col: "#000", w: 26, a: 1, passes: 1 } };
  function drawItem(it) {
    if (it.t === "label") { const k = scale * DPR; c.save(); c.translate(it.x * k, it.y * k); c.rotate(it.rot || 0); c.font = `600 ${it.s * k}px Caveat`; c.fillStyle = "#1d1d1f"; c.globalAlpha = .9; c.fillText(it.text, 0, 0); c.restore(); return; }
    c.globalCompositeOperation = it.t === "erase" ? "destination-out" : "source-over";
    if (it.p.length === 1) it.p = [it.p[0], [it.p[0][0] + .5, it.p[0][1] + .5]];
    hand(c, it.p, { ...STY[it.t], seed: it.seed });
    c.globalCompositeOperation = "source-over";
  }
  function redraw() { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, iC.width, iC.height); items.forEach(drawItem); if (cur) drawItem(cur); }
  const save = () => { try { localStorage.setItem("d30-map", JSON.stringify(items)); } catch (e) {} };
  try { items = JSON.parse(localStorage.getItem("d30-map") || "[]"); } catch (e) { items = []; }
  const pt = e => { const r = iC.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };

  iC.addEventListener("pointerdown", e => {
    if (lbl.style.display === "block") commitLabel();
    if (tool === "text") return;
    iC.setPointerCapture(e.pointerId); cur = { t: tool, p: [pt(e)], seed: (Math.random() * 1e9) | 0 }; redraw();
  });
  iC.addEventListener("click", e => { if (tool === "text") openLabel(pt(e)); });
  iC.addEventListener("pointermove", e => { if (!cur) return; const p = pt(e), l = cur.p[cur.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1.6) { cur.p.push(p); redraw(); } });
  const end = () => { if (!cur) return; cur.p = cur.p.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]); items.push(cur); cur = null; redraw(); save(); };
  iC.addEventListener("pointerup", end); iC.addEventListener("pointercancel", end);

  let lblAt = null;
  function openLabel(p) { lblAt = p; lbl.value = ""; lbl.style.display = "block"; lbl.style.left = p[0] * scale + "px"; lbl.style.top = (p[1] * scale - 24) + "px"; lbl.style.fontSize = 30 * scale * 1.4 + "px"; lbl.focus(); }
  function commitLabel() { const t = lbl.value.trim(); lbl.style.display = "none"; if (t && lblAt) { items.push({ t: "label", text: t, x: lblAt[0], y: lblAt[1] + 10, s: 40, rot: (Math.random() - .5) * 0.06 }); redraw(); save(); } lblAt = null; }
  lbl.addEventListener("keydown", e => { if (e.key === "Enter") commitLabel(); if (e.key === "Escape") { lbl.style.display = "none"; lblAt = null; } e.stopPropagation(); });
  lbl.addEventListener("blur", () => setTimeout(() => { if (lbl.style.display === "block" && document.activeElement !== lbl && lbl.value.trim()) commitLabel(); }, 200));

  const setTool = t => { tool = t; document.querySelectorAll("#tools [data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === t)); document.body.className = document.body.className.replace(/\bt-\w+/g, "") + " t-" + t; };
  document.querySelectorAll("#tools [data-t]").forEach(b => b.onclick = () => setTool(b.dataset.t));
  const undo = () => { items.pop(); redraw(); save(); };
  document.getElementById("undo").onclick = undo;
  document.getElementById("guideBtn").onclick = e => { showGuide = !showGuide; e.currentTarget.classList.toggle("on", showGuide); drawGuide(); };
  document.getElementById("clear").onclick = () => { if (!items.length) return; if (confirmClear()) { items = []; redraw(); save(); } };
  let armed = 0; function confirmClear() { const b = document.getElementById("clear").querySelector("span"); if (Date.now() - armed < 2500) { b.textContent = "Clear"; return true; } armed = Date.now(); b.textContent = "Sure?"; setTimeout(() => b.textContent = "Clear", 2500); return false; }
  addEventListener("keydown", e => { if (e.target === lbl) return; if ((e.ctrlKey || e.metaKey) && e.key === "z") { undo(); e.preventDefault(); } else if (!e.ctrlKey && !e.metaKey) ({ p: "pencil", i: "pen", t: "text", e: "erase" })[e.key] && setTool(({ p: "pencil", i: "pen", t: "text", e: "erase" })[e.key]); });

  document.getElementById("save").onclick = () => {
    const out = document.createElement("canvas"), S = 1600 / W; out.width = 1600; out.height = Math.round(H * S) + 70; const o = out.getContext("2d");
    o.fillStyle = "#fffefb"; o.fillRect(0, 0, out.width, out.height);
    o.drawImage(iC, 0, 0, out.width, Math.round(H * S));
    o.fillStyle = "#8a857c"; o.font = "400 26px Kalam"; o.fillText("The World in Pen & Paper · #30DayMapChallenge Day 30", 30, out.height - 26);
    const a = document.createElement("a"); a.download = "my_world_map.png"; a.href = out.toDataURL("image/png"); a.click();
  };
  setTool("pencil"); addEventListener("resize", fit); await Promise.all(["600 40px Caveat", "700 40px Caveat", "400 20px Kalam"].map(f => document.fonts.load(f).catch(() => 0))); fit();
  window.APP = { WORLD, hand, items: () => items, set: v => { items = v; redraw(); }, redraw, drawGuide, setGuide: v => { showGuide = v; drawGuide(); }, ctx: c, get scale() { return scale; }, DPR };
  window.__ready = true;
})();
