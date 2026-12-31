import sys
sys.path.insert(0,'/home/user/intro')
from saca import cuadro
from PIL import Image
V=[]
for n in sys.argv[1:]:
    for k in ('fondo','barra','jamon-a','jamon-b','jamon-c'):
        a=Image.open(f'duelo/{n}/{k}.png').convert('RGBA')
        if k[0]=='j':
            z=a.getbbox();m=max(90-z[0],z[2]-90)+2;a=a.crop((90-m,0,90+m,z[3]+2))
        a.save(f'duelo/{n}/{k}.webp',quality=80,method=5)
    P=lambda k:Image.open(f'duelo/{n}/{k}.webp').convert('RGBA')
    S=P('fondo')
    for i,x in enumerate((60,460,860,1160,1560,1960,2360,2660,3060)):
        j=P('jamon-'+'abc'[i%3]);S.alpha_composite(j,(max(0,x-j.width//2),962))
    S.alpha_composite(P('publico-1'),(0,1040));S.alpha_composite(P('barra'),(0,1228))
    for q,c,u,x,l in (('rodrigo','reposo',0,1400,1),('charles','reposo',0,1880,-1)):
        m,px,py,kk,a=cuadro(q,c,u);z=230/500;m=m.resize((round(m.width*z),round(m.height*z)),1);px*=z;py*=z
        if l<0:m=m.transpose(0);px=m.width-px
        S.alpha_composite(m,(int(x-px),int(1587-py)))
    V+=[S.convert('RGB').resize((1640,922),1)]
R=Image.new('RGB',(1640,923*len(V)));[R.paste(v,(0,923*i)) for i,v in enumerate(V)];R.save('ve.jpg',quality=88)
