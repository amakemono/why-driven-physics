# 解析力学 第2章：式変形の検算（ラグランジアンを数値で微分して、本文の運動方程式と比べる）   python tools/verify/am-02-steps.py
import random
from math import sin,cos,tan,pi,exp
R=random.Random(2); u=lambda a=.3,b=2.:R.uniform(a,b); ok=0
def eq(n,*v,t=2e-4):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
def EL(L,q,v,a,j=0,h=1e-3):      # L(q,v,t)
    n=len(q); add=lambda x,s:[y+(s if i==j else 0) for i,y in enumerate(x)]
    at=lambda s:([x+y*s+z*s*s/2 for x,y,z in zip(q,v,a)],[y+z*s for y,z in zip(v,a)])
    P=lambda s:(L(at(s)[0],add(at(s)[1],h),s)-L(at(s)[0],add(at(s)[1],-h),s))/(2*h)
    return (P(h)-P(-h))/(2*h)-(L(add(q,h),v,0)-L(add(q,-h),v,0))/(2*h)
g=9.8
for _ in range(40):
    m,M,r,O=u(),u(),u(),u(); q=[u(.4,1.2) for _ in range(3)]; v=[u(-1,1) for _ in range(3)]; a=[u(-1,1) for _ in range(3)]
    eq('輪',EL(lambda q,v,t:.5*m*r*r*(v[0]**2+O*O*sin(q[0])**2)+m*g*r*cos(q[0]),q[:1],v[:1],a[:1])/(m*r*r),a[0]-sin(q[0])*(O*O*cos(q[0])-g/r))
    U=lambda x,y:.7*x*x*y+.3*y*y; L=lambda q,v,t:m/2*((v[0]-O*q[1])**2+(v[1]+O*q[0])**2)-U(*q)
    eq('回る x',EL(L,q[:2],v[:2],a[:2]),m*a[0]+1.4*q[0]*q[1]-2*m*O*v[1]-m*O*O*q[0]); eq('回る y',EL(L,q[:2],v[:2],a[:2],1),m*a[1]+.7*q[0]**2+.6*q[1]+2*m*O*v[0]-m*O*O*q[1])
    eq('穴',EL(lambda q,v,t:(m+M)/2*v[0]**2+m/2*q[0]**2*v[1]**2-M*g*q[0],q[:2],v[:2],a[:2]),(m+M)*a[0]-m*q[0]*v[1]**2+M*g)
    # こま：T を、体と一緒に動く点の速さから作った角速度と比べる
    I1,I3,ml=u(),u(),u(); th,ph,ps=q; dt_,dp,ds=v; e=lambda th,ph:[sin(th)*cos(ph),sin(th)*sin(ph),cos(th)]
    w=[-sin(ph)*dt_+ds*sin(th)*cos(ph),cos(ph)*dt_+ds*sin(th)*sin(ph),dp+ds*cos(th)]; w3=sum(x*y for x,y in zip(w,e(th,ph)))
    eq('ω3',w3,ds+dp*cos(th)); eq('ω⊥',sum(x*x for x in w)-w3**2,dt_**2+dp**2*sin(th)**2)
    Lt=lambda q,v,t:I1/2*(v[0]**2+v[1]**2*sin(q[0])**2)+I3/2*(v[2]+v[1]*cos(q[0]))**2-ml*g*cos(q[0]); pps=I3*w3; pph=I1*dp*sin(th)**2+pps*cos(th)
    eq('首振り',dp,(pph-pps*cos(th))/(I1*sin(th)**2)); Ue=lambda x:(pph-pps*cos(x))**2/(2*I1*sin(x)**2)+ml*g*cos(x)
    eq('有効ポテンシャル',EL(Lt,q,v,a),I1*a[0]+(Ue(th+1e-4)-Ue(th-1e-4))/2e-4); eq('谷底の式',(Ue(th+1e-4)-Ue(th-1e-4))/2e-4,-sin(th)*(I1*dp**2*cos(th)-pps*dp+ml*g))
    s=1e-2; eq('眠りごま',(pps**2*(1-cos(s))**2/(2*I1*sin(s)**2)+ml*g*cos(s)-ml*g)/s**2,pps**2/(8*I1)-ml*g/2,t=1e-3)
    eq('つり革',EL(lambda q,v,t:m/2*((O*t-r*v[0]*cos(q[0]))**2+(r*v[0]*sin(q[0]))**2)+m*g*r*cos(q[0]),q[:1],v[:1],a[:1])/(m*r),r*a[0]-O*cos(q[0])+g*sin(q[0]))
    lam=u(); eq('未定乗数',EL(lambda q,v,t:m/2*(v[0]**2+q[0]**2*v[1]**2)-m*g*q[0]*cos(q[1])+lam*(q[0]-r),q[:2],v[:2],a[:2]),m*a[0]-m*q[0]*v[1]**2+m*g*cos(q[1])-lam)
print('OK',ok,'組')
