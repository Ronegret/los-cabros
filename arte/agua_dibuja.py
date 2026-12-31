# Agua de los balcones, por código: chorro que cae (3), salpicón (7) y charco. python3 agua.py <salida>
import numpy as np,cv2,sys,os
from PIL import Image
S=sys.argv[1];os.makedirs(S,exist_ok=True);K=3
COL={'agua':((0x2f,0x86,0xc8),(0x6f,0xc4,0xf0),(0xd9,0xf5,0xff)),'lejia':((0xa9,0xc4,0x6a),(0xd8,0xec,0x9e),(0xfb,0xff,0xe6))};TINTA=(28,13,16)
def campo(w,h,B):
    Y,X=np.mgrid[:h,:w].astype(np.float32);F=np.zeros((h,w),np.float32)
    for x,y,rx,ry in B:
        d=((X-x)/rx)**2+((Y-y)/ry)**2;F+=np.where(d<4,(1-d/4)**2,0)*1.78
    return F>=1
def pinta(w,h,B,col,alfa=.93,extra=None):
    B=[(x*K,y*K,max(a,1)*K,max(b,1)*K) for x,y,a,b in B if a>1.2];M=campo(w*K,h*K,B);m=M.astype('uint8')
    osc,med,luz=COL[col];d=cv2.distanceTransform(m,cv2.DIST_L2,5)
    I=np.zeros((h*K,w*K,4),np.float32);T=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4*K+1,)*2))>0
    I[T]=(*TINTA,255);I[M]=(*osc,255*alfa)
    s=6*K;c=np.zeros_like(m);c[:-s,:-s]=m[s:,s:];c=(c>0)&M&(d>1.2*K);I[c]=(*med,255*alfa)   # luz de arriba a la izquierda, sombra dura
    g=np.zeros_like(m);q=5*K;g[q:,q:]=m[:-q,:-q];b=M&~(g>0)&(d>1.6*K)&(d<4.6*K);I[b]=(*luz,255)
    if extra:  # vetas y hueco, siempre dentro del agua
        for cual,P,g in extra:
            q=np.zeros_like(m);P=(np.array(P)*K).astype(np.int32)
            if g: cv2.polylines(q,[P],False,1,int(g*K),cv2.LINE_AA)
            else: cv2.fillPoly(q,[P],1)
            e=(q>0)&(d>5*K);I[e,:3]=COL[col][cual]
    a=I[...,3:]/255;I[...,:3]*=a;I=cv2.resize(I,(w,h),interpolation=cv2.INTER_AREA);A=I[...,3:]/255;I[...,:3]=np.where(A>0,I[...,:3]/np.maximum(A,1e-4),0)
    return Image.fromarray(I.clip(0,255).astype('uint8'))
def chorro(n):
    B=[(110,300,40,34),(86,276,26,30),(136,272,28,34)];r=np.random.default_rng(5)
    for j,(x0,am,ph,lar,g) in enumerate([(78,9,0,170,15),(110,12,2,235,20),(142,9,4,185,15)]):
        for i in range(26):
            u=i/25;y=290-lar*u;B.append((x0+(110-x0)*.35*u+am*np.sin(u*6+ph+n*2.1)*u,y,g*(1-u*.72)+3,14))
    for i in range(7): x=110+r.uniform(-75,75);y=16+(24+i*38+n*27)%274;s=r.uniform(4,9);B.append((x,y,s,s*1.6))
    return B
def salpicon(n,W=520,H=300,cx=260,cy=232):
    t=[.05,.16,.3,.46,.64,.82,1][n];B=[];r=np.random.default_rng(11);R=70+120*min(1,t*1.7);z=1 if t<.5 else 1-(t-.5)*1.5
    for i in range(44):
        a=i/44*2*np.pi;B.append((cx+R*np.cos(a),cy+R*.33*np.sin(a),19*z+4*np.sin(i*2.3),11*z+2*np.sin(i*1.7)))
    if t<.6:
        for i in range(24): a=i/24*6.283;f=.55;B.append((cx+R*f*np.cos(a),cy+R*.33*f*np.sin(a),32*(1-t),13*(1-t)))
    for i in range(17):
        a=(i+.5*r.random())/17*2*np.pi;vx=np.cos(a)*r.uniform(95,150);v=r.uniform(300,470)*(1.05 if abs(np.cos(a))<.6 else .8);g=620;q=.95
        bx,by=cx+R*np.cos(a),cy+R*.33*np.sin(a);k=t*q
        px,py=bx+vx*k*.55,by-(v*k-g*k*k/1.25);gr=r.uniform(9,15)
        if py<by+3: B.append((px,py,gr*(1-t*.45),gr*(1.25-t*.5)))
        if t<.62 and py<by:
            for j in range(12): u=j/11;B.append((bx+(px-bx)*u**1.3,by+(py-by)*u,(15*(1-u)**1.2+4.5)*(1-t*.9),12))
        if .25<t and py<by:
            for u in (.72,.5): B.append((bx+(px-bx)*u,by+(py-by)*u*1.02+6,5.5*(1.2-t),7*(1.2-t)))
    return B
def charco():
    r=np.random.default_rng(3);B=[]
    for i in range(30): a=i/30*6.283;B.append((180+118*np.cos(a)+r.uniform(-8,8),60+28*np.sin(a)+r.uniform(-3,3),38,14))
    for i in range(18): a=i/18*6.283;B.append((180+55*np.cos(a),60+13*np.sin(a),44,16))
    return B+[(24,72,11,5),(340,48,12,5),(318,92,8,4)]
def vetas(n):
    L=[]
    for j,(x,y0,y1,c,g) in enumerate([(92,120,262,2,4),(108,70,190,0,5),(126,150,290,0,6),(118,215,280,2,3.5),(100,285,312,2,5)]):
        y0+=(n*17+j*9)%30;L.append((c,[(x+5*np.sin(y/28+n*2.1+j),y) for y in range(y0,y1,4)],g))
    return L
def hueco(n):
    if n>3: return None
    r=[34,58,92,124][n];o=[(260+r*np.cos(a),226+r*.27*np.sin(a)) for a in np.linspace(0,6.283,40)]
    L=[(0,o,0),(2,[(260+r*np.cos(a),229+r*.27*np.sin(a)) for a in np.linspace(.35,2.6,24)],3.5)]
    R=(70+120*min(1,[.05,.16,.3,.46][n]*1.7))
    for i in range(7): a=np.pi*(1.12+.76*i/6);x,y=260+R*.93*np.cos(a),232+R*.30*np.sin(a);L.append((2 if i%2 else 0,[(x,y-22),(x+(260-x)*.04,y+4)],3.5))
    return L
for c in COL:
    for n in range(3): pinta(220,350,chorro(n),c,.93,vetas(n)).save(f'{S}/{c}-chorro-{n}.webp',quality=90,method=6)
    for n in range(7): pinta(520,330,salpicon(n),c,.93,hueco(n)).save(f'{S}/{c}-salpicon-{n}.webp',quality=90,method=6)
    pinta(360,120,charco(),c,.8).save(f'{S}/{c}-charco.webp',quality=90,method=6)
