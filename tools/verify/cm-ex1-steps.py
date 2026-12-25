# 力学 エクストラ1：次元の計算を、指数の連立方程式を解いて確かめる   python tools/verify/cm-ex1-steps.py
from fractions import Fraction as F
import math, random
D=dict(L=(1,0,0),M=(0,1,0),T=(0,0,1),g=(1,0,-2),v=(1,0,-1),E=(2,1,-2),rho=(-3,1,0),eta=(-1,1,-1),F=(1,1,-2),k=(0,1,-2),G=(3,-1,-2),c=(1,0,-1),hbar=(2,1,-1),ke2=(3,1,-2),mu=(-1,1,0),gamma=(0,1,-2),kappa=(2,0,-1),Q=(3,0,-1),dp=(-2,1,-2),ang=(0,0,0))
ok=0
def rref(A):
    A=[list(map(F,r)) for r in A]; p=[]; r=0
    for c in range(len(A[0])):
        s=next((i for i in range(r,len(A)) if A[i][c]),None)
        if s is None: continue
        A[r],A[s]=A[s],A[r]; A[r]=[x/A[r][c] for x in A[r]]
        for i in range(len(A)):
            if i!=r: A[i]=[x-A[i][c]*y for x,y in zip(A[i],A[r])]
        p.append(c); r+=1
        if r==len(A): break
    return A,p
def solve(name,target,qs,want):          # target = Π q^x の指数が、ただ一通りに決まり、本文の指数と一致するか
    global ok
    A,p=rref([[D[q][i] for q in qs]+[D[target][i]] for i in range(3)]); assert p==list(range(len(qs))),(name,'一通りに決まらない',p)
    x=[A[i][-1] for i in range(len(qs))]; assert x==[F(w) for w in want],(name,x); ok+=1
def count(name,qs,n):
    global ok
    _,p=rref([[D[q][i] for q in qs] for i in range(3)]); assert len(qs)-len(p)==n,(name,len(qs)-len(p)); ok+=1
h=F(1,2)
solve('振り子','T',['L','M','g'],[h,0,-h]); solve('深い海の波','v',['L','g','rho'],[h,h,0]); solve('爆発','L',['E','T','rho'],[F(1,5),F(2,5),-F(1,5)]); solve('原子','L',['hbar','M','ke2'],[2,-1,-1])
solve('プランク長','L',['hbar','G','c'],[h,h,-F(3,2)]); solve('弦','T',['L','F','mu'],[1,-h,h]); solve('水玉','T',['rho','L','gamma'],[h,F(3,2),-h]); solve('肉','T',['L','kappa'],[2,-1]); solve('血管','Q',['L','dp','eta'],[4,1,-1]); solve('Gρ','T',['G','rho'],[-h,-h]); solve('抵抗','F',['rho','v','L'],[1,2,2]); solve('粘り気','eta',['rho','v','L'],[1,1,1])
count('爆発',['L','E','T','rho'],1); count('振り子',['T','L','g','M','ang'],2); count('抵抗',['F','L','v','rho','eta'],2); count('船',['L','v','g'],1); count('弦',['T','L','F','mu'],1); count('プランク',['hbar','G','c'],0); count('原子：電気と質量だけでは長さが作れない',['M','ke2'],0)
A,p=rref([[D[q][i] for q in ['M','ke2']]+[D['L'][i]] for i in range(3)]); assert 2 in p; ok+=1        # 解なし
assert tuple(a+b-2*c for a,b,c in zip(D['F'],(2,0,0),(0,1,0)))==D['G']; ok+=1
assert tuple(D['k'][i]+D['L'][i]-D['M'][i] for i in range(3))!=(2,0,-2) and tuple(D['k'][i]+2*D['L'][i]-D['M'][i] for i in range(3))==(2,0,-2); ok+=1
# 単位を変えても、無次元量の値は変わらない
R=random.Random(11)
for _ in range(20):
    q=dict(L=R.uniform(1,9),E=R.uniform(1,9),T=R.uniform(1,9),rho=R.uniform(1,9)); s=[R.uniform(.1,10) for _ in 'LMT']; P=lambda q:q['L']*(q['rho']/(q['E']*q['T']**2))**.2
    z={k:v*math.prod(a**b for a,b in zip(s,D[k])) for k,v in q.items()}; assert abs(P(q)/P(z)-1)<1e-12; ok+=1
print('OK',ok,'組')
