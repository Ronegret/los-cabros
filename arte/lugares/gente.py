import sys,os,subprocess,numpy as np
import kit,feria as F;from kit import *;from PIL import Image
n,s0=sys.argv[1],int(sys.argv[2]);D='g/'+n;os.makedirs(D,exist_ok=True)
for p in (0,1):
    kit.R=np.random.default_rng(20+p);kit.CID[0]=p*10000
    o=''.join(persona(110+i*3060/16+((i*53+s0)%47-23),1322,1.12,p,s0+i) for i in range(17))
    open(f'{D}/publico-{p+1}.svg','w').write(kit.svg('<g filter="url(#gente)">'+o+'</g>').replace('<defs>','<defs>'+F.DEF))
subprocess.check_call(['node','saca.cjs',D])
for p in (1,2):Image.open(f'{D}/publico-{p}.png').convert('RGBA').crop((0,1040,3280,1345)).save(f'../{n}/publico-{p}.webp',quality=78,method=5)
