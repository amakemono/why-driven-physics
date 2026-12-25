# 力学 第7章：本文と解説の式変形で、隣り合う行が等しいことを数値で確かめる   python tools/verify/cm-07-steps.py
from math import *
import random
ok=0
def eq(n,*v,t=1e-6):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
D=lambda f,x,h=1e-5:(f(x+h)-f(x-h))/(2*h)
D2=lambda f,x,h=1e-4:(f(x+h)-2*f(x)+f(x-h))/h/h
def quad(f,a,b,n=4000): h=(b-a)/n; return h*sum(f(a+h*(i+.5)) for i in range(n))
R=random.Random(7)
for _ in range(20):
    u=lambda a=.5,b=2.:R.uniform(a,b); m,k,L,r=u(),u(),u(),u(); e=u(.1,.9); th=u(0,3)
    l=L*L/(m*k); rr=lambda q:l/(1+e*cos(q)); w=lambda q:1/rr(q); td=L/(m*rr(th)**2); rd=D(rr,th)*td
    eq('ṙ=-(L/m)u′',rd,-L/m*D(w,th)); E=m*rd*rd/2+L*L/(2*m*rr(th)**2)-k/rr(th)
    eq('E を u で',E,L*L/(2*m)*(D(w,th)**2+w(th)**2)-k*w(th)); eq('軌道の式',D2(w,th),-(w(th)-m*k/L**2),t=1e-5)
    r1,r2=rr(0),rr(pi); a=(r1+r2)/2; b=sqrt(r1*r2); eq('E=-k/2a',E,-k/(2*a)); eq('b²',b*b,-L*L/(2*m*E),L*L*a/(m*k)); eq('短い半径',b,a*sqrt(1-e*e))
    for q in (r1,r2): eq('折り返し点',q*q+k/E*q-L*L/(2*m*E),0)
    T=quad(lambda q:m*rr(q)**2/L,0,2*pi); eq('一周の時間',T,pi*a*b/(L/2/m),2*pi*sqrt(m*a**3/k),t=1e-5)
    eq('力',-D(lambda s:-k/s,r),-k/r**2)
    n=u(-2.6,1.4); C=u(); L2=m*C*r**(n+3); dU=lambda s:C*s**n-L2/(m*s**3); eq('谷底',dU(r),0); eq("U''",D(dU,r),n*C*r**(n-1)+3*L2/(m*r**4),(n+3)*C*r**(n-1),t=1e-5)
    p,bb=u(),u(); En=p*p/2/m; LL=p*bb; Th=2*atan(k/(2*En*bb)); eq('散乱',2*p*sin(Th/2),m*k/LL*quad(cos,-(pi-Th)/2,(pi-Th)/2),2*m*k/LL*cos(Th/2),t=1e-5); eq('tan',tan(Th/2),m*k/(p*LL),k/(2*En*bb))
    B=1e-4*u(); L2=m*(k*r+3*B/r); U=lambda s:L2/(2*m*s*s)-k/s-B/s**3; eq('問11 谷底',D(U,r),0,t=1e-5); eq("問11 U''",3*L2/(m*r**4)-2*k/r**3-12*B/r**5,k/r**3-3*B/r**5); eq('問11 比',sqrt((k/r**3-3*B/r**5)/(k/r**3+3*B/r**5)),1-3*B/(k*r*r),t=1e-5)
for _ in range(20):   # 離心率：軌道の式とは別に、エネルギーの式の折り返し点から比べる
    m,k,L=R.uniform(.3,2),R.uniform(.3,2),R.uniform(.3,2); E0=m*k*k/(2*L*L); E=-E0*R.uniform(.05,.95); e=sqrt(1+2*E*L*L/(m*k*k))
    disc=sqrt(k*k+2*E*L*L/m); r1,r2=(-k+disc)/(2*E),(-k-disc)/(2*E); eq('離心率',e,(r2-r1)/(r2+r1)); eq('離心率の途中',E,L*L/2/m*(m*k/L/L)**2*(1+e)**2-k*m*k/L/L*(1+e),m*k*k/2/L/L*(1+e)*((1+e)-2),m*k*k/2/L/L*(e*e-1))
print('OK',ok,'組')
