# 力学 第7章：本文と解答の数値を、解説とは独立な方法（運動方程式の数値積分・別の定数）で確かめる   python tools/verify/cm-07-answers.py
import math as M
ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def rk(f,y,h):
    a=f(y);b=f([u+h/2*k for u,k in zip(y,a)]);c=f([u+h/2*k for u,k in zip(y,b)]);d=f([u+h*k for u,k in zip(y,c)])
    return [u+h/6*(p+2*q+2*r+s) for u,p,q,r,s in zip(y,a,b,c,d)]
# 太陽系の実際の定数（問題文の丸めた値とは別に）
G,Ms,Me,AU,YR,Re=6.674e-11,1.989e30,5.972e24,1.496e11,3.156e7,6.371e6
def period(mu,r,v):          # 最も近い（遠い）点から出発し、反対側の折り返し点までの時間×2 と、そこまでの距離
    y=[r,0,0,v]; T0=2*M.pi*M.sqrt(r**3/mu); h0=T0/4000; t=0; f=lambda y:[y[2],y[3]]+[-mu*q/M.hypot(y[0],y[1])**3 for q in y[:2]]
    while True:
        h=h0*(M.hypot(y[0],y[1])/r)**1.5; p=y; y=rk(f,y,h); t+=h
        if p[1]>0>=y[1]: w=p[1]/(p[1]-y[1]); return 2*(t-h*(1-w)),M.hypot(y[0],y[1])
show('月の加速度',G*Me/3.84e8**2,2.72e-3); show('比',9.8/2.72e-3,3600,.01); show('60倍',3.84e8/Re,60,.01)
def apsis(n,v0):             # 近づく点から次に近づく点までの角度
    y=[1,0,0,v0]; th=0; pr=1; pk=[]; f=lambda y:[y[2],y[3]]+[-M.hypot(y[0],y[1])**(n-1)*q for q in y[:2]]; g=0
    while len(pk)<2:
        p=y; y=rk(f,y,.002); d=M.asin((p[0]*y[1]-p[1]*y[0])/M.hypot(*p[:2])/M.hypot(*y[:2])); th+=d; s=y[0]*y[2]+y[1]*y[3]; s0=p[0]*p[2]+p[1]*p[3]
        if s0<0<=s: pk.append(th-d*s/(s-s0))
    return M.degrees(pk[1]-pk[0])
show('逆2乗',apsis(-2,.97),360,1e-4); show('逆2乗 細長い',apsis(-2,.75),360,1e-4); show('2.2乗',apsis(-2.2,.98)-360,43,.04); show('1.5乗',360-apsis(-1.5,.98),66,.02); show('ばね',apsis(1,.97),180,1e-4)
show('回数 2.2',.8**.5,.894,1e-3); show('回数1.5',1.5**.5,1.22,.01)
for nm,a,T in (('水星',.387,.241),('火星',1.524,1.881),('木星',5.203,11.86),('土星',9.54,29.5),('ハレー',17.8,75.3)): show(nm,T*T/a**3,1,.01)
k=2*79*1.44; show('金 k',k,228); show('90°のb',k/11,21,.02); show('正面',k/5.5,41,.02); nA=19300/.197*6.022e23*1e-6; show('金の原子の数',nA,5.9e22); show('はね返る割合',1/(nA*M.pi*(k/11*1e-15)**2),13000,.05); show('原子と核',144000/41,3500,.2)
# 散乱を数値で：角度
def scat(b,E=5.5,k=k):       # 長さ fm、質量1、E=v²/2
    v=M.sqrt(2*E); y=[-4e4,b,v,0]; f=lambda y:[y[2],y[3]]+[k*q/M.hypot(y[0],y[1])**3 for q in y[:2]]
    while True:
        r=M.hypot(y[0],y[1]); y=rk(f,y,.02*r/v)
        if r>4e4 and y[0]*y[2]+y[1]*y[3]>0: return M.degrees(M.atan2(y[3],y[2]))
for b in (5,20.7,60): show(f'散乱 b={b}',scat(b),2*M.degrees(M.atan(k/11/b)),2e-3)
r=Re+4e5; T,_=period(G*Me,r,M.sqrt(G*Me/r)*1.0000001); show('問1',T/60,92.4,.01); show('速さ',2*M.pi*r/T/1e3,7.7,.01); show('重力の残り',(Re/r)**2,.9,.03)
show('問3',Ms/1e30,2.0); show('太陽/地球',Ms/Me,33e4,.02); show('問4',M.sqrt(2*G*Me/Re)/1e3,11.17,5e-3); show('問4 円',7.9,M.sqrt(9.8*Re)/1e3)
v=M.sqrt(2*G*Ms*(1/.59/AU-1/(2*17.83)/AU)); T,r2=period(G*Ms,.59*AU,v); show('問5 周期',T/YR,75.3,5e-3); show('問5',r2/AU,35.07,5e-3); show('離心率',(35.07-.59)/35.66,.967,1e-3); show('静止衛星',M.sqrt(G*Me/4.22e7)/1e3,3.1)
v=M.sqrt(2*G*Ms*(1/AU-1/(2.52*AU))); T,r2=period(G*Ms,AU,v); show('問7 着く距離',r2/AU,1.52,1e-3); show('問7',T/2/86400,258,5e-3); show('会合',1/(1-1/1.881)*12,26,.02)
show('問8',apsis(-1.5,.99),293.9,1e-3); show('問9',2*13*1.44/5.5,6.81,2e-3)
vc=M.sqrt(G*Ms/AU)/1e3; show('問10(1)',vc,29.8,3e-3); show('問10',vc*(M.sqrt(2)-1),12.34,3e-3); rs=6.96e8/AU; show('太陽をかすめる',vc*(1-M.sqrt(2*rs/(1+rs))),27,.01)
# 問11：加えた項を大きめにして軌道を数値で解き、ずれが β に比例することと係数を確かめる
def shift(eps):              # GM=1, r≈1, F=1/r²+3εℓ/r⁴（L²=ℓ）
    y=[1.05,0,0,0]; l=1.0; y[3]=M.sqrt(l)/1.05; f=lambda y:(lambda r:[y[2],y[3],-(1/r**3+3*eps*l/r**5)*y[0],-(1/r**3+3*eps*l/r**5)*y[1]])(M.hypot(y[0],y[1])); th=0; pk=[]
    while len(pk)<2:
        p=y; y=rk(f,y,.002); d=M.asin((p[0]*y[1]-p[1]*y[0])/M.hypot(*p[:2])/M.hypot(*y[:2])); s0=p[0]*p[2]+p[1]*p[3]; s=y[0]*y[2]+y[1]*y[3]; th+=d
        if s0<0<=s: pk.append(th-d*s/(s-s0))
    return pk[1]-pk[0]-2*M.pi
show('問11 係数',shift(1e-4)/1e-4,6*M.pi,5e-3)
c=2.998e8; a=.3871*AU; show('問11',6*M.pi*G*Ms/c**2/(a*(1-.2056**2))*(100*YR/(87.969*86400))*206265,43,5e-3)
show('地表からの脱出 km/s',M.sqrt(2*9.8*6.37e6)/1e3,11.2,.005)
print('NG',ng); raise SystemExit(ng>0)
