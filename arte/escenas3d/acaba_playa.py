import sys; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
rgb,a,z,n=lee('playa.exr'); H,W=z.shape; k=W/2400; cielo=z>50000; yy,xx=np.mgrid[0:H,0:W].astype('f4'); u,v=xx/W,yy/H
c=open('acaba_desierto.py').read(); exec(c[c.index('def grad'):c.index('S=grad')])
hor=.5+(6.5/100)/(36/26*1350/2400); sx,sy,sr=.66,hor-.125,.085
S=grad([(0,(.05,.07,.27)),(.18,(.25,.13,.42)),(.36,(.78,.24,.40)),(.5,(1.,.40,.20)),(hor,(1.,.52,.20))],v); d=np.hypot((u-sx)*W/H,v-sy)/sr; S+=np.exp(-np.clip(d-1,0,None)/1.6)[...,None]*np.array([.42,.20,.05])
c=fbm(3,16,29); den=np.clip((c-.53)*8,0,1)*np.clip((hor-.06-v)*8,0,1)*.85; so=np.clip((cv2.warpAffine(c,np.float32([[1,0,0],[0,1,-10*k]]),(W,H),borderMode=cv2.BORDER_REPLICATE)-c)*9+.5,0,1)
disco=np.clip((1-d)*30,0,1); S=S*(1-disco[...,None])+grad([(sy-sr,(1.6,1.45,.95)),(sy+sr,(1.5,1.0,.42))],v)*disco[...,None]; S=S*(1-den[...,None])+grad([(0,(.34,.15,.42)),(.5,(.86,.34,.42)),(1,(1.15,.72,.45))],so)*den[...,None]
rgb=np.where(cielo[...,None],0,rgb); mar=(~cielo)&(n[...,2]>.55)&(z>118)&(v>hor-.002); f=fbm(9,90,12); col=np.exp(-((u-sx)/(.035+.16*np.clip((v-hor)/.3,0,1)))**2); br2=np.clip((f-.50)*16,0,1)*col*mar
br=1-np.exp(-np.clip(z-250,0,None)/2300); br=np.where(mar,np.clip((z-300)/9000,0,.7),br*.8); hz=grad([(0,(.6,.25,.4)),(hor,(1.,.60,.40)),(1,(.6,.3,.4))],v)
x=rgb*(1-br[...,None])+hz*.72*br[...,None]; x=x+br2[...,None]*np.array([1.1,.72,.34]); x=np.where(cielo[...,None],S*.92,x); g=cv2.GaussianBlur(np.clip(x-.95,0,2).astype('f4'),(0,0),14*k); x=x+g*.7
x=tono(x,.82,1.13); x=pincel(x.astype('f4'),max(2,round(4*k))); e=linea(np.where(cielo,3e4,z),n,kz=.035,kn=.62)*np.clip(1.05-np.log10(np.clip(z,60,1e5)/60)*.6,.10,1)*np.where(mar,.25,.75); x=x*(1-e[...,None])+np.array([.10,.04,.12])*e[...,None]
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save('playa.png')
