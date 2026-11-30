(() => {
  document.body.classList.add("film"); window.dispatchEvent(new Event("resize"));
  const A = APP, R = A.WORLD.rings.filter(r => r.length > 8).slice(0, 34);
  const total = R.reduce((s, r) => s + r.length, 0);
  const fo = document.createElement("div"); fo.id = "fo"; document.body.appendChild(fo);
  fo.innerHTML = `<div class="top"><div class="eb">#30DayMapChallenge · Day 30 · Pen &amp; Paper</div><h1>The World in Pen &amp; Paper</h1><div class="sub">30 days, 30 maps. The last one is drawn by hand.</div></div>
   <svg id="pen" viewBox="0 0 64 64"><g transform="rotate(-38 32 32)"><rect x="27" y="2" width="10" height="44" rx="3" fill="#2e5f8a"/><rect x="27" y="10" width="10" height="5" fill="#c9a35a"/><path d="M27 46h10l-5 14z" fill="#e9dcc0"/><path d="M30.3 54h3.4L32 60z" fill="#141414"/></g></svg>
   <div class="bot" id="bot"><b>Your turn.</b><span>Draw the world from memory, or trace it.<br>Link in the post · all 30 maps in one collection</span></div>
   <div class="ft">Outline to trace: Natural Earth 1:110m · Barış Parlatangiller</div>`;
  const cl = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const LB = [["Pacific Ocean", 110, 610, 12.2], ["Atlantic", 700, 560, 12.7], ["Indian Ocean", 1280, 700, 13.2], ["Arctic Ocean", 820, 66, 13.7]];
  window.FILM = t => {
    const k = cl(t, 1.0, 11.2), n = Math.floor(Math.pow(k, 0.9) * total);
    const items = []; let left = n, tip = null;
    for (let i = 0; i < R.length && left > 1; i++) { const m = Math.min(R[i].length, left); items.push({ t: "pen", p: R[i].slice(0, m), seed: 11 + i }); if (m < R[i].length) tip = R[i][m - 1]; left -= m; }
    LB.forEach(([s, x, y, at]) => { if (t >= at) items.push({ t: "label", text: s.slice(0, Math.ceil(s.length * cl(t, at, at + 0.45))), x, y, s: 64, rot: -0.02 }); });
    A.set(items); A.setGuide(t < 11.5);
    const pen = document.getElementById("pen"), cv = document.getElementById("ink").getBoundingClientRect(), sc = cv.width / A.WORLD.W;
    if (tip && t < 11.2) { pen.style.opacity = 1; pen.style.left = cv.left + tip[0] * sc + "px"; pen.style.top = cv.top + tip[1] * sc + "px"; } else pen.style.opacity = 0;
    const b = cl(t, 14.6, 15.3); const bot = document.getElementById("bot"); bot.style.opacity = b; bot.style.transform = `translateY(${(1 - b) * 20}px)`;
  };
})();
