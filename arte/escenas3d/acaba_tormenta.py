import sys,math; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
rgb,a,z,n=lee('tormenta.exr'); H,W=z.shape; k=W/2400; cielo=z>50000; yy,xx=np.mgrid[0:H,0:W].astype('f4'); u,v=xx/W,yy/H
c=open('acaba_isla.py').read(); exec(c[c.index('def grad'):c.index('S=grad')])
S=grad([(0,(.015,.04,.09)),(.35,(.035,.12,.19)),(.6,(.12,.30,.36))],v); cx,cy,r=W*.225,H*.21,H*.105; d=np.hypot(xx-cx,yy-cy)/r; cr=fbm(16,12,8); L=np.array([.93,.92,.78])*(1-np.clip((cr-.52)*5,0,.35))[...,None]; al=np.clip((1-d)*r/1.5,0,1)[...,None]; S=S+np.exp(-np.clip(d-1,0,9)*1.1)[...,None]*np.array([.20,.34,.36])*.8; S=S*(1-al)+L*al
def nubes(S,ex,ey,s,ub,osc,cla,op):
    c=fbm(ex,ey,s); den=np.clip((c-ub+.10*np.clip(.3-v,-.3,.3))*7,0,1); so=np.clip((baja(c,18)-c)*8+.5,0,1)*(.55+.45*np.exp(-np.hypot(u-.225,(v-.21)*.56)*3.2)); return S*(1-den[...,None]*op)+(np.array(osc)*(1-so[...,None])+np.array(cla)*so[...,None])*den[...,None]*op
S=nubes(S,3.2,7,21,.50,(.02,.05,.10),(.30,.46,.52),.93)
# rayos: tronco y ramas, entre las dos capas de nubes
B=np.zeros((H,W),'f4'); R=np.random.default_rng(11)
def rayo(x,y,ang,l,g):
    while l>0 and y<H*.60:
        s=R.uniform(16,46)*k; an=ang+R.normal(0,.55); X,Y=x+math.sin(an)*s,y+math.cos(an)*s; cv2.line(B,(int(x*8),int(y*8)),(int(X*8),int(Y*8)),1.,max(1,round(g*k)),cv2.LINE_AA,3); x,y=X,Y; l-=s
        if g>3 and R.random()<.2: rayo(x,y,ang+R.choice([-1,1])*R.uniform(.5,.9),R.uniform(90,240)*k,g*.45)
rayo(W*.615,H*.13,.10,900*k,7); rayo(W*.985,H*.10,-.12,380*k,4); re=cv2.GaussianBlur(B,(0,0),60*k)*9+cv2.GaussianBlur(B,(0,0),14*k)*1.4; S=S+re[...,None]*np.array([.42,.62,.80])*.55; S=np.where((B>.4)[...,None],np.array([.97,1.,.92]),S)
S=nubes(S,2.6,8,52,.535,(.012,.035,.075),(.17,.28,.35),.95*np.clip(1.15-v*1.2,0,1)[...,None])
rgb=np.where(cielo[...,None],0,rgb); br=(1-np.exp(-np.clip(z-560,0,None)/2300))*.80; x=rgb*(1-br[...,None])+grad([(0,(.05,.13,.20)),(.55,(.10,.26,.32)),(1,(.06,.16,.24))],v)*br[...,None]; x=np.where(cielo[...,None],S,x)
g=cv2.GaussianBlur(np.clip(x-.7,0,2).astype('f4'),(0,0),14*k); x=x+g*.8; x=tono(x,1.15,1.12); x=pincel(x.astype('f4'),max(2,round(4*k))); e=linea(np.where(cielo,3e4,z),n,kz=.05,kn=.75)*np.clip(1.1-np.log10(np.clip(z,100,1e5)/100)*.62,.10,1)*.55; x=x*(1-e[...,None])+np.array([.02,.03,.08])*e[...,None]
# lluvia fina, siempre inclinada igual
N=(R.random((H,W))>.9992).astype('f4'); K=np.zeros((61,61),'f4'); cv2.line(K,(40,0),(20,60),1.,1); K/=K.sum()**.5; ll=np.clip(cv2.filter2D(N,-1,K[::max(1,round(1/k))//1,::1] if k==1 else cv2.resize(K,None,fx=max(.3,k),fy=max(.3,k)))*1.2,0,1); x=x+ll[...,None]*np.array([.30,.42,.48])*.42
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save('tormenta.png')
