# 解析力学 第3章：答えの検算（本文の式とは別に、数値計算で求める）   python tools/verify/am-03-answers.py
import re
from math import sin,cos,pi,sqrt
src=open('data/problems/am-03.js',encoding='utf8').read(); g=9.8; ng=0
def chk(n,v,a,tol=.02):
    global ng; ok=abs(v-a)<=tol*abs(a); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値 %.4g'%v,'解答',a)
def mini(N,T,m,U,n=40000,w=1.9):   # 折れ線の作用を、点を一つずつ動かして小さくする
    h=T/N; y=[0.]*(N+1)
    for _ in range(4000):
        for i in range(1,N): t=(y[i-1]+y[i+1])/2+h*h/(2*m)*U(y[i]); y[i]+=w*(t-y[i])
    return y,h
y,h=mini(100,2.,.1,lambda x:.1*g); S=sum(.05*((y[i+1]-y[i])/h)**2*h-.1*g*(y[i]+y[i+1])/2*h for i in range(100)); chk('問3 作用',S,-3.2013)
y,h=mini(100,1.,.1,lambda x:.1*g); S=sum(.05*((y[i+1]-y[i])/h)**2*h-.1*g*(y[i]+y[i+1])/2*h for i in range(100)); chk('本文 1秒の作用',S,-.40)
y,h=mini(2,.4,1.,lambda x:g,w=1.); chk('問4 真ん中',y[1],.196)
chk('問2',(.5*2*1+.5*2*4)-.5*2*1.5**2*2,.5)
x,v,t=.0,1.,0.   # 問6：下の点を出た揺れが、もう一度下に戻るまで
while True:
    a=-g*x; x2=x+v*1e-5+a*5e-11; v+=(a-g*x2)/2*1e-5; t+=1e-5; x=x2
    if x<0: break
chk('問6 半周期',t,1.0035)
chk('問8',.5*9.1e-31*1e12*1e-15/1.05e-34,4.333)
N=200000; T=0.; f=lambda q:(q-sin(q),1-cos(q))   # 問9：サイクロイドを細かい坂に分け、速さで割る（R=g=1）
for i in range(N):
    a,b=f(pi*i/N),f(pi*(i+1)/N); T+=2*sqrt((b[0]-a[0])**2+(b[1]-a[1])**2)/(sqrt(2*a[1])+sqrt(2*b[1]))
chk('問9 サイクロイドの時間',T,pi,.005); L=sqrt(pi*pi+4); chk('問9 比',sqrt(2*L/(2/L))/T,1.1854,.01)
print('NG',ng)
