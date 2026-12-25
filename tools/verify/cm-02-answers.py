# 力学 第2章：本文と解答の数値を、解説とは独立な方法（小刻みな計算・直接代入）で確かめる   python tools/verify/cm-02-answers.py
import math as M
G=9.8; ng=0
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def fly(vx,vy,h,mid=False):          # 刻み h で投げる。mid なら、区間の真ん中の速度を使う（重力だけなら正確）
    x=y=0; v=vy
    while True:
        X,Y=x+vx*h,y+(v-(G*h/2 if mid else 0))*h
        if Y<=0: f=y/(y-Y); return x+(X-x)*f
        x,y,v=X,Y,v-G*h
show('問1',abs(10+10*complex(M.cos(M.pi/3),M.sin(M.pi/3))),17.32,1e-3)
x,v,h=1.,2.,1e-4
for i in range(20000): v+=6*(i+.5)*h*h/2; x+=v*h; v+=6*(i+.5)*h*h/2
show('問2',x,13,1e-4)
lo,hi=0,20
for _ in range(60):                   # 50 m で止まる減速を、二分法で探す
    a=(lo+hi)/2; d=20*20/2/a; lo,hi=(a,hi) if d>50 else (lo,a)
show('問3',1200*a,4800,1e-4); show('問3 重さとの比',a/G,.4,.03)
show('問5',2*3e4*.2,1.2e4,1e-6); show('問6',25/(80/1.6),.5,1e-6)
m1,m2=3.,2.; T=next(t/1e4 for t in range(10**6) if m1*G-t/1e4<=m1*(t/1e4-m2*G)/m2); show('問7',T,23.52,1e-3)
best=max(range(1,90),key=lambda d:fly(14*M.cos(M.radians(d)),14*M.sin(M.radians(d)),1e-3,True)); show('問8 角度',best,45,1e-6); show('問8',fly(14*M.cos(M.pi/4),14*M.sin(M.pi/4),1e-3,True),20,2e-3)
show('問9',60*G/2/M.cos(M.radians(85)),3373,1e-3); show('問9 体重の何倍',3373/588,6,.06)
lo,hi=1,50
for _ in range(60):
    v=(lo+hi)/2; t=25/v; lo,hi=(v,hi) if 15-G*t*t/2<0 else (lo,v)
show('問10',v,14.29,1e-3)
e=lambda h:fly(8,10,h)-fly(8,10,1e-4,True); show('問11 ずれ',e(.1),.8,.03)
show('図：0.4秒と0.2秒のずれの比',e(.4)/e(.2),2,.06)
show('台車 T',M.sqrt(4*1/3),1.15,.01)
show('ボイジャー：年にすすむ距離(億km)',17*3.156e7/1e8,5.4,.02)
show('刻みを半分にしたときのずれの比',(fly(8,10,.2)-2*8*10/G)/(fly(8,10,.4)-2*8*10/G),.5,.15); show('箱の間の力',24*1/3,8,1e-9)
print('NG',ng); raise SystemExit(ng>0)
