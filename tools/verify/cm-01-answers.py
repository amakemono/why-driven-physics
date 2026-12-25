# 力学 第1章：本文と解答の数値を、解説とは独立な方法（数値積分・直接代入）で確かめる   python tools/verify/cm-01-answers.py
import math as M
ng=0; G=9.8
def show(n,a,b,tol=2e-2):
    global ng; ok=abs(a-b)<=tol*max(1e-300,abs(b)); ng+=not ok; print('OK ' if ok else 'NG ',n,'数値',float('%.4g'%a),'本文・解答',b)
def acc(f,t,h=1e-3): return M.hypot(*[(f(t+h)[i]-2*f(t)[i]+f(t-h)[i])/h/h for i in(0,1)])   # 位置の差だけから加速度を出す
# 本文
s=[2.89,1.75,1.67,1.61,1.66]; show('区間の合計',sum(s),9.58,1e-6)
for t,v in zip(s,(6.9,11.4,12.0,12.4,12.0)): show('区間の速さ',20/t,v,.006)
show('平均 時速',100/9.58*3.6,38,.012); show('最高 時速',20/1.61*3.6,45,.012)
T=lambda x:M.sqrt(x/.4); show('1 cm を通る時間',T(.41)-T(.4),.012,.04); d=T(.41)-T(.4); show('あいまいさの幅',.001/d,.08,.05); show('門の速さ 1 mm',.001/(T(.401)-T(.4)),.80,.01)
def brake(v,a,h=1e-5):
    x=0
    while v>0: x+=v*h-a*h*h/2; v-=a*h
    return x
show('制動 60km/h',brake(60/3.6,7),20,.02); show('制動 120km/h',brake(120/3.6,7),80,.02)
C=lambda r,w:(lambda t:(r*M.cos(w*t),r*M.sin(w*t)))
show('図 10m/s 50m',acc(C(50,.2),1),2.0,.001); show('カーブ',acc(C(300,100/3.6/300),1),2.6,.02); show('宇宙ステーション',acc(C(6.78e6,2*M.pi/(92.6*60)),1,1),8.7,.01)
show('真上での距離の加速度',(2*M.hypot(6000,2.4)-12000)/1e-4,9.6,.01); show('MCO 4.45',4.448,4.5,.02)
# 問題
show('問3',240/(120/40+120/60),48); show('問4',100/3.6+brake(100/3.6,7),82.9,.003); show('問4 50km/h',50/3.6+brake(50/3.6,7),28,.02)
show('問5',acc(C(.25,30*M.pi),0,1e-5)/G,226.6,.003); show('問5 誤答2π',.25*15**2/G,6,.05); show('問5 誤答 分',.25*(1800*M.pi)**2/G,8e5,.03); show('問6 100m',M.sqrt(G*100/2/M.pi),12,.05)
x=y=0;vx,vy=20*M.cos(M.pi/6),10;h=1e-5
while y>=0: x+=vx*h;y+=vy*h-G*h*h/2;vy-=G*h
show('問7',x,35.35,.001); show('問7 45度',400/G,41,.01)
w=2*M.pi/(27.3*86400);a=acc(C(3.84e8,w),0,100);show('問8 a',a,2.7e-3,.012);show('問8',G/a,3597,.002);show('問8 距離/半径',3.84e8/6.4e6,60)
show('問9',acc(lambda t:((1+.5*t)*M.cos(2*t),(1+.5*t)*M.sin(2*t)),0),4.472,.001)
p=[0j,10+0j,10+10j,10j];t=0;h=1e-4
while abs(p[0]-p[1])>1e-2: p=[a+2*h*(b-a)/abs(b-a) for a,b in zip(p,p[1:]+p[:1])];t+=h
show('問10',t,5,.003); f=lambda t:t**3; show('問11',((f(1.2)-f(1))/.2-3)/((f(1.1)-f(.9))/.2-3),64,1e-6)
show('宇宙ステーションの加速度',(2*M.pi/(92.6*60))**2*6.78e6,8.7,.01)
print('NG',ng,'件')
