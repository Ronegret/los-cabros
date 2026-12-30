# Arte de la aventura: python3 arte/aventura.py  ->  client/assets/aventura/*.webp y client/src/aventura/hoja.js
import json,subprocess,sys,os,io,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parent;SAL=R.parent/'client/assets/aventura';TMP=pathlib.Path(os.environ.get('TMP_ARTE','/tmp/arte-aventura'));TMP.mkdir(parents=True,exist_ok=True);SAL.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(R));QUE=sys.argv[1:] or ['bichos','calle','poligono']
font=(R.parent/'node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2').resolve()
def pinta(D): # D: {nombre: (ancho px, alto px, svg)}
    L=[{'n':n,'w':w,'h':h} for n,(w,h,s) in D.items()]
    for n,(w,h,s) in D.items():(TMP/f'{n}.html').write_text(f'<style>@font-face{{font-family:Anton;src:url(file://{font})}}body{{margin:0}}</style>{s}')
    (TMP/'lista.json').write_text(json.dumps(L))
    (TMP/'pinta.cjs').write_text("const {chromium}=require('playwright'),fs=require('fs');(async()=>{const T=process.argv[2],b=await chromium.launch(),p=await b.newPage();for(const {n,w,h} of JSON.parse(fs.readFileSync(T+'/lista.json'))){await p.setViewportSize({width:w,height:h});await p.goto('file://'+T+'/'+n+'.html');await p.evaluate(()=>document.fonts.load('20px Anton'));await p.screenshot({path:T+'/'+n+'.png',omitBackground:true})}await b.close()})()")
    subprocess.run(['node',str(TMP/'pinta.cjs'),str(TMP)],check=True)
    return {n:Image.open(TMP/f'{n}.png').convert('RGBA') for n in D}
if 'bichos' in QUE:
    from aventura_bichos import Z;import poligono_bichos;K=5;D={}
    for n,((x,y,w,h),s) in Z.items():D[n]=(w*K,h*K,f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{w*K}" height="{h*K}" viewBox="{x} {y} {w} {h}">{s}</svg>')
    I=pinta(D);W=3072;x=y=al=0;P={};im=Image.new('RGBA',(W,4096))
    for n in sorted(I,key=lambda n:-I[n].height):
        q=I[n];b=q.getbbox();q=q.crop(b);(bx,by,_,_),_=Z[n]
        if x+q.width+4>W:x=0;y+=al+4;al=0
        im.paste(q,(x,y));P[n]=[x,y,q.width,q.height,round(-bx*K-b[0]),round(-by*K-b[1])];x+=q.width+4;al=max(al,q.height)
    im=im.crop((0,0,W,y+al+2));im.save(SAL/'cosas.webp',quality=90,method=6);print('cosas',im.size)
    (R.parent/'client/src/aventura/hoja.js').write_text('// Generado por arte/aventura.py: [x, y, ancho, alto, pies x, pies y] en cosas.webp\nexport const K = 5, HOJA = '+json.dumps(P,separators=(',',':'))+';\n')
L={}
if 'calle' in QUE:from aventura_calle import C;L|=C
if 'poligono' in QUE:from poligono_calle import C;L|=C
if L:
    for n,q in pinta(L).items():q.save(SAL/f'{n}.webp',quality=86,method=6);print(n,q.size,(SAL/f'{n}.webp').stat().st_size//1000,'KB')
