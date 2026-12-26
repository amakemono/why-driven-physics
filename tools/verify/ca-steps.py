# 数学編 微分積分 第1〜6章：本文の式と数値を、数値微分・数値積分・乱数で確かめる
import sys, random; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0; random.seed(2); U=lambda a=-2,b=2: random.uniform(a,b)
def chk(name,a,b,tol=1e-6):
    global n; n+=1
    if abs(a-b)>tol*max(1,abs(b)): print('NG',name,a,b); raise SystemExit(1)
D=lambda f,t,h=1e-3:(f(t-2*h)-8*f(t-h)+8*f(t+h)-f(t+2*h))/12/h
def I(f,a,b,N=400):   # シンプソンの公式
    h=(b-a)/N; return h/3*sum((1 if k in(0,N) else 4 if k%2 else 2)*f(a+k*h) for k in range(N+1))
# 第1章
chk('1rad',degrees(1),57.3,.001); chk('観覧車',10*sin(radians(240)),-8.7,.01)
for k,v in[(1,2),(2,2.25),(12,2.613),(365,2.7146),(10**6,2.71828)]: chk('e',(1+1/k)**k,v,2e-4)
chk('炭素',log(.3)/log(.5),1.74,.01); chk('炭素14',5730*1.737,1e4,.01)
for a,T in[(1.52,1.88),(5.2,11.9),(9.58,29.4)]: chk('ケプラー',log(T)/log(a),1.5,.01)
chk('3,4の山',degrees(atan2(4,3)),53,.01)
# 第2章
for h,v in[(1,14.7),(.1,10.29),(.01,9.849),(.001,9.8049)]: chk('平均の速さ',4.9*((1+h)**2-1)/h,v,1e-4)
chk('底2',log(2),.69,.01); chk('底3',log(3),1.10,.01)
for _ in range(200):
    t,a,b,k,u=U(),U(),U(),U(),U(.2,2)
    chk('加法c',cos(a+b),cos(a)*cos(b)-sin(a)*sin(b)); chk('加法s',sin(a+b),sin(a)*cos(b)+cos(a)*sin(b)); chk('2乗',cos(t)**2,(1+cos(2*t))/2)
    chk('合成',a*cos(t)+b*sin(t),hypot(a,b)*cos(t-atan2(b,a))); chk('cosh',cosh(t)**2-sinh(t)**2,1)
    f,g=lambda x:sin(k*x)+2,lambda x:exp(.3*x); chk('積',D(lambda x:f(x)*g(x),t),k*cos(k*t)*g(t)+f(t)*.3*g(t)); chk('商',D(lambda x:f(x)/g(x),t),(k*cos(k*t)*g(t)-f(t)*.3*g(t))/g(t)**2)
    chk('べき',D(lambda x:x**k,u,1e-3),k*u**(k-1),1e-5); chk('arctan',D(atan,t),1/(1+t*t)); s=U(-.9,.9); chk('arcsin',D(asin,s,1e-4),1/sqrt(1-s*s),1e-5)
    h=U(-.99,.99); assert 1+h<=exp(h)<=1/(1-h)
    # 第5章
    F=lambda x,y,z:x*x*sin(y)+z*x; X,Y=lambda z:cos(z)+z,lambda z:z*z; x,y=X(t),Y(t); chk('連鎖律',D(lambda z:F(X(z),Y(z),z),t),(2*x*sin(y)+t)*(1-sin(t))+x*x*cos(y)*2*t+x,1e-5)
    A,B,C=U(),U(),U(); x,y=U(),U(); abs(A)>.05 and chk('平方完成',A*(x+B*y/A)**2+(A*C-B*B)/A*y*y,A*x*x+2*B*x*y+C*y*y)
    # 第6章 焦点から見た楕円
    e,l,q=U(0,.95),U(.5,2),U(0,6); r=l/(1+e*cos(q)); a_=l/(1-e*e); chk('楕円',(r*cos(q)+e*a_)**2/a_**2+(r*sin(q))**2/(a_*a_*(1-e*e)),1)
# 第3章
chk('sin3次',.5-.5**3/6,.479167); chk('sin5次',.5-.5**3/6+.5**5/120,.479427); chk('sin.5',sin(.5),.479426)
for d,s,p in[(5,.0872,.13),(10,.1736,.51),(20,.3420,2.1),(30,.5,4.7)]: r=radians(d); chk('表',sin(r),s,1e-3); chk('ずれ',(r/sin(r)-1)*100,p,.05)
chk('cosのずれ',cos(.2)-(1-.02),.000067,1e-6); chk('重力',(1+1/640)**-2,1-2/640,1e-5); chk('1-cos',(1-cos(.01))/1e-4,.5,1e-4)
for x in(.5,2,-3): k=9; chk('等比',sum((-x)**j for j in range(k+1)),(1-(-x)**(k+1))/(1+x))
# 第4章
f=lambda x:.6+x*x/4
for w,rate in[(0,2),(.5,4)]: E=lambda N:sum(f(4*(i+w)/N) for i in range(N))*4/N-(2.4+64/12); chk('長方形のずれ',E(64)/E(128),rate,.02)
chk('置換',I(lambda t:t*exp(-t*t),0,2),(1-exp(-4))/2); chk('部分積分',I(lambda t:t*exp(-t),0,3),1-4*exp(-3)); chk('平均',I(lambda t:cos(t)**2,0,2*pi)/2/pi,.5)
chk('部分分数',I(lambda s:1/(1-s*s),0,.7),.5*log(1.7/.3)); chk('脱出',sqrt(2*9.8*6.4e6)/1000,11,.03)
# 第6章
chk('三角形',I(lambda x:x*2*x/3,0,3),9*2/3); chk('円板',2*pi*I(lambda r:r**3,0,1)/pi,.5); chk('球',3/(4*pi)*2*pi*I(lambda q:sin(q)**3,0,pi)/5,.4); chk('ハレー',.59*1.967/.033,35,.02)
print('OK',n,'件')
