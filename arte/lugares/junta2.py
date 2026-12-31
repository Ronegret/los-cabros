import sys
from PIL import Image
N=sys.argv[1].split(',');S=Image.new('RGB',(1920,545*-(-len(N)//2)))
for i,n in enumerate(N):
    f=Image.open(f'mundos/{n}/pintado.png').convert('RGBA').resize((1920,1080),1);k=Image.open(f'mundos/{n}/casa.png').convert('RGBA');k=k.resize((int(k.width*.62),930),1);f.alpha_composite(k.crop((0,0,k.width,min(930,1080-330))),((1920-k.width)//2,330))
    S.paste(f.convert('RGB').resize((956,538),1),(i%2*960,i//2*545))
S.save('ve.jpg',quality=88)
