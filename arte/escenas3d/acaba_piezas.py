import sys; sys.path.insert(0,'/home/user/b3'); from tinta import *; from PIL import Image
for k in sys.argv[1].split(','):
    rgb,a,z,n=lee(f'pz_{k}.exr'); a=np.clip(a,0,1); r=rgb/np.maximum(a,1e-3)[...,None]*(a>.02)[...,None]
    m=(a>.5).astype('u1'); x=tono(r,.95,1.12); f=x.copy(); q=cv2.dilate(x.astype('f4'),np.ones((5,5))); f=np.where((a>.9)[...,None],x,q); x=pincel(f.astype('f4'),2)
    zz=np.where(a>.5,z,400); e=linea(zz,n,kz=.0035,kn=.42); fuera=cv2.dilate(a.astype('f4'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); e=np.maximum(e*.85,np.clip(fuera-a,0,1)); borde=np.clip(cv2.dilate((1-a).astype('f4'),np.ones((3,3)))-(1-a),0,1); e=np.maximum(e,borde*.8)
    x=x*(1-e[...,None])+np.array([.085,.04,.10])*e[...,None]; al=fuera
    Image.fromarray((np.dstack([np.clip(x,0,1),np.clip(al,0,1)])*255).astype('uint8')).save(f'pz_{k}.png')
