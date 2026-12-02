/* Shared runtime for the course pages: MathJax config, iridescent palette,
   hero backdrop loop, canvas sizing, plot axes and the three-question quiz.
   Load this file before the MathJax script. */
window.MathJax = {
  tex: { inlineMath: [["\\(", "\\)"]], displayMath: [["\\[", "\\]"]] },
  svg: { fontCache: "global" },
  options: { enableMenu: false }
};

window.Curso = (() => {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Iridescent palette: sage -> amber -> oxblood, u in [0, 1]. Media only. */
  const STOPS = [[160, 224, 171], [255, 172, 46], [165, 45, 37]];
  function iri(u) {
    u = Math.min(1, Math.max(0, u));
    const k = u < 0.5 ? 0 : 1, f = u < 0.5 ? u * 2 : (u - 0.5) * 2;
    const a = STOPS[k], b = STOPS[k + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }

  /* Hero backdrop. init(ctx, cssW, cssH) returns state; frame(ctx, state, tMs) draws one step. */
  function hero({ canvas, toggle, init, frame, interval = 66 }) {
    const ctx = canvas.getContext("2d");
    let state, running = !reduceMotion, visible = true, last = 0;
    const t0 = performance.now();
    function setup() {
      const r = canvas.getBoundingClientRect();
      state = init(ctx, Math.max(1, r.width), Math.max(1, r.height));
      frame(ctx, state, 0);
    }
    function sync() {
      if (!toggle) return;
      toggle.textContent = running ? "Pausar fondo" : "Animar fondo";
      toggle.setAttribute("aria-pressed", String(!running));
    }
    function loop(now) {
      if (running && visible && now - last > interval) { frame(ctx, state, now - t0); last = now; }
      requestAnimationFrame(loop);
    }
    if (toggle) toggle.addEventListener("click", () => { running = !running; sync(); });
    let timer;
    window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(setup, 200); });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
    setup(); sync(); requestAnimationFrame(loop);
  }

  /* Size a canvas to its CSS box at device resolution; returns drawing info. */
  function fit(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(160, r.width), h = Math.max(120, r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  /* Axes in the page's ink. xs/ys: {min, max, ticks:[...], label, fmt}. Returns mapping fns. */
  function axes(ctx, w, h, xs, ys, pad = { l: 44, r: 10, t: 10, b: 32 }) {
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const X = v => pad.l + (v - xs.min) / (xs.max - xs.min) * iw;
    const Y = v => pad.t + (1 - (v - ys.min) / (ys.max - ys.min)) * ih;
    ctx.clearRect(0, 0, w, h);
    ctx.font = "13px Inter, system-ui, sans-serif";
    ctx.lineWidth = 1;
    (ys.ticks || []).forEach(v => {
      ctx.strokeStyle = "#e4e4e4"; ctx.beginPath(); ctx.moveTo(pad.l, Math.round(Y(v)) + .5); ctx.lineTo(pad.l + iw, Math.round(Y(v)) + .5); ctx.stroke();
      ctx.fillStyle = "#6d6d6d"; ctx.textAlign = "right"; ctx.fillText((ys.fmt || String)(v), pad.l - 8, Y(v) + 4);
    });
    ctx.textAlign = "center";
    (xs.ticks || []).forEach(v => { ctx.fillStyle = "#6d6d6d"; ctx.fillText((xs.fmt || String)(v), X(v), h - 10); });
    ctx.strokeStyle = "#000"; ctx.beginPath();
    ctx.moveTo(pad.l + .5, pad.t); ctx.lineTo(pad.l + .5, pad.t + ih + .5); ctx.lineTo(pad.l + iw, pad.t + ih + .5); ctx.stroke();
    if (xs.label) { ctx.textAlign = "right"; ctx.fillStyle = "#6d6d6d"; ctx.fillText(xs.label, pad.l + iw, pad.t + ih - 8); }
    ctx.textAlign = "left";
    return { X, Y, iw, ih, pad };
  }

  /* Three-question quiz. items: [{q, opts:[4], a, why, src}] */
  function quiz(root, scoreEl, resetBtn, items) {
    const OK = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
    const NO = '<svg class="no" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    let answered = 0, correct = 0;
    const n = items.length;
    function score() { scoreEl.textContent = answered < n ? answered + " de " + n + " respondidas" : correct + " de " + n + " correctas"; }
    function build() {
      root.textContent = ""; answered = 0; correct = 0; score();
      items.forEach((item, qi) => {
        const fs = document.createElement("fieldset"); fs.className = "q";
        const lg = document.createElement("legend"); lg.textContent = item.q; fs.appendChild(lg);
        const opts = document.createElement("div"); opts.className = "opts";
        const fb = document.createElement("div"); fb.className = "feedback"; fb.setAttribute("aria-live", "polite");
        item.opts.forEach((txt, oi) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "opt";
          b.innerHTML = '<span class="k">' + "ABCD"[oi] + "</span><span></span>" + (oi === item.a ? OK : NO);
          b.children[1].textContent = txt;
          b.addEventListener("click", () => {
            opts.querySelectorAll(".opt").forEach((x, k) => {
              x.disabled = true;
              x.classList.add(k === item.a ? "right" : k === oi ? "wrong" : "dim");
            });
            const ok = oi === item.a;
            answered++; if (ok) correct++; score();
            fb.innerHTML = "<p><b></b> </p><p class='src'></p>";
            fb.querySelector("b").textContent = ok ? "Correcto." : "No es esa. La correcta es la " + "ABCD"[item.a] + ".";
            fb.firstChild.appendChild(document.createTextNode(item.why));
            fb.lastChild.textContent = item.src;
            requestAnimationFrame(() => fb.classList.add("show"));
          });
          opts.appendChild(b);
        });
        fs.appendChild(opts); fs.appendChild(fb);
        root.appendChild(fs);
      });
    }
    resetBtn.addEventListener("click", build);
    build();
  }

  /* ln Γ(x) for x > 0 (Lanczos, g = 7). */
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1;
    let a = LG[0];
    const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }

  return { reduceMotion, iri, hero, fit, axes, quiz, lgamma };
})();
