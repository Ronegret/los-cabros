import sys; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
rgb,a,z,n=lee('desierto.exr'); H,W=z.shape; k=W/2400; cielo=z>50000; yy,xx=np.mgrid[0:H,0:W].astype('f4'); u,v=xx/W,yy/H
def grad(P,t): p=[q for q,_ in P]; return np.dstack([np.interp(t,p,[c[i] for _,c in P]) for i in range(3)]).astype('f4')
def fbm(ex,ey,s,o=7,p=.55):
    R=np.random.default_rng(s); m=np.zeros((H,W),'f4'); t=0
    for q in range(o): m+=cv2.resize(R.random((int(ey*2**q)+3,int(ex*2**q)+3)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC)*p**q; t+=p**q
    return m/t
S=grad([(0,(.02,.17,.34)),(.18,(.06,.37,.50)),(.34,(.36,.60,.55)),(.46,(.92,.66,.36)),(.56,(1.,.60,.26))],v); d=np.hypot((u-.17)*W/H,v-.36); S+=np.exp(-(d/.26)**1.2)[...,None]*np.array([1.,.55,.18])*.7
c=fbm(3,12,14); den=np.clip((c-.53)*8,0,1)*np.clip((.46-v)*6,0,1)*.85; so=np.clip((cv2.warpAffine(c,np.float32([[1,0,6*k],[0,1,12*k]]),(W,H),borderMode=cv2.BORDER_REPLICATE)-c)*9+.5,0,1); S=S*(1-den[...,None])+grad([(0,(.42,.30,.34)),(.5,(.92,.58,.40)),(1,(1.2,.92,.62))],so)*den[...,None]
rgb=np.where(cielo[...,None],0,rgb); br=1-np.exp(-np.clip(z-150,0,None)/1900); br=br*np.clip(1.1-.2*(z>1e4),0,1); hz=np.array([.86,.56,.34])*(1+.35*np.exp(-(np.abs(u-.17)/.3)**2))[...,None]
x=rgb*(1-br[...,None])+hz*.72*br[...,None]; x=np.where(cielo[...,None],S*.85,x); x=tono(x,.66,1.12); x=pincel(x.astype('f4'),max(2,round(4*k))); e=linea(np.where(cielo,3e4,z),n,kz=.035,kn=.6)*np.clip(1-np.log10(np.clip(z,100,1e5)/100)*.62,.12,1)*.75; x=x*(1-e[...,None])+np.array([.11,.05,.08])*e[...,None]
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save('desierto.png')
