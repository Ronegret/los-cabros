import sys; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
rgb,a,z,n=lee('fiordo.exr'); H,W=z.shape; k=W/2400; cielo=z>50000; yy,xx=np.mgrid[0:H,0:W].astype('f4'); u,v=xx/W,yy/H
c=open('acaba_desierto.py').read(); exec(c[c.index('def grad'):c.index('S=grad')])
S=grad([(0,(.010,.018,.075)),(.25,(.025,.06,.17)),(.45,(.08,.17,.30)),(.6,(.20,.24,.42))],v); R=np.random.default_rng(3); E=np.zeros((H,W,3),'f4')
for _ in range(520): X,Y,r,b=R.random()*W,R.random()**1.3*H*.5,R.choice([.8,1.1,1.7],p=[.6,.3,.1])*2*k,R.uniform(.3,1); cv2.circle(E,(int(X*8),int(Y*8)),int(max(4,r*8)),(b*.9,b*.95,b),-1,cv2.LINE_AA,3)
def aurora(eje,alto,f0,s,am):  # cortina: borde de abajo marcado, rayos hacia arriba
    f=fbm(5,1,s)[0]; f=np.interp(np.arange(W),np.arange(W),f); ray=fbm(110,1,s+1,5)[0]; ray2=fbm(30,1,s+2,4)[0]; e=eje(xx[0]/W)+(f-.5)*.16; d=(e[None]-v)/alto; I=np.where(d>0,np.exp(-d*1.6)*np.clip(d*14,0,1),np.exp(d*60)*0)*np.clip((ray-.36)*3.4,0.12,1)[None]*np.clip((ray2-.33)*4,0,1)[None]; I=cv2.GaussianBlur(I.astype('f4'),(0,0),2.2*k); t=np.clip(d/1.6,0,1)[...,None]; return I[...,None]*(np.array([.10,1.,.52])*(1-t)+np.array([.55,.16,.85])*t)*am
S=S+aurora(lambda q:.40-.22*np.sin(q*3.4+.3),.24,0,41,1.0)+aurora(lambda q:.20+.13*np.sin(q*4.2+2.2),.17,0,77,.75)
rgb=np.where(cielo[...,None],0,rgb); br=(1-np.exp(-np.clip(z-500,0,None)/2600))*.8; hz=grad([(0,(.05,.14,.26)),(.5,(.16,.28,.42)),(1,(.08,.16,.28))],v); x=rgb*(1-br[...,None])+hz*br[...,None]
# reflejo de la aurora en el agua
hor=int(H*.60); mar=(~cielo)&(n[...,2]>.6)&(rgb.max(-1)<.30)&(v>.60); ref=cv2.GaussianBlur(np.where(cielo[...,None],S,x*.6)[::-1].astype('f4'),(0,0),9*k); sh=cv2.warpAffine(ref,np.float32([[1,0,0],[0,1,2*hor-H]]),(W,H),borderMode=cv2.BORDER_REFLECT); f=fbm(12,80,5); x=np.where(mar[...,None],x*.6+sh*(.55+1.0*np.clip((f-.42)*4,0,1))[...,None],x)
x=np.where(cielo[...,None],S,x); g=cv2.GaussianBlur(np.clip(x-.7,0,2).astype('f4'),(0,0),14*k); x=x+g*.6; x=tono(x,1.1,1.10); x=pincel(x.astype('f4'),max(2,round(4*k))); x=x+E*(cielo*np.clip(1-S.max(-1)*1.4,0,1))[...,None]; e=linea(np.where(cielo,3e4,z),n,kz=.035,kn=.62)*np.clip(1.1-np.log10(np.clip(z,100,1e5)/100)*.62,.12,1)*np.where(mar,.2,.7); x=x*(1-e[...,None])+np.array([.03,.04,.12])*e[...,None]
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save('fiordo.png')
