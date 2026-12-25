# 力学 エクストラ1：本文と解答の数値を、解説とは独立な方法で確かめる   python tools/verify/cm-ex1-answers.py
import math as M,re
G=9.8; ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
# 図の点（assets/js/sims.js の値）に、最小二乗で直線を当てる
s=open('assets/js/sims.js',encoding='utf8').read(); d=eval(re.search(r'TB\.trinity = (\[\[.*?\]\]);',s).group(1).replace('[.','[0.'))
x=[M.log(t/1e3) for t,_ in d]; y=[M.log(r) for _,r in d]; n=len(d); mx,my=sum(x)/n,sum(y)/n; a=sum((p-mx)*(q-my) for p,q in zip(x,y))/sum((p-mx)**2 for p in x); show('写真の傾き',a,.4,.03)
E=M.exp(5*(my-.4*mx))*1.25; show('点に合うエネルギー（千トン）',E/4.184e12,19,.03); show('0.1→1ミリ秒の倍率',10**.4,2.5,.01); show('予想の半径',11.1*10**.4,28,.02); show('25ミリ秒',1.25*130**5/.025**2,7.4e13,.01); show('千トン',7.4e13/4.2e12,18,.03)
# 爆発の係数 1.03：セドフ解（γ=1.4）のよく知られた値
show('係数',(1/.851)**.2,1.03,.01)
# 振り子：大きな揺れの周期を数値で解き、ℓ と g を変えても T√(g/ℓ) が同じか
def per(l,g,th):
    y=[th,0]; t=0; h=1e-4*M.sqrt(l/g); f=lambda y:[y[1],-g/l*M.sin(y[0])]
    while y[0]>0: a=f(y);b=f([y[0]+h/2*a[0],y[1]+h/2*a[1]]); p=y; y=[y[0]+h*b[0],y[1]+h*b[1]]; t+=h
    return 4*(t-h*(-y[0])/(p[0]-y[0]))
f=[per(l,g,1.5)*M.sqrt(g/l) for l,g in ((1,9.8),(7,1.6),(.2,25))]; show('f(θ0) は長さとgによらない',max(f),min(f),1e-4); show('小さな揺れ',per(1,9.8,.01)*M.sqrt(9.8),2*M.pi,1e-4); show('1mの振り子',per(1,9.8,.01),2.0,.01); show('C',2.0*M.sqrt(9.8),6.3,.01)
# 抵抗の近似式の両端
cd=lambda r:24/r+6/(1+M.sqrt(r))+.4; show('小さいRe',cd(.001)*.001,24,.02); show('大きいRe',cd(1e5),.42,.03); show('粘性抵抗 3π',24*M.pi/8,3*M.pi,1e-6)
show('アリ',5e-3*300,1.5); show('アリの力',50/300,1/6); show('原子',(1.0546e-34)**2/(9.109e-31*8.988e9*(1.602e-19)**2),5.3e-11,.01)
show('水の中の球',15*10/15,10); show('問3',1.25*10,12.5); show('問3 係数',1.25/M.sqrt(G),1/M.sqrt(2*M.pi),.01); show('問5',1.25*185**5/.062**2/4.2e12,16.8,5e-3); show('問6',10*M.sqrt(8/200),2)
show('問6 力',25**3,16000,.03); show('問7',.26*8,2.08); show('問7 理論の周期',2*M.pi*M.sqrt(1000*1e-6/(8*.072)),.26,.01); show('問8',90*3**(2/3),187.2,1e-3); show('問9',.9**4*100,65.6,1e-3); show('2割細い',.8**4,.41)
# 問9：管の中の流れを輪に分けて足す（係数 π/8）
N=2000; show('問9 係数',sum(2*M.pi*(r:=(i+.5)/N)*(1-r*r)/4/N for i in range(N)),M.pi/8,1e-5)
show('問10',.7*M.sqrt(G*.9),2.08,2e-3); show('月',.7*M.sqrt(G/6*.9),.85,.01); show('時速',2.08*3.6,7.5,.01); show('問11',M.sqrt(1.0546e-34*6.674e-11/2.998e8**3)*1e35,1.61,5e-3)
_E=1.25*130**5/.025**2/4.2e9; show('爆発 C=1',_E,1.8e4,.03); show('爆発 C=1.03',_E/1.03**5,1.5e4,.03); show('Cの効き方%',(1.03**5-1)*100,16,.02)
show('模型の抵抗の倍率',25**3,1.6e4,.03); show('古典電子半径',2.307e-28/(9.109e-31*2.998e8**2),2.8e-15,.01)
print('NG',ng); raise SystemExit(ng>0)
