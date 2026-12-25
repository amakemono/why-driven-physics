# 力学 第9章：本文と解答の数値を、解説とは独立な方法で確かめる   python tools/verify/cm-09-answers.py
import math as M
G=9.8; ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
# 衝突を、短い間だけはたらくばね（戻りだけ弱いばね：強さ e² 倍）として、運動方程式で解く
def hit(m1,m2,v1,v2,e):
    k=1e5; x1,x2=-.001,0; dt=2e-6; mx=0; run=True
    while True:
        d=x1-x2
        if d>0: mx=max(mx,d); F=k*d if v1>v2 else k*e*e*d
        else: F=0
        v1-=F/m1*dt; v2+=F/m2*dt; x1+=v1*dt; x2+=v2*dt
        if mx and x1<x2: return v1,v2
        if mx and e==0 and v1<=v2: return v1,v2
a,b=hit(2,1,3,0,.5); show('問4',b,3.0,5e-3); show('問4 もう一方',a,1.5,5e-3); show('問4 後のエネルギー',a*a+b*b/2,6.75,5e-3)
a,b=hit(1,12,1,0,1); show('問5',(1-a*a)*100,28.4,5e-3); a,b=hit(1,206,1,0,1); show('鉛',(1-a*a)*100,2,.05); a,b=hit(1,1,1,0,1); show('等しい質量',b,1,5e-3)
a,b=hit(.6,.06,1,-1,1); show('問8',b*b,6.95,5e-3)
show('ハンマー 頭から cm',30*.2/1.0,6); show('問1',3.8e5/82,4634,1e-3)
show('木星の換算質量',1/(1+1/1047.6),.999,1e-3); d=5.203*1.496e8/1048.6; show('太陽の揺れ km',d,74e4,.01); show('太陽の表面',69.6e4<d,1); show('揺れの速さ',2*M.pi*d*1e3/(11.86*3.156e7),12,.05)
show('ペガスス 速さ',2*M.pi*(.0527*1.496e11*.46*1.898e27/(1.11*1.989e30))/(4.23*86400),55,.05)
show('質量の比',M.exp(9.4/4.4),8.5,.01); show('問3',60*3/180,1); show('問6',(1-M.exp(-1/3))*100,28.3,2e-3); show('化学燃料',1-M.exp(-10/4.4),.9,.01)
# 問7：一回ずつ足す
v=M.sqrt(2*G); t=v/G
for _ in range(400): v*=.8; t+=2*v/G
show('問7',t,4.066,1e-3)
# 問5：遅くするまでの回数（2 MeV→0.025 eV、平均の対数の減り方）
for A,n in ((12,110),(1.0001,18)): al=((A-1)/(A+1))**2; xi=1+al*M.log(al)/(1-al); show(f'衝突の回数 A={A:.0f}',M.log(2e6/.025)/xi,n,.06)
# 問9：二つの星を実際に回して周期を測る（GM太陽=4π²）
m1,m2=2.1,1.1; g=4*M.pi**2; s=[20*m2/3.2,0,-20*m1/3.2,0]; w=M.sqrt(g*3.2/8000); v=[0,w*s[0],0,w*s[2]]
def acc(s): dx,dy=s[0]-s[2],s[1]-s[3]; r=M.hypot(dx,dy)**3; return [-g*m2*dx/r,-g*m2*dy/r,g*m1*dx/r,g*m1*dy/r]
t=0;h=.01;A=acc(s)
while True:
    p=s[1]; v=[q+h/2*z for q,z in zip(v,A)]; s=[q+h*z for q,z in zip(s,v)]; A=acc(s); v=[q+h/2*z for q,z in zip(v,A)]; t+=h
    if p<0<=s[1]: break
show('問9 周期',t,50,2e-3)
show('問10',M.degrees(1/7300),.00785,2e-3); show('問11(1)',3*M.log(100/11.8),6.4,.01); show('問11',3*M.log(100/28)+3*M.log(20/3.8),8.80,2e-3); show('荷物0',3*M.log(10),6.9,.01)
show('地球の揺れ',4634<6371,1)
show('脱出の質量比',M.exp(12.6/4.4),17.5,.01); show('2倍ごとの増分',M.log(2),.69,.01)
import random as _r
_q=_r.Random(9)
for _ in range(5):   # 平面の弾性衝突を、重心系で向きだけ変えて作り、内積の式と比べる
    m1,m2,v,c=_q.uniform(.3,3),_q.uniform(.3,3),_q.uniform(1,3),_q.uniform(.3,2.8); V=m1*v/(m1+m2); a,b=m2*v/(m1+m2),m1*v/(m1+m2)
    p,q=(V+a*M.cos(c),a*M.sin(c)),(V-b*M.cos(c),-b*M.sin(c)); show('質量の違う玉の内積',p[0]*q[0]+p[1]*q[1],(m1-m2)/2/m1*(q[0]**2+q[1]**2),1e-9)
    v2=_q.uniform(-2,1); W=(m1*v+m2*v2)/(m1+m2); show('運動エネルギーの分け方',.5*m1*v*v+.5*m2*v2*v2,.5*(m1+m2)*W*W+.5*m1*m2/(m1+m2)*(v-v2)**2,1e-9)
print('NG',ng); raise SystemExit(ng>0)
