/* ============================================================
   問題セット：解析力学 第2章「ラグランジュ方程式を使う」
   書き方は data/problems/cm-06.js の冒頭を参照
   ============================================================ */
{
const R = String.raw;
TB.sets['am-02'] = { ch: 'am-02', lead: R`数値は特に断らないかぎり、有効数字2桁で答える。重力加速度は \(g=9.8\ \mathrm{m/s^2}\) とし、摩擦と空気の抵抗は無視する。`, list: [

/* ───────── 準備運動 ───────── */
{ id: 1, lv: 0, t: '循環座標を見つける', at: ['am-02', 's4', '物理編 第4節'],
  q: R`<p>ラグランジアン \(L=\dfrac m2\left(\dot r^2+r^2\dot\theta^2+\dot z^2\right)-ar^2-mgz\) がある（\(a\) は定数）。時間がたっても変わらない一般化運動量は、どれか。</p>`,
  hints: [R`\(L\) に、そのままの形では現れない座標はどれか。\(\dot\theta\) と \(\theta\) は、別の変数とみなす。`, R`見つけた座標の速度で、\(L\) を偏微分する。`],
  ans: { type: 'choice', opts: [
    [R`\(mr^2\dot\theta\)`, 1, R`\(\theta\) だけが \(L\) に現れない。`],
    [R`\(m\dot\theta\)`, 0, R`\(\theta\) が循環座標であることは正しい。\(\dot\theta\) で微分するとき、かかっている \(r^2\) を残そう。`],
    [R`\(m\dot z\)`, 0, R`\(z\) は、重力の項 \(mgz\) に現れている。`],
    [R`\(m\dot r\)`, 0, R`\(r\) は、\(r^2\dot\theta^2\) と \(ar^2\) に現れている。`]] },
  sol: { idea: R`<p>座標を一つずつ見て、\(L\) の中にあるかどうかを確かめる。速度があっても、座標そのものがなければよい。</p>`,
    steps: [
      [R`\frac{\partial L}{\partial\theta}&=0`, R`\(r\) と \(z\) は現れるが、\(\theta\) は現れない`],
      [R`p_\theta&=\frac{\partial L}{\partial\dot\theta}=mr^2\dot\theta`]],
    final: R`\[p_\theta=mr^2\dot\theta\]`,
    check: R`<p>力は、軸に向かう \(-2ar\) と、下向きの \(mg\) だけで、軸のまわりのトルクは0である。軸のまわりの角運動量が一定になることと合っている。</p>`,
    mean: R`<p>力の向きを調べなくても、\(L\) の見た目だけで、変わらない量がわかる。\(x,y,z\) で書くと \(ar^2=a(x^2+y^2)\) となり、\(x\) も \(y\) も現れてしまう。変わらない量が見えるかどうかは、座標の選び方しだいである。</p>` } },

{ id: 2, lv: 0, t: '2乗を展開して微分する', at: ['am-02', 's3', '物理編 第3節'],
  q: R`<p>\(L=\dfrac m2\left\{(\dot x-\Omega y)^2+(\dot y+\Omega x)^2\right\}\) のとき、\(\dfrac{\partial L}{\partial y}\) はどれか。</p>`,
  hints: [R`\(y\) は、1番目のかっこの中にだけある。`, R`中身の微分 \(-\Omega\) を、かけ忘れないようにする。`],
  ans: { type: 'choice', opts: [
    [R`\(-m\Omega\dot x+m\Omega^2y\)`, 1, R`中身の微分をかけ、展開した形。`],
    [R`\(m(\dot x-\Omega y)\)`, 0, R`\(\dot x\) で微分した結果である。中身を \(y\) で微分した \(-\Omega\) が要る。`],
    [R`\(m\Omega\dot x-m\Omega^2y\)`, 0, R`中身の微分の符号が逆である。`],
    [R`\(-m\Omega\dot x-m\Omega^2y\)`, 0, R`展開するときの、\((-\Omega)\times(-\Omega y)\) の符号を確かめよう。`]] },
  sol: { idea: R`<p>合成関数の微分を使う。展開してから微分しても同じになる。</p>`,
    steps: [
      [R`\frac{\partial L}{\partial y}&=m(\dot x-\Omega y)\cdot(-\Omega)`, R`<a data-m="chain">合成関数の微分</a>`],
      [R`&=-m\Omega\dot x+m\Omega^2y`]],
    final: R`\[-m\Omega\dot x+m\Omega^2y\]`,
    check: R`<p>展開した \(L\) の中で \(y\) を含むのは、\(-m\Omega\dot xy+\frac m2\Omega^2y^2\)。これを \(y\) で微分しても、同じになる。</p>`,
    mean: R`<p>第2項は遠心力である。第1項は、コリオリ力の半分にあたる。残りの半分は、\(\dot y\) で微分したものを時間で微分するときに出てくる。コリオリ力に2がつくのは、二つの場所から同じものが出るからである。</p>` } },

/* ───────── 基本 ───────── */
{ id: 3, lv: 1, t: '玉はどこまで登るか', at: ['am-02', 's2', '物理編 第2節'],
  q: R`<p>半径10 cmの輪を、縦の直径を軸にして、毎秒2.0回の速さで回す。通した玉は、底から測って何度の所に落ち着くか。</p>`,
  hints: [R`\(\Omega=2\pi\times2.0\) rad/s。まず、境目の速さを超えているかを確かめる。`, R`\(\cos\theta=\dfrac{9.8}{0.10\times12.57^2}\)`],
  ans: { type: 'num', val: 51.65, tol: .02, unit: '度' },
  sol: { idea: R`<p>落ち着く角度の式を使う前に、\(g/(R\Omega^2)\) が1より小さいことを確かめる。</p>`,
    steps: [
      [R`\Omega&=2\pi\times2.0=12.6\ \mathrm{rad/s}`],
      [R`\cos\theta&=\frac g{R\Omega^2}=\frac{9.8}{0.10\times157.9}=0.62`, R`1より小さいので、底ではない場所がある`],
      [R`\theta&=52^\circ`]],
    final: R`<p>約52°</p>`,
    check: R`<p>境目の毎秒1.6回を超えている。輪と一緒に回る人から見ると、遠心力 \(mR\Omega^2\sin\theta\) と重力 \(mg\) の比が \(\tan\theta\) に等しい。\(0.10\times157.9\times0.784/9.8=1.26=\tan51.6^\circ\) で合っている。</p>`,
    mean: R`<p>半径0.10 mの輪の代わりに、長さ0.10 mの糸の先のおもりを回しても、同じ角度になる（円錐振り子）。輪の力と糸の張力は、どちらも中心を向く分しか効いていない。</p>` } },

{ id: 4, lv: 1, t: '発車する電車のつり革', at: ['am-02', 's3', '物理編 第3節'],
  q: R`<p>電車が、一定の加速度2.0 m/s²で発車した。つり革は、鉛直から何度傾いた向きのまわりで揺れるか。支点が \(\frac12at^2\) で動く振り子として、ラグランジアンから求めよ。</p>`,
  hints: [R`真下から、電車の後ろ向きに測った角度を \(\theta\) とする。慣性系で見た水平の位置は \(\frac12at^2-l\sin\theta\) である。`, R`\(T=\dfrac m2\left(a^2t^2-2atl\dot\theta\cos\theta+l^2\dot\theta^2\right)\)`, R`運動方程式は \(l\ddot\theta=a\cos\theta-g\sin\theta\) となる。`],
  ans: { type: 'num', val: 11.53, tol: .045, unit: '度' },
  sol: { idea: R`<p>慣性力を書かずに、慣性系から見た速さで \(T\) を書く。</p>`,
    steps: [
      [R`\dot x&=at-l\dot\theta\cos\theta,\qquad\dot y=l\dot\theta\sin\theta`],
      [R`L&=\frac m2\left(a^2t^2-2atl\dot\theta\cos\theta+l^2\dot\theta^2\right)+mgl\cos\theta`],
      [R`\frac{\partial L}{\partial\dot\theta}&=-matl\cos\theta+ml^2\dot\theta`],
      [R`\dv{}{t}\frac{\partial L}{\partial\dot\theta}&=-mal\cos\theta+matl\dot\theta\sin\theta+ml^2\ddot\theta`, R`\(t\) も \(\theta\) も微分する`],
      [R`\frac{\partial L}{\partial\theta}&=matl\dot\theta\sin\theta-mgl\sin\theta`],
      [R`l\ddot\theta&=a\cos\theta-g\sin\theta`, R`\(matl\dot\theta\sin\theta\) は両辺から消える`],
      [R`\tan\theta&=\frac ag=\frac{2.0}{9.8}`, R`加速度が0になる向き`]],
    final: R`<p>約12°（後ろ向き）</p>`,
    check: R`<p>\(a=0\) なら真下になる。時刻 \(t\) をじかに含む項が消えたので、つり合いの角度は、時間がたっても変わらない。</p>`,
    mean: R`<p>\(a\cos\theta\) の項が、電車の中の人が感じる慣性力である。\(T\) に \(at\) を正しく入れただけで、ひとりでに現れた。</p>` } },

{ id: 5, lv: 1, t: 'どれが間違いか', at: ['am-02', 's4', '物理編 第4節'],
  q: R`<p>平面の中心力の運動で、\(p_\theta=mr^2\dot\theta\) が一定であることを使い、\(r\) だけの運動方程式を作りたい。正しい進め方はどれか。</p>`,
  hints: [R`本文の「よくある誤解」を思い出そう。偏微分では、何を止めているか。`],
  ans: { type: 'choice', opts: [
    [R`\(r\) のラグランジュ方程式を作ってから、\(\dot\theta=p_\theta/(mr^2)\) を入れる`, 1, R`偏微分が終わっているので、代入してよい。`],
    [R`\(\dot\theta=p_\theta/(mr^2)\) を \(L\) に入れてから、\(r\) で偏微分する`, 0, R`\(r\) を動かすと \(\dot\theta\) まで変わってしまい、\(p_\theta^2/(mr^3)\) の符号が逆になる。`],
    [R`\(p_\theta\) が一定なので、\(\dot\theta\) も一定として \(L\) に入れる`, 0, R`一定なのは \(p_\theta\) で、\(\dot\theta\) は \(r\) が変われば変わる。`],
    [R`\(\theta\) は循環座標なので、\(\dot\theta\) の項を \(L\) から消す`, 0, R`\(\theta\) が現れないだけで、\(\dot\theta\) の項は、\(r\) の方程式に遠心力として効く。`]] },
  sol: { idea: R`<p>\(\partial L/\partial r\) は、\(\dot\theta\) を止めて \(r\) だけを動かすという意味である。代入すると、この意味が変わる。</p>`,
    steps: [
      [R`m\ddot r&=mr\dot\theta^2-U'(r)`, R`先に方程式を作る`],
      [R`&=\frac{p_\theta^2}{mr^3}-U'(r)`, R`それから代入する`],
      R`先に代入した場合は、`,
      [R`L&\to\frac m2\dot r^2+\frac{p_\theta^2}{2mr^2}-U`],
      [R`m\ddot r&=-\frac{p_\theta^2}{mr^3}-U'(r)`, R`符号が違う。間違い`]],
    final: R`<p>方程式を作ってから、代入する。</p>`,
    check: R`<p>力がないとき（\(U=0\)）、まっすぐ進む粒は、最も近い点を過ぎると中心から離れていく。\(\ddot r\) は正のはずで、正しい式と合う。</p>`,
    mean: R`<p>エネルギーに代入するのは、かまわない。エネルギーは、偏微分する対象ではなく、値そのものだからである。有効ポテンシャルは、エネルギーから作れば間違えない。</p>` } },

/* ───────── 標準 ───────── */
{ id: 6, lv: 2, t: '登った場所での、小さな揺れ', at: ['am-02', 's2', '物理編 第2節'],
  q: R`<p>問3の輪（半径10 cm、毎秒2.0回）で、落ち着いた場所にある玉を軽くつついた。小さく揺れる周期は何秒か。</p>`,
  hints: [R`運動方程式 \(\ddot\theta=\sin\theta\left(\Omega^2\cos\theta-\dfrac gR\right)\) で、\(\theta=\theta_0+\epsilon\) とおき、\(\epsilon\) の1次まで残す。`, R`かっこの中は、\(\theta_0\) で0になる。だから、変化を考えるのは、かっこの中だけでよい。`, R`\(\ddot\epsilon=-\Omega^2\sin^2\theta_0\,\epsilon\)`],
  ans: { type: 'num', val: .6375, tol: .02, unit: '秒' },
  sol: { idea: R`<p>落ち着く場所のまわりで、右辺を1次まで展開する。</p>`,
    steps: [
      [R`\Omega^2\cos(\theta_0+\epsilon)-\frac gR&\simeq-\Omega^2\sin\theta_0\,\epsilon`, R`<a data-m="taylor">テイラー展開</a>の1次。定数の項は0`],
      [R`\ddot\epsilon&\simeq-\Omega^2\sin^2\theta_0\,\epsilon`, R`前の \(\sin\theta\) は \(\sin\theta_0\) としてよい`],
      [R`\tau&=\frac{2\pi}{\Omega\sin\theta_0}=\frac{0.50}{0.784}=0.64\ \text秒`, R`\(2\pi/\Omega\) は、輪が1回転する時間の0.50秒。周期を \(\tau\) とした`]],
    final: R`<p>0.64秒</p>`,
    check: R`<p>境目に近づくと \(\sin\theta_0\to0\) で、周期はどこまでも長くなる。谷底が平らになることと合っている。</p>`,
    mean: R`<p>境目の近くで揺れが遅くなるのは、姿が急に変わる多くの現象に見られる前ぶれである。湖や気候の急な変化の前にも、乱れからの戻りが遅くなることが知られていて、前ぶれを見つける手がかりとして研究されている。</p>` } },

{ id: 7, lv: 2, t: '穴を通した二つのおもり', at: ['am-02', 's4', '物理編 第4節'],
  q: R`<p>本文の、机の穴を通した糸の問題で、\(m=M=0.50\) kgとする。\(m\) は、半径0.30 mの円を描いて回り、\(M\) は止まっている。\(M\) を下へ軽くつつくと、上下に小さく揺れる。周期は何秒か。</p>`,
  hints: [R`円運動の条件は \(\dfrac{p_\theta^2}{mr_0^3}=Mg\) である。`, R`\(r=r_0+\epsilon\) とおくと、右辺の変化は \(-\dfrac{3p_\theta^2}{mr_0^4}\epsilon\) となる。`, R`\((m+M)\ddot\epsilon=-\dfrac{3Mg}{r_0}\epsilon\)`],
  ans: { type: 'num', val: .8976, tol: .02, unit: '秒' },
  sol: { idea: R`<p>角運動量を一定にしたまま、距離だけの方程式を、つり合いのまわりで展開する。</p>`,
    steps: [
      [R`(m+M)\ddot r&=\frac{p_\theta^2}{mr^3}-Mg`],
      [R`(m+M)\ddot\epsilon&\simeq-\frac{3p_\theta^2}{mr_0^4}\epsilon`, R`\(r^{-3}\) を微分すると \(-3r^{-4}\)`],
      [R`&=-\frac{3Mg}{r_0}\epsilon`, R`円運動の条件を使って、\(p_\theta\) を消す`],
      [R`\omega&=\sqrt{\frac{3Mg}{(m+M)r_0}}=\sqrt{\frac{3\times0.50\times9.8}{1.0\times0.30}}=7.0\ \mathrm{rad/s}`],
      [R`\tau&=\frac{2\pi}{7.0}=0.90\ \text秒`]],
    final: R`<p>0.90秒</p>`,
    check: R`<p>円を回る角速度は \(\sqrt{Mg/(mr_0)}=5.7\) rad/s。揺れのほうが少し速く、比は \(\sqrt{3m/(m+M)}=\sqrt{1.5}\simeq1.2\) になる。分数で書けない数なので、軌道は閉じない。</p>`,
    mean: R`<p>つついても \(M\) が落ちてしまわないのは、角運動量が一定だからである。机に摩擦があれば、角運動量が減り、\(M\) は少しずつ下がっていく。</p>` } },

{ id: 8, lv: 2, t: '振り子の、いちばん強い張力', at: ['am-02', 's6', '物理編 第6節'],
  q: R`<p>長さ \(l\) の軽い糸の先に、0.20 kgのおもりをつけ、糸が水平になるまで持ち上げて、静かに放す。いちばん低い所を通るときの張力は何 Nか。未定乗数を使って求めよ。</p>`,
  hints: [R`支点からの距離 \(r\) と、真下からの角度 \(\theta\) を座標にとり、\(L\) に \(\lambda(r-l)\) を加える。`, R`\(r\) の方程式に \(r=l\) を入れると、\(0=ml\dot\theta^2+mg\cos\theta+\lambda\) となる。`, R`エネルギー保存から、いちばん低い所では \(l\dot\theta^2=2g\) である。`],
  ans: { type: 'num', val: 5.88, tol: .02, unit: 'N' },
  sol: { idea: R`<p>糸の長さが変わる向きも、いったん座標として残す。</p>`,
    steps: [
      [R`L&=\frac m2\left(\dot r^2+r^2\dot\theta^2\right)+mgr\cos\theta+\lambda(r-l)`],
      [R`m\ddot r&=mr\dot\theta^2+mg\cos\theta+\lambda`],
      [R`\lambda&=-ml\dot\theta^2-mg\cos\theta`, R`\(r=l\)、\(\ddot r=0\) を入れる`],
      [R`&=-2mg-mg=-3mg`, R`いちばん低い所。\(l\dot\theta^2=2g\)、\(\cos\theta=1\)`],
      [R`|\lambda|&=3\times0.20\times9.8=5.9\ \mathrm N`]],
    final: R`<p>5.9 N</p>`,
    check: R`<p>\(\lambda\) が負なのは、\(r\) が減る向き、つまり支点へ引く力だからである。止まっているときの張力は \(mg=2.0\) Nで、その3倍になる。</p>`,
    mean: R`<p>糸の長さ \(l\) は、答えに現れない。長い振り子は速く通るが、曲がり方がゆるやかなので、打ち消し合う。水平から振り下ろすブランコの綱には、体重の3倍に耐える強さが要る。</p>` } },

/* ───────── 発展 ───────── */
{ id: 9, lv: 3, t: '眠りごまの限界', at: ['am-02', 's5', '物理編 第5節'],
  q: R`<p>まっすぐ立って回るこまがある。先端のまわりの慣性モーメントは \(I_1=2.0\times10^{-4}\)、\(I_3=5.0\times10^{-5}\ \mathrm{kg\,m^2}\)、質量は0.10 kg、先端から重心までは4.0 cmである。立ったままでいられる自転の速さは、最低で毎秒何回か。</p>`,
  hints: [R`まっすぐ立っているとき、\(p_\phi=p_\psi=I_3\omega_3\) である。`, R`\(\theta\) が小さいとき、\(1-\cos\theta\simeq\dfrac{\theta^2}2\)、\(\sin\theta\simeq\theta\) を使って、有効ポテンシャルを \(\theta^2\) の項まで求める。`, R`\(U_{\mathrm{eff}}\simeq\left(\dfrac{I_3^2\omega_3^2}{8I_1}-\dfrac{Mg\ell}2\right)\theta^2+\text{定数}\)`],
  ans: { type: 'num', val: 17.83, tol: .02, unit: '回' },
  sol: { idea: R`<p>立っている状態は、有効ポテンシャルの \(\theta=0\) にいる状態である。そこが谷か山かを、\(\theta^2\) の係数の符号で決める。</p>`,
    steps: [
      [R`U_{\mathrm{eff}}&=\frac{I_3^2\omega_3^2(1-\cos\theta)^2}{2I_1\sin^2\theta}+Mg\ell\cos\theta`, R`\(p_\phi=p_\psi=I_3\omega_3\)`],
      [R`&\simeq\frac{I_3^2\omega_3^2}{8I_1}\theta^2+Mg\ell\left(1-\frac{\theta^2}2\right)`, R`\((\theta^2/2)^2/\theta^2=\theta^2/4\)`],
      [R`\frac{I_3^2\omega_3^2}{8I_1}&\gt\frac{Mg\ell}2`, R`谷になる条件`],
      [R`\omega_3&\gt\frac{2\sqrt{I_1Mg\ell}}{I_3}`],
      [R`&=\frac{2\sqrt{2.0\times10^{-4}\times0.10\times9.8\times0.040}}{5.0\times10^{-5}}=112\ \mathrm{rad/s}`],
      [R`\frac{112}{2\pi}&=18\ \text{回}`]],
    final: R`<p>毎秒約18回</p>`,
    check: R`<p>重心を低くしたり（\(\ell\) を小さく）、円板を大きくしたり（\(I_3\) を大きく）すると、遅くても立っていられる。経験と合っている。</p>`,
    mean: R`<p>床の摩擦で自転が落ち、この速さを下回ると、こまは急に首を振り始める。手で回す小さなこまがすぐに首を振るのは、この速さに届いていないか、すぐに下回ってしまうからである。</p>` } },

{ id: 10, lv: 3, t: '回る棒の上の玉', at: ['am-02', 's3', '物理編 第3節'],
  q: R`<p>まっすぐでなめらかな棒を、一方の端を軸にして、水平な面の中で毎秒1.0回の速さで回す。棒に通した玉を、軸から10 cmの所で、棒に対して静かに放した。玉が軸から50 cmの所に着くまでに、何秒かかるか。</p>`,
  hints: [R`座標は、軸からの距離 \(r\) だけでよい。\(T=\dfrac m2(\dot r^2+r^2\Omega^2)\)、\(U=0\) である。`, R`運動方程式は \(\ddot r=\Omega^2r\)。解は、\(\ee^{\Omega t}\) と \(\ee^{-\Omega t}\) の重ね合わせになる。`, R`\(r=\dfrac{r_0}2\left(\ee^{\Omega t}+\ee^{-\Omega t}\right)\)。これが \(5r_0\) になる時刻を求める。\(y=\ee^{\Omega t}\) とおくと2次方程式になる。`],
  ans: { type: 'num', val: .3648, tol: .02, unit: '秒' },
  sol: { idea: R`<p>復元力の代わりに、離れるほど強く外へ押される式になる。三角関数ではなく、指数関数が答えになる。</p>`,
    steps: [
      [R`\ddot r&=\Omega^2r`, R`\(L\) から \(\Omega^2r\) が出る`],
      [R`r&=\frac{r_0}2\left(\ee^{\Omega t}+\ee^{-\Omega t}\right)`, R`\(t=0\) で \(r=r_0\)、\(\dot r=0\) となるように定数を決めた`],
      [R`10&=y+\frac1y`, R`\(r=5r_0\)、\(y=\ee^{\Omega t}\) とおく`],
      [R`y&=5+\sqrt{24}=9.90`, R`\(y\gt1\) のほうを選ぶ`],
      [R`t&=\frac{\ln9.90}{2\pi\times1.0}=0.36\ \text秒`]],
    final: R`<p>0.36秒</p>`,
    check: R`<p>棒が3分の1回転と少し（約0.36回転）する間に、5倍の距離まで飛び出す。\(\Omega\) が2倍なら、時間は半分になる。</p>`,
    mean: R`<p>重力も、ほかの位置エネルギーもないのに、玉の運動エネルギーは増えている。増えた分は、棒を一定の速さで回し続けるモーターが、棒の横向きの力を通して与えている。束縛が動くときには、エネルギーは保存するとは限らない。洗濯機の脱水も、このしくみで水を外へ出している。</p>` } }
] };
}
