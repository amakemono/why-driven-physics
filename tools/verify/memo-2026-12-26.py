# 指摘メモ（2026-12-26）をまとめて直したとき、物理編に書き足した式と数値を確かめる
import sys; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0
def chk(name,a,b,tol=1e-6):
    global n; n+=1
    if abs(a-b)>tol*max(1,abs(b)): print('NG',name,a,b); raise SystemExit(1)
av=lambda f,N=20000:sum(f((i+.5)/N) for i in range(N))/N
# cm-06 仕事率の平均と、振幅の山（γ は x''+2γx'+ω0²x）
F,X,w,d=1.3,.7,2.1,.9; chk('仕事率',av(lambda s:F*cos(2*pi*s)*(-w*X*sin(2*pi*s-d))),F*w*X*sin(d)/2)
w0,g=2,.5; amp=lambda w:1/sqrt((w0*w0-w*w)**2+4*g*g*w*w); best=max((i/1e4 for i in range(1,40000)),key=amp); chk('振幅の山',best,sqrt(w0*w0-2*g*g),1e-3)
# cm-07 近い距離×遠い距離=b²、有効ポテンシャルの傾き
a,e=1.7,.6; chk('b^2',a*(1-e)*a*(1+e),a*a*(1-e*e)); L,m,r,h=1.2,.8,1.5,1e-5
U=lambda r:L*L/(2*m*r*r); chk('遠心力の分',(U(r+h)-U(r-h))/2/h,-L*L/(m*r**3))
# cm-09 弾性衝突で移る割合、cm-10 必要な摩擦力と条件
p,q=1.1,3.3; V=p/(p+q); chk('移る割合',q*(2*V)**2/p,4*p*q/(p+q)**2)
c,M,gr,th=.4,2,9.8,.6; ac=gr*sin(th)/(1+c); f=M*gr*sin(th)-M*ac; chk('摩擦力',f,c/(1+c)*M*gr*sin(th)); chk('トルク',f,c*M*ac)
chk('境目',c/(1+c)*sin(atan(.3*(1+1/c))),.3*cos(atan(.3*(1+1/c))))
# cm-10 球（円板に分ける）と棒、cm-11 周期が最小になる支点
chk('球 2/5',av(lambda s:(lambda z:.5*(1-z*z)**2*.75)(2*s-1))*2,.4); chk('棒 1/12',av(lambda s:(s-.5)**2),1/12,1e-6)
k=1/sqrt(12); T=lambda h:2*pi*sqrt((k*k+h*h)/9.8/h); b=min((i/1e5 for i in range(1000,50000)),key=T); chk('0.29 m',b,k,1e-3); chk('1.53秒',T(k),1.53,5e-3)
# am-03 違う形どうしをかけて積分すると0、一様な重力では、ちょうど ∫mη'²/2
chk('形の直交',av(lambda s:sin(2*pi*s)*sin(3*pi*s)),0); chk('微分も',av(lambda s:cos(2*pi*s)*cos(3*pi*s)),0)
S=lambda x,v:av(lambda t:.5*v(t)**2-9.8*x(t)); A=.8
chk('作用の増え方',S(lambda t:4.9*t*(1-t)+A*sin(pi*t),lambda t:4.9*(1-2*t)+A*pi*cos(pi*t))-S(lambda t:4.9*t*(1-t),lambda t:4.9*(1-2*t)),av(lambda t:.5*(A*pi*cos(pi*t))**2),1e-5)
# am-11 分母 n の分数の数（0と1の間、既約）は n 以下
assert all(sum(gcd(i,j)==1 for i in range(1,j))<=j for j in range(2,200)); print('OK',n,'件')
