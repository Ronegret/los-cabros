# El acabado de cómic de la aventura, igual para todos los dibujos: se aplica al pasar de SVG a imagen (arte/aventura.py).
# Luz de arriba a la izquierda, una sombra dura, filo de luz, rayado de tinta y contorno que engorda por abajo a la derecha.
import numpy as np,cv2
from PIL import Image
LZ=np.array([-.62,-.78]) # hacia dónde está la luz
paso=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
def _tinta(c,a):return (c.max(2)<41)&(a>90) # las líneas: casi negras
def acaba(im,e=5.,con=1.,fuerza=1.): # e: píxeles por unidad de dibujo; con: grosor extra del contorno, en unidades
    M=int(4*e);q=np.pad(np.asarray(im.convert('RGBA')).astype(np.float32),((M,M),(M,M),(0,0)));c,a=q[...,:3],q[...,3]
    if not a.any():return im
    neg=_tinta(c,a);zona=((a>200)&~neg).astype(np.uint8);D=cv2.distanceTransform(zona,cv2.DIST_L2,5);n,E,S,_=cv2.connectedComponentsWithStats(zona,connectivity=4)
    gordo=np.zeros(n,np.float32);np.maximum.at(gordo,E.ravel(),D.ravel());gordo[0]=0;G=gordo[E] # lo gorda que es cada mancha: las pequeñas (ojos, dientes) se quedan como están
    claro=cv2.GaussianBlur(c.max(2),(0,0),1);vale=paso(G,2.4*e,4.4*e)*paso(claro,46,74)*(1-(c.min(2)>205)*(1-paso(G,7*e,9*e)));R=np.minimum(np.maximum(G*.8,1),10*e);h=np.sqrt(np.clip(1-(1-np.minimum(D/R,1))**2,0,1))*R;h=cv2.GaussianBlur(h,(0,0),e*.75)
    gx,gy=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=5)/128,cv2.Sobel(h,cv2.CV_32F,0,1,ksize=5)/128;L=-(gx*LZ[0]+gy*LZ[1]);som=paso(-L,.34,.44)*vale*fuerza;luz=paso(L,.62,.74)*vale*fuerza*(D>e*.5)*(D<e*2.2)
    H,W=a.shape;yy,xx=np.mgrid[:H,:W];ray=(np.abs(((xx+yy)/(e*2.1))%1-.5)<.13)*paso(-L,.62,.7)*paso(G,6*e,9*e)*fuerza
    lum=c.mean(2,keepdims=True);fr=np.array([.66,.60,.76],np.float32);s=som[...,None];c2=c*(1-s)+(c*fr+np.array([4,0,12]))*s
    l=luz[...,None]*.5;c2=c2*(1-l)+np.minimum(c2*1.15+62,255)*l;r=ray[...,None]*.42;c2=c2*(1-r)+np.array([28,13,16])*r
    # contorno: la silueta crecida y corrida hacia la sombra, por detrás
    k=int(round(con*e*.62))
    if k:
        el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,2*k+1));g=cv2.dilate(a,el);d=int(round(con*e*.34));g=np.maximum(g,cv2.warpAffine(g,np.float32([[1,0,d],[0,1,d]]),(W,H)));g=cv2.GaussianBlur(g,(0,0),.7)
        A=a/255;o=g/255;T=A+o*(1-A);col=(c2*A[...,None]+np.array([28,13,16])*(o*(1-A))[...,None])/np.maximum(T,1e-4)[...,None];c2,a=col,T*255
    return Image.fromarray(np.dstack([c2,a]).clip(0,255).astype(np.uint8)[M:-M,M:-M],'RGBA')
def ilumina(im,tinte,zonas=(),brillo=1.,dia=0): # casas: la noche se pinta aquí, y lo encendido se queda encendido y alumbra alrededor
    # zonas: escaparates y rótulos encendidos [x, y, ancho, alto, fuerza]; las ventanas con luz se encuentran solas por su color
    q=np.asarray(im.convert('RGBA')).astype(np.float32);c,a=q[...,:3],q[...,3:]/255;H,W=a.shape[:2];t=np.array(tinte,np.float32)/255
    M,m=c.max(2),c.min(2);on=paso(M,196,212)*paso(M-m,84,104)*(1-paso(M-m,166,176))*paso(c[...,0]-c[...,2],60,90)*(1-dia)
    n,E,S,_=cv2.connectedComponentsWithStats((on>.5).astype(np.uint8),connectivity=4);on=on*((S[:,4]>500)&(S[:,4]<26000))[E];on[E==0]=0;on=cv2.GaussianBlur(on,(0,0),1);foco=on*.8
    for x,y,w,h,f in zonas:
        x,y=int(x+30),int(y+16);z=np.zeros((H,W),np.float32);z[max(0,y):y+h,x:x+w]=1;on=np.maximum(on,z*min(1,f*1.2));foco=np.maximum(foco,z*f*.5)
    b=c*t*(1-on[...,None])+c*np.array([1.02,1,.97],np.float32)*on[...,None]
    sm=lambda x,s:cv2.resize(cv2.GaussianBlur(cv2.resize(x,(max(1,W//4),max(1,H//4)),interpolation=cv2.INTER_AREA),(0,0),s/4),(W,H))
    if not dia:g=np.dstack([sm(foco*c[...,i]/255,52)*1.1+sm(foco*c[...,i]/255,15)*.5 for i in range(3)])*(1-on[...,None]*.85);b=b*(1+g*brillo)+g*brillo*34
    y=np.linspace(0,1,H,dtype=np.float32)[:,None,None];b=b*(1-.16*paso(y,.86,1)) # sombra al pie
    return Image.fromarray(np.dstack([b,q[...,3]]).clip(0,255).astype(np.uint8),'RGBA')
