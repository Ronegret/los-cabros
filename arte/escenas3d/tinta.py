# Acabado de cómic: bruma por distancia, tono, pincel (Kuwahara) y línea de tinta sacada de la profundidad y las normales
import numpy as np, OpenEXR, cv2
def lee(f):
    with OpenEXR.File(f,separate_channels=True) as x:
        C={k:v for p in x.parts for k,v in p.channels.items()}; g=lambda k:C[k].pixels.astype('f4'); K=list(C); q=lambda s:next(k for k in K if k.endswith(s))
        rgb=np.dstack([g(q('Combined.'+c)) for c in 'RGB']); a=g(q('Combined.A')); z=g(next(k for k in K if 'Depth' in k)); n=np.dstack([g(q('Normal.'+c)) for c in 'XYZ'])
    return rgb,a,z,n
def tono(x,exp=1.,sat=1.):
    x=np.maximum(x*exp,0); x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); x=np.clip(x,0,1); l=x.mean(2,keepdims=True); x=np.clip(l+(x-l)*sat,0,1); return np.where(x<.0031308,12.92*x,1.055*x**(1/2.4)-.055)
def pincel(x,r=3):
    x=x.astype('f4'); b=lambda i,ax,ay:cv2.boxFilter(i,-1,(r+1,r+1),anchor=(ax,ay),borderType=cv2.BORDER_REFLECT); L=[];l=x.mean(2)
    for ax in(0,r):
        for ay in(0,r): m=b(x,ax,ay); v=b(l*l,ax,ay)-b(l,ax,ay)**2; L.append((m,v))
    V=np.stack([v for _,v in L]); W=1/(1e-5+np.maximum(V,0))**2; W/=W.sum(0); return sum(m*w[...,None] for (m,_),w in zip(L,W))
def linea(z,n,a=None,kz=.012,kn=.5,g=1):
    lz=np.log(np.clip(z,1e-3,1e6)).astype('f4'); lap=np.abs(cv2.Laplacian(lz,cv2.CV_32F,ksize=1)); e=np.clip(lap/kz-1,0,1)
    dn=sum(np.abs(cv2.Sobel(n[...,i].astype('f4'),cv2.CV_32F,*d,ksize=3)) for i in range(3) for d in((1,0),(0,1)))/8; e=np.maximum(e,np.clip((dn-kn)/kn,0,1)*.8)
    if a is not None: e=np.maximum(e,np.clip(np.hypot(cv2.Sobel(a,cv2.CV_32F,1,0),cv2.Sobel(a,cv2.CV_32F,0,1))/2,0,1))
    if g>1: e=cv2.dilate(e,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(g,g)))
    return cv2.GaussianBlur(e,(3,3),0)
