# 解析力学 第10章「ハミルトン–ヤコビ理論」：本文の式と、問題の答えを、数値で確かめる
import sys; sys.stdout.reconfigure(encoding='utf-8')
from math import *; import cmath
n=0
def chk(name,a,b,tol=1e-5):
    global n; n+=1
    if abs(a-b)>tol*max(1e-12,abs(b)) and abs(a-b)>1e-9: print('NG',name,a,b); raise SystemExit(1)
D=lambda f,x,h=1e-4:(f(x+h)-f(x-h))/2/h
g,m=9.8,.7
# 一様な重力の作用 S(z,t)（z=0 から時間 t で z へ）を数値積分し、微分と比べる
def S(z,t,N=2000):
    v0=z/t+g*t/2;return sum(m*(v0-g*u)**2/2-m*g*(v0*u-g*u*u/2) for u in((i+.5)*t/N for i in range(N)))*t/N
z,t=1.3,.8;v0=z/t+g*t/2;p=m*(v0-g*t);H=p*p/2/m+m*g*z
chk('∂S/∂q=p',D(lambda q:S(q,t),z),p);chk('∂S/∂t=-H',D(lambda u:S(z,u),t),-H)
F=lambda x,t:m*x*x/2/t;chk('自由 p',D(lambda x:F(x,2),3),m*3/2);chk('自由 H',D(lambda t:F(3,t),2),-(m*3/2)**2/2/m)
# 真上に投げたボール：dW/dE = -(1/g) sqrt(2(E-mgz)/m)
E=20.;W=lambda E,N=4000:sum(sqrt(2*m*(E-m*g*(i+.5)/N)) for i in range(N))/N
chk('∂W/∂E',D(W,E,1e-3),(-sqrt(2*(E-m*g)/m)+sqrt(2*E/m))/g)
b=-1.7;zt=lambda t:E/m/g-g/2*(t+b)**2;chk('ボールのエネルギー',m*D(zt,.6)**2/2+m*g*zt(.6),E)
# 惑星の軌道：∫L dr/(r² p_r) が角度になる（楕円の式と比べる）
G,L,e=1.,1.,.6;Ek=-(1-e*e)/2;r=lambda f:1/(1+e*cos(f))
A=lambda f0,f1,N=20000:(lambda a,b:sum(L/(q*q*sqrt(2*(Ek+1/q)-1/q/q)) for q in(a+(b-a)*(i+.5)/N for i in range(N)))*(b-a)/N)(r(f0),r(f1))
chk('軌道の形',A(.5,2.5),2.0)
# 道の束：W の等しい線と道が直角（重力の中、W は二本の道の差で微分）
def ray(a,w,g=.55,h=1e-3):
    x=y=W=0;vx,vy=cos(a),sin(a)
    while True:
        d=(vx*vx+vy*vy)*h
        if W+d>w: h*=(w-W)/d;last=True
        else: last=False
        x+=vx*h;y+=vy*h-g*h*h/2;W+=(vx*vx+vy*vy)*h-g*vy*h*h+g*g*h**3/3;vy-=g*h
        if last: return x,y,vx,vy
for a in(.3,1.2,2.5,4): 
    P,Q,R=ray(a-1e-3,1.5),ray(a+1e-3,1.5),ray(a,1.5);d=(Q[0]-P[0],Q[1]-P[1]);c=(d[0]*R[2]+d[1]*R[3])/hypot(*d)/hypot(R[2],R[3]);n+=1;assert abs(c)<2e-3,('直角',a,c)
# 波の式へ作用を入れる：-ħ²ψ''/2m = (W'²/2m - iħW''/2m)ψ
hb=.3;Wf=lambda x:x**3/3+x;psi=lambda x:cmath.exp(1j*Wf(x)/hb);x=.7;h=1e-4;dd=(psi(x+h)-2*psi(x)+psi(x-h))/h/h
n+=1;assert abs(-hb**2*dd/2/m/psi(x)-((x*x+1)**2/2/m-1j*hb*2*x/2/m))<1e-5
# 問題
h,hb,me,eV=6.63e-34,1.05e-34,9.11e-31,1.6e-19
chk('問1',-(9/4),-2.25);chk('問1確かめ',(9/2.01-4.5)/.01,-2.24,.001);chk('問3',25/hypot(6,8),2.5);chk('問3 E',100/4,25);px,E5=2.,30.;pz=lambda z:sqrt(2*m*(E5-m*g*z)-px**2);chk('問5',D(lambda z:-px*pz(z)/m/m/g,.8),px/pz(.8))
p=sqrt(2*me*100*eV);chk('問4 p',p,5.40e-24,1e-3);chk('問4',h/p*1e9,.1228,1e-3);chk('ボールの波長',h/6*1e34,1.105)
chk('問6',degrees(asin(.25)),14.478,1e-4);chk('問6確かめ',degrees(atan(sqrt(25/375))),14.478,1e-4)
HJ=lambda S:(D(lambda x:S(x,2.),3.)**2/2/m+D(lambda t:S(3.,t),2.));a=.9
chk('問7',HJ(lambda x,t:m*(x-a)**2/2/t),0);assert all(abs(HJ(f))>.1 for f in(lambda x,t:a*x-a*a*t/m,lambda x,t:a*x+a*a*t/2/m,lambda x,t:m*x*x/t))
chk('問10',hb/sqrt(2*me*eV)*1e9,.1945,1e-3);chk('問12',hb**2/me/2.31e-28*1e9,.0524,1e-3);chk('加速 1万V の波長(nm)',h/sqrt(2*me*1e4*eV)*1e9,.0123,.01)
# 逆2乗の引力の作用変数（θで置きかえて、端の平方根をなめらかにする）
kp,mu,E0,l0=1.3,.7,-.4,.5;a,b=2*mu*E0,2*mu*kp;d=sqrt(b*b+4*a*l0*l0);r1,r2=(-b+d)/2/a,(-b-d)/2/a;N=4000;Ir=0
for i in range(N):
    t=pi*(i+.5)/N;r=(r1+r2)/2-(r2-r1)/2*cos(t);Ir+=sqrt(max(0,a+b/r-l0*l0/r/r))*(r2-r1)/2*sin(t)/N
chk('I_r',Ir,kp*sqrt(mu/(-2*E0))-l0);chk('E(I)',-mu*kp**2/2/(Ir+l0)**2,E0)
print('OK',n,'組')
