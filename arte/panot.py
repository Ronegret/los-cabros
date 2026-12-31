# Baldosa de flor (dibujo propio) en la acera de las tres calles del barrio. Casa entre calles: 2400/50 = 48
import numpy as np,cv2,sys
from PIL import Image
E,S=sys.argv[1:3];K=4;Y0,Y1,DX=835,908,19;A=50;X0=74-50;F=(Y1-Y0)/2
L=np.zeros(((Y1-Y0)*K,2400*K),np.uint8)
def t(u,v):return (u+X0+DX*(1-v/2.),v*F)
def pl(p,g=1.3):
    q=(np.array([t(*z) for z in p])*K*16).astype(np.int32)
    for d in(-2400,0,2400):cv2.polylines(L,[q+[d*K*16,0]],False,255,max(1,int(g*K)),cv2.LINE_AA,4)
for i in range(48):
    for f in(0,1):
        cx,cy=(i+.5)*A,f+.5
        for a,b in((-1,0),(1,0),(0,-1),(0,1)):pl([(cx+A*(.165*a+.135*np.cos(q)),cy+.165*b+.135*np.sin(q)) for q in np.linspace(0,6.284,22)])
        pl([(cx+A*.05*np.cos(q),cy+.05*np.sin(q)) for q in np.linspace(0,6.284,12)])
        pl([(i*A,f),(i*A,f+1)],1.5)
pl([(-30,1),(2430,1)],1.5)
L=cv2.resize(L,(2400,Y1-Y0),interpolation=cv2.INTER_AREA)/255.
for n in 'abc':
    m=np.array(Image.open(f'{E}/barrio-{n}.webp').convert('RGBA'));z=m[Y0:Y1].astype(float)
    base=np.median(z[8:-8,:,:3].reshape(-1,3),0);print(n,base)
    osc=(np.abs(z[...,:3]-base).sum(2)<90)      # solo sobre el gris liso: no pisa lo que haya encima
    limpia=osc|((z[...,:3].max(2)<70));u=(z[...,:3].max(2)<100)
    k=(L*.42*osc)[...,None];z[...,:3]=z[...,:3]*(1-k)+np.array([38,26,44])*k
    m[Y0:Y1]=z.clip(0,255).astype('uint8');Image.fromarray(m).save(f'{S}/barrio-{n}.webp',quality=88,method=6)
