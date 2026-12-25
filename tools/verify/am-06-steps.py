# 解析力学 第6章「状態と位相空間」：本文の式と、問題の答えを、数値で確かめる
import sys; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0
def chk(name,a,b,tol=1e-6):
    global n; n+=1
    if abs(a-b)>tol*max(1e-12,abs(b)) and abs(a-b)>1e-9: print('NG',name,a,b); raise SystemExit(1)
def rk(f,s,h):
    A=lambda a,b,k:[x+y*k for x,y in zip(a,b)]
    a=f(s);b=f(A(s,a,h/2));c=f(A(s,b,h/2));d=f(A(s,c,h)); return [x+h/6*(p+2*q+2*r+t) for x,p,q,r,t in zip(s,a,b,c,d)]
def area(P): return abs(sum(P[i][0]*P[i-1][1]-P[i-1][0]*P[i][1] for i in range(len(P))))/2
# 調和振動子：楕円の式と面積
for m,k,x0,p0 in [(1,1,1,0),(.5,20,.08,0),(2,3,.4,1.1)]:
    w=sqrt(k/m);E=p0*p0/2/m+k*x0*x0/2;T=2*pi/w;P=[];s=[x0,p0];N=4000
    for i in range(N):
        s=rk(lambda q:[q[1]/m,-k*q[0]],s,T/N);P.append(s);chk('楕円',s[1]**2/(2*m*E)+s[0]**2*k/2/E,1,1e-8)
    chk('面積',area(P),2*pi*E/w,1e-5)
# 振り子：エネルギーの種類、周期が分離線に近づくと延びる
pend=lambda q:[q[1],-9.8*sin(q[0])]
def period(a):
    s=[a,0.];t=0;h=1e-3
    while s[0]>0: o=s;s=rk(pend,s,h);t+=h
    return 4*(t-h*s[0]/(s[0]-o[0]))
T0=2*pi/sqrt(9.8);chk('小さい揺れ',period(.02),T0,1e-4);assert period(1)<period(2)<period(3)<period(3.1)
def top(v):
    s=[0.,v]
    for i in range(6000):
        s=rk(pend,s,1e-3)
        if s[0]>pi: return True
        if s[1]<0: return False
assert top(6.27) and not top(6.25)
# 峠：双曲線
lam=sqrt(9.8)
for a,b in[(.3,.2),(-.1,.4)]:
    for t in(0,.3,.9):
        d=a*exp(lam*t)+b*exp(-lam*t);v=lam*(a*exp(lam*t)-b*exp(-lam*t));chk('双曲線',d*d-(v/lam)**2,4*a*b,1e-6)
# 剛体：真ん中の軸だけが離れる。二つの量が変わらない
d=[1.6,.8,.16];I=[.8**2+.16**2,1.6**2+.16**2,1.6**2+.8**2]
rig=lambda l:[l[1]*l[2]/I[2]-l[2]*l[1]/I[1],l[2]*l[0]/I[0]-l[0]*l[2]/I[2],l[0]*l[1]/I[1]-l[1]*l[0]/I[0]]
def far(ax,deg):
    e=radians(deg);l=[sin(e)/sqrt(2)]*3;l[ax]=cos(e);E=sum(x*x/i for x,i in zip(l,I));m=0;first=None
    for j in range(20000):
        l=rk(rig,l,.005);c=degrees(acos(max(-1,min(1,l[ax]))));m=max(m,c)
        if first is None and c>90:first=j*.005
    chk('大きさ',sum(x*x for x in l),1,1e-6);chk('E',sum(x*x/i for x,i in zip(l,I)),E,1e-6);return m,first
assert far(0,2)[0]<10 and far(2,2)[0]<15 and far(1,2)[0]>170
g=sqrt((1/I[0]-1/I[1])*(1/I[1]-1/I[2]));t=[far(1,q)[1] for q in(1,.1,.01)]
chk('10分の1で延びる時間',t[1]-t[0],log(10)/g,.02);chk('同2',t[2]-t[1],log(10)/g,.02)
# 問題
chk('問1',6*pi,18.85,1e-3);chk('問2',cosh(3),10,.01);chk('問2b',cosh(6),202,.01);chk('問2c',log(10)/3,.77,.01)
chk('問3',sqrt(2*.5*.064),.25298,1e-4);chk('問3v',.253/.5,.51,.01);chk('問5',2*sqrt(9.8),6.261,1e-4)
chk('問6',log(2*.1/1e-6)/7,1.7437,1e-4);chk('問6b',log(1000)/7,.99,.01)
S=[[1,0],[1.01,0],[1,.01]]
for i in range(3): 
    s=S[i]
    for j in range(5000): s=rk(lambda q:[q[1],-4*q[0]-.2*q[1]],s,.002)
    S[i]=s
chk('問7',area(S)/5e-5,.13534,1e-3)
m,a=1.3,.7
J=lambda E:2*a*sqrt(2*m*E)
chk('問9',(J(2.001)-J(1.999))/.002,a*sqrt(2*m/2),1e-5)
Ja=lambda A:area_of(A)
def area_of(E):  # 振り子の輪の面積
    q=acos(-E/9.8);N=20000;return 4*sum(sqrt(max(0,2*(E+9.8*cos(q*sin((i+.5)/N*pi/2)))))*q*cos((i+.5)/N*pi/2)*pi/2/N for i in range(N))
E=-9.8*cos(2);chk('面積の傾きが周期',(Ja(E+.001)-Ja(E-.001))/.002,period(2),1e-3)
x,v=1e-3,0.;mx=0;s=[x,v]
for i in range(20000): s=rk(lambda q:[q[1],q[0]-q[0]**3/2],s,.001);mx=max(mx,s[0])
chk('問10',mx,2,1e-3)
print('OK',n,'組')
