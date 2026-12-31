import sys; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
rgb,a,z,n=lee('calle_neon.exr'); H,W=z.shape; k=W/2400; cielo=z>50000; yy,xx=np.mgrid[0:H,0:W].astype('f4'); u,v=xx/W,yy/H
c=open('acaba_desierto.py').read(); exec(c[c.index('def grad'):c.index('S=grad')])
S=grad([(0,(.008,.03,.075)),(.3,(.02,.10,.17)),(.5,(.10,.22,.30)),(.62,(.42,.18,.40))],v); c=fbm(4,6,9); S=S*(1+(c-.5)[...,None]*2.2)
rgb=np.where(cielo[...,None],0,rgb); br=(1-np.exp(-np.clip(z-60,0,None)/330))*.86; hz=grad([(0,(.03,.14,.22)),(.35,(.07,.26,.34)),(.55,(.42,.20,.42)),(.7,(.30,.12,.34)),(1,(.06,.06,.16))],v)*(1+.5*np.exp(-((u-.5)/.12)**2))[...,None]
x=np.minimum(rgb,1.6)*(1-br[...,None])+hz*.75*br[...,None]; x=np.where(cielo[...,None],S*.3+hz*.6*np.clip((v-.1)*2,0,1)[...,None],x); g=cv2.GaussianBlur(np.clip(x-.45,0,2).astype('f4'),(0,0),18*k); x=x+g*.8
x=tono(x,1.25,1.12); x=pincel(x.astype('f4'),max(2,round(4*k))); e=linea(np.where(cielo,3e4,z),n,kz=.035,kn=.62)*np.clip(1.1-np.log10(np.clip(z,40,1e5)/40)*.62,.10,1)*.75; x=x*(1-e[...,None])+np.array([.03,.03,.08])*e[...,None]
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save('calle_neon.png')
