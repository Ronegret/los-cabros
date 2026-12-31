import sys,os,importlib,subprocess,json,numpy as np
import kit;from PIL import Image
n=sys.argv[1];M=importlib.import_module(n);D=f'out/{n}';os.makedirs(D,exist_ok=True)
C=dict(fondo=M.fondo,barra=M.barra,**{'publico-1':lambda:M.publico(0),'publico-2':lambda:M.publico(1),'jamon-a':lambda:M.jamon(0),'jamon-b':lambda:M.jamon(1),'jamon-c':lambda:M.jamon(2),'primer':lambda:'<g filter="url(#b)">'+M.primer()+'</g>'})
# CAPAS: el fondo en varias láminas {nombre: (función, recorte)}. SUELTAS: dibujos aparte, con su escala
CA=dict(getattr(M,'CAPAS',{}))
if 'parte' in M.fondo.__code__.co_varnames[:1]:CA.update(lejos=(lambda:M.fondo(1),(0,0,3280,1845)),cerca=(lambda:M.fondo(2),(0,0,3280,1845))) # para pinta.py: lo lejano y lo cercano, sin cielo ni mar
for q in list(sys.modules.values()): # los halos planos en aros no: la luz la pone pinta.py
    if CA and hasattr(q,'halo') and getattr(q,'__file__','').startswith(os.getcwd()):q.halo=lambda *a,**k:''
if CA:
    P0=kit.pol
    def pol(P,c,op=1,*a,**k):return '' if op<=.2 and c!=kit.INK else P0(P,c,op,*a,**k)
    for q in list(sys.modules.values()):
        if getattr(q,'pol',None) is P0:q.pol=pol
SU=getattr(M,'SUELTAS',{});C.update({k:v[0] for k,v in {**CA,**SU}.items()})
for i,(k,g) in enumerate(C.items()):
    r=np.random.default_rng(20+i);kit.R=r;M.R=r;kit.CID[0]=i*10000;open(f'{D}/{k}.svg','w').write(kit.svg(g()).replace('<defs>','<defs>'+M.DEF))
subprocess.check_call(['node','saca.cjs',D])
for k in C:
    a=Image.open(f'{D}/{k}.png').convert('RGBA')
    b={'fondo':(0,0,3280,1845),'publico-1':(0,1040,3280,1345),'publico-2':(0,1040,3280,1345),'barra':(0,1228,3280,1845),'primer':(0,1209,3280,1845)}.get(k);b=(CA.get(k) or SU.get(k) or (0,b))[1]
    if not b:
        z=a.getbbox();m=max(150-z[0],z[2]-150)+2;b=(150-m,0,150+m,z[3]+2)
    a=a.crop(b);e=SU[k][2] if k in SU else 1
    if e!=1:a=a.resize((round(a.width*e),round(a.height*e)),1)
    a.save(f'{D}/{k}.webp',quality=78,method=5)
P=lambda k:Image.open(f'{D}/{k}.webp').convert('RGBA')
if len(sys.argv)>2:sys.exit()
S=P('fondo');[S.alpha_composite(P('jamon-'+'abc'[i%3]),(x-P('jamon-'+'abc'[i%3]).width//2,962)) for i,x in enumerate((460,860,1160,1560,1960,2360,2660))]
for k,y in(('publico-1',1040),('barra',1228)):S.alpha_composite(P(k),(0,y))
kk=json.load(open('/home/user/portada6/web/a/rodrigo.json'));
for q,x,f,l in(('rodrigo',1440,'reposo_00',1),('charles',1840,'reposo_00',-1)):
    j=json.load(open(f'/home/user/portada6/web/a/{q}.json'))[f];h=Image.open(f'/home/user/portada6/web/a/{q}.webp').crop((j[0],j[1],j[0]+j[2],j[1]+j[3]));z=230/504;h=h.resize((round(j[2]*z),round(j[3]*z)))
    if l<0:h=h.transpose(0)
    S.alpha_composite(h,(int(x+(j[4]*z if l>0 else -(j[4]+j[2])*z)),int(1587+j[5]*z)))
S.convert('RGB').save(f'{D}/todo.jpg',quality=88);S.crop((927,780,2353,1723)).convert('RGB').save(f'{D}/cerca.jpg',quality=88)
print({k:os.path.getsize(f'{D}/{k}.webp')//1024 for k in C})
