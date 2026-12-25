# 解析力学 第4章：式変形と答えの検算   python tools/verify/am-04-steps.py
import random
from math import sin,cos,pi,sqrt
R=random.Random(4); u=lambda a=.3,b=2.:R.uniform(a,b); ok=0
def eq(n,*v,t=1e-5):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
def rk(f,s,T,n=4000,t=0.):
    h=T/n; A=lambda s,k,c:[x+c*y for x,y in zip(s,k)]
    for _ in range(n):
        a=f(s,t); b=f(A(s,a,h/2),t+h/2); c=f(A(s,b,h/2),t+h/2); d=f(A(s,c,h),t+h); s=[x+h/6*(p+2*q+2*r+w) for x,p,q,r,w in zip(s,a,b,c,d)]; t+=h
    return s
g=9.8
for _ in range(12):
    m1,m2,k=u(),u(),u(); s0=[u(),-u(),u(-1,1),u(-1,1)]; f=lambda s,t:[s[2],s[3],-k*(s[0]-s[1])**3/m1,k*(s[0]-s[1])**3/m2]; s=rk(f,s0,2.); P=lambda s:m1*s[2]+m2*s[3]; eq('運動量',P(s0),P(s)); M=m1+m2; X=lambda s:(m1*s[0]+m2*s[1])/M; eq('重心の線',X(s),X(s0)+P(s0)/M*2.)
    # らせん：U=-1/(1+r²)·(1+.5cos(φ-2πz/h)) を直交座標で。L_z + h/2π p_z
    h=u(.8,2); from math import atan2
    U=lambda x,y,z:-(1+.5*(x*x+y*y)*cos(atan2(y,x)-2*pi*z/h))/(1+x*x+y*y)**2; e=1e-5; G=lambda q:[-(U(*[q[j]+e*(i==j) for j in range(3)])-U(*[q[j]-e*(i==j) for j in range(3)]))/(2*e) for i in range(3)]
    f=lambda s,t:s[3:]+G(s[:3]); s0=[u(.6,1),u(-.3,.3),0,u(-.3,.3),u(.3,.6),u(-.2,.2)]; s=rk(f,s0,3.,3000); J=lambda s:s[0]*s[4]-s[1]*s[3]+h/2/pi*s[5]; eq('らせん',J(s0),J(s),t=1e-4); assert abs(s[5]-s0[5])>1e-3
    # 回る輪
    m,r,W=u(),u(.1,.3),u(5,15); s0=[.3,u(-1,1)]; f=lambda s,t:[s[1],sin(s[0])*(W*W*cos(s[0])-g/r)]; s=rk(f,s0,.7); H=lambda s:.5*m*r*r*s[1]**2-.5*m*(r*W*sin(s[0]))**2-m*g*r*cos(s[0]); E=lambda s:.5*m*r*r*s[1]**2+.5*m*(r*W*sin(s[0]))**2-m*g*r*cos(s[0]); eq('輪のh',H(s0),H(s)); eq('T+U',E(s),H(s)+m*(r*W*sin(s[0]))**2)
    # 時間で変わるばね：h の変化率 = k'x²/2
    a=u(.1,.5); f=lambda s,t:[s[1],-(1+a*t)*s[0]]; H=lambda s,t:.5*s[1]**2+.5*(1+a*t)*s[0]**2; s1=rk(f,[1,.2],1.); s2=rk(f,[1,.2],1.001); sm=rk(f,[1,.2],1.0005); eq('dh/dt',(H(s2,1.001)-H(s1,1.))/.001,.5*a*sm[0]**2)
    # 問9 磁場、問11 回る源
    B=u(); f=lambda s,t:[s[2],s[3],B*s[3],-B*s[2]]; s0=[u(),u(),u(),u()]; s=rk(f,s0,2.); eq('問9',s0[2]-B*s0[1],s[2]-B*s[1])
    O=u(.2,.6); U=lambda x,y,t:-1/sqrt(x*x+y*y)*(1+.1*cos(2*(atan2(y,x)-O*t))); f=lambda s,t:[s[2],s[3],-(U(s[0]+e,s[1],t)-U(s[0]-e,s[1],t))/2/e,-(U(s[0],s[1]+e,t)-U(s[0],s[1]-e,t))/2/e]; s0=[1,0,.1,1.]; s=rk(f,s0,4.); J=lambda s,t:.5*(s[2]**2+s[3]**2)+U(s[0],s[1],t)-O*(s[0]*s[3]-s[1]*s[2]); eq('問11',J(s0,0),J(s,4.),t=1e-4)
def chk(n,v,a): print(n,'数値 %.4g 解答 %s'%(v,a)); assert abs(v-a)<=.02*abs(a)
chk('問4',-.5/2/pi*2,-.16); chk('問5',180/150,1.2); chk('問6',.5*.5*.04,.010)
# 問7：モーターのトルク×Ωを足し上げる
W=4*pi; s=[1e-3,0.]; w=0; h=1e-5
while s[0]<pi/3: th,o=s; w+=.02*.01*2*W*sin(th)*cos(th)*o*W*h; o+=sin(th)*(W*W*cos(th)-98)*h; s=[th+o*h,o]
chk('問7',w,.024)
f=lambda s,t:[s[2],s[3],-s[0]/(s[0]**2+s[1]**2)**1.5,-s[1]/(s[0]**2+s[1]**2)**1.5]   # 問10：半径5.2の円軌道の周期を、半径1と比べる
def per(r): 
    s=[r,0,0,1/sqrt(r)]; t=0; h=r**1.5/500; p=0
    while True:
        q=rk(f,s,h,1); t+=h
        if s[1]<0<=q[1]: return t-h*q[1]/(q[1]-s[1])
        s=q
chk('問10',per(5.2)/per(1),12)
print('OK',ok,'組')
