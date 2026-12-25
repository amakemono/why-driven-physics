# 解析力学 第11章「カオス」：本文の数と、問題の答えを、数値で確かめる
import sys; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0
def chk(name,a,b,tol=1e-5):
    global n; n+=1
    if abs(a-b)>tol*max(1e-12,abs(b)) and abs(a-b)>1e-9: print('NG',name,a,b); raise SystemExit(1)
def f(s,G=9.8/.5):
    a,b,u,v=s;d=a-b;c=cos(d);z=sin(d);A=-z*v*v-2*G*sin(a);B=z*u*u-G*sin(b);D=2-c*c;return(u,v,(A-c*B)/D,(2*B-c*A)/D)
def st(s,h):
    a=f(s);b=f([x+h/2*y for x,y in zip(s,a)]);c=f([x+h/2*y for x,y in zip(s,b)]);d=f([x+h*y for x,y in zip(s,c)]);return [x+h/6*(p+2*q+2*r+w) for x,p,q,r,w in zip(s,a,b,c,d)]
def en(s): a,b,u,v=s;return u*u+v*v/2+u*v*cos(a-b)-19.6*(2*cos(a)+cos(b))
# 運動方程式の形をラグランジュ方程式と比べる：2θ1''+cosΔθ2''+sinΔω2²+2g/l sinθ1=0 など
s=[1.1,-.4,2.,3.];_,_,p,q=f(s);d=1.5;n+=1;assert abs(2*p+cos(d)*q+sin(d)*9+39.2*sin(1.1))<1e-9 and abs(q+cos(d)*p-sin(d)*4+19.6*sin(-.4))<1e-9
def split(A,e,T=12,h=.002):
    s=[radians(A)]*2+[0,0];r=[radians(A+e),radians(A),0,0];E=en(s);t=0;m=0
    while t<T:
        s=st(s,h);r=st(r,h);t+=h;d=degrees(hypot(s[0]-r[0],s[1]-r[1]));m=max(m,d)
        if d>10: break
    assert abs(en(s)-E)<1e-4;return t,m
a,b=split(120,1e-3)[0],split(120,1e-6)[0];print('120°：差が10°を超える時刻',round(a,1),round(b,1));chk('5.5秒',a,5.5,.03);chk('8.5秒',b,8.5,.03);chk('約3秒',b-a,3,.05)
m=split(30,1e-3,20)[1];print('30°：差の最大',m);assert m<.005
# リアプノフ指数（120°、100秒の平均）
x=[radians(120)]*2+[0,0];y=[x[0]+1e-8]+x[1:];S=0
for k in range(2000):
    for _ in range(12): x=st(x,.004);y=st(y,.004)
    D=hypot(*[i-j for i,j in zip(x,y)]);S+=log(D/1e-8);y=[i+(j-i)*1e-8/D for i,j in zip(x,y)]
lam=S/96;print('λ',round(lam,2),'1秒で',round(exp(lam),1),'倍');chk('λ',lam,2,.15);chk('ln1000/2',log(1000)/2,3.5,.02);chk('ln100/2',log(100)/2,2.3,.01)
chk('気象の値の差',(.506127-.506)/.506,1/4000,.02)
# 標準写像の面積と、峠・底の倍率
K,h=.9,1e-6;M=lambda q,p,K=K:(q+p-K*sin(q),p-K*sin(q))
for q,p in((.3,1),(2.8,-.4)):
    a,b,c=M(q,p),M(q+h,p),M(q,p+h);chk('面積',((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/h/h,1,1e-3)
mu=lambda K:((2+K)+sqrt((2+K)**2-4))/2
chk('K=1',mu(1),2.618,1e-3);chk('K=1 縮み',1/mu(1),.382,1e-3);chk('問6',mu(.5),2)
h=1e-5;a=M(pi+h,.5*h,.5);chk('のびる向き',(a[0]-pi)/h,2,1e-4);a=M(pi+h,-h,.5);chk('縮む向き',(a[0]-pi)/h,.5,1e-4)
# 上から下まで行き来するか（K=0.90 は止まり、1.2 は抜ける）
def span(K,N=400000):
    q,p,m=3.1,.02,0
    for _ in range(N): p-=K*sin(q);q=(q+p)%(2*pi);m=max(m,abs(p))
    return m
a,b=span(.9),span(1.2);print('運動量の最大  K=0.9:',round(a,2),' K=1.2:',round(b,1));n+=1;assert a<pi and b>3*pi
# 問題
chk('問1',6*log(10),13.816,1e-4);chk('問3 λ',log(1e5)/(log(10)/3),15);chk('問4',log(1000)/2,3.454,1e-3);a=M(0,pi,.5);b=M(*a,.5);chk('問5',a[0],pi);chk('問5 戻る',b[0],2*pi);chk('問5 p',b[1],pi);q,p=0,3.1;s=[]
for i in range(3000): p-=.5*sin(q);q+=p;s.append((q%(2*pi),p))
n+=1;assert all(min(x,2*pi-x)<.6 for x,_ in s[1::2]) and all(abs(x-pi)<.6 for x,_ in s[::2]) and all(abs(p-pi)<.4 for _,p in s)
chk('問7',log(1e6)/log(2),20,.01);chk('計算機',log(1e16)/log(2),53,.01);chk('問8',15e10,1.5e11);chk('問9',100**10/100,1e18);chk('問10',degrees(acos(1/3)),70.529,1e-5)
G=(sqrt(5)-1)/2;chk('3/5',G-.6,.018,.01);chk('5/8',.625-G,.007,.01);w=min(abs(G*k-round(G*k))*k for k in range(1,3000));chk('0.38/n²',w,.382,.01);chk('合計',.02*pi**2/6,.033,.01)
assert abs(.501-.5)<.01/8 and abs(.6666-2/3)<.01/27 and abs(.60005-.6)<.01/125
# カークウッドのすき間（木星 5.203 au）
for r,a in((1/3,2.50),(2/5,2.82),(1/2,3.28)): chk('すき間',5.203*r**(2/3),a,.005)
print('OK',n,'組')
