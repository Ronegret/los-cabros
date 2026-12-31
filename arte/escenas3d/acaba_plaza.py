import sys; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
rgb,a,z,n=lee('plaza.exr'); H,W=z.shape; k=W/2400; cielo=z>50000; yy,xx=np.mgrid[0:H,0:W].astype('f4'); u,v=xx/W,yy/H
c=open('acaba_desierto.py').read(); exec(c[c.index('def grad'):c.index('S=grad')])
S=grad([(0,(.012,.018,.09)),(.22,(.035,.05,.21)),(.45,(.13,.10,.36)),(.6,(.30,.17,.42))],v); R=np.random.default_rng(3)
mx,my,mr=.155,.135,.047; d=np.hypot((u-mx)*W/H,v-my)/(mr); f=fbm(26,15,8); lu=np.clip((1-d)*40,0,1)*(cielo); S+=(np.exp(-np.clip(d-1,0,None)/2.6)*.42+np.exp(-np.clip(d-1,0,None)/.5)*.25)[...,None]*np.array([.55,.65,1.]); S=S*(1-lu[...,None])+(np.array([1.05,1.0,.86])*(.80+.28*np.clip((f-.42)*9,0,1))[...,None])*lu[...,None]
c=fbm(3,13,17); den=np.clip((c-.55)*7,0,1)*np.clip((.42-v)*6,0,1)*.7*np.clip(d-1.1,0,1); S=S*(1-den[...,None])+np.array([.20,.19,.46])*den[...,None]
rgb=np.where(cielo[...,None],0,rgb); br=1-np.exp(-np.clip(z-90,0,None)/900); br=np.where(z>3000,.50,br*.62); hz=grad([(0,(.12,.13,.40)),(.45,(.24,.18,.50)),(.6,(.34,.18,.42)),(1,(.10,.08,.22))],v)
x=rgb*np.where(z>3000,2.6,1.25)[...,None]*(1-br[...,None])+hz*.62*br[...,None]; x=np.where(cielo[...,None],S,x)
g=cv2.GaussianBlur(np.clip(x-.75,0,2).astype('f4'),(0,0),16*k); x=x+g*.8
x=tono(x,1.0,1.12); x=pincel(x.astype('f4'),max(2,round(4*k))); e=linea(np.where(cielo,3e4,z),n,kz=.035,kn=.62)*np.clip(1.05-np.log10(np.clip(z,60,1e5)/60)*.62,.10,1)*np.where(z>3000,.5,.75); x=x*(1-e[...,None])+np.array([.05,.03,.10])*e[...,None]
E=np.zeros((H,W,3),'f4'); S=E
X0=x
for _ in range(420): x,y,r,b=R.random()*W,R.random()**1.4*H*.45,R.choice([.8,1.1,1.7],p=[.6,.3,.1])*2*k,R.uniform(.3,1); cv2.circle(S,(int(x*8),int(y*8)),int(max(4,r*8)),(b*.9,b*.93,b),-1,cv2.LINE_AA,3)
x=X0+E*(cielo*(1-lu)*(1-den))[...,None]
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save('plaza.png')
