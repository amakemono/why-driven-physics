# 力学 第5章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-05-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-6):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
D=lambda f,x,h=1e-5:(f(x+h)-f(x-h))/(2*h)
def quad(f,a,b,n=4000): h=(b-a)/n; return h*sum(f(a+h*(i+.5)) for i in range(n))
R=random.Random(5)
for _ in range(20):
    u=lambda a=.3,b=2.5:R.uniform(a,b); m,a,b,c,d,t=u(),u(),u(),u(),u(),u()
    x=lambda s:a*cos(b*s)+c*s; y=lambda s:d*sin(c*s)-b*s*s; vx=lambda s:-a*b*sin(b*s)+c; vy=lambda s:d*c*cos(c*s)-2*b*s
    ax,ay=D(vx,t),D(vy,t)
    eq('d(r×p)/dt=r×F',D(lambda s:m*(x(s)*vy(s)-y(s)*vx(s)),t),x(t)*m*ay-y(t)*m*ax,t=1e-5)
    r2=lambda s:x(s)**2+y(s)**2; th=lambda s:atan2(y(s),x(s)); thd=(x(t)*vy(t)-y(t)*vx(t))/r2(t)
    if abs(th(t))<3: eq('θの微分',D(th,t),thd,t=1e-4)
    eq('L=mr²θ',m*r2(t)*thd,m*(x(t)*vy(t)-y(t)*vx(t)))
    r,F,p=u(),u(),u(0,3); eq('トルクの大きさ',abs(r*F*sin(p)),abs(r*cos(1)*F*sin(1+p)-r*sin(1)*F*cos(1+p)))
    L,r1=u(),u(1,2); rr=r1*u(.2,.9); eq('引きこむ仕事',quad(lambda s:L*L/(m*s**3),rr,r1),L*L/(2*m*rr*rr)-L*L/(2*m*r1*r1),.5*m*(L/m/rr)**2-.5*m*(L/m/r1)**2,t=1e-5)
    eq('角速度',L/(m*rr*rr),(r1/rr)**2*L/(m*r1*r1)); eq('面積速度',.5*rr*rr*(L/(m*rr*rr)),L/(2*m))
    f=lambda s:m*sin(a*s)+b; eq('力積',quad(f,0,t),m*(1-cos(a*t))/a+b*t,t=1e-5)
    q=.01*u(); eq('まっすぐの角運動量',m*(a*t*0-b*a),-m*a*b); eq('p²/2m',m*a*a/2,(m*a)**2/(2*m))
    eq('問10',(m/a)*t*9.8+(m/a)*2*9.8*t,3*m*9.8/a*t)
    eq('問11 √rの割合',(sqrt(r*(1+1e-6))-sqrt(r))/sqrt(r)*1e6,.5,t=1e-5)
print('OK',ok,'組')
