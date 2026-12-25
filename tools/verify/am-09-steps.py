# 解析力学 第9章「作用変数と断熱不変量」：本文の式と、問題の答えを、数値で確かめる
import sys; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0
def chk(name,a,b,tol=1e-5):
    global n; n+=1
    if abs(a-b)>tol*max(1e-12,abs(b)) and abs(a-b)>1e-9: print('NG',name,a,b); raise SystemExit(1)
def rk(f,s,t,h):
    A=lambda b,k:[x+y*k for x,y in zip(s,b)]
    a=f(s,t);b=f(A(a,h/2),t+h/2);c=f(A(b,h/2),t+h/2);d=f(A(c,h),t+h); return [x+h/6*(p+2*q+2*r+u) for x,p,q,r,u in zip(s,a,b,c,d)]
def quad(f,a,b,N=4000):  # 端で平方根になる積分を、sin で置きかえる
    c,r=(a+b)/2,(b-a)/2;return sum(f(c+r*sin(u))*r*cos(u) for u in(-pi/2+(i+.5)*pi/N for i in range(N)))*pi/N
g=9.8;sm=lambda x:0 if x<=0 else 1 if x>=1 else x**3*(10-15*x+6*x*x)
def short(T,ph,g=9.8):
    l=lambda t:1-.75*sm(t/T);s=[cos(ph),-sqrt(g)*sin(ph)];h=2e-3;N=int(T/h+.5);h=T/N
    for i in range(N): s=rk(lambda z,t:[z[1]/l(t)**2,-g*l(t)*z[0]],s,i*h,h)
    return (s[1]**2/l(T)**2/2+g*l(T)*s[0]**2/2)/(g/2)
slow=[short(30,p) for p in(0,1,2)];fast=[short(1,p) for p in(0,.8,1.6,2.4)]
for e in slow: chk('30秒でエネルギー2倍',e,2,.01)
assert max(fast)/min(fast)>1.2; print('1秒で縮めたときの比 E/ω',[round(e/2,2) for e in fast])
for T in(.5,1,2,3,5,10): print(' ',T,'秒: 比の範囲',*(round(f(short(T,k*pi/6)/2 for k in range(6)),3) for f in(min,max)))
# 張力の平均（小さな揺れ）
l,m,th=.7,1.3,.05;w=sqrt(g/l);E=m*g*l*th**2/2;N=1000
av=lambda f:sum(f(2*pi*i/N) for i in range(N))/N
chk('余分な張力',av(lambda u:-m*g*(th*cos(u))**2/2+m*l*(th*w*sin(u))**2),E/2/l)
# 箱
a,v=.8,1.7;I=a*m*v/pi;chk('箱 E',pi**2*I**2/2/m/a**2,m*v*v/2);chk('箱 ω',2*pi/(pi**2*I/m/a**2),2*a/v)
# 面積の微分が周期（振り子）
def J(E): q=acos(-E/g);return 2*quad(lambda x:sqrt(max(0,2*(E+g*cos(x)))),-q,q)
def tau(A): return 4/sqrt(g)*sum(1/sqrt(1-(sin(A/2)*sin((i+.5)*pi/2000))**2) for i in range(1000))*pi/2000
Ea=-g*cos(2);chk('周期',(J(Ea+.01)-J(Ea-.01))/.02,tau(2),1e-4);chk('分離線の面積',J(g-1e-9),16*sqrt(g),1e-4)
# 逆2乗の引力の作用変数
k=1.;L=.8
for E in(-.5,-.3):
    e=sqrt(1+2*E*L*L);r1,r2=L*L/(1+e),L*L/(1-e);Ir=quad(lambda r:sqrt(max(0,2*(E+1/r)-L*L/r/r)),r1,r2)/pi;chk('ケプラー',-1/2/(Ir+L)**2,E,1e-4)
# 磁気びん：軸対称 Bz=1+z²/..., 断面が小さいときの運動を3次元で追う
b=lambda z:1+(z/40)**2;db=lambda z:2*z/1600
def f(s,t):
    x,y,z,vx,vy,vz=s;Bx,By,Bz=-x/2*db(z),-y/2*db(z),b(z);return [vx,vy,vz,vy*Bz-vz*By,vz*Bx-vx*Bz,vx*By-vy*Bx]
s=[0.5,0,0,0,-.5,sqrt(.75)];zm=0;mu=[]
for i in range(9000):
    s=rk(f,s,0,.02);zm=max(zm,s[2]);r=[s[0],s[1]]
chk('はね返る所の磁場',b(zm),4,.03);chk('速さ',s[3]**2+s[4]**2+s[5]**2,1,1e-3)
# 問題
chk('問1',(1/sqrt(.99)-1)*100,.5,.02);chk('問3',.020/2*.020*1000,.2);chk('問5',1/.8**2,1.5625);chk('問6',5*sqrt(8),14.142,1e-4);chk('問6 幅',sqrt(8)/4,.71,.01)
for N in(400,): chk('問7 平均',sum((sin(2*pi*i/N)**2+4*cos(2*pi*i/N)**2) for i in range(N))/N,2.5)
chk('問8',2*quad(lambda z:m*sqrt(max(0,2*g*(1.3-z))),0,1.3),4/3*m*sqrt(2*g)*1.3**1.5,1e-4);chk('問8 8倍',8**(-1/3),.5);chk('問8 E',8*.5,4)
from fractions import Fraction
chk('問9',Fraction(16666,10000).numerator,8333)
J4=lambda E:2*quad(lambda x:sqrt(max(0,2*(E-x**4))),-E**.25,E**.25);t4=lambda E:(J4(E*1.001)-J4(E*.999))/(.002*E);chk('問10',t4(16)/t4(1),.5,1e-3)
chk('問11',1/.54,1.8519,1e-4)
def swing(ph,e=.01):  # 揺れの2倍の振動数で1%伸び縮み
    w=sqrt(g);l=lambda t:1+e*sin(2*w*t);s=[cos(ph),-w*sin(ph)];h=.01;N=int(50*2*pi/w/h)
    for i in range(N): s=rk(lambda z,t:[z[1]/l(t)**2,-g*l(t)*z[0]],s,i*h,h)
    return (s[1]**2/2+g*s[0]**2/2)/(g/2)
r=[swing(k*pi/8) for k in range(8)];print('揺れに合わせた1%の伸び縮み、50周期後のエネルギー',round(min(r),3),'〜',round(max(r),1));assert max(r)>30
print('OK',n,'組')
