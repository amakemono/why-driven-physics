# 解答の数値を、解説とは独立な方法（数値積分・直接代入）で確かめる
import math as M
def rk(f,y,t1,n=20000,t0=0.0):
    h=(t1-t0)/n;t=t0
    for _ in range(n):
        k1=f(t,y);k2=f(t+h/2,[a+h/2*b for a,b in zip(y,k1)]);k3=f(t+h/2,[a+h/2*b for a,b in zip(y,k2)]);k4=f(t+h,[a+h*b for a,b in zip(y,k3)])
        y=[a+h/6*(p+2*q+2*r+s) for a,p,q,r,s in zip(y,k1,k2,k3,k4)];t+=h
    return y
def show(n,a,b,tol=2e-2):
    print(('OK ' if abs(a-b)<=tol*max(1e-12,abs(b)) else 'NG '),n,'数値',round(a,5),'解答',b)
y=rk(lambda t,y:[y[1],-4*y[1]-13*y[0]],[1,1],.7);show('問1',y[0],M.exp(-1.4)*(M.cos(2.1)+M.sin(2.1)),1e-6)
show('問2',2*M.cos(1-M.pi/3),M.cos(1)+3**.5*M.sin(1),1e-9)
y=rk(lambda t,y:[y[1],M.cos(t)-y[1]-y[0]],[0,0],41);show('問3',y[0],M.sin(41),1e-5)
show('問4',2*M.pi*M.sqrt(.049/9.8),.444)
xs=[(.03*M.cos(10*t)+.04*M.sin(10*t),t) for t in [i/1e5 for i in range(60000)]];m=max(xs);show('問5振幅cm',m[0]*100,5);show('問5時刻',m[1],.093)
N=200000;show('問6',sum(abs(M.sin(2*M.pi*(i+.5)/N))<.5 for i in range(N))/N,1/3)
e,r0,mu=1.65e-21,3.8e-10,3.3e-26;U=lambda r:e*((r0/r)**12-2*(r0/r)**6);d=r0*1e-4;k=(U(r0+d)-2*U(r0)+U(r0-d))/d/d
show('問7 k',k,.82);show('問7 THz',M.sqrt(k/mu)/2/M.pi/1e12,.795);print('   零点/深さ',.5*6.626e-34*M.sqrt(k/mu)/2/M.pi/e)
Q=10*M.pi/M.log(2);g=1/(2*Q);w=M.sqrt(1-g*g);y=rk(lambda t,y:[y[1],-2*g*y[1]-y[0]],[1,-g],10*2*M.pi/w);show('問8 10回後の振幅',y[0],.5,1e-3);print('   Q',Q)
for v0,exp in((-.9,False),(-1.1,True)):
    y=[1,v0];neg=False
    for i in range(300):
        y=rk(lambda t,y:[y[1],-2*y[1]-y[0]],y,.05,20);neg|=y[0]<0
    print('OK ' if neg==exp else 'NG ','問9 v0=',v0,'通過',neg)
show('問10',1/(2*M.pi*.5),.3183)
g=M.pi/2;w0=2*M.pi*500;P=lambda w:w*w/((w0*w0-w*w)**2+4*g*g*w*w);show('問10 半値',P(2*M.pi*500.25)/P(w0),.5,5e-3)
th=M.pi/6;s=M.sin(th/2);N=20000;K=sum(1/M.sqrt(1-(s*M.sin((i+.5)/N*M.pi/2))**2) for i in range(N))/N;show('問11 %',(K-1)*100,1.72);print('   厳密',(K-1)*100,'近似',th*th/16*100,'1日の遅れ(分)',1440*(1-1/K))
T=600;kf=lambda t:1+3*min(1,t/T);y=rk(lambda t,y:[y[1],-kf(t)*y[0]],[1,0],T,60000);show('問12',.5*y[1]**2+2*y[0]**2,2*.5)
y=rk(lambda t,y:[y[1],10*M.cos(t)-2*y[1]-5*y[0]],[0,0],30);show('数学編例題',y[0],2*M.cos(30)+M.sin(30),1e-4)
y=rk(lambda t,y:[y[1],M.cos(3*t)-9*y[0]],[0,0],7.3);show('共鳴',y[0],7.3*M.sin(21.9)/6,1e-5)
y=rk(lambda t,y:[y[1],-3*y[1]-2*y[0]],[1,0],1);show('例 2e^-t-e^-2t',y[0],2*M.exp(-1)-M.exp(-2),1e-8)
print('臨界 5% ω0t',[round(t/1000,2) for t in range(1,9000) if abs((1+t/1000)*M.exp(-t/1000)-.05)<1e-5][:1], 'Z寿命',6.582e-25/2.495,' e^-2π',M.exp(-2*M.pi))
def quarter(th,h=1e-4):               # 振り子（ω0=1）の周期を、運動方程式から
    y=[th,0.];s=0
    while True:
        z=rk(lambda t,y:[y[1],-M.sin(y[0])],y,h,1)
        if z[0]<0: return 4*(s+h*y[0]/(y[0]-z[0]))
        y=z;s+=h
show('振り子 30度の伸び%',(quarter(M.pi/6)/(2*M.pi)-1)*100,1.7,.05);show('1 mの振り子',2*M.pi*M.sqrt(1/9.8),2.0,.01)
g=.2;show('振幅の山の位置',max((1/M.hypot(1-w*w,2*g*w),w) for w in [i/1e4 for i in range(5000,12000)])[1],M.sqrt(1-2*g*g),1e-3)
