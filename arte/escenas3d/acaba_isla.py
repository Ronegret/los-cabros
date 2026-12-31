import sys; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
rgb,a,z,n=lee('isla.exr'); H,W=z.shape; k=W/2400; cielo=z>50000; yy,xx=np.mgrid[0:H,0:W].astype('f4'); u,v=xx/W,yy/H
def grad(P,t): p=[q for q,_ in P]; return np.dstack([np.interp(t,p,[c[i] for _,c in P]) for i in range(3)]).astype('f4')
def fbm(ex,ey,s,o=7,p=.55):
    R=np.random.default_rng(s); m=np.zeros((H,W),'f4'); t=0
    for q in range(o): m+=cv2.resize(R.random((int(ey*2**q)+3,int(ex*2**q)+3)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC)*p**q; t+=p**q
    return m/t
baja=lambda c,d:cv2.warpAffine(c,np.float32([[1,0,d*.6*k],[0,1,d*k]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
S=grad([(0,(.03,.16,.50)),(.3,(.10,.38,.78)),(.52,(.42,.72,.88)),(.62,(.85,.88,.80))],v)
c=fbm(4,6,21); den=np.clip((c-.50+.16*np.clip(v-.25,0,.3))*8,0,1); so=np.clip((baja(c,16)-c)*8+.55,0,1); S=S*(1-den[...,None]*.95)+grad([(0,(.33,.42,.62)),(.55,(.78,.80,.88)),(1,(1.1,1.03,.92))],so)*den[...,None]*.95
# penacho del volcán: sube desde el cráter y se tumba con el viento
cy,cx=[float(q) for q in __import__('os').environ.get('CRATER','.26,.60').split(',')]; t=np.clip((cy-v)/cy,0,1.2); eje=cx+.02*t+.24*t**2.2; an=.022+.13*t**.9; f=fbm(7,7,33); g=1-np.abs(u-eje)/an+(f-.5)*3.2; pl=np.clip(g*2.6,0,1)*(v<cy+.012)*np.clip((cy+.012-v)*60,0,1); sp=np.clip((baja(f,18)-f)*9+.5-(u-eje)/an*.35,0,1); col=grad([(0,(.13,.09,.14)),(.5,(.38,.30,.34)),(1,(.86,.70,.62))],sp)+np.exp(-t*9)[...,None]*np.array([1.,.25,.03])*.8
S=S*(1-pl[...,None])+col*pl[...,None]; rgb=np.where(cielo[...,None],0,rgb); br=1-np.exp(-np.clip(z-250,0,None)/3300); br=np.where(z>2600,np.clip((z-2600)/9000,0,1)*.7+.45,br); x=rgb*(1-br[...,None])+np.array([.50,.70,.86])*br[...,None]
x=np.where(cielo[...,None],S,x); x=tono(x,.80,1.14); x=pincel(x.astype('f4'),max(2,round(4*k))); e=linea(np.where(cielo,3e4,z),n,kz=.05,kn=.72)*np.clip(1-np.log10(np.clip(z,200,1e5)/200)*.72,.12,1)*.7; x=x*(1-e[...,None])+np.array([.07,.05,.11])*e[...,None]
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save('isla.png')
