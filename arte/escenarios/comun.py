# Piezas compartidas por los escenarios de viajes (playanoche, terraza, neones, rio). El azar sale siempre de K.R: hornea.py lo cambia por capa
import kit as K,numpy as np,math
from kit import *
HO=1098;FILAS=[1500]+[round(HO+402*1.131**k) for k in range(1,7)] # punto de fuga y filas del suelo: scripts/suelo-alto.py las repite hacia abajo
def cielo(F):return ''.join(pol(rec(0,a,W,b-a+2),c) for a,b,c in F)
def halo(x,y,r,c,op=.16):return ''.join(pol(elipse(x,y,r*q,r*q,26),c,op) for q in(1,.72,.46))
def bomb(x,y,r,c):return pol(elipse(x,y,r*3.2,r*3.2,14),c,.14)+pol(elipse(x,y,r*1.9,r*1.9,12),c,.24)+forma(elipse(x,y,r,r,10),c,1.8)
def cuelga(x0,y0,x1,y1,cae,n,C,r=8):
    t=np.linspace(0,1,n);X=x0+(x1-x0)*t;Y=y0+(y1-y0)*t+cae*4*t*(1-t);return tinta(np.c_[X,Y],3.6,pu=.01)+''.join(bomb(X[i],Y[i]+r,r,C[i%len(C)]) for i in range(1,n-1))
def torre(x,y,w,c,c2,luz,base=1420,pr=.5,vw=15,vh=20,g=3):
    o=caja(x,y,w,base-y,c,g,pol(rec(x+w*.66,y,w*.34,base-y),c2));n=max(1,int((w-14)/(vw+13)));m=(w-n*vw)/(n+1)
    for j in range(int((base-y-26)/(vh+16))):
        for i in range(n):
            if K.R.random()<pr:o+=pol(rec(x+m+i*(vw+m),y+18+j*(vh+16),vw,vh),luz if K.R.random()<.8 else '#fff6d8',.95 if i<n*.66 else .6)
    return o
def ciudad(y0,y1,paleta,luz,x0=-20,x1=W,pr=.45,ancho=(80,170)):
    q=x0;o=''
    while q<x1:
        w=K.R.uniform(*ancho);y=K.R.uniform(y0,y1);c,c2=paleta[K.R.integers(len(paleta))];o+=torre(q,y,w,c,c2,luz,pr=pr)
        k=K.R.integers(4)
        if k==0:o+=caja(q+w*.3,y-22,w*.3,22,c2,2.6)
        if k==1:o+=lin(q+w*.5,y,q+w*.5,y-54,3.4)
        q+=w+K.R.uniform(-4,10)
    return o
def monte(P,c,c2,nieve=None,g=4,base=1300,nk=.52):
    # P: cumbres y valles de izquierda a derecha. Cada cumbre lleva su cara en sombra a la derecha y su nieve
    Q=[(P[0][0],base)]+P+[(P[-1][0],base)];s=''
    for a,b,d in zip(P,P[1:],P[2:]):
        if b[1]<a[1] and b[1]<d[1]:
            h=min(a[1],d[1])-b[1];t=base-b[1];s+=pol([b,(b[0]+h*.12,b[1]+h*.3),(b[0]-h*.05,b[1]+h*.5),(b[0]+h*.24,b[1]+h*.85),(b[0]+h*.1,b[1]+h*1.15),(d[0]-(d[0]-b[0])*.35,b[1]+h*1.5),(d[0]+10,b[1]+h*1.25),d],c2)+''.join(tinta([(b[0]+u*h,b[1]+v*h),(b[0]+(u+du)*h,b[1]+(v+.3)*h),(b[0]+(u+du*.6)*h,b[1]+(v+.55)*h)],3,c2,op=.9) for u,v,du in((-.25,.55,-.16),(-.55,.8,-.2),(-.05,.95,-.1)))
            if nieve:
                k=min(nk,150/h+.16);L=lambda q,t:(b[0]+(q[0]-b[0])*t,b[1]+(q[1]-b[1])*t);N=[b,L(d,k*1.05),L((d[0]*.62+b[0]*.38,d[1]+h*.5),k*.62),L((b[0]*.86+d[0]*.14,d[1]+h*.5),k*.9),L((b[0]*.8+a[0]*.2,d[1]+h*.4),k*.62),L((a[0]*.6+b[0]*.4,a[1]+h*.4),k*.92),L(a,k)]
                s+=forma(N,nieve[0],2.4,s=clip(N,pol([b,(b[0]+h*.10,b[1]+h*.45),(b[0]-h*.06,b[1]+h),(d[0]+30,d[1]+h),d],nieve[1])))
    return forma(Q,c,g,s=clip(Q,s))
def gente(n,s0,e=1.12,y=1322):
    def f(p):
        o=''
        for i in range(n):o+=persona(100+i*(W-200)/(n-1)+((i*53)%47-23),y,e,p,s0+i)
        return '<g filter="url(#gente)">'+o+'</g>'
    return f
def suelo(col,junta,paso=.62,dibuja=None,verticales=True):
    # Losas o tablas en perspectiva hacia (centro, HO)
    cx=W/2;o=pol(rec(0,SUELO,W,H-SUELO),col[0]);u=402*paso*.5
    for j,(a,b) in enumerate(zip(FILAS,FILAS[1:])):
        for i in range(-16,16):
            P=[(cx+i*paso*(a-HO),a),(cx+(i+1)*paso*(a-HO),a),(cx+(i+1)*paso*(b-HO),b),(cx+i*paso*(b-HO),b)]
            if P[2][0]<-20 or P[3][0]>W+20:continue
            o+=pol(P,col[[0,2,1,3,1,0,3,2][i%8]%len(col)])
            if dibuja:o+=dibuja(P,i,j)
            if verticales:o+=lin(*P[0],*P[3],2+j*.35,junta)
        o+=tinta(seg([(0,b),(W,b)],paso=120),3+j*.6,junta,pu=.01)
    return o
def mostrador(col,col2,tapa,tapa2,dib=None,paso=137,zoc=None):
    o=pol(rec(0,SUELO,W,24),INK,.35)+pol(rec(0,TAPA+26,W,SUELO-TAPA-26),col2)
    for i,x in enumerate(range(-30,W,paso)):o+=caja(x,TAPA+28,paso,SUELO-TAPA-44,col[i%len(col)],3,pol(rec(x+paso*.78,TAPA+28,paso*.22,SUELO-TAPA-44),INK,.14))+(dib(x+paso/2,TAPA+88,i) if dib else '')
    return o+pol(rec(0,TAPA+28,W,16),INK,.32)+caja(-10,SUELO-22,W+20,22,zoc or col2,3.4)+caja(-12,TAPA,W+24,28,tapa,3.8,pol(rec(-12,TAPA+17,W+24,12),tapa2)+pol(rec(-12,TAPA,W+24,5),'#ffffff',.45))
def hojas(D,x,l,LL=((-1.35,620),(-.9,640),(-.45,600),(0,520),(-1.75,420))):
    o=''
    for a,L in LL:
        E=cr([(x,1700),(x+l*math.cos(a)*L*.5,1700+math.sin(a)*L*.6-60),(x+l*math.cos(a)*L,1700+math.sin(a)*L*.7+90)],12);n=len(E);d=np.gradient(E,axis=0);d/=np.hypot(d[:,0],d[:,1])[:,None];N=np.c_[-d[:,1],d[:,0]];w=(np.where(np.arange(n)%2,1,.35)*78*np.sin(np.pi*np.linspace(.08,1,n))**.7)[:,None];o+=pol(np.r_[E+N*w,(E-N*w)[::-1]],D)
    return o
def farol(k,C,y0=70,w=104,h=120,nerv=True):
    # Farolillo de papel que cuelga del centro (150,0)
    c,c2=C[k];cx=150;E=elipse(cx,y0+h/2,w/2,h/2,40);s=pol([(cx+w*.2,y0),(cx+w*.36,y0+h/2),(cx+w*.16,y0+h),(cx+w,y0+h),(cx+w,y0)],c2,.6)
    if nerv:s+=''.join(tinta(cr([(cx-w/2,y0+h*q),(cx,y0+h*q+9),(cx+w/2,y0+h*q)]),2.2,c2) for q in(.2,.36,.52,.68,.84))
    return tinta([(cx,0),(cx+1,y0*.5),(cx,y0)],4.6)+pol(elipse(cx,y0+h/2,w*.95,h*.85,26),c,.15)+forma(E,c,3.8,s=clip(E,s))+caja(cx-20,y0-7,40,13,'#33202c',3)+caja(cx-17,y0+h-6,34,12,'#33202c',3)
def fil(a,b,c,x,y,z,g=0):return f'<filter id="gente" color-interpolation-filters="sRGB"><feColorMatrix values="{a} 0 0 0 {x}  0 {b} 0 0 {y}  0 0 {c} 0 {z}  0 0 0 1 0"/></filter>'
