# 解析力学 第7章「ハミルトン形式」：本文の式と、問題の答えを、数値で確かめる
import sys; sys.stdout.reconfigure(encoding='utf-8')
from math import *
n=0
def chk(name,a,b,tol=1e-6):
    global n; n+=1
    if abs(a-b)>tol*max(1e-12,abs(b)) and abs(a-b)>1e-8: print('NG',name,a,b); raise SystemExit(1)
def rk(f,s,t,h):
    A=lambda b,k:[x+y*k for x,y in zip(s,b)]
    a=f(s,t);b=f(A(a,h/2),t+h/2);c=f(A(b,h/2),t+h/2);d=f(A(c,h),t+h); return [x+h/6*(p+2*q+2*r+u) for x,p,q,r,u in zip(s,a,b,c,d)]
def D(f,x,i,h=1e-5):
    a=list(x);b=list(x);a[i]+=h;b[i]-=h;return (f(a)-f(b))/2/h
def ham(H,N): return lambda s,t:[D(lambda z:H(z,t),s,N+i) for i in range(N)]+[-D(lambda z:H(z,t),s,i) for i in range(N)]
def area(P): return abs(sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P))))/2
# ルジャンドル変換：dH = q'dp - p'dq、切片
L=lambda q,v:1.3/2*v*v+.4*q*v*v-cos(q)
for q,v in[(.3,1.1),(-.5,2)]:
    p=(1.3+.8*q)*v;H=lambda z:z[1]**2/2/(1.3+.8*z[0])+cos(z[0]);chk('H',p*v-L(q,v),H([q,p]));chk('dH/dp',D(H,[q,p],1),v,1e-5);chk('dH/dq',D(H,[q,p],0),-(L(q+1e-5,v)-L(q-1e-5,v))/2e-5,1e-4)
# リウヴィル：小さな輪の面積（時刻で変わる H も）
for nm,H,want in[('振り子',lambda z,t:z[1]**2/2-cos(z[0]),1),('時刻で変わる',lambda z,t:z[1]**2/2-(1+.5*sin(3*t))*cos(z[0])+.3*z[0]*z[1],1)]:
    f=ham(H,1);P=[[1+.05*cos(2*pi*i/60),.4+.05*sin(2*pi*i/60)] for i in range(60)];a0=area(P)
    for k in range(200): P=[rk(f,s,k*.02,.02) for s in P]
    chk('面積 '+nm,area(P)/a0,want,2e-3)
P=[[1+.02*cos(2*pi*i/60),.4+.02*sin(2*pi*i/60)] for i in range(60)];a0=area(P)
for k in range(400): P=[rk(lambda s,t:[s[1],-sin(s[0])-.2*s[1]],s,0,.01) for s in P]
chk('抵抗',area(P)/a0,exp(-.2*4),3e-3)
# 磁場：二つの選び方で、同じ軌道と H。中心の位置
m,e,B=1.3,.7,2.1;w=e*B/m
H1=lambda z,t:((z[2]+e*B/2*z[1])**2+(z[3]-e*B/2*z[0])**2)/2/m
H2=lambda z,t:(z[2]**2+(z[3]-e*B*z[0])**2)/2/m
x,y,vx,vy=.3,-.2,.5,1.4
a=[x,y,m*vx-e*B/2*y,m*vy+e*B/2*x];b=[x,y,m*vx,m*vy+e*B*x];p0=b[3];xs=[];h=2*pi/w/2000
c=[x,y,vx,vy]
for k in range(2000):
    a=rk(ham(H1,2),a,0,h);b=rk(ham(H2,2),b,0,h);c=rk(lambda s,t:[s[2],s[3],w*s[3],-w*s[2]],c,0,h);xs.append(b[0])
    if k%100==0: chk('同じ道x',a[0],c[0],1e-5);chk('同じ道y',b[1],c[1],1e-5);chk("py'一定",b[3],p0,1e-6);chk('H',H1(a,0),H2(b,0),1e-6)
chk('一周',b[0],x,1e-5);chk('中心',(max(xs)+min(xs))/2,p0/e/B,1e-4)
z=[.2,.1,.9,-.4];chk('ばねの形',H2(z,0),z[2]**2/2/m+m/2*w*w*(z[0]-z[3]/e/B)**2)
# 問題
chk('問3',-.2*9.8*.5*.5,-.49);chk('問3 角速度',.1/(.2*.25),2.0);chk('問5',2*.5/.1,10)
r,pr,pf=1.2,.4,.9;U=lambda r:-1/r;H6=lambda z,t:z[2]**2/2/m+z[3]**2/2/m/z[0]**2+U(z[0])
f=ham(H6,2)([r,0,pr,pf],0);chk('問6 遠心力',f[2],pf**2/m/r**3-1/r**2,1e-5);chk('問6 角運動量',f[3],0)
R,O,g=.4,6,9.8;H7=lambda z,t:z[1]**2/2/m/R**2-m/2*R*R*O*O*sin(z[0])**2-m*g*R*cos(z[0])
f=ham(H7,1)([.8,.1],0);chk('問7',f[1]/m/R**2,sin(.8)*(O*O*cos(.8)-g/R),1e-5)
chk('問2',3*2*2-(1.5*4-1),7);chk('問8',2*pi*9.1e-31/1.6e-19/.01*1e9,3.5736,1e-4);chk('問8 ω',1.6e-19*.01/9.1e-31,1.76e9,2e-3)
chk('問10',1/.0047**2,45269,1e-4);chk('問10 距離',1/.0047,213,2e-3)
G=.3;kk=2.;H11=lambda z,t:exp(-2*G*t)*z[1]**2/2/m+exp(2*G*t)*kk*z[0]**2/2
s=[1.,.2*m];u=[1.,.2]
for k in range(2000): s=rk(ham(H11,1),s,k*.002,.002);u=rk(lambda q,t:[q[1],-kk/m*q[0]-2*G*q[1]],u,0,.002)
chk('問11',s[0],u[0],1e-5);chk('問11 p',s[1],exp(2*G*4)*m*u[1],1e-5)
print('OK',n,'組')
