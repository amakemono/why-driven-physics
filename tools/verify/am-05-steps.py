# 解析力学 第5章：式と答えの検算（運動方程式を数値で解いて、振動数や時間を測る）   python tools/verify/am-05-steps.py
import random
from math import sin,cos,pi,sqrt
R=random.Random(5); u=lambda a=.3,b=2.:R.uniform(a,b); ok=0
def eq(n,*v,t=1e-5):
    global ok
    for a,b in zip(v,v[1:]): assert abs(a-b)<=t*max(1,abs(a),abs(b)),(n,v)
    ok+=1
def solve(A,b):
    n=len(b); A=[r[:]+[x] for r,x in zip(A,b)]
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(A[r][i])); A[i],A[p]=A[p],A[i]
        for r in range(n):
            if r!=i: f=A[r][i]/A[i][i]; A[r]=[x-f*y for x,y in zip(A[r],A[i])]
    return [A[i][n]/A[i][i] for i in range(n)]
def ismode(n,M,K,w2,A):   # K A = ω² M A
    for r in range(len(A)): eq(n,sum(K[r][j]*A[j] for j in range(len(A))),w2*sum(M[r][j]*A[j] for j in range(len(A))))
for _ in range(20):
    m,l,k,g=u(),u(),u(),9.8; D=[[m,0],[0,m]]; K=[[m*g/l+k,-k],[-k,m*g/l+k]]; ismode('和',D,K,g/l,[1,1]); ismode('差',D,K,g/l+2*k/m,[1,-1])
    M2=[[2,1],[1,1]]; K2=[[2,0],[0,1]]; a,b=2-sqrt(2),2+sqrt(2); ismode('二重振り子',M2,K2,a,[1,sqrt(2)]); ismode('二重振り子',M2,K2,b,[1,-sqrt(2)]); eq('直交',2-sqrt(2)+sqrt(2)-2,0)
    mo,mc=u(),u(); Mc=[[mo,0,0],[0,mc,0],[0,0,mo]]; Kc=[[k,-k,0],[-k,2*k,-k],[0,-k,k]]; ismode('CO2並進',Mc,Kc,0,[1,1,1]); ismode('CO2対称',Mc,Kc,k/mo,[-1,0,1]); ismode('CO2反対称',Mc,Kc,k*(1/mo+2/mc),[1,-2*mo/mc,1])
    N=R.randint(1,9)
    for n in range(1,N+1):
        T=[[m*(i==j) for j in range(N)] for i in range(N)]; Q=[[k*(2*(i==j)-(abs(i-j)==1)) for j in range(N)] for i in range(N)]; ismode('鎖',T,Q,4*k/m*sin(n*pi/2/(N+1))**2,[sin(j*n*pi/(N+1)) for j in range(1,N+1)])
    ismode('問8',[[m,0],[0,2*m]],[[m*g/l+k,-k],[-k,2*m*g/l+k]],g/l+1.5*k/m,[2,-1]); ismode('問4',D,[[2*k,-k],[-k,2*k]],3*k/m,[1,-1])
    w1,w2,t=u(),u(),u(); eq('積',cos(w1*t)/2+cos(w2*t)/2,cos((w2-w1)/2*t)*cos((w1+w2)/2*t))
    # 二重振り子の L の2次近似：正確な U と T から数値微分
    U=lambda a,b:-g*(2*cos(a)+cos(b)); h=1e-3; eq('K',(U(h,0)-2*U(0,0)+U(-h,0))/h/h/g,2,t=1e-4); eq('K',(U(0,h)-2*U(0,0)+U(0,-h))/h/h/g,1,t=1e-4)
def chk(n,v,a,tol=.02): print(n,'数値 %.4g 本文・解答 %s'%(v,a)); assert abs(v-a)<=tol*abs(a)
def run(acc,x,T,h=1e-3):
    v=[0]*len(x); a=acc(x); t=0
    while t<T: v=[p+q*h/2 for p,q in zip(v,a)]; x=[p+q*h for p,q in zip(x,v)]; a=acc(x); v=[p+q*h/2 for p,q in zip(v,a)]; t+=h; yield t,x,v
W=[9.8/.25,3.]; E=[(t,.5*v[0]**2+.5*W[0]*x[0]**2) for t,x,v in run(lambda x:[-W[0]*x[0]+3*(x[1]-x[0]),-W[0]*x[1]-3*(x[1]-x[0])],[1.,0.],10.)]
n=round(2*pi/6.49/1e-3); av=[sum(e for _,e in E[i:i+n])/n for i in range(0,len(E)-n,10)]; i=min(range(len(av)),key=av.__getitem__); chk('移る時間（左のエネルギーの平均が最小）',E[i*10+n//2][0],6.8)
chk('うなり ω2',sqrt(45.2),6.72); chk('CO2 比',sqrt(1+32/12),1.91); chk('CO2 測定',2349/1388,1.69); chk('対称 回/秒',1388*2.998e10,4.16e13); chk('反対称',2349*2.998e10,7.04e13)
# 問6：上が3倍重い二重振り子を、正確な方程式で小さく揺らす
def dp(x,v=0):
    a,b=x; return solve([[4,cos(a-b)],[cos(a-b),1]],[-19.6*4*sin(a),-19.6*sin(b)])
z=[]; p=1e-3
for t,x,v in run(dp,[1e-3,2e-3],4.):
    if p>0>=x[0]: z.append(t)
    p=x[0]
chk('問6 周期',z[1]-z[0],1.7,.03); chk('問6 等しいとき',2*pi/sqrt((2-sqrt(2))*19.6),1.85)
chk('問3',.5/.1,5.0); chk('問4',sqrt(3),1.7); chk('問7',sqrt((70/37)/(35/36)),1.4); chk('問7 測定',2886/2091,1.38); chk('問9',sin(.45*pi)/sin(.05*pi),6.3); chk('問10',3e5*(.4*pi)**2,4.7e5)
# 対称なだけでは、固有値は実数にならない（M が正定値でない例）
import numpy as _np
assert abs(_np.linalg.eigvals(_np.linalg.solve(_np.array([[1,0],[0,-1.]]),_np.array([[0,1],[1,0.]]))).imag).max()>.9
print('OK',ok,'組')
