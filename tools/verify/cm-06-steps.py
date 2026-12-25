# 新しく書いた式変形の、隣り合う行が等しいことを数値で確かめる
from math import *
import random
from cmath import exp as cexp
ok=0
def eq(n,*v,t=1e-6):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
D=lambda f,t,h=1e-5:(f(t+h)-f(t-h))/(2*h)
def quad(f,a,b,n=20000): h=(b-a)/n; return h*sum(f(a+h*(i+.5)) for i in range(n))
R=random.Random(1)
for _ in range(20):
    u=lambda a=.3,b=2.5:R.uniform(a,b); t,w,x0,v0,m,k,g=u(),u(),u(-2,2),u(-2,2),u(),u(),u(.1,1)
    A=hypot(x0,v0/w); ph=atan2(v0/w,x0)
    x=lambda s:x0*cos(w*s)+v0/w*sin(w*s)
    eq('合成',x(t),A*(x0/A*cos(w*t)+v0/(w*A)*sin(w*t)),A*(cos(ph)*cos(w*t)+sin(ph)*sin(w*t)),A*cos(w*t-ph)); eq('速度',D(x,t),-x0*w*sin(w*t)+v0*cos(w*t))
    X,G=u(),9.8; eq('重力',m*G-k*X,-k*(X-m*G/k))
    W,F=u(),u(); Z=(F/m)/(w*w-W*W+2j*g*W); d=atan2(2*g*W,w*w-W*W); assert 0<=d<=pi
    P1=.5*F*W*abs(Z)*sin(d); eq('仕事率の山',P1,F*F/m*g*W*W/((w*w-W*W)**2+4*g*g*W*W)); g1=1e-4*w; W1=w+2*g1; eq('山の近似',F*F/m*g1*W1*W1/((w*w-W1*W1)**2+4*g1*g1*W1*W1),F*F/4/m*g1/((W1-w)**2+g1*g1),t=1e-3)
    eq('共振',abs(Z),(F/m)/sqrt((w*w-W*W)**2+4*g*g*W*W)); eq('実部',(Z*cexp(1j*W*t)).real,abs(Z)*cos(W*t-d))
    f=lambda s:abs(Z)*cos(W*s-d); eq('共振の解',D(lambda s:D(f,s,1e-4),t,1e-4)+2*g*D(f,t)+w*w*f(t),F/m*cos(W*t),t=1e-4)
    # 数学編
    l,b=-u(),0; b=-2*l; c=l*l; q=lambda s:s*exp(l*s)
    eq('重根1',D(q,t),(1+l*t)*exp(l*t)); eq('重根2',D(lambda s:(1+l*s)*exp(l*s),t),(2*l+l*l*t)*exp(l*t))
    b2,c2=u(),u(); eq('重根L',(2*l+l*l*t)+b2*(1+l*t)+c2*t,(l*l+b2*l+c2)*t+(2*l+b2)); eq('重根0',l*l+b*l+c,0); eq('重根0b',2*l+b,0)
    # 解説集
    c1,c2=u(),u(); y=lambda s:exp(-2*s)*(c1*cos(3*s)+c2*sin(3*s)); eq('問1',D(y,t),exp(-2*t)*((-2*c1+3*c2)*cos(3*t)-(3*c1+2*c2)*sin(3*t)))
    a,b=u(),u(); y=lambda s:(a+b*s)*exp(-g*s); eq('問9',D(y,t),(b-g*a-g*b*t)*exp(-g*t))
    e,r0,r=u(),u(),u(.8,2); U=lambda r:e*((r0/r)**12-2*(r0/r)**6); U1=lambda r:12*e/r0*(-(r0/r)**13+(r0/r)**7)
    eq('問7a',D(U,r)/U1(r),e*(-12*r0**12/r**13+12*r0**6/r**7)/U1(r),1,t=1e-4); eq('問7b',D(U1,r0),72*e/r0**2,12*e/r0**2*6,t=1e-4)
    th0=u(.2,1.5); th=th0*u(0,.99); s=sin(th0/2); eq('問11',2*w*w*(cos(th)-cos(th0)),4*w*w*(s*s-sin(th/2)**2))
    kd=u(); xx,vv=u(),u(); eq('問12',m*vv*(-k*xx/m)+k*xx*vv+.5*kd*xx**2,.5*kd*xx**2)
th0=pi/6; s=sin(th0/2)
# 端の発散は θ=θ0 sin u で消す
I1=4*quad(lambda u:th0*cos(u)/(2*sqrt(s*s-sin(th0*sin(u)/2)**2)),0,pi/2,4000); I2=4*quad(lambda p:1/sqrt(1-s*s*sin(p)**2),0,pi/2,2000); I3=4*quad(lambda p:1+.5*s*s*sin(p)**2,0,pi/2,2000)
eq('問11積分',I1,I2,t=1e-4); eq('問11近似',I3,2*pi*(1+s*s/4)); print('周期の伸び 厳密 %.2f%% 近似 %.2f%%'%((I2/2/pi-1)*100,th0**2/16*100))
x,v=1.,0.
for i in range(4): a=-3*v-2*x; print('%.1f x=%.4g v=%.4g a=%.4g'%(i*.1,x,v,a)); x,v=x+.1*v,v+.1*a
f=lambda t:2*exp(-t)-exp(-2*t); eq('扉',D(lambda s:D(f,s,1e-4),1,1e-4)+3*D(f,1)+2*f(1),0,t=1e-5); print('扉 x(2)=%.4f'%f(2),'T=%.4f'%(2*pi*sqrt(.5/20)),'1分=%.1fkm'%(40075/1440),'1日の許容=%.2f秒'%(120/42))
t=.7; eq('例10cos',(10/(4+2j)*cexp(1j*t)).real,2*cos(t)+sin(t)); eq('問3',(-1j*cexp(1j*t)).real,sin(t))
# 第4節・第5節
for _ in range(20):
    m,k,A,p0=R.uniform(.3,2),R.uniform(2,30),R.uniform(.05,1),R.uniform(0,6); w=sqrt(k/m); x=lambda s:A*cos(w*s-p0); t=R.uniform(0,5); v=D(x,t); E=.5*k*A*A
    eq('楕円',(m*v)**2/(2*m*E)+x(t)**2/(2*E/k),1,t=1e-5); eq('半径',sqrt(2*E/k),A); eq('半径2',sqrt(2*m*E),m*w*A); eq('速さ',abs(v),w*sqrt(max(0,A*A-x(t)**2)),t=1e-4)
    eq('面積',pi*sqrt(2*m*E)*sqrt(2*E/k),2*pi*E/w); th=(w*t-p0); eq('位相は時計回りの角度',v/w,-A*sin(th),t=1e-5)
    F,W,X,d=R.uniform(1,2),R.uniform(1,5),R.uniform(.1,1),R.uniform(0,3); TT=2*pi/W; eq('仕事率',quad(lambda s:F*cos(W*s)*(-W*X*sin(W*s-d)),0,TT,4000)/TT,.5*F*W*X*sin(d))
print('中央の速さ %.3f m/s'%(sqrt(20/.5)*.08))
def settle(z):   # 過減衰（ω0=1）で5%以内に落ち着く時間
    q=sqrt(z*z-1); a,b=-z+q,-z-q; f=lambda s:(-b*exp(a*s)+a*exp(b*s))/(a-b); s=200.
    while f(s)<.05: s-=.01
    return s
print('抵抗を2倍にしたときの時間の比',[round(settle(2*z)/settle(z),2) for z in (2.2,3,5)],'0に近い根の近似',[round((-z+sqrt(z*z-1))*2*z,3) for z in (2.2,3,5)])
print('Q=20で1周期に失う割合 %.4f 近似 %.4f'%(1-exp(-2*pi/20/sqrt(1-1/1600)),2*pi/20))
print('一致',ok)
