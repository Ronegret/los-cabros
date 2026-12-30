import sys,os,time; sys.path.insert(0,'/home/user/los-cabros/art3d')
from comic import *; import animaciones as A; from PIL import Image
i=sys.argv[1]; n=sys.argv[2]; e=Comic(i,f'/tmp/art/{i}-3d.npz',f'/tmp/art/{i}-tex.png',int(os.environ.get('TAM',840))); A.viste(i); e.encuadra(4.4); L=[]
for q in sys.argv[3:]:
    c,k=q.split(':'); t=time.time(); P,g,m,b=A.pose(c,int(k)); e.posa(P,g,barril=b); f=f'/tmp/art/c_{c}{k}.png'; e.foto(f); print(q,round(time.time()-t,1)); L.append(Image.open(f))
T=L[0].width; o=Image.new('RGB',(T*len(L[:4]),T*-(-len(L)//4)),(243,240,228))
for j,x in enumerate(L): o.paste(x,(j%4*T,j//4*T),x)
o.save(f'/tmp/art/{n}.png')
