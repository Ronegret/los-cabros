# Vuelve a sacar de las hojas del duelo a unos cabros de la intro, en el mismo sitio, sin rehacer lo demás. Uso: python3 arte/intro_repinta.py charles tono migue sammy
import json,re,sys
from PIL import Image,ImageChops,ImageStat
C=open(__file__.replace('_repinta','')).read()
ids=sys.argv[1:];sys.argv[1:]=['x'];exec(C[:C.index("RUN=['dash0'")].replace('__file__',repr(__file__))+C[C.index('def esc_im'):C.index('def malo')])
J=json.load(open(OUT+'/intro.json'));hojas={}
for c,v in J.items():
    i,p=c.split('/')
    if i not in ids:continue
    n,x,y,w,h,px,py,*e=v;e=e[0] if e else 1;S=hojas.setdefault(n,Image.open(f'{OUT}/{n}.webp').convert('RGBA'))
    if re.match(r'r\d$',p):p=f'dash{int(p[1:])*2}'
    m=re.match(r'(\D+)(\d+)$',p);clip,k=m[1],int(m[2])
    if clip not in anim(i)['clips']:clip+=m[2][0];k=int(m[2][1:])
    cerca=lambda t:t.width<=w/e+2 and t.height<=h/e+2 and abs(t.width-w/e)<18 and abs(t.height-h/e)<18
    if not cerca(cuadro(i,clip,k)[0]): # esa pose se ha vuelto a dibujar desde entonces: la que más se parezca
        V=S.crop((x,y,x+w,y+h)).resize((60,60));op=[(ImageStat.Stat(ImageChops.difference(V,cuadro(i,q,j)[0].resize((60,60)))).sum,q,j) for q,o in anim(i)['clips'].items() for j in range(len(o['f'])) if cerca(cuadro(i,q,j)[0])]
        d,clip,k=min((sum(a),q,j) for a,q,j in op);print('  parecida:',c,'->',clip,k,round(d/3600))
    im,qx,qy,_,_=cuadro(i,clip,k);im=esc_im(im,e) if e<1 else im;qx=round(qx*e);qy=round(qy*e)
    im=im.crop((0,0,min(im.width,w),min(im.height,h)));S.paste((0,0,0,0),(x,y,x+w,y+h));S.paste(im,(x,y));v[3:7]=[im.width,im.height,qx,qy];print(c,(w,h),im.size,(px,py),(qx,qy))
for n,S in hojas.items():S.save(f'{OUT}/{n}.webp',quality=88,method=6,alpha_quality=85)
json.dump(J,open(OUT+'/intro.json','w'),separators=(',',':'))
