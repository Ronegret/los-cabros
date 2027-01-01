# Prepara los dibujos de la intro de la portada (client/portada/a). Uso: python3 arte/intro.py <carpeta con los malos de las etapas en png>
import json,re,sys,os
from functools import lru_cache
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','client','')
IDS='rodrigo charles isa tono migue polonio vegano carreno luis jano peter sammy marcial luchin'.split()
@lru_cache(None)
def anim(i):
    s=open(A+f'src/lucha/anim-{i}.js').read(); s=s[s.index('export default')+14:].strip().rstrip(';')
    return json.loads(s)
@lru_cache(6)
def hoja(i,h): return Image.open(A+f'assets/lucha/{i}-hd-{h}.webp').convert('RGBA')
def cuadro(i,clip,n):
    a=anim(i); f=a['clips'][clip]['f'][n]; h=hoja(i,f[8] if len(f)>8 else 0)
    k=h.width/a['w']
    x,y,w,H=[round(v*k) for v in f[:4]]
    return h.crop((x,y,x+w,y+H)),f[4]*k,f[5]*k,k,a
OUT=A+'portada/a'; MA=sys.argv[1]+'/'; os.makedirs(OUT,exist_ok=True)
AV=UN=A+'assets/'
RUN=['dash0','dash2','dash4','dash6']
F={ # hoja: {cabro: poses}
 'bar':dict(rodrigo='trago0 trago1 mareo0',charles='trago1 trago2 mareo0',isa='trago0 trago1 mareo1',tono='trago1 trago2 danobajo0',migue='trago3 trago1 mareo1',polonio='trago0 trago1 mareo1',vegano='trago0 trago1 mareo1',carreno='trago0 trago1 mareo0',luis='trago1 trago2 trago3',jano='trago0 trago1 mareo1',peter='trago0 trago1 mareo1',sammy='burla0 cabezazo0 derrama1',marcial='trago0 trago2 llora0',luchin='trago0 trago2 mareo1'),
 'golpes':dict(rodrigo='arranque2 pesazo1 dash0 dash2 dash3',charles='panzazo1 barrigazo2 dash0',carreno='dash0 dash3 pistola0 pistola1',peter='anestesia0 anestesia1 salto2',jano='remateaire0 remateaire1 remate1',vegano='berenjenazo0 berenjenazo1 dash3 dash0',sammy='vueltaymedia0 girosalsa1 dash0',polonio='portatilazo0 portatilazo1 portatilazo2',migue='rasguea0 guirazo1 dash0 dash3',luis='bofetada0 bofetada1 aire12',isa='zarpazo0 zarpazo1 dash0 dash3',tono='aire10 picado1 aire12'),
 'final':dict(rodrigo='victoria0 victoria2 '+' '.join(RUN),charles='victoria1 victoria2 '+' '.join(RUN),isa='victoria1 victoria2 '+' '.join(RUN),tono='burla3 golpeup1 '+' '.join(RUN),migue='victoria3 baile2 '+' '.join(RUN),polonio='victoria3 salto0 '+' '.join(RUN),vegano='salto2 baile2 '+' '.join(RUN),carreno='victoria2 victoria1 '+' '.join(RUN),luis='victoria2 tira0 '+' '.join(RUN),jano='victoria0 tira0 '+' '.join(RUN),peter='victoria1 salto2 '+' '.join(RUN),sammy='azucar1 salto0 '+' '.join(RUN),marcial='victoria0 burla2 '+' '.join(RUN),luchin='podcast0 burla3 '+' '.join(RUN)),
}
def bb(im):
    b=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); return im.crop(b)
def esc_im(im,k): return im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
def malo(n,k=1):
    out={}
    ref=Image.open(MA+f'{n}-ataque.png'); 
    for p in('ataque','golpeado'):
        im=bb(Image.open(MA+f'{n}-{p}.png').convert('RGBA')); out[p]=im
    H=max(i.height for i in out.values()); return {p:esc_im(i,k*300/H) for p,i in out.items()}
def jefe(n,ps,h=430):
    r=bb(Image.open(UN+f'bosses/{n}/quieto.webp').convert('RGBA')).height
    return {p:esc_im(bb(Image.open(UN+f'bosses/{n}/{p}.webp').convert('RGBA')),h/r) for p in ps}
J={}
def empaqueta(nombre,piezas,q=84,W=2048):
    if nombre=='golpes': # en dos: lo de las tres primeras calles y el resto
        uno='rodrigo jamon charles promesas carreno bombona peter frigotron vegano gamba jano gordzilla'.split(); en=lambda p:p[0].split('/')[0] in uno
        empaqueta('golpes-1',[p for p in piezas if en(p)],q); empaqueta('golpes-2',[p for p in piezas if not en(p)],q); return
    L=sorted(piezas,key=lambda p:-p[1].height); x=y=h=0; pos=[]
    for k,im,px,py,*e in L:
        e=e[0] if e else 1
        if x+im.width+2>W: x=0;y+=h+2;h=0
        pos.append((k,im,px,py,x,y,e)); x+=im.width+2; h=max(h,im.height)
    S=Image.new('RGBA',(W,y+h),(0,0,0,0))
    for k,im,px,py,x,y,e in pos: S.paste(im,(x,y)); J[k]=[nombre,x,y,im.width,im.height,round(px),round(py)]+([e] if e!=1 else [])
    S.save(f'{OUT}/{nombre}.webp',quality=q,method=6,alpha_quality=80); print(nombre,S.size,os.path.getsize(f'{OUT}/{nombre}.webp')//1024,'KB')
import re
for hoj,D in F.items():
    P=[]
    for i,s in D.items():
        for c in dict.fromkeys(s.split()):
            m=re.match(r'(\D+)(\d+)$',c); clip,n=m[1],int(m[2])
            # aire10 = aire1, 0
            while clip not in anim(i)['clips']: clip+=m[2][0]; n=int(m[2][1:]); break
            im,px,py,k,a=cuadro(i,clip,n); e=.7 if hoj=='final' and c.startswith('dash') else 1; P.append((f'{i}/{c}' if e==1 else f'{i}/r{n//2}',esc_im(im,e) if e<1 else im,px*e,py*e,e))
    if hoj=='golpes':
        for n,k in dict(jamon=1,bombona=1,gamba=1.05,churro=1.05,maleta=.95,hucha=.95).items():
            for p,im in malo(n,k).items(): P.append((f'{n}/{p}',im,im.width/2,im.height))
        for n in 'promesas frigotron gordzilla batidora revisor'.split():
            for p,im in jefe(n,['ataque','golpeado']).items(): P.append((f'{n}/{p}',im,im.width/2,im.height))
        for p,im in malo('datafono',1.05).items(): P.append((f'datafono/{p}',im,im.width/2,im.height))
    if hoj=='bar':
        for p,im in jefe('dolorosa',['especial','ataque'],560).items(): P.append((f'dolorosa/{p}',im,im.width/2,im.height))
    if hoj=='final':
        for n in 'frigotron gordzilla dolorosa'.split():
            for p,im in jefe(n,['aviso'],330).items(): P.append((f'{n}/{p}',im,im.width/2,im.height))
    empaqueta(hoj,P,80 if hoj=='final' else 84)
P=[]
for i in 'rodrigo charles isa tono'.split():
    im=bb(Image.open(UN+f'lucha/cara/{i}.webp').convert('RGBA')); P.append((f'cara/{i}',im,im.width/2,im.height))
empaqueta('caras',P,80,1400)
json.dump(J,open(OUT+'/intro.json','w'),separators=(',',':'))
def fondo(n,capas,w,q=70):
    B=None
    for c in capas:
        im=Image.open(c).convert('RGBA'); B=im if B is None else Image.alpha_composite(B,im)
    B=B.convert('RGB'); B=B.resize((w,round(B.height*w/B.width)),Image.LANCZOS); B.save(f'{OUT}/f-{n}.webp',quality=q,method=6); print(n,os.path.getsize(f'{OUT}/f-{n}.webp')//1024,'KB')
A=AV+'aventura/'
fondo('bar',[A+'vineta-bar.webp'],1600,74)
for n in 'barrio poligono paseo feria metro torre'.split(): fondo(n,[A+f'cielo-{n}.webp',A+f'{n}-a.webp'],1700)
fondo('cielo',[A+'cielo-barrio.webp'],1500,72)
im=Image.open(A+'azotea-barrio.webp').convert('RGBA').resize((2000,1125),Image.LANCZOS); im.save(OUT+'/f-azotea.webp',quality=74,method=6,alpha_quality=80); print('azotea',os.path.getsize(OUT+'/f-azotea.webp')//1024)
