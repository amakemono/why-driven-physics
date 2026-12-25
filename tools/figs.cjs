/* 止まった図（位置関係や、角度と長さの名前を示す図）を描く
     node tools/figs.cjs           各ページの <figure class="fig" data-fig="名前"> の中へ、SVGを書きこむ
     node tools/figs.cjs --check   書きこまずに、古いままの図がないかだけを調べる（check.cjs からも呼ぶ）
   ページに書くのは、題と説明だけでよい：
     <figure class="fig" data-fig="galilei"><figcaption><b>題</b>説明</figcaption>
     <!--fig--><!--/fig--></figure>
   形は、ここで座標を計算して描く。ページの SVG は手で直さない（次に動かすと消える）。

   座標は、左上が原点で、下が正。角度は、度で、反時計回りが正。
   色の組：x=位置（青）　v=速度（橙）　a=加速度と力（青緑）　k=黒　g=灰　s=強調（赤）
   文字：$…$ の中は斜体。*r* は矢印を表す太字、_ は添字（_{12} は長い添字）、"d" は立体。$ の外はふつうの文字 */
const fs = require('fs'), path = require('path');
const { PI, sin, cos, tan, atan, atan2, acos, sqrt, hypot, abs, max } = Math, D = PI / 180, n = (x) => String(+(+x).toFixed(1));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

class Pan {
  constructor(w, h, label) { this.w = w; this.h = h; this.label = label; this.o = []; this.top = []; }
  add(s) { this.o.push(s); return this; }
  line(x1, y1, x2, y2, c = 'k', w = 1.5, dash) { return this.add(`<path class="${c}" d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`); }
  poly(p, c = 'k', w = 1.5, { dash, fill, close, op } = {}) { return this.add(`<path class="${c}${fill ? ' f' : ''}" d="M${p.map(([x, y]) => n(x) + ' ' + n(y)).join('L')}${close ? 'Z' : ''}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}${op ? ` fill-opacity="${op}"` : ''}/>`); }
  fn(f, a, b, c, w, o = {}, N = 60) { return this.poly(Array.from({ length: N + 1 }, (_, i) => f(a + (b - a) * i / N)), c, w, o); }
  circ(x, y, r, c = 'k', w = 1.5, { fill, op, dash } = {}) { return this.add(`<circle class="${c}${fill ? ' f' : ''}" cx="${n(x)}" cy="${n(y)}" r="${n(r)}" stroke-width="${w}"${op ? ` fill-opacity="${op}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}/>`); }
  dot(x, y, r = 5, c = 'k') { return this.add(`<circle class="${c} f" cx="${n(x)}" cy="${n(y)}" r="${r}"/>`); }
  /* 矢印（先だけ三角。線は三角の根元で止める） */
  arr(x1, y1, x2, y2, c = 'k', w = 2.5, dash) {
    const L = hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / L, (y2 - y1) / L], h = Math.min(11, L * .6), b = h * .42, X = x2 - u[0] * h, Y = y2 - u[1] * h;
    this.line(x1, y1, X, Y, c, w, dash); return this.add(`<path class="${c} f" stroke="none" d="M${n(x2)} ${n(y2)}L${n(X - u[1] * b)} ${n(Y + u[0] * b)}L${n(X + u[1] * b)} ${n(Y - u[0] * b)}Z"/>`);
  }
  dir(x, y, len, deg, c, w) { return this.arr(x, y, x + len * cos(deg * D), y - len * sin(deg * D), c, w); }
  /* 弧（矢印つきにもできる）。a から b へ */
  arc(x, y, r, a, b, c = 'g', w = 1.3, head) {
    this.fn((t) => [x + r * cos(t * D), y - r * sin(t * D)], a, b, c, w, {}, 24);
    if (head) { const s = Math.sign(b - a), t = b * D, p = [x + r * cos(t), y - r * sin(t)], q = (b - s * 9 / r / D) * D, e = [x + r * cos(q), y - r * sin(q)], d = atan2(p[1] - e[1], p[0] - e[0]); this.add(`<path class="${c} f" stroke="none" d="M${n(p[0] + 2 * cos(d))} ${n(p[1] + 2 * sin(d))}L${n(e[0] - 4 * sin(d))} ${n(e[1] + 4 * cos(d))}L${n(e[0] + 4 * sin(d))} ${n(e[1] - 4 * cos(d))}Z"/>`); }
    return this;
  }
  /* 直角の印。(x,y) が角、a と b は二辺の向き */
  sq(x, y, a, b, s = 9) { const p = (t) => [s * cos(t * D), -s * sin(t * D)], A = p(a), B = p(b); return this.poly([[x + A[0], y + A[1]], [x + A[0] + B[0], y + A[1] + B[1]], [x + B[0], y + B[1]]], 'g', 1.2); }
  /* 両側に矢じりのついた寸法線 */
  dim(x1, y1, x2, y2, c = 'g') { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return this.arr(mx, my, x1, y1, c, 1.2).arr(mx, my, x2, y2, c, 1.2); }
  text(x, y, s, c = 'k', al = 'middle', cls = '') {
    const PR = '<tspan class="r sub" dy="-6">′</tspan><tspan dy="6">\u200b</tspan>';
    const it = (m) => {   // 数式の部分
      let r = ''; for (const q of m.match(/"[^"]*"|\*[^*]*\*[′]?|_\{[^}]*\}|_.|[A-Za-zα-ωϕΘ]+|′|[^A-Za-zα-ωϕΘ"*_′]+/g)) {
        if (q[0] === '"') r += `<tspan class="r">${esc(q.slice(1, -1))}</tspan>`;
        else if (q === '′') r += PR;
        else if (q[0] === '*') r += `<tspan class="b">${esc(q.replace(/[*′]/g, ''))}</tspan>${q.endsWith('′') ? PR : ''}`;
        else if (q[0] === '_') { const u = q.replace(/[_{}]/g, ''); r += `<tspan class="${/[a-zθϕ]/.test(u) ? 'i' : 'r'} sub" dy="4">${esc(u)}</tspan><tspan dy="-4">\u200b</tspan>`; }
        else r += `<tspan class="${/[A-Za-zα-ωϕΘ]/.test(q[0]) ? 'i' : 'r'}">${esc(q.replace(/-/g, '−'))}</tspan>`;
      } return r;
    };
    this.top.push(`<text class="${c}${cls ? ' ' + cls : ''}" x="${n(x)}" y="${n(y)}"${al === 'middle' ? '' : ` text-anchor="${al}"`}>${s.split('$').map((q, i) => i % 2 ? it(q) : esc(q)).join('')}</text>`); return this;
  }
  cap(s) { return this.text(8, 20, s, 'k', 'start', 'h'); }
  svg() { return `<svg viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(this.label)}" style="max-width:${Math.round(this.w * 1.15)}px">${this.o.join('')}${this.top.join('')}</svg>`; }
}
const pan = (w, h, label, f) => { const p = new Pan(w, h, label); f(p); return p; };
/* 斜めから見た立体。x は右、y は奥、z は上 */
const cam = (cx, cy, k, az = 25, el = 22) => (x, y, z) => { const a = az * D, e = el * D, X = x * cos(a) + y * sin(a), Y = -x * sin(a) + y * cos(a); return [cx + k * X, cy - k * (z * cos(e) + Y * sin(e))]; };

const F = exports.figs = {};

/* ---------- 第1章 ---------- */
F.secant = () => {
  const f = (t) => 14 + 11 * t * t, X = (t) => 36 + 62 * t, Y = (x) => 214 - x, ax = (p) => p.arr(28, 214, 326, 214, 'g', 1.4).arr(36, 222, 36, 30, 'g', 1.4).text(322, 232, '時刻 $t$', 'g', 'end').text(44, 40, '位置 $x$', 'g', 'start');
  return [pan(340, 240, '位置のグラフの上で、二つ目の点を近づけると、2点を結ぶ直線が接線に近づく図', (p) => {
    ax(p); const a = 1.5, s = 2 * 11 * a, L = (m, t0, t1, c, w, d) => p.line(X(t0), Y(f(a) + m * (t0 - a)), X(t1), Y(f(a) + m * (t1 - a)), c, w, d);
    for (const b of [3.6, 2.7]) L((f(b) - f(a)) / (b - a), 1.1, b + .25, 'g', 1.3, '5 4');
    L(s, .55, 4.1, 'v', 2.5); p.fn((t) => [X(t), Y(f(t))], 0, 3.85, 'x', 2.8);
    const b = 3.6; p.line(X(a), Y(f(a)), X(b), Y(f(a)), 'g', 1.2).line(X(b), Y(f(a)), X(b), Y(f(b)), 'g', 1.2).text((X(a) + X(b)) / 2 + 20, Y(f(a)) + 18, '$Δt$', 'g').text(X(b) + 8, Y(f(a)) - 16, '$Δx$', 'g', 'start');
    p.dot(X(a), Y(f(a)), 5, 'x'); for (const q of [3.6, 2.7]) p.dot(X(q), Y(f(q)), 5, 'x');
    p.text(X(4.1) + 4, Y(f(a) + s * 2.6) + 5, '接線', 'v', 'start').text(X(3.05), Y(f(3.6)) + 2, '2点を結ぶ直線', 'g', 'end');
  }), pan(340, 240, '位置のグラフの三か所に接線を引き、右上がりの所、水平な所、右下がりの所を比べた図', (p) => {
    ax(p); const g = (t) => 50 + 100 * sin(t * .72), d = (t) => 72 * cos(t * .72); p.fn((t) => [X(t), Y(g(t))], 0, 4.4, 'x', 2.8);
    for (const [t, h] of [[.45, .55], [PI / 1.44, .7], [3.6, .55]]) { p.line(X(t - h), Y(g(t) - d(t) * h), X(t + h), Y(g(t) + d(t) * h), 'v', 2.5).dot(X(t), Y(g(t)), 5, 'x'); }
    p.text(X(.45) + 16, Y(g(.45)) + 12, '進む', 'v', 'start').text(X(PI / 1.44), Y(150) - 12, '一瞬止まる', 'v').text(X(3.6) - 12, Y(g(3.6)) + 14, '戻る', 'v', 'end');
  })];
};
F.circle = () => [pan(340, 270, '円を回る点の、中心からの位置、接線の向きの速度、中心を向く加速度の矢印', (p) => {
  const cx = 150, cy = 142, R = 95, t = 40, P = [cx + R * cos(t * D), cy - R * sin(t * D)];
  p.circ(cx, cy, R, 'g', 1.3).arr(20, cy, 306, cy, 'g', 1.2).arr(cx, 262, cx, 16, 'g', 1.2).text(306, cy + 18, '$x$', 'g').text(cx + 14, 24, '$y$', 'g');
  p.arc(cx, cy, 32, 0, t, 'g', 1.3, 1).text(cx + 47, cy - 12, '$ωt$'); p.arr(cx, cy, ...P, 'x').dir(...P, 78, t + 90, 'v'); p.dir(P[0] - 7, P[1] + 8, 58, t + 180, 'a', 3);
  p.sq(...P, t + 180, t + 90).dot(...P, 6).text(cx + 26, cy - 48, '$*r*$', 'x').text(P[0] - 28, P[1] - 62, '$*v*$', 'v').text(P[0] - 14, P[1] + 34, '$*a*$', 'a').text(P[0] + 10, P[1] - 4, '$t$ 秒後', 'k', 'start').dot(cx + R, cy, 4, 'g').text(cx + R + 6, cy + 18, '$t=0$', 'g', 'start');
})];
F.vsquare = () => [[1, 13, '速さ $v$ のとき'], [2, 26, '速さ $2v$ のとき']].map(([k, a, s]) => pan(340, 150, `根元をそろえた二つの速度の矢印。${k === 1 ? '速さvのとき、短い時間に角度が少し変わる' : '速さ2vのとき、矢印は2倍長く、同じ時間に変わる角度も2倍で、先端の間隔は約4倍'}`, (p) => {
  const L = 118 * k, x = 26, y = 134, A = [x + L, y], B = [x + L * cos(a * D), y - L * sin(a * D)];
  p.cap(s).arc(x, y, 58, 0, a, 'g', 1.3).arr(x, y, ...A, 'v').arr(x, y, ...B, 'v').arr(...A, ...B, 'a', 3).text(...(k === 1 ? [x + 72, y - 2] : [x + 76, y - 10]), k === 1 ? '' : '2倍の角度', 'g', 'start').text(A[0] + 10, (A[1] + B[1]) / 2 + 5, k === 1 ? '速度の変化' : '約4倍', 'a', 'start');
}));
F.polar = () => [pan(340, 250, '二つの場所での、中心から遠ざかる向きの矢印と、それに垂直な矢印。場所が変わると、二つとも向きが変わる', (p) => {
  const ox = 120, oy = 214, E = 52; p.arr(14, oy, 326, oy, 'g', 1.3).arr(ox, 240, ox, 14, 'g', 1.3).text(322, oy + 18, '$x$', 'g').text(ox - 12, 24, '$y$', 'g');
  for (const [r, t, m] of [[158, 32, 1], [118, 108, 0]]) {
    const P = [ox + r * cos(t * D), oy - r * sin(t * D)]; p.line(ox, oy, ...P, 'x', 2).dir(...P, E, t, 'k', 3).dir(...P, E, t + 90, 's', 3).sq(...P, t, t + 90).dot(...P, 6, 'x');
    const q = (l, d, s) => [P[0] + l * cos(d * D) + s[0], P[1] - l * sin(d * D) + s[1]]; p.text(...q(E, t, m ? [12, 14] : [14, 8]), '$*e*_r$').text(...q(E, t + 90, m ? [16, 2] : [2, -8]), '$*e*_θ$', 's');
    if (m) p.arc(ox, oy, 46, 0, t, 'x', 1.4, 1).text(ox + 60, oy - 12, '$θ$', 'x').text(ox + r * .6 * cos(t * D) - 8, oy - r * .6 * sin(t * D) - 8, '$r$', 'x');
  }
}), pan(340, 250, '二つの矢印の根元をそろえ、短い時間の前後で比べた図。遠ざかる向きの矢印は横へ、横向きの矢印は中心のほうへ変わる', (p) => {
  const ox = 170, oy = 206, L = 150, a = 28, d = 17, e = (t) => [ox + L * cos(t * D), oy - L * sin(t * D)]; p.cap('短い時間の、前（破線）と後');
  for (const [t, c] of [[a, 'k'], [a + 90, 's']]) p.arr(ox, oy, ...e(t), c, 1.8, '5 4').arr(ox, oy, ...e(t + d), c, 3).arr(...e(t), ...e(t + d), 'v', 3).arc(ox, oy, 62, t, t + d, 'g', 1.3);
  p.text(e(a)[0] + 4, e(a)[1] + 20, '$*e*_r$').text(e(a + 90)[0] - 2, e(a + 90)[1] - 9, '$*e*_θ$', 's').text(ox + 78, oy - 50, '$"d"θ$', 'g').text(ox - 56, oy - 71, '$"d"θ$', 'g');
  p.text(e(a + d)[0] - 26, e(a + d)[1] - 12, '$*e*_θ$ の向き', 'v', 'start').text(8, e(a + 90 + d)[1] + 44, '$-*e*_r$ の向き', 'v', 'start'); p.dot(ox, oy, 3.5, 'g');
})];

/* ---------- 第2章 ---------- */
const train = (p, x, w, y = 184, h = 100) => { p.poly([[x, y], [x, y - h + 12], [x + 12, y - h], [x + w - 12, y - h], [x + w, y - h + 12], [x + w, y]], 'g', 1.6, { fill: 1, close: 1, op: .07 }); for (const q of [.2, .8]) p.circ(x + w * q, y + 9, 8, 'g', 1.6); p.line(8, y + 18, p.w - 8, y + 18, 'g', 1.4); };
F.galilei = () => {
  const y = 184;
  return [pan(340, 236, '時刻0。線路わきの原点と電車の原点が重なり、二人の測る球の位置は同じ', (p) => {
    p.cap('時刻 0'); train(p, 34, 150); p.arr(50, y, 104, 126, 'x', 3).dot(104, 126, 7, 's').dot(50, y, 5).text(48, y + 40, '$"O"$ と $"O"′$ が重なる', 'k', 'start').text(66, 142, '$*r*=*r*′$', 'x', 'end').text(118, 122, '球', 's', 'start');
  }), pan(340, 236, '時刻t。電車の原点はVtだけ右へ進み、線路わきから測った位置rは、Vtと、電車の中で測った位置r′をつないだものになる', (p) => {
    p.cap('時刻 $t$'); train(p, 172, 150); const O = [50, y], Q = [188, y], B = [272, 108];
    p.arr(...O, ...Q, 'v', 3).arr(...Q, ...B, 'x', 3).arr(...O, ...B, 'x', 3).dot(...B, 7, 's').dot(...O).dot(...Q).text(50, y + 40, '$"O"$（線路わき）').text(204, y + 40, '$"O"′$（電車）').text(152, y - 8, '$*V*t$', 'v').text(130, 128, '$*r*$', 'x').text(250, 156, '$*r*′$', 'x');
  }), pan(340, 236, '速度の矢印。線路わきから見た速度vは、電車の速度Vと、電車の中で測った速度v′をつないだもの。加速度の矢印は、二人にとって同じ', (p) => {
    p.cap('球の速度と加速度'); const O = [30, 126], Q = [148, 126], B = [208, 58];
    p.arr(...O, ...Q, 'v', 3).arr(...Q, ...B, 'v', 3).arr(...O, ...B, 'v', 3).text(90, 146, '$*V*$', 'v').text(106, 78, '$*v*$', 'v').text(194, 104, '$*v*′$', 'v', 'start');
    p.text(30, 186, '線路わき', 'g', 'start').arr(104, 181, 164, 181, 'a', 3).text(176, 186, '$*a*$', 'a', 'start').text(30, 216, '電車の中', 'g', 'start').arr(104, 211, 164, 211, 'a', 3).text(176, 216, '$*a*′=*a*$', 'a', 'start');
  })];
};
F.pulley = () => [pan(400, 270, '机の上の台車に糸をつけ、机の端の滑車を通して、おもりをつるす。台車には右向きに、おもりには上向きに、糸が同じ大きさの力Tで引き、おもりには下向きに重力mgがはたらく', (p) => {
  const ty = 112, px = 292, r = 15; p.poly([[14, ty], [270, ty], [270, ty + 14], [14, ty + 14]], 'g', 1.4, { fill: 1, close: 1, op: .15 }).line(36, ty + 14, 36, 258, 'g', 3).line(246, ty + 14, 246, 258, 'g', 3).line(270, ty + 6, px, 88 + r, 'g', 2.5);
  p.line(130, 88, px, 88, 'k', 1.6).line(px + r, 88 + r, px + r, 172, 'k', 1.6).circ(px, 88 + r, r, 'g', 2).dot(px, 88 + r, 2.5, 'g').arc(px, 88 + r, r, 90, 0, 'k', 1.6);
  p.poly([[50, 66], [130, 66], [130, 100], [50, 100]], 'x', 1.8, { fill: 1, close: 1, op: .25 }).circ(68, 106, 6, 'g', 2).circ(112, 106, 6, 'g', 2).text(90, 89, '$M$'); p.poly([[290, 172], [324, 172], [324, 204], [290, 204]], 'x', 1.8, { fill: 1, close: 1, op: .25 }).text(307, 194, '$m$');
  p.arr(130, 88, 186, 88, 'a', 3.5).text(162, 78, '$T$', 'a').arr(307, 172, 307, 124, 'a', 3.5).text(322, 146, '$T$', 'a', 'start').arr(307, 204, 307, 262, 'a', 3.5).text(318, 244, '$mg$', 'a', 'start');
  p.arr(62, 46, 112, 46, 'k', 1.8).text(120, 51, '加速度 $a$', 'k', 'start').arr(362, 172, 362, 220, 'k', 1.8).text(362, 240, '加速度 $a$');
})];

/* ---------- 第3章 ---------- */
F.incline = () => [pan(400, 270, '傾きθの板の上の箱にはたらく、重力mg、垂直抗力N、摩擦力f。重力を、坂に沿う分mg sinθと、坂に垂直な分mg cosθに分けて示す', (p) => {
  const t = 28, O = [30, 236], u = [cos(t * D), -sin(t * D)], k = [-sin(t * D), -cos(t * D)], q = (s, h) => [O[0] + s * u[0] + h * k[0], O[1] + s * u[1] + h * k[1]];
  p.line(...O, 384, O[1], 'g', 1.4).line(...O, ...q(384, 0), 'k', 3).arc(...O, 58, 0, t).text(O[0] + 74, O[1] - 13, '$θ$');
  p.poly([q(190, 2), q(246, 2), q(246, 46), q(190, 46)], 'x', 1.8, { fill: 1, close: 1, op: .22 }); const G = q(218, 24), w = 104, s = w * sin(t * D), c = w * cos(t * D), A = [G[0] - s * u[0], G[1] - s * u[1]], B = [G[0] - c * k[0], G[1] - c * k[1]], W = [G[0], G[1] + w];
  p.line(...A, ...W, 'g', 1.2, '4 4').line(...B, ...W, 'g', 1.2, '4 4').arr(...G, ...W, 'a', 3.5).arr(...G, ...A, 'a', 2, '5 3').arr(...G, ...B, 'a', 2, '5 3').arr(...G, G[0] + c * k[0], G[1] + c * k[1], 'a', 3.5);
  p.arr(...q(246, 8), ...q(246 + s, 8), 'a', 3.5).arc(...G, 34, -90, t - 90).text(G[0] + 12, G[1] + 52, '$θ$').dot(...G, 4);
  p.text(G[0] - 8, W[1] - 4, '$mg$', 'a', 'end').text(A[0] - 8, A[1] + 2, '$mg "sin" θ$', 'a', 'end').text(B[0] + 10, B[1] + 4, '$mg "cos" θ$', 'a', 'start').text(G[0] + c * k[0] - 14, G[1] + c * k[1] + 6, '$N$', 'a').text(q(246 + s, 8)[0] + 8, q(246 + s, 8)[1] + 14, '$f$', 'a', 'start');
})];
F.helix = () => [pan(420, 200, '左から右へ向かう磁場の中で、陽子が、磁場に沿って進みながら円を描き、らせんになる。速度を、磁場に平行な分と、垂直な分に分けて示す', (p) => {
  const y = 104, R = 50, f = (s) => [44 + s * 14 - R * .32 * sin(s), y - R * cos(s)], T = 2 * PI; for (const d of [-78, 0, 78]) p.arr(14, y + d, 408, y + d, 'g', 1.2); p.text(404, 20, '磁場 $*B*$', 'g', 'end');
  for (let i = 0; i < 4; i++) { p.fn(f, T * i, T * (i + .5), 'x', 1.5, { dash: '4 4' }, 24); p.fn(f, T * (i + .5), T * (i + 1), 'x', 3, {}, 24); }
  const s = 2.75 * T, P = f(s); p.arr(...P, P[0] + 48, P[1], 'v', 2, '5 3').arr(...P, P[0], P[1] - 66, 'v', 2, '5 3').line(P[0] + 48, P[1], P[0] + 48, P[1] - 66, 'g', 1.2, '3 3').line(P[0], P[1] - 66, P[0] + 48, P[1] - 66, 'g', 1.2, '3 3').arr(...P, P[0] + 48, P[1] - 66, 'v', 3).dot(...P, 6, 's').text(P[0] + 56, P[1] - 60, '$*v*$', 'v', 'start');
})];

/* ---------- 第4章 ---------- */
F.workangle = () => [pan(340, 210, '動く向きに対して角度θの力F。効くのは、動く向きの成分F cosθだけ', (p) => {
  const O = [96, 150], t = 38, L = 128, c = L * cos(t * D); p.line(10, 178, 330, 178, 'g', 1.4).poly([[36, 122], [96, 122], [96, 178], [36, 178]], 'x', 1.8, { fill: 1, close: 1, op: .2 });
  p.arr(...O, 318, O[1], 'x', 2).text(300, O[1] - 10, '$"d"*r*$', 'x').arr(...O, O[0] + c, O[1], 'a', 5).dir(...O, L, t, 'a', 3).line(O[0] + c, O[1], O[0] + c, O[1] - L * sin(t * D), 'g', 1.2, '4 4').sq(O[0] + c, O[1], 180, 90).arc(...O, 34, 0, t).text(O[0] + 46, O[1] - 13, '$θ$').text(O[0] + c * .55 - 12, O[1] - 62, '$*F*$', 'a').text(O[0] + c * .55, O[1] + 20, '$F "cos" θ$', 'a');
}), pan(340, 210, '点Aから点Bへの曲がった道を、短いまっすぐな区間に分け、それぞれの場所での力の矢印を描いた図', (p) => {
  const g = (s) => [34 + 268 * s, 140 - 78 * sin(s * 3.4) + 14 * s]; p.fn(g, 0, 1, 'g', 1.6); const N = 7; for (let i = 0; i < N; i++) { const A = g(i / N), B = g((i + 1) / N); p.arr(...A, ...B, 'x', 2.8); if (i % 2 === 0) p.arr(...A, A[0] + 12 - i * 3, A[1] - 44 + i * 2, 'a', 2.4); }
  p.dot(...g(0), 5).dot(...g(1), 5).text(g(0)[0] - 4, g(0)[1] + 22, '$"A"$').text(g(1)[0] + 2, g(1)[1] + 22, '$"B"$').text(g(.5)[0] + 6, g(.5)[1] + 24, '短い移動 $"d"*r*$', 'x').text(g(0)[0] - 2, g(0)[1] - 50, '力 $*F*$', 'a', 'start');
})];

/* ---------- 第5章 ---------- */
F.torque3d = () => [pan(340, 230, '斜め上から見た図。軸から力の点へ向かう矢印rと、力Fは水平な面の中にあり、トルクNは、その面に垂直に上を向く', (p) => {
  const c = cam(150, 158, 100, 20, 28), O = c(0, 0, 0), R = c(1.05, 0, 0), a = 60 * D, H = c(1.05 + .8 * cos(a), .8 * sin(a), 0), S = [[-1.05, -.8], [1.5, -.8], [1.5, .95], [-1.05, .95]].map(([x, y]) => c(x, y, 0));
  p.poly(S, 'g', 1.2, { fill: 1, close: 1, op: .08 }).fn((t) => c(.42 * cos(t * D), .42 * sin(t * D), 0), -30, 230, 's', 2); const e = c(.42 * cos(230 * D), .42 * sin(230 * D), 0), e0 = c(.42 * cos(205 * D), .42 * sin(205 * D), 0); p.arr(...e0, ...e, 's', 2);
  p.arr(...O, ...c(0, 0, 1.3), 'k', 3.2).arr(...O, ...R, 'x', 3).arr(...R, ...H, 'a', 3).dot(...O, 4.5).text(O[0] - 20, c(0, 0, 1.3)[1] + 12, '$*N*$').text((O[0] + R[0]) / 2 + 22, (O[1] + R[1]) / 2 + 20, '$*r*$', 'x').text(H[0] + 6, H[1] + 22, '$*F*$', 'a', 'start').text(e[0] - 10, e[1] + 22, '回る向き', 's');
}), pan(340, 230, '同じものを真上から見た図。力の矢印を延ばした線と軸との距離が腕の長さで、トルクは紙面から手前を向く', (p) => {
  const O = [62, 160], R = [222, 160], t = 60, u = [cos(t * D), -sin(t * D)], L = 160 * sin(t * D), H = [O[0] + L * sin(t * D), O[1] + L * cos(t * D)]; p.cap('真上から見ると');
  p.line(R[0] - u[0] * 92, R[1] - u[1] * 92, ...R, 'g', 1.3, '5 4').line(R[0], R[1], R[0] + 50, R[1], 'g', 1.3, '5 4').line(...O, ...H, 's', 2.2).sq(...H, t, t + 90).arr(...O, ...R, 'x', 3).arr(...R, R[0] + u[0] * 84, R[1] + u[1] * 84, 'a', 3).arc(...R, 28, 0, t).text(R[0] + 40, R[1] - 12, '$ϕ$');
  p.circ(...O, 9, 'k', 2).dot(...O, 3).text(O[0] - 4, O[1] - 18, '$*N*$（手前向き）').text(142, 150, '$*r*$', 'x').text(R[0] + 26, R[1] - 72, '$*F*$', 'a', 'end').text(112, 212, '腕の長さ $r "sin" ϕ$', 's');
})];
F.sector = () => [pan(400, 190, '太陽と惑星を結ぶ線が、短い時間に角度dθだけ回り、底辺がr dθ、高さがrの細い三角形を掃く', (p) => {
  const S = [40, 150], r = 296, a = 4, d = 15, q = (t, k = r) => [S[0] + k * cos(t * D), S[1] - k * sin(t * D)], N = 14, A = Array.from({ length: N + 1 }, (_, i) => q(a + d * i / N));
  p.poly([S, ...A], 'x', 1, { fill: 1, close: 1, op: .22 }).fn((t) => q(t, r + (t - a) * .5), -8, 32, 'g', 1.4).line(...S, ...q(a), 'x', 2).line(...S, ...q(a + d), 'x', 2).fn((t) => q(t), a, a + d, 'v', 3.2).arc(...S, 84, a, a + d).text(S[0] + 106, S[1] - 18, '$"d"θ$').dot(...S, 9, 's').text(S[0], S[1] + 28, '太陽', 's').dot(...q(a), 5, 'x').dot(...q(a + d), 5, 'x');
  p.text(S[0] + 170, S[1] + 10, '$r$', 'x').text(q(a + d / 2)[0] + 8, q(a + d / 2)[1] + 5, '$r "d"θ$', 'v', 'start').text(S[0] + 210, S[1] - 34, '$"d"S$');
})];

/* ---------- 第6章 ---------- */
F.phase = () => [pan(340, 190, '直角三角形。底辺がx0、高さがv0/ω0、斜辺がA、底辺と斜辺の間の角がφ', (p) => {
  const O = [56, 150], x = 170, y = 104; p.line(...O, O[0] + x, O[1], 'x', 3).line(O[0] + x, O[1], O[0] + x, O[1] - y, 'v', 3).line(...O, O[0] + x, O[1] - y, 'k', 3).sq(O[0] + x, O[1], 180, 90).arc(...O, 42, 0, atan(y / x) / D).text(O[0] + 56, O[1] - 12, '$ϕ$').text(O[0] + x / 2, O[1] + 22, '$x_0$', 'x').text(O[0] + x + 12, O[1] - y / 2 + 5, '$v_0/ω_0$', 'v', 'start').text(O[0] + x / 2 - 10, O[1] - y / 2 - 12, '$A$');
})];

/* ---------- 第7章 ---------- */
F.moonfall = () => [pan(400, 250, '月は、まっすぐ飛べば進むはずの点から、地球のほうへ落ちて、円の上にとどまる', (p) => {
  const C = [96, 178], R = 140, a = 90, b = 44, q = (t, r = R) => [C[0] + r * cos(t * D), C[1] - r * sin(t * D)], A = q(a), B = q(b), l = R * tan((a - b) * D), S = [A[0] + l * sin(a * D), A[1] + l * cos(a * D)];
  p.fn((t) => q(t), 190, -28, 'g', 1.4).line(...A, S[0] + 40 * sin(a * D), S[1] + 40 * cos(a * D), 'g', 1.4, '6 5').arr(...A, A[0] + 80 * sin(a * D), A[1] + 80 * cos(a * D), 'v', 3).fn((t) => q(t), a, b, 'x', 3).arr(...S, ...q(b, R + 8), 'a', 3).line(...C, ...q(b), 'g', 1.2, '3 4').circ(...C, 24, 'x', 1.8, { fill: 1, op: .25 }).dot(...A, 8, 's').dot(...B, 8, 's').circ(...S, 7, 's', 1.6, { dash: '3 3' });
  p.text(C[0], C[1] + 5, '地球').text(A[0] - 12, A[1] - 12, '月', 's').text(A[0] + 46, A[1] - 12, '速度', 'v').text(392, S[1] - 14, 'まっすぐ飛んだときの位置', 'g', 'end').text((S[0] + B[0]) / 2 + 16, (S[1] + B[1]) / 2 + 14, '落ちた分', 'a', 'start');
})];
const conic = (e, l, F0, t) => { const r = l / (1 + e * cos(t * D)); return [F0[0] + r * cos(t * D), F0[1] - r * sin(t * D)]; };
F.conic = () => [pan(340, 250, '焦点にある太陽から、最も近づく向きを基準に、角度θと距離rで軌道の上の点を表す図。真横の距離がℓ', (p) => {
  const S = [226, 128], e = .55, l = 92; p.fn((t) => conic(e, l, S, t), 0, 360, 'x', 2.6, {}, 120); const P = conic(e, l, S, 128), Q = conic(e, l, S, 270);
  p.arr(...S, 326, S[1], 'g', 1.3).line(...S, ...P, 'x', 2.2).line(...S, ...Q, 'g', 1.6, '5 4').sq(...S, 0, 270).arc(...S, 28, 0, 128, 'x', 1.4, 1).dot(...S, 9, 's').dot(...P, 6, 'x').dot(...conic(e, l, S, 0), 4, 'g').text(S[0] - 20, S[1] + 18, '太陽', 's').text(S[0] + 14, S[1] - 34, '$θ$', 'x').text((S[0] + P[0]) / 2 - 14, (S[1] + P[1]) / 2 + 2, '$r$', 'x').text(S[0] + 12, S[1] + 58, '$ℓ$', 'k', 'start').text(334, S[1] + 34, '最も近い点', 'g', 'end');
}), pan(340, 250, '同じ太陽を焦点とする、円、楕円、放物線、双曲線の軌道を重ねた図', (p) => {
  const S = [226, 146], l = 50; p.cap('離心率 $e$ による違い'); for (const [e, m, c, w, d] of [[0, 180, 'g', 2], [.6, 180, 'x', 2.6], [1, 128, 'k', 2, '7 4'], [1.6, 110, 'v', 2.4]]) p.fn((t) => conic(e, l, S, t), -m, m, c, w, { dash: d }, 120);
  p.dot(...S, 8, 's').text(S[0] + 74, S[1] + 4, '$0$', 'g').text(94, S[1] + 5, '$0.6$', 'x', 'end').text(142, 68, '$1$', 'k', 'end').text(206, 52, '$1.6$', 'v', 'start');
})];
F.ellipse = () => [pan(400, 282, '楕円の各部の名前。長いほうの半径a、短いほうの半径b、太陽から最も近い距離r1、最も遠い距離r2', (p) => {
  const C = [200, 116], a1 = 128, ec = .6, b1 = a1 * sqrt(1 - ec * ec), S = [C[0] + a1 * ec, C[1]]; p.fn((t) => [C[0] + a1 * cos(t * D), C[1] - b1 * sin(t * D)], 0, 360, 'x', 2.6, {}, 100);
  p.line(C[0] - a1, C[1], C[0] + a1, C[1], 'g', 1.2).line(...C, C[0], C[1] - b1, 'k', 2).dim(C[0] - a1, C[1] - 14, C[0], C[1] - 14).text(C[0] - a1 / 2, C[1] - 22, '$a$').text(C[0] + 10, C[1] - b1 / 2 + 2, '$b$', 'k', 'start').dot(...S, 9, 's').text(S[0], S[1] - 16, '太陽', 's').dot(...C, 3.5, 'g');
  const y = C[1] + b1 + 24; p.line(C[0] - a1, C[1], C[0] - a1, y + 8, 'g', 1, '3 3').line(S[0], C[1], S[0], y + 8, 'g', 1, '3 3').line(C[0] + a1, C[1], C[0] + a1, y + 8, 'g', 1, '3 3').dim(C[0] - a1, y, S[0], y, 'x').dim(S[0], y, C[0] + a1, y, 'x').text((C[0] - a1 + S[0]) / 2, y + 20, '$r_2$', 'x').text((S[0] + C[0] + a1) / 2, y + 20, '$r_1$', 'x');
})];
F.scatter = () => {
  const Th = 70;
  return [pan(400, 290, '左から来た粒子が、中心の核に反発されて、角度Θだけ曲がる。もとの進路と中心との距離がb。中心と最も近づく点を結ぶ線が対称軸で、そこから角度φを測る', (p) => {
    const C = [196, 214], a = 34, b = a / tan(Th / 2 * D), e = 1 / sin(Th / 2 * D), l = a * (e * e - 1), ax = (180 + Th) / 2, r = (f) => l / (e * cos(f * D) - 1), q = (f, R = r(f)) => [C[0] + R * cos((ax + f) * D), C[1] - R * sin((ax + f) * D)], m = acos(1 / e) / D;
    const lim = (s) => { let f = 0; while (r(f) > 0 && f < m - .3) { const P = q(s * f); if (P[0] < 14 || P[1] < 26 || P[0] > 380) break; f += .2; } return f; }, f1 = lim(1), f2 = lim(-1);
    const V = [C[0] - a / sin(Th / 2 * D) * 0, 0]; const y0 = C[1] - b, X = C[0] + a * e * cos(ax * D) * 1, Yc = C[1] - a * e * sin(ax * D);   // 二本の漸近線の交点は、対称軸の上で、中心から a·e
    p.line(12, y0, 384, y0, 'g', 1.3, '6 5').line(12, C[1], 384, C[1], 'g', 1, '2 5').line(X, Yc, X + 172 * cos(Th * D), Yc - 172 * sin(Th * D), 'g', 1.3, '6 5').line(...C, ...q(0, 176), 'g', 1.3, '8 4 2 4');
    p.fn((f) => q(f), f1, -f2, 'x', 2.8, {}, 140); p.dim(40, y0, 40, C[1]).text(52, (y0 + C[1]) / 2 + 5, '$b$', 'k', 'start').arc(X, Yc, 44, 0, Th, 'x', 1.4, 1).text(X + 56, Yc - 26, '$Θ$', 'x', 'start').dot(...C, 9, 's').text(C[0] + 14, C[1] + 22, '原子核', 's');
    const P = q(34); p.line(...C, ...P, 'x', 1.8).dot(...P, 6, 'x').arc(...C, 46, ax, ax + 34, 'x', 1.4, 1).text(C[0] - 52, C[1] - 44, '$φ$', 'x').text((C[0] + P[0]) / 2 - 8, (C[1] + P[1]) / 2 + 18, '$r$', 'x').text(q(0, 176)[0] - 8, q(0, 176)[1] + 2, '対称軸', 'g', 'end').arr(16, y0 - 14, 62, y0 - 14, 'v', 2.5).text(74, y0 - 9, '$p$', 'v', 'start');
  }), pan(300, 290, '前後の運動量の矢印を、根元をそろえて並べた二等辺三角形。長さはどちらもp、間の角度がΘで、先端どうしを結ぶ矢印がΔp', (p) => {
    const O = [40, 226], L = 178, A = [O[0] + L, O[1]], B = [O[0] + L * cos(Th * D), O[1] - L * sin(Th * D)], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; p.cap('運動量の変化');
    p.line(...O, ...M, 'g', 1.3, '6 4').arr(...O, ...A, 'v', 3).arr(...O, ...B, 'v', 3).arr(...A, ...B, 'a', 3).sq(...M, Th / 2 + 180, Th / 2 + 90).arc(...O, 40, 0, Th / 2).arc(...O, 46, Th / 2, Th).text(O[0] + 58, O[1] - 14, '$Θ/2$').text(O[0] + 40, O[1] - 46, '$Θ/2$').text(O[0] + L / 2, O[1] + 22, '前　$p$', 'v').text(O[0] + 16, O[1] - 100, '後　$p$', 'v', 'end').text(M[0] + 14, M[1] - 8, '$Δp$', 'a', 'start');
  })];
};

/* ---------- 第8章 ---------- */
F.frames = () => [pan(400, 236, '地面の原点から体への矢印rは、地面の原点から電車の中の基準点への矢印Rと、基準点から体への矢印r′をつないだもの。電車は加速度Aで動く', (p) => {
  const y = 184, O = [44, y], Q = [198, y], B = [296, 112]; train(p, 180, 180); p.arr(...O, ...Q, 'x', 3).arr(...Q, ...B, 'x', 3).arr(...O, ...B, 'x', 3).dot(...O).dot(...Q).dot(...B, 7, 's').text(B[0] + 14, B[1] + 5, '体', 's', 'start').text(44, y + 40, '地面の原点').text(222, y + 40, '電車の中の基準の点').text(168, y - 8, '$*R*$', 'x').text(150, 130, '$*r*$', 'x').text(268, 156, '$*r*′$', 'x').arr(256, 62, 316, 62, 'a', 3).text(326, 67, '$*A*$', 'a', 'start');
})];
F.turntable = () => [pan(340, 270, '真上から見た回る台。地面に決めた向きから測った角度θは、台が回った角度Ωtと、台の目盛りで測った角度θ′の和', (p) => {
  const C = [146, 158], R = 100, w = 34, t = 78, q = (a, r) => [C[0] + r * cos(a * D), C[1] - r * sin(a * D)]; p.circ(...C, R, 'g', 1.6, { fill: 1, op: .06 }).arr(...C, 326, C[1], 'g', 1.6).text(326, C[1] + 20, '地面に決めた向き', 'g', 'end');
  p.line(...C, ...q(w, 132), 's', 2.2).text(q(w, 138)[0] + 2, q(w, 138)[1] - 2, '台に描いた線', 's').line(...C, ...q(t, 88), 'x', 2.2).dot(...q(t, 88), 7, 'x').text(q(t, 88)[0] - 10, q(t, 88)[1] + 2, '球', 'x', 'end').arc(...C, 52, 0, w, 's', 1.6, 1).text(...q(w / 2, 70), '$Ωt$', 's').arc(...C, 52, w, t, 'x', 1.6, 1).text(...q((w + t) / 2, 68), '$θ′$', 'x').arc(...C, 26, 0, t, 'k', 1.6, 1).text(C[0] - 16, C[1] - 14, '$θ$').dot(...C, 4);
  p.arc(...C, 112, 178, 212, 's', 2, 1).text(12, 252, '台の回る向き', 's', 'start');
})];
F.latitude = () => [pan(400, 280, '緯度φの地点で、地球の自転の矢印Ωを、地面に垂直な分Ω sinφと、地面に沿った分Ω cosφに分けた図', (p) => {
  const C = [118, 168], R = 92, f = 38, q = (t, r = R) => [C[0] + r * cos(t * D), C[1] - r * sin(t * D)], P = q(f), W = 104; p.circ(...C, R, 'x', 1.8, { fill: 1, op: .08 }).line(C[0], 268, C[0], 56, 'g', 1.3, '8 4 2 4').arr(C[0], 60, C[0], 24, 'k', 2.6).text(C[0] - 12, 40, '$*Ω*$', 'k', 'end').line(C[0] - R, C[1], C[0] + R, C[1], 'g', 1.3).text(C[0] - 46, C[1] + 18, '赤道', 'g').arc(C[0], 52, 15, -165, -10, 'g', 1.6, 1);
  p.line(...C, ...P, 'g', 1.4).arc(...C, 34, 0, f).text(C[0] + 48, C[1] - 11, '$ϕ$').line(P[0] + 74 * sin(f * D), P[1] + 74 * cos(f * D), P[0] - 90 * sin(f * D), P[1] - 90 * cos(f * D), 'g', 1.3);
  const u = q(f, 1).map((v, i) => v - C[i]), T = [P[0], P[1] - W], V = [P[0] + W * sin(f * D) * u[0], P[1] + W * sin(f * D) * u[1]], H = [P[0] - W * cos(f * D) * sin(f * D), P[1] - W * cos(f * D) * cos(f * D)]; p.line(...T, ...V, 'g', 1.2, '4 4').line(...T, ...H, 'g', 1.2, '4 4').arr(...P, ...T, 'k', 3).arr(...P, ...V, 's', 3.5).arr(...P, ...H, 'g', 2).dot(...P, 5).arc(...P, 30, 90, 90 + f).text(P[0] - 13, P[1] - 38, '$ϕ$');
  p.text(T[0] + 8, T[1] + 8, '$*Ω*$', 'k', 'start').text(V[0] + 10, V[1] + 2, '$Ω "sin" ϕ$', 's', 'start').text(V[0] + 10, V[1] + 24, '地面をその場で回す分', 's', 'start').text(P[0] + 62, P[1] + 62, '地面', 'g', 'start');
})];

/* ---------- 第9章 ---------- */
F.twobody = () => [pan(400, 240, '原点Oから二つのものへの矢印r1とr2、2から1へ向かう矢印r、二つを結ぶ線の上にある重心への矢印R', (p) => {
  const O = [40, 212], A = [336, 134], B = [128, 52], m1 = 1, m2 = 3, G = [(A[0] * m1 + B[0] * m2) / 4, (A[1] * m1 + B[1] * m2) / 4]; p.arr(...O, A[0] - 10, A[1] + 2.6, 'x', 2.4).arr(...O, B[0] - 8, B[1] + 15, 'x', 2.4).arr(...O, G[0] - 3, G[1] + 4, 's', 2.4).arr(B[0] + 16, B[1] + 6.3, A[0] - 9, A[1] - 3.5, 'x', 3.4);
  p.circ(...B, 17, 'x', 1.8, { fill: 1, op: .3 }).circ(...A, 10, 'x', 1.8, { fill: 1, op: .3 }).dot(...G, 5, 's').dot(...O, 4).text(O[0] - 12, O[1] + 16, '$"O"$').text(B[0] - 24, B[1] - 6, '2（$m_2$）', 'k', 'end').text(A[0] + 14, A[1] + 6, '1（$m_1$）', 'k', 'start').text(200, 188, '$*r*_1$', 'x').text(66, 128, '$*r*_2$', 'x').text(134, 146, '$*R*$', 's').text(256, 86, '$*r*=*r*_1-*r*_2$', 'x', 'start').text(G[0] + 4, G[1] - 14, '重心', 's');
})];
F.rocketstep = () => {
  const ship = (p, x, y, w) => p.poly([[x - w, y - 15], [x + w * .5, y - 15], [x + w, y], [x + w * .5, y + 15], [x - w, y + 15]], 'x', 1.8, { fill: 1, close: 1, op: .22 });
  return [pan(340, 140, '吹き出す前。質量mのロケットが、速さvで右へ進む', (p) => { p.cap('吹き出す前'); ship(p, 170, 78, 52); p.text(162, 84, '$m$').arr(222, 78, 288, 78, 'v', 3).text(256, 66, '$v$', 'v'); }),
    pan(340, 140, '短い時間の後。質量が少し減ったロケットは、少し速く右へ進み、吹き出したガスの速さは、地面から見てv引くuになる', (p) => { p.cap('短い時間の後'); ship(p, 196, 78, 52); p.text(190, 84, '$m-"d"m′$').arr(248, 78, 322, 78, 'v', 3).text(288, 66, '$v+"d"v$', 'v').circ(74, 78, 13, 'g', 1.6, { fill: 1, op: .3 }).circ(88, 70, 8, 'g', 1.4, { fill: 1, op: .3 }).circ(90, 87, 7, 'g', 1.4, { fill: 1, op: .3 }).text(78, 116, 'ガス $"d"m′$', 'g').text(78, 52, '$v-u$', 'v').arr(60, 78, 30, 78, 'v', 3); })];
};

/* ---------- 第10章 ---------- */
F.parallel = () => [pan(400, 230, '重心Gを原点とし、横へhだけずらした点に新しい軸を立てる。質量miの部分は、重心からxi、yiの所にある', (p) => {
  const G = [150, 142], A = [258, 142], M = [206, 62], s = Array.from({ length: 72 }, (_, i) => { const t = i * 5 * D, r = 1 + .08 * cos(3 * t) + .06 * sin(2 * t); return [G[0] + 22 + 128 * r * cos(t), G[1] - 10 - 82 * r * sin(t)]; }); p.poly(s, 'x', 1.8, { fill: 1, close: 1, op: .1 });
  p.arr(16, G[1], 384, G[1], 'g', 1.3).arr(G[0], 224, G[0], 14, 'g', 1.3).text(384, G[1] + 18, '$x$', 'g').text(G[0] - 12, 24, '$y$', 'g').line(...G, ...M, 'x', 2.2).line(...A, ...M, 's', 2.2).line(M[0], M[1], M[0], G[1], 'g', 1.2, '4 4').dot(...M, 7, 'x').dot(...G, 5).dot(...A, 5, 's').dim(G[0], G[1] + 34, A[0], A[1] + 34).line(A[0], A[1], A[0], A[1] + 42, 'g', 1, '3 3').text(204, G[1] + 52, '$h$');
  p.text(G[0] - 12, G[1] + 20, '$"G"$').text(A[0] + 8, A[1] + 20, '新しい軸', 's', 'start').text(M[0] + 12, M[1] - 6, '$m_i$', 'x', 'start').text(178, G[1] + 18, '$x_i$', 'g').text(M[0] - 6, G[1] - 14, '$y_i$', 'g', 'end');
})];
F.topvec = () => {
  const T = 36 * D, u = [sin(T), 0, cos(T)], sc = (v, k) => v.map((x) => x * k);
  return [pan(340, 280, '傾いたこま。支点から重心への矢印rは軸に沿って斜め上を向き、重力は真下、トルクNは、その両方に垂直で水平、奥を向く。自転の角運動量Lは軸に沿う', (p) => {
    const c = cam(140, 212, 100, -32, 36), O = c(0, 0, 0), G = c(...sc(u, .95)), rim = (t) => { const a = .52, e2 = [0, 1, 0], e1 = [cos(T), 0, -sin(T)]; return c(...[0, 1, 2].map((i) => u[i] * .95 + a * (e1[i] * cos(t * D) + e2[i] * sin(t * D)))); };
    p.fn((t) => c(.95 * cos(t * D), .95 * sin(t * D), 0), 0, 360, 'g', 1, { dash: '3 4' }).line(...O, c(0, 0, 2)[0], c(0, 0, 2)[1], 'g', 1.2, '6 5').fn(rim, 0, 360, 'x', 1.8, { fill: 1, close: 1, op: .16 }).line(...O, ...c(...sc(u, 1.35)), 'g', 4).arr(...O, ...G, 'x', 3).arr(...G, ...c(...sc(u, 2.05)), 's', 3);
    p.arr(...G, G[0], G[1] + 84, 'a', 3).arr(...O, ...c(0, 1.05, 0), 'k', 3).dot(...O, 4.5).dot(...G, 4.5, 'x'); const e = c(...sc(u, 2.05));
    p.text(e[0] + 12, e[1] + 4, '$*L*$', 's', 'start').text(G[0] - 32, G[1] + 42, '$*r*$', 'x').text(G[0] + 10, G[1] + 82, '$M*g*$', 'a', 'start').text(c(0, 1.05, 0)[0] - 6, c(0, 1.05, 0)[1] - 12, '$*N*$（水平）', 'k').text(O[0] - 10, O[1] + 24, '支点');
  }), pan(340, 280, '角運動量Lの先が、水平な円を描く図。短い時間の変化dLはトルクNの向きを向き、円の半径はL sinθ', (p) => {
    const c = cam(160, 262, 92, -32, 36), k = 2.05, h = k * cos(T), r = k * sin(T), O = c(0, 0, 0), Z = c(0, 0, h), at = (t) => c(r * cos(t * D), r * sin(t * D), h), a = 34;
    p.cap('$*L*$ の先の動き').line(...O, ...c(0, 0, h + .34), 'g', 1.2, '6 5').fn(at, 0, 360, 'g', 1.4, {}, 90).line(...Z, ...at(0), 'g', 1.4).line(...Z, ...at(a), 'g', 1.4, '4 4').arr(...O, ...at(a), 's', 1.8, '5 4').arr(...O, ...at(0), 's', 3).arr(...at(0), ...at(a), 'k', 3.4).dot(...O, 4.5).dot(...Z, 3, 'g');
    p.fn((t) => c(.62 * sin(t * D), 0, .62 * cos(t * D)), 0, 36, 'g', 1.3, {}, 12).text(c(.75 * sin(18 * D), 0, .75 * cos(18 * D))[0], c(.75 * sin(18 * D), 0, .75 * cos(18 * D))[1] + 2, '$θ$');
    const e = at(0), f = at(a); p.text(e[0] - 8, e[1] + 46, '$*L*$', 's', 'start').text((e[0] + f[0]) / 2 + 8, (e[1] + f[1]) / 2 - 12, '$"d"*L*=*N* "d"t$', 'k', 'start').text((Z[0] + e[0]) / 2 + 2, (Z[1] + e[1]) / 2 + 24, '$L "sin" θ$', 'g');
  })];
};
F.dumbbell = () => [[1, 'ある瞬間'], [-1, '半回転した後']].map(([s, t]) => pan(300, 270, `${t}。両端におもりをつけた棒が、鉛直な軸のまわりを、傾いたまま回る。角速度は鉛直、角運動量は棒に垂直で斜めを向く`, (p) => {
  const C = [150, 164], a = 58, L = 92, n1 = [s * sin(a * D), -cos(a * D)], A = [C[0] + L * n1[0], C[1] + L * n1[1]], B = [C[0] - L * n1[0], C[1] - L * n1[1]]; p.cap(t).line(C[0], 256, C[0], 40, 'g', 1.3, '8 4 2 4').line(...A, ...B, 'g', 5);
  const mk = (P, away) => { p.circ(...P, 15, 'x', 1.8, { fill: 1, op: .25 }); if (away) p.line(P[0] - 6, P[1] - 6, P[0] + 6, P[1] + 6, 'v', 2.4).line(P[0] - 6, P[1] + 6, P[0] + 6, P[1] - 6, 'v', 2.4); else p.dot(...P, 4, 'v'); }; mk(A, s > 0); mk(B, s < 0);
  const l = [-s * cos(a * D), -sin(a * D)]; p.arr(...C, C[0], C[1] - 104, 'k', 3).arr(...C, C[0] + l[0] * 112, C[1] + l[1] * 112, 's', 3).sq(...C, 90 + s * (90 - a), s > 0 ? 90 - a : 90 + a, 12).dot(...C, 4.5);
  p.text(C[0] + s * 16, C[1] - 92, '$*ω*$', 'k').text(C[0] + l[0] * 112 - s * 16, C[1] + l[1] * 112 + 8, '$*L*$', 's');
}));
F.bulge = () => [pan(420, 230, '赤道がふくらんだ地球の、太陽に近い側のふくらみが、遠い側より強く引かれ、傾いた軸を起こす向きのトルクになる', (p) => {
  const C = [280, 122], t = 23.4, R = 62, k = 1.22, ax = [sin(t * D), -cos(t * D)], eq = [-cos(t * D), -sin(t * D)], q = (a, b) => [C[0] + a * eq[0] + b * ax[0], C[1] + a * eq[1] + b * ax[1]];
  p.line(56, C[1], 412, C[1], 'g', 1, '2 5').fn((s) => q(R * k * cos(s * D), R * sin(s * D)), 0, 360, 'x', 1.8, { fill: 1, close: 1, op: .14 }, 80).circ(...C, R, 'g', 1.2, { dash: '4 4' }).line(...q(0, -92), ...q(0, 92), 'k', 2.4).line(...q(-R * k, 0), ...q(R * k, 0), 'g', 1.3);
  const N = q(R * k - 4, 0), Fz = q(-R * k + 4, 0); p.arr(...N, N[0] - 92, N[1], 'a', 3.6).arr(...Fz, Fz[0] - 46, Fz[1], 'a', 3.6).dot(...N, 4.5).dot(...Fz, 4.5).dot(34, C[1], 22, 's').text(34, C[1] + 42, '太陽', 's').text(N[0] - 50, N[1] - 12, '強く引く', 'a').text(Fz[0] - 26, Fz[1] + 22, '弱く引く', 'a').text(q(0, -92)[0] - 8, q(0, -92)[1] + 8, '自転の軸', 'k', 'end');
  p.arc(...C, 100, 62, 88, 's', 2.4, 1).text(C[0] - 8, 26, '起こす向き', 's', 'end');
})];

/* ---------- 第11章 ---------- */
F.couple = () => [['一直線上で押し合う', 0, '二つの力が同じ直線の上にあり、棒は動き出しも回り出しもしない'], ['両端を逆向きに押す', 1, '二つの力の合計は0だが、同じ直線の上になく、棒は左回りに回り出す']].map(([t, m, d]) => pan(340, 190, `棒に、大きさが同じで逆向きの二つの力がはたらく。${d}`, (p) => {
  p.cap(t); const C = [170, 106]; p.poly([[80, 99], [260, 99], [260, 113], [80, 113]], 'x', 1.8, { fill: 1, close: 1, op: .22 }).dot(...C, 4); if (!m) p.arr(22, 106, 80, 106, 'a', 3.4).arr(318, 106, 260, 106, 'a', 3.4).text(170, 160, '力の合計 0、トルクの合計 0', 'g');
  else p.arr(252, 164, 252, 114, 'a', 3.4).arr(88, 48, 88, 98, 'a', 3.4).arc(...C, 36, 20, 78, 's', 2.4, 1).arc(...C, 36, 200, 258, 's', 2.4, 1).text(170, 180, '力の合計 0、トルクは残る', 'g');
}));
F.pivot = () => [['重心が支点の下', 1, 'もどす', '支点より下にある重心は、傾けると上がり、重力がもとへ戻す向きに回す'], ['重心が支点の上', -1, '倒す', '支点より上にある重心は、傾けると下がり、重力がさらに倒す向きに回す']].map(([t, s, w, d]) => pan(300, 270, d, (p) => {
  const P = [140, s > 0 ? 66 : 214], L = 122, a = 30, G = [P[0] + L * sin(a * D), P[1] + s * L * cos(a * D)]; p.cap(t).line(P[0], P[1] - (s > 0 ? 10 : 150), P[0], P[1] + (s > 0 ? 160 : 10), 'g', 1.3, '6 5').line(...P, ...G, 'x', 6).line(G[0], P[1], ...G, 'g', 1.2, '4 4').line(...P, G[0], P[1], 's', 2).arr(...G, G[0], G[1] + 60, 'a', 3.4).dot(...G, 7, 'x').dot(...P, 6);
  if (s > 0) p.fn((t2) => [P[0] + L * sin(t2 * D), P[1] + L * cos(t2 * D)], -14, 42, 'g', 1.1, { dash: '3 4' }).arc(...P, 40, -90, -90 + a).text(P[0] + 13, P[1] + 58, '$θ$'); else p.fn((t2) => [P[0] + L * sin(t2 * D), P[1] - L * cos(t2 * D)], -14, 52, 'g', 1.1, { dash: '3 4' }).arc(...P, 40, 90, 90 - a).text(P[0] + 13, P[1] - 48, '$θ$');
  p.text((P[0] + G[0]) / 2 + 14, (P[1] + G[1]) / 2 + 6 + (s < 0 ? 10 : 0), '$ℓ$', 'x', 'start').text(G[0] + 10, G[1] + 52, '$Mg$', 'a', 'start').text(G[0] + 12, G[1] + 2, '重心', 'x', 'start').text(P[0] - 10, P[1] + (s > 0 ? -2 : 18), '支点', 'k', 'end').text(G[0] - 4, P[1] + (s > 0 ? -10 : 20), '腕の長さ', 's', 'start');
  if (s > 0) p.arc(...P, L + 0, -90 + a - 9, -90 + 5, 's', 2.6, 1).text(P[0] + 4, P[1] + L + 28, w, 's', 'end'); else p.arc(...P, L, 90 - a - 8, 90 - a - 32, 's', 2.6, 1).text(G[0] + 48, G[1] + 46 - 60, w, 's', 'start');
}));
F.tipping = () => [[12, '少し傾けたとき', '重心は支点の角より内側にあり、重力は箱を戻す'], [0, '倒れ始める傾き', '重心が支点の角の真上に来た。底の半分b/2と、重心の高さhと、傾きθの直角三角形ができる']].map(([t, s, d]) => pan(300, 250, d, (p) => {
  const b = 92, h = 74, a = t || atan(b / 2 / h) / D, P = [172, 218], q = (x, y) => [P[0] + x * cos(a * D) + y * sin(a * D), P[1] + x * sin(a * D) - y * cos(a * D)], G = q(-b / 2, h); p.cap(s).line(20, P[1], 286, P[1], 'g', 1.6).poly([q(0, 0), q(-b, 0), q(-b, 2 * h), q(0, 2 * h)], 'x', 1.8, { fill: 1, close: 1, op: .15 });
  p.line(P[0], P[1], P[0], 46, 'g', 1.2, '5 5'); if (!t) { p.line(...q(-b / 2, 0), ...G, 'k', 2.4).line(...P, ...q(-b / 2, 0), 's', 3).sq(...q(-b / 2, 0), -a, 90 - a).text(q(-b / 2 - 13, h / 2)[0], q(-b / 2 - 13, h / 2)[1] + 5, '$h$').text(q(-b / 4, -18)[0] - 6, q(-b / 4, -18)[1] + 4, '$b/2$', 's').arc(...G, 34, -90 - a, -90).text(G[0] - 11, G[1] + 50, '$θ$'); }
  p.arc(...P, 62, 180, 180 - a, 'g', 1.3).text(P[0] - 78, P[1] - (t ? 6 : 14), '$θ$').arr(...G, G[0], G[1] + (t ? 62 : 0) + (t ? 0 : -.01), 'a', 3.2); if (!t) p.o.splice(-2, 2); p.dot(...G, 6, 'x').dot(...P, 5).text(G[0] + (t ? -10 : 10), G[1] - 8, '重心', 'x', t ? 'end' : 'start').text(P[0] + 8, P[1] + 20, '支点の角', 'k');
  if (t) p.text(G[0] - 8, G[1] + 58, '$Mg$', 'a', 'end').arc(...P, 158, 108, 121, 's', 2.4, 1).text(54, 62, 'もどす', 's');
}));

/* ---------- 書きこむ ---------- */
exports.sync = (write) => {
  const root = path.join(__dirname, '..'), bad = [], used = new Set();
  for (const d of ['physics', 'math', 'problems', 'solutions']) for (const f of fs.readdirSync(path.join(root, d)).filter((x) => x.endsWith('.html'))) {
    const p = path.join(root, d, f), s = fs.readFileSync(p, 'utf8');
    const t = s.replace(/(<figure class="fig[^"]*" data-fig="(\w+)">[\s\S]*?<!--fig-->)[\s\S]*?(<!--\/fig-->)/g, (_, a, k, z) => { if (!F[k]) { bad.push(`${d}/${f} 図の描き方がない ${k}`); return _; } used.add(k); return `${a}\n<div class="stage">\n${F[k]().map((q) => q.svg()).join('\n')}\n</div>\n${z}`; });
    if ((s.match(/data-fig="/g) || []).length !== (s.match(/<!--\/fig-->/g) || []).length) bad.push(`${d}/${f} 図の <!--fig--> の印がそろっていない`);
    if (t !== s) { if (write) { fs.writeFileSync(p, t); console.log('書きこみ', `${d}/${f}`); } else bad.push(`${d}/${f} 止まった図が古い（node tools/figs.cjs を動かす）`); }
  }
  for (const k in F) if (!used.has(k)) bad.push(`どのページからも使われていない図 ${k}`);
  return bad;
};
if (require.main === module) { const bad = exports.sync(!process.argv.includes('--check')); bad.forEach((b) => console.log('NG  ', b)); console.log(`図 ${Object.keys(F).length}　→　NG ${bad.length} 件`); process.exitCode = bad.length ? 1 : 0; }
