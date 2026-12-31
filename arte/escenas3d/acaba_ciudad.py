import sys; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
rgb,a,z,n=lee('ciudad.exr'); H,W=z.shape; k=W/2400; cielo=z>50000
yy,xx=np.mgrid[0:H,0:W].astype('f4'); u,v=xx/W,yy/H
def grad(P,t): p=[q for q,_ in P]; return np.dstack([np.interp(t,p,[c[i] for _,c in P]) for i in range(3)]).astype('f4')
S=grad([(0,(.035,.045,.17)),(.13,(.13,.075,.25)),(.24,(.42,.13,.24)),(.34,(.85,.27,.17)),(.46,(1.,.5,.2))],v)
r=np.random.default_rng(5)
def fbm(ex,ey,s):
    R=np.random.default_rng(s); m=np.zeros((H,W),'f4'); t=0
    for o in range(7): q=R.random((int(ey*2**o)+3,int(ex*2**o)+3)).astype('f4'); m+=cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC)*.55**o; t+=.55**o
    return m/t
sx,sy=.13,.33; d=np.hypot((u-sx)*W/H,v-sy); S+=np.exp(-(d/.3)**1.3)[...,None]*np.array([1.,.55,.2])*.75
c=fbm(4,9,3); c2=fbm(4,9,3); den=np.clip((c-.5-0)*7,0,1)*np.clip((.5-v)*5,0,1); som=np.clip((cv2.warpAffine(c,np.float32([[1,0,0],[0,1,14*k]]),(W,H),borderMode=cv2.BORDER_REPLICATE)-c)*9+.45,0,1)
nub=grad([(0,(.10,.05,.17)),(.5,(.5,.14,.19)),(1,(1.2,.52,.24))],som)*(1+.45*np.exp(-(d/.5)**2))[...,None]; S=S*(1-den[...,None]*.9)+nub*den[...,None]*.9
rgb=np.where(cielo[...,None],0,rgb); br=1-np.exp(-np.clip(z-60,0,None)/1500); br=np.where(z>4000,.42+.2*np.clip((z-4500)/4000,0,1),br*.9); hz=grad([(0,(.34,.13,.30)),(.3,(.62,.24,.30)),(.45,(.95,.42,.27)),(.62,(.45,.2,.32)),(1,(.2,.12,.28))],v)*(1+.5*np.exp(-(np.abs(u-sx)/.3)**2))[...,None]
x=rgb*(1-br[...,None])+hz*.62*br[...,None]; x=np.where(cielo[...,None],S*.8,x)
x=tono(x,.62,1.16); x=pincel(x.astype('f4'),max(2,round(4*k))); e=linea(np.where(cielo,3e4,z),n,kz=.03,kn=.62)
e*=np.clip(1.05-np.log10(np.clip(z,60,1e5)/60)*.62,.10,1)*np.where(z>4000,.35,.75); x=x*(1-e[...,None])+np.array([.10,.05,.12])*e[...,None]
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save('ciudad.png'); print(W,H)
