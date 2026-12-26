# 数学編 常微分方程式 第1・2・4・6章：本文の式と数値を確かめる（第3章は de-03-steps.py）
import sys, random; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0; random.seed(4); U=lambda a=-2,b=2: random.uniform(a,b)
def chk(name,a,b,tol=1e-6):
    global n; n+=1
    if abs(a-b)>tol*max(1,abs(b)): print('NG',name,a,b); raise SystemExit(1)
D=lambda f,t,h=1e-3:(f(t-2*h)-8*f(t-h)+8*f(t+h)-f(t+2*h))/12/h
# 第1章
for h,e,de,m,dm in[(.1,2.5937,.1245,2.71408,.0042),(.01,2.7048,.0135,2.71824,.000045)]:
    k=round(1/h); a,b=(1+h)**k,(1+h+h*h/2)**k; chk('オイラー',a,e,2e-5); chk('ずれ',exp(1)-a,de,1e-4); chk('中点',b,m,2e-6); assert abs(exp(1)-b-dm)<.05*dm
for t in(.1,.5,1.5): chk('バケツ',D(lambda s:(2-s)**2,t),-2*sqrt((2-t)**2)); 
for t in(-1,.3,.8): chk('爆発',D(lambda s:1/(1-s),t),(1/(1-t))**2,1e-5)
# 第2章
tau=5/log(7/5); chk('τ',tau,14.9,.005); chk('飲みごろ',tau*log(7/3),12.6,.005); chk('半減期',log(2),.69,.01); chk('97%',tanh(2/.9),.97,.01)
for _ in range(100):
    t,g,v=U(0,2),U(1,10),U(1,10); f=lambda s:v*tanh(g*s/v); chk('雨粒',D(f,t),g*(1-f(t)**2/v**2),1e-5)
    c=U(); f=lambda s:(cos(s)+sin(s))/2+c*exp(-s); chk('線形1階',D(f,t)+f(t),cos(t)); chk('合成',(cos(t)+sin(t))/2,cos(t-pi/4)/sqrt(2))
    T,u0=U(.1,5),U(); A,q=1/sqrt(1+T*T),atan(T); f=lambda s:A*cos(s-q)+(u0-A*cos(q))*exp(-s/T); chk('図',D(f,t)+f(t)/T,cos(t)/T,1e-5); chk('図 初期値',f(0),u0)
# 第4章：摩擦のある振り子は真下で止まる。中心が壊れる例。極限周期軌道
def run(F,y,T,h=.01):
    for _ in range(round(T/h)):
        a=F(y); b=F([p+h/2*q for p,q in zip(y,a)]); c=F([p+h/2*q for p,q in zip(y,b)]); d=F([p+h*q for p,q in zip(y,c)]); y=[p+h/6*(q+2*r+2*s+u) for p,q,r,s,u in zip(y,a,b,c,d)]
    return y
y=run(lambda s:[s[1],-sin(s[0])-.3*s[1]],[pi-.01,0],100); assert hypot(*y)<1e-3
R=lambda s:s[0]**2+s[1]**2; y=run(lambda s:[-s[1]-s[0]*R(s),s[0]-s[1]*R(s)],[1,0],10); chk('中心が壊れる',R(y),1/(1+20),1e-5)   # R'=-2R² の解は 1/(1+2t)
for s in([.05,0],[2,1]): chk('極限周期軌道',R(run(lambda s:[-s[1]+s[0]*(1-R(s)),s[0]+s[1]*(1-R(s))],s,20)),1)
# 第6章
f=lambda r,x:r*x*(1-x)
def tail(r,k=20000):
    x=.3
    for _ in range(k): x=f(r,x)
    return x
def per(r):
    x=y=tail(r)
    for k in range(1,65):
        y=f(r,y)
        if abs(x-y)<1e-6: return k
for r,p in[(2.8,1),(3.2,2),(3.5,4),(3.556,8),(3.566,16),(3.835,3)]: assert per(r)==p,(r,per(r)); n+=1
for r in(3.2,3.4):
    s=sqrt((r+1)*(r-3)); a,b=((r+1)+s)/2/r,((r+1)-s)/2/r; chk('周期2',f(r,a),b); chk('周期2の傾き',r*r*(1-2*a)*(1-2*b),4+2*r-r*r)
r=1+sqrt(6); chk('3.449',r,3.449,2e-4); chk('-1',4+2*r-r*r,-1); chk('値',tail(3.2),.51,.02) if tail(3.2)<.6 else chk('値',tail(3.2),.80,.01); chk('比',(3.449-3)/(3.544-3.449),4.7,.02)
for _ in range(50): t=U(0,1); chk('角度2倍',f(4,sin(pi*t)**2),sin(2*pi*t)**2)
x,s=.3,0
for _ in range(200000): s+=log(abs(4*(1-2*x))); x=f(4,x)
chk('ln2',s/200000,log(2),.01); a,b=.2,.2000001; m=0
for i in range(25): a,b=f(4,a),f(4,b); m=max(m,abs(a-b))
assert m>.1; chk('1000倍',log(1000)/log(2),10,.01); chk('e^-4π',exp(-4*pi),3e-6,1e-6); chk('カントール',log(2)/log(3),.63,.01); chk('コッホ',log(4)/log(3),1.26,.01)
print('OK',n,'件')
