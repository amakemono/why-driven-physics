# 解析力学 第8章「正準変換とポアソン括弧」：本文の式と、問題の答えを、数値で確かめる
import sys; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0
def chk(name,a,b,tol=1e-5):
    global n; n+=1
    if abs(a-b)>tol*max(1e-12,abs(b)) and abs(a-b)>1e-6: print('NG',name,a,b); raise SystemExit(1)
def D(f,z,i,h=1e-5):
    a=list(z);b=list(z);a[i]+=h;b[i]-=h;return (f(a)-f(b))/2/h
def PB(A,B,z):  # z=[q..., p...]
    N=len(z)//2;return sum(D(A,z,i)*D(B,z,N+i)-D(A,z,N+i)*D(B,z,i) for i in range(N))
# 正準変換の条件と、図の六つの変え方
u=pi/5;K=[(lambda z:2*z[0],lambda z:2*z[1],4),(lambda z:2*z[0],lambda z:z[1]/2,1),(lambda z:z[1],lambda z:z[0],-1),(lambda z:cos(u)*z[0]+sin(u)*z[1],lambda z:-sin(u)*z[0]+cos(u)*z[1],1),(lambda z:z[0]+.8*z[1],lambda z:z[1],1),(lambda z:z[0],lambda z:z[1]+.4*z[0]**2,1)]
for Q,P,w in K: chk('倍率',PB(Q,P,[.4,.9]),w)
# 新しい変数でも正準方程式（曲げる変換、非調和な H）
H=lambda z:z[1]**2/2+z[0]**4/4+z[0];Q,P,_=K[5];inv=lambda Z:[Z[0],Z[1]-.4*Z[0]**2];HN=lambda Z:H(inv(Z))
z=[.7,-.3];Z=[Q(z),P(z)];chk('Q',PB(Q,H,z),D(HN,Z,1));chk('P',PB(P,H,z),-D(HN,Z,0))
# 調和振動子の母関数
m,w=1.3,2.1;F=lambda x:m*w*x[0]**2*cos(x[1])/sin(x[1])/2
for th,PP in[(.7,.9),(2.2,.4)]:
    q=sqrt(2*PP/m/w)*sin(th);p=sqrt(2*m*w*PP)*cos(th);chk('p',D(F,[q,th],0),p);chk('P',-D(F,[q,th],1),PP);chk('H',p*p/2/m+m*w*w*q*q/2,w*PP)
Th=lambda z:atan2(z[0]*m*w,z[1]);Pn=lambda z:(z[1]**2/2/m+m*w*w*z[0]**2/2)/w;chk('正準',PB(Th,Pn,[.3,.8]),1)
# 括弧
Lx=lambda z:z[1]*z[5]-z[2]*z[4];Ly=lambda z:z[2]*z[3]-z[0]*z[5];Lz=lambda z:z[0]*z[4]-z[1]*z[3];z=[.3,-.7,1.1,.5,.9,-.4]
chk('LxLy',PB(Lx,Ly,z),Lz(z));chk('LyLz',PB(Ly,Lz,z),Lx(z));chk('x,Lz',PB(lambda s:s[0],Lz,z),-z[1]);chk('px,Lz',PB(lambda s:s[3],Lz,z),-z[4])
Hc=lambda z:(z[3]**2+z[4]**2+z[5]**2)/2-1/sqrt(z[0]**2+z[1]**2+z[2]**2);chk('中心力',PB(Lz,Hc,z),0)
# 問題
chk('問1',3*2-1*1,5);chk('問2',PB(lambda z:z[0]**2,lambda z:z[1],[.6,.2]),1.2);chk('問3',1/2.5,.4)
chk('問5',.5*20*.08**2/sqrt(40),.010119,1e-4);chk('問5 面積',pi*.08*.25298/2/pi,.0101,3e-3)
t=1.7;G=lambda z:m*z[0]-z[1]*t;chk('問7',PB(G,lambda z:z[1]**2/2/m,[.4,.9]),.9)
eB=.8;A=lambda z:z[2]+eB/2*z[1];B=lambda z:z[3]-eB/2*z[0];y=[.3,.6,-.2,.7];chk('問10',PB(A,B,y),eB);A2=lambda z:z[2];B2=lambda z:z[3]-eB*z[0];chk('問10 別の選び方',PB(A2,B2,y),eB)
A3=lambda z:z[3]+eB*z[0]
Q=lambda z:log(sin(z[1])/z[0]);P=lambda z:z[0]/tan(z[1]);chk('問11',PB(Q,P,[1.3,.8]),1);chk('問11 確かめ',Q([1.01,pi/2])-Q([1,pi/2]),-.01,.01);chk('問11 確かめ2',P([1,pi/2+.01]),-.01,.01)
# 新しい運動量で書く母関数 W=q³P+qP²/2+q：p=∂W/∂q、Q=∂W/∂P から作った変換が正準か（p から P を解く）
def P2(z):
    q,p=z;b=3*q*q;return -b+sqrt(b*b+2*(p-1))
Q2=lambda z:z[0]**3+z[0]*P2(z)
for z in([.6,2.3],[1.1,4.]): chk('W型',PB(Q2,P2,z),1)
chk('2倍と半分',PB(lambda z:2*z[0],lambda z:z[1]/2,[.3,.8]),1)
chk('体積だけでは不足',PB(lambda z:2*z[0],lambda z:z[2],[.3,.8,.5,.2]),2)
# 時刻による変換 H'=H+∂F/∂t：動く座標 Q=q-vt、W=(q-vt)P、H=p²/2m+U(q)
v,U=.7,lambda q:q**4/4;H1=lambda Q,P,t:P*P/2/m+U(Q+v*t)-v*P;q0,p0,t0=.5,.9,1.3
chk("H' Q",D(lambda s:H1(q0-v*t0,s[0],t0),[p0],0),p0/m-v);chk("H' P",-D(lambda s:H1(s[0],p0,t0),[q0-v*t0],0),-q0**3)
# ヤコビ恒等式：多項式を {(q1,q2,p1,p2 の指数): 係数} で表し、整数のまま計算する
def pm(a,b,k=1):
    r={}
    for x,u in a.items():
        for y,v in b.items(): e=tuple(i+j for i,j in zip(x,y));r[e]=r.get(e,0)+k*u*v
    return r
def pa(*fs):
    r={}
    for f in fs:
        for e,v in f.items(): r[e]=r.get(e,0)+v
    return {e:v for e,v in r.items() if v}
pd=lambda f,i:{e[:i]+(e[i]-1,)+e[i+1:]:v*e[i] for e,v in f.items() if e[i]}
SB=lambda a,b:pa(*[t for i in(0,1) for t in(pm(pd(a,i),pd(b,i+2)),pm(pd(a,i+2),pd(b,i),-1))])
a={(2,0,0,1):1,(0,0,3,0):2};b={(0,1,2,0):1,(1,0,0,1):-3};c={(3,0,1,0):1,(0,2,0,2):5}
n+=1;assert SB(a,SB(b,c)) and pa(SB(a,SB(b,c)),SB(b,SB(c,a)),SB(c,SB(a,b)))=={}
print('OK',n,'組')
