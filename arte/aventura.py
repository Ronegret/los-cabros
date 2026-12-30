# Arte de la aventura: python3 arte/aventura.py  ->  client/assets/aventura/*.webp y client/src/aventura/hoja.js
import json,subprocess,sys,os,io,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parent;SAL=R.parent/'client/assets/aventura';TMP=pathlib.Path(os.environ.get('TMP_ARTE','/tmp/arte-aventura'));TMP.mkdir(parents=True,exist_ok=True);SAL.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(R));QUE=sys.argv[1:] or ['bichos','costa','feriantes','viajeros','calle','poligono','paseo','feria','metro','mapa']
font=(R.parent/'node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2').resolve()
def pinta(D): # D: {nombre: (ancho px, alto px, svg)}
    L=[{'n':n,'w':w,'h':h} for n,(w,h,s) in D.items()]
    for n,(w,h,s) in D.items():(TMP/f'{n}.html').write_text(f'<style>@font-face{{font-family:Anton;src:url(file://{font})}}body{{margin:0}}</style>{s}')
    (TMP/'lista.json').write_text(json.dumps(L))
    (TMP/'pinta.cjs').write_text("const {chromium}=require('playwright'),fs=require('fs');(async()=>{const T=process.argv[2],b=await chromium.launch(),p=await b.newPage();for(const {n,w,h} of JSON.parse(fs.readFileSync(T+'/lista.json'))){await p.setViewportSize({width:w,height:h});await p.goto('file://'+T+'/'+n+'.html');await p.evaluate(()=>document.fonts.load('20px Anton'));await p.screenshot({path:T+'/'+n+'.png',omitBackground:true})}await b.close()})()")
    subprocess.run(['node',str(TMP/'pinta.cjs'),str(TMP)],check=True)
    return {n:Image.open(TMP/f'{n}.png').convert('RGBA') for n in D}
K=5
def hoja(Z,sale): # junta los dibujos sueltos en una sola imagen y devuelve dónde está cada uno
    D={n:(w*K,h*K,f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{w*K}" height="{h*K}" viewBox="{x} {y} {w} {h}">{s}</svg>') for n,((x,y,w,h),s) in Z.items()}
    I=pinta(D);W=3072;x=y=al=0;P={};im=Image.new('RGBA',(W,4096))
    for n in sorted(I,key=lambda n:-I[n].height):
        q=I[n];b=q.getbbox();q=q.crop(b);(bx,by,_,_),_=Z[n]
        if x+q.width+4>W:x=0;y+=al+4;al=0
        im.paste(q,(x,y));P[n]=[x,y,q.width,q.height,round(-bx*K-b[0]),round(-by*K-b[1])];x+=q.width+4;al=max(al,q.height)
    assert y+al+2<=4096,sale;im=im.crop((0,0,W,y+al+2));im.save(SAL/f'{sale}.webp',quality=90,method=6);print(sale,im.size);return P
HJ=R.parent/'client/src/aventura/hoja.js'
def apunta(clave,P): # cambia solo su línea en hoja.js
    L=[l for l in HJ.read_text().split('\n') if l and not l.startswith(f'export const {clave} =')];HJ.write_text('\n'.join(L+[f'export const {clave} = '+json.dumps(P,separators=(',',':'))+';'])+'\n')
if 'bichos' in QUE:
    from aventura_bichos import Z;import poligono_bichos;apunta('HOJA',hoja(Z,'cosas'))
if 'costa' in QUE:from costa_bichos import Z as ZC;apunta('COSTA',hoja(ZC,'cosas3'))
def jefe(id,JEFE):
    B=R.parent/f'client/assets/bosses/{id}';B.mkdir(exist_ok=True)
    for n,q in pinta({'jefe_'+k:(1024,1024,s) for k,s in JEFE.items()}).items():q.resize((512,512),Image.LANCZOS).save(B/f'{n[5:]}.webp',quality=92,method=6)
if 'feriantes' in QUE:from feria_bichos import Z as ZF,JEFE as J4;apunta('FERIA',hoja(ZF,'cosas4'));jefe('batidora',J4)
if 'viajeros' in QUE:from metro_bichos import Z as ZM,JEFE as J5;apunta('METRO',hoja(ZM,'cosas5'));jefe('revisor',J5)
L={}
if 'calle' in QUE:from aventura_calle import C;L|=C
if 'poligono' in QUE:from poligono_calle import C;L|=C
if 'paseo' in QUE:from paseo_calle import C;L|=C
if 'feria' in QUE:from feria_calle import C;L|=C
if 'metro' in QUE:from metro_calle import C;L|=C
if L:
    for n,q in pinta(L).items():q.save(SAL/f'{n}.webp',quality=86,method=6);print(n,q.size,(SAL/f'{n}.webp').stat().st_size//1000,'KB')
if 'mapa' in QUE:import aventura_mapa as MP;MP.monta(pinta(MP.C)) # el último, porque usa los edificios ya dibujados
