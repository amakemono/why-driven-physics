/* ============================================================
   触って動かす図
   <figure class="sim" data-sim="名前"> … 名前に対応する部品がここにある
   色：位置 x=青 / 速度 v=橙 / 力 F=青緑（本文の数式と同じ）
   ============================================================ */
(function () {
  const TB = window.TB, { $, $$, el } = TB, D = document;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const { PI, cos, sin, exp, sqrt, abs, max, min, atan2 } = Math;
  const fx = (v, n = 2) => (Object.is(+v.toFixed(n), -0) ? 0 : v).toFixed(n).replace('-', '−');

  /* ---------- 色（CSSの色を読む） ---------- */
  const C = {};
  function colors() {
    const p = D.createElement('i'); p.style.cssText = 'position:absolute;visibility:hidden'; D.body.append(p);
    for (const k of ['x', 'v', 'a', 'ink', 'ink2', 'rule', 'grid', 'raise', 'soft', 'volt', 'shu', 'ng']) { p.style.color = `var(--${k})`; C[k] = getComputedStyle(p).color; }
    p.remove();
  }

  /* ---------- 描画 ---------- */
  class Plot {
    constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); }
    begin() {
      const r = min(devicePixelRatio || 1, 2), w = this.cv.clientWidth, h = this.cv.clientHeight;
      if (this.cv.width !== Math.round(w * r) || this.cv.height !== Math.round(h * r)) { this.cv.width = Math.round(w * r); this.cv.height = Math.round(h * r); }
      this.g.setTransform(r, 0, 0, r, 0, 0); this.g.clearRect(0, 0, w, h); this.w = w; this.h = h; return this;
    }
    view(x, y, w, h, xr, yr) { Object.assign(this, { vx: x, vy: y, vw: w, vh: h, xr, yr }); return this; }
    X(v) { return this.vx + (v - this.xr[0]) / (this.xr[1] - this.xr[0]) * this.vw; }
    Y(v) { return this.vy + this.vh - (v - this.yr[0]) / (this.yr[1] - this.yr[0]) * this.vh; }
    seg(x1, y1, x2, y2, c, w = 1) { const g = this.g; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    text(s, x, y, c = C.ink2, al = 'left', bl = 'alphabetic', f = '') { const g = this.g; g.font = `${f} 13px "BIZ UDPGothic","Hiragino Sans","Noto Sans JP",sans-serif`; g.fillStyle = c; g.textAlign = al; g.textBaseline = bl; g.fillText(s, x, y); }
    axes({ xt = [], yt = [], xl = '', yl = '', xf = String, yf = String, zero = false }) {
      for (const t of xt) { const x = this.X(t); this.seg(x, this.vy, x, this.vy + this.vh, C.grid); this.text(xf(t), x, this.vy + this.vh + 5, C.ink2, 'center', 'top'); }
      for (const t of yt) { const y = this.Y(t); this.seg(this.vx, y, this.vx + this.vw, y, C.grid); this.text(yf(t), this.vx - 6, y, C.ink2, 'right', 'middle'); }
      const y0 = zero ? this.Y(0) : this.vy + this.vh, x0 = zero === 'both' ? this.X(0) : this.vx;
      this.seg(this.vx, y0, this.vx + this.vw, y0, C.ink2); this.seg(x0, this.vy, x0, this.vy + this.vh, C.ink2);
      if (xl) this.text(xl, this.vx + this.vw, this.vy + this.vh + (xt.length ? 21 : 6), C.ink2, 'right', 'top');
      if (yl) this.text(yl, this.vx + 6, this.vy - 6, C.ink2, 'left', 'bottom');
    }
    path(pts, c, w = 2, dash = []) {
      const g = this.g; g.save(); g.beginPath(); g.rect(this.vx, this.vy - 2, this.vw, this.vh + 4); g.clip();
      g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.lineJoin = 'round'; g.beginPath();
      pts.forEach(([a, b], i) => i ? g.lineTo(this.X(a), this.Y(b)) : g.moveTo(this.X(a), this.Y(b))); g.stroke(); g.restore();
    }
    fn(f, a, b, c, w, dash, n = 240) { const p = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; p.push([t, f(t)]); } this.path(p, c, w, dash); }
    dot(px, py, r, c, ring = C.raise) { const g = this.g; g.beginPath(); g.arc(px, py, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2; g.strokeStyle = ring; g.stroke(); }
    ringdot(px, py, r, c) { const g = this.g; g.beginPath(); g.arc(px, py, r, 0, 7); g.fillStyle = C.raise; g.fill(); g.lineWidth = 2; g.strokeStyle = c; g.stroke(); }
    spring(x1, y1, x2, y2, c, n = 9, a = 8) {
      const g = this.g, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; g.strokeStyle = c; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x1, y1);
      const e = min(12, L * .12); g.lineTo(x1 + ux * e, y1 + uy * e);
      for (let i = 0; i < n * 2; i++) { const s = e + (L - 2 * e) * (i + .5) / (n * 2), k = i % 2 ? a : -a; g.lineTo(x1 + ux * s - uy * k, y1 + uy * s + ux * k); }
      g.lineTo(x2 - ux * e, y2 - uy * e); g.lineTo(x2, y2); g.stroke();
    }
    arrow(x1, y1, x2, y2, c, w = 2) {
      this.seg(x1, y1, x2, y2, c, w); const t = atan2(y2 - y1, x2 - x1), g = this.g; g.fillStyle = c; g.beginPath(); g.moveTo(x2, y2);
      g.lineTo(x2 - 10 * cos(t - .4), y2 - 10 * sin(t - .4)); g.lineTo(x2 - 10 * cos(t + .4), y2 - 10 * sin(t + .4)); g.fill();
    }
  }

  /* ---------- 組み立て ---------- */
  let uid = 0;
  function build(fig, n, two = true) {
    const stage = el(`<div class="stage${two && n > 1 ? ' two' : ''}"></div>`), ctls = el('<div class="ctls"></div>'), read = el('<p class="read" aria-live="off"></p>');
    const cvs = Array.from({ length: n }, () => { const c = D.createElement('canvas'); c.setAttribute('role', 'img'); stage.append(c); return c; });
    const cap = $('figcaption', fig); cap.after(stage, ctls, read);
    const name = $('b', cap)?.textContent || ''; cvs.forEach((c) => c.setAttribute('aria-label', name + '（図。数値は下の欄に表示）'));
    return { cvs, P: cvs.map((c) => new Plot(c)), ctls, read };
  }
  function slider(host, l, lo, hi, st, v, f, on) {
    const id = 'sl' + (++uid), lab = el(`<label for="${id}"><span>${l}<output for="${id}"></output></span><input type="range" id="${id}" min="${lo}" max="${hi}" step="${st}" value="${v}"></label>`);
    const i = $('input', lab), o = $('output', lab), upd = () => { o.textContent = f(+i.value); i.setAttribute('aria-valuetext', f(+i.value)); };
    i.oninput = () => { upd(); on(); }; upd(); host.append(lab);
    return { get v() { return +i.value; }, set v(x) { i.value = x; upd(); }, el: lab };
  }
  function buttons(host, list) {
    const b = el('<div class="btns"></div>'), bs = list.map(([t, f, cls]) => { const x = el(`<button class="btn ${cls || ''}"></button>`); x.textContent = t; x.onclick = () => f(x); b.append(x); return x; });
    host.append(b); return bs;
  }
  /* 画面に見えている間だけ動かす */
  function loop(cv, frame, on = !calm) {
    let vis = false, raf = 0, last = 0;
    const tick = (t) => { raf = 0; if (!on || !vis) return; const dt = min(.05, max(0, (t - last) / 1000)); last = t; frame(dt); raf = requestAnimationFrame(tick); };
    const kick = () => { if (!raf && on && vis) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const draw = () => frame(0);
    new IntersectionObserver((e) => { vis = e.at(-1).isIntersecting; if (vis) draw(); kick(); }).observe(cv);
    new ResizeObserver(draw).observe(cv);
    D.addEventListener('tb-theme', () => { colors(); draw(); });
    return { draw, get on() { return on; }, set(b) { on = b; draw(); kick(); }, toggle(b) { on = !on; if (b) b.textContent = on ? '止める' : '動かす'; kick(); }, label: () => on ? '止める' : '動かす' };
  }
  const drag = (cv, f, up = () => {}) => {
    cv.classList.add('drag'); let d = false; const go = (e) => { const r = cv.getBoundingClientRect(); f(e.clientX - r.left, e.clientY - r.top, e.type); };
    cv.addEventListener('pointerdown', (e) => { d = true; cv.setPointerCapture(e.pointerId); go(e); }); cv.addEventListener('pointermove', (e) => d && go(e));
    for (const e of ['pointerup', 'pointercancel']) cv.addEventListener(e, () => { if (d) { d = false; up(); } });
  };

  const S = TB.simDefs = {};

  /* ===== 1. 谷の底を放物線で近似する ===== */
  const pots = TB.pots = {
    pend: { n: '振り子', lo: -PI, U: (x) => 1 - cos(x), F: (x) => -sin(x), k: 1, xr: [-3.3, 3.3], yr: [0, 2.3], hi: 3, a: 1, xl: '角度 θ（rad）', tk: [-3, -2, -1, 0, 1, 2, 3], Tm: 16 },
    morse: { n: '分子の結合', lo: -5, U: (x) => (1 - exp(-x)) ** 2, F: (x) => -2 * (1 - exp(-x)) * exp(-x), k: 2, xr: [-1.3, 4], yr: [0, 1.5], hi: 2.6, a: .7, xl: 'つり合いからの伸び', tk: [-1, 0, 1, 2, 3], Tm: 16 },
    quart: { n: '平らな谷（x⁴）', lo: -4, U: (x) => x ** 4 / 4, F: (x) => -(x ** 3), k: 0, xr: [-2, 2], yr: [0, 1.8], hi: 1.6, a: 1, xl: '位置 x', tk: [-2, -1, 0, 1, 2], Tm: 30 }
  };
  TB.period = (p, A) => {          // 折り返し点の間の積分。x = 中点 + 半幅·sinφ と置いて端の発散を消す
    const E = p.U(A); let a = p.lo, b = 0; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; p.U(m) > E ? a = m : b = m; }
    const L = (a + b) / 2, c = (A + L) / 2, h = (A - L) / 2, N = 600; let s = 0;
    for (let i = 0; i < N; i++) { const q = -PI / 2 + PI * (i + .5) / N, x = c + h * sin(q); s += h * cos(q) / sqrt(max(1e-12, 2 * (E - p.U(x)))) * PI / N; }
    return 2 * s;
  };
  S.well = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); let p = pots.pend, x, v, t;
    const bs = buttons(ctls, Object.values(pots).map((q, i) => [q.n, (b) => { p = q; bs.forEach((z) => z.setAttribute('aria-pressed', z === b)); const inp = $('input', A.el); inp.max = q.hi; A.v = q.a; reset(); }]));
    bs[0].setAttribute('aria-pressed', 'true');
    const A = slider(ctls, '放す位置（振幅）', .05, 3, .05, 1, (v) => fx(v), () => reset());
    const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]);
    let curve = [];
    const reset = () => {
      x = A.v; v = 0; t = 0; curve = []; for (let i = 1; i <= 70; i++) { const a = p.hi * i / 70; curve.push([a, TB.period(p, a)]); }
      const T = TB.period(p, A.v), T0 = p.k ? 2 * PI / sqrt(p.k) : null;
      read.innerHTML = T0 ? `本当の周期 <b>${fx(T)}</b>、放物線で近似した周期 <b>${fx(T0)}</b>。近似のずれは <b>${fx((T / T0 - 1) * 100, 1)}%</b>` : `本当の周期 <b>${fx(T)}</b>。谷底の曲がりが0なので、放物線の近似そのものが作れない。振幅を小さくするほど周期は長くなる`;
      L?.draw();
    };
    const frame = (dt) => {
      const n = 8, h = dt * 1.6 / n; for (let i = 0; i < n; i++) { v += p.F(x) * h / 2; x += v * h; v += p.F(x) * h / 2; } t += dt * 1.6;
      const a = P[0].begin(); a.view(16, 26, a.w - 32, a.h - 70, p.xr, p.yr); a.axes({ xt: p.tk, xl: p.xl, yl: '' });
      if (p.k) a.fn((s) => p.k * s * s / 2, ...p.xr, C.x, 2, [6, 5]);
      a.fn(p.U, ...p.xr, C.ink, 2.5);
      const E = p.U(A.v); a.seg(a.vx, a.Y(E), a.vx + a.vw, a.Y(E), C.rule);
      a.text('本当のポテンシャル', a.vx + 4, 4, C.ink, 'left', 'top', '700'); if (p.k) a.text('放物線（破線）', a.vx + 140, 4, C.x, 'left', 'top', '700');
      if (p.k) { const g = A.v * cos(sqrt(p.k) * t); a.ringdot(a.X(g), a.Y(p.k * g * g / 2), 7, C.x); }
      a.dot(a.X(x), a.Y(p.U(x)), 8, C.ink);
      const b = P[1].begin(); b.view(34, 26, b.w - 50, b.h - 70, [0, p.hi], [0, p.Tm]);
      b.axes({ xt: [0, p.hi / 2, p.hi], yt: [0, p.Tm / 2, p.Tm], xf: (s) => fx(s, 1), xl: '振幅' });
      b.text('周期と振幅の関係', b.vx, 4, C.ink, 'left', 'top', '700');
      if (p.k) { const T0 = 2 * PI / sqrt(p.k); b.path([[0, T0], [p.hi, T0]], C.x, 2, [6, 5]); }
      b.path(curve, C.ink, 2.5); b.dot(b.X(A.v), b.Y(TB.period(p, A.v)), 6, C.ink);
    };
    const L = loop(cvs[0], frame); pb.textContent = L.label(); reset();
  };

  /* ===== ばねとおもりの実験（床の上） ===== 
     data-view="time"  … ストップウォッチで1往復の時間を測る
     data-view="force" … 力と速度の矢印を見ながら、式の上を動く点を追う */
  S.release = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), timeView = fig.dataset.view === 'time', LIM = 8;
    let k = 20, m = .5, t = 0, A = 4, held = true, tried = false, slow = false; const rec = new Map();   // 記録：条件 → (引いた長さ → 時間)
    const w = () => sqrt(k / m), T = () => 2 * PI / w(), x = () => held ? A : A * cos(w() * t), v = () => held ? 0 : -A * w() * sin(w() * t);   // x[cm] v[cm/s]
    const s = slider(ctls, '引く長さ', -LIM, LIM, .5, A, (q) => fx(q, 1) + ' cm', () => hold(s.v));
    const group = (list, get, set) => { const bs = buttons(ctls, list.map(([n, q]) => [n, () => { set(q); mk(); hold(A); }])), mk = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', list[i][1] === get())); mk(); };
    if (timeView) group([['軽いおもり', .5], ['重いおもり', 2]], () => m, (q) => m = q);
    group([['ふつうのばね', 20], ['固いばね', 40]], () => k, (q) => k = q);
    const [go, extra] = buttons(ctls, [['', () => held ? release() : hold(x()), 'main'], timeView ? ['記録を消す', () => { rec.clear(); info(); L.draw(); }] : ['ゆっくり見る', (b) => { slow = !slow; b.setAttribute('aria-pressed', slow); }]]);
    if (!timeView) extra.setAttribute('aria-pressed', 'false');
    const hold = (q) => { A = max(-LIM, min(LIM, Math.round(q * 2) / 2)); held = true; t = 0; s.v = A; go.textContent = '放す'; info(); L.set(false); };
    const release = () => { if (!A) { read.textContent = '自然の長さのままでは動き出さない。引くか押すかしてから放そう。'; return; } held = false; tried = true; t = 0; go.textContent = 'つかんで止める'; info(); L.set(true); };
    const key = () => `${m},${k}`;
    const info = () => {
      const f = -k * x() / 100;
      read.innerHTML = held ? `${A < 0 ? '押し込んだ' : '引いた'}長さ <b>${fx(abs(A), 1)} cm</b>${timeView ? '' : `　ばねの力 <b>${fx(abs(f))} N</b>${A ? `（${f < 0 ? '左向き' : '右向き'}）` : ''}`}　おもりを放すと動き出す`
        : `${A < 0 ? '押し込んだ' : '引いた'}長さ <b>${fx(abs(A), 1)} cm</b>　1往復の時間 <b>${t >= T() ? fx(T()) + ' 秒' : '測定中…'}</b>`;
    };
    const X = (a, q) => a.w * .54 + q * min((a.w * .54 - 66) / LIM, (a.w * .46 - 32) / LIM);
    const frame = (dt) => {
      if (!held) {
        const t0 = t; t += dt * (slow ? .2 : 1);
        if (t0 < T() && t >= T()) { if (!rec.has(key())) rec.set(key(), new Map()); rec.get(key()).set(abs(A), T()); info(); }
      }
      const a = P[0].begin(), g = a.g, fl = a.h - 70, q = x(), bx = X(a, q), x0 = X(a, 0), H = m > 1 ? 56 : 40;
      g.fillStyle = C.soft; g.fillRect(8, fl, a.w - 16, 8); a.seg(8, fl, a.w - 8, fl, C.ink2, 1.5); a.seg(14, fl - 84, 14, fl, C.ink, 5);
      g.save(); g.setLineDash([4, 4]); a.seg(x0, 74, x0, fl + 12, C.ink2, 1.2); g.restore(); a.text('自然の長さ', x0, 70, C.ink2, 'center', 'bottom');
      for (let c = -LIM; c <= LIM; c++) { const p = X(a, c), big = c % 4 === 0; a.seg(p, fl + 8, p, fl + (big ? 18 : 13), C.ink2); if (big) a.text(fx(c, 0), p, fl + 21, C.ink2, 'center', 'top'); }
      a.text('ずれ x（cm）', a.w - 10, fl + 40, C.x, 'right', 'top', '700');
      a.spring(14, fl - 21, bx - H / 2, fl - 21, C.ink2, 9, k > 20 ? 11 : 8);
      g.fillStyle = C.x; g.beginPath(); g.roundRect(bx - H / 2, fl - H - 1, H, H, 5); g.fill();
      if (timeView) { a.text('ストップウォッチ', 14, 8, C.ink2, 'left', 'top'); g.font = '700 26px "BIZ UDPGothic","Hiragino Sans","Noto Sans JP",sans-serif'; g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(fx(min(t, T())) + ' 秒', 14, 26); if (t >= T()) a.text('1往復', 118, 36, C.ink2, 'left', 'top'); }
      else {
        const F = -k * q / 100 * 46, V = v() * .9; if (abs(F) > 5) a.arrow(bx, fl - H - 14, bx + F, fl - H - 14, C.a, 3.5); if (abs(V) > 6) a.arrow(bx, fl - H - 34, bx + V, fl - H - 34, C.v, 3);
        a.text('ばねの力', 14, 8, C.a, 'left', 'top', '700'); a.text('速度', 84, 8, C.v, 'left', 'top', '700');
      }
      if (!tried) a.text('つまんで動かし、放す', bx, fl - H - (timeView ? 10 : 46), C.ink, 'center', 'bottom', '700');
      const b = P[1].begin();
      if (timeView) {
        b.view(34, 26, b.w - 50, b.h - 74, [0, 8.6], [0, 2.4]); b.axes({ xt: [0, 2, 4, 6, 8], yt: [0, .5, 1, 1.5, 2], xl: '引いた長さ（cm）', yf: (y) => fx(y, 1) }); b.text('1往復の時間（秒）', b.vx - 26, 4, C.ink, 'left', 'top', '700');
        for (const [kk, pts] of rec) {
          const on = kk === key(), c = on ? C.volt : C.ink2, [mm, sk] = kk.split(','), p = [...pts].sort((c1, c2) => c1[0] - c2[0]);
          if (p.length > 1) b.path(p, c, 1.5, [5, 5]); for (const [u, y] of p) b.dot(b.X(u), b.Y(y), on ? 6 : 5, c);
          b.text(`${mm > 1 ? '重い' : '軽い'}・${sk > 20 ? '固い' : 'ふつう'}`, b.X(8.5), b.Y(p[0][1]) - 8, c, 'right', 'bottom', '700');
        }
        if (!rec.size) b.text('1往復すると、点がつく', b.vx + b.vw / 2, b.vy + b.vh / 2, C.ink2, 'center', 'middle');
      } else {
        b.view(36, 26, b.w - 50, b.h - 74, [-8.8, 8.8], [-3.6, 3.6]); b.axes({ xt: [-8, -4, 4, 8], yt: [-3, -2, -1, 1, 2, 3], xl: 'ずれ x（cm）', zero: 'both', xf: (y) => fx(y, 0), yf: (y) => fx(y, 0) }); b.text('ばねの力 F（N）', b.vx, 4, C.a, 'left', 'top', '700');
        b.path([[-8.8, k * .088], [8.8, -k * .088]], C.a, 2); b.text('F = −kx', b.X(8.6), b.Y(-k * .086) - 26, C.a, 'right', 'bottom', '700');
        b.dot(b.X(q), b.Y(-k * q / 100), 8, C.ink);
      }
    };
    drag(cvs[0], (px) => { const a = P[0]; tried = true; hold((px - X(a, 0)) / (X(a, 1) - X(a, 0))); }, () => { if (held) release(); });
    const L = loop(cvs[0], frame, false); hold(A);
  };

  /* ===== おもりをつるして、力を測る ===== */
  TB.hangX = (F, k, up) => { const e = F / k * 100; return up ? -min(e, 7) : e <= 8 ? e : 8 + (e - 8) * 1.5; };   // F[N] → 静止したときの伸び[cm]。伸ばしすぎ・縮めすぎは比例から外れる
  S.hang = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), W = .2, seen = new Map(); let k = 20, up = false, y, u = 0, held = false, rest = false;
    for (const c of cvs) c.style.height = '350px';
    const F = () => n.v * W, X = () => TB.hangX(F(), k, up), c0 = 10;           // c0: 自然の長さ[cm]
    const n = slider(ctls, 'おもりの数', 0, 6, 1, 1, (v) => v + ' 個', () => go());
    const group = (list, get, set) => { const bs = buttons(ctls, list.map(([s, q]) => [s, () => { set(q); mk(); go(); }])), mk = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', list[i][1] === get())); mk(); };
    group([['つるす', false], ['上に載せる', true]], () => up, (q) => { up = q; y = 0; u = 0; });
    group([['やわらかい', 10], ['ふつう', 20], ['固い', 40]], () => k, (q) => k = q);
    buttons(ctls, [['記録を消す', () => { seen.clear(); go(); }]]);
    const go = () => { held = false; rest = false; info(); L.set(true); };
    const settle = () => { y = X(); u = 0; rest = true; if (!seen.has(k)) seen.set(k, new Map([[0, 0]])); const s = up ? -1 : 1; seen.get(k).set(y, s * F()); info(); };
    const info = () => {
      const e = y ?? 0; read.innerHTML = !rest ? `おもり <b>${n.v}</b> 個　揺れがおさまるのを待っている…` : `おもり <b>${n.v}</b> 個（重さ <b>${fx(F())} N</b>）　ばねの${up ? '縮み' : '伸び'} <b>${fx(abs(e), 1)} cm</b>${n.v ? `　力 ÷ ${up ? '縮み' : '伸び'} ＝ <b>${fx(F() / abs(e) * 100, 0)} N/m</b>` : ''}${e > 8 ? '　<b>伸ばしすぎ。</b>比例から外れ、おもりを外してももとの長さに戻らなくなる' : e <= -7 ? '　<b>輪どうしがくっついた。</b>これ以上は縮まない' : ''}`;
    };
    const geo = (a) => { const s = min(10.2, (a.h - 98) / 24.3), cx = a.w * .4; return { s, cx, top: 18, bot: a.h - 18, Y: (e) => up ? a.h - 18 - (c0 + e) * s : 18 + (c0 + e) * s }; };
    const frame = (dt) => {
      if (!held && !rest) {
        const w = min(24, sqrt(k / (n.v * .0204 + .012))), N = 20, h = dt / N; for (let i = 0; i < N; i++) { u += (-w * w * (y - X()) - .24 * w * u) * h; y += u * h; if (up && y < -7.4) { y = -7.4; u = -u * .4; } }
        if (abs(y - X()) < .03 && abs(u) < .5) { settle(); L.set(false); return; }
      }
      const a = P[0].begin(), g = a.g, { s, cx, top, bot, Y } = geo(a), e = Y(y), d = up ? -1 : 1, H = 13, bw = 58, rx = cx + 62;
      if (up) { g.fillStyle = C.soft; g.fillRect(8, bot, a.w - 16, 10); a.seg(8, bot, a.w - 8, bot, C.ink, 4); } else a.seg(cx - 70, top, cx + 70, top, C.ink, 5);
      a.spring(cx, up ? bot : top, cx, e, C.ink2, 10, k === 40 ? 15 : k === 20 ? 12 : 10);
      a.seg(cx - bw / 2, e, cx + bw / 2, e, C.ink, 4);
      for (let i = 0; i < n.v; i++) { g.fillStyle = C.ink2; g.beginPath(); g.roundRect(cx - bw / 2, up ? e - 3 - (i + 1) * H : e + 3 + i * H, bw, H - 2, 3); g.fill(); }
      // ものさし
      const lo = up ? -8 : 0, hi = up ? 0 : 14; a.seg(rx, Y(lo), rx, Y(hi), C.ink2); for (let c = lo; c <= hi; c++) { const big = c % 2 === 0; a.seg(rx, Y(c), rx + (big ? 10 : 6), Y(c), C.ink2); if (big) a.text(fx(abs(c), 0), rx + 14, Y(c), C.ink2, 'left', 'middle'); }
      a.text(up ? '縮み（cm）' : '伸び（cm）', rx + 34, Y(up ? -4 : 7), C.x, 'left', 'middle', '700');
      g.save(); g.setLineDash([4, 4]); a.seg(cx - 74, Y(0), rx, Y(0), C.ink2, 1.2); g.setLineDash([]); g.restore(); a.seg(cx + bw / 2, e, rx, e, C.x, 2); a.dot(rx, e, 5, C.x);
      // つり合う二つの力
      if (rest && n.v) { const L1 = F() * 68, dy = max(11, L1 / 2), ax = cx - 46; a.arrow(ax, e, ax, e - L1, C.a, 3.5); a.arrow(ax, e, ax, e + L1, C.ink, 3.5); a.text('ばねの力', ax - 8, e - dy, C.a, 'right', 'middle', '700'); a.text('重さ', ax - 8, e + dy, C.ink, 'right', 'middle', '700'); }
      const b = P[1].begin(); b.view(42, 26, b.w - 56, b.h - 74, [-8.5, 14.5], [-1.4, 1.4]);
      b.axes({ xt: [-8, -4, 4, 8, 12], yt: [-1.2, -.8, -.4, .4, .8, 1.2], xl: 'ばねの伸び x（cm）', zero: 'both', xf: (q) => fx(q, 0), yf: (q) => fx(q, 1) }); b.text('おもりの力（N）', b.vx - 30, 4, C.ink, 'left', 'top', '700');
      for (const [q, m] of seen) {
        const c = q === k ? C.volt : C.ink2, ok = [...m.keys()].filter((e) => e && e <= 8 && e > -7);
        if (ok.length > 1) { const r = min(q === 10 ? 12 : 14.5, 138 / q), l = max(-8.5, -138 / q); b.path([[l, l * q / 100], [r, r * q / 100]], c, 1.5, [6, 5]); }
        for (const [e, f] of m) b.dot(b.X(e), b.Y(f), 5, c);
      }
      if (rest) b.dot(b.X(y), b.Y((up ? -1 : 1) * F()), 7.5, C.ink);
    };
    drag(cvs[0], (px, py) => { const { s } = geo(P[0]), { Y } = geo(P[0]); held = true; rest = false; u = 0; y = max(up ? -7.4 : -4, min(up ? 4 : 14, up ? (Y(0) - py) / s : (py - Y(0)) / s)); info(); L.draw(); }, () => { if (held) go(); });
    y = X(); const L = loop(cvs[0], frame, false); settle(); L.draw();
  };

  /* ===== 写真一枚では、次の動きがわからない（状態と、その跡）。解析力学 第6章 =====
     左：おもり。右：いまの状態を表す点と、その跡。どちらもつまめる。m = 0.50 kg, k = 20 N/m */
  S.phase = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), LIM = 8, VL = .5, m = .5, w = sqrt(20 / m), T = 2 * PI / w;
    let x = 4, v = 0, t = 0, held = true, photo = false, slow = true, tried = false, run = [], old = [], start = [4, 0];   // x[cm] v[m/s]
    const amp = ([p, q]) => Math.hypot(p, q * 100 / w), st = (q, n) => (q > 0 ? '+' : '') + fx(q, n);
    const sx = slider(ctls, '最初の位置 x', -LIM, LIM, .5, 4, (q) => fx(q, 1) + ' cm', () => hold(sx.v, sv.v)), sv = slider(ctls, '最初の速度 v', -VL, VL, .05, 0, (q) => fx(q) + ' m/s', () => hold(sx.v, sv.v));
    const [go, ph] = buttons(ctls, [['', () => held ? release() : hold(x, v), 'main'], ['写真をとる', () => { photo = !photo; L.set(!photo); info(); }]]);
    const [sl] = buttons(ctls, [['ゆっくり見る', () => { slow = !slow; sl.setAttribute('aria-pressed', slow); }], ['跡を消す', () => { old = []; run = held ? [] : [[x, m * v]]; t = 0; L.draw(); }]]);
    sl.setAttribute('aria-pressed', 'true');
    go.style.minWidth = '9.5em';   // 文字が変わっても、隣のボタンが動かないように
    const keep = () => { if (run.length > 2) { old = old.filter((o) => abs(amp(o.s) - amp(start)) > .2); old.push({ s: start, p: run }); if (old.length > 4) old.shift(); } run = []; };
    const hold = (a, b) => { if (!held) keep(); x = max(-LIM, min(LIM, Math.round(a * 2) / 2)); v = max(-VL, min(VL, Math.round(b * 20) / 20)); held = true; photo = false; t = 0; sx.v = x; sv.v = v; info(); L.set(false); };
    const release = () => { if (!x && !v) { read.textContent = 'つり合いの位置で止まっているので、動き出さない。おもりか点を、つまんで動かしてから放そう。'; return; } held = false; tried = true; start = [x, v]; run = [[x, m * v]]; t = 0; info(); L.set(true); };
    const info = () => {
      go.textContent = held ? '放す' : 'つかんで止める'; ph.textContent = photo ? '続きを見る' : '写真をとる'; ph.disabled = held; go.disabled = photo;
      read.innerHTML = photo ? `写真に写ったのは、位置 <b>${fx(x, 1)} cm</b> だけ。次に右へ動くのか、左へ動くのかは、この写真からはわからない。もう一つの図の二つの点の、どちらもありうる。`
        : held ? `いまの状態：位置 <b>${fx(x, 1)} cm</b>、速度 <b>${fx(v)} m/s</b>　おもりか点を放すと動き出す`
          : `最初の状態：位置 <b>${fx(start[0], 1)} cm</b>、速度 <b>${fx(start[1])} m/s</b>　${t >= T ? '一周して、<b>もとの状態に戻った</b>' : '点が跡を描いている…'}`;
    };
    const X = (a, q) => a.w * .53 + q * min((a.w * .53 - 58) / 12, (a.w * .47 - 26) / 12);
    const frame = (dt) => {
      if (!held && dt) {
        const n = 4, h = dt * (slow ? .3 : 1) / n, c = cos(w * h), q = sin(w * h);
        for (let i = 0; i < n; i++) { const a = x * c + v * 100 / w * q, b = v * c - x / 100 * w * q; x = a; v = b; if (t < T) run.push([x, m * v]); const t0 = t; t += h; if (t0 < T && t >= T) info(); }
      }
      const a = P[0].begin(), g = a.g, fl = a.h - 62, bx = X(a, x), x0 = X(a, 0), H = 40;
      g.fillStyle = C.soft; g.fillRect(8, fl, a.w - 16, 8); a.seg(8, fl, a.w - 8, fl, C.ink2, 1.5); a.seg(14, fl - 70, 14, fl, C.ink, 5);
      g.save(); g.setLineDash([4, 4]); a.seg(x0, fl - 74, x0, fl + 10, C.ink2, 1.2); g.restore();
      for (let c = -12; c <= 12; c += 2) { const p = X(a, c), big = c % 4 === 0; a.seg(p, fl + 8, p, fl + (big ? 18 : 13), C.ink2); if (big) a.text(fx(c, 0), p, fl + 21, C.ink2, 'center', 'top'); }
      a.text('位置 x（cm）', a.w - 10, fl + 43, C.x, 'right', 'top', '700');
      a.spring(14, fl - 21, bx - H / 2, fl - 21, C.ink2, 9, 8); g.fillStyle = C.x; g.beginPath(); g.roundRect(bx - H / 2, fl - H - 1, H, H, 5); g.fill();
      a.text('いまの状態', 12, 8, C.ink2, 'left', 'top'); a.text(`位置 ${st(x, 1)} cm`, 12, 32, C.x, 'left', 'top', '700'); a.text(photo ? '速度 ？（写真には写らない）' : `速度 ${st(v, 2)} m/s`, 12, 54, C.v, 'left', 'top', '700');
      if (photo) { g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(4, fl - 88, a.w - 8, 127); a.text('写真', a.w - 12, fl - 82, C.ink, 'right', 'top', '700'); }
      else if (abs(v) > .02) a.arrow(bx, fl - H - 14, bx + v * 130, fl - H - 14, C.v, 3);
      if (!tried) a.text('つまんで動かし、放す', bx, fl - H - 26, C.ink, 'center', 'bottom', '700');
      const b = P[1].begin(), PM = .4; b.view(14, 26, b.w - 28, b.h - 48, [-12.6, 12.6], [-PM, PM]); b.g.fillStyle = C.soft; b.g.fillRect(b.vx, b.vy, b.vw, b.vh / 2);
      b.axes({ zero: 'both' }); b.text('x', b.vx + b.vw, b.Y(0) - 5, C.x, 'right', 'bottom', '700'); b.text('運動量 p = mv', b.vx, 4, C.v, 'left', 'top', '700');
      b.text('右へ動いている', b.vx + b.vw - 6, b.vy + 6, C.ink2, 'right', 'top'); b.text('左へ動いている', b.vx + b.vw - 6, b.vy + b.vh - 6, C.ink2, 'right', 'bottom');
      for (const o of old) b.path(o.p, C.ink2, 1.2); if (run.length && !photo) b.path(run, C.volt, 2.5);   // 写真の間は、跡からどちらの点か見えてしまわないように隠す
      const p = m * v, px = b.X(x);
      if (photo) { b.g.save(); b.g.setLineDash([4, 4]); b.seg(px, b.vy, px, b.vy + b.vh, C.ink2, 1.2); b.g.restore(); for (const s of [1, -1]) { b.ringdot(px, b.Y(s * abs(p)), 8, C.ink); b.text('？', px + 12, b.Y(s * abs(p)), C.ink, 'left', 'middle', '700'); } }
      else { b.seg(px, b.Y(0), px, b.Y(p), C.v, 2); b.seg(b.X(0), b.Y(0), px, b.Y(0), C.x, 2); b.dot(px, b.Y(p), 8, C.ink); }
    };
    drag(cvs[0], (qx) => { const a = P[0]; tried = true; hold((qx - X(a, 0)) / (X(a, 1) - X(a, 0)), 0); }, () => { if (held) release(); });
    drag(cvs[1], (qx, qy) => { const b = P[1]; tried = true; hold(b.xr[0] + (qx - b.vx) / b.vw * (b.xr[1] - b.xr[0]), (b.yr[0] + (b.vy + b.vh - qy) / b.vh * (b.yr[1] - b.yr[0])) / m); }, () => { if (held) release(); });
    const L = loop(cvs[0], frame, false); hold(4, 0);
  };

  /* ===== 2. 調和振動子の実験室 =====
     data-view="time"  … 右に、速度の時間変化と、いまの条件での位置の式
     data-view="energy" … 右に、二種類のエネルギーの時間変化
     data-view="phase" … 右に、位相空間の楕円と、エネルギーの内訳（解析力学 第6章） */
  S.osc = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), timeView = fig.dataset.view === 'time', energyView = fig.dataset.view === 'energy'; let t = 4.3;
    const re = () => { t = 0; info(); L.draw(); };
    const m = slider(ctls, '質量 m', .5, 2, .1, 1, (v) => fx(v, 1) + ' kg', re), k = slider(ctls, 'ばね定数 k', 2, 20, .5, 9, (v) => fx(v, 1) + ' N/m', re);
    const x0 = slider(ctls, '最初の位置 x₀', -1, 1, .05, 1, (v) => fx(v) + ' m', re), v0 = slider(ctls, '最初の速度 v₀', -2, 2, .1, 0, (v) => fx(v, 1) + ' m/s', re);
    const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]);
    const w = () => sqrt(k.v / m.v), xt = (s) => x0.v * cos(w() * s) + v0.v / w() * sin(w() * s), vt = (s) => -x0.v * w() * sin(w() * s) + v0.v * cos(w() * s);
    const info = () => {
      const E = m.v * v0.v ** 2 / 2 + k.v * x0.v ** 2 / 2;
      const A = sqrt(x0.v ** 2 + (v0.v / w()) ** 2);
      read.innerHTML = timeView ? `周期 <b>${fx(2 * PI / w())} s</b>　角振動数 ω₀ <b>${fx(w())} rad/s</b>　振幅 A <b>${fx(A)} m</b>　最初の位相 φ <b>${A ? fx(atan2(v0.v / w(), x0.v)) : '—'} rad</b>` : `周期 <b>${fx(2 * PI / w())} s</b>　振幅 <b>${fx(A)} m</b>　エネルギー <b>${fx(E)} J</b>` + (energyView ? `　中央での速さ ω₀A <b>${fx(w() * A)} m/s</b>` : `　楕円の面積 2πE/ω₀ = <b>${fx(2 * PI * E / w())} J·s</b>`);
    };
    const frame = (dt) => {
      t += dt; const x = xt(t), v = vt(t), a = P[0].begin();
      a.view(16, 0, a.w - 32, 70, [-2.6, 2.6], [0, 1]); const y = 36;
      a.seg(a.vx, 62, a.vx + a.vw, 62, C.ink2); a.seg(a.X(0), 8, a.X(0), 62, C.grid); a.spring(a.vx, y + 6, a.X(x) - 17, y + 6, C.ink2, 9, 7);
      a.seg(a.vx, 14, a.vx, 62, C.ink, 4); a.g.fillStyle = C.x; a.g.beginPath(); a.g.roundRect(a.X(x) - 17, y - 9, 34, 33, 4); a.g.fill();
      a.arrow(a.X(x), 16, a.X(x) + v * 14, 16, C.v, 2.5);
      const span = 7, s0 = max(0, t - span * .8); a.view(34, 100, a.w - 50, a.h - 146, [s0, s0 + span], [-2.3, 2.3]);
      const tk = []; for (let i = Math.ceil(s0); i <= s0 + span; i++) tk.push(i);
      a.axes({ xt: tk, yt: [-2, 0, 2], xl: '時間 t（s）', zero: true, yf: (q) => fx(q, 0) }); a.text('位置 x（m）', a.vx + 6, a.vy - 4, C.x, 'left', 'bottom', '700');
      a.fn(xt, s0, t, C.x, 2.5); a.dot(a.X(t), a.Y(x), 6, C.x);
      const b = P[1].begin();
      if (timeView) {
        const A = sqrt(x0.v ** 2 + (v0.v / w()) ** 2), f = A ? atan2(v0.v / w(), x0.v) : 0;
        b.text('いまの位置の式', 10, 8, C.ink2, 'left', 'top'); b.text(`x = ${fx(A)} cos( ${fx(w())} t ${f < 0 ? '+' : '−'} ${fx(abs(f))} )`, 10, 32, C.x, 'left', 'top', '700');
        b.view(34, 100, b.w - 46, b.h - 146, [s0, s0 + span], [-7, 7]); b.axes({ xt: tk, yt: [-5, 0, 5], xl: '時間 t（s）', zero: true, yf: (q) => fx(q, 0) }); b.text('速度 v（m/s）', b.vx + 6, b.vy - 4, C.v, 'left', 'bottom', '700');
        b.fn(vt, s0, t, C.v, 2.5); b.dot(b.X(t), b.Y(v), 6, C.v); return;
      }
      if (energyView) {
        const E = m.v * v0.v ** 2 / 2 + k.v * x0.v ** 2 / 2, top = [2, 5, 10, 20].find((q) => q >= E * 1.05) || 20;
        b.view(34, 26, b.w - 46, b.h - 72, [s0, s0 + span], [0, top]); b.axes({ xt: tk, yt: [0, top / 2, top], xl: '時間 t（s）', yf: (q) => fx(q, q % 1 ? 1 : 0) });
        b.text('運動', b.vx + 4, 4, C.v, 'left', 'top', '700'); b.text('ばね', b.vx + 44, 4, C.x, 'left', 'top', '700'); b.text('合計（J）', b.vx + 84, 4, C.ink, 'left', 'top', '700');
        const Kt = (q) => m.v * vt(q) ** 2 / 2, Ut = (q) => k.v * xt(q) ** 2 / 2; b.fn(() => E, s0, t, C.ink, 2); b.fn(Kt, s0, t, C.v, 2.5); b.fn(Ut, s0, t, C.x, 2.5); b.dot(b.X(t), b.Y(Kt(t)), 6, C.v); b.dot(b.X(t), b.Y(Ut(t)), 6, C.x); return;
      }
      b.view(20, 26, b.w - 36, b.h - 112, [-2.3, 2.3], [-8, 8]); b.axes({ zero: 'both' });
      b.text('位相空間', b.vx, 4, C.ink, 'left', 'top', '700'); b.text('x', b.vx + b.vw, b.Y(0) - 5, C.x, 'right', 'bottom', '700'); b.text('p = mv', b.X(0) + 6, b.vy, C.v, 'left', 'top', '700');
      const T = 2 * PI / w(), e = []; for (let i = 0; i <= 90; i++) { const s = T * i / 90; e.push([xt(s), m.v * vt(s)]); }
      const g = b.g; g.beginPath(); e.forEach(([p, q], i) => i ? g.lineTo(b.X(p), b.Y(q)) : g.moveTo(b.X(p), b.Y(q))); g.fillStyle = C.soft; g.fill(); b.path(e, C.ink2, 1.5);
      b.seg(b.X(x), b.Y(0), b.X(x), b.Y(m.v * v), C.v, 2); b.seg(b.X(0), b.Y(0), b.X(x), b.Y(0), C.x, 2); b.dot(b.X(x), b.Y(m.v * v), 7, C.ink);
      const K = m.v * v * v / 2, U = k.v * x * x / 2, E = K + U || 1, by = b.h - 52, W = b.w - 36, kx = W * K / E;
      b.text('運動エネルギー', 20, by - 6, C.v, 'left', 'bottom', '700'); b.text('ばねのエネルギー', 20 + W, by - 6, C.x, 'right', 'bottom', '700');
      g.fillStyle = C.v; g.fillRect(20, by, max(0, kx - 1), 16); g.fillStyle = C.x; g.fillRect(20 + kx + 1, by, max(0, W - kx - 1), 16); b.text('合計は一定', 20 + W / 2, by + 21, C.ink2, 'center', 'top');
    };
    const L = loop(cvs[0], frame); pb.textContent = L.label(); info();
  };

  /* ===== 3. 減衰 =====
     右は残っているエネルギー。data-view="phase" なら位相空間の軌道 */
  TB.damped = (z, s) => {          // ω0=1, x(0)=1, v(0)=0 の解 [x, v]
    if (abs(z - 1) < 1e-6) return [(1 + s) * exp(-s), -s * exp(-s)];
    if (z < 1) { const w = sqrt(1 - z * z), e = exp(-z * s); return [e * (cos(w * s) + z / w * sin(w * s)), -e / w * sin(w * s)]; }
    const q = sqrt(z * z - 1), a = -z + q, b = -z - q, A = -b / (a - b), B = a / (a - b); return [A * exp(a * s) + B * exp(b * s), a * A * exp(a * s) + b * B * exp(b * s)];
  };
  S.damped = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); const S1 = 20; let t = S1;
    const re = () => { t = 0; info(); L.draw(); };
    const z = slider(ctls, '減衰の強さ γ/ω₀', 0, 2.5, .01, .15, (v) => fx(v), re);
    buttons(ctls, [['弱い', () => { z.v = .15; re(); }], ['ちょうど臨界', () => { z.v = 1; re(); }], ['強い', () => { z.v = 2.2; re(); }]]);
    buttons(ctls, [['もう一度放す', re, 'main']]);
    const settle = (q) => { let s = 60; while (s > 0 && abs(TB.damped(q, s)[0]) < .05) s -= .01; return s; };
    const info = () => {
      const q = z.v, k = q === 0 ? '減衰なし' : q < .9995 ? '減衰振動' : q < 1.0005 ? '臨界減衰' : '過減衰', st = settle(q);
      read.innerHTML = `<b>${k}</b>　Q = <b>${q ? fx(1 / (2 * q)) : '∞'}</b>　揺れが最初の5%以内に落ち着くまで ω₀t = <b>${st > 59 ? '60以上' : fx(st, 1)}</b>`;
    };
    const frame = (dt) => {
      t = calm ? S1 : min(S1, t + dt * 3.2); const q = z.v, a = P[0].begin(); a.view(34, 26, a.w - 48, a.h - 70, [0, S1], [-1.05, 1.1]);
      a.axes({ xt: [0, 5, 10, 15, 20], yt: [-1, 0, 1], xl: 'ω₀t', zero: true, yf: (s) => fx(s, 0) });
      a.g.fillStyle = C.soft; a.g.fillRect(a.vx, a.Y(.05), a.vw, a.Y(-.05) - a.Y(.05));
      a.fn((s) => TB.damped(1, s)[0], 0, S1, C.rule, 2); a.text('灰色：臨界減衰', a.vx + a.vw, 4, C.ink2, 'right', 'top');
      if (q > 0 && q < 1) for (const s of [1, -1]) a.fn((u) => s * exp(-q * u) / sqrt(1 - q * q), 0, S1, C.ink2, 1, [4, 4]);
      a.text('位置 x / x₀', a.vx, 4, C.x, 'left', 'top', '700');
      if (t > 0) a.fn((s) => TB.damped(q, s)[0], 0, t, C.x, 2.5); const [x, v] = TB.damped(q, t); a.dot(a.X(t), a.Y(x), 6, C.x);
      const b = P[1].begin();
      if (fig.dataset.view !== 'phase') {   // 残っているエネルギー（ω0=1 では x²+v² に比例）
        const En = (s) => { const [p, u] = TB.damped(q, s); return p * p + u * u; };
        b.view(38, 26, b.w - 50, b.h - 70, [0, S1], [0, 1.08]); b.axes({ xt: [0, 5, 10, 15, 20], yt: [0, .5, 1], xl: 'ω₀t', yf: (s) => fx(s, 1) }); b.text('残っているエネルギー E / E₀', b.vx - 24, 4, C.ink, 'left', 'top', '700');
        if (t > 0) b.fn(En, 0, t, C.ink, 2.5); b.dot(b.X(t), b.Y(En(t)), 6, C.ink); return;
      }
      b.view(20, 26, b.w - 36, b.h - 44, [-1.15, 1.15], [-1.15, 1.15]); b.axes({ zero: 'both' }); b.text('位相空間の軌道', b.vx, 4, C.ink, 'left', 'top', '700');
      b.text('x', b.vx + b.vw, b.Y(0) - 5, C.x, 'right', 'bottom', '700'); b.text('v/ω₀', b.X(0) + 6, b.vy, C.v, 'left', 'top', '700');
      const e = []; for (let i = 0; i <= 500; i++) e.push(TB.damped(q, t * i / 500)); b.path(e, C.ink2, 1.5); b.dot(b.X(x), b.Y(v), 7, C.ink);
    };
    const L = loop(cvs[0], frame); info();
  };

  /* ===== 4. 共振 ===== */
  TB.resp = (z, r) => ({ A: 1 / sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2), d: atan2(2 * z * r, 1 - r * r) });
  S.resonance = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); let x = 0, v = 0, ph = 0, T = 0, H = [];
    const cl = () => { x = v = ph = T = 0; H = []; };
    const upd = () => { info(); L.draw(); };
    const r = slider(ctls, '押す速さ ω/ω₀', .2, 2, .01, .6, (s) => fx(s), upd), z = slider(ctls, '減衰の強さ γ/ω₀', .05, .5, .01, .1, (s) => fx(s), upd);
    buttons(ctls, [['ゆっくり', () => { r.v = .3; upd(); }], ['共振', () => { r.v = 1; upd(); }], ['速すぎる', () => { r.v = 1.8; upd(); }]]);
    const bs = buttons(ctls, [['静止からやり直す', () => { cl(); L.draw(); }, 'main'], ['', (b) => L.toggle(b)]]);
    const info = () => { const { A, d } = TB.resp(z.v, r.v), pw = A * r.v * sin(d) * 2 * z.v; read.innerHTML = `振幅は、同じ力で静かに引いたときの <b>${fx(A)} 倍</b>　力からの遅れ <b>${fx(d * 180 / PI, 0)}°</b>　受けとる仕事率は共振点の <b>${fx(pw * 100, 0)}%</b>　Q = <b>${fx(1 / (2 * z.v), 1)}</b>`; };
    const acc = (x, v, p) => cos(p) - 2 * z.v * v - x;
    const step = (dt) => {
      const n = 12, h = dt * 6 / n;
      for (let i = 0; i < n && dt; i++) {
        const p1 = ph + r.v * h / 2, p2 = ph + r.v * h, k1 = acc(x, v, ph), v2 = v + k1 * h / 2, k2 = acc(x + v * h / 2, v2, p1), v3 = v + k2 * h / 2, k3 = acc(x + v2 * h / 2, v3, p1), v4 = v + k3 * h, k4 = acc(x + v3 * h, v4, p2);
        x += h / 6 * (v + 2 * v2 + 2 * v3 + v4); v += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); ph = p2; T += h;
      }
      if (dt) H.push([T, cos(ph), x]); while (H.length && H[0][0] < T - 32) H.shift();
    };
    const frame = (dt) => {
      step(dt);
      const a = P[0].begin(), h1 = (a.h - 96) * .62, h2 = (a.h - 96) * .38, pk = TB.resp(z.v, 1).A;
      a.view(38, 26, a.w - 52, h1, [.2, 2], [0, 11]); a.axes({ xt: [.5, 1, 1.5, 2], xf: () => '', yt: [0, 5, 10] });
      for (const q of [.05, .1, .2, .5]) a.fn((s) => TB.resp(q, s).A, .2, 2, C.rule, 1.5);
      a.fn((s) => TB.resp(z.v, s).A, .2, 2, C.x, 2.5); a.text('振幅（静かに引いたとき＝1）', a.vx, 4, C.x, 'left', 'top', '700');
      const R = TB.resp(z.v, r.v); a.seg(a.X(r.v), a.vy, a.X(r.v), a.h - 40, C.ink2); a.dot(a.X(r.v), a.Y(R.A), 7, C.x);
      a.view(38, 26 + h1 + 28, a.w - 52, h2, [.2, 2], [0, 180]); a.axes({ xt: [.5, 1, 1.5, 2], yt: [0, 90, 180], yf: (s) => s + '°', xl: '' });
      a.fn((s) => TB.resp(z.v, s).d * 180 / PI, .2, 2, C.a, 2.5); a.text('力からの遅れ', a.vx, a.vy - 5, C.a, 'left', 'bottom', '700'); a.dot(a.X(r.v), a.Y(R.d * 180 / PI), 6, C.a);
      a.text('ω/ω₀（左右にドラッグ）', a.vx + a.vw, a.h - 1, C.ink2, 'right', 'bottom');
      const b = P[1].begin(), t0 = max(0, T - 30), hh = (b.h - 70); b.view(14, 26, b.w - 28, hh * .3, [t0, t0 + 32], [-1.3, 1.3]);
      b.seg(b.vx, b.Y(0), b.vx + b.vw, b.Y(0), C.grid); b.path(H.map((q) => [q[0], q[1]]), C.a, 2.5); b.text('加える力 F', b.vx, 4, C.a, 'left', 'top', '700'); if (H.length) b.dot(b.X(T), b.Y(cos(ph)), 5, C.a);
      b.view(14, 26 + hh * .3 + 28, b.w - 28, hh * .7, [t0, t0 + 32], [-pk * 1.15, pk * 1.15]); b.seg(b.vx, b.Y(0), b.vx + b.vw, b.Y(0), C.grid);
      for (const s of [1, -1]) b.path([[t0, s * R.A], [t0 + 32, s * R.A]], C.ink2, 1, [4, 4]);
      b.path(H.map((q) => [q[0], q[2]]), C.x, 2.5); b.text('変位 x', b.vx, b.vy - 5, C.x, 'left', 'bottom', '700'); b.text('破線：落ち着いた後の振幅', b.vx + b.vw, b.vy - 5, C.ink2, 'right', 'bottom');
      b.dot(b.X(T), b.Y(x), 6, C.x); b.text('時間 →', b.vx + b.vw, b.h - 2, C.ink2, 'right', 'bottom');
    };
    const L = loop(cvs[0], frame); bs[1].textContent = L.label();
    drag(cvs[0], (px) => { const a = P[0]; r.v = min(2, max(.2, .2 + (px - 38) / (a.w - 52) * 1.8)); upd(); });
    for (let i = 0; i < 170; i++) step(1 / 60);
    if (calm) for (let i = 0; i < 640; i++) step(.05);
    info();
  };

  /* ===== 5. 特性根と解の形（数学編） ===== */
  TB.ivp = (l1, l2, cplx, t) => {   // x(0)=1, x'(0)=0
    if (cplx) { const [s, w] = l1; return w < 1e-6 ? (1 - s * t) * exp(s * t) : exp(s * t) * (cos(w * t) - s / w * sin(w * t)); }
    const a = l1[0], b = l2[0]; return abs(a - b) < 1e-4 ? (1 - a * t) * exp(a * t) : (a * exp(b * t) - b * exp(a * t)) / (a - b);
  };
  S.roots = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); let z1 = [-.3, 2], z2 = [-.3, -2], cx = true, grab = 0;
    const info = () => {
      const b = -(z1[0] + z2[0]), c = cx ? z1[0] ** 2 + z1[1] ** 2 : z1[0] * z2[0], sg = (q) => (q < -.004 ? ' − ' : ' + ') + fx(abs(q));
      const dbl = !cx && abs(z1[0] - z2[0]) < .03, up = max(z1[0], z2[0]) > .004;
      read.innerHTML = `方程式 ${TB.tex(`\\ddot x${sg(b).replace('−', '-')}\\,\\dot x${sg(c).replace('−', '-')}\\,x=0`)}　根は <b>${cx ? `${fx(z1[0])} ± ${fx(abs(z1[1]))}i` : dbl ? `${fx(z1[0])}（重根）` : `${fx(z1[0])} と ${fx(z2[0])}`}</b>。${cx ? (abs(z1[0]) < .004 ? '揺れ続ける' : up ? '揺れながら育つ' : '揺れながら消える') : up ? '揺れずに離れていく' : '揺れずに消える'}`;
    };
    const upd = () => { re.v = z1[0]; im.v = abs(z1[1]); info(); L.draw(); };
    const set = (a, b, which = 1) => {
      a = min(1, max(-3, a)); b = min(4, max(-4, b)); if (abs(b) < .18) b = 0; if (abs(a) < .04) a = 0;
      if (b) { cx = true; z1 = [a, abs(b)]; z2 = [a, -abs(b)]; }
      else { if (cx) { cx = false; z1 = [a, 0]; z2 = [a, 0]; } else if (which === 1) z1 = [a, 0]; else z2 = [a, 0]; }
      upd();
    };
    const re = slider(ctls, '根の実部（伸び縮みの速さ）', -3, 1, .02, -.3, (v) => fx(v), () => set(re.v, cx ? im.v : 0)), im = slider(ctls, '根の虚部（回る速さ）', 0, 4, .02, 2, (v) => fx(v), () => set(re.v, im.v));
    buttons(ctls, [['揺れて消える', () => { cx = true; set(-.3, 2); }], ['重根', () => { cx = true; set(-1, 0); }], ['離れた2実根', () => { cx = false; z1 = [-.4, 0]; z2 = [-2.5, 0]; upd(); }], ['揺れて育つ', () => set(.15, 2)]]);
    const frame = () => {
      const a = P[0].begin(), s = min((a.w - 40) / 4.4, (a.h - 56) / 8.6), W = s * 4.4, H = s * 8.6, sx = (a.w - 40) / 4.4; a.view(20, 26, sx * 4.4, a.h - 50, [-3.2, 1.2], [-4.3, 4.3]);
      a.g.fillStyle = C.soft; a.g.fillRect(a.vx, a.vy, a.X(0) - a.vx, a.vh);
      for (const q of [-3, -2, -1, 1]) a.seg(a.X(q), a.vy, a.X(q), a.vy + a.vh, C.grid); for (const q of [-4, -2, 2, 4]) a.seg(a.vx, a.Y(q), a.vx + a.vw, a.Y(q), C.grid);
      a.axes({ zero: 'both' }); a.text('複素平面の根（つまんで動かす）', a.vx, 4, C.ink, 'left', 'top', '700'); a.text('消える側', a.vx + 8, a.vy + a.vh - 6, C.ink2); a.text('育つ側', a.vx + a.vw - 4, a.vy + a.vh - 6, C.ink2, 'right');
      for (const q of [-3, -2, -1]) a.text(fx(q, 0), a.X(q), a.Y(0) + 4, C.ink2, 'center', 'top'); for (const q of [-4, -2, 2, 4]) a.text(fx(q, 0) + 'i', a.X(0) + 5, a.Y(q), C.ink2, 'left', 'middle');
      a.text('実部', a.vx + a.vw, a.Y(0) + 5, C.ink2, 'right', 'top'); a.text('虚部', a.X(0) + 34, a.vy + 2, C.ink2, 'left', 'top');
      for (const q of [z2, z1]) a.dot(a.X(q[0]), a.Y(q[1]), 10, C.volt);
      const b = P[1].begin(); b.view(30, 26, b.w - 44, b.h - 70, [0, 12], [-2.1, 2.1]); b.axes({ xt: [0, 4, 8, 12], yt: [-2, -1, 0, 1, 2], xl: '時間 t', zero: true, yf: (s) => fx(s, 0) });
      b.fn((t) => TB.ivp(z1, z2, cx, t), 0, 12, C.x, 2.5, [], 500); b.text('解 x(t)', b.vx, 4, C.x, 'left', 'top', '700'); b.text('位置1から静かに放す', b.vx + b.vw, 4, C.ink2, 'right', 'top');
    };
    const L = loop(cvs[0], frame);
    new ResizeObserver(() => L.draw()).observe(cvs[1]);
    drag(cvs[0], (px, py, ty) => {
      const a = P[0], u = -3.2 + (px - a.vx) / a.vw * 4.4, w = 4.3 - (py - a.vy) / a.vh * 8.6;
      if (ty === 'pointerdown') grab = !cx && abs(px - a.X(z2[0])) < abs(px - a.X(z1[0])) ? 2 : 1;
      set(u, w, grab);
    });
    info();
  };

  /* ===== 6. 回転の影としての振動（数学編） ===== */
  S.phasor = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), plain = fig.dataset.view === 'plain'; let t = 16; const cv = cvs[0]; cv.style.height = '420px';   // plain … 複素数を学ぶ前の章で使う
    const upd = () => { t = s.v && !calm ? 0 : 16; info(); L.draw(); };
    const w = slider(ctls, '回る速さ ω', .5, 4, .1, 1.6, (v) => fx(v, 1), upd), s = slider(ctls, '伸び縮み σ', -.4, .1, .01, 0, (v) => fx(v), upd);
    const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]);
    const info = () => { read.innerHTML = plain ? `1周の時間 <b>${fx(2 * PI / w.v)}</b>　横の座標は <b>${s.v ? `e<sup>${fx(s.v)}t</sup> ` : ''}cos ${fx(w.v, 1)}t</b>` : `z(t) = e<sup>(${fx(s.v)} + ${fx(w.v, 1)}i)t</sup>　影（実部）は <b>e<sup>${fx(s.v)}t</sup> cos ${fx(w.v, 1)}t</b>`; };
    const frame = (dt) => {
      t += dt; if (s.v && t > 18 && !calm) t = 0;
      const p = P[0].begin(), R = min(92, p.w / 4), cx = p.w / 2, cy = R + 34, span = 14, y0 = 2 * R + 66, yh = p.h - y0 - 12;
      const at = (q) => [exp(s.v * q) * cos(w.v * q), exp(s.v * q) * sin(w.v * q)], g = p.g;
      p.text(plain ? '円を回る点' : '複素平面', 14, 6, C.ink, 'left', 'top', '700'); p.text(plain ? '横の座標の記録（下へ時間が進む）' : '影の記録（下へ時間が進む）', 14, y0 - 8, C.x, 'left', 'bottom', '700');
      g.strokeStyle = C.rule; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); p.seg(cx - R * 1.35, cy, cx + R * 1.35, cy, C.ink2); p.seg(cx, cy - R - 12, cx, cy + R + 12, C.ink2);
      p.text(plain ? '横' : '実部', cx + R * 1.35 + 4, cy, C.ink2, 'left', 'middle'); p.text(plain ? '縦' : '虚部', cx + 5, cy - R - 12, C.ink2, 'left', 'middle');
      const tr = max(0, t - 2 * PI / w.v); g.strokeStyle = C.ink2; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i <= 80; i++) { const [a, b] = at(tr + (t - tr) * i / 80); i ? g.lineTo(cx + a * R, cy - b * R) : g.moveTo(cx + a * R, cy - b * R); } g.stroke();
      const [a, b] = at(t), px = cx + a * R, py = cy - b * R; g.setLineDash([4, 4]); p.seg(px, py, px, y0, C.x, 1.5); g.setLineDash([]);
      p.arrow(cx, cy, px, py, C.volt, 2.5); p.seg(cx, y0, cx, y0 + yh, C.grid);
      g.save(); g.beginPath(); g.rect(0, y0, p.w, yh); g.clip(); g.strokeStyle = C.x; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 260; i++) { const q = t - span * i / 260; if (q < 0) break; const X = cx + at(q)[0] * R, Y = y0 + yh * i / 260; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); g.restore();
      p.dot(px, y0, 6, C.x);
    };
    const L = loop(cv, frame); pb.textContent = L.label(); info();
  };

  /* ===== 力学 第1章「運動の記述」 ===== */
  /* 坂を転がる球を、二つの光の門で測る。x = b t²。時計は 0.001 秒まで読める */
  TB.gate = { b: .4, xA: .4, len: 1.3, t: (x) => sqrt(x / .4), ms: (x) => Math.round(sqrt(x / .4) * 1e3) };
  S.gates = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), { xA, len, b: B } = TB.gate, LO = -30, HI = 80, TE = TB.gate.t(len); for (const q of cvs) q.style.height = '330px';
    let t = 0, run = false, done = false, tried = false, fit = false; const rec = new Map();      // 記録：門Bまでの距離[cm] → [間隔, 平均, 下限, 上限]
    const s = slider(ctls, '門Aから門Bまで', LO, HI, 1, 60, (v) => `${v < 0 ? '手前へ' : '先へ'} ${abs(v)} cm`, () => { if (!s.v) s.v = 1; tried = true; reset(); });
    const [go, line] = buttons(ctls, [['球を転がす', () => { t = 0; done = false; run = true; info(); L.set(true); }, 'main'], ['点に直線を当てる', (b) => { fit = !fit; b.setAttribute('aria-pressed', fit); info(); L.draw(); }], ['記録を消す', () => { rec.clear(); reset(); }]]); line.setAttribute('aria-pressed', 'false');
    const reset = () => { t = 0; run = done = false; info(); L.set(false); }, xB = () => xA + s.v / 100;
    const meas = () => { const d = s.v / 100, n = TB.gate.ms(xB()) - TB.gate.ms(xA), m = abs(n), k = abs(d) * 1e3; return { n, v: k / m, lo: k / (m + 1), hi: k / max(.5, m - 1) }; };
    const line2 = () => {                 // あいまいさの小さい点ほど重く見て、直線を当てる
      const q = [...rec.values()]; if (q.length < 2) return null; let w = 0, x = 0, y = 0, xx = 0, xy = 0; for (const p of q) { const u = 1 / (p.hi - p.lo) ** 2, X = p.n / 1e3; w += u; x += u * X; y += u * p.v; xx += u * X * X; xy += u * X * p.v; }
      const D0 = w * xx - x * x, k = (w * xy - x * y) / D0; return D0 > 1e-9 ? [(y - k * x) / w, k] : null;
    };
    const info = () => {
      const f = fit && line2(), c = (x) => fx(TB.gate.ms(x) / 1e3, 3);
      read.innerHTML = (done ? (() => { const m = meas(); return `門A <b>${c(xA)}</b> 秒　門B <b>${c(xB())}</b> 秒　差 <b>${fx(abs(m.n) / 1e3, 3)}</b> 秒　平均の速さ <b>${fx(m.v)} m/s</b>`; })() : run ? '転がっている…' : `二つの門の間は <b>${abs(s.v)} cm</b>。球を転がすと、通った時刻が記録される`)
        + (fit ? `<br>${f ? `当てた直線は、間隔が0の所で <b>${fx(f[0])} m/s</b> を通る` : '直線を当てるには、門Bの位置を変えて、2回以上測ろう'}` : '');
    };
    const geo = (a) => { const k = (a.w - 56) / len, sl = .115; return { x: (x) => 24 + x * k, y: (x) => a.h * .4 + x * k * sl, k }; };
    const frame = (dt) => {
      if (run && dt) { t += dt; if (t >= TE) { t = TE; run = false; done = true; rec.set(s.v, meas()); info(); L.set(false); return; } }
      const a = P[0].begin(), g = a.g, G = geo(a), x = min(len, B * t * t);
      g.fillStyle = C.soft; g.beginPath(); g.moveTo(G.x(0) - 12, G.y(0)); g.lineTo(G.x(len) + 12, G.y(len)); g.lineTo(G.x(len) + 12, a.h - 46); g.lineTo(G.x(0) - 12, a.h - 46); g.fill();
      a.seg(G.x(0) - 12, G.y(0) - 1, G.x(len) + 12, G.y(len) + 1, C.ink2, 3);
      for (let i = 0; i <= 13; i++) { const q = i / 10, big = i % 2 === 0; a.seg(G.x(q), G.y(q) + 2, G.x(q), G.y(q) + (big ? 12 : 7), C.ink2); if (big) a.text(String(i * 10), G.x(q), G.y(q) + 15, C.ink2, 'center', 'top'); }
      a.text('放した所からの距離（cm）', a.w - 10, a.h - 14, C.ink2, 'right', 'bottom');
      const post = (q, n, c, up) => { const hit = t && x >= q; a.seg(G.x(q), G.y(q), G.x(q), G.y(q) - up, c, 3); a.dot(G.x(q), G.y(q) - 11, 3.5, hit ? C.shu : c); a.text(n, G.x(q), G.y(q) - up - 6, c, 'center', 'bottom', '700'); };
      post(xA, '門A', C.ink, 44); post(xB(), '門B', C.volt, 70); a.dot(G.x(x), G.y(x) - 11, 10, C.x);
      if (!tried) a.text('門Bをつまんで動かす', a.w / 2, 12, C.ink, 'center', 'top', '700');
      const b = P[1].begin(); b.view(42, 30, b.w - 58, b.h - 96, [-.55, .8], [.5, 1.2]);
      b.axes({ xt: [-.4, -.2, 0, .2, .4, .6], yt: [.6, .8, 1, 1.2], xf: (q) => fx(q, 1), yf: (q) => fx(q, 1) }); b.text('平均の速さ（m/s）', b.vx - 30, 4, C.v, 'left', 'top', '700'); b.text('門Aから門Bまでの時間（秒）', b.vx + b.vw, b.vy + b.vh + 22, C.ink2, 'right', 'top'); b.text('手前に置いたときは、負の値で示す', b.vx + b.vw, b.vy + b.vh + 40, C.ink2, 'right', 'top');
      b.seg(b.X(0), b.vy, b.X(0), b.vy + b.vh, C.ink2, 1.2);
      const f = fit && line2(); if (f) { b.path([[-.55, f[0] - .55 * f[1]], [.8, f[0] + .8 * f[1]]], C.volt, 1.5, [6, 5]); b.ringdot(b.X(0), b.Y(f[0]), 6, C.shu); }
      for (const m of rec.values()) { const X = b.X(m.n / 1e3); b.path([[m.n / 1e3, m.lo], [m.n / 1e3, m.hi]], C.v, 2); b.dot(X, b.Y(m.v), 4.5, C.v); }
      if (!rec.size) b.text('球を転がすと、点がつく', b.vx + b.vw * .7, b.vy + b.vh * .75, C.ink2, 'center', 'middle');
    };
    drag(cvs[0], (px) => { const G = geo(P[0]); let v = Math.round((px - 24) / G.k * 100 - xA * 100); v = max(LO, min(HI, v)) || 1; tried = true; s.v = v; reset(); });
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* 速度のグラフを描いて、車を走らせる（速度は折れ線、位置はその面積） */
  TB.drive = { v: (p, t) => { const i = min(3, Math.floor(t / 2)), u = t / 2 - i; return p[i] + (p[i + 1] - p[i]) * u; }, x: (p, t) => { let s = 0; for (let i = 0; i < 4; i++) { const u = max(0, min(2, t - 2 * i)); s += p[i] * u + (p[i + 1] - p[i]) * u * u / 4; } return s; } };
  S.drive = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), T = 8, VM = 8; let p = [0, 6, 6, 0, -4], t = 0, run = false, tried = false, sel = 0; for (const q of cvs) q.style.height = '350px';
    const ss = p.map((v, i) => slider(ctls, `${i * 2}秒の速度`, -VM, VM, .5, v, (q) => fx(q, 1) + ' m/s', () => { p[i] = ss[i].v; tried = true; stop(); }));
    const set = (q) => { p = [...q]; ss.forEach((s, i) => s.v = p[i]); tried = true; stop(); };
    const [go] = buttons(ctls, [['走らせる', () => { t = 0; run = true; info(); L.set(true); }, 'main'], ['一定の速度', () => set([4, 4, 4, 4, 4])], ['一定の加速度', () => set([-4, -2, 0, 2, 4])]]);
    const stop = () => { t = 0; run = false; info(); L.set(false); };
    const acc = () => { const i = min(3, Math.floor(t / 2)); return (p[i + 1] - p[i]) / 2; };
    const info = () => { read.innerHTML = `時刻 <b>${fx(t, 1)}</b> 秒　位置 <b>${fx(TB.drive.x(p, t), 1)} m</b>　速度 <b>${fx(TB.drive.v(p, t), 1)} m/s</b>　加速度 <b>${fx(acc(), 2)} m/s²</b>　8秒後の位置 <b>${fx(TB.drive.x(p, T), 1)} m</b>`; };
    const range = () => { let lo = 0, hi = 0; for (let i = 0; i <= 80; i++) { const x = TB.drive.x(p, i / 10); lo = min(lo, x); hi = max(hi, x); } return [min(-10, Math.floor(lo / 10) * 10), max(10, Math.ceil(hi / 10) * 10)]; };
    const frame = (dt) => {
      if (run && dt) { t = min(T, t + dt); info(); if (t >= T) { run = false; L.set(false); return; } }
      const a = P[0].begin(), g = a.g, r = range(), st = r[1] - r[0] > 60 ? 20 : 10, tk = []; for (let q = Math.ceil(r[0] / st) * st; q <= r[1]; q += st) tk.push(q);
      const x = TB.drive.x(p, t), v = TB.drive.v(p, t); a.view(42, 0, a.w - 62, 74, r, [0, 1]);
      a.seg(a.vx - 10, 58, a.vx + a.vw + 10, 58, C.ink2, 2); for (const q of tk) { a.seg(a.X(q), 58, a.X(q), 65, C.ink2); a.text(fx(q, 0), a.X(q), 68, C.ink2, 'center', 'top'); }
      const cx = a.X(x); g.fillStyle = C.x; g.beginPath(); g.roundRect(cx - 17, 36, 34, 14, 4); g.fill(); g.beginPath(); g.roundRect(cx - 9, 27, 18, 12, 4); g.fill(); a.dot(cx - 9, 52, 5, C.ink); a.dot(cx + 9, 52, 5, C.ink);
      if (abs(v) > .2) a.arrow(cx, 18, cx + v * 7 + Math.sign(v) * 8, 18, C.v, 3);
      a.view(42, 122, a.w - 62, a.h - 168, [0, T], r); a.axes({ xt: [0, 2, 4, 6, 8], yt: tk, yf: (q) => fx(q, 0), xl: '時間（秒）', zero: true }); a.text('位置（m）', 10, 116, C.x, 'left', 'bottom', '700');
      if (t) { a.fn((q) => TB.drive.x(p, q), 0, t, C.x, 2.5); } a.dot(a.X(t), a.Y(x), 6, C.x);
      const b = P[1].begin(), h = b.g; b.view(38, 30, b.w - 54, b.h - 78, [-.4, T + .3], [-9, 9]);
      h.fillStyle = C.x; h.globalAlpha = .18; h.beginPath(); h.moveTo(b.X(0), b.Y(0)); for (let i = 0; i <= 80; i++) { const q = t * i / 80; h.lineTo(b.X(q), b.Y(TB.drive.v(p, q))); } h.lineTo(b.X(t), b.Y(0)); h.fill(); h.globalAlpha = 1;
      b.axes({ xt: [0, 2, 4, 6, 8], yt: [-8, -4, 0, 4, 8], yf: (q) => fx(q, 0), xl: '時間（秒）', zero: true }); b.text('速度（m/s）', b.vx - 28, 4, C.v, 'left', 'top', '700');
      b.path(p.map((q, i) => [i * 2, q]), C.v, 2.5); p.forEach((q, i) => b.ringdot(b.X(i * 2), b.Y(q), 8, C.v)); if (t) b.dot(b.X(t), b.Y(v), 5, C.v);
      if (!tried) b.text('丸を上下に動かす', b.X(4), b.Y(-6.5), C.ink, 'center', 'middle', '700');
    };
    drag(cvs[1], (px, py, ty) => { const b = P[1]; if (ty === 'pointerdown') sel = max(0, min(4, Math.round(((px - b.vx) / b.vw * (T + .7) - .4) / 2))); p[sel] = max(-VM, min(VM, Math.round((b.vy + b.vh - py) / b.vh * 18 * 2 - 18) / 2)); ss[sel].v = p[sel]; tried = true; stop(); });
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* 円い道を曲がる車の、速度の変化 */
  TB.turn = (v, r, deg) => { const q = deg * PI / 180, dt = r * q / v, dv = 2 * v * sin(q / 2); return { dt, dv, a: dv / dt, dir: 90 + deg / 2 }; };
  S.turn = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), RAD = PI / 180; let tried = false; for (const q of cvs) q.style.height = '340px';
    const f = slider(ctls, 'AからBまで回る角度', 1, 120, 1, 80, (q) => q + '°', () => up()), s = slider(ctls, '車の速さ', 5, 20, 1, 10, (q) => q + ' m/s', () => up()), r = slider(ctls, '道の半径', 25, 100, 5, 50, (q) => q + ' m', () => up());
    const up = () => { const o = TB.turn(s.v, r.v, f.v); read.innerHTML = `かかった時間 <b>${fx(o.dt)}</b> 秒　速度の変化 <b>${fx(o.dv)} m/s</b>　速度の変化÷時間 <b>${fx(o.a)} m/s²</b>　向きは、Aで進む向きから <b>${fx(o.dir, 1)}°</b>`; L?.draw(); };
    const org = (a) => { const k = (min(a.w, a.h) / 2 - 34) / 100; return { cx: a.w / 2, cy: a.h / 2 + 8, R: r.v * k }; }, A0 = -60 * RAD;      // 反時計回り（画面では左へ曲がる）
    const frame = () => {
      const a = P[0].begin(), g = a.g, { cx, cy, R } = org(a), o = TB.turn(s.v, r.v, f.v), B0 = A0 + f.v * RAD, pt = (q) => [cx + R * cos(q), cy - R * sin(q)], vk = a.w < 400 ? 4 : 5;
      g.strokeStyle = C.soft; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.strokeStyle = C.rule; g.lineWidth = 1.5; g.stroke(); a.dot(cx, cy, 3, C.ink2); a.text('中心', cx + 7, cy, C.ink2, 'left', 'middle');
      const va = [-sin(A0), -cos(A0)], vb = [-sin(B0), -cos(B0)], [ax, ay] = pt(A0), [bx, by] = pt(B0), dx = (vb[0] - va[0]) / o.dt * s.v, dy = (vb[1] - va[1]) / o.dt * s.v, L1 = Math.hypot(dx, dy), al = min(125, L1 * 15);
      a.arrow(ax, ay, ax + dx / L1 * al, ay + dy / L1 * al, C.a, 3.5);
      a.arrow(bx, by, bx + vb[0] * s.v * vk, by + vb[1] * s.v * vk, C.volt, 3); a.arrow(ax, ay, ax + va[0] * s.v * vk, ay + va[1] * s.v * vk, C.v, 3); a.dot(bx, by, 9, C.volt); a.dot(ax, ay, 8, C.x);
      a.text('A', ax + 4, ay + 13, C.x, 'left', 'top', '700'); if (f.v > 14) a.text('B', bx - vb[1] * 0 + cos(B0) * 20, by - sin(B0) * 20, C.volt, 'center', 'middle', '700');
      a.text('速度の変化÷時間', 10, 6, C.a, 'left', 'top', '700'); if (!tried) a.text('点Bをつまんで動かす', a.w - 10, a.h - 8, C.ink, 'right', 'bottom', '700');
      const b = P[1].begin(), k = min(b.w * .46, b.h * .68) / 20, ox = b.w * .5, oy = b.h * .86, pa = [ox + va[0] * s.v * k, oy + va[1] * s.v * k], pb = [ox + vb[0] * s.v * k, oy + vb[1] * s.v * k];
      b.arrow(ox, oy, ...pb, C.volt, 3); b.arrow(ox, oy, ...pa, C.v, 3); if (Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) > 9) b.arrow(...pa, ...pb, C.a, 3); else b.seg(...pa, ...pb, C.a, 4); b.dot(ox, oy, 4, C.ink2);
      b.text('Aでの速度', 10, 6, C.v, 'left', 'top', '700'); b.text('Bでの速度', 88, 6, C.volt, 'left', 'top', '700'); b.text('速度の変化', 166, 6, C.a, 'left', 'top', '700');
    };
    drag(cvs[0], (px, py) => { const { cx, cy } = org(P[0]); let q = (atan2(cy - py, px - cx) - A0) / RAD; q = ((q % 360) + 360) % 360; tried = true; f.v = q > 240 ? 1 : max(1, min(120, Math.round(q))); up(); });
    let L; L = loop(cvs[0], frame, false); up();
  };

  /* まっすぐ飛ぶ飛行機を、レーダーから見る */
  TB.radar = { h: 6, V: .24, at: (x) => { const r = Math.hypot(x, 6); return { r, dr: 240 * x / r, side: 240 * 6 / r, t: x / .24 }; } };
  S.radar = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), H = TB.radar.h, XM = 12; let run = false, tried = false, x = -9; for (const q of cvs) q.style.height = '330px';
    const s = slider(ctls, 'レーダーの真上から測った位置', -XM, XM, .1, x, (q) => fx(q, 1) + ' km', () => { x = s.v; tried = true; stop(); });
    buttons(ctls, [['飛ばす（10倍の速さ）', () => { x = -XM; run = true; tried = true; L.set(true); }, 'main'], ['真上へ', () => { x = s.v = 0; tried = true; stop(); }]]);
    const stop = () => { run = false; info(); L.set(false); };
    const info = () => { const o = TB.radar.at(x); read.innerHTML = `距離 <b>${fx(o.r, 1)} km</b>　遠ざかる向きの分 <b>${fx(o.dr, 0)} m/s</b>${o.dr < -.5 ? '（近づいている）' : ''}　横向きの分 <b>${fx(o.side, 0)} m/s</b>　飛行機の速さ <b>240 m/s</b>`; };
    const org = (a) => { const L0 = min(74, a.w * .18), k = min((a.w - 32 - L0) / (2 * XM), (a.h - 80) / 7.5); return { k, cx: (a.w - L0) / 2, cy: a.h - 40, L0 }; };
    const frame = (dt) => {
      if (run && dt) { x = min(XM, x + dt * 2.4); s.v = x; info(); if (x >= XM) { run = false; L.set(false); return; } }
      const a = P[0].begin(), g = a.g, { k, cx, cy, L0 } = org(a), px = cx + x * k, py = cy - H * k, o = TB.radar.at(x), er = [x / o.r, -H / o.r], es = [H / o.r, x / o.r], z = L0 / 240;
      a.seg(8, cy + 9, a.w - 8, cy + 9, C.ink2, 1.5); g.save(); g.setLineDash([5, 5]); a.seg(8, py, a.w - 8, py, C.rule, 1.5); a.seg(cx, cy, px, py, C.x, 1.5); g.restore();
      g.fillStyle = C.ink; g.beginPath(); g.moveTo(cx - 9, cy + 9); g.lineTo(cx, cy - 3); g.lineTo(cx + 9, cy + 9); g.fill(); a.text('レーダー', cx, cy + 14, C.ink, 'center', 'top');
      a.arrow(px, py, px + L0, py, C.v, 3); if (abs(o.dr) > 14) a.arrow(px, py, px + er[0] * o.dr * z, py + er[1] * o.dr * z, C.volt, 3); if (o.side > 14) a.arrow(px, py, px + es[0] * o.side * z, py + es[1] * o.side * z, C.a, 3);
      a.dot(px, py, 7, C.x); a.text('飛行機の速度', 10, 6, C.v, 'left', 'top', '700'); a.text('遠ざかる向きの分', 100, 6, C.volt, 'left', 'top', '700'); a.text('横向きの分', 10, 24, C.a, 'left', 'top', '700'); a.text('距離', (cx + px) / 2 + (x < 0 ? -8 : 8), (cy + py) / 2 + 12, C.x, x < 0 ? 'right' : 'left', 'middle', '700');
      if (!tried) a.text('飛行機をつまんで動かす', a.w - 10, 24, C.ink, 'right', 'top', '700');
      const b = P[1].begin(); b.view(36, 30, b.w - 52, b.h - 78, [-50, 50], [0, 15]); b.axes({ xt: [-40, -20, 0, 20, 40], yt: [0, 5, 10, 15], xf: (q) => fx(q, 0), xl: '真上を通る時刻からの時間（秒）' }); b.text('距離（km）', b.vx - 26, 4, C.x, 'left', 'top', '700');
      b.fn((t) => Math.hypot(H, .24 * t), -50, 50, C.x, 2.5); const m = o.dr / 1e3; b.path([[o.t - 14, o.r - 14 * m], [o.t + 14, o.r + 14 * m]], C.volt, 2.5); b.dot(b.X(o.t), b.Y(o.r), 6, C.x); b.text('傾き', b.X(o.t) - max(-1, min(1, x / 3)) * 26, b.Y(o.r) - 10, C.volt, 'center', 'bottom', '700');
    };
    drag(cvs[0], (px) => { const { k, cx } = org(P[0]); x = max(-XM, min(XM, Math.round((px - cx) / k * 10) / 10)); s.v = x; tried = true; stop(); });
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };
  S.heroStrobe = (cv) => {          // 一定の時間ごとに残る跡と、そのときの速度の矢印
    const p = new Plot(cv); let t = 0;
    loop(cv, (dt) => {
      t += dt; p.begin(); const { w: W, h: H, g } = p, X = (s) => W * .5 + W * .38 * sin(.55 * s), Y = (s) => H * .52 - H * .3 * sin(1.1 * s + .6), D0 = .32;
      g.strokeStyle = '#ffffff38'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 200; i++) { const s = i / 200 * 2 * PI / .55; i ? g.lineTo(X(s), Y(s)) : g.moveTo(X(s), Y(s)); } g.stroke();
      const n = Math.floor(t / D0); for (let i = 0; i < 14; i++) { const s = (n - i) * D0, al = Math.round(210 * (1 - i / 14)).toString(16).padStart(2, '0'); g.beginPath(); g.arc(X(s), Y(s), 5, 0, 7); g.fillStyle = '#ffffff' + al; g.fill(); }
      const vx = W * .38 * .55 * cos(.55 * t), vy = -H * .3 * 1.1 * cos(1.1 * t + .6), k = .62; p.arrow(X(t), Y(t), X(t) + vx * k, Y(t) + vy * k, '#ffb27a', 4); p.dot(X(t), Y(t), 11, '#e8502f', '#ffffff');
    }).draw();
  };

  /* ===== 力学 第3章「いろいろな力と運動」 ===== */
  /* 紙カップを落とし、0.1秒ごとの写真から速さを測る
     data-view="race"  … 1枚と、重ねたカップを同時に落とす
     data-view="force" … 速さが一定なら、抵抗力＝重さ。力と速さの関係を調べる */
  TB.cup = { w: .3e-3 * 9.8, c: 2e-3, H: 2.5, dt: .1, v: (n) => sqrt(n * TB.cup.w / TB.cup.c), y: (n, t) => { const v = TB.cup.v(n); return v * v / 9.8 * Math.log(Math.cosh(9.8 * t / v)); } };
  S.cups = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), race = fig.dataset.view === 'race', { H, dt: DT, w: W1, c } = TB.cup;
    for (const q of cvs) q.style.height = '390px';
    let y0 = 0, t = 0, mode = 'hold', sq = false, tried = false; const rec = new Map();        // 記録：枚数 → 速さ
    const n = slider(ctls, race ? '右のカップの枚数' : '重ねる枚数', 1, 6, 1, race ? 4 : 1, (v) => v + ' 枚', () => reset());
    const list = () => race ? [1, n.v] : [n.v], at = (k) => min(H, y0 + TB.cup.y(k, t));
    const shots = (k) => { const s = []; for (let i = 0; i * DT <= t + 1e-9; i++) { const y = y0 + TB.cup.y(k, i * DT); if (y > H) break; s.push(y); } return s; };
    const gap = (k) => { const s = shots(k), l = s.length; if (l < 3) return null; const d = s[l - 1] - s[l - 2]; return { d, a: s[l - 2], b: s[l - 1], ok: d / (s[l - 2] - s[l - 3]) < 1.015 }; };
    const [go, axis] = buttons(ctls, [['落とす', () => mode === 'hold' ? drop() : reset(), 'main'], ...(race ? [] : [['横軸を「速さの2乗」にする', (b) => { sq = !sq; b.setAttribute('aria-pressed', sq); L.draw(); }]]), ['記録を消す', () => { rec.clear(); reset(); }]]);
    go.style.minWidth = '7.5em'; if (!race) axis.setAttribute('aria-pressed', 'false');
    const reset = () => { mode = 'hold'; t = 0; go.textContent = '落とす'; info(); L.set(false); };
    const drop = () => { mode = 'fall'; tried = true; t = 0; go.textContent = '持ち上げる'; info(); L.set(true); };
    const info = () => {
      if (mode !== 'done') { read.innerHTML = mode === 'hold' ? `床から <b>${fx((H - y0) * 100, 0)} cm</b> の高さで持っている。放すと、0.1秒ごとに写真が写る` : '落下中…'; return; }
      read.innerHTML = list().map((k) => { const g = gap(k); return `<b>${k}枚</b>：` + (!g ? '写真が足りない。もっと高い所から落とそう' : !g.ok ? '間隔がまだ広がっている途中。もっと高い所から落とそう' : `最後の間隔 <b>${fx(g.d * 100, 1)} cm</b> → 速さ <b>${fx(g.d / DT, 1)} m/s</b>${race ? '' : `　速さが一定なので、抵抗力＝重さ＝<b>${fx(k * W1 * 1e3, 1)} mN</b>`}`); }).join('　');
    };
    const Y = (a, y) => 30 + y / H * (a.h - 62);
    const cup = (a, x, y, k, ghost) => {
      const g = a.g, py = Y(a, y); g.beginPath(); g.moveTo(x - 17, py - 9); g.lineTo(x - 11, py); g.lineTo(x + 11, py); g.lineTo(x + 17, py - 9);
      if (ghost) { g.strokeStyle = C.ink2; g.lineWidth = 1.2; g.stroke(); return; }
      g.closePath(); g.fillStyle = C.x; g.fill(); for (let i = 1; i < k; i++) a.seg(x - 17, py - 9 - i * 3, x + 17, py - 9 - i * 3, C.x, 2);
    };
    const frame = (dt) => {
      if (mode === 'fall') { t += dt; if (list().every((k) => y0 + TB.cup.y(k, t) >= H)) { mode = 'done'; for (const k of list()) { const g = gap(k); if (g?.ok) rec.set(k, g.d / DT); } info(); L.set(false); return; } }
      const a = P[0].begin(), slim = a.w < 420, xs = race ? (slim ? [a.w * .47, a.w * .68] : [a.w * .42, a.w * .72]) : [a.w * .46];
      a.seg(46, Y(a, 0), 46, Y(a, H), C.ink2); for (let q = 0; q <= 25; q++) { const y = Y(a, q / 10), big = q % 5 === 0; a.seg(46 - (big ? 9 : 5), y, 46, y, C.ink2); if (big) a.text(String(250 - q * 10), 34, y, C.ink2, 'right', 'middle'); }
      a.text('床からの高さ（cm）', 8, 4, C.ink2, 'left', 'top'); a.seg(46, Y(a, H) + 1, a.w - 8, Y(a, H) + 1, C.ink, 3);
      list().forEach((k, i) => {
        const x = xs[i], y = at(k); if (mode !== 'hold') shots(k).forEach((s) => cup(a, x, s, k, true));
        cup(a, x, y, k); if (race) a.text(k + '枚', x, a.h - 24, C.ink, 'center', 'top', '700');
        const g = mode === 'done' && gap(k);
        if (g) { const p = Y(a, g.a), q = Y(a, g.b), left = race && slim && !i, z = left ? x - 25 : x + 25; a.seg(z, p, z, q, C.v, 3); a.seg(z - 5, p, z + 5, p, C.v, 2); a.seg(z - 5, q, z + 5, q, C.v, 2); a.text(fx(g.d * 100, 1) + ' cm', z + (left ? -8 : 9), (p + q) / 2, C.v, left ? 'right' : 'left', 'middle', '700'); }
        if (!race && mode === 'fall') {
          const v = TB.cup.v(k) * Math.tanh(9.8 * t / TB.cup.v(k)), w = k * W1 * 1e3 * 3.2, d = c * v * v * 1e3 * 3.2, z = x + 62, py = Y(a, y) - 5;
          a.arrow(z, py, z, py + w + 8, C.ink, 3); if (d > 1) a.arrow(z, py, z, py - d - 8, C.a, 3); a.text('重さ', z + 10, py + w / 2 + 6, C.ink, 'left', 'middle', '700'); a.text('抵抗力', z + 10, py - max(14, d / 2 + 6), C.a, 'left', 'middle', '700');
        }
      });
      if (!tried) a.text('つまんで高さを変え、放す', (xs[0] + (xs[1] || xs[0])) / 2 + 14, Y(a, y0) + 18, C.ink, 'center', 'top', '700');
      const b = P[1].begin(), pts = [...rec].sort((p, q) => p[0] - q[0]);
      if (race) {
        b.view(40, 30, b.w - 56, b.h - 80, [0, 6.6], [0, 3.4]); b.axes({ xt: [1, 2, 3, 4, 5, 6], yt: [0, 1, 2, 3], xl: '重ねた枚数' }); b.text('一定になった速さ（m/s）', b.vx - 26, 4, C.ink, 'left', 'top', '700');
        for (const [k, v] of pts) b.dot(b.X(k), b.Y(v), 6, C.v);
      } else {
        const X = (v) => sq ? v * v : v; b.view(44, 30, b.w - 60, b.h - 80, [0, sq ? 9.8 : 3.3], [0, 20]);
        b.axes({ xt: sq ? [0, 2, 4, 6, 8] : [0, 1, 2, 3], yt: [0, 5, 10, 15, 20], xl: sq ? '速さの2乗（m²/s²）' : '速さ（m/s）' }); b.text('抵抗力（mN）', b.vx - 30, 4, C.a, 'left', 'top', '700');
        if (sq && pts.length > 1) b.path([[0, 0], [9.8, 9.8 * c * 1e3]], C.volt, 1.5, [6, 5]);
        for (const [k, v] of pts) b.dot(b.X(X(v)), b.Y(k * W1 * 1e3), 6, C.a);
      }
      if (!pts.length) b.text('一定の速さが測れると、点がつく', b.vx + b.vw / 2, b.vy + b.vh / 2, C.ink2, 'center', 'middle');
    };
    drag(cvs[0], (px, py) => { y0 = max(0, min(2, Math.round((py - 30) / (P[0].h - 62) * H * 20) / 20)); mode = 'hold'; t = 0; go.textContent = '落とす'; info(); L.set(false); }, () => drop());
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* 雨粒が終端速度に落ち着くまで（抵抗は速さの2乗、C = 0.5） */
  TB.rain = { v: (d) => sqrt(8 * 1000 * 9.8 * (d / 2000) / (3 * .5 * 1.2)) };   // d は直径[mm]
  S.raindrop = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), G = 9.8, TM = 4; let t = 0, run = false, off = 0, curve = [];
    for (const q of cvs) q.style.height = '330px';
    const d = slider(ctls, '雨粒の直径', 1, 5, .5, 2, (v) => fx(v, 1) + ' mm', () => reset()), v0 = slider(ctls, '最初の速さ（下向き）', 0, 20, .5, 0, (v) => fx(v, 1) + ' m/s', () => reset());
    const [go] = buttons(ctls, [['落とす', () => { t = 0; run = true; L.set(true); }, 'main']]);
    const vt = () => TB.rain.v(d.v), at = (s) => curve[min(curve.length - 1, Math.round(s / TM * (curve.length - 1)))][1];
    const reset = () => { t = 0; run = false; const V = vt(), h = TM / 4000; let v = v0.v; curve = []; for (let i = 0; i <= 4000; i++) { if (i % 10 === 0) curve.push([i * h, v]); const k = G * (1 - v * v / V / V), m = v + k * h / 2; v += G * (1 - m * m / V / V) * h; } info(); L?.set(false); };
    const info = () => { const V = vt(), v = at(t); read.innerHTML = `時刻 <b>${fx(t)}</b> 秒　速さ <b>${fx(v, 1)} m/s</b>　抵抗力は重さの <b>${fx(v * v / V / V)}</b> 倍　終端速度 <b>${fx(V, 1)} m/s</b>`; };
    const frame = (dt) => {
      if (run) { t = min(TM, t + dt * .5); off += at(t) * dt * 26; info(); if (t >= TM) { run = false; L.set(false); return; } }
      const a = P[0].begin(), g = a.g, V = vt(), v = at(t), cx = a.w / 2, cy = a.h * .47, r = 6 + d.v * 4, S0 = 66, D = min(118, S0 * v * v / V / V);
      for (let i = 0; i < 16; i++) { const x = (i * 97 % 100) / 100 * a.w, span = a.h + 60, y = ((i * 61 - off) % span + span) % span - 30; a.seg(x, y, x, y + 6 + v * 1.6, C.rule, 1.5); }
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = C.x; g.fill();
      a.arrow(cx, cy, cx, cy + S0 + r * .4, C.ink, 3.5); a.text('重力', cx + 14, cy + S0, C.ink, 'left', 'middle', '700');
      if (D > 3) { a.arrow(cx, cy, cx, cy - D - r * .4, C.a, 3.5); a.text('抵抗力', cx + 14, cy - max(r + 8, D), C.a, 'left', 'middle', '700'); }
      a.text('流れる線は、雨粒から見た空気の動き', 10, a.h - 8, C.ink2, 'left', 'bottom');
      const b = P[1].begin(); b.view(36, 28, b.w - 52, b.h - 76, [0, TM], [0, 21]); b.axes({ xt: [0, 1, 2, 3, 4], yt: [0, 5, 10, 15, 20], xl: '時間（秒）' }); b.text('速さ（m/s）', b.vx - 24, 4, C.v, 'left', 'top', '700');
      b.path([[0, v0.v], [TM, v0.v + G * TM]], C.ink2, 1.5, [3, 5]); b.path([[0, V], [TM, V]], C.volt, 1.5, [8, 5]); b.path(curve, C.v, 2.5);
      b.text('空気がないとき', b.w - 16, 4, C.ink2, 'right', 'top'); b.text('終端速度', b.vx + b.vw - 4, b.Y(V) + 6, C.volt, 'right', 'top', '700');
      b.ringdot(b.X(0), b.Y(v0.v), 7, C.v); if (t) b.dot(b.X(t), b.Y(v), 6, C.v);
    };
    drag(cvs[1], (px, py) => { const b = P[1]; v0.v = max(0, min(20, Math.round((b.vy + b.vh - py) / b.vh * 21 * 2) / 2)); reset(); }, () => go.click());
    let L; reset(); L = loop(cvs[0], frame, false); L.draw();
  };

  /* 水滴の大きさと終端速度（両対数）。抵抗係数はシラー–ナウマンの式 24/Re·(1+0.15Re^0.687)、Re > 1000 では 0.44 */
  TB.drop = (r) => {
    const ro = 1.2, eta = 1.8e-5, W = 4 / 3 * PI * r ** 3 * 1000 * 9.8, F = (v) => { const Re = 2 * r * v * ro / eta, C = Re < 1000 ? 24 / Re * (1 + .15 * Re ** .687) : .44; return C * ro * PI * r * r * v * v / 2; };
    let a = 1e-9, b = 100; for (let i = 0; i < 80; i++) { const m = sqrt(a * b); F(m) < W ? a = m : b = m; }
    return { v: a, Re: 2 * r * a * ro / eta, visc: 6 * PI * eta * r * a / W, slow: 2 * 1000 * 9.8 * r * r / 9 / eta, fast: TB.rain.v(r * 2000) };
  };
  S.dropsize = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), lg = Math.log10, A = -6, B = lg(3e-3), pts = []; for (let i = 0; i <= 120; i++) { const q = A + (B - A) * i / 120; pts.push([q, lg(TB.drop(10 ** q).v)]); }
    for (const q of cvs) q.style.height = '330px';
    const len = (r) => r < 1e-4 ? fx(r * 1e6, r < 1e-5 ? 1 : 0) + ' μm' : fx(r * 1e3, 2) + ' mm', spd = (v) => v < .01 ? fx(v * 1e3, 2) + ' mm/s' : v < 1 ? fx(v * 100, 1) + ' cm/s' : fx(v, 1) + ' m/s';
    const span = (s) => s > 86400 * 2 ? fx(s / 86400, 0) + ' 日' : s > 5400 ? fx(s / 3600, 0) + ' 時間' : fx(s / 60, 0) + ' 分';
    const s = slider(ctls, '水滴の半径', A, B, .01, -5, (q) => len(10 ** q), () => upd());
    const set = (r) => { s.v = lg(r); upd(); }; buttons(ctls, [['雲の粒', () => set(1e-5)], ['霧雨', () => set(1e-4)], ['雨粒', () => set(1e-3)]]);
    const upd = () => { const o = TB.drop(10 ** s.v); read.innerHTML = `終端速度 <b>${spd(o.v)}</b>　1 km落ちるのに <b>${span(1000 / o.v)}</b>　レイノルズ数 <b>${o.Re < .1 ? fx(o.Re, 3) : o.Re < 10 ? fx(o.Re, 1) : fx(o.Re, 0)}</b>`; L?.draw(); };
    const frame = () => {
      const a = P[0].begin(), o = TB.drop(10 ** s.v); a.view(74, 28, a.w - 90, a.h - 76, [A, B + .1], [-4.2, 1.5]);
      a.axes({ xt: [-6, -5, -4, -3], yt: [-4, -3, -2, -1, 0, 1], xl: '半径', xf: (q) => ({ '-6': '1 μm', '-5': '10 μm', '-4': '0.1 mm', '-3': '1 mm' })[q], yf: (q) => ({ '-4': '0.1 mm/s', '-3': '1 mm/s', '-2': '1 cm/s', '-1': '10 cm/s', 0: '1 m/s', 1: '10 m/s' })[q] }); a.text('終端速度', 8, 4, C.v, 'left', 'top', '700');
      a.path([A, B + .1].map((q) => [q, lg(TB.drop(10 ** q).slow)]), C.volt, 1.5, [7, 5]); a.path([A, B + .1].map((q) => [q, lg(TB.drop(10 ** q).fast)]), C.a, 1.5, [2, 4]); a.path(pts, C.v, 3);
      a.text('ねばりだけの式', a.X(-4.25), a.Y(-2.2), C.volt, 'left', 'middle', '700'); a.text('速さの2乗の式', a.X(-5.9), a.Y(.02), C.a, 'left', 'middle', '700');
      a.dot(a.X(s.v), a.Y(lg(o.v)), 8, C.v);
      const b = P[1].begin(), w = b.w - 32, vis = min(1, o.visc); b.text('抵抗力の内訳', 16, 4, C.ink, 'left', 'top', '700');
      const bar = (y, f, c, name) => { b.g.fillStyle = C.soft; b.g.fillRect(16, y, w, 26); b.g.fillStyle = c; b.g.fillRect(16, y, w * f, 26); b.text(`${name}　${fx(f * 100, 0)}%`, 16, y - 6, C.ink, 'left', 'bottom'); };
      bar(b.h * .27, vis, C.volt, '空気のねばりによる分'); bar(b.h * .53, 1 - vis, C.a, '空気を押しのける分');
      b.text(o.Re < 1 ? 'ねばりが主役' : o.Re < 100 ? '両方が効いている' : '押しのける分が主役', 16, b.h * .78, C.ink, 'left', 'middle', '700');
    };
    drag(cvs[0], (px) => { const a = P[0]; s.v = max(A, min(B, A + (px - a.vx) / a.vw * (B + .1 - A))); upd(); });
    const L = loop(cvs[0], frame, false); upd();
  };

  /* 板を傾けて、滑り始める角度を測る */
  S.slope = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), G = 9.8, RAD = PI / 180; for (const q of cvs) q.style.height = '330px';
    let m = 1, mu = [.5, .3], th = 10, aim = 10, s = .8, v = 0, moving = false, trace = [], tried = false; const rec = new Map();
    const group = (list, get, set) => { const bs = buttons(ctls, list.map(([n, q]) => [n, () => { set(q); mk(); back(); }])), mk = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', list[i][1] === get())); mk(); };
    const A = slider(ctls, '板の傾き', 0, 50, .5, th, (q) => fx(q, 1) + '°', () => { aim = A.v; tried = true; L.set(true); });
    const WOOD = mu, RUB = [.8, .6]; group([['軽い箱（1 kg）', 1], ['重い箱（2 kg）', 2]], () => m, (q) => m = q); group([['木の板', WOOD], ['ゴムを張った板', RUB]], () => mu, (q) => mu = q);
    buttons(ctls, [['箱を戻す', () => back(), 'main']]);
    const back = () => { s = .8; v = 0; moving = false; trace = []; th = aim = 10; A.v = 10; info(); L.set(false); };
    const pull = () => m * G * sin(th * RAD), N = () => m * G * cos(th * RAD), fr = () => moving ? mu[1] * N() : pull(), key = () => `${m} kgの箱・${mu === WOOD ? '木' : 'ゴム'}`;
    const info = () => { read.innerHTML = (s <= .02 ? '下まで滑り落ちた。「箱を戻す」で、もう一度試せる' : `坂に沿って引く力 <b>${fx(pull(), 1)} N</b>　摩擦力 <b>${fx(fr(), 1)} N</b>　板が支える力 <b>${fx(N(), 1)} N</b>　${moving ? '滑っている' : '止まっている'}`) + (rec.size ? '<br>滑り始めた角度：' + [...rec].map(([k, q]) => `${k} <b>${fx(q, 1)}°</b>`).join('、') : ''); };
    const geo = (a) => { const x0 = 28, y0 = a.h - 40, len = min(a.w - 60, (a.h - 96) / sin(50 * RAD)); return { x0, y0, len }; };
    const frame = (dt) => {
      if (dt) {
        const d = aim - th, st = 14 * dt; th = abs(d) <= st ? aim : th + Math.sign(d) * st;
        if (!moving && s > .02 && Math.tan(th * RAD) > mu[0]) { th = Math.atan(mu[0]) / RAD; trace.push([th, pull()]); moving = true; rec.set(key(), th); }
        if (moving) { v += G * (sin(th * RAD) - mu[1] * cos(th * RAD)) * dt; s -= v * dt * .5; if (v <= 0) { v = 0; moving = false; } if (s <= 0) { s = 0; v = 0; moving = false; } }
        if (s > .02) trace.push([th, fr()]); info(); if (!moving && th === aim) { L.set(false); return; }
      }
      const a = P[0].begin(), g = a.g, { x0, y0, len } = geo(a), q = th * RAD, H = m > 1 ? 46 : 34, u = [cos(q), -sin(q)], k = [-sin(q), -cos(q)], d = H / 2 + 4 + s * (len - H - 8);
      a.seg(8, y0 + 8, a.w - 8, y0 + 8, C.ink2, 1.5); a.seg(x0, y0, x0 + len * u[0], y0 + len * u[1], mu === WOOD ? C.ink2 : C.ink, 7); a.ringdot(x0 + len * u[0], y0 + len * u[1], 8, C.shu);
      g.strokeStyle = C.ink2; g.lineWidth = 1.2; g.beginPath(); g.arc(x0, y0, 52, -q, 0); g.stroke(); a.text(fx(th, 1) + '°', x0 + 58, y0 - 4, C.ink, 'left', 'bottom', '700');
      const bx = x0 + d * u[0], by = y0 + d * u[1], cx = bx + k[0] * (H / 2 + 4), cy = by + k[1] * (H / 2 + 4);
      g.save(); g.translate(cx, cy); g.rotate(-q); g.fillStyle = C.x; g.globalAlpha = .35; g.beginPath(); g.roundRect(-H / 2, -H / 2, H, H, 4); g.fill(); g.globalAlpha = 1; g.strokeStyle = C.x; g.lineWidth = 2; g.stroke(); g.restore();
      const z = 3.4, w = m * G * z, n = N() * z, f = fr() * z; a.arrow(cx, cy, cx, cy + w, C.ink, 3); a.arrow(cx, cy, cx + k[0] * n, cy + k[1] * n, C.volt, 3); if (f > 1) { const ex = bx + u[0] * (H / 2 + 5) + k[0] * 9, ey = by + u[1] * (H / 2 + 5) + k[1] * 9; a.arrow(ex, ey, ex + u[0] * (f + 8), ey + u[1] * (f + 8), C.a, 3.5); }
      a.text('重力', 10, 6, C.ink, 'left', 'top', '700'); a.text('板が支える力', 48, 6, C.volt, 'left', 'top', '700'); a.text('摩擦力', 138, 6, C.a, 'left', 'top', '700');
      if (!tried) a.text('板の端をつまんで傾ける', min(a.w - 12, x0 + len * u[0] + 6), y0 + len * u[1] - 16, C.ink, 'right', 'bottom', '700');
      const b = P[1].begin(); b.view(36, 28, b.w - 52, b.h - 76, [0, 50], [0, 16.5]); b.axes({ xt: [0, 10, 20, 30, 40, 50], yt: [0, 5, 10, 15], xl: '板の傾き（度）' }); b.text('力（N）', b.vx - 24, 4, C.ink, 'left', 'top', '700');
      b.fn((x) => m * G * sin(x * RAD), 0, 50, C.ink2, 1.5, [6, 5]); b.text('坂に沿って引く力（破線）', b.w - 14, 4, C.ink2, 'right', 'top'); if (trace.length > 1) b.path(trace, C.a, 3); b.dot(b.X(th), b.Y(s <= .02 ? 0 : fr()), 6, C.a);
      for (const [nm, x] of rec) { const y = b.Y((nm[0] === '1' ? 1 : 2) * G * sin(x * RAD)); b.ringdot(b.X(x), y, 6, C.shu); }
    };
    drag(cvs[0], (px, py) => { const { x0, y0 } = geo(P[0]); tried = true; aim = max(0, min(50, Math.round(atan2(y0 - py, max(1, px - x0)) / RAD * 2) / 2)); A.v = aim; L.set(true); });
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* 一様な磁場の中の陽子 */
  TB.gyro = { T: (B) => 2 * PI * 1.673e-27 / (1.602e-19 * B), r: (v, B) => 1.673e-27 * v / (1.602e-19 * B) };
  S.gyro = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), R = 178; for (const q of cvs) q.style.height = '360px';
    let B = 50e-6, t = 0, run = false, tried = false, ang = PI / 2; const rec = new Map();
    const s = slider(ctls, '陽子の速さ', 50, 400, 10, 200, (q) => fx(q, 0) + ' km/s', () => fire());
    const bs = buttons(ctls, [['地磁気くらいの磁場', () => pick(50e-6)], ['2倍の磁場', () => pick(100e-6)]]), pick = (b) => { B = b; mark(); fire(); }, mark = () => bs.forEach((x, i) => x.setAttribute('aria-pressed', (i ? 100e-6 : 50e-6) === B)); mark();
    buttons(ctls, [['打ち出す', () => fire(), 'main'], ['記録を消す', () => { rec.clear(); L.draw(); }]]);
    const T = () => TB.gyro.T(B), rad = () => TB.gyro.r(s.v * 1e3, B);
    const fire = () => { t = 0; run = true; tried = true; info(); L.set(true); };
    const info = () => { read.innerHTML = `速さ <b>${fx(s.v, 0)} km/s</b>　円の半径 <b>${t >= T() ? fx(rad(), 0) + ' m' : '測定中…'}</b>　1周の時間 <b>${t >= T() ? fx(T() * 1e3) + ' ミリ秒' : '測定中…'}</b>`; };
    // 打ち出す点を固定し、向き ang へ打つ。磁場は紙面から手前向きなので、正の電荷は時計回り
    const pos = (q) => { const r = rad(), w = 2 * PI / T(); return [r * (sin(ang) - sin(ang - w * q)), r * (cos(ang - w * q) - cos(ang))]; };
    const org = (a) => ({ k: min(a.w, a.h) / 2 / R, x: a.w / 2, y: a.h / 2 });        // どの向きに打っても、円が画面に収まる縮尺
    const frame = (dt) => {
      if (run && dt) { const t0 = t; t += dt / 3e3; if (t0 < T() && t >= T()) { rec.set(`${s.v},${B}`, [s.v, T() * 1e3, B]); info(); } if (t > 2 * T()) { t = 2 * T(); run = false; L.set(false); return; } }
      const a = P[0].begin(), g = a.g, { k, x, y } = org(a), Z = (q) => { const [u, w] = pos(q); return [x + u * k, y - w * k]; };
      for (let i = 0; i * 44 < a.w; i++) for (let j = 0; j * 44 < a.h; j++) { const X = 22 + i * 44, Y0 = 30 + j * 44; g.strokeStyle = C.rule; g.lineWidth = 1.3; g.beginPath(); g.arc(X, Y0, B > 60e-6 ? 7 : 5, 0, 7); g.stroke(); g.fillStyle = C.rule; g.beginPath(); g.arc(X, Y0, B > 60e-6 ? 2.6 : 1.6, 0, 7); g.fill(); }
      g.strokeStyle = C.x; g.lineWidth = 2; g.beginPath(); const e = min(t, T()); for (let i = 0; i <= 120; i++) { const p = Z(e * i / 120); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
      const [X, Y1] = Z(t), q = ang - 2 * PI * t / T(), l = 18 + s.v * .13, f = 10 + s.v * B / 50e-6 * .09;
      a.arrow(X, Y1, X + l * cos(q), Y1 - l * sin(q), C.v, 3); a.arrow(X, Y1, X + f * sin(q), Y1 + f * cos(q), C.a, 3); a.dot(X, Y1, 8, C.x);
      a.text('速度', 10, 6, C.v, 'left', 'top', '700'); a.text('磁場から受ける力', 48, 6, C.a, 'left', 'top', '700'); a.seg(a.w - 16 - 50 * k, a.h - 12, a.w - 16, a.h - 12, C.ink, 2.5); a.text('50 m', a.w - 16 - 25 * k, a.h - 17, C.ink, 'center', 'bottom');
      if (!tried) a.text('陽子から矢印を引き出して、放す', x + 24, y + 34, C.ink, 'left', 'top', '700');
      const b = P[1].begin(); b.view(40, 28, b.w - 56, b.h - 76, [0, 430], [0, 1.7]); b.axes({ xt: [0, 100, 200, 300, 400], yt: [0, .5, 1, 1.5], yf: (z) => fx(z, 1), xl: '速さ（km/s）' }); b.text('1周の時間（ミリ秒）', b.vx - 28, 4, C.ink, 'left', 'top', '700');
      for (const [v, z, m] of rec.values()) b.dot(b.X(v), b.Y(z), 6, m === B ? C.volt : C.ink2); if (!rec.size) b.text('1周すると、点がつく', b.vx + b.vw / 2, b.vy + b.vh / 2, C.ink2, 'center', 'middle');
    };
    drag(cvs[0], (px, py) => { const { x, y } = org(P[0]), dx = px - x, dy = y - py, h = Math.hypot(dx, dy); tried = true; run = false; t = 0; L.set(false); if (h > 12) { ang = atan2(dy, dx); s.v = max(50, min(400, Math.round((h - 18) / .13 / 10) * 10)); } info(); L.draw(); }, () => fire());
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };
  S.heroRain = (cv) => {            // 大きい雨粒ほど速く、霧の粒は漂う
    const p = new Plot(cv); let t = 0; const N = 46, f = (i, k) => { const s = Math.sin(i * k) * 43758.5; return s - Math.floor(s); }, top = Array.from({ length: N }, (_, i) => i).sort((a, b) => f(b, 12.9) - f(a, 12.9))[0];
    loop(cv, (dt) => {
      t += dt; p.begin(); const { w: W, h: H, g } = p;
      for (let i = 0; i < 70; i++) { const y = (f(i, 7.1) * H + t * 1.6) % H; g.beginPath(); g.arc((f(i, 3.3) * W + sin(t * .3 + i) * 7 + W) % W, y, 1.3, 0, 7); g.fillStyle = '#ffffff66'; g.fill(); }
      for (let i = 0; i < N; i++) { const d = .6 + 3.6 * f(i, 12.9) ** 2, v = 70 * sqrt(d), x = f(i, 78.2) * W, sp = H + 80, y = (f(i, 37.7) * sp + t * v) % sp - 30, r = 1.6 + d * 2.1, big = i === top;
        p.seg(x, y - r - v * .22, x, y - r - 2, '#ffffff38', max(1, r * .5)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = big ? '#e8502f' : '#ffffffd8'; g.fill(); }
    }).draw();
  };

  /* ===== 力学 第2章「運動の法則」 ===== */
  /* 床を替えて、木の板を滑らせる（減速は、速さによらず一定） */
  TB.puck = [['じゅうたん', 4], ['木の床', 1.5], ['氷', .3], ['空気の台', .01]];
  S.puck = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), XL = 4, TM = 2.4; for (const q of cvs) q.style.height = '300px'; let k = 0, x = 0, t = 0, run = false, tried = false; const rec = new Map();
    const s = slider(ctls, '押し出す速さ', 1, 3, .1, 2, (q) => fx(q, 1) + ' m/s', () => back());
    const bs = buttons(ctls, TB.puck.map(([n], i) => [n, () => { k = i; mark(); back(); }])), mark = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); mark();
    buttons(ctls, [['滑らせる', () => go(), 'main'], ['記録を消す', () => { rec.clear(); back(); }]]);
    const A = () => TB.puck[k][1], vt = (q) => max(0, s.v - A() * q), xt = (q) => { const e = min(q, s.v / A()); return s.v * e - A() * e * e / 2; }, end = () => { let e = min(TM, s.v / A()); if (xt(e) > XL) { let a = 0, b = e; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; xt(m) < XL ? a = m : b = m; } e = a; } return e; };
    const back = () => { t = 0; run = false; info(); L.set(false); }, go = () => { t = 0; run = true; tried = true; L.set(true); };
    const info = () => { const d = t >= end() - 1e-6; read.innerHTML = `<b>${TB.puck[k][0]}</b>　時刻 <b>${fx(t)}</b> 秒　速さ <b>${fx(vt(t))} m/s</b>　進んだ距離 <b>${fx(xt(t))} m</b>${d ? (vt(t) > .01 ? '　端まで来たが、まだ動いている' : '　止まった') : ''}`; };
    const geo = (a) => ({ x0: 78, w: a.w - 100, y: a.h * .55 });
    const frame = (dt) => {
      if (run && dt) { t = min(end(), t + dt); if (t >= end()) { run = false; rec.set(k, [s.v, A(), t]); info(); L.set(false); return; } info(); }
      const a = P[0].begin(), g = a.g, { x0, w, y } = geo(a), X = (q) => x0 + q / XL * w, pull = t ? 0 : (s.v - 1) * 18 + 6;
      g.fillStyle = C.soft; g.fillRect(6, y, a.w - 12, 14); a.seg(6, y, a.w - 6, y, C.ink2, 2);
      for (let i = 0; i * 9 < a.w - 16; i++) if (k === 0) a.seg(10 + i * 9, y, 13 + i * 9, y - 6, C.ink2); else if (k === 1 && i % 5 === 0) a.seg(10 + i * 9, y + 1, 10 + i * 9, y + 13, C.rule); else if (k === 3 && i % 2) a.seg(10 + i * 9, y - 1, 10 + i * 9, y - 5, C.x);
      for (let q = 0; q <= XL; q++) { a.seg(X(q), y + 14, X(q), y + 21, C.ink2); a.text(q + ' m', X(q), y + 24, C.ink2, 'center', 'top'); }
      const box = (q, al) => { g.globalAlpha = al; g.fillStyle = C.x; g.beginPath(); g.roundRect(X(q) - 15 - pull, y - 26, 30, 19, 4); g.fill(); g.globalAlpha = 1; };
      if (t) for (let i = 0; i * .2 <= t; i++) box(xt(i * .2), .22); box(xt(t), 1);
      if (vt(t) > .03) a.arrow(X(xt(t)) - pull, y - 42, X(xt(t)) - pull + vt(t) * 22 + 8, y - 42, C.v, 3); a.text('速度', 10, 6, C.v, 'left', 'top', '700');
      if (!tried) a.text('板をつまんで左へ引き、放す', 22, y - 62, C.ink, 'left', 'bottom', '700');
      const b = P[1].begin(); b.view(34, 28, b.w - 50, b.h - 76, [0, TM], [0, 3.2]); b.axes({ xt: [0, .5, 1, 1.5, 2], yt: [0, 1, 2, 3], xl: '時間（秒）' }); b.text('速さ（m/s）', b.vx - 24, 4, C.v, 'left', 'top', '700');
      for (const [j, [v0, d, e]] of rec) { if (j === k && run) continue; const c = j === k ? C.v : C.ink2; b.path([[0, v0], [e, max(0, v0 - d * e)]], c, 2); b.text(TB.puck[j][0], b.X(e) + (j > 1 ? -4 : 5), b.Y(max(0, v0 - d * e)) - 5, c, j > 1 ? 'right' : 'left', 'bottom'); }
      if (t) { b.path([[0, s.v], [t, vt(t)]], C.v, 3); b.dot(b.X(t), b.Y(vt(t)), 5, C.v); }
    };
    drag(cvs[0], (px) => { const { x0 } = geo(P[0]); tried = true; s.v = max(1, min(3, 1 + (x0 - px - 6) / 18)); back(); }, () => go());
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* 伸びを一定に保ったばねで台車を引く。ばね1本 0.50 N、台車1台 0.50 kg */
  TB.cart = { a: (n, m) => n / m, T: (n, m) => sqrt(4 * m / n) };
  S.cart = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), XL = 2; for (const q of cvs) q.style.height = '320px'; let t = 0, run = false, by = 0; const rec = new Map();
    const n = slider(ctls, 'ばねの数（引く力）', 1, 3, 1, 1, (q) => q + ' 本', () => back()), m = slider(ctls, '台車の数（動かす量）', 1, 3, 1, 1, (q) => q + ' 台', () => back());
    buttons(ctls, [['引く', () => { t = 0; run = true; L.set(true); }, 'main'], ['記録を消す', () => { rec.clear(); back(); }]]);
    const ax = buttons(ctls, [['横軸：ばねの数', () => { by = 0; mark(); L.draw(); }], ['横軸：台車の数', () => { by = 1; mark(); L.draw(); }]]), mark = () => ax.forEach((b, i) => b.setAttribute('aria-pressed', i === by)); mark();
    const T = () => TB.cart.T(n.v, m.v), back = () => { t = 0; run = false; info(); L.set(false); };
    const info = () => { const d = t >= T() - 1e-9; read.innerHTML = `ばね <b>${n.v}</b> 本、台車 <b>${m.v}</b> 台　2.0 mを進む時間 <b>${d ? fx(T()) + ' 秒' : t ? '測定中…' : '—'}</b>　加速度 <b>${d ? `2×2.0÷${fx(T())}² ＝ ${fx(TB.cart.a(n.v, m.v))} m/s²` : '—'}</b>`; };
    const frame = (dt) => {
      if (run && dt) { t = min(T(), t + dt); if (t >= T()) { run = false; rec.set(`${n.v},${m.v}`, [n.v, m.v]); info(); L.set(false); return; } info(); }
      const a = P[0].begin(), g = a.g, y = a.h * .66, k = (a.w - 170) / XL, x0 = 40, X = (q) => x0 + q * k, q = TB.cart.a(n.v, m.v) * t * t / 2, cx = X(q);
      a.seg(6, y, a.w - 6, y, C.ink2, 2.5); for (let i = 0; i <= 4; i++) { a.seg(X(i / 2), y, X(i / 2), y + 8, C.ink2); a.text(fx(i / 2, 1), X(i / 2), y + 11, C.ink2, 'center', 'top'); } a.text('進んだ距離（m）', X(2), y + 30, C.ink2, 'right', 'top');
      if (t) for (let i = 0; i * .2 <= t; i++) { const z = X(TB.cart.a(n.v, m.v) * (i * .2) ** 2 / 2); a.dot(z, y + 3, 4, C.ink2); }
      for (let i = 0; i < m.v; i++) { g.fillStyle = C.x; g.globalAlpha = .75; g.beginPath(); g.roundRect(cx - 24, y - 26 - i * 19, 48, 17, 3); g.fill(); g.globalAlpha = 1; } a.dot(cx - 14, y - 5, 5, C.ink); a.dot(cx + 14, y - 5, 5, C.ink);
      for (let i = 0; i < n.v; i++) { const h = y - 18 - i * 17; a.spring(cx + 24, h, cx + 86, h, C.a, 7, 6); } a.seg(cx + 88, y - 28 - (n.v - 1) * 17, cx + 88, y - 8, C.ink, 5); a.arrow(cx + 90, y - 18 - (n.v - 1) * 8.5, cx + 112, y - 18 - (n.v - 1) * 8.5, C.ink, 3);
      a.text('ばねの伸びは、いつも同じ', 10, 6, C.a, 'left', 'top', '700');
      const b = P[1].begin(), pts = [...rec.values()].filter((p) => p[1 - by] === (by ? n.v : m.v)); b.view(34, 28, b.w - 50, b.h - 76, [0, 3.4], [0, 3.4]);
      b.axes({ xt: [1, 2, 3], yt: [0, 1, 2, 3], xl: by ? `台車の数（ばねは${n.v}本）` : `ばねの数（台車は${m.v}台）` }); b.text('加速度（m/s²）', b.vx - 24, 4, C.a, 'left', 'top', '700');
      for (const p of pts) b.dot(b.X(p[by]), b.Y(p[0] / p[1]), 6, C.a); if (!pts.length) b.text('2.0 mを走ると、点がつく', b.vx + b.vw / 2, b.vy + b.vh / 2, C.ink2, 'center', 'middle');
      if (pts.length > 2) by ? b.fn((u) => n.v / u, .9, 3.4, C.volt, 1.5, [6, 5]) : b.path([[0, 0], [3.4, 3.4 / m.v]], C.volt, 1.5, [6, 5]);
    };
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* ばねをはさんだ二つの台車。k = 200 N/m を 10 cm 縮めて放す。 data-view="p" では、質量×速度を記録する */
  TB.recoil = (m1, m2, t) => { const mu = m1 * m2 / (m1 + m2), w = sqrt(200 / mu), e = PI / 2 / w, q = min(t, e), J = 20 / w * sin(w * q), s = .1 * (1 - cos(w * q)); return { F: t < e ? 20 * cos(w * t) : 0, J, v1: -J / m1, v2: J / m2, x1: -(s * mu / m1) - J / m1 * (t - q), x2: s * mu / m2 + J / m2 * (t - q), gap: t < e ? .1 * cos(w * t) : 0, e }; };
  S.recoil = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), pv = fig.dataset.view === 'p', TM = .35; for (const q of cvs) q.style.height = '310px'; let t = 0, run = false, hist = [];
    const m1 = slider(ctls, '左の台車の質量', 1, 4, .5, 1, (q) => fx(q, 1) + ' kg', () => back()), m2 = slider(ctls, '右の台車の質量', 1, 4, .5, 3, (q) => fx(q, 1) + ' kg', () => back());
    buttons(ctls, [['放す', () => { t = 0; run = true; L.set(true); }, 'main'], ['縮めて戻す', () => back()]]);
    const back = () => { t = 0; run = false; info(); L.set(false); }, o = () => TB.recoil(m1.v, m2.v, t);
    const info = () => { const r = o(); read.innerHTML = `時刻 <b>${fx(t, 3)}</b> 秒　計器：左 <b>${fx(r.F, 1)} N</b>（左向き）、右 <b>${fx(r.F, 1)} N</b>（右向き）　速度：左 <b>${fx(r.v1)}</b>、右 <b>${fx(r.v2)} m/s</b>` + (pv ? `<br>質量×速度：左 <b>${fx(r.v1 * m1.v)}</b>、右 <b>${fx(r.v2 * m2.v)}</b>、合計 <b>${fx(r.v1 * m1.v + r.v2 * m2.v)} kg·m/s</b>` : ''); };
    const frame = (dt) => {
      if (run && dt) { t = min(TM, t + dt / 20); info(); if (t >= TM) { run = false; L.set(false); return; } }
      const a = P[0].begin(), g = a.g, r = o(), y = a.h * .62, k = a.w * .42, cx = a.w / 2, H1 = 24 + m1.v * 10, H2 = 24 + m2.v * 10, l = cx - 22 + r.x1 * k, R = cx + 22 + r.x2 * k;
      a.seg(6, y, a.w - 6, y, C.ink2, 2.5);
      const car = (x, H, d, m) => { g.fillStyle = C.x; g.globalAlpha = .8; g.beginPath(); g.roundRect(d < 0 ? x - 54 : x, y - 9 - H, 54, H, 4); g.fill(); g.globalAlpha = 1; a.dot(x + d * 13, y - 5, 5, C.ink); a.dot(x + d * 41, y - 5, 5, C.ink); g.fillStyle = C.volt; g.fillRect(d < 0 ? x - 6 : x, y - 30, 6, 20); a.text(fx(m, 1) + ' kg', x + d * 28, y - 9 - H / 2, C.raise, 'center', 'middle', '700'); };
      if (r.gap) a.spring(l, y - 20, R, y - 20, C.a, 7, 7); else a.spring(cx - 34, y + 22, cx + 34, y + 22, C.ink2, 7, 7);
      car(l, H1, -1, m1.v); car(R, H2, 1, m2.v);
      const f = r.F * 2.6; if (f > 3) { a.arrow(l, y - H1 - 24, l - f - 8, y - H1 - 24, C.a, 3.5); a.arrow(R, y - H2 - 24, R + f + 8, y - H2 - 24, C.a, 3.5); }
      const V = 26; if (abs(r.v1) > .05) a.arrow(l - 27, y + 40, l - 27 + r.v1 * V - 8, y + 40, C.v, 3); if (r.v2 > .05) a.arrow(R + 27, y + 40, R + 27 + r.v2 * V + 8, y + 40, C.v, 3);
      a.text('ばねから受ける力', 10, 6, C.a, 'left', 'top', '700'); a.text('速度', 130, 6, C.v, 'left', 'top', '700');
      const b = P[1].begin(), N = 90; b.view(40, 28, b.w - 54, b.h - 76, [0, pv ? .35 : .25], pv ? [-4.2, 4.2] : [-23, 23]);
      b.axes({ xt: pv ? [0, .1, .2, .3] : [0, .1, .2], yt: pv ? [-4, -2, 0, 2, 4] : [-20, -10, 0, 10, 20], yf: (q) => fx(q, 0), xl: '時間（秒）', zero: true }); b.text(pv ? '質量×速度（kg·m/s）' : '台車が受ける力（N）', b.vx - 30, 4, C.a, 'left', 'top', '700');
      const p = [], q = []; for (let i = 0; i <= N; i++) { const s = t * i / N, z = TB.recoil(m1.v, m2.v, s); p.push([s, pv ? z.v1 * m1.v : -z.F]); q.push([s, pv ? z.v2 * m2.v : z.F]); }
      if (t) { b.path(p, C.x, 2.5); b.path(q, C.volt, 2.5); if (pv) b.path([[0, 0], [t, 0]], C.ink, 3); }
      b.text('右の台車', b.vx + b.vw - 4, b.vy + 6, C.volt, 'right', 'top', '700'); b.text('左の台車', b.vx + b.vw - 4, b.vy + b.vh - 6, C.x, 'right', 'bottom', '700');
    };
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* いまの位置と速度から、Δt ずつ進めて、投げたボールの行方を求める（単純に足す方法） */
  TB.stepper = (vx, vy, h, g = 9.8) => { const p = [[0, 0]]; let x = 0, y = 0, v = vy; for (let i = 0; i < 4000; i++) { x += vx * h; const y1 = y + v * h; if (y1 <= 0 && i) { const f = y / (y - y1); p.push([x - vx * h + vx * h * f, 0]); break; } y = y1; v -= g * h; p.push([x, y]); } return p; };
  /* 並んだ箱から一つを取り出し、受ける力だけをかく */
  S.freebody = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '340px'; let k = 0;
    const bs = buttons(ctls, ['左の箱', '右の箱', '二つまとめて'].map((n, i) => [n, () => { k = i; go(); }])), F = slider(ctls, '手が押す力 F', 10, 30, 1, 24, (q) => q + ' N', () => go()), m = slider(ctls, '左の箱の質量', .5, 3, .5, 2, (q) => fx(q, 1) + ' kg', () => go()), n = slider(ctls, '右の箱の質量', .5, 3, .5, 1, (q) => fx(q, 1) + ' kg', () => go());
    const go = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); const R = F.v * n.v / (m.v + n.v), M = [m.v, n.v, m.v + n.v][k]; read.innerHTML = `横：${['手が押す <b>' + fx(F.v, 1) + ' N</b>、右の箱が押し返す <b>−' + fx(R, 1) + ' N</b>', '左の箱が押す <b>' + fx(R, 1) + ' N</b>', '手が押す <b>' + fx(F.v, 1) + ' N</b>'][k]}　縦：重力 <b>${fx(M * 9.8, 1)} N</b> と、床が押し上げる力 <b>${fx(M * 9.8, 1)} N</b>　加速度 <b>${fx(F.v / (m.v + n.v), 1)} m/s²</b>`; L?.draw(); };
    const frame = () => {
      const a = P[0].begin(), g = a.g; if (a.w < 60) return; const y = a.h * .44, z = a.w > 560 ? 1.3 : 1, q = 2.05 * z, sa = (40 + m.v * 14) * z, sb = (40 + n.v * 14) * z, x = a.w / 2 - (sa + sb) / 2 + 8, R = F.v * n.v / (m.v + n.v);
      a.seg(8, y, a.w - 8, y, k > -1 ? C.rule : C.ink2, 2);
      const box = (l, s, on, t) => { g.save(); g.globalAlpha = on ? 1 : .35; g.fillStyle = on ? C.soft : C.raise; g.strokeStyle = C.ink2; g.lineWidth = on ? 2 : 1.4; if (!on) g.setLineDash([5, 4]); g.beginPath(); g.rect(l, y - s, s, s); g.fill(); g.stroke(); g.restore(); if (on) a.text(t, l + s / 2, y - s - 8, C.ink, 'center', 'bottom', '700'); };
      box(x, sa, k !== 1, '左の箱'); box(x + sa, sb, k !== 0, '右の箱');
      const push = (to, f, h, t, d) => { a.arrow(to - d * f * q, h, to, h, C.a, 3.4); a.text(t, d > 0 ? max(34, to - max(f * q, 14)) : to + max(f * q, 14), h - 9, C.a, d > 0 ? 'right' : 'left', 'bottom', '700'); };
      if (k !== 1) push(x, F.v, y - sa * .45, '手 F', 1); if (k === 1) push(x + sa, R, y - sb * .45, '左の箱から R', 1); if (k === 0) push(x + sa, R, y - sa * .45, '右の箱から R', -1);
      const c = k === 0 ? x + sa / 2 : k === 1 ? x + sa + sb / 2 : x + (sa + sb) / 2, W = [m.v, n.v, m.v + n.v][k] * 9.8 * q, top = y - (k === 0 ? sa : k === 1 ? sb : min(sa, sb)) / 2;
      a.arrow(c + 9, top, c + 9, top + W, C.a, 3.4); a.text('重力', c + 18, max(top + W, y + 20), C.a, 'left', 'middle', '700'); a.arrow(c - 9, y + W, c - 9, y, C.a, 3.4); a.text('床が押し上げる力', c - 18, y + max(W * .6, 20), C.a, 'right', 'middle', '700');
    };
    let L; go(); L = loop(cvs[0], frame, false); L.draw();
  };

  S.stepper = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), XM = 22, YM = 9; for (const q of cvs) q.style.height = '330px'; let vx = 8, vy = 10, t = 1e9, tried = false; const rec = new Map();
    const h = slider(ctls, '刻み Δt', .02, .4, .02, .4, (q) => fx(q) + ' 秒', () => go());
    buttons(ctls, [['投げる', () => go(), 'main'], ['記録を消す', () => { rec.clear(); L.draw(); }]]);
    const R = () => 2 * vx * vy / 9.8, pts = () => TB.stepper(vx, vy, h.v), go = () => { t = 0; tried = true; const e = pts().at(-1)[0]; rec.set(h.v, e - R()); info(); L.set(true); };
    const info = () => { const p = pts(), e = p.at(-1)[0]; read.innerHTML = `最初の速度：横 <b>${fx(vx, 1)}</b>、縦 <b>${fx(vy, 1)} m/s</b>　足し算の回数 <b>${p.length - 1}</b> 回　落ちる場所 <b>${fx(e)} m</b>（ずれ <b>${fx(e - R())} m</b>）`; };
    const org = (a) => { const k = min((a.w - 56) / XM, (a.h - 70) / YM); return { k, x0: 34, y0: a.h - 36 }; };
    const frame = (dt) => {
      if (dt) { t += dt; }
      const a = P[0].begin(), { k, x0, y0 } = org(a), X = (q) => x0 + q * k, Y = (q) => y0 - q * k, p = pts(), n = min(p.length - 1, Math.floor(t / h.v)), g = a.g;
      a.seg(8, y0, a.w - 8, y0, C.ink2, 2); for (let q = 0; q <= 20; q += 5) { a.seg(X(q), y0, X(q), y0 + 6, C.ink2); a.text(q + ' m', X(q), y0 + 9, C.ink2, 'center', 'top'); }
      g.strokeStyle = C.ink2; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 80; i++) { const q = 2 * vy / 9.8 * i / 80; i ? g.lineTo(X(vx * q), Y(vy * q - 4.9 * q * q)) : g.moveTo(X(0), Y(0)); } g.stroke();
      for (let i = 0; i < n; i++) a.seg(X(p[i][0]), Y(p[i][1]), X(p[i + 1][0]), Y(p[i + 1][1]), C.x, 2.5); if (h.v > .07) for (let i = 0; i <= n; i++) a.dot(X(p[i][0]), Y(p[i][1]), 4, C.x);
      a.dot(X(p[n][0]), Y(p[n][1]), 7, C.x); if (!n || !tried) { a.arrow(X(0), Y(0), X(vx * .4), Y(vy * .4), C.v, 3); }
      a.text('最初の速度', 10, 6, C.v, 'left', 'top', '700'); if (!tried) a.text('矢印の先をつまんで、投げ方を変える', X(vx * .4) + 10, Y(vy * .4) - 6, C.ink, 'left', 'bottom', '700');
      const b = P[1].begin(), ym = 4; b.view(40, 28, b.w - 56, b.h - 76, [0, .43], [0, ym]); b.axes({ xt: [0, .1, .2, .3, .4], yt: [0, 1, 2, 3, 4], xl: '刻み Δt（秒）', xf: (q) => fx(q, 1) }); b.text('落ちる場所のずれ（m）', b.vx - 30, 4, C.ink, 'left', 'top', '700');
      for (const [u, e] of rec) b.dot(b.X(u), b.Y(min(ym, e)), 5, u === h.v ? C.volt : C.ink2); if (!rec.size) b.text('投げると、点がつく', b.vx + b.vw / 2, b.vy + b.vh / 2, C.ink2, 'center', 'middle');
      if (dt && n >= p.length - 1) L.set(false);
    };
    drag(cvs[0], (px, py) => { const { k, x0, y0 } = org(P[0]); vx = max(2, min(10, Math.round((px - x0) / k / .4 * 2) / 2)); vy = max(2, min(12, Math.round((y0 - py) / k / .4 * 2) / 2)); if (vx * vy > 90) vx = Math.floor(180 / vy) / 2; rec.clear(); tried = true; t = 0; info(); L.set(false); L.draw(); }, () => go());
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };
  S.heroProbe = (cv) => {           // エンジンを止めたまま、同じ速さで進む探査機
    const p = new Plot(cv); let t = 0; const f = (i, k) => { const s = Math.sin(i * k + 1) * 43758.5; return s - Math.floor(s); };
    loop(cv, (dt) => {
      t += dt; p.begin(); const { w: W, h: H, g } = p; for (let i = 0; i < 90; i++) { const z = .3 + f(i, 5.1) * .7; g.beginPath(); g.arc(((f(i, 12.9) * W - t * 5 * z) % W + W) % W, f(i, 78.2) * H, z * 1.5, 0, 7); g.fillStyle = '#ffffff' + Math.round(70 + z * 130).toString(16); g.fill(); }
      const u = 34, x = W * .74, y = H * .42, sl = -.2, ph = (t * u) % 46; for (let i = 0; i < 14; i++) { const d = ph + i * 46, X = x - 40 - d; if (X < 0) break; g.beginPath(); g.arc(X, y - sl * (40 + d), 4, 0, 7); g.fillStyle = '#ffffff' + Math.round(200 * (1 - i / 14)).toString(16).padStart(2, '0'); g.fill(); }
      p.arrow(x + 44, y + sl * 44, x + 100, y + sl * 100, '#ffb27a', 4);
      g.save(); g.translate(x, y); g.rotate(Math.atan(sl)); p.seg(-34, 26, 0, 0, '#fff', 3); p.seg(-8, -40, 0, 0, '#fff', 3); g.fillStyle = '#e8502f'; g.fillRect(-11, -9, 22, 18); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(14, 0, 7, 25, 0, 0, 7); g.fill(); g.restore();
    }).draw();
  };

  /* ===== 力学 第4章「仕事とエネルギー」 ===== */
  /* コースの形を変えて、球を滑らせる。線路に沿う向きの運動方程式を、小刻みに解く（エネルギーの式は使わない） */
  TB.track = (h) => { const n = h.length - 1, m = h.map((v, i) => i === 0 ? 1.0 * (h[1] - h[0]) : i === n ? 0 : (h[i + 1] - h[i - 1]) / 2), at = (x) => { const i = max(0, min(n - 1, Math.floor(x))), t = x - i, a = h[i], b = h[i + 1], p = m[i], q = m[i + 1]; return [a + p * t + (3 * (b - a) - 2 * p - q) * t * t + (2 * (a - b) + p + q) * t * t * t, p + 2 * (3 * (b - a) - 2 * p - q) * t + 3 * (2 * (a - b) + p + q) * t * t]; }; return at; };
  TB.slide = (h) => { const at = TB.track(h), n = h.length - 1, dt = 5e-4, out = [[0, 0]]; let x = 0, v = 0, t = 0; const f = (x, v) => { const d = at(x)[1], c = 1 / sqrt(1 + d * d); return [v * c, -9.8 * d * c]; };
    for (let i = 1; i < 24000; i++) { const [a, b] = f(x, v), [c, e] = f(x + a * dt / 2, v + b * dt / 2); x += c * dt; v += e * dt; t += dt; if (i % 20 === 0) out.push([x, v]); if (x >= n || x < -.001) break; } return { pts: out, T: t, v, ok: x >= n, turn: out.findIndex((p, i) => i > 4 && p[1] < 0) }; };
  S.coaster = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); for (const q of cvs) q.style.height = '330px'; let h = [2, 1.5, 1, .5, 0], t = 0, run = false, tried = false, sel = 0, res; const rec = [];
    const H = slider(ctls, '出発する高さ', 1, 2.5, .1, 2, (q) => fx(q, 1) + ' m', () => { h[0] = H.v; back(); });
    const set = (q) => { h = [H.v, ...q.map((z) => z * H.v), 0]; tried = true; back(); go(); };
    buttons(ctls, [['滑らせる', () => go(), 'main'], ['記録を消す', () => { rec.length = 0; back(); }]]); buttons(ctls, [['まっすぐな坂', () => set([.75, .5, .25])], ['最初に急に落ちる', () => set([.25, .08, .02])], ['こぶのある坂', () => set([.3, .75, .2])]]);
    const back = () => { t = 0; run = false; res = null; info(); L.set(false); }, go = () => { res = TB.slide(h); t = 0; run = true; L.set(true); }, end = () => res.ok ? res.T : (res.turn < 0 ? res.pts.length - 1 : res.turn + 40) * .01;
    const cur = () => { if (!res) return [0, 0]; const i = min(res.pts.length - 1, t / .01), k = Math.floor(i), a = res.pts[k], b = res.pts[min(res.pts.length - 1, k + 1)]; return [a[0] + (b[0] - a[0]) * (i - k), a[1] + (b[1] - a[1]) * (i - k)]; };
    const info = () => { const [x, v] = cur(), y = TB.track(h)[0] ? 0 : TB.track(h)(max(0, min(4, x)))[0], d = res && !run; read.innerHTML = `時刻 <b>${fx(t)}</b> 秒　高さ <b>${fx(y)} m</b>　速さ <b>${fx(abs(v))} m/s</b>` + (d ? res.ok ? `　いちばん下まで <b>${fx(res.T)}</b> 秒、そこでの速さ <b>${fx(res.v)} m/s</b>` : '　<b>越えられずに、引き返した</b>' : ''); };
    const geo = (a) => { const k = (a.w - 60) / 4, z = (a.h - 78) / 2.75; return { X: (x) => 34 + x * k, Y: (y) => a.h - 40 - y * z, k, z }; };
    const frame = (dt) => {
      if (run && dt) { t = min(end(), t + dt); if (t >= end()) { run = false; if (res.ok) { rec.push([res.T, res.v]); if (rec.length > 12) rec.shift(); } info(); L.set(false); return; } info(); }
      const a = P[0].begin(), g = a.g, { X, Y } = geo(a), at = TB.track(h);
      for (let q = 0; q <= 2; q++) { a.seg(X(0) - 6, Y(q), X(4) + 6, Y(q), C.grid); a.text(q + ' m', 4, Y(q), C.ink2, 'left', 'middle'); }
      g.save(); g.setLineDash([5, 5]); a.seg(X(0), Y(h[0]), X(4), Y(h[0]), C.rule, 1.5); g.restore();
      g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 160; i++) { const x = i / 40; i ? g.lineTo(X(x), Y(at(x)[0])) : g.moveTo(X(x), Y(at(x)[0])); } g.stroke();
      for (let i = 1; i < 4; i++) a.ringdot(X(i), Y(h[i]), 9, C.shu);
      const [x, v] = cur(), xx = max(0, min(4, x)), [y, d] = at(xx), c = 1 / sqrt(1 + d * d), px = X(xx) - d * c * 9, py = Y(y) - c * 9; if (abs(v) > .2) { const z = v > 0 ? min(9, (a.w - 6 - px) / (v * c)) : 9; if (z * abs(v) > 11) a.arrow(px, py, px + v * c * z, py - v * d * c * z, C.v, 3); } a.dot(px, py, 9, C.x);
      a.text('速度', 40, 6, C.v, 'left', 'top', '700'); if (!tried) a.text('丸をつまんで上下に動かす', X(2) - 10, Y(h[2]) - 34, C.ink, 'left', 'bottom', '700');
      const b = P[1].begin(); b.view(36, 28, b.w - 52, b.h - 76, [0, 3.2], [0, 8]); b.axes({ xt: [0, 1, 2, 3], yt: [0, 2, 4, 6, 8], xl: '着くまでの時間（秒）' }); b.text('いちばん下での速さ（m/s）', b.vx - 28, 4, C.v, 'left', 'top', '700');
      rec.forEach(([T, w], i) => b.dot(b.X(min(3.15, T)), b.Y(w), 6, i === rec.length - 1 ? C.v : C.ink2)); if (!rec.length) b.text('下まで着くと、点がつく', b.vx + b.vw / 2, b.vy + b.vh / 2, C.ink2, 'center', 'middle');
    };
    drag(cvs[0], (px, py, ty) => { const { X, Y, z } = geo(P[0]); if (ty === 'pointerdown') sel = max(1, min(3, Math.round((px - X(0)) / (X(1) - X(0))))); h[sel] = max(0, min(2.6, (Y(0) - py) / z)); tried = true; back(); }, () => go());
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* 道を描いて、仕事を足し合わせる */
  TB.field = { g: { n: '重力（下向きに5 N）', F: () => [0, -5] }, f: { n: '摩擦（動きと逆に3 N）', F: (x, y, u) => [-3 * u[0], -3 * u[1]] }, w: { n: '渦を巻く力', F: (x, y) => [-3 * (y - 1.5), 3 * (x - 2)] } };
  S.workpath = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); for (const q of cvs) q.style.height = '350px'; const A = [.7, .8], B = [3.3, 2.2]; let k = 'g', path = [A], W = 0, len = 0, done = false, tried = false, held = false; const rec = { g: [], f: [], w: [] };
    const bs = buttons(ctls, Object.entries(TB.field).map(([q, o]) => [o.n, () => { k = q; mark(); back(); }])), mark = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', Object.keys(TB.field)[i] === k)); mark();
    const auto = (pts) => { back(); tried = true; for (let i = 1; i < pts.length; i++) for (let j = 1; j <= 40; j++) step([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * j / 40, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * j / 40]); finish(); L.draw(); };
    buttons(ctls, [['まっすぐ', () => auto([A, B])], ['上回り', () => auto([A, [.7, 2.8], [3.3, 2.8], B])], ['下回り', () => auto([A, [.7, .2], [3.3, .2], B])], ['記録を消す', () => { rec[k] = []; back(); }]]);
    const back = () => { path = [A]; W = 0; len = 0; done = false; info(); L?.draw(); };
    const step = (p) => { const q = path.at(-1), d = [p[0] - q[0], p[1] - q[1]], s = Math.hypot(...d); if (s < .015) return; const F = TB.field[k].F((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, [d[0] / s, d[1] / s]); W += F[0] * d[0] + F[1] * d[1]; len += s; path.push(p); };
    const finish = () => { done = true; rec[k].push([len, W]); info(); };
    const info = () => { read.innerHTML = `道の長さ <b>${fx(len, 1)} m</b>　力がした仕事 <b>${fx(W, 1)} J</b>${done ? '　Bに着いた。もう一度Aからつまむと、別の道を試せる' : path.length > 1 && !held ? '　Bまで運ぶと、記録される' : ''}`; };
    const geo = (a) => { const s = min((a.w - 20) / 4, (a.h - 34) / 3), x0 = (a.w - 4 * s) / 2, y0 = a.h - 10; return { s, X: (x) => x0 + x * s, Y: (y) => y0 - y * s, x0, y0 }; };
    const frame = () => {
      const a = P[0].begin(), g = a.g, { X, Y, s } = geo(a), G = TB.field[k]; g.strokeStyle = C.rule; g.strokeRect(X(0), Y(3), 4 * s, 3 * s);
      if (k !== 'f') for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const x = .25 + i * .5, y = .25 + j * .5, [u, v] = G.F(x, y), z = .055 * s, m = Math.hypot(u, v); if (m > .5) { a.seg(X(x) - u * z / 2, Y(y) + v * z / 2, X(x) + u * z / 2, Y(y) - v * z / 2, C.rule, 2); const t = atan2(-v, u), hx = X(x) + u * z / 2, hy = Y(y) - v * z / 2; a.seg(hx, hy, hx - 6 * cos(t - .5), hy - 6 * sin(t - .5), C.rule, 2); a.seg(hx, hy, hx - 6 * cos(t + .5), hy - 6 * sin(t + .5), C.rule, 2); } }
      g.strokeStyle = C.x; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); path.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke();
      a.ringdot(X(A[0]), Y(A[1]), 8, C.ink2); a.ringdot(X(B[0]), Y(B[1]), 10, C.shu); a.text('A', X(A[0]) - 16, Y(A[1]), C.ink, 'right', 'middle', '700'); a.text('B', X(B[0]) + 16, Y(B[1]), C.shu, 'left', 'middle', '700');
      const p = path.at(-1), q = path[max(0, path.length - 6)], d = [p[0] - q[0], p[1] - q[1]], m = Math.hypot(...d) || 1, F = G.F(p[0], p[1], [d[0] / m, d[1] / m]); if (Math.hypot(...F) > .3 && (k !== 'f' || path.length > 1)) a.arrow(X(p[0]), Y(p[1]), X(p[0]) + F[0] * 11, Y(p[1]) - F[1] * 11, C.a, 3.5); a.dot(X(p[0]), Y(p[1]), 8, C.x);
      a.text('受ける力', X(0) + 2, 4, C.a, 'left', 'top', '700'); if (!tried) a.text('Aの丸をつまんで、Bまで運ぶ', X(.9), Y(.8) - 8, C.ink, 'left', 'bottom', '700');
      const b = P[1].begin(), r = rec[k]; b.view(42, 28, b.w - 58, b.h - 76, [0, 12], k === 'w' ? [-28, 28] : [-28, 4]); b.axes({ xt: [0, 4, 8, 12], yt: k === 'w' ? [-20, -10, 0, 10, 20] : [-20, -10, 0], xl: '道の長さ（m）', zero: true, yf: (z) => fx(z, 0) }); b.text('仕事（J）', b.vx - 34, 4, C.a, 'left', 'top', '700');
      r.forEach(([u, w], i) => b.dot(b.X(min(11.9, u)), b.Y(max(-27.5, min(27.5, w))), 6, i === r.length - 1 ? C.a : C.ink2)); if (!r.length) b.text('Bに着くと、点がつく', b.vx + b.vw / 2, b.vy + b.vh * .6, C.ink2, 'center', 'middle');
    };
    drag(cvs[0], (px, py, ty) => { const { s, x0, y0 } = geo(P[0]), p = [max(0, min(4, (px - x0) / s)), max(0, min(3, (y0 - py) / s))]; if (ty === 'pointerdown') { tried = true; const q = path.at(-1); held = !done && path.length > 1 && Math.hypot(p[0] - q[0], p[1] - q[1]) < .4; if (!held) { if (Math.hypot(p[0] - A[0], p[1] - A[1]) > .5) { L.draw(); return; } back(); held = true; } } if (!held || done) return; step(p); if (Math.hypot(p[0] - B[0], p[1] - B[1]) < .12) { step(B); finish(); held = false; } else info(); L.draw(); }, () => { held = false; if (!done) info(); });
    let L; L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* ポテンシャルの地形の上を動く（m = 1 kg） */
  TB.land = { U: (x) => (x * x - 1) ** 2 + .25 * x + .25, F: (x) => -4 * x * (x * x - 1) - .25 };
  S.landscape = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), { U, F } = TB.land, XR = [-1.75, 1.75]; for (const q of cvs) q.style.height = '330px'; let x0 = -1.45, x = x0, v = 0, held = true, tried = false;
    const s = slider(ctls, '球を置く位置', -1.6, 1.6, .01, x0, (q) => fx(q) + ' m', () => hold(s.v)); const [go] = buttons(ctls, [['放す', () => held ? free() : hold(x0), 'main'], ['少しつつく', () => { if (!held) return; tried = true; v = .12; free(1); }]]); go.style.minWidth = '7.5em';
    const E = () => v * v / 2 + U(x), hold = (q) => { x0 = x = max(-1.6, min(1.6, q)); v = 0; held = true; s.v = x0; go.textContent = '放す'; info(); L.set(false); }, free = (k) => { if (!k) v = 0; held = false; tried = true; go.textContent = '置き直す'; info(); L.set(true); };
    const info = () => { const u = U(x), k = v * v / 2; read.innerHTML = `位置 <b>${fx(x)} m</b>　ポテンシャル <b>${fx(u)} J</b>　運動エネルギー <b>${fx(k)} J</b>　合計 <b>${fx(u + k)} J</b>　力 <b>${fx(F(x))} N</b>`; };
    const frame = (dt) => {
      if (!held && dt) { const n = 20, h = dt / n; for (let i = 0; i < n; i++) { v += F(x) * h / 2; x += v * h; v += F(x) * h / 2; } info(); }
      const a = P[0].begin(), g = a.g; a.view(40, 28, a.w - 52, a.h - 76, XR, [0, 3.2]); a.axes({ xt: [-1.5, -1, -.5, 0, .5, 1, 1.5], yt: [0, 1, 2, 3], xf: (q) => fx(q, 1), xl: '位置 x（m）' }); a.text('ポテンシャルエネルギー（J）', 8, 4, C.ink, 'left', 'top', '700');
      const e = E(); g.save(); g.beginPath(); g.rect(a.vx, a.vy, a.vw, a.vh); g.clip(); g.fillStyle = C.v; g.globalAlpha = .13; g.beginPath(); for (let i = 0; i <= 300; i++) { const q = XR[0] + (XR[1] - XR[0]) * i / 300, w = (XR[1] - XR[0]) / 300; if (U(q) < e) g.rect(a.X(q), a.Y(e), a.X(q + w) - a.X(q) + .5, a.Y(U(q)) - a.Y(e)); } g.fill(); g.restore();
      a.fn(U, ...XR, C.ink, 2.8); a.seg(a.vx, a.Y(e), a.vx + a.vw, a.Y(e), C.volt, 1.8); a.text('合計 E', a.X(.05), a.Y(e) - 5, C.volt, 'center', 'bottom', '700');
      const px = a.X(x), py = a.Y(U(x)); if (abs(v) > .05) a.arrow(px, py - 24, px + v * 32, py - 24, C.v, 3); a.dot(px, py - 9, 9, C.x); if (!tried) a.text('球をつまんで動かし、放す', px + 14, py - 40, C.ink, 'left', 'bottom', '700');
      const b = P[1].begin(); b.view(36, 28, b.w - 50, b.h - 76, XR, [-8, 8]); b.axes({ xt: [-1, 1], yt: [-6, -3, 0, 3, 6], xl: '位置 x（m）', zero: 'both', yf: (q) => fx(q, 0), xf: (q) => fx(q, 0) }); b.text('力（N）　正は右向き', b.vx - 28, 4, C.a, 'left', 'top', '700'); b.fn(F, ...XR, C.a, 2.5); b.dot(b.X(x), b.Y(max(-8, min(8, F(x)))), 6, C.x);
    };
    drag(cvs[0], (px) => { const a = P[0]; tried = true; hold(XR[0] + (px - a.vx) / a.vw * (XR[1] - XR[0])); }, () => { if (held) free(); });
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };
  S.heroCoaster = (cv) => {         // 起伏のあるコースを、行き過ぎずに走る球（高さから速さが決まる）
    const p = new Plot(cv), f = (u) => .5 + .3 * cos(2 * PI * u) + .14 * cos(4 * PI * u + .6) + .1 * cos(6 * PI * u); let u = .08;
    loop(cv, (dt) => {
      p.begin(); const { w: W, h: H, g } = p, Y = (q) => H * (.93 - .78 * f(q)), v = (q) => sqrt(max(.02, 1.09 - f(q))), d = (f(u + .002) - f(u - .002)) / .004 * .78 * H / W; u = (u + dt * v(u) * .3 / sqrt(1 + d * d)) % 1;
      g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 200; i++) g.lineTo(W * i / 200, Y(i / 200)); g.lineTo(W, H); g.fillStyle = '#ffffff14'; g.fill(); g.strokeStyle = '#ffffffc0'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 200; i++) i ? g.lineTo(W * i / 200, Y(i / 200)) : g.moveTo(0, Y(0)); g.stroke();
      for (let i = 1; i < 30; i++) p.seg(W * i / 30, Y(i / 30), W * i / 30, H, '#ffffff22', 1.5);
      const c = 1 / sqrt(1 + d * d), x = W * u - d * c * 12, y = Y(u) - c * 13, V = v(u) * 80; p.arrow(x, y, x + V * c, y - V * d * c, '#ffb27a', 4); p.dot(x, y, 12, '#e8502f', '#ffffff');
    }).draw();
  };

  /* ===== 力学 第5章「運動量と角運動量」 ===== */
  /* 台の穴に通したひもを引き、回る円盤の半径を縮める。横向きの力がないので、rの変化に応じて角速度が決まる（r²ω が一定） */
  S.pullin = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), R0 = .6, V0 = 1; for (const q of cvs) q.style.height = '350px'; let r = R0, aim = R0, th = 0, tried = false, inv = false; const rec = new Map([[R0, V0]]);
    const s = slider(ctls, '円の半径', .15, .7, .05, R0, (q) => fx(q) + ' m', () => { aim = s.v; tried = true; L.set(true); }), v = () => V0 * R0 / r;
    const [ax, , pb] = buttons(ctls, [['横軸を「1÷半径」にする', (b) => { inv = !inv; b.setAttribute('aria-pressed', inv); L.draw(); }], ['記録を消す', () => { rec.clear(); L.draw(); }], ['', (b) => L.toggle(b)]]); ax.setAttribute('aria-pressed', 'false');
    const info = () => { const m = abs(aim - r) > 1e-6; read.innerHTML = `半径 <b>${fx(r)} m</b>　速さ <b>${fx(v())} m/s</b>　1周の時間 <b>${m ? '—' : fx(2 * PI * r / v()) + ' 秒'}</b>　半径×速さ <b>${fx(r * v(), 3)} m²/s</b>${m ? aim < r ? '　ひもを引いている' : '　ひもを緩めている' : ''}`; };
    const org = (a) => ({ cx: a.w / 2, cy: a.h / 2 + 6, k: max(1, min(a.w, a.h - 16) / 2 - 14) / .7 });
    const frame = (dt) => {
      const n = 10; for (let i = 0; i < n; i++) { const d = aim - r, st = .5 * dt / n; r = abs(d) <= st ? aim : r + Math.sign(d) * st; th += v() / r * dt / n; } if (dt && r === aim) rec.set(+r.toFixed(2), v()); info();
      const a = P[0].begin(), g = a.g, { cx, cy, k } = org(a), x = cx + r * k * cos(th), y = cy - r * k * sin(th); g.fillStyle = C.soft; g.beginPath(); g.arc(cx, cy, .74 * k, 0, 7); g.fill();
      g.save(); g.setLineDash([4, 5]); for (const q of [.2, .4, .6]) { g.strokeStyle = C.rule; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, q * k, 0, 7); g.stroke(); a.text(fx(q, 1), cx + 3, cy + q * k - 3, C.ink2, 'left', 'bottom'); } g.restore();
      g.strokeStyle = C.x; g.lineWidth = 2; g.globalAlpha = .5; g.beginPath(); g.arc(cx, cy, r * k, -th, -th + min(6.2, v() / r * .5)); g.stroke(); g.globalAlpha = 1;
      a.seg(cx, cy, x, y, C.ink2, 2); const f = 14 + v() * v() / r * .9; if (r * k > 26) a.arrow(x, y, x - min(f, r * k - 8) * cos(th), y + min(f, r * k - 8) * sin(th), C.a, 3.5); a.arrow(x, y, x - v() * 24 * sin(th), y - v() * 24 * cos(th), C.v, 3); a.dot(cx, cy, 5, C.ink); a.dot(x, y, 11, C.x);
      a.text('速度', 8, 6, C.v, 'left', 'top', '700'); a.text('ひもが引く力', 44, 6, C.a, 'left', 'top', '700'); if (!tried) a.text('円盤をつまんで、中心に近づける', a.w / 2, a.h - 6, C.ink, 'center', 'bottom', '700');
      const b = P[1].begin(); b.view(34, 28, b.w - 50, b.h - 76, [0, inv ? 7 : .75], [0, 4.4]); b.axes({ xt: inv ? [0, 2, 4, 6] : [0, .2, .4, .6], yt: [0, 1, 2, 3, 4], xl: inv ? '1÷半径（1/m）' : '半径（m）', xf: (q) => inv ? q : fx(q, 1) }); b.text('速さ（m/s）', b.vx - 24, 4, C.v, 'left', 'top', '700');
      for (const [q, w] of rec) b.dot(b.X(inv ? 1 / q : q), b.Y(w), 5.5, C.v); if (inv && rec.size > 2) b.path([[0, 0], [7, 7 * V0 * R0]], C.volt, 1.5, [6, 5]);
    };
    drag(cvs[0], (px, py) => { const { cx, cy, k } = org(P[0]); tried = true; aim = max(.15, min(.7, Math.round(Math.hypot(px - cx, py - cy) / k * 20) / 20)); s.v = aim; L.set(true); pb.textContent = L.label(); });
    const L = loop(cvs[0], frame); pb.textContent = L.label(); info(); L.draw();
  };

  /* レンチに加える力の、場所と向きと大きさ */
  S.wrench = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), RAD = PI / 180, NM = 20; for (const q of cvs) q.style.height = '340px'; let turn = 0, tried = false, grab = '';
    const r = slider(ctls, '押す場所（軸からの距離）', .05, .4, .01, .1, (q) => fx(q) + ' m', () => up()), F = slider(ctls, '力の大きさ', 10, 120, 5, 80, (q) => q + ' N', () => up()), f = slider(ctls, '柄と力の間の角度', 0, 180, 5, 60, (q) => q + '°', () => up());
    buttons(ctls, [['レンチを戻す', () => { turn = 0; up(); }]]);
    const N = () => r.v * F.v * sin(f.v * RAD), up = () => { tried = true; info(); L.set(N() > NM); };
    const info = () => { read.innerHTML = `距離 <b>${fx(r.v)} m</b> × 力 <b>${F.v} N</b> × sin${f.v}° ＝ 効き目 <b>${fx(N(), 1)} N·m</b>　腕の長さ <b>${fx(r.v * sin(f.v * RAD))} m</b>　${N() > NM ? '<b>回っている</b>' : 'ボルトは回らない'}`; };
    const org = (a) => { const k = min(a.w * .62, a.h * .95) / .4; return { x: max(46, a.w * .16), y: a.h * .7, k }; };
    const at = (a) => { const o = org(a), q = turn, px = o.x + r.v * o.k * cos(q), py = o.y - r.v * o.k * sin(q), t = q + f.v * RAD, l = 20 + F.v * .75; return { ...o, q, px, py, t, ex: px + l * cos(t), ey: py - l * sin(t) }; };
    const frame = (dt) => {
      if (dt && N() > NM) { turn = min(.55, turn + dt * .5); if (turn >= .55) { L.set(false); return; } }
      const a = P[0].begin(), g = a.g, o = at(a), hx = o.x + .43 * o.k * cos(o.q), hy = o.y - .43 * o.k * sin(o.q);
      g.lineCap = 'round'; a.seg(o.x, o.y, hx, hy, C.rule, 18); g.lineCap = 'butt'; g.fillStyle = C.rule; g.beginPath(); g.arc(o.x, o.y, 27, 0, 7); g.fill(); g.fillStyle = C.ink2; g.beginPath(); for (let i = 0; i < 6; i++) { const w = o.q + i * PI / 3; g[i ? 'lineTo' : 'moveTo'](o.x + 16 * cos(w), o.y - 16 * sin(w)); } g.fill();
      g.save(); g.setLineDash([5, 5]); const e = [cos(o.t), -sin(o.t)]; a.seg(o.px - e[0] * 400, o.py - e[1] * 400, o.px + e[0] * 400, o.py + e[1] * 400, C.rule, 1.3); const z = (o.x - o.px) * e[0] + (o.y - o.py) * e[1], fx0 = o.px + e[0] * z, fy0 = o.py + e[1] * z; g.setLineDash([]); if (r.v * sin(f.v * RAD) > .012) a.seg(o.x, o.y, fx0, fy0, C.volt, 3); g.restore();
      a.dot(o.x, o.y, 4, C.raise, C.ink); a.arrow(o.px, o.py, o.ex, o.ey, C.a, 4); a.dot(o.px, o.py, 9, C.x); a.ringdot(o.ex + e[0] * 7, o.ey + e[1] * 7, 7, C.a);
      a.text('力', 8, 6, C.a, 'left', 'top', '700'); a.text('腕の長さ', 30, 6, C.volt, 'left', 'top', '700'); a.text('点線は、力の矢印を延ばした線', 96, 6, C.ink2, 'left', 'top'); if (!tried) a.text('丸をつまんで動かす', o.px + 14, o.py + 30, C.ink, 'left', 'top', '700');
      const b = P[1].begin(); b.view(36, 28, b.w - 50, b.h - 76, [0, 180], [0, 50]); b.axes({ xt: [0, 45, 90, 135, 180], yt: [0, 10, 20, 30, 40, 50], xl: '柄と力の間の角度（度）' }); b.text('効き目（N·m）', b.vx - 26, 4, C.ink, 'left', 'top', '700');
      b.path([[0, NM], [180, NM]], C.shu, 1.5, [6, 5]); b.text('回り始める', b.vx + b.vw - 2, b.Y(NM) - 4, C.shu, 'right', 'bottom'); b.fn((q) => r.v * F.v * sin(q * RAD), 0, 180, C.a, 2.5); b.dot(b.X(f.v), b.Y(N()), 6, C.a);
    };
    drag(cvs[0], (px, py, ty) => { const o = at(P[0]); if (ty === 'pointerdown') grab = Math.hypot(px - o.px, py - o.py) < Math.hypot(px - o.ex, py - o.ey) ? 'r' : 'F';
      if (grab === 'r') r.v = max(.05, min(.4, ((px - o.x) * cos(o.q) - (py - o.y) * sin(o.q)) / o.k)); else { const dx = px - o.px, dy = o.py - py; let q = (atan2(dy, dx) - o.q) / RAD; if (q < 0) q = q < -90 ? 180 : 0; f.v = Math.round(min(180, q) / 5) * 5; F.v = max(10, min(120, (Math.hypot(dx, dy) - 27) / .75)); } up(); });
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };

  /* 同じ時間に掃く面積（面積は、軌道の点から数えて求める） */
  TB.sweep = (kind, v0, n = 6, DT = .55) => { const h = .0025, m = Math.round(DT / h), f = (s) => { const [x, y, u, w] = s, r = Math.hypot(x, y), k = kind === 'spring' ? 1 : 1 / max(.02, r ** 3), c = kind === 'side' ? .09 / r : 0; return [u, w, -k * x - c * y, -k * y + c * x]; }, add = (s, k, q) => s.map((z, i) => z + k[i] * q); let s = [1, 0, 0, v0]; const secs = [];
    for (let j = 0; j < n; j++) { const p = [[s[0], s[1]]]; let A = 0; for (let i = 0; i < m; i++) { const a = f(s), b = f(add(s, a, h / 2)), c = f(add(s, b, h / 2)), d = f(add(s, c, h)), q = s; s = s.map((z, l) => z + h / 6 * (a[l] + 2 * b[l] + 2 * c[l] + d[l])); A += (q[0] * s[1] - q[1] * s[0]) / 2; if (i % 4 === 3) p.push([s[0], s[1]]); } secs.push({ p, A }); } return secs; };
  S.sweep = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), KS = [['引力（遠いほど弱い）', 'grav'], ['ばね（遠いほど強い）', 'spring'], ['引力＋横向きの力', 'side']]; for (const q of cvs) q.style.height = '350px'; let k = 'grav', t = 1e9, dat;
    const v = slider(ctls, '最初の速さ', .55, 1.2, .05, .75, (q) => fx(q), () => go());
    const bs = buttons(ctls, KS.map(([n, q]) => [n, () => { k = q; mark(); go(); }])), mark = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', KS[i][1] === k)); buttons(ctls, [['もう一度動かす', () => { t = 0; L.set(true); }, 'main']]);
    const go = () => { dat = TB.sweep(k, v.v); t = 0; const A = dat.map((q) => q.A); read.innerHTML = `掃いた面積：最小 <b>${fx(min(...A), 3)}</b>、最大 <b>${fx(max(...A), 3)}</b>（距離の単位は、出発点までの距離）`; L?.set(true); };
    const frame = (dt) => {
      if (dt) { t += dt * 1.6; if (t > dat.length) { t = dat.length; L.set(false); return; } }
      const a = P[0].begin(), g = a.g, all = dat.flatMap((q) => q.p), X0 = min(...all.map((q) => q[0]), -.15), X1 = max(...all.map((q) => q[0]), .15), Y0 = min(...all.map((q) => q[1]), -.15), Y1 = max(...all.map((q) => q[1]), .15), s = min((a.w - 40) / (X1 - X0), (a.h - 40) / (Y1 - Y0)), cx = a.w / 2 - (X0 + X1) / 2 * s, cy = a.h / 2 + (Y0 + Y1) / 2 * s, X = (q) => cx + q[0] * s, Y = (q) => cy - q[1] * s;
      dat.forEach(({ p }, i) => { const f = min(1, t - i); if (f <= 0) return; const n = max(1, Math.round((p.length - 1) * f)); g.beginPath(); g.moveTo(cx, cy); for (let j = 0; j <= n; j++) g.lineTo(X(p[j]), Y(p[j])); g.closePath(); g.fillStyle = i % 2 ? C.volt : C.x; g.globalAlpha = i % 2 ? .3 : .22; g.fill(); g.globalAlpha = 1; g.strokeStyle = C.x; g.lineWidth = 2; g.beginPath(); for (let j = 0; j <= n; j++) g[j ? 'lineTo' : 'moveTo'](X(p[j]), Y(p[j])); g.stroke(); a.dot(X(p[0]), Y(p[0]), 4, C.x); if (f < 1) a.dot(X(p[n]), Y(p[n]), 8, C.x); });
      a.dot(cx, cy, 8, C.shu);
      const b = P[1].begin(), M = max(.6, ...dat.map((q) => q.A)) * 1.15, w = (b.w - 56) / dat.length; b.view(40, 28, b.w - 56, b.h - 76, [0, dat.length], [0, M]); b.axes({ yt: [0, .2, .4, .6].filter((q) => q < M), yf: (q) => fx(q, 1) }); b.text('区切りごとの面積', b.vx - 30, 4, C.ink, 'left', 'top', '700'); b.text('出発してからの順番', b.vx + b.vw, b.vy + b.vh + 21, C.ink2, 'right', 'top');
      dat.forEach(({ A }, i) => { b.text(String(i + 1), b.X(i + .5), b.vy + b.vh + 5, C.ink2, 'center', 'top'); if (t < i + 1) return; b.g.fillStyle = i % 2 ? C.volt : C.x; b.g.globalAlpha = .75; b.g.fillRect(b.X(i) + 3, b.Y(A), w - 6, b.vy + b.vh - b.Y(A)); b.g.globalAlpha = 1; });
    };
    let L; mark(); go(); t = calm ? dat.length : 0; L = loop(cvs[0], frame);
  };
  S.heroSkater = (cv) => {          // 腕を伸び縮みさせながら回るスケーター（真上から）。角運動量は一定
    const p = new Plot(cv); let t = 0, th = 0;
    loop(cv, (dt) => {
      t += dt; const u = .5 + .5 * cos(t * .8), s = u * u * (3 - 2 * u), r = .28 + .72 * s, I = .35 + r * r * 1.1; th += dt * 2.6 / I; p.begin(); const { w: W, h: H, g } = p, cx = W * .5, cy = H * .5, R = H * .4;
      for (const q of [.4, .7, 1]) { g.strokeStyle = '#ffffff22'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R * q, 0, 7); g.stroke(); }
      const w = 2.6 / I; g.strokeStyle = '#ffffff66'; g.lineWidth = 3; for (const d of [0, PI]) { g.beginPath(); g.arc(cx, cy, R * r, th + d - min(2.6, w * .45), th + d); g.stroke(); }
      const c = cos(th), n = sin(th); g.lineCap = 'round'; p.seg(cx - R * r * c, cy - R * r * n, cx + R * r * c, cy + R * r * n, '#ffffffd0', 11); g.lineCap = 'butt'; g.save(); g.translate(cx, cy); g.rotate(th); g.fillStyle = '#e8502f'; g.beginPath(); g.ellipse(0, 0, H * .15, H * .085, 0, 0, 7); g.fill(); g.restore(); p.dot(cx, cy, H * .065, '#ffffff', '#ffffff'); p.dot(cx + R * r * c, cy + R * r * n, 9, '#ffb27a', '#ffffff'); p.dot(cx - R * r * c, cy - R * r * n, 9, '#ffb27a', '#ffffff');
    }).draw();
  };

  /* ===== 力学 第7章「中心力と惑星の運動」 ===== */
  /* 中心へ向かう力 1/r^p（r=1で1）の軌道。運動方程式をルンゲ＝クッタ法で解き、[x, y, 角度, r] を並べる */
  TB.orbit = (p, v0, turns = 6) => {
    const f = (s) => { const r = Math.hypot(s[0], s[1]), k = r ** (-p - 1); return [s[2], s[3], -k * s[0], -k * s[1]]; }, add = (s, k, h) => s.map((q, i) => q + k[i] * h); let s = [1, 0, 0, v0], th = 0, last = 0, t = 0; const out = [[1, 0, 0, 1, 0]];
    for (let i = 0; i < 60000; i++) { const r = Math.hypot(s[0], s[1]), h = min(.01, .012 * r ** 1.5), a = f(s), b = f(add(s, a, h / 2)), c = f(add(s, b, h / 2)), d = f(add(s, c, h)); s = s.map((q, l) => q + h / 6 * (a[l] + 2 * b[l] + 2 * c[l] + d[l])); t += h;
      let q = atan2(s[1], s[0]) - last; if (q < -PI) q += 2 * PI; if (q > PI) q -= 2 * PI; th += q; last += q; if (last > PI) last -= 2 * PI; out.push([s[0], s[1], th, Math.hypot(s[0], s[1]), t]); if (th > turns * 2 * PI || out.at(-1)[3] > 6) break; } return out; };
  S.orbit = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), N = 6; for (const q of cvs) q.style.height = '360px'; let dat, i = 0;
    const p = slider(ctls, '引力は、距離の何乗に反比例するか', -1, 2.6, .1, 2, (q) => q === -1 ? '−1乗（ばね）' : fx(q, 1) + '乗', () => go()), v = slider(ctls, '最初の速さ（円を描く速さを1とする）', .5, 1.2, .05, .75, (q) => fx(q), () => go());
    buttons(ctls, [['2乗', () => { p.v = 2; go(); }], ['2.2乗', () => { p.v = 2.2; go(); }], ['1.5乗', () => { p.v = 1.5; go(); }], ['ばね', () => { p.v = -1; go(); }], ['もう一度動かす', () => { i = 0; L.set(true); }, 'main']]);
    const peri = () => { const o = []; for (let j = 1; j < dat.length - 1; j++) if (dat[j][3] < dat[j - 1][3] && dat[j][3] <= dat[j + 1][3]) o.push(dat[j]); return o; }; let pe = [];
    const go = () => { dat = TB.orbit(p.v, v.v, N); pe = v.v === 1 ? [] : peri(); i = 0; const g = pe.length > 1 ? (pe[1][2] - pe[0][2]) / (2 * PI) : 0; read.innerHTML = g ? `最も近づいてから、次に最も近づくまでに回る角度 <b>${fx(g, 3)}</b> 周（${fx(g * 360, 0)}°）` : v.v === 1 ? '円を描く速さなので、距離は変わらない' : '遠くへ離れていく'; L?.set(true); };
    const frame = (dt) => {
      if (dt) { const t0 = dat[i][4] + dt * 3.2; while (i < dat.length - 1 && dat[i][4] < t0) i++; if (i >= dat.length - 1) L.set(false); }
      const a = P[0].begin(), g = a.g, M = max(1.02, ...dat.filter((_, j) => j % 9 === 0).map((q) => q[3])), k = max(1, min(a.w, a.h) / 2 - 14) / min(3, M), cx = a.w / 2, cy = a.h / 2, X = (q) => cx + q[0] * k, Y = (q) => cy - q[1] * k;
      g.lineWidth = 1.7; g.strokeStyle = C.x; g.globalAlpha = .75; g.beginPath(); for (let j = 0; j <= i; j += 2) g[j ? 'lineTo' : 'moveTo'](X(dat[j]), Y(dat[j])); g.lineTo(X(dat[i]), Y(dat[i])); g.stroke(); g.globalAlpha = 1;
      for (const q of pe) if (q[4] <= dat[i][4]) { a.seg(cx, cy, X(q), Y(q), C.shu, 1.2); a.dot(X(q), Y(q), 4, C.shu); } a.dot(cx, cy, 9, C.v); a.dot(X(dat[i]), Y(dat[i]), 7, C.x); if (pe.length) a.text('赤い点：最も近づいた所', 6, 5, C.shu, 'left', 'top');
      const b = P[1].begin(); b.view(36, 28, b.w - 50, b.h - 76, [0, N], [0, min(3, M) * 1.08]); b.axes({ xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, .5, 1, 1.5, 2, 2.5, 3].filter((q) => q <= min(3, M) * 1.08), yf: (q) => fx(q, 1), xl: '回った角度（周）' }); b.text('中心からの距離', b.vx - 28, 4, C.x, 'left', 'top', '700');
      b.path(dat.slice(0, i + 1).filter((_, j) => j % 3 === 0 || j === i).map((q) => [q[2] / (2 * PI), q[3]]), C.x, 2.2); for (const q of pe) if (q[4] <= dat[i][4]) b.dot(b.X(q[2] / (2 * PI)), b.Y(q[3]), 4, C.shu);
    };
    let L; go(); i = calm ? dat.length - 1 : 0; L = loop(cvs[0], frame);
  };

  /* 有効ポテンシャル（m = k = 1）。左の軌道と右の点を同時に動かす */
  S.effpot = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), RM = 7; for (const q of cvs) q.style.height = '360px'; let th = 0, sp = [];
    const E = slider(ctls, 'エネルギー', -.8, .4, .02, -.3, (q) => fx(q), () => up()), Lz = slider(ctls, '角運動量', .5, 1.5, .05, 1, (q) => fx(q), () => up());
    const tg = buttons(ctls, [['円', () => { E.v = -.8; up(); }], ['楕円', () => { E.v = -.3; up(); }], ['放物線', () => { E.v = 0; up(); }], ['双曲線', () => { E.v = .3; up(); }], ['', (b) => L.toggle(b)]]).at(-1);
    const st = () => { const l = Lz.v ** 2, m0 = -.5 / l, e = max(E.v, m0), ec = sqrt(max(0, 1 + 2 * e * l)); return { l, m0, e, ec, tm: ec < 1 ? PI : acos(max(-1, min(1, (l / RM - 1) / ec))) }; }, R = (s, q) => s.l / (1 + s.ec * cos(q)), acos = Math.acos;
    const up = () => { const s = st(); th = s.ec < 1 ? PI * .6 : -s.tm; sp = []; info(); L?.draw(); };
    const info = () => { const s = st(), nm = s.ec < .012 ? '円' : s.e < -1e-9 ? '楕円' : s.e < 1e-9 ? '放物線' : '双曲線'; read.innerHTML = `軌道 <b>${nm}</b>（離心率 <b>${fx(s.ec)}</b>）　最も近い距離 <b>${fx(R(s, 0))}</b>　最も遠い距離 <b>${s.e < -1e-9 ? fx(R(s, PI)) : 'なし'}</b>${E.v < s.m0 - 1e-9 ? `　この角運動量では、エネルギーは ${fx(s.m0)} より小さくなれない` : ''}`; };
    const frame = (dt) => {
      const s = st(); for (let j = 0; j < 12; j++) { const r = R(s, th); th += Lz.v / r / r * dt * 2.2 / 12; if (s.ec < 1) { if (th > PI) th -= 2 * PI; } else if (th > s.tm) th = -s.tm; } const r = R(s, th);
      const a = P[0].begin(), g = a.g, far = s.ec < 1 ? R(s, PI) : 5, sc = max(1, min(a.w, a.h) / 2 - 14) / min(5, max(1.2, far)), cx = a.w / 2, cy = a.h / 2; g.strokeStyle = C.x; g.lineWidth = 1.8; g.globalAlpha = .6; g.beginPath(); let on = false; for (let j = 0; j <= 400; j++) { const q = -s.tm + 2 * s.tm * j / 400, w = R(s, q); if (!(w > 0 && w < 30)) { on = false; continue; } g[on ? 'lineTo' : 'moveTo'](cx + w * cos(q) * sc, cy - w * sin(q) * sc); on = true; } g.stroke(); g.globalAlpha = 1;
      const x = cx + r * cos(th) * sc, y = cy - r * sin(th) * sc; a.seg(cx, cy, x, y, C.ink2, 1.2); a.dot(cx, cy, 9, C.v); a.dot(x, y, 7.5, C.x);
      const b = P[1].begin(), U = (q) => s.l / 2 / q / q - 1 / q; b.view(42, 28, b.w - 56, b.h - 76, [0, RM], [-1.1, 1]); b.axes({ xt: [0, 1, 2, 3, 4, 5, 6, 7], yt: [-1, -.5, 0, .5, 1], yf: (q) => fx(q, 1), xl: '中心からの距離' }); b.text('エネルギー', b.vx - 34, 4, C.ink, 'left', 'top', '700'); b.seg(b.vx, b.Y(0), b.vx + b.vw, b.Y(0), C.ink2);
      b.fn((q) => s.l / 2 / q / q, .2, RM, C.v, 1.6, [5, 5]); b.fn((q) => -1 / q, .2, RM, C.a, 1.6, [5, 5]); b.fn(U, .12, RM, C.ink, 2.8, [], 500); b.path([[0, s.e], [RM, s.e]], C.volt, 1.8);
      b.text('横向きの運動エネルギー', b.vx + b.vw - 2, b.vy + 6, C.v, 'right', 'top'); b.text('引力のポテンシャル', b.vx + b.vw - 2, b.vy + b.vh - 6, C.a, 'right', 'bottom'); b.text('合計（有効ポテンシャル）', b.vx + b.vw - 2, b.vy + 24, C.ink, 'right', 'top', '700'); if (r <= RM) b.dot(b.X(r), b.Y(U(r)), 6.5, C.x);
    };
    let L; up(); L = loop(cvs[0], frame); tg.textContent = L.label();
  };

  /* 逆2乗の反発による散乱。長さは、正面からぶつけたとき最も近づける距離を1とする。W は電気が広がる半径（0なら1点） */
  TB.scatter = (b, W = 0) => {
    const f = (s) => { const r = Math.hypot(s[0], s[1]), k = (r < W ? r / W ** 3 : 1 / r ** 2) / r / 2; return [s[2], s[3], k * s[0], k * s[1]]; }, add = (s, k, h) => s.map((q, i) => q + k[i] * h); let s = [-40, b, 1, 0]; const pts = [[-40, b]];
    for (let i = 0; i < 6000; i++) { const r = Math.hypot(s[0], s[1]), h = max(.01, min(.5, r * .03)), a = f(s), c = f(add(s, a, h / 2)), d = f(add(s, c, h / 2)), e = f(add(s, d, h)); s = s.map((q, l) => q + h / 6 * (a[l] + 2 * c[l] + 2 * d[l] + e[l])); pts.push([s[0], s[1]]); if (Math.hypot(s[0], s[1]) > 41 && s[0] * s[2] + s[1] * s[3] > 0) break; } return { pts, ang: atan2(s[3], s[2]) * 180 / PI }; };
  S.scatter = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), W = 4; for (const q of cvs) q.style.height = '360px'; let wide = false, t = 0, one, fan, cur, tried = false; const memo = {};
    const b = slider(ctls, '狙いのずれ', 0, 4, .05, .8, (q) => fx(q), () => { tried = true; up(); }), bs = buttons(ctls, [['電気が一点に集まっている', () => { wide = false; mark(); }], ['電気が広がっている', () => { wide = true; mark(); }], ['もう一度撃つ', () => { t = 0; L.set(true); }, 'main']]);
    const mark = () => { bs[0].setAttribute('aria-pressed', !wide); bs[1].setAttribute('aria-pressed', wide); const m = memo[wide] ??= { fan: [-3.5, -2.8, -2.1, -1.4, -.7, 0, .7, 1.4, 2.1, 2.8, 3.5].map((q) => TB.scatter(q, wide ? W : 0).pts), cur: Array.from({ length: 41 }, (_, i) => [i / 10, abs(TB.scatter(i / 10, wide ? W : 0).ang)]) }; ({ fan, cur } = m); up(); };
    const up = () => { one = TB.scatter(b.v, wide ? W : 0); t = 0; const m = max(...cur.map((q) => q[1])); read.innerHTML = `狙いのずれ <b>${fx(b.v)}</b>　曲がった角度 <b>${fx(abs(one.ang), 0)}°</b>　${abs(one.ang) > 90 ? '<b>手前にはね返った</b>' : '通り抜けた'}　（この場合の最大の角度 ${fx(m, 0)}°）`; L?.set(true); };
    const geo = (a) => ({ cx: a.w * .55, cy: a.h / 2, k: a.h / 2 / 4.6 });
    const frame = (dt) => {
      const a = P[0].begin(), g = a.g, { cx, cy, k } = geo(a), X = (q) => cx + q[0] * k, Y = (q) => cy - q[1] * k, lo = -cx / k - .6; if (dt) { t += dt * 6; if (t > 26) { t = 26; L.set(false); return; } }
      if (wide) { g.fillStyle = C.v; g.globalAlpha = .13; g.beginPath(); g.arc(cx, cy, W * k, 0, 7); g.fill(); g.globalAlpha = 1; } a.seg(0, cy, a.w, cy, C.grid);
      for (const p of fan) { g.strokeStyle = C.rule; g.lineWidth = 1.5; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q), Y(q))); g.stroke(); }
      if (!wide) a.dot(cx, cy, 6, C.v); g.strokeStyle = C.x; g.lineWidth = 2.6; g.beginPath(); let len = 0, on = false, p0 = null; for (const q of one.pts) { if (q[0] < lo && !on) continue; if (p0) len += Math.hypot(q[0] - p0[0], q[1] - p0[1]); if (len > t && p0) break; g[on ? 'lineTo' : 'moveTo'](X(q), Y(q)); on = true; p0 = q; } g.stroke(); if (p0) a.dot(X(p0), Y(p0), 7, C.x);
      a.ringdot(16, cy - b.v * k, 8, C.shu); if (!tried) a.text('丸を上下に動かす', 30, cy - b.v * k - 8, C.ink, 'left', 'bottom', '700'); a.text(wide ? '正の電気の広がり' : '正の電気', cx + (wide ? 0 : 12), wide ? cy + W * k - 8 : cy + 14, C.v, wide ? 'center' : 'left', wide ? 'bottom' : 'top');
      const c = P[1].begin(); c.view(38, 28, c.w - 52, c.h - 76, [0, 4], [0, 180]); c.axes({ xt: [0, 1, 2, 3, 4], yt: [0, 45, 90, 135, 180], xl: '狙いのずれ' }); c.text('曲がった角度（度）', c.vx - 30, 4, C.x, 'left', 'top', '700'); c.path([[0, 90], [4, 90]], C.shu, 1.4, [6, 5]); c.text('これより上は、手前にはね返る', c.vx + c.vw - 2, c.Y(90) - 4, C.shu, 'right', 'bottom'); c.path(cur, C.x, 2.4); c.dot(c.X(b.v), c.Y(abs(one.ang)), 6.5, C.x);
    };
    drag(cvs[0], (px, py) => { const { cy, k } = geo(P[0]); tried = true; b.v = max(0, min(4, (cy - py) / k)); up(); });
    let L; mark(); t = calm ? 26 : 0; L = loop(cvs[0], frame);
  };
  S.heroOrbit = (cv) => {          // 細長い楕円を回る彗星。尾は太陽の反対側にのびる
    const p = new Plot(cv); let th = 2.2; const e = .72, stars = Array.from({ length: 46 }, (_, i) => [(i * .618) % 1, (i * .377 + .13) % 1, .6 + (i % 3) * .5]);
    loop(cv, (dt) => {
      p.begin(); const { w: W, h: H, g } = p, a = W * .4, l = a * (1 - e * e), sx = W * .5 - a * e, sy = H * .5, R = (q) => l / (1 + e * cos(q)); if (!W) return; for (let i = 0; i < 6; i++) { const r = R(th) / a; th += dt * .16 / r / r; }
      const sun = [W - (W * .5 - a * e), sy], pos = (q) => [sun[0] + R(q) * cos(q), sun[1] - R(q) * sin(q) * .98]; for (const [x, y, s] of stars) { g.fillStyle = '#ffffff44'; g.beginPath(); g.arc(x * W, y * H, s, 0, 7); g.fill(); }
      g.strokeStyle = '#ffffff55'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 160; i++) { const [x, y] = pos(i / 160 * 2 * PI); g[i ? 'lineTo' : 'moveTo'](x, y); } g.closePath(); g.stroke();
      for (const d of [0, .5, 1]) { g.fillStyle = '#e8502f'; g.globalAlpha = d === 1 ? 1 : .18; g.beginPath(); g.arc(sun[0], sun[1], H * (.13 - d * .07), 0, 7); g.fill(); } g.globalAlpha = 1;
      const [x, y] = pos(th), dx = x - sun[0], dy = y - sun[1], r = Math.hypot(dx, dy), t = min(H * .5, H * .09 * a / r + 10), ux = dx / r, uy = dy / r, gr = g.createLinearGradient(x, y, x + ux * t, y + uy * t); gr.addColorStop(0, '#ffffffcc'); gr.addColorStop(1, '#ffffff00'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - uy * 7, y + ux * 7); g.lineTo(x + ux * t - uy * 13, y + uy * t + ux * 13); g.lineTo(x + ux * t + uy * 13, y + uy * t - ux * 13); g.lineTo(x + uy * 7, y - ux * 7); g.fill(); p.dot(x, y, 8, '#ffffff', '#ffffff');
    }).draw();
  };

  /* ===== 力学 第8章「非慣性系」 ===== */
  /* 回る台の上の球。地面から見れば等速直線運動、台から見るとそれを逆に回したもの */
  S.merry = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), R = 3; for (const q of cvs) q.style.height = '330px'; let t = 0, still = false;
    const W = slider(ctls, '台の回る速さ（正は左回り）', -1.2, 1.2, .1, .6, (q) => fx(q, 1) + ' rad/s', () => go()), v = slider(ctls, '転がす速さ', 1, 6, .5, 2, (q) => fx(q, 1) + ' m/s', () => { still = false; mark(); go(); });
    const bs = buttons(ctls, [['中心から転がす', () => { still = false; mark(); go(); }], ['地面に対して止まった球', () => { still = true; mark(); go(); }]]), mark = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', !!i === still)); buttons(ctls, [['もう一度', () => go(), 'main']]);
    const pos = (q) => still ? [0, 2] : [0, v.v * q], T = () => still ? (W.v ? 2 * PI / abs(W.v) : 6) : R / v.v, rot = ([x, y], q) => [x * cos(q) - y * sin(q), x * sin(q) + y * cos(q)], tb = (q) => rot(pos(q), -W.v * q), go = () => { t = 0; info(); L?.set(true); };
    const info = () => { const p = tb(t), r = Math.hypot(...p), u = still ? 0 : v.v, vr = tb2(t), s = Math.hypot(...vr); read.innerHTML = `時刻 <b>${fx(t)} 秒</b>　台の上での速さ <b>${fx(s)} m/s</b>　1 kgあたり：遠心力 <b>${fx(r * W.v ** 2)} N</b>、コリオリ力 <b>${fx(2 * abs(W.v) * s)} N</b>` + (!still && t >= T() ? `　縁に着いた。友だちとのずれ <b>${fx(abs(W.v) * T() * 180 / PI, 0)}°</b>` : ''); };
    const tb2 = (q) => { const p = pos(q), w = [0, still ? 0 : v.v], u = [w[0] + W.v * p[1], w[1] - W.v * p[0]]; return rot(u, -W.v * q); };
    const disc = (a, q, name) => { const g = a.g, cx = a.w / 2, cy = a.h / 2 + 10, k = max(1, min(a.w, a.h - 24) / 2 - 12) / 3.15; g.fillStyle = C.soft; g.beginPath(); g.arc(cx, cy, R * k, 0, 7); g.fill(); g.strokeStyle = C.rule; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const w = q + i * PI / 3 + PI / 2; a.seg(cx, cy, cx + R * k * cos(w), cy - R * k * sin(w), i ? C.rule : C.volt, i ? 1 : 1.6); } a.dot(cx + R * k * cos(q + PI / 2), cy - R * k * sin(q + PI / 2), 8, C.volt); a.text(name, 6, 5, C.ink, 'left', 'top', '700'); return { X: (p) => cx + p[0] * k, Y: (p) => cy - p[1] * k, k }; };
    const trail = (a, o, f) => { const g = a.g; g.strokeStyle = C.x; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= 90; i++) { const p = f(t * i / 90); g[i ? 'lineTo' : 'moveTo'](o.X(p), o.Y(p)); } g.stroke(); };
    const frame = (dt) => {
      if (dt) { t = min(T(), t + dt * (still ? 1.2 : .6)); info(); if (t >= T()) { L.set(false); return; } }
      const a = P[0].begin(), o = disc(a, W.v * t, '地面から見る'), p = pos(t); trail(a, o, pos); if (!still) a.arrow(o.X(p), o.Y(p), o.X(p), o.Y(p) - 14 - v.v * 7, C.v, 3); a.dot(o.X(p), o.Y(p), 8, C.x);
      const b = P[1].begin(), z = disc(b, 0, '台の上から見る'), q = tb(t), u = tb2(t), s = Math.hypot(...u) || 1, r = Math.hypot(...q); trail(b, z, tb); const x = z.X(q), y = z.Y(q), A = (d, l, c) => { if (l > 9) b.arrow(x, y, x + d[0] * l, y - d[1] * l, c, 3); }; A([u[0] / s, u[1] / s], 14 + s * 7, C.v); if (r > .05) A([q[0] / r, q[1] / r], r * W.v ** 2 * 15, C.volt); const sg = Math.sign(W.v); A([u[1] / s * sg, -u[0] / s * sg], 2 * abs(W.v) * s * 15, C.a); b.dot(x, y, 8, C.x);
      b.text('速度', 6, b.h - 6, C.v, 'left', 'bottom', '700'); b.text('コリオリ力', 40, b.h - 6, C.a, 'left', 'bottom', '700'); b.text('遠心力', 112, b.h - 6, C.volt, 'left', 'bottom', '700');
    };
    let L; mark(); go(); t = calm ? T() : 0; L = loop(cvs[0], frame); info();
  };

  /* 低気圧に吹きこむ空気。中心へ押す力＋コリオリ力＋摩擦 */
  TB.air = (s, f, dt, c = .55) => { const [x, y, u, w] = s, r = Math.hypot(x, y), p = .5 / (r * r + .06), g = (z) => [z[2], z[3], -p * z[0] + f * z[3] - c * z[2], -p * z[1] - f * z[2] - c * z[3]], a = g(s), b = g(s.map((q, i) => q + a[i] * dt / 2)); return s.map((q, i) => q + b[i] * dt); };
  S.cyclone = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), N = 26, RAD = PI / 180; for (const q of cvs) q.style.height = '350px'; let ps = [], prof = [];
    const f = slider(ctls, '緯度（正は北）', -60, 60, 5, 35, (q) => q ? (q > 0 ? '北緯 ' : '南緯 ') + abs(q) + '°' : '赤道 0°', () => up()); buttons(ctls, [['赤道', () => { f.v = 0; up(); }], ['北緯35°', () => { f.v = 35; up(); }], ['南緯35°', () => { f.v = -35; up(); }]]); const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]);
    const F = () => 2.6 * sin(f.v * RAD), born = (i, r = 1.15) => { const w = i * 2.39996; return { s: [r * cos(w), r * sin(w), 0, 0], tr: [] }; };
    const up = () => { ps = Array.from({ length: N }, (_, i) => born(i, .35 + .8 * ((i * .618) % 1))); let s = [1.15, 0, 0, 0]; prof = []; for (let i = 0; i < 6000; i++) { s = TB.air(s, F(), .004); const r = Math.hypot(s[0], s[1]); if (r < .1) break; prof.push([r, -(s[0] * s[2] + s[1] * s[3]) / r, (s[0] * s[3] - s[1] * s[2]) / r]); } prof = prof.filter((q) => q[0] < 1); const m = prof.at(-1); for (let k = 0; k < 420; k++) step(.012);
      read.innerHTML = f.v ? `空気は進む向きの<b>${f.v > 0 ? '右' : '左'}</b>へ曲げられ、渦は<b>${f.v > 0 ? '左回り' : '右回り'}</b>になる　コリオリパラメータ <b>${fx(2 * 7.292 * sin(f.v * RAD), 1)}×10⁻⁵ /s</b>` : 'コリオリ力がはたらかないので、空気はまっすぐ中心へ吹きこむ'; L?.draw(); };
    const step = (dt) => { ps.forEach((q, i) => { q.s = TB.air(q.s, F(), dt); const e = q.tr.at(-1); if (!e || Math.hypot(e[0] - q.s[0], e[1] - q.s[1]) > .014) q.tr.push([q.s[0], q.s[1]]); if (q.tr.length > 42) q.tr.shift(); if (Math.hypot(q.s[0], q.s[1]) < .1) ps[i] = born(i + Math.floor(Math.random() * 90)); }); };
    const frame = (dt) => {
      if (dt) for (let i = 0; i < 2; i++) step(dt * .4);
      const a = P[0].begin(), g = a.g, cx = a.w / 2, cy = a.h / 2, k = max(1, min(a.w, a.h) / 2 - 6) / 1.15; for (const r of [.3, .55, .8, 1.05]) { g.strokeStyle = C.rule; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r * k, 0, 7); g.stroke(); }
      for (const q of ps) { g.lineWidth = 2; for (let j = 1; j < q.tr.length; j++) { g.globalAlpha = j / q.tr.length * .6; g.strokeStyle = C.x; g.beginPath(); g.moveTo(cx + q.tr[j - 1][0] * k, cy - q.tr[j - 1][1] * k); g.lineTo(cx + q.tr[j][0] * k, cy - q.tr[j][1] * k); g.stroke(); } g.globalAlpha = 1; a.dot(cx + q.s[0] * k, cy - q.s[1] * k, 3.6, C.x); }
      a.text('低', cx, cy, C.shu, 'center', 'middle', '700'); a.text('気圧の等しい線', 6, 5, C.ink2, 'left', 'top');
      const b = P[1].begin(); b.view(20, 28, b.w - 34, b.h - 76, [0, 1.05], [-1.2, 1.2]); b.axes({ xt: [], yt: [0], yf: () => '0', xl: '中心からの距離 →' }); b.path(prof.map((q) => [q[0], q[1]]), C.ink2, 2.2, [6, 5]); b.path(prof.map((q) => [q[0], q[2]]), C.v, 2.8); b.text('回る速さ（正は左回り）', b.vx, 4, C.v, 'left', 'top', '700'); b.text('中心へ向かう速さ（破線）', b.vx + b.vw, b.vy + b.vh - 6, C.ink2, 'right', 'bottom');
    };
    let L; up(); L = loop(cvs[0], frame); pb.textContent = L.label();
  };

  /* フーコーの振り子（真上から）。振れる面が、毎時 15°×sin(緯度) だけ右へ回る */
  S.foucault = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), RAD = PI / 180, w = 2 * PI * 1.1; for (const q of cvs) q.style.height = '340px'; let t = 0;
    const f = slider(ctls, '緯度（正は北）', -90, 90, 5, 90, (q) => q ? (q > 0 ? '北緯 ' : '南緯 ') + abs(q) + '°' : '赤道 0°', () => { t = 0; info(); L.draw(); }), [, , , pb] = buttons(ctls, [['北極', () => { f.v = 90; t = 0; info(); L.draw(); }], ['東京', () => { f.v = 35; t = 0; info(); L.draw(); }], ['赤道', () => { f.v = 0; t = 0; info(); L.draw(); }], ['', (b) => L.toggle(b)]]);
    const O = () => 2 * PI / 23.934 * sin(f.v * RAD), at = (q) => { const c = cos(w * q), z = PI / 2 - O() * q; return [c * cos(z), c * sin(z)]; }, info = () => { read.innerHTML = `経過 <b>${fx(t, 1)} 時間</b>　振れる向きが回った角度 <b>${fx(abs(O()) * t / RAD, 0)}°</b>（${f.v > 0 ? '右回り' : f.v < 0 ? '左回り' : '回らない'}）　一周にかかる時間 <b>${f.v ? fx(23.934 / abs(sin(f.v * RAD)), 1) + ' 時間' : 'いつまでも一周しない'}</b>`; };
    const frame = (dt) => {
      t += dt * .8; if (t > 48) t = 0; info(); const a = P[0].begin(), g = a.g, cx = a.w / 2, cy = a.h / 2, R = max(1, min(a.w, a.h) / 2 - 22); g.fillStyle = C.soft; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.fill();
      for (let i = 0; i < 24; i++) { const z = i * PI / 12, l = i % 6 ? 6 : 13; a.seg(cx + (R + 6) * cos(z), cy - (R + 6) * sin(z), cx + (R + 6 - l) * cos(z), cy - (R + 6 - l) * sin(z), C.ink2, i % 6 ? 1 : 2); } a.text('北', cx, 1, C.ink2, 'center', 'top');
      const n = min(1400, Math.ceil(t * 60)); g.strokeStyle = C.x; g.lineWidth = 1.3; for (let j = 0; j < 7; j++) { const t0 = max(0, t - 7 + j), t1 = t - 6 + j; if (t1 <= 0) continue; g.globalAlpha = .12 + j * .1; g.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = at(t0 + (t1 - t0) * i / 60); g[i ? 'lineTo' : 'moveTo'](cx + x * R, cy - y * R); } g.stroke(); } g.globalAlpha = 1;
      const z = PI / 2 - O() * t; g.save(); g.setLineDash([5, 5]); a.seg(cx - R * cos(z), cy + R * sin(z), cx + R * cos(z), cy - R * sin(z), C.shu, 1.6); g.restore(); const [x, y] = at(t); a.dot(cx + x * R, cy - y * R, 10, C.x);
      const b = P[1].begin(); b.view(42, 28, b.w - 56, b.h - 76, [0, 90], [0, 150]); b.axes({ xt: [0, 30, 60, 90], yt: [0, 24, 48, 72, 96, 120, 144], xl: '緯度（度）' }); b.text('一周にかかる時間（時間）', b.vx - 34, 4, C.ink, 'left', 'top', '700'); b.fn((q) => 23.934 / sin(q * RAD), 8.5, 90, C.ink, 2.4); for (const [n, q] of [['パリ', 48.85], ['東京', 35.7]]) { const px = b.X(q), py = b.Y(23.934 / sin(q * RAD)); b.dot(px, py, 4.5, C.ink2); b.text(n, px + 6, py - 6, C.ink2, 'left', 'bottom'); } if (abs(f.v) > 9) b.dot(b.X(abs(f.v)), b.Y(23.934 / abs(sin(f.v * RAD))), 7, C.shu);
    };
    const L = loop(cvs[0], frame); pb.textContent = L.label(); info();
  };
  S.heroTyphoon = (cv) => {          // 左回りの渦（北半球）
    const p = new Plot(cv); let t = 0; const ps = Array.from({ length: 700 }, (_, i) => ({ a: i % 3, u: ((i * .61803) % 1), j: ((i * .7548) % 1) - .5, k: ((i * .5698) % 1) - .5 }));
    loop(cv, (dt) => {
      t += dt; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const cx = W * .5, cy = H * .5, S0 = H * .62;
      for (const q of ps) { const u = (q.u + t * -.018 + 10) % 1, r = .1 + .95 * u, z = q.a * 2 * PI / 3 - 2.6 * Math.log(r) + t * .32 + q.j * .9 * (.5 + u), x = cx + S0 * (r + q.k * .1) * cos(z) * 1.25, y = cy - S0 * (r + q.k * .1) * sin(z); g.globalAlpha = .5 * (1 - u) + .1; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, H * (.012 + .02 * u), 0, 7); g.fill(); }
      g.globalAlpha = 1; g.fillStyle = '#20397a'; g.beginPath(); g.ellipse(cx, cy, H * .06, H * .05, 0, 0, 7); g.fill(); g.strokeStyle = '#ffffffaa'; g.lineWidth = 3; g.stroke();
    }).draw();
  };

  /* ===== 力学 第9章「多体系と衝突」 ===== */
  /* 二つの玉（頭と柄の先）を固い棒でつないで投げる。玉ごとに重力と棒の力で動かす（棒の力は長さが変わらない条件から決める） */
  TB.dumbbell = (m1, m2, w, L = .9, g = 9.8) => { const M = m1 + m2, a = L * m2 / M, b = L * m1 / M, vx = 3.1, vy = 7.4; let s = [0, a, 0, -b].map((q) => q), v = [vx - w * a, vy, vx + w * b, vy]; const h = .0005, out = [[...s]]; const acc = (s, v) => { const d = [s[0] - s[2], s[1] - s[3]], u = [v[0] - v[2], v[1] - v[3]], l2 = d[0] ** 2 + d[1] ** 2, T = m1 * m2 / M * (u[0] ** 2 + u[1] ** 2) / l2; return [-T * d[0] / m1, -g - T * d[1] / m1, T * d[0] / m2, -g + T * d[1] / m2]; };
    for (let i = 1; i <= 3100; i++) { const A = acc(s, v), sm = s.map((q, j) => q + v[j] * h / 2), vm = v.map((q, j) => q + A[j] * h / 2), B = acc(sm, vm); s = s.map((q, j) => q + vm[j] * h); v = v.map((q, j) => q + B[j] * h); if (i % 20 === 0) out.push([...s]); } return out; };
  S.hammer = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), cv = cvs[0]; cv.style.height = '390px'; let t = 0, dat; const show = [true, true, true];
    const m = slider(ctls, '頭の質量（柄の先は0.5 kg）', .5, 4, .5, 2, (q) => fx(q, 1) + ' kg', () => go()), w = slider(ctls, '回転の速さ', 0, 14, 1, 9, (q) => q + ' rad/s', () => go()); buttons(ctls, [['投げる', () => go(), 'main']]);
    const names = ['頭の道筋', '柄の先の道筋', '重心の道筋'], bs = buttons(ctls, names.map((n, i) => [n, (b) => { show[i] = !show[i]; b.setAttribute('aria-pressed', show[i]); L.draw(); }])); bs.forEach((b) => b.setAttribute('aria-pressed', true));
    const R = (q) => [(m.v * q[0] + .5 * q[2]) / (m.v + .5), (m.v * q[1] + .5 * q[3]) / (m.v + .5)], go = () => { dat = TB.dumbbell(m.v, .5, w.v); t = 0; info(); L?.set(true); };
    const info = () => { const L0 = .9, a = L0 * .5 / (m.v + .5); read.innerHTML = `重心は、頭の中心から <b>${fx(a * 100, 0)} cm</b>、柄の先から <b>${fx((L0 - a) * 100, 0)} cm</b> の所　棒が引く力 <b>${fx(m.v * .5 / (m.v + .5) * w.v ** 2 * L0, 1)} N</b>（重心の動きには関係しない）`; };
    const frame = (dt) => {
      if (dt) { t = min(1.55, t + dt * .55); if (t >= 1.55) { L.set(false); return; } }
      const a = P[0].begin(), g = a.g, x0 = -1.1, k = max(1, min((a.w - 10) / 7, (a.h - 20) / 4.9)), ox = (a.w - 7 * k) / 2, X = (x) => ox + (x - x0) * k, Y = (y) => a.h - 12 - (y + 1.15) * k, i = min(dat.length - 1, Math.round(t / .01)), q = dat[i], c = R(q);
      for (let y = -1; y <= 3; y++) a.seg(X(x0), Y(y), X(x0 + 7), Y(y), C.grid); const tr = (f, col, wd) => { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); for (let j = 0; j <= i; j++) { const p = f(dat[j]); g[j ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); } g.stroke(); };
      for (let j = 0; j < i - 6; j += 13) { g.globalAlpha = .16; a.seg(X(dat[j][0]), Y(dat[j][1]), X(dat[j][2]), Y(dat[j][3]), C.ink, 5); a.dot(X(dat[j][0]), Y(dat[j][1]), 7 + 4 * sqrt(m.v), C.ink); } g.globalAlpha = 1;
      if (show[0]) tr((p) => p, C.x, 1.8); if (show[1]) tr((p) => [p[2], p[3]], C.a, 1.8); if (show[2]) tr(R, C.shu, 3.4);
      a.seg(X(q[0]), Y(q[1]), X(q[2]), Y(q[3]), C.ink2, 7); a.dot(X(q[2]), Y(q[3]), 9, C.a); a.dot(X(q[0]), Y(q[1]), 7 + 4 * sqrt(m.v), C.x); a.dot(X(c[0]), Y(c[1]), 6, C.shu); a.text('重心', X(c[0]) + 10, Y(c[1]) - 8, C.shu, 'left', 'bottom', '700');
    };
    let L; go(); t = calm ? 1.5 : 0; L = loop(cv, frame);
  };

  /* 一直線の衝突。上は床から、下は重心から見る */
  S.collide = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); for (const q of cvs) q.style.height = '330px'; let t = 0; const T0 = 1.3, T1 = 2.85;
    const m1 = slider(ctls, '左の質量', 1, 6, .5, 2, (q) => fx(q, 1) + ' kg', () => up()), m2 = slider(ctls, '右の質量', 1, 6, .5, 2, (q) => fx(q, 1) + ' kg', () => up()), v2 = slider(ctls, '右の最初の速度', -2, 1, .5, 0, (q) => fx(q, 1) + ' m/s', () => up()), e = slider(ctls, 'はね返り係数', 0, 1, .05, 1, (q) => fx(q), () => up()); buttons(ctls, [['ぶつける', () => { t = 0; L.set(true); }, 'main']]);
    const V1 = 2, st = () => { const M = m1.v + m2.v, V = (m1.v * V1 + m2.v * v2.v) / M; return { M, V, a: [V1, v2.v], b: [(1 + e.v) * V - e.v * V1, (1 + e.v) * V - e.v * v2.v] }; }, K = (u) => .5 * m1.v * u[0] ** 2 + .5 * m2.v * u[1] ** 2;
    const up = () => { t = 0; info(); L?.set(true); }, info = () => { const s = st(), h = t > T0, u = h ? s.b : s.a; read.innerHTML = `${h ? '衝突の後' : '衝突の前'}：左 <b>${fx(u[0])} m/s</b>、右 <b>${fx(u[1])} m/s</b>　運動量の合計 <b>${fx(m1.v * u[0] + m2.v * u[1])} kg·m/s</b>　運動エネルギー <b>${fx(K(u))} J</b>　重心の速度 <b>${fx(s.V)} m/s</b>`; };
    const frame = (dt) => {
      if (dt) { t = min(T1, t + dt * .8); info(); if (t >= T1) { L.set(false); return; } }
      const s = st(), q = t - T0, u = q > 0 ? s.b : s.a, a = P[0].begin(), g = a.g, k = max(1, a.w) / 8.4, sz = (m) => 15 + 9 * sqrt(m), w1 = sz(m1.v), w2 = sz(m2.v);
      const row = (y, V, name) => { a.text(name, 6, y - 84, C.ink, 'left', 'top', '700'); a.seg(0, y, a.w, y, C.ink2, 1.6); const off = V ? 0 : -s.V * 0, x1 = a.w / 2 + off + (u[0] - V) * q * k, x2 = a.w / 2 + off + (u[1] - V) * q * k; const c = (x, w, m, col, vv) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y - w - 5, w, w, 3); g.fill(); a.dot(x + w * .25, y - 4, 4, C.ink); a.dot(x + w * .75, y - 4, 4, C.ink); if (abs(vv) > .03) a.arrow(x + w / 2, y - w - 14, x + w / 2 + vv * 26, y - w - 14, C.v, 3); }; c(x1 - w1, w1, m1.v, C.x, u[0] - V); c(x2, w2, m2.v, C.volt, u[1] - V); const cx = a.w / 2 + (s.V - V) * q * k; a.dot(cx, y + 11, 5, C.shu); a.text('重心', cx + 9, y + 11, C.shu, 'left', 'middle'); };
      row(a.h * .4, 0, '床から見る'); row(a.h * .9, s.V, '重心と一緒に動いて見る');
      const b = P[1].begin(), KV = .5 * s.M * s.V ** 2, k0 = K(s.a), k1 = K(s.b), top = max(k0, 1) * 1.15; b.view(40, 28, b.w - 54, b.h - 66, [0, 2], [0, top]); const stp = top > 14 ? 5 : top > 6 ? 2 : 1; b.axes({ yt: Array.from({ length: Math.floor(top / stp) + 1 }, (_, i) => i * stp) }); b.text('運動エネルギー（J）', b.vx - 30, 4, C.ink, 'left', 'top', '700');
      [[k0, '衝突の前'], [k1, '衝突の後']].forEach(([z, n], i) => { const x = b.X(i + .22), w = b.X(i + .78) - x; b.text(n, x + w / 2, b.vy + b.vh + 6, C.ink2, 'center', 'top'); if (i && t < T0) return; b.g.globalAlpha = .35; b.g.fillStyle = C.v; b.g.fillRect(x, b.Y(KV), w, b.Y(0) - b.Y(KV)); b.g.globalAlpha = 1; b.g.fillRect(x, b.Y(z), w, b.Y(KV) - b.Y(z)); if (b.Y(0) - b.Y(KV) > 18) b.text('重心の運動', x + w / 2, (b.Y(0) + b.Y(KV)) / 2, C.ink, 'center', 'middle'); if (b.Y(KV) - b.Y(z) > 18) b.text('相対運動', x + w / 2, (b.Y(z) + b.Y(KV)) / 2, C.raise, 'center', 'middle', '700'); });
    };
    let L; up(); t = calm ? T1 : 0; L = loop(cvs[0], frame); info();
  };

  /* 円い玉の平面での弾性衝突 */
  S.billiard = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), cv = cvs[0]; cv.style.height = '430px'; let t = 0, tried = false; let T1 = 4.2; const T0 = 1.5, r = .32, V0 = 1.6;
    const b = slider(ctls, '狙いのずれ（玉の直径を1とする）', -.95, .95, .05, .5, (q) => fx(q), () => { tried = true; up(); }), m = slider(ctls, '手玉の質量（的玉を1とする）', .3, 3, .1, 1, (q) => fx(q, 1) + '倍', () => up()); buttons(ctls, [['突く', () => { t = 0; L.set(true); }, 'main']]);
    const st = () => { const s = b.v, n = [sqrt(1 - s * s), -s], M = m.v + 1, k = 2 * m.v / M * V0 * n[0], u2 = [k * n[0], k * n[1]], u1 = [V0 - u2[0] / m.v, -u2[1] / m.v]; return { n, u1, u2, V: m.v * V0 / M }; }, deg = (u) => atan2(u[1], u[0]) * 180 / PI;
    const up = () => { t = 0; const s = st(), h1 = Math.hypot(...s.u1), h2 = Math.hypot(...s.u2), g = h1 > .02 && h2 > .02 ? abs(deg(s.u1) - deg(s.u2)) : null; read.innerHTML = `衝突の後：手玉 <b>${fx(h1 / V0 * 100, 0)}%</b> の速さ、的玉 <b>${fx(h2 / V0 * 100, 0)}%</b> の速さ　二つの進む向きの間の角度 <b>${g === null ? '（片方が止まる）' : fx(min(g, 360 - g), 0) + '°'}</b>`; L?.set(true); };
    const geo = (a) => ({ cx: a.w * .42, k: max(1, min(a.w / 7.2, a.h / 6)) });
    const frame = (dt) => {
      if (P[0].w > 0) { const s = st(), z = geo(P[0]), H = (P[0].h || 430) * .235 / z.k - r - .03, y0 = b.v * 2 * r, y1 = max(.05, abs(s.u1[1])), y2 = max(.05, abs(s.u2[1])); T1 = T0 + max(.3, min(2.4, (H - abs(y0)) / y1, H / y2)); } if (dt) { t = min(T1, t + dt * 1.1); if (t >= T1) { L.set(false); return; } } t = min(t, T1);
      const s = st(), q = t - T0, a = P[0].begin(), g = a.g, { cx, k } = geo(a), y0 = b.v * 2 * r, x0 = -2 * r * s.n[0];
      const row = (cy, V, name, real) => { g.save(); g.beginPath(); g.rect(0, cy - a.h * .235, a.w, a.h * .47); g.clip(); g.fillStyle = C.soft; g.fillRect(0, cy - a.h * .235, a.w, a.h * .47); const p1 = q < 0 ? [x0 + (V0 - V) * q, y0] : [x0 + (s.u1[0] - V) * q, y0 + s.u1[1] * q], p2 = q < 0 ? [-V * q, 0] : [(s.u2[0] - V) * q, s.u2[1] * q], X = (p) => cx + p[0] * k, Y = (p) => cy - p[1] * k;
        g.save(); g.setLineDash([4, 5]); a.seg(0, Y([0, y0]), X([x0, y0]), Y([0, y0]), C.rule, 1.4); g.restore(); if (q > 0) { a.seg(X([x0, y0]), Y([x0, y0]), X(p1), Y(p1), C.x, 2); a.seg(X([0, 0]), Y([0, 0]), X(p2), Y(p2), C.shu, 2); } a.dot(X(p2), Y(p2), r * k, C.shu); a.dot(X(p1), Y(p1), r * k, C.x); a.text(name, 8, cy - a.h * .235 + 7, C.ink, 'left', 'top', '700'); if (real && !tried && q < -.6) a.text('つまんで上下に動かす', X(p1) + r * k + 8, Y(p1) - 12, C.ink, 'left', 'middle', '700'); g.restore(); };
      row(a.h * .24, 0, '床から見る', true); row(a.h * .755, s.V, '重心と一緒に動いて見る', false);
    };
    drag(cv, (px, py) => { const { k } = geo(P[0]), y = py > P[0].h / 2 ? P[0].h * .755 : P[0].h * .24; tried = true; b.v = max(-.95, min(.95, (y - py) / k / 2 / r)); up(); });
    let L; up(); t = calm ? T1 : 0; L = loop(cv, frame);
  };

  /* ロケットの式。破線は目標の速さ */
  S.rocket = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); for (const q of cvs) q.style.height = '330px'; let t = 1e3; const GO = [[9.4, '地球を回る軌道'], [12.6, '地球の引力から脱出']];
    const u = slider(ctls, '噴射の速さ', 2, 10, .1, 3, (q) => fx(q, 1) + ' km/s', () => up()), r = slider(ctls, '質量の比（打ち上げ÷燃えつき）', 1, 20, .5, 4, (q) => fx(q, 1) + '倍', () => up()); buttons(ctls, [['打ち上げる', () => { t = 0; L.set(true); }, 'main']]);
    const up = () => { const v = u.v * Math.log(r.v), g = GO.filter((q) => v >= q[0]).at(-1); read.innerHTML = `増える速さ <b>${fx(v, 1)} km/s</b>　打ち上げの重さのうち、燃料は <b>${fx((1 - 1 / r.v) * 100, 0)}%</b>　${g ? `<b>「${g[1]}」に届く</b>` : '地球を回る軌道には届かない'}`; L?.draw(); };
    const frame = (dt) => {
      const T = 5; if (dt) { t += dt; if (t > T) { t = 1e3; L.set(false); return; } } const f = min(1, t / T), m = r.v - (r.v - 1) * f, v = u.v * Math.log(r.v / m), a = P[0].begin(), g = a.g;
      const W = min(74, a.w * .22), H = a.h * .6, x = a.w * .3, y = a.h * .16; g.fillStyle = C.soft; g.strokeStyle = C.ink2; g.lineWidth = 2; g.beginPath(); g.moveTo(x - W / 2, y + H); g.lineTo(x - W / 2, y + 30); g.quadraticCurveTo(x - W / 2, y, x, y - 26); g.quadraticCurveTo(x + W / 2, y, x + W / 2, y + 30); g.lineTo(x + W / 2, y + H); g.closePath(); g.fill(); g.stroke();
      const full = (1 - 1 / r.v), hh = (H - 34) * full * (r.v > 1 ? (m - 1) / (r.v - 1) : 0); g.fillStyle = C.v; g.globalAlpha = .75; g.fillRect(x - W / 2 + 4, y + H - 4 - hh, W - 8, hh); g.globalAlpha = 1; if (f < 1 && r.v > 1) for (let i = 0; i < 9; i++) { g.globalAlpha = .7 - i * .07; g.fillStyle = C.shu; g.beginPath(); g.arc(x + sin(i * 2.4 + t * 9) * (4 + i * 1.3), y + H + 6 + i * 6, 6 + i * .5, 0, 7); g.fill(); } g.globalAlpha = 1;
      const tx = x + W / 2 + 18; a.text('燃料', tx, y + H - 14, C.v, 'left', 'middle', '700'); a.text('残りの質量', tx, y + 40, C.ink2); a.text(fx(m, 1) + ' 倍', tx, y + 60, C.ink, 'left', 'alphabetic', '700'); a.text('増えた速さ', tx, y + 92, C.ink2); a.text(fx(v, 1) + ' km/s', tx, y + 112, C.ink, 'left', 'alphabetic', '700');
      const b = P[1].begin(); b.view(36, 28, b.w - 50, b.h - 76, [1, 20], [0, 20]); b.axes({ xt: [1, 5, 10, 15, 20], yt: [0, 5, 10, 15, 20], xl: '質量の比' }); b.text('増える速さ（km/s）', b.vx - 28, 4, C.v, 'left', 'top', '700'); for (const [q, n] of GO) { b.path([[1, q], [20, q]], C.ink2, 1.4, [6, 5]); b.text(n, b.vx + b.vw - 2, b.Y(q) - 4, C.ink2, 'right', 'bottom'); } b.fn((q) => u.v * Math.log(q), 1, 20, C.v, 2.6); b.dot(b.X(r.v), b.Y(min(20, u.v * Math.log(r.v))), 6.5, C.v);
    };
    const L = loop(cvs[0], frame, false); up(); L.draw();
  };
  S.heroHammer = (cv) => {
    const p = new Plot(cv); let t = 0; loop(cv, (dt) => {
      t = (t + dt * .42) % 1.25; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const at = (q) => [W * (.04 + .92 * q), H * (.88 - 2.9 * q * (1 - q))], L = H * .34;
      g.save(); g.setLineDash([7, 7]); g.strokeStyle = '#ffb27a'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 60; i++) g[i ? 'lineTo' : 'moveTo'](...at(i / 60)); g.stroke(); g.restore();
      const draw = (q, al) => { const [x, y] = at(q), z = -1.2 + q * 9.5, c = cos(z), s = sin(z); g.globalAlpha = al; p.seg(x + c * L * .2, y + s * L * .2, x - c * L * .8, y - s * L * .8, '#ffffff', 8); g.save(); g.translate(x + c * L * .2, y + s * L * .2); g.rotate(z); g.fillStyle = '#c9d5f5'; g.beginPath(); g.roundRect(-H * .05, -H * .11, H * .1, H * .22, 5); g.fill(); g.restore(); if (al === 1) p.dot(x, y, 7, '#e8502f', '#ffffff'); };
      for (let i = 0; i < 9; i++) if (i / 8.5 < t - .04) draw(i / 8.5, .22); if (t <= 1) draw(t, 1); g.globalAlpha = 1;
    }).draw();
  };

  /* ===== 力学 第10章「剛体の運動」 ===== */
  /* 立体を描くための簡単な投影。x は右、z は上、y は奥（少し見下ろす） */
  TB.v3 = { X: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add: (a, b, k = 1) => a.map((q, i) => q + b[i] * k), mul: (a, k) => a.map((q) => q * k), len: (a) => Math.hypot(...a), pr: (p, e = .34) => [p[0], p[2] * cos(e) + p[1] * sin(e)] };
  /* こま（先端を固定）。軸の向き e と、その速さ u を運動方程式で進める。ω3 は一定。円板（半径3 cm、支点から4 cm） */
  TB.topStep = (s, w, h) => { const { X, D, add, mul } = TB.v3, I3 = 4.5e-4, I1 = 1.825e-3, gl = .392, f = ([e, u]) => { const N = mul(X(e, [0, 0, -1]), gl), a = mul(X(add(N, u, -I3 * w), e), 1 / I1); return [u, add(a, e, -D(u, u))]; }, st = (k, q) => [add(s[0], k[0], q), add(s[1], k[1], q)], a = f(s), b = f(st(a, h / 2)), c = f(st(b, h / 2)), d = f(st(c, h)), z = [0, 1].map((i) => s[i].map((q, j) => q + h / 6 * (a[i][j] + 2 * b[i][j] + 2 * c[i][j] + d[i][j]))); const l = TB.v3.len(z[0]); z[0] = mul(z[0], 1 / l); return z; };
  S.top = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), { X, add, mul, pr } = TB.v3, RAD = PI / 180, SL = 5; for (const q of cvs) q.style.height = '370px'; let s, t = 0, spin = 0, tr = [], hist = [], down = false, az = 0, last = 0, run = false;
    const n = slider(ctls, 'こまの回転（毎秒）', 0, 80, 1, 40, (q) => q + ' 回', () => back()), th = slider(ctls, '最初の傾き', 5, 45, 1, 25, (q) => q + '°', () => back()), W = () => 2 * PI * n.v; buttons(ctls, [['手を離す', () => { back(); run = true; L.set(true); }, 'main'], ['止める・続ける', () => { if (!down) { run = !run; L.set(run); } }]]);
    const back = () => { s = [[sin(th.v * RAD), 0, cos(th.v * RAD)], [0, 0, 0]]; t = 0; tr = []; hist = [[0, th.v]]; down = false; az = 0; last = 0; run = false; info(); L?.set(false); };
    const tilt = () => Math.acos(min(1, s[0][2])) / RAD, info = () => { read.innerHTML = `時刻 <b>${fx(t)} 秒</b>　傾き <b>${fx(tilt(), 0)}°</b>　${down ? '<b>倒れた</b>' : abs(az) > .4 ? `首振り一周にかかる時間 <b>${fx(2 * PI * t / abs(az), 2)} 秒</b>` : '首振りを測っている'}`; };
    const frame = (dt) => {
      if (dt && run) { const k = Math.ceil(dt / SL / .0002), h = dt / SL / k; for (let i = 0; i < k && !down; i++) { s = TB.topStep(s, W(), h); t += h; if (s[0][2] < .28) down = true; } spin += W() * dt / SL; const q = atan2(s[0][1], s[0][0]); let d = q - last; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; az += d; last = q; tr.push(s[0]); if (tr.length > 700) tr.shift(); hist.push([t, tilt()]); if (hist.length > 3000) hist.shift(); info(); if (down || t > 4) { run = false; L.set(false); } }
      const a = P[0].begin(), g = a.g, e = s[0], k = max(1, min(a.w, a.h) * .125), cx = a.w / 2, cy = a.h * .84, p = (v) => { const q = pr(v); return [cx + q[0] * k, cy - q[1] * k]; }, el = (c, u, w, r, fill, line) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const z = i / 48 * 2 * PI, q = p(add(add(c, u, r * cos(z)), w, r * sin(z))); g[i ? 'lineTo' : 'moveTo'](...q); } if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 1.6; g.stroke(); } };
      el([0, 0, 0], [1, 0, 0], [0, 1, 0], 4.2, C.soft); let u = X(e, [0, 1, 0]); u = mul(u, 1 / TB.v3.len(u)); const w = X(e, u), u1 = add(mul(u, cos(spin)), w, sin(spin)), w1 = X(e, u1), c0 = mul(e, 2.6), tip = mul(e, 5), H = 5.6;
      g.strokeStyle = C.shu; g.lineWidth = 1.8; g.beginPath(); tr.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...p(mul(q, 5)))); g.stroke(); const lo = add(c0, e, -.28), hi = add(c0, e, .28);
      const line = (A, B, c, l) => a.seg(...p(A), ...p(B), c, l); line([0, 0, 0], c0, C.ink2, 5); el(lo, u, w, 2.1, C.rule, C.ink2); for (let j = -3; j <= 3; j++) el(add(c0, e, j * .08), u, w, 2.1, C.rule, C.rule); el(hi,  u, w, 2.1, C.raise, C.ink2); for (let i = 0; i < 4; i++) { const z = i * PI / 2; g.beginPath(); g.moveTo(...p(hi)); for (let j = 0; j <= 8; j++) { const y = z + j / 8 * PI / 4; g.lineTo(...p(add(add(hi, u1, 2.1 * cos(y)), w1, 2.1 * sin(y)))); } g.closePath(); g.fillStyle = C.x; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; } line(hi, tip, C.ink2, 5); a.dot(...p(tip), 5, C.shu);
      if (n.v) { const l = 1 + 2.2 * n.v / 80, A = p(tip), B = p(mul(e, 5 + l)); a.arrow(...A, ...B, C.volt, 3.4); a.text('角運動量', 6, 5, C.volt, 'left', 'top', '700'); } { const N = X(e, [0, 0, -1]), A = p(tip), B = p(add(tip, N, 3.4)); a.arrow(...A, ...B, C.a, 3.4); a.text('重力のトルク', n.v ? 66 : 6, 5, C.a, 'left', 'top', '700'); }
      const b = P[1].begin(), tm = max(1, Math.ceil(t * 2) / 2); b.view(36, 28, b.w - 50, b.h - 76, [0, tm], [0, 90]); b.axes({ xt: [0, tm / 2, tm], xf: (q) => fx(q, 2), yt: [0, 15, 30, 45, 60, 75, 90], xl: '時間（秒）' }); b.text('軸の傾き（度）', b.vx - 28, 4, C.ink, 'left', 'top', '700'); b.path(hist, C.shu, 2.4);
    };
    let L; back(); L = loop(cvs[0], frame, false); L.draw(); if (!calm) { run = true; L.set(true); }
  };

  /* 坂を転がる競争 */
  S.roll = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), IT = [['滑る箱', 0], ['球', .4], ['円柱', .5], ['輪', 1]], RAD = PI / 180, D = 2; for (const q of cvs) q.style.height = '370px'; let t = 0;
    const A = slider(ctls, '坂の傾き', 5, 40, 1, 15, (q) => q + '°', () => back()), R = slider(ctls, '半径（箱は大きさ）', 3, 9, 1, 6, (q) => q + ' cm', () => back()), M = slider(ctls, '質量', .5, 5, .5, 1, (q) => fx(q, 1) + ' kg', () => back()); buttons(ctls, [['転がす', () => { t = 0; L.set(true); }, 'main']]);
    const ac = (c) => 9.8 * sin(A.v * RAD) / (1 + c), T = (c) => sqrt(2 * D / ac(c)), back = () => { t = 0; info(); L?.set(false); L?.draw(); }, info = () => { read.innerHTML = '着くまでの時間：' + IT.map(([n, c]) => `${n} <b>${fx(T(c))} 秒</b>`).join('　'); };
    const frame = (dt) => {
      if (dt) { t += dt * .7; if (t > T(1) + .1) { t = T(1) + .1; L.set(false); return; } }
      const a = P[0].begin(), g = a.g, th = A.v * RAD, k = min((a.w - 40) / 2.25, 400), rr = R.v * 1.7, lane = (a.h - 26) / 4;
      IT.forEach(([n, c], i) => { const s = min(D, .5 * ac(c) * t * t), f = min(.34, th * .5), y0 = 20 + lane * i + 24, x0 = 20, L0 = (a.w - 44), dx = L0, dy = min(lane * .42, L0 * Math.tan(f)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy), l = Math.hypot(dx, dy), q = .04 + .92 * s / D, bx = x0 + dx * q, by = y0 + dy * q, r = min(rr, lane * .3); a.seg(x0, y0, x0 + dx, y0 + dy, C.ink2, 2); a.text(n, x0 + dx, y0 + dy - lane * .42 - 6, C.ink, 'right', 'bottom', '700'); const px = bx + uy * r, py = by - ux * r, z = s * k / 200 / (R.v / 100) * .5;
        g.save(); g.translate(px, py); if (!c) { g.rotate(atan2(dy, dx)); g.fillStyle = C.ink2; g.fillRect(-r, -r, 2 * r, 2 * r); } else { g.rotate(s / (R.v / 100)); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c === 1 ? C.raise : c === .5 ? C.x : C.shu; g.fill(); g.lineWidth = c === 1 ? 4 : 1.5; g.strokeStyle = c === 1 ? C.v : C.ink; g.stroke(); g.strokeStyle = c === 1 ? C.v : C.raise; g.lineWidth = 2; g.beginPath(); g.moveTo(-r * .85, 0); g.lineTo(r * .85, 0); g.stroke(); } g.restore(); });
      const b = P[1].begin(), E = M.v * 9.8 * D * sin(th); b.view(14, 30, b.w - 28, b.h - 78, [0, 4], [0, 1.02]); b.text('着いたときの運動エネルギー', 6, 4, C.ink, 'left', 'top', '700'); b.seg(b.vx, b.Y(0), b.vx + b.vw, b.Y(0), C.ink2);
      IT.forEach(([n, c], i) => { const x = b.X(i + .15), w = b.X(i + .85) - x, f = 1 / (1 + c); b.text(n, x + w / 2, b.vy + b.vh + 6, C.ink2, 'center', 'top'); b.g.fillStyle = C.v; b.g.globalAlpha = .85; b.g.fillRect(x, b.Y(f), w, b.Y(0) - b.Y(f)); b.g.fillStyle = C.volt; if (c) b.g.fillRect(x, b.Y(1), w, b.Y(f) - b.Y(1)); b.g.globalAlpha = 1; b.text(fx(f * 100, 0) + '%', x + w / 2, b.Y(f / 2), C.raise, 'center', 'middle', '700'); if (c) b.text(fx((1 - f) * 100, 0) + '%', x + w / 2, b.Y((1 + f) / 2), C.raise, 'center', 'middle', '700'); }); b.text('■ 前へ進む', 6, b.h - 2, C.v, 'left', 'bottom', '700'); b.text('■ 回転', 84, b.h - 2, C.volt, 'left', 'bottom', '700'); b.text(`合計 ${fx(E, 1)} J`, b.w - 6, b.h - 2, C.ink, 'right', 'bottom');
    };
    let L; back(); L = loop(cvs[0], frame, false); L.draw(); if (!calm) L.set(true);
  };

  /* トルクのない直方体の回転。オイラーの方程式と、向き（3本の軸）を同時に進める */
  TB.box = { d: [1.6, .8, .16], I: [.8 ** 2 + .16 ** 2, 1.6 ** 2 + .16 ** 2, 1.6 ** 2 + .8 ** 2] };
  TB.spinStep = (s, h) => { const I = TB.box.I, { X, add, mul } = TB.v3, f = ({ w, A }) => { const W = [0, 1, 2].map((j) => A[0][j] * w[0] + A[1][j] * w[1] + A[2][j] * w[2]); return { w: [(I[1] - I[2]) * w[1] * w[2] / I[0], (I[2] - I[0]) * w[2] * w[0] / I[1], (I[0] - I[1]) * w[0] * w[1] / I[2]], A: A.map((q) => X(W, q)) }; }, st = (k, q) => ({ w: add(s.w, k.w, q), A: s.A.map((z, i) => add(z, k.A[i], q)) }), a = f(s), b = f(st(a, h / 2)), c = f(st(b, h / 2)), d = f(st(c, h)), z = (p, i) => (q, j) => q + h / 6 * (a[p][j] + 2 * b[p][j] + 2 * c[p][j] + d[p][j]);
    const A = s.A.map((v, i) => v.map((q, j) => q + h / 6 * (a.A[i][j] + 2 * b.A[i][j] + 2 * c.A[i][j] + d.A[i][j]))), e0 = mul(A[0], 1 / TB.v3.len(A[0])), e2 = X(e0, A[1]), n2 = mul(e2, 1 / TB.v3.len(e2)); return { w: s.w.map(z('w')), A: [e0, X(n2, e0), n2] }; };
  const drawSlab = (a, A) => {   // 直方体（表は青、裏は橙）。racket と polhode で使う
    const g = a.g, k = max(1, min(a.w, a.h) * .46), el = .42, vw = [0, -cos(el), sin(el)], p = (v) => [a.w / 2 + v[0] * k, a.h / 2 - (v[2] * cos(el) + v[1] * sin(el)) * k], { d } = TB.box, at = (x, y, z) => [0, 1, 2].map((j) => A[0][j] * x * d[0] / 2 + A[1][j] * y * d[1] / 2 + A[2][j] * z * d[2] / 2);
      a.seg(...p([0, 0, -.98]), ...p([0, 0, .98]), C.rule, 1.4); const F = [[2, 1, C.x], [2, -1, C.v], [0, 1, C.ink2], [0, -1, C.ink2], [1, 1, C.ink2], [1, -1, C.ink2]];
      for (const [i, q, col] of F) { const n = TB.v3.mul(A[i], q); if (TB.v3.D(n, vw) <= 0) continue; const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => { const z = [0, 0, 0]; z[i] = q; z[(i + 1) % 3] = u; z[(i + 2) % 3] = w; return p(at(...z)); }); g.beginPath(); c.forEach((z, j) => g[j ? 'lineTo' : 'moveTo'](...z)); g.closePath(); g.fillStyle = col; g.globalAlpha = .9; g.fill(); g.globalAlpha = 1; g.strokeStyle = C.raise; g.lineWidth = 1.5; g.stroke(); if (i === 2) { const m = p(at(.72, 0, q)); a.dot(...m, 5, C.raise, C.raise); } }
      a.text('表', 6, 5, C.x, 'left', 'top', '700'); a.text('裏', 26, 5, C.v, 'left', 'top', '700');
  };
  S.racket = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), W0 = 5, NM = ['縦長の軸', '横向きの軸', '画面に垂直な軸']; for (const q of cvs) q.style.height = '360px'; let ax = 1, s, t = 0, hist = [];
    const e = slider(ctls, '最初に混ぜる、ほかの軸の回転', .1, 5, .1, 1, (q) => fx(q, 1) + '%', () => go()), bs = buttons(ctls, NM.map((n, i) => [n, () => { ax = i; go(); }])); buttons(ctls, [['もう一度回す', () => go(), 'main']]);
    const go = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', i === ax)); const w = [0, 0, 0].map((_, i) => i === ax ? W0 : W0 * e.v / 100); const B = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]][ax]; s = { w, A: B.map((q) => [...q]) }; t = 0; hist = [[0, ...w]]; read.innerHTML = `「${NM[ax]}」のまわりに回す。慣性モーメントは、三つの中で <b>${['最も小さい', '真ん中', '最も大きい'][ax]}</b>`; L?.set(true); };
    const frame = (dt) => {
      if (dt) { const n = Math.ceil(dt / .004); for (let i = 0; i < n; i++) s = TB.spinStep(s, dt / n); t += dt; hist.push([t, ...s.w]); if (t > 12) { L.set(false); return; } }
      drawSlab(P[0].begin(), s.A);
      const b = P[1].begin(); b.view(30, 46, b.w - 44, b.h - 92, [0, 12], [-6, 6]); b.axes({ xt: [0, 3, 6, 9, 12], yt: [-5, 0, 5], xl: '時間（秒）' }); b.text('三つの軸のまわりの角速度（rad/s）', b.vx - 24, 4, C.ink, 'left', 'top', '700'); const col = [C.shu, C.a, C.volt]; let x = b.vx - 24; NM.forEach((n, i) => { b.text(n, x, 24, col[i], 'left', 'top', '700'); x += n.length * 13 + 10; b.path(hist.map((q) => [q[0], q[i + 1]]), col[i], i === ax ? 2.8 : 2); });
    };
    let L; go(); if (calm) for (let i = 0; i < 1800; i++) { s = TB.spinStep(s, .004); t += .004; hist.push([t, ...s.w]); } L = loop(cvs[0], frame);
  };
  S.heroTop = (cv) => {
    const p = new Plot(cv), { X, add, mul, pr } = TB.v3; let t = 0; loop(cv, (dt) => {
      t += dt; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const k = H * .118, cx = W * .5, cy = H * .86, th = .42, az = t * .7, e = [sin(th) * cos(az), sin(th) * sin(az), cos(th)], q = (v) => { const z = pr(v, .4); return [cx + z[0] * k, cy - z[1] * k]; };
      const ring = (c, u, w, r, f, l, wd = 2) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const z = i / 60 * 2 * PI; g[i ? 'lineTo' : 'moveTo'](...q(add(add(c, u, r * cos(z)), w, r * sin(z)))); } if (f) { g.fillStyle = f; g.fill(); } if (l) { g.strokeStyle = l; g.lineWidth = wd; g.stroke(); } };
      ring([0, 0, 0], [1, 0, 0], [0, 1, 0], 3.6, '#ffffff14'); g.save(); g.setLineDash([6, 6]); ring([0, 0, 5.4 * cos(th)], [1, 0, 0], [0, 1, 0], 5.4 * sin(th), null, '#ffb27a', 2.4); g.restore(); let u = X(e, [0, 1, 0]); u = mul(u, 1 / TB.v3.len(u)); const w = X(e, u), s = t * 9, u1 = add(mul(u, cos(s)), w, sin(s)), w1 = X(e, u1), c = mul(e, 2.7);
      p.seg(...q([0, 0, 0]), ...q(c), '#ffffff', 6); for (let j = -7; j <= 5; j++) ring(add(c, e, j * .05), u, w, 2.2, '#8fa3d8'); ring(add(c, e, .3), u, w, 2.2, '#ffffff'); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(...q(add(c, e, .3))); for (let j = 0; j <= 8; j++) { const z = i * 2 * PI / 3 + j / 8 * 1.05; g.lineTo(...q(add(add(add(c, e, .3), u1, 2.2 * cos(z)), w1, 2.2 * sin(z)))); } g.closePath(); g.fillStyle = '#e8502f'; g.fill(); } p.seg(...q(add(c, e, .3)), ...q(mul(e, 5.4)), '#ffffff', 6); p.dot(...q(mul(e, 5.4)), 6, '#ffb27a', '#ffffff');
    }).draw();
  };

  /* ===== 力学 第11章「剛体のつり合いと振り子」 ===== */
  /* やじろべえ：体20 gの粒（指先の3 cm上）と、15 cmの腕の先のおもり30 gが二つ。長さはcm。l は重心が指先の下にある距離 */
  TB.yaji = (al) => { const M = 80, l = (60 * 15 * sin(al) - 60) / M, I = 60 * 225 + 20 * 9; return { l, I, w2: M * 980 * l / I }; };
  const drawYaji = (p, cx, cy, k, th, al, c) => {          // 指先 (cx,cy)、1 cm = k px、傾き th（反時計回りが正）
    const g = p.g, q = (x, y) => [cx + (x * cos(th) - y * sin(th)) * k, cy - (x * sin(th) + y * cos(th)) * k], h = [0, 5.2]; g.lineCap = 'round';
    for (const s of [-1, 1]) { const w = [s * 15 * cos(al), -15 * sin(al)]; g.strokeStyle = c.line; g.lineWidth = max(2, k * .3); g.beginPath(); g.moveTo(...q(0, 0)); g.lineTo(...q(...w)); g.stroke(); p.dot(...q(...w), 1.5 * k, c.w, c.ring); }
    p.seg(...q(0, 0), ...q(0, 3), c.line, k * .9); g.lineCap = 'butt'; p.dot(...q(0, 3), 1.15 * k, c.body, c.ring); p.dot(...q(...h), 1.25 * k, c.body, c.ring); return q;
  };
  S.yajirobe = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), cv = cvs[0], RAD = PI / 180, TM = 6; let th = 12 * RAD, w = 0, t = 0, run = false, hist = [], down = false, held = false, tried = false;
    const al = slider(ctls, '腕の垂れ', -10, 70, 1, 30, (q) => q + '°', () => put(12)); buttons(ctls, [['傾けて放す', () => { tried = true; put(12); go(); }, 'main'], ['止める・続ける', () => { if (!down && t < TM && hist.length) { run = !run; L.set(run); } }]]);
    const info = () => { const { l } = TB.yaji(al.v * RAD); read.innerHTML = `傾き <b>${fx(th / RAD, 0)}°</b>　時刻 <b>${fx(t, 1)} 秒</b>　${down ? '<b>落ちた</b>' : run || t > 0 ? '指先の上にある' : '人形をつまんで傾けられる'}`; };
    const put = (d) => { th = d * RAD; w = 0; t = 0; hist = [[0, d]]; down = false; run = false; info(); L?.set(false); }, go = () => { run = true; L.set(true); };
    const frame = (dt) => {
      if (dt && run && !held) { const { w2 } = TB.yaji(al.v * RAD), n = 10, h = dt / n; for (let i = 0; i < n && !down; i++) { w -= w2 * sin(th) * h / 2; th += w * h; w -= w2 * sin(th) * h / 2; t += h; if (abs(th) > 80 * RAD) down = true; } hist.push([t, th / RAD]); info(); if (down || t >= TM) { run = false; L.set(false); } }
      const a = P[0].begin(); if (!a.w) return; const g = a.g, k = max(1, min(a.w / 37, a.h / 37)), cx = a.w / 2, cy = a.h * .46; g.fillStyle = C.soft; g.strokeStyle = C.ink2; g.lineWidth = 1.6; const f = k * 1.1; g.beginPath(); g.moveTo(cx - f, a.h + 4); g.lineTo(cx - f, cy + f); g.arc(cx, cy + f, f, PI, 0); g.lineTo(cx + f, a.h + 4); g.closePath(); g.fill(); g.stroke();
      drawYaji(a, cx, cy, k, th, al.v * RAD, { line: C.ink, w: C.shu, body: C.x, ring: C.raise }); if (!tried && !run) a.text('つまんで傾ける', cx, 6, C.ink, 'center', 'top', '700');
      const b = P[1].begin(); b.view(44, 28, b.w - 58, b.h - 76, [0, TM], [-80, 80]); b.axes({ xt: [0, 2, 4, 6], yt: [-80, -40, 0, 40, 80], yf: (q) => fx(q, 0) + '°', xl: '時刻（秒）' }); b.text('傾き', b.vx - 34, 4, C.x, 'left', 'top', '700'); b.path([[0, 0], [TM, 0]], C.ink2, 1.2); b.path(hist, C.x, 2.6); const z = hist.at(-1); b.dot(b.X(z[0]), b.Y(max(-80, min(80, z[1]))), 6, C.x);
    };
    let from = 0; drag(cv, (px, py, ty) => { const p = P[0], q = atan2(p.h * .46 - py, px - p.w / 2); if (ty === 'pointerdown') { put(th / RAD); held = tried = true; from = q - th; } let d = q - from; d = atan2(sin(d), cos(d)); put(max(-60, min(60, d / RAD))); }, () => { held = false; go(); });
    let L; put(12); L = loop(cv, frame, false);
  };
  S.heroYajirobe = (cv) => { const p = new Plot(cv); let t = 0; loop(cv, (dt) => { t += dt; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const k = min(W / 38, H / 26), cx = W / 2, cy = H * .5, f = k; g.fillStyle = '#ffffff22'; g.beginPath(); g.moveTo(cx - f, H); g.lineTo(cx - f, cy + f); g.arc(cx, cy + f, f, PI, 0); g.lineTo(cx + f, H); g.closePath(); g.fill(); drawYaji(p, cx, cy, k, .3 * cos(sqrt(TB.yaji(PI / 6).w2) * t), PI / 6, { line: '#ffffff', w: '#e8502f', body: '#ffb27a', ring: '#ffffff' }); }).draw(); };

  /* はしご：人60 kg、はしご15 kg、壁はなめらか */
  TB.ladder = (th, s) => (7.5 + 60 * s) / 75 / Math.tan(th);
  S.ladder = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), RAD = PI / 180;
    const s = slider(ctls, '人の位置（下の端が0、上の端が100）', 0, 100, 1, 20, (q) => q + '%', () => up()), th = slider(ctls, 'はしごと床の角度', 50, 80, 1, 65, (q) => q + '°', () => up()), mu = slider(ctls, '床との静止摩擦係数', .1, .8, .05, .35, (q) => fx(q), () => up());
    const up = () => { const r = TB.ladder(th.v * RAD, s.v / 100), N = 75 * 9.8; read.innerHTML = `床が押し上げる力 <b>${fx(N, 0)} N</b>　壁の力と摩擦力 <b>${fx(r * N, 0)} N</b>　必要な摩擦力は、垂直抗力の <b>${fx(r)}</b> 倍　${r > mu.v ? '<b>滑る</b>' : '滑らない'}`; L?.draw(); };
    const frame = () => {
      const a = P[0].begin(); if (!a.w) return; const g = a.g, q = th.v * RAD, r = TB.ladder(q, s.v / 100), bad = r > mu.v, F = a.h * .26, len = min(a.h * .66, a.w * .62), y0 = a.h - F * .62 - 26, wx = a.w * .62 + len * .1, x0 = wx - len * cos(q), at = (u) => [x0 + len * u * cos(q), y0 - len * u * sin(q)];
      a.seg(8, y0, a.w - 8, y0, C.ink2, 2); a.seg(wx, y0, wx, 10, C.ink2, 2); g.fillStyle = C.soft; g.fillRect(wx, 10, a.w - 8 - wx, y0 - 10);
      const ux = sin(q) * 5, uy = cos(q) * 5; for (const z of [-1, 1]) a.seg(x0 + ux * z, y0 + uy * z, at(1)[0] + ux * z, at(1)[1] + uy * z, C.ink, 2); for (let i = 1; i < 12; i++) { const c = at(i / 12); a.seg(c[0] - ux, c[1] - uy, c[0] + ux, c[1] + uy, C.ink, 1.6); }
      const m = at(s.v / 100), c = at(.5), K = F / 735; a.dot(...m, 9, C.x); a.arrow(...m, m[0], m[1] + 588 * K, C.a, 3); a.arrow(...c, c[0], c[1] + 147 * K, C.a, 3); a.text('人の重さ', m[0] + 13, m[1] + 12, C.a, 'left', 'middle', '700');
      a.arrow(x0, y0 + F * .62, x0, y0 + 2, C.a, 3); a.text('床が押し上げる力', x0 + 9, y0 + F * .62, C.a, 'left', 'middle', '700'); const h = max(3, r * 735 * K); a.arrow(x0, y0, x0 + h, y0, C.a, 3); a.text('摩擦力', x0 - 9, y0 + 14, C.a, 'right', 'middle', '700'); const t = at(1); a.arrow(t[0], t[1], t[0] - h, t[1], C.a, 3); a.text('壁の力', t[0] - h - 5, t[1] - 4, C.a, 'right', 'middle', '700'); if (bad) a.text('足もとが滑る', 12, 8, C.ng, 'left', 'top', '700');
      const b = P[1].begin(); b.view(40, 30, b.w - 54, b.h - 78, [0, 100], [0, .8]); b.axes({ xt: [0, 25, 50, 75, 100], yt: [0, .2, .4, .6, .8], yf: (v) => fx(v, 1), xl: '人の位置（%）' }); b.text('必要な摩擦力 ÷ 垂直抗力', b.vx - 30, 4, C.a, 'left', 'top', '700'); b.path([[0, mu.v], [100, mu.v]], C.ink2, 1.6, [6, 5]); b.text('出せる限界', b.vx + 5, b.Y(mu.v) - 4, C.ink2, 'left', 'bottom'); b.fn((v) => TB.ladder(q, v / 100), 0, 100, C.a, 2.6); b.dot(b.X(s.v), b.Y(r), 6.5, bad ? C.ng : C.a);
    };
    let L; up(); L = loop(cvs[0], frame, false);
  };

  /* 1 mの一様な棒の支点を動かす。h は支点から重心までの距離（m） */
  TB.rodT = (h) => 2 * PI * sqrt((1 / 12 + h * h) / (9.8 * h));
  S.pivotrod = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), cv = cvs[0]; let th = .2, w = 0, t = 0, tried = false, seen = new Map(), last = 0, T = null;
    const h = slider(ctls, '支点から重心までの距離', 5, 50, 1, 50, (q) => q + ' cm', () => { tried = true; reset(); }), [pb] = buttons(ctls, [['', (b) => L.toggle(b)], ['記録を消す', () => { seen.clear(); L.draw(); }]]);
    const info = () => { read.innerHTML = `支点から重心まで <b>${h.v} cm</b>　測った周期 <b>${T ? fx(T) + ' 秒' : '測っている（1往復待つ）'}</b>`; };
    const reset = () => { th = .2; w = 0; t = 0; last = 0; T = null; info(); L?.draw(); };
    const step = (dt) => { const H = h.v / 100, W2 = 9.8 * H / (1 / 12 + H * H), n = 16, e = dt / n; for (let i = 0; i < n; i++) { const o = th; w -= W2 * sin(th) * e / 2; th += w * e; w -= W2 * sin(th) * e / 2; t += e; if (o < 0 && th >= 0) { const z = t - e * th / (th - o); if (last && !T) { T = z - last; seen.set(h.v, T); info(); } last = z; } } };
    const geo = (a) => ({ k: max(1, (a.h - 40) / 1.55), cx: a.w * .5, cy: a.h * .4 });
    const frame = (dt) => {
      if (dt) step(dt); const a = P[0].begin(); if (!a.w) return; const g = a.g, { k, cx, cy } = geo(a), H = h.v / 100, q = (d) => [cx + d * k * sin(th), cy + d * k * cos(th)]; g.lineCap = 'round'; a.seg(...q(H - .5), ...q(H + .5), C.ink, 13); a.seg(...q(H - .5), ...q(H + .5), C.soft, 9); g.lineCap = 'butt'; a.dot(...q(H), 7, C.shu); a.text('重心', q(H)[0] + 14, q(H)[1], C.shu, 'left', 'middle', '700'); a.dot(cx, cy, 7, C.x); a.text('支点', cx - 14, cy, C.x, 'right', 'middle', '700'); if (!tried) a.text('棒をつまんで上下に', 8, 6, C.ink, 'left', 'top', '700');
      const b = P[1].begin(); b.view(40, 30, b.w - 54, b.h - 78, [0, 50], [1.2, 3]); b.axes({ xt: [0, 10, 20, 30, 40, 50], yt: [1.5, 2, 2.5, 3], yf: (v) => fx(v, 1), xl: '支点から重心まで（cm）' }); b.text('周期（秒）', b.vx - 30, 4, C.x, 'left', 'top', '700'); if (seen.size > 3) b.fn((v) => TB.rodT(v / 100), 5, 50, C.rule, 2); for (const [x, y] of seen) b.dot(b.X(x), b.Y(y), x === h.v ? 6.5 : 4.5, C.x); if (T) { b.path([[0, T], [50, T]], C.ink2, 1.2, [6, 5]); }
    };
    let y0 = 0, h0 = 0; drag(cv, (px, py, ty) => { if (ty === 'pointerdown') { y0 = py; h0 = h.v; } tried = true; const n = max(5, min(50, Math.round(h0 + (py - y0) / geo(P[0]).k * 100))); if (n !== h.v || ty === 'pointerdown') { h.v = n; reset(); } });
    let L; reset(); L = loop(cv, frame); if (calm) { while (!T) step(.02); info(); } pb.textContent = L.label();
  };

  /* ===== 力学 補章1「次元解析とスケーリング」 ===== */
  /* 火の玉の半径（ミリ秒, m）。公開された連続写真から、テイラーが読みとった値 */
  TB.trinity = [[.1, 11.1], [.24, 19.9], [.38, 25.4], [.52, 28.8], [.66, 31.9], [.8, 34.2], [.94, 36.3], [1.08, 38.9], [1.22, 41], [1.36, 42.8], [1.5, 44.4], [1.65, 46], [1.79, 46.9], [1.93, 48.7], [3.26, 59], [3.53, 61.1], [3.8, 62.9], [4.07, 64.3], [4.34, 65.6], [4.61, 67.3], [15, 106.5], [25, 130], [34, 145], [53, 175], [62, 185]];
  S.blast = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), KT = 4.184e12, lg = Math.log10; for (const q of cvs) q.style.height = '350px'; let t = 0, log = false;
    const E = slider(ctls, 'エネルギー（火薬に換算）', 1, 60, 1, 5, (q) => q + ' 千トン', () => { info(); L.draw(); }), R = (ms) => (E.v * KT * (ms / 1e3) ** 2 / 1.25) ** .2;
    const bs = buttons(ctls, [['ふつうの目盛り', () => { log = false; mark(); }], ['対数の目盛り', () => { log = true; mark(); }]]), mark = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', !!i === log)); L?.draw(); }; buttons(ctls, [['もう一度', () => { t = 0; L.set(true); }, 'main']]);
    const now = () => 62 * Math.pow(t, 2.2), info = () => { const e = sqrt(TB.trinity.reduce((s, [q, r]) => s + (R(q) / r - 1) ** 2, 0) / TB.trinity.length); read.innerHTML = `時刻 <b>${fx(now(), 1)} ミリ秒</b>　予想の半径 <b>${fx(R(max(.001, now())), 0)} m</b>　点とのずれ（平均） <b>${fx(e * 100, 0)}%</b>`; };
    const frame = (dt) => {
      if (dt) { t = min(1, t + dt / 5); info(); if (t >= 1) { L.set(false); return; } } const T = max(.05, now()), a = P[0].begin(), g = a.g, k = max(1, min(a.w / 2 - 14, a.h - 74)) / 200, cx = a.w / 2, cy = a.h - 40, r = R(T) * k;
      g.fillStyle = C.soft; g.fillRect(0, cy, a.w, a.h - cy); const gr = g.createRadialGradient(cx, cy, 0, cx, cy, max(1, r)); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(.6, '#ffb45c'); gr.addColorStop(1, '#e8502f'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, PI, 0); g.fill();
      g.save(); g.setLineDash([4, 4]); g.strokeStyle = C.ink2; g.lineWidth = 1.4; for (const [q, w] of TB.trinity.filter((_, i) => [0, 6, 14, 20, 24].includes(i))) { if (q > T) continue; g.beginPath(); g.arc(cx, cy, w * k, PI, 0); g.stroke(); } g.restore(); a.seg(0, cy, a.w, cy, C.ink2, 1.6); a.seg(cx, cy + 14, cx + 100 * k, cy + 14, C.ink, 2.5); a.text('100 m', cx + 50 * k, cy + 18, C.ink, 'center', 'top'); a.text('点線は、写真で測った大きさ', 6, 5, C.ink2, 'left', 'top');
      const b = P[1].begin(); b.view(42, 28, b.w - 56, b.h - 76, log ? [-1.2, 2] : [0, 66], log ? [.9, 2.5] : [0, 220]); const X = (q) => b.X(log ? lg(q) : q), Y = (q) => b.Y(log ? lg(q) : q); b.axes(log ? { xt: [-1, 0, 1, 2], yt: [1, 1.477, 2, 2.477], xf: (q) => String(+(10 ** q).toFixed(2)), yf: (q) => String(Math.round(10 ** q)), xl: '時間（ミリ秒）' } : { xt: [0, 20, 40, 60], yt: [0, 50, 100, 150, 200], xl: '時間（ミリ秒）' }); b.text('半径（m）', b.vx - 34, 4, C.x, 'left', 'top', '700');
      const c = []; for (let i = 0; i <= 160; i++) { const q = log ? 10 ** (-1.2 + 3.2 * i / 160) : 66 * (i / 160) ** 2.5 + .0001; c.push(log ? [lg(q), lg(R(q))] : [q, R(q)]); } b.path(c, C.shu, 2.2); for (const [q, w] of TB.trinity) b.dot(X(q), Y(w), 4, C.x); if (T > .07) b.ringdot(X(T), Y(R(T)), 6, C.shu);
    };
    let L; mark(); t = calm ? 1 : 0; L = loop(cvs[0], frame); info();
  };

  /* 球の抵抗。C(Re) は多くの実験をまとめた近似式（ホワイトの式）、点には数%のばらつきを加える */
  TB.cd = (re) => 24 / re + 6 / (1 + sqrt(re)) + .4;
  TB.dragSets = [['蜂蜜の中の鉄球', .01, 1400, 10, .01, 1, 0], ['油の中のビー玉', .015, 900, .1, .01, 1, 1], ['水の中の砂粒', 3e-4, 1000, 1e-3, .001, .3, 2], ['水の中のゴルフ玉ほどの球', .04, 1000, 1e-3, .02, 2, 3], ['空気の中の気球', .3, 1.2, 1.8e-5, .05, 5, 4]].map(([n, d, rho, eta, v0, v1, k]) => ({ n, d, rho, eta, pts: Array.from({ length: 8 }, (_, i) => { const v = v0 * (v1 / v0) ** (i / 7), re = rho * v * d / eta, w = 1 + .1 * sin(k * 7.3 + i * 4.1); return { v, re, D: TB.cd(re) * w * PI / 8 * rho * v * v * d * d, f: TB.cd(re) * w * PI / 8 }; }) }));
  S.collapse = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), cv = cvs[0], lg = Math.log10; cv.style.height = '420px'; let k = 0, aim = 0;
    const bs = buttons(ctls, [['速さと抵抗力で描く', () => { aim = 0; go(); }], ['無次元量で描く', () => { aim = 1; go(); }]]), go = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', i === aim)); read.innerHTML = aim ? '横軸はレイノルズ数、縦軸は「抵抗力÷（密度×速さ²×直径²）」。五つの列が <b>一本に重なる</b>' : '横軸は速さ、縦軸は抵抗力。大きさと流体が違うと、<b>別々の列</b>になる'; if (calm) k = aim; L?.set(true); };
    const col = () => [C.v, C.shu, C.x, C.volt, C.a], frame = (dt) => {
      if (dt) { const d = aim - k; k += Math.sign(d) * min(abs(d), dt / 1.1); if (k === aim) L.set(false); } const s = k * k * (3 - 2 * k), b = P[0].begin(), nar = b.w < 560; b.view(56, nar ? 118 : 30, b.w - 74, b.h - (nar ? 170 : 82), [0, 1], [0, 1]); const A = [[-3.3, 1.1], [-9, 1.6]], B = [[-2.6, 5.2], [-1, 5]], tx = (q, [l, h]) => (q - l) / (h - l), pow = (q) => { const z = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹']; return q === 0 ? '1' : '10' + (q < 0 ? '⁻' : '') + z[abs(q)]; };
      const R = aim ? B : A, al = abs(k - .5) * 2; b.g.globalAlpha = al; const Q = k > .5 ? B : A; for (let q = Math.ceil(Q[0][0]); q <= Q[0][1]; q++) { const x = b.X(tx(q, Q[0])); b.seg(x, b.vy, x, b.vy + b.vh, C.grid); b.text(pow(q), x, b.vy + b.vh + 5, C.ink2, 'center', 'top'); } for (let q = Math.ceil(Q[1][0]); q <= Q[1][1]; q++) { const y = b.Y(tx(q, Q[1])); b.seg(b.vx, y, b.vx + b.vw, y, C.grid); b.text(pow(q), b.vx - 6, y, C.ink2, 'right', 'middle'); }
      b.text(k > .5 ? 'レイノルズ数' : '速さ（m/s）', b.vx + b.vw, b.vy + b.vh + 22, C.ink2, 'right', 'top'); b.text(k > .5 ? '抵抗力÷（密度×速さ²×直径²）' : '抵抗力（N）', 6, nar ? 98 : 6, C.ink, 'left', 'top', '700'); b.g.globalAlpha = 1; b.seg(b.vx, b.vy, b.vx, b.vy + b.vh, C.ink2); b.seg(b.vx, b.vy + b.vh, b.vx + b.vw, b.vy + b.vh, C.ink2);
      if (k > .98) { const c = []; for (let i = 0; i <= 120; i++) { const q = B[0][0] + (B[0][1] - B[0][0]) * i / 120; c.push([tx(q, B[0]), tx(lg(TB.cd(10 ** q) * PI / 8), B[1])]); } b.path(c, C.ink2, 1.5, [6, 5]); }
      TB.dragSets.forEach((z, i) => { const c = col()[i]; z.pts.forEach((p) => { const x = tx(lg(p.v), A[0]) * (1 - s) + tx(lg(p.re), B[0]) * s, y = tx(lg(p.D), A[1]) * (1 - s) + tx(lg(p.f), B[1]) * s; b.dot(b.X(x), b.Y(y), 5.5, c); }); const lx = nar ? 8 : b.vx + b.vw - 190, ly = nar ? 10 + i * 17 : k > .5 ? b.vy + 12 + i * 20 : b.vy + b.vh - 100 + i * 20; b.dot(lx + 5, ly, 5, c); b.text(z.n, lx + 16, ly, C.ink, 'left', 'middle'); });
    };
    let L; go(); L = loop(cv, frame); if (calm) L.draw();
  };

  /* 同じ形のまま、長さを k 倍にしたとき */
  S.scaling = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); for (const q of cvs) q.style.height = '330px'; const s = slider(ctls, '長さの倍率（対数）', -2, 2.5, .01, 0, (q) => { const k = 10 ** q; return (k < 1 ? fx(k, k < .1 ? 3 : 2) : k < 10 ? fx(k, 1) : String(+k.toPrecision(2))) + ' 倍'; }, () => { info(); L.draw(); }); buttons(ctls, [['1倍', () => { s.v = 0; info(); L.draw(); }], ['10倍', () => { s.v = 1; info(); L.draw(); }], ['100倍', () => { s.v = 2; info(); L.draw(); }], ['300倍', () => { s.v = Math.log10(300); info(); L.draw(); }]]);
    const sci = (e) => { const k = e < -.99 ? 1 / +(10 ** -e).toPrecision(2) : +(10 ** e).toPrecision(2);  return k >= 1e4 ? Math.round(k / 1e4).toLocaleString('ja') + '万' : k >= 10 ? Math.round(k).toLocaleString('ja') : k > .11 ? fx(k, 2) : (1 / k >= 1e4 ? Math.round(1 / k / 1e4).toLocaleString('ja') + '万' : Math.round(1 / k).toLocaleString('ja')) + '分の1'; }, IT = [['長さ', 1, 'x'], ['面積・筋肉の力', 2, 'a'], ['体積・体重', 3, 'v'], ['体重あたりの力', -1, 'a'], ['体積あたりの表面積', -1, 'volt']];
    const info = () => { const k = 5 * 10 ** s.v; read.innerHTML = `体長5 mmのアリなら <b>${k >= 1000 ? fx(k / 1000, 1) + ' m' : k >= 10 ? fx(k / 10, 0) + ' cm' : fx(k, 2) + ' mm'}</b>　体重は <b>${sci(3 * s.v)}</b>${3 * s.v < -.99 ? '' : '倍'}、体重あたりの力は <b>${sci(-s.v)}</b>${-s.v < -.99 ? '' : '倍'}`; };
    const frame = () => {
      const a = P[0].begin(), g = a.g, k = 10 ** s.v, w = a.w, h = a.h, base = h - 34, R = min(w * .4, h * .3); a.seg(0, base, w, base, C.ink2, 1.6);
      const ant = (x, z, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineWidth = max(1, z * .055); const y = base - z * .56; for (const [d, r1, r2] of [[-.62, .4, .27], [.02, .2, .17], [.42, .23, .21]]) { g.beginPath(); g.ellipse(x + d * z, y - (d > .2 ? z * .06 : 0), r1 * z, r2 * z, 0, 0, 7); g.fill(); } for (const d of [-.12, .02, .16]) { g.beginPath(); g.moveTo(x + d * z, y); g.lineTo(x + d * 3.6 * z, y - z * .12); g.lineTo(x + d * 4.6 * z, base); g.stroke(); } g.beginPath(); g.moveTo(x + .55 * z, y - z * .2); g.lineTo(x + .8 * z, y - z * .5); g.lineTo(x + 1 * z, y - z * .42); g.stroke(); };
      const z1 = k >= 1 ? R : R * k, z0 = k >= 1 ? R / k : R; g.globalAlpha = .35; if (z0 > 1.5) ant(w * .5 + (k >= 1 ? R * 1.35 : 0), z0, C.ink2); g.globalAlpha = 1; if (z1 > 1.5) ant(w * .46, z1, C.shu); else a.dot(w * .46, base - 2, 2, C.shu, C.shu); a.text('同じ形のまま、大きさだけを変えたアリ', 6, 5, C.ink, 'left', 'top', '700'); a.text(k > 1.02 ? (z0 > 1.5 ? '薄い色が、もとの大きさ' : 'もとの大きさは、小さすぎて描けない') : k < .98 ? '薄い色が、もとの大きさ' : '', 6, h - 6, C.ink2, 'left', 'bottom');
      const b = P[1].begin(), nm = 8; b.view(12, 26, b.w - 24, b.h - 58, [-5, 8], [0, 5]); for (let q = -4; q <= 8; q += 2) { b.seg(b.X(q), b.vy, b.X(q), b.vy + b.vh, q ? C.grid : C.ink2); b.text(q === 0 ? '1倍' : q === 4 ? '1万倍' : q === 8 ? '1億倍' : q === -4 ? '1万分の1' : '', b.X(q), b.vy + b.vh + 6, C.ink2, q === 8 ? 'right' : 'center', 'top'); }
      IT.forEach(([n, p, c], i) => { const y = b.Y(4.5 - i), e = p * s.v; b.g.fillStyle = C[c]; b.g.globalAlpha = .85; b.g.fillRect(min(b.X(0), b.X(e)), y - 1, max(2, abs(b.X(e) - b.X(0))), 15); b.g.globalAlpha = 1; b.text(n, b.X(0) + 5, y - 5, C.ink, 'left', 'bottom', '700'); b.text(sci(e) + (e < -.99 ? '' : '倍'), b.vx + b.vw, y - 5, C[c], 'right', 'bottom', '700'); });
    };
    const L = loop(cvs[0], frame, false); info(); L.draw();
  };
  S.heroBlast = (cv) => {
    const p = new Plot(cv); let t = 0; loop(cv, (dt) => {
      t = (t + dt / 6) % 1; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const cx = W * .5, cy = H * .9, M = H * .8, q = Math.pow(t, 2), r = max(2, M * Math.pow(q, .4)), f = min(1, (1 - t) * 5);
      g.globalAlpha = f; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(.65, '#ffb27a'); gr.addColorStop(1, '#e8502f'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, PI, 0); g.fill(); g.globalAlpha = 1;
      g.save(); g.setLineDash([6, 6]); for (let i = 1; i <= 6; i++) { const z = i / 6; g.strokeStyle = z <= q ? '#ffffffcc' : '#ffffff44'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, M * Math.pow(z, .4), PI, 0); g.stroke(); } g.restore(); p.seg(0, cy, W, cy, '#ffffffaa', 2.5);
    }).draw();
  };

  /* ########## 解析力学 第1章 ########## */
  /* ひし形のジャッキ：腕15 cm、荷物400 kg（3920 N）、ねじの1回転で左右の角が2 mm近づく */
  TB.jack = { a: 150, W: 3920, y: (x) => 2 * sqrt(150 * 150 - x * x / 4) };      // x=左右の間隔(mm) → 高さ(mm)
  function drawJack(p, cx, base, k, x, c) {
    const h = TB.jack.y(x) * k, w = x * k / 2, g = p.g, cy = base - h / 2; g.lineCap = 'round'; for (const s of [-1, 1]) { p.seg(cx, base, cx + s * w, cy, c.arm, 6); p.seg(cx + s * w, cy, cx, base - h, c.arm, 6); } g.lineCap = 'butt';
    p.seg(cx - w - 16, cy, cx + w + 6, cy, c.screw, 3); for (const q of [[cx, base], [cx - w, cy], [cx + w, cy], [cx, base - h]]) p.dot(...q, 5, c.pin, c.ring); return { h, w, cy };
  }
  S.jack = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), J = TB.jack, X0 = 90, X1 = 294; let x = 280, goal = null, rec = [], turn = 0, touched = false, last = null;
    const hs = slider(ctls, 'ジャッキの高さ', 60, 280, 1, Math.round(J.y(x)), (q) => fx(q / 10, 1) + ' cm', () => { goal = null; touched = true; x = max(X0, min(X1, 2 * sqrt(J.a ** 2 - hs.v ** 2 / 4))); last = null; info(); L.draw(); });
    const [bt] = buttons(ctls, [['1回まわす', () => { if (goal !== null || x - 2 < X0) return; const y0 = J.y(x), y1 = J.y(x - 2); last = { d: y1 - y0, F: J.W * (y1 - y0) / 2 }; rec.push(last); if (rec.length > 40) rec.shift(); goal = x - 2; L.set(true); }, 'main'], ['記録を消す', () => { rec = []; last = null; info(); L.draw(); }]]);
    const info = () => { read.innerHTML = last ? `1回転で上がった高さ <b>${fx(last.d, 1)} mm</b>　ねじの力 <b>${fx(last.F, 0)} N</b>` : `ジャッキの高さ <b>${fx(J.y(x) / 10, 1)} cm</b>　「1回まわす」と、ねじの途中にはさんだ力の計の値を記録する`; };
    const frame = (dt) => {
      if (goal !== null && dt) { x = max(goal, x - 3 * dt); turn = (goal + 2 - x) / 2; if (x <= goal) { x = goal; goal = null; turn = 0; hs.v = J.y(x); info(); L.set(false); } }
      const a = P[0].begin(); if (!a.w) return; const g = a.g, base = a.h - 24, k = min((a.h - 96) / 285, (a.w - 90) / 310), cx = a.w / 2 - 6; a.seg(8, base + 6, a.w - 8, base + 6, C.ink2, 2);
      const q = drawJack(a, cx, base, k, x, { arm: C.ink, screw: C.a, pin: C.x, ring: C.raise }), yy = base - q.h; g.fillStyle = C.soft; g.strokeStyle = C.ink2; g.lineWidth = 1.6; g.beginPath(); g.rect(cx - 58, yy - 42, 116, 36); g.fill(); g.stroke(); a.text('400 kg', cx, yy - 24, C.ink, 'center', 'middle', '700');
      const hx = cx + q.w + 8, t = turn * 2 * PI; a.seg(hx, q.cy, hx + 12, q.cy, C.a, 3); a.seg(hx + 12, q.cy, hx + 12, q.cy + 26 * cos(t), C.a, 4); a.dot(hx + 12, q.cy + 26 * cos(t), 5, C.a); if (!touched) a.text('荷物をつまんで上下にも動かせる', a.w / 2, 4, C.ink, 'center', 'top', '700');
      const b = P[1].begin(); b.view(56, 30, b.w - 74, b.h - 80, [0, 10], [0, 20000]); b.axes({ xt: [0, 2, 4, 6, 8, 10], yt: [0, 5000, 10000, 15000, 20000], xl: '1回転で上がる高さ（mm）', yf: (v) => fx(v, 0) }); b.text('ねじの力（N）', 8, 4, C.a, 'left', 'top', '700'); for (const r of rec) b.dot(b.X(r.d), b.Y(r.F), 5.5, r === last ? C.shu : C.a);
      if (!rec.length) b.text('まわすと、ここに点がつく', b.vx + b.vw / 2, b.vy + b.vh / 2, C.ink2, 'center', 'middle');
    };
    drag(cvs[0], (px, py) => { const p = P[0], k = min((p.h - 96) / 285, (p.w - 90) / 310); goal = null; touched = true; const h = max(60, min(280, (p.h - 24 - py - 24) / k)); x = 2 * sqrt(J.a ** 2 - h * h / 4); hs.v = h; last = null; info(); L.draw(); });
    let L = loop(cvs[0], frame, false); info(); bt.style.minWidth = '7em';
  };
  /* 動滑車：m が x 下がると、M は x/2 上がる */
  TB.pulleyA = (m, M) => 9.8 * (m - M / 2) / (m + M / 4);
  S.pulleys = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), LIM = .8; let x = 0, t = 0, run = false, hist = [[0, 0]], done = false;
    const m = slider(ctls, 'おもり m', .5, 4, .25, 1, (q) => fx(q) + ' kg', () => reset()), M = slider(ctls, 'おもり M', .5, 8, .25, 1, (q) => fx(q) + ' kg', () => reset());
    buttons(ctls, [['放す', () => { reset(); run = true; if (!TB.pulleyA(m.v, M.v)) { read.innerHTML = '放しても、<b>動かない</b>。つり合っている'; run = false; return; } L.set(true); }, 'main'], ['もどす', () => reset()]]);
    const reset = () => { x = t = 0; run = done = false; hist = [[0, 0]]; read.innerHTML = 'おもりを放すと、動いた距離と時間を記録する'; L?.set(false); };
    const frame = (dt) => {
      if (run && dt) { const a = TB.pulleyA(m.v, M.v), T = sqrt(2 * LIM / abs(a)); t = min(T, t + dt * .5); x = a * t * t / 2; hist.push([t, x]); if (t >= T || t >= 2) { run = false; done = true; L.set(false); } read.innerHTML = `m が動いた距離 <b>${fx(abs(x) * 100, 0)} cm</b>（${x > 0 ? '下' : '上'}へ）　時間 <b>${fx(t)} 秒</b>${done ? `　距離＝½×加速度×時間² から、加速度 <b>${fx(2 * abs(x) / t / t, 1)} m/s²</b>` : ''}`; }
      const a = P[0].begin(); if (!a.w) return; const g = a.g, k = (a.h - 150) / 1.9, X1 = a.w * .3, R = 22, X2 = X1 + 2 * R, X3 = X2 + 2 * R + 10, top = 14, yF = top + 34, yM = yF + 26 + (.95 - x / 2) * k, ym = yF + 26 + (.95 + x) * k, col = C.ink;
      a.seg(16, top, a.w - 16, top, C.ink2, 3); const Rf = (X3 - X2) / 2, cxf = (X2 + X3) / 2; a.seg(cxf, top, cxf, yF, C.ink2, 2); g.strokeStyle = col; g.lineWidth = 2;
      a.seg(X1, top, X1, yM, col, 1.8); a.seg(X2, yF, X2, yM, col, 1.8); a.seg(X3, yF, X3, ym, col, 1.8); g.beginPath(); g.arc(X1 + R, yM, R, 0, PI); g.stroke(); g.beginPath(); g.arc(cxf, yF, Rf, PI, 0); g.stroke();
      a.ringdot(X1 + R, yM, R - 4, C.ink2); a.ringdot(cxf, yF, Rf - 4, C.ink2); const box = (cx, y, q, n) => { const s = 17 + 9 * Math.cbrt(q); a.seg(cx, y, cx, y + 12, col, 2); g.fillStyle = C.x; g.fillRect(cx - s / 2, y + 12, s, s); a.text(n, cx + s / 2 + 7, y + 12 + s / 2, C.ink, 'left', 'middle', '700'); }; box(X1 + R, yM + R, M.v, 'M'); box(X3, ym, m.v, 'm');
      const b = P[1].begin(); b.view(52, 30, b.w - 70, b.h - 78, [0, 2], [-1, 1]); b.axes({ xt: [0, .5, 1, 1.5, 2], yt: [-1, -.5, 0, .5, 1], xl: '時間（秒）', xf: (v) => fx(v, 1), yf: (v) => fx(v * 100, 0) }); b.text('m が下がった距離（cm）', 8, 4, C.x, 'left', 'top', '700'); b.path([[0, 0], [2, 0]], C.ink2, 1.2); b.path(hist, C.x, 2.6); const z = hist.at(-1); b.dot(b.X(z[0]), b.Y(z[1]), 6, C.x);
    };
    let L; reset(); L = loop(cvs[0], frame, false);
  };
  S.heroJack = (cv) => { const p = new Plot(cv); let t = 0; loop(cv, (dt) => { t += dt; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const k = min((H * .62) / 270, W / 360), base = H * .9, x = 215 + 65 * cos(.7 * t), q = drawJack(p, W / 2, base, k, x, { arm: '#ffffff', screw: '#ffb27a', pin: '#e8502f', ring: '#ffffff' }); p.seg(0, base + 7, W, base + 7, '#ffffff88', 2); g.fillStyle = '#ffffff26'; g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; g.beginPath(); g.rect(W / 2 - W * .26, base - q.h - 8 - H * .14, W * .52, H * .14); g.fill(); g.stroke(); }).draw(); };

  /* ########## 解析力学 第2章 ########## */
  /* 回る輪の玉：半径10 cm。わずかな抵抗つき */
  TB.hoop = { R: .1, eq: (O) => (O * O * .1 > 9.8 ? Math.acos(9.8 / (.1 * O * O)) : 0), f: (q, w, O) => sin(q) * (O * O * cos(q) - 98) - 2.2 * w };
  function drawHoop(p, cx, cy, R, fi, q, c) {
    const g = p.g; p.seg(cx, cy - R - 20, cx, cy + R + 20, c.axis, 2); g.strokeStyle = c.ring; g.lineWidth = 3.5; g.beginPath(); g.ellipse(cx, cy, max(.5, R * abs(cos(fi))), R, 0, 0, 7); g.stroke(); const x = cx + R * sin(q) * cos(fi), y = cy + R * cos(q); p.dot(x, y, 10, c.bead, c.edge);
  }
  S.hoop = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), RAD = PI / 180; let q = .06, w = 0, fi = 0, still = 0; const rec = new Map();
    const n = slider(ctls, '輪の回転（毎秒）', 0, 4, .1, 1, (v) => fx(v, 1) + ' 回', () => { still = 0; }); buttons(ctls, [['玉をつつく', () => { w += 5 * (q < 0 ? -1 : 1); still = 0; }, 'main'], ['角度を記録する', () => { if (still > .7) rec.set(n.v, abs(q) / RAD); else read.dataset.m = '1'; L.draw(); }], ['記録を消す', () => { rec.clear(); L.draw(); }]]); const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]);
    const frame = (dt) => {
      const O = 2 * PI * n.v; if (dt) { const k = 20, h = dt / k; for (let i = 0; i < k; i++) { w += TB.hoop.f(q, w, O) * h; q += w * h; } if (abs(q) < 1e-4 && abs(w) < 1e-3 && TB.hoop.eq(O)) q = 2e-3; fi += O * dt; still = abs(w) < .04 && abs(abs(q) - TB.hoop.eq(O)) < .02 ? still + dt : 0; if (still > .7) delete read.dataset.m; }
      read.innerHTML = `底からの角度 <b>${fx(abs(q) / RAD, 0)}°</b>　${still > .7 ? '落ち着いた。記録できる' : read.dataset.m ? '<b>まだ動いている。</b>落ち着くまで待ってから記録しよう' : '動いている'}`;
      const a = P[0].begin(); if (!a.w) return; const R = max(1, min(a.w * .36, a.h * .39)); drawHoop(a, a.w / 2, a.h / 2, R, fi, q, { axis: C.rule, ring: C.ink2, bead: C.x, edge: C.raise });
      const b = P[1].begin(); b.view(44, 30, b.w - 60, b.h - 78, [0, 4], [0, 120]); b.axes({ xt: [0, 1, 2, 3, 4], yt: [0, 30, 60, 90, 120], yf: (v) => v + '°', xl: '輪の回転（毎秒 回）' }); b.text('落ち着いた角度', 8, 4, C.x, 'left', 'top', '700'); b.path([[0, 90], [4, 90]], C.ink2, 1.3, [6, 5]); b.text('真横', b.vx + 6, b.Y(90) - 5, C.ink2, 'left', 'bottom'); for (const [x, y] of rec) b.dot(b.X(x), b.Y(y), 5.5, C.x); if (!rec.size) b.text('記録すると、点がつく', b.vx + b.vw / 2, b.Y(45), C.ink2, 'center', 'middle');
    };
    const L = loop(cvs[0], frame); pb.textContent = L.label(); pb.style.minWidth = '5.5em';
  };
  S.heroHoop = (cv) => { const p = new Plot(cv); let f = 0; loop(cv, (dt) => { f += dt * 1.7; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const R = min(W * .36, H * .37), cx = W / 2, cy = H / 2, q = .95; g.setLineDash([5, 6]); g.strokeStyle = '#ffffff66'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(cx, cy + R * cos(q), R * sin(q), R * sin(q) * .16, 0, 0, 7); g.stroke(); g.setLineDash([]); drawHoop(p, cx, cy, R, f, q, { axis: '#ffffff55', ring: '#ffffff', bead: '#e8502f', edge: '#ffffff' }); }).draw(); };

  /* こまの章動。寸法は S.top と同じ（質量1 kgあたり） */
  TB.topU = (th, pf, ps) => (pf - ps * cos(th)) ** 2 / (2 * 1.825e-3 * sin(th) ** 2) + .392 * cos(th);
  S.nutation = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), RAD = PI / 180, { pr, mul } = TB.v3, SL = 5; for (const q of cvs) q.style.height = '340px'; let s, t = 0, tr = [], lo = 0, hi = 0, pf, ps, E, run = true;
    const n = slider(ctls, '自転（毎秒）', 20, 60, 1, 25, (v) => v + ' 回', () => back()), f = slider(ctls, '最初の首振り（毎秒）', -2, 8, .05, 0, (v) => fx(v) + ' 回', () => back()), th = slider(ctls, '最初の傾き', 15, 60, 1, 30, (v) => v + '°', () => back());
    const [pb] = buttons(ctls, [['', () => { run = !run; pb.textContent = run ? '止める' : '動かす'; L.set(run); }], ['最初から', () => back()]]); pb.style.minWidth = '5.5em';
    const back = () => { const q = th.v * RAD, w = 2 * PI * n.v, F = 2 * PI * f.v; s = [[sin(q), 0, cos(q)], [0, F * sin(q), 0]]; t = 0; tr = [s[0]]; lo = hi = q; ps = 4.5e-4 * w; pf = 1.825e-3 * F * sin(q) ** 2 + ps * cos(q); E = TB.topU(q, pf, ps); info(); L?.draw(); };
    const info = () => { read.innerHTML = `時刻 <b>${fx(t)} 秒</b>（${SL}分の1の速さで表示）　傾き <b>${fx(Math.acos(s[0][2]) / RAD, 0)}°</b>　これまでの範囲 <b>${fx(lo / RAD, 1)}° 〜 ${fx(hi / RAD, 1)}°</b>`; };
    const frame = (dt) => {
      if (dt && t < 6) { const k = Math.ceil(dt / SL / .0002), h = dt / SL / k; for (let i = 0; i < k; i++) { s = TB.topStep(s, 2 * PI * n.v, h); t += h; if (i % 5 === 0) { const q = Math.acos(s[0][2]); lo = min(lo, q); hi = max(hi, q); tr.push(s[0]); } } if (tr.length > 4500) tr.splice(0, tr.length - 4500); info(); }
      const a = P[0].begin(); if (!a.w) return; const g = a.g, R = max(1, min(a.w * .46, a.h * .5)), cx = a.w / 2, cy = a.h * .63, p = (v) => { const q = pr(v, .7); return [cx + q[0] * R, cy - q[1] * R]; }, ring = (q, c, w, d = []) => { g.setLineDash(d); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 72; i++) { const z = i / 72 * 2 * PI; g[i ? 'lineTo' : 'moveTo'](...p([sin(q) * cos(z), sin(q) * sin(z), cos(q)])); } g.stroke(); g.setLineDash([]); };
      ring(PI / 2, C.rule, 1.4); for (const z of [30, 60]) ring(z * RAD, C.grid, 1.3); a.seg(...p([0, 0, 0]), ...p([0, 0, 1.05]), C.rule, 1.4); g.strokeStyle = C.shu; g.lineWidth = 2; g.beginPath(); tr.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...p(q))); g.stroke(); a.seg(...p([0, 0, 0]), ...p(s[0]), C.ink, 4); a.dot(...p(s[0]), 6, C.shu); a.text('軸の先が描く道', 8, 6, C.shu, 'left', 'top', '700');
      const b = P[1].begin(), U = (q) => TB.topU(q * RAD, pf, ps); let m = 9; for (let q = 5; q <= 85; q += .25) m = min(m, U(q)); const D = max(.02, E - m); b.view(16, 30, b.w - 32, b.h - 78, [5, 85], [m - .35 * D, m + 3 * D]); b.axes({ xt: [15, 30, 45, 60, 75], xf: (v) => v + '°', xl: '軸の傾き' }); b.text('有効ポテンシャル', b.vx, 4, C.ink, 'left', 'top', '700'); b.fn(U, 5, 85, C.ink, 2.6, [], 400); b.path([[5, E], [85, E]], C.shu, 1.8); b.text('エネルギー', b.vx + b.vw - 4, b.Y(E) - 5, C.shu, 'right', 'bottom'); const q = Math.acos(s[0][2]) / RAD; b.dot(b.X(q), b.Y(U(q)), 7, C.shu);
    };
    let L; back(); L = loop(cvs[0], frame); run = L.on; pb.textContent = run ? '止める' : '動かす';
  };

  /* ########## 解析力学 第3章 ########## */
  /* 道の作用：ボール0.10 kg、0秒と1秒で手の高さ。折れ線（点は0.1秒ごと） */
  TB.pathS = (y, m = .1, h = .1) => { let s = 0; for (let i = 1; i < y.length; i++) s += m * (y[i] - y[i - 1]) ** 2 / (2 * h) - m * 9.8 * (y[i] + y[i - 1]) / 2 * h; return s; };
  S.pathact = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), N = 10, YM = 3; let y, log, best, t = -1, moved = false, thrown = false;
    buttons(ctls, [['ボールを投げる', () => { thrown = true; t = 0; L.set(true); info(); }, 'main'], ['点を平らにもどす', () => { reset(); }], ['まん中を高く', () => { y = y.map((_, i) => 9.6 * (i / N) * (1 - i / N)); put(); L.draw(); }]]);
    const reset = () => { y = Array(N + 1).fill(0); log = []; t = -1; thrown = moved = false; put(); L?.set(false); }, put = () => { const s = TB.pathS(y); log.push(s); if (log.length > 400) log.shift(); best = min(...log); info(); };
    const info = () => { const s = TB.pathS(y); read.innerHTML = `いまの道の「差の合計」 <b>${fx(s, 3)} J·s</b>　これまでの最小 <b>${fx(best, 3)} J·s</b>${thrown && t < 0 ? `　実際のボールの道 <b>${fx(-.1 * 96.04 / 24 * .99, 3)} J·s</b>（折れ線で計算）` : ''}`; };
    const V = (p) => p.view(40, 30, p.w - 56, p.h - 78, [0, 1], [-.4, YM]);
    const frame = (dt) => {
      if (dt && t >= 0) { t += dt; if (t >= 1) { t = -1; L.set(false); info(); } }
      const a = P[0].begin(); if (!a.w) return; V(a); a.axes({ xt: [0, .25, .5, .75, 1], yt: [0, 1, 2, 3], xf: (v) => fx(v), xl: '時刻（秒）' }); a.text('高さ（m）', 8, 4, C.x, 'left', 'top', '700'); a.path([[0, 0], [1, 0]], C.ink2, 1.2);
      const B = (s) => 4.9 * s * (1 - s); if (thrown) a.fn(B, 0, t < 0 ? 1 : t, C.shu, 3); a.path(y.map((v, i) => [i / N, v]), C.x, 2.6); y.forEach((v, i) => (i && i < N ? a.dot(a.X(i / N), a.Y(v), 7, C.x) : a.dot(a.X(i / N), a.Y(v), 6, C.ink))); if (t >= 0) a.dot(a.X(t), a.Y(B(t)), 9, C.shu); if (thrown) a.text('実際のボール', a.vx + a.vw, 4, C.shu, 'right', 'top', '700'); else if (!moved) a.text('点をつまんで上下に動かす', a.vx + a.vw / 2, a.Y(1.6), C.ink, 'center', 'middle', '700');
      const b = P[1].begin(); b.view(48, 30, b.w - 62, b.h - 66, [0, max(60, log.length)], [-.5, .5]); b.axes({ yt: [-.4, -.2, 0, .2, .4], yf: (v) => fx(v, 1) }); b.text('「差の合計」の移り変わり（J·s）', 8, 4, C.ink, 'left', 'top', '700'); b.path(log.map((v, i) => [i, v]), C.ink, 2.2); b.path([[0, best], [max(60, log.length), best]], C.x, 1.4, [5, 5]); b.dot(b.X(log.length - 1), b.Y(max(-.5, min(.5, log.at(-1)))), 6, C.ink); b.text('これまでの最小', b.vx + b.vw - 4, b.Y(best) - 5, C.x, 'right', 'bottom');
    };
    let k = 0; drag(cvs[0], (px, py, ty) => { const p = P[0]; V(p); if (ty === 'pointerdown') k = max(1, min(N - 1, Math.round((px - p.vx) / p.vw * N))); moved = true; if (t >= 0) { t = -1; L.set(false); } y[k] = max(-.4, min(YM, -.4 + (p.vy + p.vh - py) / p.vh * (YM + .4))); put(); L.draw(); });
    let L; reset(); L = loop(cvs[0], frame, false);
  };
  /* 調和振動子の、止まっている道からのずれ。m=1, ω0=π（半周期を1とする） */
  TB.oscS = (a, n, T) => a * a * T / 4 * PI * PI * (n * n / T / T - 1);
  S.actcurve = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); let n = 1; const T = slider(ctls, '時間（半周期＝1）', .4, 1.8, .05, .6, (v) => fx(v), () => up()), A = slider(ctls, 'ずらす大きさ a', -1, 1, .05, .5, (v) => fx(v), () => up());
    const bs = buttons(ctls, [['山が一つ', () => { n = 1; mk(); }], ['山と谷', () => { n = 2; mk(); }]]), mk = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === n)); up(); };
    const up = () => { const s = TB.oscS(A.v, n, T.v), q = abs(TB.oscS(1, n, T.v)) < 1e-9; read.innerHTML = `止まっている道と比べた作用の増減 <b>${q ? '0（変わらない）' : fx(s) + (s > 1e-9 ? '（増える）' : s < -1e-9 ? '（減る）' : '')}</b>`; L?.draw(); };
    const frame = () => {
      const a = P[0].begin(); if (!a.w) return; a.view(40, 30, a.w - 56, a.h - 78, [0, 1.8], [-1.2, 1.2]); a.axes({ xt: [0, .5, 1, 1.5], yt: [-1, 0, 1], xf: (v) => fx(v, 1), xl: '時刻（半周期＝1）' }); a.text('おもりの位置', 8, 4, C.x, 'left', 'top', '700'); a.path([[0, 0], [T.v, 0]], C.ink, 3); a.fn((t) => A.v * sin(n * PI * t / T.v), 0, T.v, C.shu, 2.6, [7, 4]); a.dot(a.X(0), a.Y(0), 6, C.ink); a.dot(a.X(T.v), a.Y(0), 6, C.ink); a.text('止まっている道', a.vx + 8, a.vy + a.vh - 24, C.ink, 'left', 'bottom'); a.text('ずらした道', a.vx + 8, a.vy + a.vh - 6, C.shu, 'left', 'bottom');
      const b = P[1].begin(), F = (x) => TB.oscS(x, n, T.v), R = 6; b.view(40, 30, b.w - 56, b.h - 78, [-1, 1], [-R, R]); b.axes({ xt: [-1, 0, 1], yt: [-5, 0, 5], xf: (v) => fx(v, 0), xl: 'ずらす大きさ a' }); b.text('作用の増減', 8, 4, C.ink, 'left', 'top', '700'); b.path([[-1, 0], [1, 0]], C.ink2, 1.2); b.fn(F, -1, 1, C.ink, 2.6); const y = F(A.v); if (abs(y) <= R) b.dot(b.X(A.v), b.Y(y), 7, C.shu); else b.text('枠の外', b.X(A.v), b.vy + 4, C.shu, 'center', 'top', '700'); b.dot(b.X(0), b.Y(0), 5, C.ink);
    };
    let L; mk(); L = loop(cvs[0], frame, false);
  };
  S.heroPaths = (cv) => { const p = new Plot(cv); let t = 0; loop(cv, (dt) => { t += dt; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const x0 = W * .08, x1 = W * .92, y0 = H * .84, B = (s) => H * .6 * 4 * s * (1 - s), D = [[.5, 0], [-.45, .2], [.25, -.5], [-.2, .55], [.1, .75], [-.65, -.3], [.75, .35], [-.35, -.6]], at = (s, d, k) => [x0 + (x1 - x0) * s, y0 - B(s) - k * H * .32 * (d[0] * sin(PI * s) + d[1] * sin(2 * PI * s))];
    D.forEach((d, i) => { const k = .8 + .2 * sin(.6 * t + i * 1.3); g.strokeStyle = '#ffffff50'; g.lineWidth = 1.5; g.beginPath(); for (let j = 0; j <= 60; j++) g[j ? 'lineTo' : 'moveTo'](...at(j / 60, d, k)); g.stroke(); }); g.strokeStyle = '#ffb27a'; g.lineWidth = 4; g.beginPath(); for (let j = 0; j <= 60; j++) g[j ? 'lineTo' : 'moveTo'](...at(j / 60, [0, 0], 0)); g.stroke(); const s = (t / 3) % 1; p.dot(...at(s, [0, 0], 0), 11, '#e8502f', '#fff'); p.dot(x0, y0, 7, '#fff', '#fff'); p.dot(x1, y0, 7, '#fff', '#fff'); }).draw(); };

  /* ########## 解析力学 第4章 ########## */
  /* 対称性を壊す：1 kg の球二つを、自然の長さ0のばねでつなぐ */
  TB.symW = { acc: (s, t, b) => { const k = b[2] ? 4 * (1 + .6 * sin(1.3 * t)) : 4, ky = b[1] ? 2.2 * k : k, c = b[0] ? .6 : 0, dx = s[2] - s[0], dy = s[3] - s[1]; return [k * dx - c * s[0], ky * dy - c * s[1], -k * dx - c * s[2], -ky * dy - c * s[3]]; },
    q: (s, t, b) => { const k = b[2] ? 4 * (1 + .6 * sin(1.3 * t)) : 4, ky = b[1] ? 2.2 * k : k, c = b[0] ? .6 : 0, dx = s[2] - s[0], dy = s[3] - s[1]; return [s[4] + s[6], s[0] * s[5] - s[1] * s[4] + s[2] * s[7] - s[3] * s[6], .5 * (s[4] ** 2 + s[5] ** 2 + s[6] ** 2 + s[7] ** 2 + k * dx * dx + ky * dy * dy + c * (s[0] ** 2 + s[1] ** 2 + s[2] ** 2 + s[3] ** 2))]; },
    s0: () => [-1.35, .1, -.65, -.1, .35, .95, .05, -.75], step(s, t, h, b) { const a = this.acc(s, t, b), v = s.slice(4).map((x, i) => x + a[i] * h / 2), r = s.slice(0, 4).map((x, i) => x + v[i] * h), n = [...r, ...v], a2 = this.acc(n, t + h, b); return [...r, ...v.map((x, i) => x + a2[i] * h / 2)]; } };
  S.symm = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), W = TB.symW, b = [0, 0, 0], TM = 12, nm = ['場所', '向き', '時刻'], ql = ['運動量（横向き）', '角運動量（中心まわり）', 'エネルギー'], un = ['kg·m/s', 'kg·m²/s', 'J'], rg = [[-2, 2], [-1.2, 0.8], [0, 3.6]]; for (const q of cvs) q.style.height = '340px'; let s, t, log, tr;
    const bs = buttons(ctls, nm.map((n, i) => [n + 'のむら', () => { b[i] = 1 - b[i]; bs[i].setAttribute('aria-pressed', !!b[i]); back(); }])), [pb] = buttons(ctls, [['', () => { if (t >= TM) back(); L.toggle(pb); }], ['最初から', () => back()]]); bs.forEach((q) => q.setAttribute('aria-pressed', false)); pb.style.minWidth = '5.5em';
    const back = () => { s = W.s0(); t = 0; log = [[0, W.q(s, 0, b)]]; tr = [s.slice(0, 4)]; info(); if (L) { L.set(true); pb.textContent = L.label(); L.draw(); } };
    const info = () => { const q = W.q(s, t, b); read.innerHTML = ql.map((n, i) => `${n.replace(/（.*/, '')} <b>${fx(q[i])} ${un[i]}</b>`).join('　'); };
    const frame = (dt) => {
      if (dt && t < TM) { const k = 12, h = dt / k; for (let i = 0; i < k; i++) { s = W.step(s, t, h, b); t += h; } log.push([t, W.q(s, t, b)]); tr.push(s.slice(0, 4)); if (tr.length > 90) tr.shift(); info(); if (t >= TM) { L.set(false); pb.textContent = L.label(); } }
      const a = P[0].begin(); if (!a.w) return; const u = min(a.w / 4, (a.h - 20) / 3.2), X = (x) => a.w / 2 + x * u, Y = (y) => a.h / 2 + 8 - y * u; a.seg(X(0) - 9, Y(0), X(0) + 9, Y(0), C.ink2, 1.4); a.seg(X(0), Y(0) - 9, X(0), Y(0) + 9, C.ink2, 1.4); if (b[0]) for (const r of [.5, 1, 1.5]) { const g = a.g; g.strokeStyle = C.a; g.globalAlpha = .5; g.lineWidth = 1.3; g.beginPath(); g.arc(X(0), Y(0), r * u, 0, 7); g.stroke(); g.globalAlpha = 1; }
      for (const j of [0, 2]) { const g = a.g; g.strokeStyle = j ? C.ink : C.x; g.globalAlpha = .45; g.lineWidth = 2; g.beginPath(); tr.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[j]), Y(q[j + 1]))); g.stroke(); g.globalAlpha = 1; } const d = Math.hypot(s[2] - s[0], s[3] - s[1]) * u; if (d > 26) a.spring(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), b[2] ? C.shu : C.ink2, 7, 6); a.dot(X(s[0]), Y(s[1]), 10, C.x); a.dot(X(s[2]), Y(s[3]), 10, C.ink); a.text(b.some((v) => v) ? nm.filter((_, i) => b[i]).join('と') + 'にむらがある世界' : 'むらのない世界', 8, 4, C.ink, 'left', 'top', '700');
      const p = P[1].begin(), H = (p.h - 26) / 3; ql.forEach((n, i) => { p.view(12, H * i + 24, p.w - 24, H - 32, [0, TM], rg[i]); p.axes({ xt: i === 2 ? [0, 4, 8] : [] }); const q0 = log[0][1][i], ch = log.some((q) => abs(q[1][i] - q0) > .03); p.path([[0, q0], [TM, q0]], C.ink2, 1, [5, 5]); p.path(log.map((q) => [q[0], q[1][i]]), ch ? C.shu : C.x, 2.6); p.text(n, 12, H * i + 5, C.ink, 'left', 'top', '700'); if (ch) p.text('変わる', p.w - 12, H * i + 5, C.shu, 'right', 'top', '700'); }); p.text('時刻（秒）', p.w - 12, p.h - 4, C.ink2, 'right', 'bottom');
    };
    let L; back(); L = loop(cvs[0], frame); pb.textContent = L.label();
  };
  S.heroHelix = (cv) => { const p = new Plot(cv); let f = 0; loop(cv, (dt) => { f += dt * .9; p.begin(); const { w: W, h: H, g } = p; if (!W) return; const cx = W / 2, R = min(W * .2, H * .28), n = 3, h = H / n, N = 260, at = (i) => { const y = H * 1.1 * i / N - H * .05, a = 2 * PI * y / h + f; return [cx + R * cos(a), y, sin(a)]; }; g.setLineDash([6, 7]); p.seg(cx, 10, cx, H - 10, '#ffffff66', 1.5); g.setLineDash([]); for (const fr of [0, 1]) for (let i = 0; i < N; i++) { const u = at(i), v = at(i + 1); if ((u[2] > 0) != fr) continue; p.seg(u[0], u[1], v[0], v[1], fr ? '#ffffff' : '#ffffff55', fr ? 6 : 3); } const y = ((-f / 2 / PI * h) % h + h) % h + h, a = 0; p.dot(cx + R * cos(a), y, 11, '#e8502f', '#fff'); }).draw(); };

  /* ########## 解析力学 第5章 ########## */
  /* ばねでつないだ二つの振り子（l=25 cm）。基準振動の和で、そのまま計算する */
  TB.coup = { w: (K) => [sqrt(9.8 / .25), sqrt(9.8 / .25 + 2 * K)], x(t, K, a, b) { const [u, v] = this.w(K), p = (a + b) / 2 * cos(u * t), q = (a - b) / 2 * cos(v * t); return [p + q, p - q]; } };
  S.coupled = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), A = 3.5, TM = 20; for (const q of cvs) q.style.height = '320px'; let t = 0, m = 0, sd = false; const ini = [[A, 0], [A, A], [A, -A]];
    const k = slider(ctls, 'ばねの強さ k/m', .5, 10, .5, 3, (v) => fx(v, 1) + ' /s²', () => back()), bs = buttons(ctls, ['左だけ', '同じ向き', '逆向き'].map((n, i) => [n, () => { m = i; back(); }])), [sb] = buttons(ctls, [['和と差で見る', () => { sd = !sd; sb.setAttribute('aria-pressed', sd); L.draw(); }]]), [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); sb.setAttribute('aria-pressed', false); pb.style.minWidth = '5.5em';
    const back = () => { t = 0; bs.forEach((b, i) => b.setAttribute('aria-pressed', i === m)); if (L && !L.on) L.toggle(pb); L?.draw(); };
    const frame = (dt) => {
      t += dt; const X = (s) => TB.coup.x(s, k.v, ...ini[m]), [x1, x2] = X(t), w = TB.coup.w(k.v); read.innerHTML = `時刻 <b>${fx(t, 1)} 秒</b>　角振動数 同じ向き <b>${fx(w[0])}</b>　逆向き <b>${fx(w[1])} rad/s</b>`;
      const a = P[0].begin(); if (!a.w) return; const l = min(a.h * .66, a.w * .5), u = l / 25 * 1.6, g0 = a.w * .5 - l * .32, g1 = a.w * .5 + l * .32, y0 = 34, bob = (c, x) => [c + x * u, y0 + sqrt(l * l - (x * u) ** 2)], p1 = bob(g0, x1), p2 = bob(g1, x2); a.seg(g0 - 40, y0, g1 + 40, y0, C.ink2, 4); a.seg(g0, y0, ...p1, C.ink2, 2); a.seg(g1, y0, ...p2, C.ink2, 2); a.spring(...p1, ...p2, C.ink2, 7, 5); a.dot(...p1, 13, C.x); a.dot(...p2, 13, C.shu); a.text('左', p1[0], p1[1] + 32, C.x, 'center', 'middle', '700'); a.text('右', p2[0], p2[1] + 32, C.shu, 'center', 'middle', '700');
      const b = P[1].begin(), H = (b.h - 24) / 2, t0 = max(0, t - TM), f = sd ? [(s) => { const q = X(s); return q[0] + q[1]; }, (s) => { const q = X(s); return q[0] - q[1]; }] : [(s) => X(s)[0], (s) => X(s)[1]], R = sd ? 7.6 : 4; [0, 1].forEach((i) => { b.view(34, H * i + 26, b.w - 46, H - 34, [t0, t0 + TM], [-R, R]); const xt = []; for (let q = Math.ceil(t0 / 5) * 5; q <= t0 + TM - 1; q += 5) xt.push(q); b.axes({ xt: i ? xt : [], yt: sd ? [-6, 0, 6] : [-3, 0, 3], yf: (v) => fx(v, 0) }); b.fn(f[i], t0, max(t0 + .01, t), i ? C.shu : C.x, 2, [], 700); b.text((sd ? ['和（左＋右）', '差（左−右）'] : ['左のずれ', '右のずれ'])[i] + '（cm）', 34, H * i + 6, i ? C.shu : C.x, 'left', 'top', '700'); }); b.text('時刻（秒）', b.w - 12, b.h - 3, C.ink2, 'right', 'bottom');
    };
    let L; back(); L = loop(cvs[0], frame); pb.textContent = L.label();
  };
  /* 両端を留めたN個のおもり。振動数は √(k/m) を1とする */
  TB.chainW = (n, N) => 2 * sin(n * PI / (2 * (N + 1)));
  S.chain = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); let t = 0; const N = slider(ctls, 'おもりの数 N', 1, 30, 1, 3, (v) => v + ' 個', () => { n.v = min(n.v, N.v); $('input', n.el).max = N.v; n.v = n.v; L?.draw(); }), n = slider(ctls, '基準振動の番号 n', 1, 3, 1, 1, (v) => v + ' 番', () => L?.draw()), [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const frame = (dt) => {
      const M = N.v, k = n.v, w = TB.chainW(k, M); t += dt * w * 1.6; read.innerHTML = `${M} 個のうち <b>${k} 番</b>の基準振動　振動数 <b>${fx(w)}</b>（√(k/m) を1とする）`;
      const a = P[0].begin(); if (!a.w) return; a.view(18, 34, a.w - 36, a.h - 60, [0, M + 1], [-1.25, 1.25]); const c = cos(t), y = (j) => sin(j * k * PI / (M + 1)) * c; a.path([[0, 0], [M + 1, 0]], C.rule, 1.3); a.fn(y, 0, M + 1, C.ink2, 1.2, [4, 4], 300); a.path(Array.from({ length: M + 2 }, (_, j) => [j, y(j)]), C.ink2, 1.8); for (let j = 1; j <= M; j++) a.dot(a.X(j), a.Y(y(j)), M > 16 ? 5 : 8, C.x); for (const j of [0, M + 1]) a.seg(a.X(j), a.Y(-.5), a.X(j), a.Y(.5), C.ink, 5); a.text('揺れの形', 8, 6, C.x, 'left', 'top', '700');
      const b = P[1].begin(); b.view(36, 30, b.w - 50, b.h - 78, [0, M + 1], [0, 2.2]); const st = M > 20 ? 10 : M > 8 ? 5 : 1, xt = []; for (let q = 0; q <= M; q += st) xt.push(q); b.axes({ xt, yt: [0, 1, 2], xl: '基準振動の番号 n' }); b.text('振動数', 8, 4, C.ink, 'left', 'top', '700'); for (let j = 1; j <= M; j++) b.dot(b.X(j), b.Y(TB.chainW(j, M)), j === k ? 8 : 4.5, j === k ? C.shu : C.ink);
    };
    let L = loop(cvs[0], frame); pb.textContent = L.label();
  };
  S.heroBeads = (cv) => { const p = new Plot(cv); let t = 0; loop(cv, (dt) => { t += dt; p.begin(); const { w: W, h: H } = p; if (!W) return; const N = 13, x = (j) => W * (.06 + .88 * j / (N + 1)), y = (j) => H / 2 - H * .24 * (sin(j * PI / (N + 1)) * cos(1.1 * t) + .55 * sin(3 * j * PI / (N + 1)) * cos(3.25 * t)); for (let j = 0; j <= N; j++) p.spring(x(j), y(j), x(j + 1), y(j + 1), '#ffffff88', 5, 5); for (let j = 1; j <= N; j++) p.dot(x(j), y(j), 11, j === 7 ? '#e8502f' : '#ffffff', '#fff'); for (const j of [0, N + 1]) p.seg(x(j), H / 2 - 30, x(j), H / 2 + 30, '#ffffff', 5); }).draw(); };

  /* ########## 解析力学 第6章 ########## */
  /* 振り子の地図：長さ1 m、質量1 kg。角度は −π〜π、運動量は θ' に等しい（ml²=1） */
  TB.pend = (s, h) => { const f = ([q, p]) => [p, -9.8 * sin(q)], A = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k], a = f(s), b = f(A(s, a, h / 2)), c = f(A(s, b, h / 2)), d = f(A(s, c, h)); return [0, 1].map((i) => s[i] + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); };
  S.pendmap = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), PM = 9.5, E = ([q, p]) => p * p / 2 - 9.8 * cos(q); for (const q of cvs) q.style.height = '340px'; let s, tr, t, held = false;
    buttons(ctls, [['小さく揺らす', () => go(.5, 0)], ['大きく揺らす', () => go(2.6, 0)], ['真上から少しずらす', () => go(PI - .003, 0)], ['回す', () => go(0, 7.2)]]); const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const set = (q, p) => { s = [q, p]; tr = [[q, p]]; t = 0; info(); }, go = (q, p) => { held = false; set(q, p); if (L && !L.on) L.toggle(pb); L?.draw(); };
    const info = () => { read.innerHTML = `角度 <b>${fx(s[0] * 180 / PI, 0)}°</b>　エネルギー <b>${fx(E(s), 1)} J</b>`; };
    const frame = (dt) => {
      if (dt && !held) { const n = Math.ceil(dt / .004), h = dt / n; for (let i = 0; i < n; i++) { s = TB.pend(s, h); t += h; if (abs(s[0]) > PI) { s[0] -= Math.sign(s[0]) * 2 * PI; tr.push(null); } tr.push([...s]); } if (tr.length > 4200) tr.splice(0, tr.length - 4200); info(); }
      const a = P[0].begin(); if (!a.w) return; const l = min(a.w * .4, a.h * .4), cx = a.w / 2, cy = a.h / 2, bx = cx + l * sin(s[0]), by = cy + l * cos(s[0]), g = a.g; g.setLineDash([4, 5]); g.strokeStyle = C.rule; g.lineWidth = 1.3; g.beginPath(); g.arc(cx, cy, l, 0, 7); g.stroke(); g.setLineDash([]); a.seg(cx, cy, bx, by, C.ink2, 4); a.dot(cx, cy, 5, C.ink2); a.dot(bx, by, 14, C.x); a.text('振り子', 8, 6, C.ink, 'left', 'top', '700');
      const b = P[1].begin(); b.view(34, 28, b.w - 56, b.h - 74, [-PI, PI], [-PM, PM]); b.axes({ xt: [-PI, -PI / 2, 0, PI / 2, PI], yt: [-5, 0, 5], xf: (v) => fx(v * 180 / PI, 0) + '°', xl: '角度', yf: (v) => fx(v, 0) }); b.text('運動量（kg·m²/s）', 8, 4, C.v, 'left', 'top', '700'); b.path([[-PI, 0], [PI, 0]], C.rule, 1.2);
      for (const e of [-.85, -.45, 0, .55, 1.7, 2.7, 3.8]) for (const z of [1, -1]) { const m = e < 1 ? Math.acos(-e) : PI, pts = []; for (let i = 0; i <= 120; i++) { const q = -m * cos(PI * i / 120); pts.push([q, z * sqrt(max(0, 2 * 9.8 * (e + cos(q))))]); } b.path(pts, C.ink2, .9); } for (const z of [1, -1]) b.fn((q) => z * 2 * sqrt(9.8) * cos(q / 2), -PI, PI, C.ink2, .9);
      let seg = []; for (const q of [...tr, null]) if (q) seg.push(q); else { if (seg.length > 1) b.path(seg, C.volt, 2.6); seg = []; } b.dot(b.X(0), b.Y(0), 4, C.ink); for (const q of [-PI, PI]) b.dot(b.X(q), b.Y(0), 4, C.ink); b.dot(b.X(s[0]), b.Y(max(-PM, min(PM, s[1]))), 8, C.x);
    };
    let L; set(1, 0); L = loop(cvs[0], frame); pb.textContent = L.label();
    drag(cvs[1], (x, y) => { const b = P[1]; held = true; set(max(-PI, min(PI, -PI + (x - b.vx) / b.vw * 2 * PI)), max(-PM, min(PM, PM - (y - b.vy) / b.vh * 2 * PM))); L.draw(); }, () => { held = false; if (!L.on) L.toggle(pb); });
  };
  /* 角運動量の球面と、エネルギーの等高線。体から見た角運動量 l は l' = l×ω に従う */
  TB.polh = { f: (l) => { const I = TB.box.I; return TB.v3.X(l, l.map((q, i) => q / I[i])); }, step(l, h) { const { add } = TB.v3, a = this.f(l), b = this.f(add(l, a, h / 2)), c = this.f(add(l, b, h / 2)), d = this.f(add(l, c, h)); return l.map((q, i) => q + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); },
    lines() { const R = PI / 180, out = [], run = (l) => { const p = [l], s = l; let q = l, far = false; for (let i = 0; i < 4000; i++) { q = this.step(q, .03); if (i % 3 === 0) p.push(q); const d = Math.hypot(...q.map((v, j) => v - s[j])); if (d > .1) far = true; if (far && d < .03) break; } p.push(s); out.push(p); }; for (const z of [1, -1]) { for (const a of [14, 30, 48, 66]) run([z * cos(a * R), sin(a * R), 0]); for (const a of [16, 34, 54, 74]) run([0, sin(a * R), z * cos(a * R)]); } return out; },
    sep() { const I = TB.box.I, u = 1 / I[0] - 1 / I[1], v = 1 / I[1] - 1 / I[2], n = Math.hypot(sqrt(u), sqrt(v)); return [1, -1].map((z) => Array.from({ length: 121 }, (_, i) => { const t = i / 60 * PI; return [sin(t) * sqrt(v) / n * z, cos(t), sin(t) * sqrt(u) / n]; })); } };
  S.polhode = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), W = TB.polh, V = TB.v3, NM = ['縦長の軸', '横向きの軸', '画面に垂直な軸'], RAD = PI / 180, ls = W.lines(), sp = W.sep(); for (const q of cvs) q.style.height = '360px'; let ax = 1, s, t, tr, az = 28, el = 22;
    const e = slider(ctls, '軸からずらす角度', .1, 10, .1, 2, (v) => fx(v, 1) + '°', () => go()), bs = buttons(ctls, NM.map((n, i) => [n, () => { ax = i; go(); }])), [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const LL = () => { const l = s.w.map((q, i) => q * TB.box.I[i]), n = V.len(l); return l.map((q) => q / n); };
    const go = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', i === ax)); const k = sin(e.v * RAD) / sqrt(2), l = [k, k, k]; l[ax] = cos(e.v * RAD); const n = 5 * TB.box.I[ax]; s = { w: l.map((q, i) => q * n / TB.box.I[i]), A: [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]][ax].map((q) => [...q]) }; t = 0; tr = [LL()]; info(); if (L && !L.on) L.toggle(pb); L?.draw(); };
    const info = () => { const l = LL(); read.innerHTML = `時刻 <b>${fx(t, 1)} 秒</b>　「${NM[ax]}」と角運動量の間の角度 <b>${fx(Math.acos(max(-1, min(1, l[ax]))) / RAD, 0)}°</b>`; };
    const frame = (dt) => {
      if (dt) { const n = Math.ceil(dt / .004); for (let i = 0; i < n; i++) s = TB.spinStep(s, dt / n); t += dt; tr.push(LL()); if (tr.length > 900) tr.shift(); info(); }
      const a = P[0].begin(); if (!a.w) return; const g = a.g, R = max(1, min(a.w, a.h - 24) * .42), cx = a.w / 2, cy = a.h / 2 + 10, c = cos(az * RAD), z = sin(az * RAD), ce = cos(el * RAD), se = sin(el * RAD), M = (l) => { const x = l[1], y = -l[0], w = l[2], u = x * c + y * z, v = -x * z + y * c; return [cx + v * R, cy - (w * ce - u * se) * R, u * ce + w * se]; };   // 横向きの軸を手前に
      g.fillStyle = C.soft; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); const ln = (p, col, w, d = []) => { for (const fr of [0, 1]) { g.strokeStyle = col; g.lineWidth = fr ? w : 1; g.globalAlpha = fr ? 1 : .3; g.setLineDash(fr ? d : []); g.beginPath(); let on = 0; for (const q of p) { const m = M(q), ok = (m[2] >= 0) == fr; if (ok) g[on ? 'lineTo' : 'moveTo'](m[0], m[1]); on = ok; } g.stroke(); } g.globalAlpha = 1; g.setLineDash([]); };
      for (const p of ls) ln(p, C.ink2, 1.1); for (const p of sp) ln(p, C.shu, 1.8, [6, 4]); ln(tr, C.volt, 3); const NL = ['縦長', '横向き', '垂直']; [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((q, i) => { for (const k of [1, -1]) { const m = M(q.map((v) => v * k)); if (m[2] < -.02) continue; a.dot(m[0], m[1], 4, i === 1 ? C.shu : C.ink); a.text(NL[i], m[0] + 7, m[1] - 7, i === 1 ? C.shu : C.ink, m[0] > cx + R * .55 ? 'right' : 'left', 'bottom', '700'); } }); const m = M(LL()); g.globalAlpha = m[2] < 0 ? .45 : 1; a.dot(m[0], m[1], 8, C.x); g.globalAlpha = 1; a.text('横に引くと、球面が回る', 8, 6, C.ink2, 'left', 'top');
      const b = P[1].begin(); drawSlab(b, s.A);
    };
    let L, px = 0; go(); L = loop(cvs[0], frame); pb.textContent = L.label(); drag(cvs[0], (x, y, ty) => { if (ty !== 'pointerdown') { az += (x - px) * .5; L.draw(); } px = x; });
  };
  S.heroPhase = (cv) => { const p = new Plot(cv), N = [[.6, 0], [1.3, 0], [2, 0], [2.6, 0], [0, 7.4], [0, -7.4], [2, 6.84], [-2, -6.84]].map((q) => [...q]); let k = 0; loop(cv, (dt) => { for (const s of N) { const q = TB.pend(s, dt * .45); if (abs(q[0]) > PI) q[0] -= Math.sign(q[0]) * 2 * PI; s[0] = q[0]; s[1] = q[1]; } p.begin(); const { w: W, h: H } = p; if (!W) return; p.view(W * .04, H * .08, W * .92, H * .84, [-PI, PI], [-10, 10]); for (const e of [-.83, -.27, .42, .86, 1.8, 2.8]) for (const z of [1, -1]) { const m = e < 1 ? Math.acos(-e) : PI, a = []; for (let i = 0; i <= 100; i++) { const q = -m * cos(PI * i / 100); a.push([q, z * sqrt(max(0, 19.6 * (e + cos(q))))]); } p.path(a, '#ffffff66', 1.3); } for (const z of [1, -1]) p.fn((q) => z * 2 * sqrt(9.8) * cos(q / 2), -PI, PI, '#ffb27a', 2.4); N.forEach((s, i) => p.dot(p.X(s[0]), p.Y(s[1]), i === 2 ? 11 : 7, i === 2 ? '#e8502f' : '#ffffff', '#fff')); }).draw(); };

  /* ########## 解析力学 第7章 ########## */
  /* 状態のかたまり。質量1、振り子は g/l=1。f(q,p) は p の変化の割合 */
  TB.flow = { K: { pend: { n: '振り子', f: (q) => -sin(q), H: (q, p) => p * p / 2 - cos(q), x: [-PI, PI], y: 3, s: [1.1, 0], wrap: true, c: [-.7, -.2, .4, 1, 1.7, 2.7] }, free: { n: '自由に進む粒子', f: () => 0, x: [-3, 15], y: 2.2, s: [-1.4, .7] }, two: { n: '二つの谷', f: (q) => q - q ** 3 / 2, H: (q, p) => p * p / 2 - q * q / 2 + q ** 4 / 8, x: [-2.9, 2.9], y: 2.2, s: [.9, .5], c: [-.35, -.18, 0, .3, .8] }, damp: { n: '抵抗のある振り子', f: (q, p) => -sin(q) - .2 * p, x: [-PI, PI], y: 3, s: [1.1, 0], wrap: true } },
    step(f, P, h) { return P.map(([q, p]) => { const a = f(q, p), p1 = p + a * h / 2, b = f(q + p * h / 2, p1), p2 = p + b * h / 2, c = f(q + p1 * h / 2, p2), p3 = p + c * h, d = f(q + p2 * h, p3); return [q + h / 6 * (p + 2 * p1 + 2 * p2 + p3), p + h / 6 * (a + 2 * b + 2 * c + d)]; }); },
    /* のびて隣どうしが離れたら、最初の円の上で間の点をとり、時刻0から進めて足す（折れ線のままだと、面積がずれる） */
    refine(f, P, c, r, h, m) { const out = [], at = (a) => { let q = [[c[0] + r * cos(a), c[1] + r * sin(a)]]; for (let i = 0; i < m; i++) q = this.step(f, q, h); q[0].a = a; return q[0]; }, mid = (u, v, a, b, d) => { if (d > 40 || out.length > 6000 || Math.hypot(u[0] - v[0], u[1] - v[1]) < .12) return; const k = (a + b) / 2, w = at(k); mid(u, w, a, k, d + 1); out.push(w); mid(w, v, k, b, d + 1); }; P.forEach((u, i) => { out.push(u); const v = P[(i + 1) % P.length]; mid(u, v, u.a, i + 1 < P.length ? v.a : v.a + 2 * PI, 0); }); return out; },
    ring: (x, y, r = .45, n = 1600) => Array.from({ length: n }, (_, i) => { const a = 2 * PI * i / n; return Object.assign([x + r * cos(a), y + r * sin(a)], { a }); }), area(P) { let s = 0, a = P[P.length - 1]; for (const b of P) { s += a[0] * b[1] - b[0] * a[1]; a = b; } return abs(s) / 2; } };
  S.flow = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), F = TB.flow, TM = 12, DT = .02; for (const q of cvs) q.style.height = '340px'; let k = 'pend', c, B, t, hist, acc, held = false;
    const bs = buttons(ctls, Object.entries(F.K).map(([i, v]) => [v.n, () => { k = i; go(v.s); }])); buttons(ctls, [['もう一度流す', () => go(c), 'main']]); const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const put = (z) => { c = [...z]; B = F.ring(...c, .45, 400); t = 0; acc = 0; hist = [[0, F.area(B)]]; info(); }, go = (z) => { Object.keys(F.K).forEach((i, j) => bs[j].setAttribute('aria-pressed', i === k)); put(z); if (L && !L.on) L.toggle(pb); L?.draw(); };
    const info = () => { read.innerHTML = `時刻 <b>${fx(t, 1)}</b>　かたまりの面積 <b>${fx(hist[hist.length - 1][1], 2)}</b>（最初は ${fx(hist[0][1], 2)}）`; };
    const adv = () => { const o = B; B = F.step(F.K[k].f, B, DT); B.forEach((q, i) => { q.a = o[i].a; }); t += DT; B = F.refine(F.K[k].f, B, c, .45, DT, Math.round(t / DT)); hist.push([t, F.area(B)]); };
    const frame = (dt) => {
      const w = F.K[k]; if (dt && !held && t < TM) { acc += dt; while (acc > DT && t < TM) { adv(); acc -= DT; } info(); }
      const a = P[0].begin(); if (!a.w) return; a.view(30, 26, a.w - 46, a.h - 60, w.x, [-w.y, w.y]); a.axes({ xt: w.wrap ? [-PI, 0, PI] : k === 'free' ? [0, 5, 10] : [-2, 0, 2], yt: [-2, 0, 2], xf: (v) => w.wrap ? fx(v * 180 / PI, 0) + '°' : fx(v, 0), yf: (v) => fx(v, 0) }); a.text('運動量 p', 6, 3, C.v, 'left', 'top', '700'); a.text(w.wrap ? '角度' : '位置 q', a.w - 8, 3, C.x, 'right', 'top', '700');
      if (w.c) for (const e of w.c) for (const z of [1, -1]) { let seg = [], o = null; for (let i = 0; i <= 240; i++) { const q = w.x[0] + (w.x[1] - w.x[0]) * i / 240, u = 2 * (e - w.H(q, 0)); if (o && (o[1] < 0) !== (u < 0)) seg.push([o[0] + (q - o[0]) * o[1] / (o[1] - u), 0]); if (u >= 0) seg.push([q, z * sqrt(u)]); else { if (seg.length > 1) a.path(seg, C.rule, 1.1); seg = []; } o = [q, u]; } if (seg.length > 1) a.path(seg, C.rule, 1.1); }
      const g = a.g; g.save(); g.beginPath(); g.rect(a.vx, a.vy, a.vw, a.vh); g.clip(); let lo = 0, hi = 0; if (w.wrap) { let m = 1e9, M = -1e9; for (const [q] of B) { if (q < m) m = q; if (q > M) M = q; } lo = Math.floor((m + PI) / (2 * PI)); hi = Math.floor((M + PI) / (2 * PI)); } for (let s = lo; s <= hi; s++) { g.beginPath(); B.forEach(([q, p], i) => g[i ? 'lineTo' : 'moveTo'](a.X(q - s * 2 * PI), a.Y(p))); g.closePath(); g.fillStyle = C.x; g.globalAlpha = .45; g.fill(); g.globalAlpha = 1; g.strokeStyle = C.x; g.lineWidth = 1.6; g.stroke(); } g.restore();
      const b = P[1].begin(); b.view(40, 26, b.w - 54, b.h - 70, [0, TM], [0, 1]); b.axes({ xt: [0, 3, 6, 9, 12], yt: [0, .5, 1], xl: '時刻', yf: (v) => fx(v, 1) }); b.text('かたまりの面積', 6, 3, C.ink, 'left', 'top', '700'); b.path(hist, C.x, 2.8); b.dot(b.X(t), b.Y(hist[hist.length - 1][1]), 6, C.x);
    };
    let L; go(F.K.pend.s); if (calm) while (t < 5) adv(); L = loop(cvs[0], frame); pb.textContent = L.label(); info();
    drag(cvs[0], (x, y) => { const a = P[0]; held = true; put([a.xr[0] + (x - a.vx) / a.vw * (a.xr[1] - a.xr[0]), a.yr[1] - (y - a.vy) / a.vh * (a.yr[1] - a.yr[0])].map((v, i) => max(i ? a.yr[0] : a.xr[0], min(i ? a.yr[1] : a.xr[1], v)))); L.draw(); }, () => { held = false; if (!L.on) L.toggle(pb); });
  };
  /* 磁場の中の円運動（m=e=B=1）。同じ運動で、L の選び方によって p_y だけが変わる */
  S.maggauge = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), R = 1.2, TM = 2 * PI * 2; for (const q of cvs) q.style.height = '320px'; let t = 0, md = 0;
    const cx = slider(ctls, '円の中心の位置', -1.5, 1.5, .1, .6, (v) => fx(v, 1), () => { info(); L.draw(); }), bs = buttons(ctls, ['一つ目の選び方', '二つ目の選び方'].map((n, i) => [n, () => { md = i; info(); L?.draw(); }])), [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const at = (s) => { const x = cx.v - R * cos(s), y = R * sin(s), vx = R * sin(s), vy = R * cos(s); return { x, y, vx, vy, p: vy + (md ? x : x / 2) }; };
    const info = () => { const q = at(t); bs.forEach((b, i) => b.setAttribute('aria-pressed', i === md)); read.innerHTML = `質量×速度（y 方向） <b>${fx(q.vy, 2)}</b>　運動量 p<sub>y</sub> <b>${fx(q.p, 2)}</b>　エネルギー <b>${fx(R * R / 2, 2)}</b>`; };
    const frame = (dt) => {
      t += dt * 1.2; if (t > TM) t -= TM; info(); const q = at(t), a = P[0].begin(); if (!a.w) return; const u = min((a.w - 20) / 5.8, (a.h - 50) / 3), ox = a.w / 2, oy = a.h / 2 + 12, X = (x) => ox + x * u, Y = (y) => oy - y * u, g = a.g; g.fillStyle = C.rule; for (let i = -2; i <= 2; i++) for (const j of [-1.2, 0, 1.2]) { g.beginPath(); g.arc(X(i * 1.25), Y(j), 2.4, 0, 7); g.fill(); }
      a.seg(X(-2.8), Y(0), X(2.8), Y(0), C.rule, 1.2); a.seg(X(0), Y(1.5), X(0), Y(-1.5), C.rule, 1.2); a.text('x', X(2.8), Y(0) + 4, C.x, 'right', 'top', '700'); a.text('y', X(0) + 6, Y(1.5), C.x, 'left', 'top', '700'); g.strokeStyle = C.x; g.lineWidth = 2; g.beginPath(); g.arc(X(cx.v), Y(0), R * u, 0, 7); g.stroke(); a.dot(X(cx.v), Y(0), 4, C.ink); a.arrow(X(q.x), Y(q.y), X(q.x + q.vx * .6), Y(q.y + q.vy * .6), C.v, 3); a.dot(X(q.x), Y(q.y), 9, C.x); a.text('点は、手前を向く磁場', 6, 4, C.ink2, 'left', 'top');
      const b = P[1].begin(); b.view(34, 46, b.w - 46, b.h - 80, [0, TM], [-3, 3]); b.axes({ xt: [], yt: [-2, 0, 2], xl: '時刻', yf: (v) => fx(v, 0) }); b.seg(b.vx, b.Y(0), b.vx + b.vw, b.Y(0), C.rule); b.text('y 方向の質量×速度（破線）', 6, 4, C.ink, 'left', 'top', '700'); b.text('y 方向の運動量（実線）', 6, 24, C.v, 'left', 'top', '700'); b.fn((s) => at(s).vy, 0, TM, C.ink, 2, [6, 4]); b.fn((s) => at(s).p, 0, TM, C.v, 3); b.dot(b.X(t), b.Y(q.vy), 5, C.ink); b.dot(b.X(t), b.Y(q.p), 6, C.v);
    };
    let L; info(); L = loop(cvs[0], frame); pb.textContent = L.label();
  };
  S.heroFlow = (cv) => { const p = new Plot(cv), F = TB.flow, B0 = F.ring(1.5, .3, .5, 700), B1 = F.ring(-1, 2.35, .32, 500); let B = [B0, B1], t = 0; loop(cv, (dt) => { t += dt * .5; if (t > 9) { t = 0; B = [B0, B1]; } else if (dt) B = B.map((b) => F.step(F.K.pend.f, b, dt * .5)); p.begin(); const { w: W, h: H } = p; if (!W) return; p.view(W * .03, H * .06, W * .94, H * .88, [-PI, PI], [-3.1, 3.1]); for (const e of [-.7, -.2, .4, 1, 1.7, 2.7]) for (const z of [1, -1]) { const m = e < 1 ? Math.acos(-e) : PI, a = []; for (let i = 0; i <= 100; i++) { const q = -m * cos(PI * i / 100); a.push([q, z * sqrt(max(0, 2 * (e + cos(q))))]); } p.path(a, e === 1 ? '#ffb27a' : '#ffffff55', e === 1 ? 2 : 1.2); } const g = p.g; g.save(); g.beginPath(); g.rect(p.vx, 0, p.vw, H); g.clip(); B.forEach((b, j) => { for (let s = -1; s <= 5; s++) { g.beginPath(); b.forEach(([q, v], i) => g[i ? 'lineTo' : 'moveTo'](p.X(q - s * 2 * PI), p.Y(v))); g.closePath(); g.fillStyle = j ? '#ffffffcc' : '#e8502fdd'; g.fill(); } }); g.restore(); }).draw(); };

  /* ########## 解析力学 第8章 ########## */
  /* 旗の形（裏返りがわかる）。辺を細かく分けて、曲がる変換にも使う */
  TB.flag = (x = .45, y = .25, s = 1, n = 12) => { const c = [[0, 0], [.18, 0], [.18, .5], [.62, .5], [.62, .92], [0, .92]].map(([a, b]) => [x + a * s, y + b * s]), o = []; c.forEach((a, i) => { const b = c[(i + 1) % c.length]; for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }); return o; };
  const poly2 = (a, P, col, op = .4) => { const g = a.g; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](a.X(x), a.Y(y))); g.closePath(); g.fillStyle = col; g.globalAlpha = op; g.fill(); g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 2; g.stroke(); };
  /* 二つの平面を、縦横同じ目盛りで描く */
  const plane = (a, R, xl, yl, cx = C.x, cy = C.v) => { const s = max(1, min(a.w - 24, a.h - 40)), k = s / (2 * R), hx = (a.w - 24) / 2 / k, hy = (a.h - 40) / 2 / k; a.view(12, 28, a.w - 24, a.h - 40, [-hx, hx], [-hy, hy]); const st = R > 3 ? 2 : 1; for (let i = -Math.floor(hx / st) * st; i <= hx; i += st) a.seg(a.X(i), a.vy, a.X(i), a.vy + a.vh, C.grid, 1); for (let i = -Math.floor(hy / st) * st; i <= hy; i += st) a.seg(a.vx, a.Y(i), a.vx + a.vw, a.Y(i), C.grid, 1); a.seg(a.vx, a.Y(0), a.vx + a.vw, a.Y(0), C.ink2, 1.2); a.seg(a.X(0), a.vy, a.X(0), a.vy + a.vh, C.ink2, 1.2); a.text(xl, a.w - 12, a.Y(0) + 5, cx, 'right', 'top', '700'); a.text(yl, a.X(0) + 7, a.vy - 2, cy, 'left', 'top', '700'); };
  /* 座標の変え方。M は点の行き先、J は偏微分 [Q_q, Q_p, P_q, P_p] */
  TB.canon = (() => { const lin = (n, a, b, c, d) => ({ n, M: ([q, p]) => [a * q + b * p, c * q + d * p], J: () => [a, b, c, d] }), u = PI / 5; return [lin('両方を2倍', 2, 0, 0, 2), lin('2倍と半分', 2, 0, 0, .5), lin('入れかえる', 0, 1, 1, 0), lin('回す', cos(u), sin(u), -sin(u), cos(u)), lin('斜めにずらす', 1, .8, 0, 1), { n: '曲げる', M: ([q, p]) => [q, p + .4 * q * q], J: ([q]) => [1, 0, .8 * q, 1] }]; })();
  S.canon = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), K = TB.canon, R0 = 1.25; for (const q of cvs) q.style.height = '330px'; let k = 0, t = .6; const fl = TB.flag(.25, .15, .8);
    const bs = buttons(ctls, K.map((v, i) => [v.n, () => { k = i; info(); L?.draw(); }])), [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const info = () => { const J = K[k].J([.5, .5]), d = J[0] * J[3] - J[1] * J[2]; bs.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); read.innerHTML = `面積の倍率 <b>${fx(d, 2)}</b>${d < 0 ? '（裏返っている）' : ''}　二つの矢印を見比べよう`; };
    const frame = (dt) => {
      t += dt * .7; const s = [R0 * sin(t), R0 * cos(t)], v = [s[1], -s[0]], a = P[0].begin(); if (!a.w) return; const ring = Array.from({ length: 121 }, (_, i) => [R0 * sin(i * PI / 60), R0 * cos(i * PI / 60)]), w = .75;
      plane(a, 3, 'q', 'p'); a.text('もとの座標', 6, 4, C.ink, 'left', 'top', '700'); poly2(a, fl, C.a, .3); a.path(ring, C.x, 1.8); a.arrow(a.X(s[0]), a.Y(s[1]), a.X(s[0] + v[0] * w), a.Y(s[1] + v[1] * w), C.v, 3.4); a.dot(a.X(s[0]), a.Y(s[1]), 7, C.x);
      const b = P[1].begin(), m = K[k], J = m.J(s), d = J[0] * J[3] - J[1] * J[2], c = m.M(s), V = [J[0] * v[0] + J[1] * v[1], J[2] * v[0] + J[3] * v[1]]; plane(b, 3, 'Q', 'P', C.ink, C.ink); b.text('新しい座標', 6, 4, C.ink, 'left', 'top', '700'); poly2(b, fl.map(m.M), C.a, .3); b.path(ring.map(m.M), C.x, 1.8);
      b.arrow(b.X(c[0]), b.Y(c[1]), b.X(c[0] + V[0] * w), b.Y(c[1] + V[1] * w), C.v, 4.5); b.arrow(b.X(c[0]), b.Y(c[1]), b.X(c[0] + V[0] / d * w), b.Y(c[1] + V[1] / d * w), C.ink, 1.6); b.dot(b.X(c[0]), b.Y(c[1]), 7, C.x);
    };
    let L; info(); L = loop(cvs[0], frame); pb.textContent = L.label();
  };
  /* G が生み出す流れ：dq=∂G/∂p, dp=-∂G/∂q */
  TB.gen = [{ n: '運動量', f: () => [1, 0], M: ([q, p], s) => [q + s, p] }, { n: '位置', f: () => [0, -1], M: ([q, p], s) => [q, p - s] }, { n: 'ばねのエネルギー', f: ([q, p]) => [p, -q], M: ([q, p], s) => [q * cos(s) + p * sin(s), p * cos(s) - q * sin(s)] }, { n: '位置×運動量', f: ([q, p]) => [q, -p], M: ([q, p], s) => [q * exp(s), p * exp(-s)] }];
  S.genflow = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), K = TB.gen; cvs[0].style.height = '360px'; let k = 0, s = 0; const TM = [1.4, 1.4, 2 * PI, .85], fl = TB.flag(.35, .3, .9);
    const bs = buttons(ctls, K.map((v, i) => [v.n, () => { k = i; s = 0; if (L && !L.on) L.toggle(pb); L?.draw(); }])); buttons(ctls, [['もう一度流す', () => { s = 0; if (!L.on) L.toggle(pb); L.draw(); }, 'main']]); const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const frame = (dt) => {
      s = min(TM[k], s + dt * (k === 2 ? .8 : .45)); const F = fl.map((q) => K[k].M(q, s)); bs.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); read.innerHTML = `選んだ量 <b>${K[k].n}</b>　変化の大きさ <b>${fx(s, 2)}</b>　旗の面積 <b>${fx(TB.flow.area(F), 2)}</b>（最初は ${fx(TB.flow.area(fl), 2)}）`;
      const a = P[0].begin(); if (!a.w) return; plane(a, 2.3, 'q', 'p'); const hx = a.xr[1], hy = a.yr[1]; for (let x = -Math.floor(hx / .6) * .6; x <= hx - .3; x += .6) for (let y = -Math.floor(hy / .6) * .6; y <= hy - .2; y += .6) { const v = K[k].f([x, y]), l = Math.hypot(...v); if (l < .05) continue; const w = .17 * min(l, 2.4), X = a.X(x), Y = a.Y(y), X2 = a.X(x + v[0] / l * w), Y2 = a.Y(y + v[1] / l * w); a.g.globalAlpha = .55; a.seg(X, Y, X2, Y2, C.ink2, 1.4); const th = atan2(Y2 - Y, X2 - X); for (const e of [.5, -.5]) a.seg(X2, Y2, X2 - 6 * cos(th + e), Y2 - 6 * sin(th + e), C.ink2, 1.4); a.g.globalAlpha = 1; }
      a.path([...fl, fl[0]], C.a, 1.4, [4, 4]); poly2(a, F, C.a, .45);
    };
    let L; if (calm) s = .8; L = loop(cvs[0], frame); pb.textContent = L.label();
  };
  /* 面積を変えない変換（ずらす変換を二つ重ねたもの）で、格子がゆがむ */
  S.heroGrid = (cv) => { const p = new Plot(cv); let t = 1.2; loop(cv, (dt) => { t += dt * .5; p.begin(); const { w: W, h: H } = p; if (!W) return; const k = 46, a = .55 * sin(t), b = .4 * sin(t * .73 + 1), M = (x, y) => { const X = x + a * sin(y * 1.1), Y = y + b * sin(X * .9); return [W / 2 + X * k, H / 2 - Y * k]; }, g = p.g, nx = Math.ceil(W / 2 / k) + 1, ny = Math.ceil(H / 2 / k) + 1; g.lineWidth = 1.3; g.strokeStyle = '#ffffff66'; for (let i = -nx; i <= nx; i++) { g.beginPath(); for (let j = -ny * 6; j <= ny * 6; j++) g[j > -ny * 6 ? 'lineTo' : 'moveTo'](...M(i, j / 6)); g.stroke(); } for (let i = -ny; i <= ny; i++) { g.beginPath(); for (let j = -nx * 6; j <= nx * 6; j++) g[j > -nx * 6 ? 'lineTo' : 'moveTo'](...M(j / 6, i)); g.stroke(); } const cell = (x, y, c) => { g.beginPath(); for (let i = 0; i < 40; i++) { const u = (i % 10) / 10, s = Math.floor(i / 10), q = [[u, 0], [1, u], [1 - u, 1], [0, 1 - u]][s]; g[i ? 'lineTo' : 'moveTo'](...M(x + q[0], y + q[1])); } g.closePath(); g.fillStyle = c; g.fill(); }; cell(-2, 0, '#e8502fdd'); cell(1, 1, '#ffffffcc'); cell(3, -1, '#ffb27acc'); }).draw(); };

  /* ########## 解析力学 第9章 ########## */
  /* 糸を縮める振り子（小さな揺れ）。L=l²θ'、dL/dt=-g l θ */
  const smooth = (x) => { x = max(0, min(1, x)); return x * x * x * (10 - 15 * x + 6 * x * x); };
  TB.shorten = { g: 9.8, l: (t, T) => 1 - .75 * smooth((t - 1) / T), run(T, ph, th0 = 5 * PI / 180, h = .002) { const g = this.g, w0 = sqrt(g), out = []; let q = th0 * cos(ph), L = -th0 * w0 * sin(ph); const f = (q, L, t) => { const l = this.l(t, T); return [L / l ** 2, -g * l * q]; }, e0 = g * th0 ** 2 / 2; const N = Math.round((T + 3) / h), k = max(1, Math.round(N / 3000)); for (let i = 0; i <= N; i++) { const t = i * h, l = this.l(t, T); if (i % k === 0) { const E = L * L / l ** 2 / 2 + g * l * q * q / 2, w = 1 / sqrt(l); out.push([t, q, l, E / e0, w, E / e0 / w]); } const a = f(q, L, t), b = f(q + a[0] * h / 2, L + a[1] * h / 2, t + h / 2), c = f(q + b[0] * h / 2, L + b[1] * h / 2, t + h / 2), d = f(q + c[0] * h, L + c[1] * h, t + h); q += h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); L += h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); } return out; } };
  S.shorten = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), H = TB.shorten; for (const q of cvs) q.style.height = '340px'; let R, t = 0; const TS = [.3, .5, 1, 2, 3, 5, 10, 20, 30, 40];
    const T = slider(ctls, '縮めるのにかける時間', 0, TS.length - 1, 1, 8, (v) => fx(TS[v], TS[v] < 1 ? 1 : 0) + ' 秒', () => go()), ph = slider(ctls, '引き始めるときの揺れの位置', 0, 330, 30, 0, (v) => v + '°', () => go()); buttons(ctls, [['もう一度縮める', () => go(), 'main']]);
    const go = () => { R = H.run(TS[T.v], ph.v * PI / 180 - sqrt(H.g)); t = 0; if (calm) t = TS[T.v] + 3; L?.set(true); L?.draw(); };
    const frame = (dt) => {
      const Te = TS[T.v] + 3; t = min(Te, t + dt * max(.6, Te / 11)); if (t >= Te && dt) L?.set(false); const i = min(R.length - 1, Math.round(t / Te * (R.length - 1))), s = R[i]; read.innerHTML = `時刻 <b>${fx(t, 1)} 秒</b>　エネルギー <b>${fx(s[3], 2)} 倍</b>　角振動数 <b>${fx(s[4], 2)} 倍</b>　比 E/ω <b>${fx(s[5], 3)} 倍</b>`;
      const a = P[0].begin(); if (!a.w) return; const cx = a.w / 2, u = (a.h - 90) / 1, y0 = 46, x = cx + sin(s[1]) * s[2] * u, y = y0 + cos(s[1]) * s[2] * u; a.seg(cx - 34, y0, cx - 6, y0, C.ink2, 5); a.seg(cx + 6, y0, cx + 34, y0, C.ink2, 5); a.seg(cx, y0 - 30, cx, y0, C.ink2, 2); a.arrow(cx, y0 - 26, cx, y0 - 42, C.a, 2.5); a.seg(cx, y0, x, y, C.ink2, 2); const g = a.g; g.setLineDash([3, 5]); g.strokeStyle = C.rule; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, y0, s[2] * u, PI / 2 - .32, PI / 2 + .32); g.stroke(); g.setLineDash([]); a.dot(x, y, 11, C.x); a.text(`長さ ${fx(s[2], 2)} m`, 8, a.h - 24, C.ink, 'left', 'top', '700');
      const b = P[1].begin(); b.view(34, 46, b.w - 48, b.h - 90, [0, Te], [0, 3.2]); const st = Te > 25 ? 10 : Te > 9 ? 5 : 1; b.axes({ xt: Array.from({ length: Math.floor(Te / st) + 1 }, (_, i) => i * st), yt: [0, 1, 2, 3], xl: '時刻（秒）', yf: (v) => fx(v, 0) }); let X = 8; for (const [n, c, w] of [['エネルギー', C.volt, 84], ['角振動数', C.a, 72], ['比 E/ω', C.shu, 60]]) { b.text(n, X, 4, c, 'left', 'top', '700'); X += w; } b.text('最初の値を1とした比', 8, 22, C.ink2, 'left', 'top'); const p = R.slice(0, i + 1); b.path(p.map((q) => [q[0], q[4]]), C.a, 2.2); b.path(p.map((q) => [q[0], q[3]]), C.volt, 2.6); b.path(p.map((q) => [q[0], q[5]]), C.shu, 3);
    };
    let L; go(); L = loop(cvs[0], frame);
  };
  /* 同じ軌道に並べた点の輪（質量1、ばねの強さ 1→4） */
  TB.adia = { k: (t, T) => 1 + 3 * smooth(t / T), step(P, t, T, h) { const m = (k0, km, k1) => { const f = (q, p, k) => [p, -k * q], go = (q, p) => { const a = f(q, p, k0), b = f(q + a[0] * h / 2, p + a[1] * h / 2, km), c = f(q + b[0] * h / 2, p + b[1] * h / 2, km), d = f(q + c[0] * h, p + c[1] * h, k1); return [q + h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), p + h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1])]; }; return [go(1, 0), go(0, 1)]; }, [u, v] = m(this.k(t, T), this.k(t + h / 2, T), this.k(t + h, T)); return P.map(([q, p]) => [q * u[0] + p * v[0], q * u[1] + p * v[1]]); } };
  S.adiaring = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), A = TB.adia, TS = [.2, 1, 3, 6, 10, 20, 40, 60, 100], DT = .02, B0 = Array.from({ length: 72 }, (_, i) => [cos(i * PI / 36), sin(i * PI / 36)]); for (const q of cvs) q.style.height = '330px'; let B, t, hist, acc;
    const T = slider(ctls, '変えるのにかける時間', 0, TS.length - 1, 1, 7, (v) => fx(TS[v], TS[v] < 1 ? 1 : 0), () => go()); buttons(ctls, [['もう一度', () => go(), 'main']]);
    const En = () => { const k = A.k(t, TS[T.v]), e = B.map(([q, p]) => (p * p + k * q * q) / 2); return [Math.min(...e), Math.max(...e), k]; }, rec = () => { const [a, b] = En(); hist.push([t, a, b]); }, adv = () => { B = A.step(B, t, TS[T.v], DT); t += DT; if (Math.round(t / DT) % max(1, Math.round(TS[T.v] / 12)) === 0) rec(); };
    const go = () => { B = B0; t = 0; hist = []; acc = 0; rec(); if (calm) while (t < TS[T.v] + 4) adv(); L?.set(true); L?.draw(); };
    const frame = (dt) => {
      const Te = TS[T.v] + 4; if (dt) { acc += dt * max(.8, Te / 9); while (acc > DT && t < Te) { adv(); acc -= DT; } if (t >= Te) L?.set(false); } const [lo, hi, k] = En(); read.innerHTML = `ばねの強さ <b>${fx(k, 2)}</b>　輪の面積 <b>${fx(TB.flow.area(B) / TB.flow.area(B0), 3)} 倍</b>　点のエネルギー <b>${fx(lo * 2, 2)}〜${fx(hi * 2, 2)} 倍</b>`;
      const a = P[0].begin(); if (!a.w) return; plane(a, 2.15, 'q', 'p'); const w = k ** .25; a.path([...B, B[0]], C.x, 3); a.path(Array.from({ length: 121 }, (_, i) => [cos(i * PI / 60) / w, sin(i * PI / 60) * w]), C.shu, 2, [6, 5]); B.forEach((q, i) => i % 6 === 0 && a.dot(a.X(q[0]), a.Y(q[1]), i ? 4 : 6, i ? C.x : C.ink)); a.text('青：点の列　赤：いまの軌道', 6, 4, C.ink2, 'left', 'top');
      const b = P[1].begin(); b.view(34, 28, b.w - 48, b.h - 72, [0, Te], [0, 4.4]); const st = Te > 50 ? 20 : Te > 20 ? 10 : Te > 8 ? 2 : 1; b.axes({ xt: Array.from({ length: Math.floor(Te / st) + 1 }, (_, i) => i * st), yt: [0, 1, 2, 3, 4], xl: '時刻', yf: (v) => fx(v, 0) }); b.text('点のエネルギーの範囲（最初を1）', 8, 4, C.ink, 'left', 'top', '700'); const g = b.g; g.fillStyle = C.volt; g.globalAlpha = .35; g.beginPath(); hist.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](b.X(q[0]), b.Y(q[1] * 2))); [...hist].reverse().forEach((q) => g.lineTo(b.X(q[0]), b.Y(q[2] * 2))); g.fill(); g.globalAlpha = 1; b.path(hist.map((q) => [q[0], q[1] * 2]), C.volt, 1.8); b.path(hist.map((q) => [q[0], q[2] * 2]), C.volt, 1.8);
    };
    let L; go(); L = loop(cvs[0], frame);
  };
  /* トーラスの上の線。R は大きな輪、r は管の半径 */
  TB.torus = (a, b, R = 1, r = .42) => [(R + r * cos(b)) * cos(a), (R + r * cos(b)) * sin(a), r * sin(b)];
  const torusDraw = (a, cx, cy, k, el, tr, grid, line, w) => { const ce = cos(el), se = sin(el), pr = (p) => [cx + p[0] * k, cy - (p[2] * ce + p[1] * se) * k], front = (x, y) => { const n = [cos(y) * cos(x), cos(y) * sin(x), sin(y)]; return -n[1] * ce + n[2] * se > 0; }, g = a.g; const curve = (f, N, c, lw, back) => { for (const F of [false, true]) { g.strokeStyle = c; g.lineWidth = lw; g.globalAlpha = F ? 1 : back; g.beginPath(); let on = false; for (let i = 0; i <= N; i++) { const [x, y] = f(i), ok = front(x, y) === F, q = pr(TB.torus(x, y)); if (ok) g[on ? 'lineTo' : 'moveTo'](...q); on = ok; } g.stroke(); } g.globalAlpha = 1; }; for (let i = 0; i < 18; i++) curve((j) => [i * PI / 9, j * PI / 20], 40, grid, 1, .25); for (let i = 0; i < 8; i++) curve((j) => [j * PI / 40, i * PI / 4], 80, grid, 1, .25); curve(tr, tr.n, line, w, .28); return { pr, front }; };
  S.torus = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); for (const q of cvs) q.style.height = '320px'; const GR = (1 + sqrt(5)) / 2; let s = 0; const nm = [['1：1', 1], ['3：2', 1.5], ['黄金比', GR]];
    const r = slider(ctls, '二つの角度の速さの比', 1, 2, .001, 1.5, (v) => fx(v, 3), () => { s = 0; info(); L.set(true); L.draw(); }), bs = buttons(ctls, nm.map(([n, v]) => [n, () => { r.v = v; s = 0; info(); L.set(true); L.draw(); }])), [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const rat = () => abs(r.v - GR) < .0006 ? GR : r.v, info = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', abs(rat() - nm[i][1]) < 1e-9)); read.innerHTML = `管のまわりに <b>${fx(s / 2 / PI, 1)} 回転</b>　大きな輪に沿って <b>${fx(s * rat() / 2 / PI, 1)} 回転</b>`; };
    const frame = (dt) => {
      s = min(2 * PI * 60, s + dt * (2.2 + s * .06)); info(); const q = rat(), N = min(6000, max(2, Math.ceil(s / .05))), tr = (i) => [s * i / N * q, s * i / N]; tr.n = N; const a = P[0].begin(); if (!a.w) return; const k = min(a.w / 3.05, a.h / 2.3), { pr, front } = torusDraw(a, a.w / 2, a.h / 2 + 6, k, .75, tr, C.rule, C.volt, 1.8), e = pr(TB.torus(s * q, s)); a.g.globalAlpha = front(s * q, s) ? 1 : .4; a.dot(...e, 7, C.x); a.g.globalAlpha = 1; a.text('トーラスの上の線', 6, 4, C.ink, 'left', 'top', '700');
      const b = P[1].begin(), z = min(b.w - 40, b.h - 62); b.view((b.w - z) / 2 + 8, 30, z, z, [0, 1], [0, 1]); const g = b.g; g.strokeStyle = C.ink2; g.lineWidth = 1.3; g.strokeRect(b.vx, b.vy, z, z); g.strokeStyle = C.volt; g.lineWidth = 1.5; g.beginPath(); const m = (v) => ((v % 1) + 1) % 1; let x0 = 0, y0 = 0; g.moveTo(b.X(0), b.Y(0)); const end = s / 2 / PI; let u = 0; while (u < end - 1e-9) { const nx = (1 - x0) / q, ny = 1 - y0, d = min(nx, ny, end - u); const x1 = x0 + d * q, y1 = y0 + d; g.lineTo(b.X(x1), b.Y(y1)); u += d; x0 = x1 > 1 - 1e-9 ? 0 : x1; y0 = y1 > 1 - 1e-9 ? 0 : y1; g.moveTo(b.X(x0), b.Y(y0)); } g.stroke(); b.dot(b.X(m(end * q)), b.Y(m(end)), 6, C.x); b.text('切り開いて、正方形にしたもの', 6, 4, C.ink, 'left', 'top', '700'); b.text('大きな輪に沿う角度', b.vx + z, b.vy + z + 6, C.ink2, 'right', 'top'); g.save(); g.translate(b.vx - 8, b.vy); g.rotate(-PI / 2); b.text('管のまわりの角度', 0, 0, C.ink2, 'right', 'bottom'); g.restore();
    };
    let L; if (calm) s = 40; L = loop(cvs[0], frame); pb.textContent = L.label(); info();
  };
  S.heroTorus = (cv) => { const p = new Plot(cv), q = (1 + sqrt(5)) / 2; let s = 24; loop(cv, (dt) => { s += dt * 1.1; if (s > 170) s = 24; p.begin(); const { w: W, h: H } = p; if (!W) return; const N = Math.ceil(s / .05), tr = (i) => [s * i / N * q, s * i / N]; tr.n = N; const k = min(W / 3.1, H / 1.95), { pr, front } = torusDraw(p, W / 2, H / 2, k, .62, tr, '#ffffff40', '#ffb27a', 1.7), e = pr(TB.torus(s * q, s)); if (front(s * q, s)) p.dot(...e, 9, '#e8502f', '#fff'); }).draw(); };

  /* ########## 解析力学 第10章 ########## */
  /* 道の束と、W=∫p ds の等しい線（質量1）。道は [x, y, W, t, vx, vy] の列 */
  TB.fronts = [{ n: '力なし', U: () => 0, F: () => [0, 0], E: .5, wm: 3.2, dW: .32, ini: (i, n) => [0, 0, 2 * PI * i / n], N: 72, c: [0, 0], s: [5.2, 3.1] }, { n: '重力', U: (x, y) => .55 * y, F: () => [0, -.55], E: .5, wm: 4.4, dW: .3, ini: (i, n) => [0, 0, 2 * PI * i / n], N: 144, c: [0, -.35], s: [5.4, 3.2] }, { n: '引力の中心', U: (x, y) => -.35 / sqrt(x * x + y * y + .16), F: (x, y) => { const d = (x * x + y * y + .16) ** 1.5; return [-.35 * x / d, -.35 * y / d]; }, E: .5, wm: 6.4, dW: .4, ini: (i, n) => [-2.6, -1.5 + 3 * i / n, 0], N: 90, c: [0, 0], s: [5.2, 3.1], open: true }];
  TB.rays = (K, h = .01) => { const out = [], m = K.open ? K.N + 1 : K.N; for (let i = 0; i < m; i++) { const [x0, y0, a] = K.ini(i, K.N), v = sqrt(2 * (K.E - K.U(x0, y0))); let s = [x0, y0, 0, 0, v * cos(a), v * sin(a)]; const r = [s], f = (s) => { const [fx, fy] = K.F(s[0], s[1]); return [s[4], s[5], s[4] ** 2 + s[5] ** 2, 1, fx, fy]; }, A = (s, k, z) => s.map((q, j) => q + k[j] * z); let k = 0; while (s[2] < K.wm && k < 900) { const a = f(s), b = f(A(s, a, h / 2)), c = f(A(s, b, h / 2)), d = f(A(s, c, h)); s = s.map((q, j) => q + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); if (++k % 2 === 0) r.push(s); } r.push(s); out.push(r); } return out; };
  TB.rayAt = (r, j, v) => { if (r[r.length - 1][j] < v) return null; let a = 0, b = r.length - 1; while (b - a > 1) { const m = a + b >> 1; if (r[m][j] <= v) a = m; else b = m; } const z = (v - r[a][j]) / ((r[b][j] - r[a][j]) || 1); return r[a].map((q, i) => q + (r[b][i] - q) * z); };
  const front = (p, R, K, w, c, lw) => { const g = p.g; g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); let last = null; const n = R.length + (K.open ? 0 : 1); for (let i = 0; i < n; i++) { const q = TB.rayAt(R[i % R.length], 2, w); if (!q) { last = null; continue; } const x = p.X(q[0]), y = p.Y(q[1]); g[last && Math.hypot(q[0] - last[0], q[1] - last[1]) < .6 ? 'lineTo' : 'moveTo'](x, y); last = q; } g.stroke(); };
  S.fronts = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = 'min(430px, 72vw)'; let K, R, t = 0, showR = true, showD = true; const st = TB.fronts;
    const bs = buttons(ctls, st.map((k, i) => [k.n, () => pick(i)])), sw = buttons(ctls, [['粒の並び', () => { showD = !showD; upd(); L.draw(); }], ['道', () => { showR = !showR; upd(); L.draw(); }]]), [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const upd = () => { sw[0].setAttribute('aria-pressed', showD); sw[1].setAttribute('aria-pressed', showR); }, tm = () => (K.wm - .2) / K.E * .85, pick = (i) => { K = st[i]; R = TB.rays(K); t = calm ? tm() * .5 : .3; bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); L?.set(true); L?.draw(); };
    const frame = (dt) => {
      t += dt * .55; if (t > tm()) t = .3; const p = P[0].begin(); if (!p.w) return; const k = min(p.w / K.s[0], (p.h - 8) / K.s[1]), W = p.w / k, H = p.h / k; p.view(0, 0, p.w, p.h, [K.c[0] - W / 2, K.c[0] + W / 2], [K.c[1] - H / 2, K.c[1] + H / 2]); const w = t * K.E;
      if (showR) R.forEach((r, i) => i % (K.N === 144 ? 6 : 3) === 0 && p.path(r, C.x, 1.1)); for (let z = K.dW; z < K.wm; z += K.dW) front(p, R, K, z, C.rule, 1.4); front(p, R, K, w, C.shu, 3.4); if (showD) R.forEach((r, i) => { if (i % (K.N === 144 ? 6 : 3)) return; const q = TB.rayAt(r, 3, t); if (q) p.dot(p.X(q[0]), p.Y(q[1]), 4.5, C.x); }); if (!K.open) p.dot(p.X(0), p.Y(0), 5, C.ink); else p.dot(p.X(0), p.Y(0), 8, C.ink);
      read.innerHTML = '青い線：道　青い点：同時に出た粒　灰色の線：W の等しい線　赤：時間とともに進む波面';
    };
    let L; pick(1); L = loop(cvs[0], frame); pb.textContent = L.label(); upd();
  };
  /* 段差での屈折。左の運動量1、右の運動量 n。境目に沿った運動量は変わらない */
  TB.refr = (a, n) => { const s = sin(a) / n; return { b: Math.asin(s), v1: 1, v2: n, u1: 1, u2: 1 / n }; };
  S.refract = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = 'min(380px, 78vw)'; let t = 0, sv = false; const n = slider(ctls, '右の速さ（左の何倍か）', 1, 2.5, .1, 1.5, (v) => fx(v, 1) + ' 倍', () => L?.draw()), a = slider(ctls, '入る角度', 0, 70, 5, 45, (v) => v + '°', () => L?.draw()), [vb] = buttons(ctls, [['数値を見る', () => { sv = !sv; vb.setAttribute('aria-pressed', sv); L.draw(); }]]), [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em'; vb.setAttribute('aria-pressed', false);
    const frame = (dt) => {
      t += dt * .8; const p = P[0].begin(); if (!p.w) return; const th = a.v * PI / 180, R = TB.refr(th, n.v), k = min(p.w / 6.4, p.h / 3.9), W = p.w / k / 2, H = p.h / k / 2, ox = 0; p.view(0, 0, p.w, p.h, [-W + ox, W + ox], [-H, H]); const g = p.g; g.fillStyle = C.grid; g.fillRect(p.X(0), 0, p.w - p.X(0), p.h); p.seg(p.X(0), 0, p.X(0), p.h, C.ink2, 2); 
      const lam = .5, k1 = [cos(th), sin(th)], k2 = [n.v * cos(R.b), n.v * sin(R.b)], far = 9; for (const [kv, x0, x1] of [[k1, -W, 0], [k2, 0, W]]) { g.save(); g.beginPath(); g.rect(p.X(x0), 0, p.X(x1) - p.X(x0), p.h); g.clip(); const m2 = kv[0] ** 2 + kv[1] ** 2, m = sqrt(m2); for (let j = -40; j < 60; j++) { const w = (j + ((t / 2 / lam) % 1)) * lam, c = [kv[0] * w / m2, kv[1] * w / m2]; p.seg(p.X(c[0] - kv[1] / m * far), p.Y(c[1] + kv[0] / m * far), p.X(c[0] + kv[1] / m * far), p.Y(c[1] - kv[0] / m * far), C.shu, 1.4); } g.restore(); }
      const l1 = min(W, H / max(1e-6, sin(th)) * cos(th), 9) / max(.05, cos(th)), l2 = min(W / cos(R.b), (H + .3) / max(1e-6, sin(R.b))); p.seg(p.X(-k1[0] * l1), p.Y(-k1[1] * l1), p.X(0), p.Y(0), C.x, 3); const e = [cos(R.b), sin(R.b)]; p.seg(p.X(0), p.Y(0), p.X(e[0] * l2), p.Y(e[1] * l2), C.x, 3); g.setLineDash([5, 5]); p.seg(p.X(-1.1), p.Y(0), p.X(1.1), p.Y(0), C.ink2, 1.4); g.setLineDash([]);
      const T1 = l1, T2 = l2 / n.v, q = (t / 2 * 2) % (T1 + T2), z = q < T1 ? [-k1[0] * (l1 - q), -k1[1] * (l1 - q)] : [e[0] * (q - T1) * n.v, e[1] * (q - T1) * n.v]; p.dot(p.X(z[0]), p.Y(z[1]), 9, C.x); g.fillStyle = C.raise; g.fillRect(6, 6, 84, 22); g.fillRect(p.w - 98, p.h - 28, 92, 22); p.text('左：速さ 1', 12, 10, C.ink, 'left', 'top', '700'); p.text(`右：速さ ${fx(n.v, 1)}`, p.w - 12, p.h - 24, C.ink, 'right', 'top', '700');
      read.innerHTML = !sv ? '赤い線：波面　青い線：粒の道　角度は、境目に直角な破線から測る' : `角度 <b>${fx(a.v, 0)}°</b> → <b>${fx(R.b * 180 / PI, 1)}°</b>　粒の速さ <b>1 → ${fx(n.v, 1)}</b>　境目に沿った運動量 <b>${fx(sin(th), 2)} → ${fx(n.v * sin(R.b), 2)}</b>`;
    };
    let L = loop(cvs[0], frame); pb.textContent = L.label();
  };
  S.heroFronts = (cv) => { const p = new Plot(cv), K = TB.fronts[1], R = TB.rays(K, .02); let t = .8; loop(cv, (dt) => { t += dt * .22; if (t > 3) t = .25; p.begin(); const { w: W, h: H } = p; if (!W) return; const k = min(W / 4.4, H / 2.7); p.view(0, 0, W, H, [-W / k / 2, W / k / 2], [-H / k / 2 - .35, H / k / 2 - .35]); R.forEach((r, i) => i % 6 === 0 && p.path(r, '#ffffff66', 1.1)); for (const z of [-.6, -.3, 0]) if (t + z > .1) front(p, R, K, t + z, z ? '#ffb27a66' : '#ffb27a', z ? 1.6 : 3); p.dot(p.X(0), p.Y(0), 7, '#e8502f', '#fff'); }).draw(); };

  /* ########## 解析力学 第11章 ########## */
  /* 二重振り子（長さ・重さが等しい）。s=[θ1,θ2,ω1,ω2] */
  TB.dbl = { l: .5, f(s) { const [a, b, u, v] = s, d = a - b, c = cos(d), z = sin(d), G = 9.8 / this.l, A = -z * v * v - 2 * G * sin(a), B = z * u * u - G * sin(b), D = 2 - c * c; return [u, v, (A - c * B) / D, (2 * B - c * A) / D]; }, step(s, h) { const ad = (k, z) => s.map((q, i) => q + k[i] * z), a = this.f(s), b = this.f(ad(a, h / 2)), c = this.f(ad(b, h / 2)), d = this.f(ad(c, h)); return s.map((q, i) => q + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); },
    run(A, e, T = 20, h = .002) { let s = [A * PI / 180, A * PI / 180, 0, 0], r = [(A + e) * PI / 180, A * PI / 180, 0, 0]; const o = [], N = Math.round(T / h); for (let i = 0; i <= N; i++) { if (i % 10 === 0) o.push([i * h, s[0], s[1], r[0], r[1], Math.hypot(s[0] - r[0], s[1] - r[1]) * 180 / PI]); s = this.step(s, h); r = this.step(r, h); } return o; } };
  S.twodbl = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2), H = TB.dbl; for (const q of cvs) q.style.height = '350px'; let R, t = 0;
    const A = slider(ctls, '放す角度', 10, 170, 5, 120, (v) => v + '°', () => go()), E = slider(ctls, '最初の差', 1, 9, 1, 3, (v) => '10⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[v] + '°', () => go()); buttons(ctls, [['もう一度放す', () => go(), 'main']]); const [pb] = buttons(ctls, [['', (b) => L.toggle(b)]]); pb.style.minWidth = '5.5em';
    const go = () => { R = H.run(A.v, 10 ** -E.v); t = calm ? 6 : 0; L?.set(true); if (L) pb.textContent = L.label(); L?.draw(); };
    const frame = (dt) => {
      t = min(20, t + dt); if (t >= 20 && dt) { L?.set(false); pb.textContent = L.label(); } const i = min(R.length - 1, Math.round(t / .02)), s = R[i], d = s[5]; read.innerHTML = `時刻 <b>${fx(t, 1)} 秒</b>　角度の差 <b>${d < .001 ? d.toExponential(0).replace(/e-(\d+)/, (_, k) => ' × 10<sup>−' + k + '</sup>') : fx(d, d < 1 ? 3 : d < 10 ? 1 : 0)}°</b>`;
      const a = P[0].begin(); if (!a.w) return; const cx = a.w / 2, cy = a.h / 2, u = min(a.w, a.h) / 2.12 / 2, D = (x, y, c, w) => { const p = [cx + u * sin(x), cy + u * cos(x)], q = [p[0] + u * sin(y), p[1] + u * cos(y)]; a.seg(cx, cy, ...p, c, w); a.seg(...p, ...q, c, w); a.dot(...p, 8, c); a.dot(...q, 8, c); }; const tr = R.slice(max(0, i - 40), i + 1); for (const [k, c] of [[3, C.v], [1, C.x]]) { const g = a.g; g.strokeStyle = c; g.globalAlpha = .3; g.lineWidth = 2; g.beginPath(); tr.forEach((q, j) => g[j ? 'lineTo' : 'moveTo'](cx + u * (sin(q[k]) + sin(q[k + 1])), cy + u * (cos(q[k]) + cos(q[k + 1])))); g.stroke(); g.globalAlpha = 1; } D(s[3], s[4], C.v, 5); D(s[1], s[2], C.x, 3); a.dot(cx, cy, 5, C.ink);
      const b = P[1].begin(), lg = (v) => Math.log10(max(1e-12, v)); b.view(54, 30, b.w - 66, b.h - 74, [0, 20], [-10, 4]); b.axes({ xt: [0, 5, 10, 15, 20], yt: [-10, -8, -6, -4, -2, 0, 2, 4], xl: '時刻（秒）', yf: (v) => v === 0 ? '1°' : v === 2 ? '100°' : v === 4 ? '' : v === -2 ? '0.01°' : '10' + String(v).replace('-', '⁻').replace(/\d/g, (k) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[k]) + '°' }); b.text('角度の差', 6, 4, C.ink, 'left', 'top', '700'); b.path(R.slice(0, i + 1).map((q) => [q[0], lg(q[5])]), C.shu, 2.4); b.dot(b.X(t), b.Y(lg(d)), 6, C.shu);
    };
    let L; go(); L = loop(cvs[0], frame); pb.textContent = L.label();
  };
  /* 標準写像 p'=p-K sinθ, θ'=θ+p' */
  TB.std = { map: ([q, p], K) => { const r = p - K * sin(q); return [q + r, r]; }, w: (x) => x - 2 * PI * Math.floor((x + PI) / (2 * PI)), orbit(q, p, K, n) { const o = []; let s = [q, p]; for (let i = 0; i < n; i++) { o.push([this.w(s[0]), this.w(s[1])]); s = this.map(o[i], K); } return o; } };
  const stdAxes = (a) => { const z = min(a.w - 60, a.h - 56), g = a.g; a.view((a.w - z) / 2 + 14, 22, z, z, [-PI, PI], [-PI, PI]); g.strokeStyle = C.ink2; g.lineWidth = 1.2; g.strokeRect(a.vx, a.vy, z, z); for (const [v, s] of [[-PI, '−180°'], [0, '0°（真下）'], [PI, '180°']]) a.text(s, a.X(v), a.vy + z + 6, C.x, 'center', 'top'); a.text('π', a.vx - 6, a.vy, C.v, 'right', 'middle'); a.text('0', a.vx - 6, a.Y(0), C.v, 'right', 'middle'); a.text('−π', a.vx - 6, a.vy + z, C.v, 'right', 'middle'); a.text('運動量 p', a.vx, 3, C.v, 'left', 'top', '700'); a.text('角度 θ', a.vx + z, a.vy + z + 22, C.x, 'right', 'top', '700'); return z; }, pts = (a, o, c, s) => { a.g.fillStyle = c; for (const [q, p] of o) a.g.fillRect(a.X(q) - s / 2, a.Y(p) - s / 2, s, s); };
  S.stdmap = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), M = TB.std; cvs[0].style.height = 'min(560px, 105vw)'; let B, R, n = 0; const K = slider(ctls, 'たたく強さ K', 0, 2.5, .05, .5, (v) => fx(v, 2), () => go()), q0 = slider(ctls, '赤い点の、最初の角度', -180, 175, 5, -170, (v) => v + '°', () => red()), p0 = slider(ctls, '赤い点の、最初の運動量', -3.1, 3.1, .1, 0, (v) => fx(v, 1), () => red());
    const red = () => { R = M.orbit(q0.v * PI / 180, p0.v, K.v, 3000); n = calm ? 3000 : 0; L?.set(true); L?.draw(); }, go = () => { B = []; for (let i = -10; i <= 10; i++) for (const q of [0, 2.9]) B.push(M.orbit(q + .02 * i, i * .306 + .013, K.v, 420)); red(); };
    const frame = (dt) => { if (dt) n = min(3000, n + Math.ceil(dt * 700)); if (n >= 3000 && dt) L?.set(false); const a = P[0].begin(); if (!a.w) return; stdAxes(a); a.g.globalAlpha = .75; B.forEach((o) => pts(a, o, C.x, 1.3)); a.g.globalAlpha = 1; pts(a, R.slice(0, n), C.shu, 2); a.dot(a.X(R[0][0]), a.Y(R[0][1]), 6, C.shu); read.innerHTML = `赤い点の写真 <b>${n} 枚</b>　青は、42の出発点からの写真`; };
    let L; go(); L = loop(cvs[0], frame); drag(cvs[0], (x, y) => { const a = P[0], c = (v) => max(-1, min(1, v)); q0.v = Math.round(c((x - a.vx) / a.vw * 2 - 1) * 36) * 5; p0.v = Math.round(-c((y - a.vy) / a.vh * 2 - 1) * 31) / 10; red(); }, () => {});
  };
  S.mapdrop = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), M = TB.std, K = 1.5, W = [['真上のそば', 3, .1], ['真下のそば', .7, .1]]; cvs[0].style.height = 'min(520px, 102vw)'; let B, n = 0, w = 0; const bs = buttons(ctls, W.map((q, i) => [q[0], () => put(i)])); buttons(ctls, [['1回進める', () => adv(), 'main'], ['最初に戻す', () => put(w)]]);
    const put = (i) => { w = i; n = 0; B = []; for (let k = 0; k < 9000; k++) { const r = .22 * sqrt((k + .5) / 9000), t = k * 2.399963; B.push([M.w(W[i][1] + r * cos(t)), W[i][2] + r * sin(t)]); } bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); draw(); }, adv = () => { B = B.map((s) => M.map(s, K).map(M.w)); n++; draw(); };
    const draw = () => { const a = P[0].begin(); if (a.w) { stdAxes(a); for (let i = -8; i <= 8; i++) pts(a, G[i + 8], C.rule, 1.2); pts(a, B, C.x, 1.7); } read.innerHTML = `進めた回数 <b>${n} 回</b>　灰色は、いろいろな出発点からの写真`; }, G = []; for (let i = -8; i <= 8; i++) G.push(M.orbit(.02, i * .37 + .01, K, 300)); put(0); new ResizeObserver(draw).observe(cvs[0]);
  };
  S.heroStd = (cv) => { const p = new Plot(cv), M = TB.std, K = .95, O = []; for (let i = -13; i <= 13; i++) for (const q of [.02, 3.1]) O.push(M.orbit(q, i * .235 + .011, K, 500)); const R = M.orbit(3.1, .05, K, 6000); let n = 300; loop(cv, (dt) => { n = min(6000, n + dt * 260); p.begin(); const { w: W, h: H } = p; if (!W) return; p.view(W * .06, H * .06, W * .88, H * .88, [-PI, PI], [-2.6, 2.6]); const g = p.g, D = (o, c, s, m) => { g.fillStyle = c; for (let i = 0; i < m; i++) if (abs(o[i][1]) < 2.6) g.fillRect(p.X(o[i][0]), p.Y(o[i][1]), s, s); }; O.forEach((o) => D(o, '#ffffff80', 1.3, o.length)); D(R, '#ffb27a', 1.8, Math.floor(n)); }).draw(); };

  /* ===== 扉絵 ===== */
  S.heroSpring = (cv) => {          // 記録紙に描かれる、おもりの揺れ
    const p = new Plot(cv); let t = 0; const w = '#ffffff';
    loop(cv, (dt) => {
      t += dt; p.begin(); const { w: W, h: H, g } = p, x0 = max(56, W * .15), mid = H * .56, A = H * .27, y = (s) => mid + A * cos(3 * s);
      for (let i = 0; i < 9; i++) p.seg(x0 + 34, H * .16 + i * H * .1, W, H * .16 + i * H * .1, '#ffffff1c');
      const sp = W / 9; for (let i = 0; i < 10; i++) { const X = x0 + 34 + ((i * sp + t * 62) % (W - x0 + sp)); p.seg(X, H * .16, X, H * .96, '#ffffff1c'); }
      p.seg(x0 - 40, 8, x0 + 40, 8, w, 4); p.spring(x0, 8, x0, y(t) - 22, '#ffffffcc', 11, 12);
      g.strokeStyle = w; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); for (let X = x0 + 22; X < W; X += 3) { const s = t - (X - x0 - 22) / 62; X === x0 + 22 ? g.moveTo(X, y(s)) : g.lineTo(X, y(s)); } g.stroke();
      g.fillStyle = '#e8502f'; g.beginPath(); g.arc(x0, y(t), 23, 0, 7); g.fill(); g.fillStyle = '#b93718'; g.save(); g.beginPath(); g.arc(x0, y(t), 23, 0, 7); g.clip(); g.beginPath(); g.arc(x0 - 9, y(t) - 9, 27, 0, 7); g.rect(x0 + 60, y(t) - 60, -120, 120); g.fill('evenodd'); g.restore();
    }).draw();
  };
  S.heroCircle = (cv) => {          // 回転の影が波になる
    const p = new Plot(cv); let t = 0;
    loop(cv, (dt) => {
      t += dt; p.begin(); const { w: W, h: H, g } = p, R = min(H * .36, W * .19), cx = R + 16, cy = H / 2, q = 1.5 * t, x1 = cx + R + 34, px = cx + R * cos(q), py = cy - R * sin(q);
      g.strokeStyle = '#ffffff66'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); p.seg(cx - R - 10, cy, W, cy, '#ffffff40'); p.seg(cx, cy - R - 10, cx, cy + R + 10, '#ffffff40');
      p.seg(cx, cy, px, py, '#fff', 3); g.setLineDash([5, 5]); p.seg(px, py, x1, py, '#ffffffaa', 1.5); g.setLineDash([]);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); for (let X = x1; X < W; X += 3) { const Y = cy - R * sin(q - (X - x1) / 46); X === x1 ? g.moveTo(X, Y) : g.lineTo(X, Y); } g.stroke();
      p.dot(px, py, 10, '#e8502f', '#ffffff'); p.dot(x1, py, 6, '#fff', '#7d1f47');
    }).draw();
  };
  S.heroChain = (cv) => {           // 一つの振動子 → 連なり → 連続な場
    const p = new Plot(cv); let t = 0;
    loop(cv, (dt) => {
      t += dt; p.begin(); const { w: W, h: H, g } = p, mid = H * .45, A = H * .22, N = 74, r = .945, xs = []; let x = W * .05, d = W * .1;
      const tot = d * (1 - r ** N) / (1 - r), sc = W * .97 / tot; for (let i = 0; i < N; i++) { xs.push(x); x += d * sc; d *= r; }
      const y = (X) => mid + A * (.55 + .45 * sin(X / W * 3.1)) * cos(X / W * 11 - 1.9 * t);
      p.seg(0, mid, W, mid, '#ffffff2e');
      g.lineWidth = 2; for (let i = 0; i < N - 1; i++) { const gap = xs[i + 1] - xs[i], R1 = max(1.4, gap * .16), R2 = max(1.4, (xs[i + 2] ? xs[i + 2] - xs[i + 1] : gap) * .16);
        if (gap > 26) p.spring(xs[i] + R1, y(xs[i]), xs[i + 1] - R2, y(xs[i + 1]), '#ffffffa0', 6, min(9, gap * .1)); else p.seg(xs[i], y(xs[i]), xs[i + 1], y(xs[i + 1]), '#ffffffd0', 2); }
      xs.forEach((X, i) => { const gap = (xs[i + 1] || X + 3) - X; if (X > W + 5) return; g.beginPath(); g.arc(X, y(X), max(1.6, gap * .16), 0, 7); g.fillStyle = i ? '#ffffff' : '#e8502f'; g.fill(); });
      const lab = W < 520 ? [['一つの振動子', .02, 'left'], ['波', .5, 'center'], ['場', .98, 'right']] : [['一つの振動子（力学）', .02, 'left'], ['つながって波になり', .42, 'center'], ['連続な「場」になる（場の量子論）', .98, 'right']];
      for (const [s, u, al] of lab) p.text(s, W * u, H - 10, '#ffffffd8', al, 'bottom');
    }).draw();
  };

  /* ===== 数学編 微分積分 ===== */
  const heroRun = (cv, f, t0 = 0) => { const p = new Plot(cv); let t = t0; loop(cv, (dt) => { t += dt; p.begin(); if (p.w) f(p, t); }).draw(); };
  const both = (L, cvs) => { for (const c of cvs.slice(1)) new ResizeObserver(() => L.draw()).observe(c); return L; };   // 二枚目以降も、大きさが変わったら描き直す
  const picks = (host, list, on, first = 0) => { const bs = buttons(host, list.map(([n, v], i) => [n, () => { mk(i); on(v); }])), mk = (i) => bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); mk(first); return mk; };
  S.heroTangent = (cv) => heroRun(cv, (p, t) => { const f = (x) => .55 * sin(1.5 * x) + .18 * x, d = (x) => .825 * cos(1.5 * x) + .18, u = 2.6 * sin(.5 * t); p.view(8, 10, p.w - 16, p.h - 20, [-3.4, 3.4], [-1.5, 1.5]); p.fn(f, -3.4, 3.4, '#ffffff', 3); p.path([[u - 1.3, f(u) - 1.3 * d(u)], [u + 1.3, f(u) + 1.3 * d(u)]], '#ffb27a', 3.5); p.dot(p.X(u), p.Y(f(u)), 9, '#e8502f', '#fff'); }, 1);
  S.heroTaylor = (cv) => heroRun(cv, (p, t) => { p.view(8, 10, p.w - 16, p.h - 20, [-7, 7], [-2.1, 2.1]); const k = Math.floor(t / 1.6) % 7; p.fn(sin, -7, 7, '#ffffff66', 6); for (let j = max(0, k - 2); j <= k; j++) p.fn((x) => TB.maclaurin.sin(2 * j + 1, x), -7, 7, j === k ? '#ffb27a' : '#ffb27a55', j === k ? 3 : 1.5, [], 300); p.dot(p.X(0), p.Y(0), 7, '#e8502f', '#fff'); }, 5);
  S.heroArea = (cv) => heroRun(cv, (p, t) => { const f = (x) => 1.25 + .7 * sin(1.3 * x) + .25 * sin(3 * x), n = [6, 10, 16, 28, 50, 90][Math.floor(t / 1.5) % 6], g = p.g; p.view(8, 10, p.w - 16, p.h - 20, [0, 6], [0, 2.4]); for (let i = 0; i < n; i++) { const a = 6 * i / n, h = f(a + 3 / n); g.fillStyle = i % 2 ? '#ffffff40' : '#ffffff2a'; g.fillRect(p.X(a), p.Y(h), p.X(a + 6 / n) - p.X(a), p.Y(0) - p.Y(h)); } p.fn(f, 0, 6, '#ffb27a', 3.5); }, 1.6);
  TB.hills = { f: (x, y) => 1.1 * exp(-((x + 1.1) ** 2 + (y - .5) ** 2) / 1.1) + .85 * exp(-((x - 1.2) ** 2 + (y + .5) ** 2) / .9) - .5 * exp(-((x - .9) ** 2 + (y - 1.2) ** 2) / .5), g: (x, y) => { const h = 1e-4, f = TB.hills.f; return [(f(x + h, y) - f(x - h, y)) / 2 / h, (f(x, y + h) - f(x, y - h)) / 2 / h]; } };
  /* 等高線（小さな三角形ごとに、線の通る辺を調べて結ぶ） */
  const contour = (p, f, levels, col, w = 1.2, n = 60) => {
    const g = p.g, [x0, x1] = p.xr, [y0, y1] = p.yr, V = []; for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= n; j++) V[i].push(f(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n)); }
    const X = (i) => p.vx + p.vw * i / n, Y = (j) => p.vy + p.vh * (1 - j / n); g.lineWidth = w;
    for (const c of levels) { g.strokeStyle = typeof col === 'function' ? col(c) : col; g.beginPath(); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const T of [[[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j + 1], [i + 1, j], [i, j + 1]]]) { const q = []; for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const A = T[a], B = T[b], u = V[A[0]][A[1]] - c, v = V[B[0]][B[1]] - c; if (u > 0 !== v > 0) { const s = u / (u - v); q.push([X(A[0] + s * (B[0] - A[0])), Y(A[1] + s * (B[1] - A[1]))]); } } if (q.length === 2) { g.moveTo(...q[0]); g.lineTo(...q[1]); } } g.stroke(); }
  };
  const lev = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  S.heroContour = (cv) => { let s = [-1.0, .62], tr = [], wait = 0, k = 0; const st = [[-1.0, .62], [-1.05, .3], [1.05, -.4], [-.9, .55]]; heroRun(cv, (p, t) => { p.view(0, 0, p.w, p.h, [-2.9, 2.9], [-1.9, 1.9]); contour(p, TB.hills.f, lev(-.4, 1.1, 14), '#ffffff77', 1.3, 50); for (let i = 0; i < 4 && !wait; i++) { const [a, b] = TB.hills.g(...s), m = Math.hypot(a, b); if (m < .04 || abs(s[0]) > 2.8 || abs(s[1]) > 1.85) wait = t; s = [s[0] - .006 * a / max(m, .1), s[1] - .006 * b / max(m, .1)]; tr.push(s); } if (wait && t - wait > 1.2) { wait = 0; k = (k + 1) % 4; s = st[k]; tr = []; } p.path(tr, '#ffb27a', 3.5); p.dot(p.X(s[0]), p.Y(s[1]), 9, '#e8502f', '#fff'); }); };
  S.heroPolar = (cv) => heroRun(cv, (p, t) => { const g = p.g, cx = p.w / 2, cy = p.h / 2, R = min(p.w, p.h) * .47, nr = 6, na = 20, a0 = Math.floor(t * 2) % na, r0 = Math.floor(t * .4) % nr, q = 2 * PI / na; g.fillStyle = '#e8502fdd'; g.beginPath(); g.arc(cx, cy, R * (r0 + 1) / nr, a0 * q, (a0 + 1) * q); g.arc(cx, cy, R * r0 / nr, (a0 + 1) * q, a0 * q, true); g.fill(); g.strokeStyle = '#ffffffaa'; g.lineWidth = 1.5; for (let i = 1; i <= nr; i++) { g.beginPath(); g.arc(cx, cy, R * i / nr, 0, 7); g.stroke(); } for (let i = 0; i < na; i++) p.seg(cx, cy, cx + R * cos(i * q), cy + R * sin(i * q), '#ffffff77', 1.2); }, 9);

  S.addwave = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), a = slider(ctls, 'cos の係数 a', -5, 5, .5, 3, (v) => fx(v, 1), () => L.draw()), b = slider(ctls, 'sin の係数 b', -5, 5, .5, 2, (v) => fx(v, 1), () => L.draw());
    const L = loop(cvs[0], () => {
      const p = P[0].begin(), R = Math.hypot(a.v, b.v), f = atan2(b.v, a.v) * 180 / PI; p.view(36, 28, p.w - 50, p.h - 72, [-180, 360], [-7.4, 7.4]); p.axes({ xt: [-180, -90, 0, 90, 180, 270, 360], yt: [-5, 0, 5], xl: '角度 θ（度）', zero: true, xf: (v) => fx(v, 0), yf: (v) => fx(v, 0) });
      p.fn((d) => a.v * cos(d * PI / 180), -180, 360, C.v, 1.6); p.fn((d) => b.v * sin(d * PI / 180), -180, 360, C.a, 1.6, [6, 4]); p.fn((d) => a.v * cos(d * PI / 180) + b.v * sin(d * PI / 180), -180, 360, C.x, 3.2);
      p.text('a cos θ', p.vx, 4, C.v, 'left', 'top', '700'); p.text('b sin θ（破線）', p.vx + 70, 4, C.a, 'left', 'top', '700'); p.text('和', p.vx + 190, 4, C.x, 'left', 'top', '700'); if (R) p.dot(p.X(f), p.Y(R), 6, C.x);
      read.innerHTML = R ? `和の波の高さ <b>${fx(R)}</b>　山の位置 <b>${fx(f, 0)}°</b>` : '二つとも0なので、波はない';
    }); L.draw();
  };
  TB.sec = { par: [(t) => t * t / 2, 1, [-1.5, 3], [-1, 4]], sin: [(t) => 1.5 * sin(t), .8, [-1.5, 3], [-2, 2.2]], abs: [abs, 0, [-2, 2], [-.8, 2]] };
  S.secline = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); let q = TB.sec.par; picks(ctls, [['放物線 t²/2', 'par'], ['波 1.5 sin t', 'sin'], ['折れ線 |t|', 'abs']], (k) => { q = TB.sec[k]; L.draw(); });
    const h = slider(ctls, '間隔 h', -1.5, 1.5, .01, 1.5, (v) => fx(v), () => L.draw());
    const L = loop(cvs[0], () => {
      const p = P[0].begin(), [f, a, xr, yr] = q, H = h.v, s = H ? (f(a + H) - f(a)) / H : NaN; p.view(30, 14, p.w - 44, p.h - 56, xr, yr); p.axes({ xt: [-1, 0, 1, 2, 3].filter((v) => v <= xr[1]), xl: 't', zero: true, xf: (v) => fx(v, 0) }); p.fn(f, ...xr, C.x, 3);
      if (H) p.path([[-9, f(a) + s * (-9 - a)], [9, f(a) + s * (9 - a)]], C.v, 2.2); p.dot(p.X(a), p.Y(f(a)), 7, C.x); if (H) p.dot(p.X(a + H), p.Y(f(a + H)), 6, C.v);
      read.innerHTML = H ? `間隔 h = <b>${fx(H)}</b>　2点を結ぶ直線の傾き <b>${fx(s, 3)}</b>` : 'h = 0 では、2点が重なり、直線を決められない（0 ÷ 0）。0の手前で、行き先を読もう';
    }); L.draw();
  };
  const fac = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  TB.maclaurin = {
    sin: (n, x) => { let s = 0; for (let k = 1; k <= n; k += 2) s += (k % 4 === 1 ? 1 : -1) * x ** k / fac(k); return s; },
    cos: (n, x) => { let s = 0; for (let k = 0; k <= n; k += 2) s += (k % 4 ? -1 : 1) * x ** k / fac(k); return s; },
    exp: (n, x) => { let s = 0; for (let k = 0; k <= n; k++) s += x ** k / fac(k); return s; }, inv: (n, x) => { let s = 0; for (let k = 0; k <= n; k++) s += (-x) ** k; return s; }
  };
  S.taylorfit = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), D0 = { sin: [sin, [-7, 7], [-2.4, 2.4], 'sin x'], cos: [cos, [-7, 7], [-2.4, 2.4], 'cos x'], exp: [exp, [-3, 3], [-2, 10], 'e^x'], inv: [(x) => 1 / (1 + x), [-.9, 2.4], [-1.5, 4], '1/(1+x)'] }; let k = 'sin';
    picks(ctls, [['sin x', 'sin'], ['cos x', 'cos'], ['e の x 乗', 'exp'], ['1/(1+x)', 'inv']], (v) => { k = v; const i = $('input', x.el); i.min = D0[k][1][0]; i.max = D0[k][1][1]; x.v = k === 'inv' ? .5 : 2; L.draw(); });
    const n = slider(ctls, '多項式の次数', 0, 15, 1, 1, (v) => v + ' 次', () => L.draw()), x = slider(ctls, 'ずれを読む位置 x', -7, 7, .1, 2, (v) => fx(v, 1), () => L.draw());
    const L = loop(cvs[0], () => {
      const p = P[0].begin(), [f, xr, yr, nm] = D0[k], T = (u) => TB.maclaurin[k](n.v, u); p.view(34, 28, p.w - 46, p.h - 70, xr, yr); p.axes({ xt: k === 'inv' ? [0, 1, 2] : k === 'exp' ? [-3, -2, -1, 0, 1, 2, 3] : [-6, -4, -2, 0, 2, 4, 6], yt: k === 'exp' ? [0, 5, 10] : [-2, -1, 0, 1, 2], xl: 'x', zero: true, xf: (v) => fx(v, 0), yf: (v) => fx(v, 0) });
      p.fn(f, ...xr, C.ink, 5); p.fn(T, ...xr, C.volt, 2.5, [], 400); p.g.setLineDash([4, 4]); p.seg(p.X(x.v), p.vy, p.X(x.v), p.vy + p.vh, C.ink2); p.g.setLineDash([]); p.text(nm + '（太い線）', p.vx, 4, C.ink, 'left', 'top', '700'); p.text('多項式', p.vx + 130, 4, C.volt, 'left', 'top', '700');
      const d = abs(T(x.v) - f(x.v)); read.innerHTML = `x = ${fx(x.v, 1)} で、本当の値 <b>${fx(f(x.v), 5)}</b>、多項式の値 <b>${abs(T(x.v)) > 1e5 ? T(x.v).toExponential(2) : fx(T(x.v), 5)}</b>、ずれ <b>${d > 1e5 ? d.toExponential(2) : fx(d, 5)}</b>`;
    }); L.draw();
  };
  TB.rie = { f: (x) => .6 + x * x / 4, I: (x) => .6 * x + x ** 3 / 12, sum: (n, w) => { let s = 0; for (let i = 0; i < n; i++) s += TB.rie.f(4 * (i + w) / n) * 4 / n; return s; } };
  S.riemann = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); let w = 0; picks(ctls, [['左端の高さ', 0], ['真ん中の高さ', .5]], (v) => { w = v; L.draw(); }); const n = slider(ctls, '長方形の数', 0, 7, 1, 2, (v) => 2 ** v + ' 本', () => L.draw());
    const L = loop(cvs[0], () => {
      const p = P[0].begin(), { f, I, sum } = TB.rie, N = 2 ** n.v, g = p.g; p.view(34, 14, p.w - 46, p.h - 56, [0, 4], [0, 5]); for (let i = 0; i < N; i++) { const h = f(4 * (i + w) / N), X0 = p.X(4 * i / N), X1 = p.X(4 * (i + 1) / N); g.fillStyle = C.soft; g.fillRect(X0, p.Y(h), X1 - X0, p.Y(0) - p.Y(h)); g.strokeStyle = N > 40 ? C.rule : C.ink2; g.lineWidth = 1; g.strokeRect(X0, p.Y(h), X1 - X0, p.Y(0) - p.Y(h)); }
      p.axes({ xt: [0, 1, 2, 3, 4], yt: [0, 2, 4], xl: '時刻 t' }); p.fn(f, 0, 4, C.v, 3); const s = sum(N, w); read.innerHTML = `長方形の合計 <b>${fx(s, 4)}</b>　曲線の下の面積 ${fx(I(4), 4)}　ずれ <b>${fx(s - I(4), 4)}</b>`;
    }); L.draw();
  };
  S.slicer = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); let s = [-.4, .1]; const a = slider(ctls, '進む向き（東から左回り）', 0, 360, 5, 0, (v) => fx(v, 0) + '°', () => L.draw());
    const L = both(loop(cvs[0], () => {
      const p = P[0].begin(), z = min(p.w / 5.6, p.h / 3.7), W = z * 5.6, H = z * 3.7, { f, g } = TB.hills; p.view((p.w - W) / 2, (p.h - H) / 2, W, H, [-2.8, 2.8], [-1.85, 1.85]); contour(p, f, lev(-.4, 1.1, 14), (c) => (c > 0 ? C.ink2 : C.rule)); const q = a.v * PI / 180, u = [cos(q), sin(q)], G = g(...s), m = G[0] * u[0] + G[1] * u[1], X = p.X(s[0]), Y = p.Y(s[1]);
      p.seg(X - u[0] * 60, Y + u[1] * 60, X, Y, C.rule, 2); p.arrow(X, Y, X + u[0] * 60, Y - u[1] * 60, C.v, 3); p.dot(X, Y, 8, C.x);
      const b = P[1].begin(); b.view(20, 28, b.w - 34, b.h - 76, [-1, 1], [-.6, 1.3]); b.axes({ xt: [-1, 0, 1], xl: '進んだ距離', zero: 'both', xf: (v) => fx(v, 0) }); b.text('高さ', b.vx, 4, C.x, 'left', 'top', '700'); b.text('傾き', b.vx + 44, 4, C.v, 'left', 'top', '700'); b.fn((r) => f(s[0] + r * u[0], s[1] + r * u[1]), -1, 1, C.x, 2.8); b.path([[-1, f(...s) - m], [1, f(...s) + m]], C.v, 2); b.dot(b.X(0), b.Y(f(...s)), 6, C.x);
      read.innerHTML = `東への傾き <b>${fx(G[0])}</b>　北への傾き <b>${fx(G[1])}</b>　選んだ向きの傾き <b>${fx(m)}</b>　（いちばん急な傾き ${fx(Math.hypot(...G))}）`;
    }), cvs);
    drag(cvs[0], (x, y) => { const p = P[0]; s = [max(-2.6, min(2.6, -2.8 + (x - p.vx) / p.vw * 5.6)), max(-1.7, min(1.7, 1.85 - (y - p.vy) / p.vh * 3.7))]; L.draw(); }); L.draw();
  };
  S.jaccell = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '340px'; const r = slider(ctls, '一切れの内側の半径 r', .5, 3, .1, 1, (v) => fx(v, 1), () => L.draw()), d = slider(ctls, '刻み Δr = Δθ', .1, .8, .1, .6, (v) => fx(v, 1), () => L.draw());
    const L = loop(cvs[0], () => {
      const p = P[0].begin(), g = p.g, z = min(p.w / 7.9, p.h / 7.9), cx = p.w / 2, cy = p.h / 2, D = d.v; for (let i = D; i < 3.85; i += D) { g.strokeStyle = C.rule; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, i * z, 0, 7); g.stroke(); } for (let q = .35 - D * Math.floor(.35 / D); q < 2 * PI; q += D) p.seg(cx, cy, cx + 3.8 * z * cos(q), cy - 3.8 * z * sin(q), C.rule);
      g.fillStyle = C.x; g.globalAlpha = .55; g.beginPath(); g.arc(cx, cy, (r.v + D) * z, -.35 - D, -.35); g.arc(cx, cy, r.v * z, -.35, -.35 - D, true); g.fill(); g.globalAlpha = 1; p.seg(cx, cy, cx + r.v * z * cos(.35), cy - r.v * z * sin(.35), C.ink, 2); p.text('r', cx + r.v * z * .5, cy - r.v * z * .17 + 16, C.ink, 'center', 'middle', '700'); const S0 = ((r.v + D) ** 2 - r.v ** 2) / 2 * D, S1 = r.v * D * D;
      read.innerHTML = `一切れの本当の面積 <b>${fx(S0, 4)}</b>　r Δr Δθ = <b>${fx(S1, 4)}</b>　ずれの割合 <b>${fx((S0 / S1 - 1) * 100, 1)}%</b>`;
    }); L.draw();
  };

  /* ===== 数学編 線形代数 ===== */
  S.heroCross = (cv) => heroRun(cv, (p, t) => { const z = min(p.w / 8.4, p.h / 6.6), cx = p.w * .42, cy = p.h * .6, a = [3, .4], q = .75 * t, b = [2.2 * cos(q), 2.2 * sin(q)], g = p.g, s = a[0] * b[1] - a[1] * b[0], at = (v) => [cx + v[0] * z, cy - v[1] * z]; g.fillStyle = s > 0 ? '#ffb27a66' : '#ffffff33'; g.beginPath(); [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b].forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...at(v))); g.fill(); p.arrow(cx, cy, ...at(a), '#ffffff', 4); p.arrow(cx, cy, ...at(b), '#ffb27a', 4); p.dot(cx, cy, 6, '#e8502f', '#fff'); }, .9);
  const gridOf = (p, M, cx, cy, z, c1, c2, w = 1.2, n = 9) => { const at = (x, y) => [cx + z * (M[0] * x + M[1] * y), cy - z * (M[2] * x + M[3] * y)]; for (let i = -n; i <= n; i++) { p.seg(...at(i, -n), ...at(i, n), i ? c1 : c2, w); p.seg(...at(-n, i), ...at(n, i), i ? c1 : c2, w); } return at; };
  S.heroLinear = (cv) => heroRun(cv, (p, t) => { const K = [[1, 0, 0, 1], [.87, -.5, .5, .87], [1.5, 0, 0, .7], [1, .8, 0, 1], [1.2, .5, .5, 1.2]], u = t / 2.2, i = Math.floor(u) % 5, s = min(1, (u % 1) * 1.8), e = s * s * (3 - 2 * s), M = K[i].map((v, j) => v + (K[(i + 1) % 5][j] - v) * e), z = min(p.w, p.h) / 6.4, cx = p.w / 2, cy = p.h / 2, at = gridOf(p, M, cx, cy, z, '#ffffff55', '#ffffffaa', 1.3, 12), g = p.g; g.fillStyle = '#ffb27a55'; g.beginPath(); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((v, k) => g[k ? 'lineTo' : 'moveTo'](...at(...v))); g.fill(); p.arrow(cx, cy, ...at(1, 0), '#ffffff', 4); p.arrow(cx, cy, ...at(0, 1), '#ffb27a', 4); p.dot(cx, cy, 6, '#e8502f', '#fff'); }, 5);
  S.dotcross = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '340px'; let a = [4, 0], b = [2, 2.5], grab = 0; buttons(ctls, [['垂直にする', () => { b = [-.625 * a[1], .625 * a[0]]; L.draw(); }], ['平行にする', () => { b = [.5 * a[0], .5 * a[1]]; L.draw(); }], ['はじめに戻す', () => { a = [4, 0]; b = [2, 2.5]; L.draw(); }]]);
    const geo = (p) => ({ z: min(p.w / 12, p.h / 9), cx: p.w / 2, cy: p.h / 2 });
    const L = loop(cvs[0], () => {
      const p = P[0].begin(), { z, cx, cy } = geo(p), g = p.g, at = (v) => [cx + v[0] * z, cy - v[1] * z]; for (let i = -8; i <= 8; i++) { p.seg(cx + i * z, 0, cx + i * z, p.h, C.grid); p.seg(0, cy + i * z, p.w, cy + i * z, C.grid); }
      const d = a[0] * b[0] + a[1] * b[1], c = a[0] * b[1] - a[1] * b[0], m = a[0] ** 2 + a[1] ** 2, f = [a[0] * d / m, a[1] * d / m]; g.fillStyle = C.a; g.globalAlpha = .18; g.beginPath(); [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b].forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...at(v))); g.fill(); g.globalAlpha = .4; p.seg(cx, cy, ...at(f), C.volt, 10); g.globalAlpha = 1; g.setLineDash([4, 4]); p.seg(...at(b), ...at(f), C.ink2, 1.3); g.setLineDash([]);
      p.arrow(cx, cy, ...at(a), C.x, 3.5); p.arrow(cx, cy, ...at(b), C.v, 3.5); p.dot(...at(a), 8, C.x); p.dot(...at(b), 8, C.v); p.text('a', at(a)[0] + 12, at(a)[1] - 8, C.x, 'left', 'middle', '700'); p.text('b', at(b)[0] + 12, at(b)[1] - 8, C.v, 'left', 'middle', '700');
      read.innerHTML = `内積 a・b = <b>${fx(d)}</b>　外積の大きさ（面積） = <b>${fx(abs(c))}</b>${abs(c) < .005 ? '' : `（向きは${c > 0 ? '画面の手前' : '画面の奥'}）`}　間の角 ${fx(atan2(abs(c), d) * 180 / PI, 0)}°`;
    });
    drag(cvs[0], (x, y, ty) => { const { z, cx, cy } = geo(P[0]), v = [max(-5.6, min(5.6, (x - cx) / z)), max(-4.2, min(4.2, (cy - y) / z))].map((q) => Math.round(q * 4) / 4); if (ty === 'pointerdown') grab = Math.hypot(v[0] - a[0], v[1] - a[1]) < Math.hypot(v[0] - b[0], v[1] - b[1]) ? 1 : 2; if (Math.hypot(...v) < .5) return; if (grab === 1) a = v; else b = v; L.draw(); }); L.draw();
  };
  /* 行列のはたらき。data-view="det" … 面積の倍率を読む　"eig" … 矢印を回して、向きの変わらない所を探す */
  S.linmap = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), view = fig.dataset.view; cvs[0].style.height = '360px'; let M = view === 'eig' ? [2, 1, 1, 2] : [1, 0, 0, 1], q = 20, grab = 0; const geo = (p) => ({ z: min(p.w, p.h) / (view === 'eig' ? 7.4 : 6.6), cx: p.w / 2, cy: p.h / 2 });
    let sl; if (view === 'eig') { picks(ctls, [['対称', [2, 1, 1, 2]], ['ずらし', [1, 1, 0, 1]], ['回転', [.5, -.87, .87, .5]]], (m) => { M = m; L.draw(); }); sl = slider(ctls, 'x の向き', 0, 360, 1, q, (v) => fx(v, 0) + '°', () => { q = sl.v; L.draw(); }); }
    else buttons(ctls, [['もとに戻す', () => { M = [1, 0, 0, 1]; L.draw(); }], ['横だけ2倍', () => { M = [2, 0, 0, 1]; L.draw(); }], ['ずらし', () => { M = [1, 1, 0, 1]; L.draw(); }]]);
    const Fp = [[0, 0], [.3, 0], [.3, .45], [.7, .45], [.7, .7], [.3, .7], [.3, 1], [1, 1], [1, 1.3], [0, 1.3]];
    const L = loop(cvs[0], () => {
      const p = P[0].begin(), { z, cx, cy } = geo(p), g = p.g; if (view !== 'eig') gridOf(p, [1, 0, 0, 1], cx, cy, z, C.grid, C.rule); const at = view === 'eig' ? (x, y) => [cx + z * x, cy - z * y] : gridOf(p, M, cx, cy, z, C.rule, C.ink2, 1.2, 7), det = M[0] * M[3] - M[1] * M[2];
      if (view === 'eig') {
        p.seg(0, cy, p.w, cy, C.rule); p.seg(cx, 0, cx, p.h, C.rule); g.strokeStyle = C.rule; g.beginPath(); g.arc(cx, cy, z, 0, 7); g.stroke(); const r = q * PI / 180, x = [cos(r), sin(r)], y = [M[0] * x[0] + M[1] * x[1], M[2] * x[0] + M[3] * x[1]], s = x[0] * y[1] - x[1] * y[0], d = x[0] * y[0] + x[1] * y[1], ok = abs(s) < .02 * Math.hypot(...y);
        p.arrow(cx, cy, ...at(...y), ok ? C.volt : C.v, 3); p.arrow(cx, cy, ...at(...x), C.x, 5); p.dot(...at(...x), 8, C.x); read.innerHTML = `A = (${M.slice(0, 2).map((v) => fx(v, 1)).join(', ')} ； ${M.slice(2).map((v) => fx(v, 1)).join(', ')})　x と Ax の間の角 <b>${fx(atan2(abs(s), d) * 180 / PI, 0)}°</b>${ok ? `　<b>一直線に並んだ。倍率は ${fx(d)}</b>` : ''}`;
      } else {
        g.fillStyle = C.a; g.globalAlpha = .3; g.beginPath(); (view === 'det' ? [[0, 0], [1, 0], [1, 1], [0, 1]] : Fp).forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...at(...v))); g.closePath(); g.fill(); g.globalAlpha = 1; p.arrow(cx, cy, ...at(1, 0), C.x, 4); p.arrow(cx, cy, ...at(0, 1), C.v, 4); p.dot(...at(1, 0), 8, C.x); p.dot(...at(0, 1), 8, C.v);
        read.innerHTML = view === 'det' ? `行列式 ad − bc = <b>${fx(det)}</b>　図形の面積は、もとの <b>${fx(abs(det))}</b> 倍${abs(det) < .005 ? '（つぶれた）' : det < 0 ? '（裏返っている）' : ''}` : `青い矢印の行き先 <b>(${fx(M[0], 1)}, ${fx(M[2], 1)})</b>　橙の矢印の行き先 <b>(${fx(M[1], 1)}, ${fx(M[3], 1)})</b>${abs(det) < .005 ? '　平面が、線につぶれた' : ''}`;
      }
    });
    drag(cvs[0], (x, y, ty) => { const { z, cx, cy } = geo(P[0]), v = [(x - cx) / z, (cy - y) / z]; if (view === 'eig') { q = Math.round((atan2(v[1], v[0]) * 180 / PI + 360) % 360); sl.v = q; } else { const w = v.map((u) => Math.round(max(-3, min(3, u)) * 10) / 10); if (ty === 'pointerdown') grab = Math.hypot(v[0] - M[0], v[1] - M[2]) < Math.hypot(v[0] - M[1], v[1] - M[3]) ? 0 : 1; M = [...M]; M[grab] = w[0]; M[2 + grab] = w[1]; } L.draw(); }); L.draw();
  };
  TB.rot = (ax, t) => { const c = cos(t), s = sin(t); return ax === 'x' ? [1, 0, 0, 0, c, -s, 0, s, c] : ax === 'y' ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; };
  TB.mul = (A, B) => A.map((_, k) => { const i = Math.floor(k / 3), j = k % 3; return A[3 * i] * B[j] + A[3 * i + 1] * B[3 + j] + A[3 * i + 2] * B[6 + j]; });
  /* 斜めから見た本。x は右、y は奥、z は上 */
  const drawBook = (p, cx, cy, z, R) => {
    const V = [], a = .42, e = .42, pr = (v) => { const X = v[0] * cos(a) + v[1] * sin(a), Y = -v[0] * sin(a) + v[1] * cos(a); return [cx + z * X, cy - z * (v[2] * cos(e) + Y * sin(e)), Y * cos(e) - v[2] * sin(e)]; }, ap = (v) => [0, 3, 6].map((i) => R[i] * v[0] + R[i + 1] * v[1] + R[i + 2] * v[2]), g = p.g;
    for (const [n, q] of [['右', [1.9, 0, 0]], ['奥', [0, 1.9, 0]], ['上', [0, 0, 1.9]]]) { const [x, y] = pr(q); p.seg(cx, cy, x, y, C.rule, 1.4); p.text(n, x, y - 4, C.ink2, 'center', 'bottom'); }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) V.push([sx * .75, sy * 1.05, sz * .2]);
    for (const [ix, col] of [[[0, 1, 3, 2], C.ink2], [[4, 5, 7, 6], C.rule], [[0, 1, 5, 4], C.rule], [[2, 3, 7, 6], C.rule], [[0, 2, 6, 4], C.soft], [[1, 3, 7, 5], C.x]].map(([ix, col]) => [ix.map((i) => pr(ap(V[i]))), col]).sort((A, B) => B[0].reduce((s, v) => s + v[2], 0) - A[0].reduce((s, v) => s + v[2], 0))) { g.beginPath(); ix.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](v[0], v[1])); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.4; g.stroke(); }
    const n = pr(ap([0, 0, 1])), o = pr([0, 0, 0]); if (n[2] < o[2]) { const l = [[-.5, .65, .2], [.5, .65, .2], [-.5, .3, .2], [.2, .3, .2]].map((v) => pr(ap(v))); p.seg(l[0][0], l[0][1], l[1][0], l[1][1], C.raise, 4); p.seg(l[2][0], l[2][1], l[3][0], l[3][1], C.raise, 4); }
  };
  S.bookturn = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2, false); fig.querySelector('.stage').style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))'; for (const c of cvs) c.style.height = '240px'; const I = [1, 0, 0, 0, 1, 0, 0, 0, 1], N = { x: '左右の軸', z: '上下の軸' }; let R = [I, I], H = [[], []], an = null;
    const go = (k, ax) => { if (an) end(); an = { k, ax, t: 0 }; if (calm) { end(); L.draw(); } else L.set(true); info(); }, end = () => { R[an.k] = TB.mul(TB.rot(an.ax, PI / 2), R[an.k]); H[an.k].push(N[an.ax]); an = null; info(); };
    const info = () => { read.innerHTML = [0, 1].map((k) => `本${k + 1}：${H[k].length ? H[k].slice(-4).join(' → ') : 'まだ回していない'}`).join('　') + (H[0].length + H[1].length && !an ? `　二つの向きは、<b>${R[0].every((v, i) => abs(v - R[1][i]) < 1e-6) ? '同じ' : '違う'}</b>` : ''); };
    buttons(ctls, [['本1：左右の軸で回す', () => go(0, 'x')], ['本1：上下の軸で回す', () => go(0, 'z')]]); buttons(ctls, [['本2：左右の軸で回す', () => go(1, 'x')], ['本2：上下の軸で回す', () => go(1, 'z')]]); buttons(ctls, [['はじめの向きに戻す', () => { an = null; R = [I, I]; H = [[], []]; info(); L.draw(); }]]);
    const L = loop(cvs[0], (dt) => { if (an) { an.t += dt * 1.6; if (an.t >= 1) end(); } [0, 1].forEach((k) => { const p = P[k].begin(); if (!p.w) return; drawBook(p, p.w / 2, p.h * .56, min(p.w / 4.2, p.h / 4.2), an && an.k === k ? TB.mul(TB.rot(an.ax, an.t * PI / 2), R[k]) : R[k]); p.text('本' + (k + 1), 8, 6, C.ink, 'left', 'top', '700'); }); }, false); both(L, cvs); info(); L.draw();
  };

  /* ===== 数学編 常微分方程式 ===== */
  const rk = (f, y, h) => { const n = (a, b, s) => a.map((v, i) => v + s * b[i]), a = f(y), b = f(n(y, a, h / 2)), c = f(n(y, b, h / 2)), d = f(n(y, c, h)); return y.map((v, i) => v + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); };
  S.heroField = (cv) => { const F = ([x, y]) => [y, -sin(x) - .12 * y], N = []; for (let i = 0; i < 26; i++) N.push({ s: [-3 + 6 * ((i * .618) % 1), -2 + 4 * ((i * .414 + .3) % 1)], a: (i * .37) % 1 * 6 }); heroRun(cv, (p, t) => { p.view(0, 0, p.w, p.h, [-3.4, 3.4], [-2.2, 2.2]); for (let i = 0; i < 18; i++) for (let j = 0; j < 11; j++) { const s = [-3.2 + 6.4 * i / 17, -2 + 4 * j / 10], [u, v] = F(s), dx = u * p.vw / 6.8, dy = -v * p.vh / 4.4, m = Math.hypot(dx, dy) || 1, X = p.X(s[0]), Y = p.Y(s[1]); p.seg(X - dx / m * 8, Y - dy / m * 8, X + dx / m * 8, Y + dy / m * 8, '#ffffff66', 1.6); } N.forEach((q, i) => { q.a += .016; if (q.a > 7 || abs(q.s[0]) > 3.6) { q.a = 0; q.s = [-3 + 6 * ((i * .618 + t * .13) % 1), -2 + 4 * ((i * .414 + t * .29) % 1)]; } q.s = rk(F, q.s, .02); p.dot(p.X(q.s[0]), p.Y(q.s[1]), i ? 4.5 : 9, i ? '#ffb27a' : '#e8502f', '#ffffff'); }); }, 1); };
  TB.odes = { cool: { f: (t, x) => -x, yr: [-2, 2], s: 1.6 }, grow: { f: (t, x) => x * (1 - x), yr: [-1, 2], s: .1 }, chase: { f: (t, x) => 2 * cos(2 * t) - x, yr: [-2, 2], s: -1.5 } };
  S.dirfield = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '340px'; let q = TB.odes.cool, s = [0, 1.6], step = false; picks(ctls, [['冷める', 'cool'], ['増えて頭打ち', 'grow'], ['揺れる相手を追う', 'chase']], (k) => { q = TB.odes[k]; s = [0, q.s]; L.draw(); });
    const h = slider(ctls, '一歩の間隔 h', .1, 1.5, .1, .8, (v) => fx(v, 1), () => L.draw()), [b] = buttons(ctls, [['一歩ずつ進んでみる', () => { step = !step; b.setAttribute('aria-pressed', step); L.draw(); }]]); b.setAttribute('aria-pressed', 'false');
    const walk = (f, s, H, end) => { const o = [[...s]]; let [t, x] = s; while (t < end - 1e-9 && abs(x) < 20) { const k = min(H, end - t); x += k * f(t, x); t += k; o.push([t, x]); } return o; }, sol = (f, s, end) => { const o = [[...s]]; let y = [...s]; const n = 300, k = (end - s[0]) / n; for (let i = 0; i < n && abs(y[1]) < 20; i++) { y = rk(([t, x]) => [1, f(t, x)], y, k); o.push(y); } return o; };
    const L = loop(cvs[0], () => {
      const p = P[0].begin(); p.view(30, 12, p.w - 42, p.h - 54, [0, 6], q.yr); p.axes({ xt: [0, 1, 2, 3, 4, 5, 6], yt: [q.yr[0], 0, 1, q.yr[1]], xl: '時刻 t', zero: true, yf: (v) => fx(v, 0) }); const nx = max(8, Math.round(p.vw / 30)), ny = Math.round(p.vh / 24); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const t = 6 * i / nx, x = q.yr[0] + (q.yr[1] - q.yr[0]) * j / ny, dx = p.vw / 6, dy = -q.f(t, x) * p.vh / (q.yr[1] - q.yr[0]), m = Math.hypot(dx, dy), X = p.X(t), Y = p.Y(x); p.seg(X - dx / m * 8, Y - dy / m * 8, X + dx / m * 8, Y + dy / m * 8, C.ink2, 1.2); }
      const o = sol(q.f, s, 6), e = o.at(-1); p.path(o, C.x, 3.2); if (s[0] > .05) p.path(sol(q.f, s, 0), C.x, 1.6, [5, 5]); const w = walk(q.f, s, h.v, 6); if (step) { p.path(w, C.v, 2.2); for (const [t, x] of w) p.dot(p.X(t), p.Y(x), 3.5, C.v); } p.dot(p.X(s[0]), p.Y(s[1]), 7, C.x);
      read.innerHTML = `出発点 t = <b>${fx(s[0], 1)}</b>、x = <b>${fx(s[1])}</b>　t = 6 での値 <b>${abs(e[1]) >= 20 ? '図の外' : fx(e[1])}</b>${step ? `　一歩ずつでは <b>${abs(w.at(-1)[1]) >= 20 ? '図の外' : fx(w.at(-1)[1])}</b>` : ''}`;
    });
    drag(cvs[0], (x, y) => { const p = P[0]; s = [max(0, min(5.5, (x - p.vx) / p.vw * 6)), max(q.yr[0], min(q.yr[1], q.yr[1] - (y - p.vy) / p.vh * (q.yr[1] - q.yr[0])))]; if (abs(s[1]) < .02) s[1] = 0; L.draw(); }); L.draw();
  };
  TB.lag = (tau, u0, t) => { const w = 1, A = 1 / sqrt(1 + w * w * tau * tau), f = Math.atan(w * tau); return A * cos(w * t - f) + (u0 - A * cos(f)) * exp(-t / tau); };
  S.lagfollow = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1), tau = slider(ctls, '時定数 τ', .1, 5, .1, 1, (v) => fx(v, 1), () => L.draw()), u0 = slider(ctls, 'はじめの温度', -1.5, 1.5, .1, 1.5, (v) => fx(v, 1), () => L.draw());
    const L = loop(cvs[0], () => { const p = P[0].begin(), T = tau.v; p.view(34, 28, p.w - 46, p.h - 72, [0, 25], [-1.6, 1.6]); p.axes({ xt: [0, 5, 10, 15, 20, 25], yt: [-1, 0, 1], xl: '時刻 t', zero: true, yf: (v) => fx(v, 0) }); p.fn(cos, 0, 25, C.ink2, 1.8, [6, 5]); p.fn((t) => TB.lag(T, u0.v, t), 0, 25, C.x, 3); p.text('外の温度（破線）', p.vx, 4, C.ink2, 'left', 'top', '700'); p.text('追う温度', p.vx + 130, 4, C.x, 'left', 'top', '700'); read.innerHTML = `落ち着いた後の揺れの大きさは、外の <b>${fx(1 / sqrt(1 + T * T))}</b> 倍　山の遅れ <b>${fx(Math.atan(T) / 2 / PI)}</b> 周期`; }); L.draw();
  };
  S.traceplane = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); for (const c of cvs) c.style.height = '320px'; let T = -.6, D = 1.4; picks(ctls, [['渦', [-.6, 1.4]], ['中心', [0, 1.4]], ['結節点', [-2.4, 1]], ['峠', [-.3, -1]]], (v) => { [T, D] = v; L.draw(); });
    const L = both(loop(cvs[0], () => {
      const a = P[0].begin(); a.view(14, 26, a.w - 28, a.h - 40, [-3, 3], [-2, 3]); a.g.fillStyle = C.soft; a.g.fillRect(a.vx, a.vy, a.X(0) - a.vx, a.Y(0) - a.vy); for (const v of [-2, -1, 1, 2]) a.seg(a.X(v), a.vy, a.X(v), a.vy + a.vh, C.grid); for (const v of [-1, 1, 2]) a.seg(a.vx, a.Y(v), a.vx + a.vw, a.Y(v), C.grid); a.axes({ zero: 'both' }); a.fn((v) => v * v / 4, -3, 3, C.ink2, 1.8, [6, 4]);
      a.text('トレース T（横）と行列式 D（縦）', a.vx, 4, C.ink, 'left', 'top', '700'); a.text('回りながら近づく', a.X(-.15), a.Y(2.6), C.ink2, 'right', 'middle'); a.text('回りながら離れる', a.X(.15), a.Y(2.6), C.ink2, 'left', 'middle'); a.text('峠', a.X(0) + 14, a.Y(-1.2), C.ink2, 'left', 'middle'); a.dot(a.X(T), a.Y(D), 9, C.volt);
      const b = P[1].begin(), F = ([x, y]) => [y, -D * x + T * y]; b.view(8, 26, b.w - 16, b.h - 34, [-2, 2], [-2.4, 2.4]); b.axes({ zero: 'both' }); b.text('流れ', b.vx, 4, C.x, 'left', 'top', '700'); const st = []; for (let i = 0; i < 12; i++) st.push([1.95 * cos(i * PI / 6 + .13), 2.3 * sin(i * PI / 6 + .13)]);
      for (const s0 of T < 0 || D < 0 || !T ? st.map((s, i) => (T ? s : [s[0] * (i % 6 + 1) / 6, s[1] * (i % 6 + 1) / 6])) : st.map((s) => [s[0] * .06, s[1] * .06])) for (const dir of D < 0 || !T ? [1, -1] : [1]) { const o = [s0]; let s = s0; for (let i = 0; i < 700; i++) { s = rk(F, s, .02 * dir); if (Math.hypot(...s) > 6 || Math.hypot(...s) < .01) break; o.push(s); } b.path(o, C.x, 1.6); if (dir > 0) { const k = Math.floor(min(o.length - 2, T > 0 && D > 0 ? o.length * .7 : 22)), u = o[max(0, k)], v = o[max(0, k) + 1]; if (u && v && abs(u[0]) < 1.9 && abs(u[1]) < 2.3) { const X = b.X(u[0]), Y = b.Y(u[1]), q = atan2(b.Y(v[1]) - Y, b.X(v[0]) - X); b.arrow(X, Y, X + 9 * cos(q), Y + 9 * sin(q), C.x, 1.6); } } }
      b.dot(b.X(0), b.Y(0), 5, C.ink); const d = T * T - 4 * D, w = abs(D) < .03 ? '境目（D = 0）' : D < 0 ? '峠' : abs(T) < .03 ? '中心' : (abs(d) < .06 ? '固有値が重なる境目' : d > 0 ? '結節点' : '渦状点') + (T < 0 ? '（近づく）' : '（離れる）');
      read.innerHTML = `T = <b>${fx(T)}</b>　D = <b>${fx(D)}</b>　固有値 <b>${d >= 0 ? `${fx((T + sqrt(d)) / 2)} と ${fx((T - sqrt(d)) / 2)}` : `${fx(T / 2)} ± ${fx(sqrt(-d) / 2)}i`}</b>　種類 <b>${w}</b>`;
    }), cvs);
    drag(cvs[0], (x, y) => { const p = P[0]; T = max(-2.9, min(2.9, -3 + (x - p.vx) / p.vw * 6)); D = max(-1.9, min(2.9, 3 - (y - p.vy) / p.vh * 5)); if (abs(T) < .08) T = 0; L.draw(); }); L.draw();
  };
  TB.logi = { it: (r, x, n) => { for (let i = 0; i < n; i++) x = r * x * (1 - x); return x; }, lya: (r, n = 4000) => { let x = TB.logi.it(r, .3, 500), s = 0; for (let i = 0; i < n; i++) { s += Math.log(max(1e-12, abs(r * (1 - 2 * x)))); x = r * x * (1 - x); } return s / n; } };
  S.logistic = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2, false); fig.querySelector('.stage').style.gridTemplateColumns = 'repeat(auto-fit,minmax(min(100%,300px),1fr))'; for (const c of cvs) c.style.height = '320px'; let bif = null; const r = slider(ctls, '増える力 r', 1, 4, .01, 2.8, (v) => fx(v), () => L.draw()), x0 = slider(ctls, 'はじめの値', .05, .95, .05, .2, (v) => fx(v), () => L.draw());
    const L = both(loop(cvs[0], () => {
      const a = P[0].begin(), R = r.v, f = (x) => R * x * (1 - x), I = TB.logi; a.view(30, 12, a.w - 42, a.h - 52, [0, 1], [0, 1]); a.axes({ xt: [0, .5, 1], yt: [0, .5, 1], xl: '今年の数' }); a.path([[0, 0], [1, 1]], C.ink2, 1.4); a.fn(f, 0, 1, C.ink, 2.6); let x = x0.v; const o = [[x, 0]]; for (let i = 0; i < 40; i++) { const y = f(x); o.push([x, y], [y, y]); x = y; } a.path(o, C.rule, 1.3); x = I.it(R, x0.v, 3000); const e = [[x, x]], V = [x]; for (let i = 0; i < 64; i++) { const y = f(x); e.push([x, y], [y, y]); x = y; V.push(y); } a.path(e, C.volt, 1.8); a.dot(a.X(x0.v), a.Y(0), 6, C.x);
      const b = P[1].begin(); b.view(30, 12, b.w - 42, b.h - 52, [2.6, 4], [0, 1]); b.axes({ xt: [3, 3.5, 4], yt: [0, .5, 1], xl: '増える力 r', xf: (v) => fx(v, 1) }); if (!bif) { bif = []; for (let i = 0; i <= 420; i++) { const q = 2.6 + 1.4 * i / 420; let y = I.it(q, .3, 600); for (let k = 0; k < 110; k++) { y = q * y * (1 - y); bif.push([q, y]); } } } b.g.fillStyle = C.ink; b.g.globalAlpha = .4; for (const [q, y] of bif) b.g.fillRect(b.X(q), b.Y(y), 1.1, 1.1); b.g.globalAlpha = 1; if (R >= 2.6) b.seg(b.X(R), b.vy, b.X(R), b.vy + b.vh, C.volt, 1.8);
      let per = 0; for (const n of [1, 2, 3, 4, 5, 6, 8, 16, 32]) if (!per && V.slice(0, 32).every((v, i) => abs(v - V[i + n]) < 1e-4)) per = n; read.innerHTML = `長い年月の後：<b>${per === 1 ? `一つの値 ${fx(V[0], 3)} に落ち着く` : per ? `${per}個の値をくり返す` : '同じ値に戻らない'}</b>　差の広がり方（1年ごとの指数） <b>${fx(I.lya(R))}</b>`;
    }), cvs); L.draw();
  };

  /* ===== 数学編 勾配・複素数・変分法・群・波と拡散 ===== */
  S.heroEnvelope = (cv) => heroRun(cv, (p, t) => { p.view(0, 0, p.w, p.h, [-3, 3], [-1.6, 2.6]); const u = 2.2 * sin(.5 * t), T = (a) => [[-3, -.5 * a * a - 3 * a - .7], [3, -.5 * a * a + 3 * a - .7]]; for (let a = -3; a <= 3.01; a += .25) p.path(T(a), '#ffffff55', 1.4); p.path(T(u), '#ffb27a', 3.6); p.dot(p.X(u), p.Y(u * u / 2 - .7), 9, '#e8502f', '#fff'); }, 1);
  S.heroSnow = (cv) => heroRun(cv, (p, t) => { const g = p.g, R = min(p.w, p.h) * .46, u = t / 2.6, k = Math.floor(u), s = min(1, (u % 1) * 2), a = (k + s * s * (3 - 2 * s)) * PI / 3; g.save(); g.translate(p.w / 2, p.h / 2); g.rotate(a); g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * PI / 3); p.seg(0, 0, 0, -R, '#ffffff', 4); for (const [q, l] of [[.36, .2], [.58, .28], [.8, .15]]) for (const m of [-1, 1]) p.seg(0, -R * q, m * R * l * .87, -R * (q + l * .5), '#ffffff', 3); p.seg(0, -R * .2, R * .173, -R * .1, '#ffffff99', 2.5); g.restore(); } p.dot(0, -R, 10, '#e8502f', '#fff'); g.restore(); }, 0);
  TB.bump = (x) => abs(x) < 1 ? (1 + cos(PI * x)) / 2 : 0;
  S.heroPulse = (cv) => heroRun(cv, (p, t) => { const f = (x) => { const y = ((x % 2) + 2) % 2; return y < 1 ? TB.bump((y - .3) / .13) + .6 * TB.bump((y - .72) / .1) : -TB.bump((1.7 - y) / .13) - .6 * TB.bump((1.28 - y) / .1); }, u = (x) => f(x - .16 * t) + f(x + .16 * t); p.view(14, 10, p.w - 28, p.h - 20, [0, 1], [-2.1, 2.1]); p.seg(p.X(0), p.Y(0), p.X(1), p.Y(0), '#ffffff44', 1.5); p.fn((x) => f(x - .16 * t), 0, 1, '#ffffff66', 1.6, [5, 5]); p.fn((x) => f(x + .16 * t), 0, 1, '#ffffff66', 1.6, [5, 5]); p.fn(u, 0, 1, '#ffb27a', 4); for (const x of [0, 1]) p.dot(p.X(x), p.Y(0), 9, '#e8502f', '#fff'); }, .9);
  S.gradmap = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '340px'; let s = [-.35, .1]; const a = slider(ctls, '進む向き', 0, 360, 5, 60, (v) => fx(v, 0) + '°', () => L.draw()); buttons(ctls, [['橙の矢印と同じ向き', () => turn(0)], ['垂直な向き', () => turn(90)]]); const turn = (d) => { const [u, v] = TB.hills.g(...s); a.v = (Math.round(atan2(v, u) * 180 / PI + d) + 720) % 360; L.draw(); };
    const geo = (p) => { const z = min(p.w / 5.2, p.h / 3.6), w = z * 5.2, h = z * 3.6; p.view((p.w - w) / 2, (p.h - h) / 2, w, h, [-2.6, 2.6], [-1.8, 1.8]); return z; };
    const L = loop(cvs[0], () => { const p = P[0].begin(), z = geo(p), [u, v] = TB.hills.g(...s), q = a.v * PI / 180, X = p.X(s[0]), Y = p.Y(s[1]), k = z * .62; contour(p, TB.hills.f, lev(-.4, 1.1, 16), C.ink2, 1.1); p.text('山', p.X(-1.1), p.Y(.5), C.ink, 'center', 'middle', '700'); p.text('山', p.X(1.2), p.Y(-.55), C.ink, 'center', 'middle', '700'); p.text('谷', p.X(.9), p.Y(1.3), C.ink, 'center', 'middle', '700'); if (Math.hypot(u, v) > .02) p.arrow(X, Y, X + k * u, Y - k * v, C.v, 3.4); p.arrow(X, Y, X + 46 * cos(q), Y - 46 * sin(q), C.x, 3); p.dot(X, Y, 7, C.ink); read.innerHTML = `勾配 <b>(${fx(u)}, ${fx(v)})</b>　長さ <b>${fx(Math.hypot(u, v))}</b>　青い矢印の向きの傾き <b>${fx(u * cos(q) + v * sin(q))}</b>`; });
    drag(cvs[0], (x, y) => { const p = P[0]; geo(p); s = [max(-2.5, min(2.5, -2.6 + (x - p.vx) / p.vw * 5.2)), max(-1.7, min(1.7, 1.8 - (y - p.vy) / p.vh * 3.6))]; L.draw(); }); L.draw();
  };
  S.cmul = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '360px'; let z = [1.5, .6], w = [.6, 1], hold = 0; buttons(ctls, [['w = i にする', () => { w = [0, 1]; L.draw(); }], ['w を長さ1にする', () => { const m = Math.hypot(...w) || 1; w = [w[0] / m, w[1] / m]; L.draw(); }], ['w を z と対称に', () => { w = [z[0], -z[1]]; L.draw(); }]]);
    const geo = (p) => { const k = min(p.w / 7, p.h / 6); return { k, X: (x) => p.w / 2 + k * x, Y: (y) => p.h / 2 - k * y }; }, ang = (q) => fx(atan2(q[1], q[0]) * 180 / PI, 0) + '°';
    const L = loop(cvs[0], () => { const p = P[0].begin(), { k, X, Y } = geo(p), g = p.g, r = [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]]; for (let i = -6; i <= 6; i++) { p.seg(X(i), 0, X(i), p.h, C.grid); p.seg(0, Y(i), p.w, Y(i), C.grid); } p.seg(0, Y(0), p.w, Y(0), C.ink2, 1.2); p.seg(X(0), 0, X(0), p.h, C.ink2, 1.2); p.text('実軸', p.w - 6, Y(0) - 6, C.ink2, 'right', 'bottom'); p.text('虚軸', X(0) + 6, 4, C.ink2, 'left', 'top'); g.strokeStyle = C.rule; g.lineWidth = 1.5; g.beginPath(); g.arc(X(0), Y(0), k, 0, 7); g.stroke();
      const tri = (a, b, c) => { g.globalAlpha = .18; g.fillStyle = c; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.closePath(); g.fill(); g.globalAlpha = 1; g.strokeStyle = c; g.lineWidth = 1.8; g.stroke(); }; tri([1, 0], z, C.x); tri(w, r, C.volt); p.dot(X(1), Y(0), 4, C.ink); p.text('1', X(1), Y(0) + 7, C.ink, 'center', 'top', '700'); for (const [q, c, n] of [[z, C.x, 'z'], [w, C.v, 'w'], [r, C.volt, 'zw']]) { p.dot(X(q[0]), Y(q[1]), 8, c); p.text(n, X(q[0]) + 12, Y(q[1]) - 8, c, 'left', 'bottom', '700'); }
      read.innerHTML = `z：長さ <b>${fx(Math.hypot(...z))}</b>、角 <b>${ang(z)}</b>　w：長さ <b>${fx(Math.hypot(...w))}</b>、角 <b>${ang(w)}</b>　zw：長さ <b>${fx(Math.hypot(...r))}</b>、角 <b>${ang(r)}</b>`; });
    drag(cvs[0], (x, y, e) => { const { k, X, Y } = geo(P[0]), d = (q) => Math.hypot(x - X(q[0]), y - Y(q[1])); if (!hold || e === 'pointerdown') hold = d(z) < d(w) ? 1 : 2; const m = [(x - P[0].w / 2) / k, (P[0].h / 2 - y) / k], l = Math.hypot(...m), q = l > 2 ? [m[0] * 2 / l, m[1] * 2 / l] : m; if (hold === 1) z = q; else w = q; L.draw(); }, () => { hold = 0; }); L.draw();
  };
  /* 滑り台：高さの差 1 m、横 π/2 m。経過時刻の表を作り、玉の位置を求める */
  TB.slide = (f, n = 4000) => { const o = [[0, 0, 0]]; let t = 0, [x0, y0] = f(0); for (let i = 1; i <= n; i++) { const [x, y] = f((i / n) ** 2), a = sqrt(2 * 9.8 * y0), b = sqrt(2 * 9.8 * y); t += 2 * Math.hypot(x - x0, y - y0) / (a + b); o.push([t, x, y]); x0 = x; y0 = y; } return o; };
  TB.slides = { line: (s) => [PI / 2 * s, s], cyc: (s) => [.5 * (PI * s - sin(PI * s)), sin(PI * s / 2) ** 2], own: (k) => (s) => [PI / 2 * s, 1 - (1 - s) ** k] };
  S.brach = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '360px'; let t = 9; const B = TB.slides, R = { a: TB.slide(B.line), b: null, c: TB.slide(B.cyc) }, k = slider(ctls, '自分の坂の曲がり具合', 1, 12, .5, 2, (v) => fx(v, 1), () => { mk(); t = 9; L.draw(); }), mk = () => { R.b = TB.slide(B.own(k.v)); }; mk(); buttons(ctls, [['放す', () => { t = 0; if (calm) { t = 9; L.draw(); } else L.set(true); }]]);
    const at = (o, t) => { let a = 0, b = o.length - 1; if (t >= o[b][0]) return o[b]; while (b - a > 1) { const m = a + b >> 1; o[m][0] > t ? b = m : a = m; } return o[b]; };
    const L = loop(cvs[0], (dt) => { if (t < 2) { t += dt * .35; if (t > 1.6) { t = 9; L.set(false); } } const p = P[0].begin(), z = min((p.w - 50) / 1.72, (p.h - 50) / 1.12), x0 = (p.w - z * PI / 2) / 2, X = (x) => x0 + z * x, Y = (y) => 26 + z * y; [['a', C.ink2, 'まっすぐ'], ['b', C.x, '自分の坂'], ['c', C.v, '理論の曲線']].forEach(([n, c, l], i) => { p.g.strokeStyle = c; p.g.lineWidth = 3; p.g.beginPath(); R[n].forEach((q, j) => { if (j % 10 === 0) p.g[j ? 'lineTo' : 'moveTo'](X(q[1]), Y(q[2])); }); p.g.stroke(); const q = at(R[n], t); p.dot(X(q[1]), Y(q[2]) - 9, 9, c); p.text(l, p.w - 12, 8 + i * 20, c, 'right', 'top', '700'); }); p.dot(X(0), Y(0), 4, C.ink); p.dot(X(PI / 2), Y(1), 4, C.ink);
      read.innerHTML = `着くまでの時間：まっすぐ <b>${fx(R.a.at(-1)[0], 3)} 秒</b>　自分の坂 <b>${fx(R.b.at(-1)[0], 3)} 秒</b>　理論の曲線 <b>${fx(R.c.at(-1)[0], 3)} 秒</b>`; }, false); L.draw();
  };
  TB.leg = { par: { f: (x) => x * x / 2, d: (x) => x }, shift: { f: (x) => (x - 1) ** 2 / 2, d: (x) => x - 1 }, quart: { f: (x) => x ** 4 / 4, d: (x) => x ** 3 } };
  S.legendre = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2); for (const c of cvs) c.style.height = '300px'; let q = TB.leg.par; picks(ctls, [['放物線', 'par'], ['横にずらした放物線', 'shift'], ['4次の曲線', 'quart']], (k) => { q = TB.leg[k]; L.draw(); }); const x = slider(ctls, '接点の位置 x', -1.5, 2, .05, 1.2, (v) => fx(v), () => L.draw());
    const L = both(loop(cvs[0], () => { const u = x.v, m = q.d(u), y = q.f(u), G = m * u - y, a = P[0].begin(); a.view(28, 26, a.w - 40, a.h - 62, [-2.2, 2.2], [-3, 3]); a.axes({ xt: [-2, -1, 1, 2], yt: [-2, 2], xl: 'x', zero: 'both', xf: (v) => fx(v, 0), yf: (v) => fx(v, 0) }); a.g.save(); a.g.beginPath(); a.g.rect(a.vx, a.vy, a.vw, a.vh); a.g.clip(); a.fn(q.f, -2.2, 2.2, C.ink, 2.6); a.path([[-2.2, y + m * (-2.2 - u)], [2.2, y + m * (2.2 - u)]], C.x, 2.4); a.seg(a.X(0), a.Y(0), a.X(0), a.Y(-G), C.volt, 5); a.g.restore(); if (abs(G) < 3) a.dot(a.X(0), a.Y(-G), 6, C.volt); a.dot(a.X(u), a.Y(y), 7, C.x); a.text('f(x) と接線', a.vx, 4, C.ink, 'left', 'top', '700');
      const b = P[1].begin(); b.view(28, 26, b.w - 40, b.h - 62, [-2.2, 2.2], [-3, 3]); b.axes({ xt: [-2, -1, 1, 2], yt: [-2, 2], xl: '傾き p', zero: 'both', xf: (v) => fx(v, 0), yf: (v) => fx(v, 0) }); b.g.save(); b.g.beginPath(); b.g.rect(b.vx, b.vy, b.vw, b.vh); b.g.clip(); const o = []; for (let i = -300; i <= 300; i++) { const s = i / 60, d = q.d(s); if (abs(d) < 2.4) o.push([d, d * s - q.f(s)]); } b.path(o, C.ink2, 2.2); b.seg(b.X(m), b.Y(0), b.X(m), b.Y(G), C.volt, 5); if (abs(m) < 2.3) b.dot(b.X(m), b.Y(G), 7, C.volt); b.g.restore(); b.text('g(p) = 切片の符号を変えた値', b.vx, 4, C.volt, 'left', 'top', '700');
      read.innerHTML = `x = <b>${fx(u)}</b>　傾き p = <b>${fx(m)}</b>　接線の切片 <b>${fx(-G)}</b>　g(p) = <b>${fx(G)}</b>`; }), cvs); L.draw();
  };
  S.trisym = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '300px'; let v = [0, 1, 2], an = null, h = [], seen = new Set(['012']); const N = ['橙', '青', '灰'], pos = (i) => [cos(-PI / 2 + i * 2 * PI / 3), sin(-PI / 2 + i * 2 * PI / 3)], mv = { r: [1, 2, 0], s: [0, 2, 1] };
    const go = (k) => { if (an) end(); an = { k, t: 0 }; if (calm) { end(); L.draw(); } else L.set(true); }, end = () => { const w = []; v.forEach((c, i) => { w[mv[an.k][i]] = c; }); v = w; h.push(an.k === 'r' ? '回す' : '裏返す'); seen.add(v.join('')); an = null; info(); };
    const info = () => { read.innerHTML = `したこと：<b>${h.length ? h.slice(-5).join(' → ') : 'まだ何もしていない'}</b>　印の並び（上から時計回り） <b>${v.map((i) => N[i]).join('・')}</b>　これまでに見た並び <b>${seen.size} 通り</b>`; };
    buttons(ctls, [['120°回す（時計回り）', () => go('r')], ['裏返す（縦の軸）', () => go('s')], ['はじめに戻す', () => { v = [0, 1, 2]; an = null; h = []; info(); L.draw(); }]]);
    const L = loop(cvs[0], (dt) => { if (an) { an.t += dt * 1.6; if (an.t >= 1) end(); } const p = P[0].begin(), g = p.g, R = min(p.w, p.h) * .4, cx = p.w / 2, cy = p.h * .56, e = an ? an.t * an.t * (3 - 2 * an.t) : 0, q = pos, f = ([x, y]) => { if (!an) return [cx + R * x, cy + R * y]; if (an.k === 's') return [cx + R * x * cos(PI * e), cy + R * y]; const a = 2 * PI / 3 * e; return [cx + R * (x * cos(a) - y * sin(a)), cy + R * (x * sin(a) + y * cos(a))]; }, T = [0, 1, 2].map((i) => f(q(i)));
      g.setLineDash([6, 6]); g.strokeStyle = C.ink2; g.lineWidth = 1.5; g.beginPath(); [0, 1, 2].forEach((i) => g[i ? 'lineTo' : 'moveTo'](cx + R * 1.12 * q(i)[0], cy + R * 1.12 * q(i)[1])); g.closePath(); g.stroke(); p.seg(cx, cy - R * 1.2, cx, cy + R * .75, C.rule, 1.4); g.setLineDash([]); g.fillStyle = C.soft; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); T.forEach((a, i) => g[i ? 'lineTo' : 'moveTo'](...a)); g.closePath(); g.fill(); g.stroke(); T.forEach((a, i) => { p.dot(...a, 13, [C.v, C.x, C.ink2][v[i]]); }); }, false); info(); L.draw();
  };
  TB.commRot = (e) => { const { rot, mul } = TB, A = mul(rot('z', e), rot('x', e)), B = mul(rot('x', e), rot('z', e)), D = mul(A, [0, 3, 6, 1, 4, 7, 2, 5, 8].map((i) => B[i])); return { A, B, t: Math.acos(max(-1, min(1, (D[0] + D[4] + D[8] - 1) / 2))) }; };
  S.smallrot = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 2, false); fig.querySelector('.stage').style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))'; for (const c of cvs) c.style.height = '240px'; const a = slider(ctls, '一回に回す角度 ε', 0, 90, 5, 90, (v) => fx(v, 0) + '°', () => L.draw());
    const L = both(loop(cvs[0], () => { const e = a.v * PI / 180, q = TB.commRot(e); [q.A, q.B].forEach((R, i) => { const p = P[i].begin(); if (!p.w) return; drawBook(p, p.w / 2, p.h * .56, min(p.w / 4.2, p.h / 4.2), R); p.text(i ? '上下 → 左右' : '左右 → 上下', 8, 6, C.ink, 'left', 'top', '700'); }); read.innerHTML = `二つの向きの食い違い <b>${fx(q.t * 180 / PI, 1)}°</b>　ε<sup>2</sup> を角度に直した値 <b>${fx(e * e * 180 / PI, 1)}°</b>`; }), cvs); L.draw();
  };
  TB.string = { hill: (x) => TB.bump((x - .5) / .16), trap: (x) => max(0, min(1, (.2 - abs(x - .5)) / .04)), two: (x) => TB.bump((x - .3) / .1) + .6 * TB.bump((x - .65) / .1), odd: (f, x) => { const y = ((x % 2) + 2) % 2; return y <= 1 ? f(y) : -f(2 - y); }, modes: (f, n = 60, m = 1200) => Array.from({ length: n }, (_, k) => { let s = 0; for (let i = 1; i < m; i++) s += f(i / m) * sin((k + 1) * PI * i / m); return 2 * s / m; }) };
  S.wavheat = (fig) => {
    const { cvs, P, ctls, read } = build(fig, 1); cvs[0].style.height = '420px'; const Q = TB.string; let f = Q.hill, b = Q.modes(f), t = .12; picks(ctls, [['丸い山', 'hill'], ['台形', 'trap'], ['二つの山', 'two']], (k) => { f = Q[k]; b = Q.modes(f); t = 0; L.draw(); }); const [pb] = buttons(ctls, [['', (e) => L.toggle(e)], ['はじめに戻す', () => { t = 0; L.draw(); }]]); pb.style.minWidth = '5.5em';
    const L = loop(cvs[0], (dt) => { t += dt * .16; if (t > 4) t = 0; const p = P[0].begin(), H = (p.h - 26) / 2, tau = .012 * t; if (!p.w) return; [['弦のずれ', C.x, (x) => (Q.odd(f, x - t) + Q.odd(f, x + t)) / 2, [-1.15, 1.15]], ['温度', C.v, (x) => b.reduce((s, c, k) => s + c * sin((k + 1) * PI * x) * exp(-(((k + 1) * PI) ** 2) * tau * 4), 0), [-.15, 1.15]]].forEach(([n, c, u, r], i) => { p.view(14, i * H + 26, p.w - 28, H - 34, [0, 1], r); p.seg(p.X(0), p.Y(0), p.X(1), p.Y(0), C.ink2, 1.2); p.fn(f, 0, 1, C.rule, 1.8, [5, 5]); p.fn(t ? u : f, 0, 1, c, 3.2, [], 300); for (const x of [0, 1]) p.dot(p.X(x), p.Y(0), 5, C.ink); p.text(n, p.vx, i * H + 4, c, 'left', 'top', '700'); }); p.text('破線は、はじめの形', p.w - 14, 4, C.ink2, 'right', 'top'); read.innerHTML = `時刻 <b>${fx(t)}</b>（弦の波が、端から端まで進む時間を1とする）`; }); pb.textContent = L.label(); L.draw();
  };

  TB.sims = () => {
    colors();
    for (const e of $$('[data-sim]')) { const f = S[e.dataset.sim]; if (!f) { console.error('図の部品がありません:', e.dataset.sim); continue; } f(e); }
  };
})();
