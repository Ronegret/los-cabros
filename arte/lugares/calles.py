import sys,glob
sys.path.insert(0,'/home/user/intro')
from saca import cuadro
from PIL import Image
V=[]
for n in sys.argv[1:]:
    D=f'calles/{n}/';A=[Image.open(D+f'{n}-{x}.png').convert('RGBA') for x in 'ab'];c=Image.open(D+f'cielo-{n}.png').convert('RGBA')
    S=Image.new('RGBA',(4800,1350))
    for i in(0,1):S.paste(c,(2400*i,0));S.alpha_composite(A[i],(2400*i,0))
    x=1500
    for f in sorted(glob.glob(D+'*.png')):
        if n+'-' in f or 'cielo' in f:continue
        m=Image.open(f).convert('RGBA');S.alpha_composite(m,(x,1150-m.height));x+=m.width+160
    for q,k,u,px0,y in(('rodrigo','patada',1,700,1100),('isa','reposo',0,1150,1200),('charles','dash',2,3300,1050)):
        m,px,py,*_=cuadro(q,k,u);S.alpha_composite(m,(int(px0-px),int(y-py)))
    V.append(S.convert('RGB').resize((1920,540),1))
R=Image.new('RGB',(1920,545*len(V)));[R.paste(v,(0,545*i)) for i,v in enumerate(V)];R.save('ve.jpg',quality=88)
