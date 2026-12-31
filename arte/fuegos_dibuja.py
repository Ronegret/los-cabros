# Fuegos artificiales por código: 4 colores x 9 dibujos. python3 fuegos.py <salida>
import numpy as np,cv2,sys,os
from PIL import Image
S=sys.argv[1];os.makedirs(S,exist_ok=True);N=460;K=2;C=N*K/2
COL={'oro':((255,205,70),(255,140,30)),'rojo':((255,90,80),(200,30,70)),'verde':((130,245,130),(30,165,110)),'azul':((120,215,255),(60,110,235))}
r=np.random.default_rng(8)
R=[(i/30*6.283+r.uniform(-.05,.05),r.uniform(.86,1.05),0) for i in range(30)]+[(i/16*6.283+.2,r.uniform(.5,.62),1) for i in range(16)]
for c,(a,b) in COL.items():
    tira=Image.new('RGBA',(N*9,N))
    for n in range(9):
        t=(n+.6)/9;I=np.zeros((N*K,N*K,4),np.uint8);e=1-(1-t)**2.6
        def linea(p,q,g,col):cv2.line(I,tuple(int(v*4) for v in p),tuple(int(v*4) for v in q),col,max(1,int(g*K)),cv2.LINE_AA,2)
        def pt(p,g,col):cv2.circle(I,tuple(int(v*4) for v in p),int(g*K*4),col,-1,cv2.LINE_AA,2)
        for paso in (0,1,2):     # tinta, color, luz
            for ang,l,q in R:
                L=C*.88*l;d1=L*e;d0=L*(0 if t<.12 else 1-(1-(t-.12)/.88)**1.9);cae=46*K*t*t
                f=lambda d:(C+np.cos(ang)*d,C+np.sin(ang)*d+cae*(d/C)**1.5)
                col=(b if q else a);g=(7.5 if not q else 6)*(1.05-t*.62)
                if paso==0:
                    if t<.8: linea(f(d0),f(d1),g+4,(28,13,40,255))
                    pt(f(d1),g*.75+2.4,(28,13,40,255))
                elif paso==1:
                    if t<.8: linea(f(d0+(d1-d0)*.05),f(d1),g,(*col,255))
                    pt(f(d1),g*.75,(*col,255))
                else:
                    if t<.62: linea(f(d0+(d1-d0)*.55),f(d1),g*.38,(255,250,230,255))
                    pt(f(d1),g*.36,(255,250,230,255))
        if n<3: z=[52,40,20][n]; 
        if n<3:
            P=np.array([[C+np.cos(i*np.pi/12)*z*K*(1.5 if i%2 else .8),C+np.sin(i*np.pi/12)*z*K*(1.5 if i%2 else .8)] for i in range(24)]);cv2.fillPoly(I,[(P*4).astype(int)],(255,252,232,255),cv2.LINE_AA,2)
        if n>5:  # chispas que quedan
            q=np.random.default_rng(n)
            for i in range(26): x,y=q.normal(0,.42,2);pt((C+x*C,C+y*C+30),q.uniform(1.6,3.4),(*a,255))
        F=I.astype(np.float32);al=F[...,3:]/255;F[...,:3]*=1;F=cv2.resize(F,(N,N),interpolation=cv2.INTER_AREA);F2=F.copy();A=F[...,3:]/255;F2[...,:3]=np.where(A>0,F[...,:3]/np.maximum(A,1e-3),0)
        if n==8: F2[...,3]*=.6
        tira.paste(Image.fromarray(F2.clip(0,255).astype('uint8')),(n*N,0))
    tira.save(f'{S}/fuego-{c}.webp',quality=88,method=6)
