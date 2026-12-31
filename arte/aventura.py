# Arte de la aventura: python3 arte/aventura.py  ->  client/assets/aventura/*.webp y client/src/aventura/hoja.js
import json,subprocess,sys,os,io,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parent;SAL=R.parent/'client/assets/aventura';TMP=pathlib.Path(os.environ.get('TMP_ARTE','/tmp/arte-aventura'));TMP.mkdir(parents=True,exist_ok=True);SAL.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(R));QUE=sys.argv[1:] or ['bichos','costa','feriantes','viajeros','cobradores','barrio2','cruces','calle','poligono','paseo','feria','metro','torre','ancha','frente','mapa']
font=(R.parent/'node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2').resolve()
def pinta(D): # D: {nombre: (ancho px, alto px, svg)}
    L=[{'n':n,'w':w,'h':h} for n,(w,h,s) in D.items()]
    for n,(w,h,s) in D.items():(TMP/f'{n}.html').write_text(f'<style>@font-face{{font-family:Anton;src:url(file://{font})}}body{{margin:0}}</style>{s}')
    (TMP/'lista.json').write_text(json.dumps(L))
    (TMP/'pinta.cjs').write_text("const {chromium}=require('playwright'),fs=require('fs');(async()=>{const T=process.argv[2],b=await chromium.launch(),p=await b.newPage();for(const {n,w,h} of JSON.parse(fs.readFileSync(T+'/lista.json'))){await p.setViewportSize({width:w,height:h});await p.goto('file://'+T+'/'+n+'.html');await p.evaluate(()=>document.fonts.load('20px Anton'));await p.screenshot({path:T+'/'+n+'.png',omitBackground:true})}await b.close()})()")
    subprocess.run(['node',str(TMP/'pinta.cjs'),str(TMP)],check=True)
    return {n:Image.open(TMP/f'{n}.png').convert('RGBA') for n in D}
from acabado import acaba,ilumina
K=5
def hoja(Z,sale): # junta los dibujos sueltos en una sola imagen y devuelve dónde está cada uno
    D={n:(w*K,h*K,f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{w*K}" height="{h*K}" viewBox="{x} {y} {w} {h}">{s}</svg>') for n,((x,y,w,h),s) in Z.items()}
    I=pinta(D);W=3072;x=y=al=0;P={};im=Image.new('RGBA',(W,4096))
    for n in sorted(I,key=lambda n:-I[n].height):
        q=acaba(I[n],K);b=q.getbbox();q=q.crop(b);(bx,by,_,_),_=Z[n]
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
    for n,q in pinta({'jefe_'+k:(1024,1024,s) for k,s in JEFE.items()}).items():acaba(q,5.4,.8).resize((512,512),Image.LANCZOS).save(B/f'{n[5:]}.webp',quality=92,method=6)
if 'feriantes' in QUE:from feria_bichos import Z as ZF,JEFE as J4;apunta('FERIA',hoja(ZF,'cosas4'));jefe('batidora',J4)
if 'viajeros' in QUE:from metro_bichos import Z as ZM,JEFE as J5;apunta('METRO',hoja(ZM,'cosas5'));jefe('revisor',J5)
if 'cobradores' in QUE:from torre_bichos import Z as ZT,JEFE as J6;apunta('TORRE',hoja(ZT,'cosas6'));jefe('dolorosa',J6)
if 'barrio2' in QUE:
    from calle_bichos import Z as ZB
    GENTE=lambda n:n.split('_')[0] in('borracho','barra','bombo','ladron','rico');apunta('CALLE',hoja({n:v for n,v in ZB.items() if GENTE(n)},'cosas7'));apunta('CALLE2',hoja({n:v for n,v in ZB.items() if not GENTE(n)},'cosas8'))
if 'cruces' in QUE:from cruces_bichos import Z as ZX;apunta('CRUCES',hoja(ZX,'cosas9'))
# Lo que está encendido en cada casa, en las medidas de su dibujo: [x, y, ancho, alto, fuerza]. El resto lo oscurece la noche.
LUCES=dict(bar=[(104,662,512,256,.7),(76,446,1288,88,.7)],carnes=[(104,662,812,256,.7),(70,430,1330,120,.6)],kebab=[(362,652,516,266,.7),(330,400,960,130,.8)],plaza=[(480,220,1340,300,.7)],
    nave=[(150,330,1200,170,.8)],after=[(180,190,1050,240,.8),(560,620,290,390,.7),(1010,560,290,380,.5)],taller=[(130,590,820,420,.8),(180,340,1260,150,.6)],fabrica=[(400,350,1000,130,.8)],camara=[(740,170,800,200,.9)],
    taquilla=[(500,480,360,250,.7),(330,150,700,130,.8)],tombola=[(110,430,1280,330,.7),(260,80,980,200,.8)],churreria=[(150,460,820,270,.7),(330,120,800,190,.8),(1040,440,310,360,.4)],tiro=[(110,400,1320,330,.6),(330,90,880,190,.8)],noria=[(560,20,890,900,.4)],bruja=[(420,290,1320,230,.8),(220,560,440,450,.5),(1500,560,440,450,.5)],escenario=[(60,140,2160,870,.45)],
    boca=[(300,420,900,590,.7),(110,560,180,300,.5),(1210,560,180,300,.5)],tornos=[(330,190,780,150,.8),(80,430,210,320,.6),(1150,430,210,320,.6)],maquinas=[(110,340,880,320,.7),(1040,380,190,420,.5)],quiosco=[(290,240,720,420,.8)],plano=[(130,150,1300,700,.7)],
    anden=[(500,170,500,86,.8),(470,360,560,150,.7),(120,430,240,360,.6),(1140,430,240,360,.6)],parado=[(560,120,560,86,.8),(40,430,1600,220,.7)],tunel=[(730,560,160,120,.6)],cocheras=[(640,250,1000,210,.8),(120,480,420,440,.6),(1740,480,420,440,.6),(1130,760,400,170,.7)],
    banco=[(480,440,640,570,.8),(0,296,1600,70,.5)],hall=[(400,270,640,340,.6),(300,130,840,100,.6)],cajeros=[(90,340,930,280,.7),(300,140,840,120,.6)],boveda=[(330,90,580,120,.7),(320,360,600,600,.4)],hueco=[(60,90,1320,900,.4)],montacargas=[(690,30,960,150,.8)],oficina=[(100,80,1400,520,.6)],reunion=[(560,170,720,440,.6)],cafe=[(420,110,680,120,.7),(120,420,220,200,.6),(1040,300,380,280,.5)],atico=[(790,200,700,810,.75),(90,210,520,600,.4),(1670,210,520,600,.4)],torre=[(60,60,640,950,.8)])
L={};NOCHE={}
def suma(C,tinte,dia=0):L.update(C);NOCHE.update({n:(tinte,dia) for n in C if n.startswith('casa_')})
if 'calle' in QUE:from aventura_calle import C;suma(C,(142,134,182))
if 'ancha' in QUE:from ancha_calle import C;L.update(C)
if 'poligono' in QUE:from poligono_calle import C;suma(C,(138,138,186))
if 'paseo' in QUE:from paseo_calle import C;suma(C,(224,218,226),1)
if 'feria' in QUE:from feria_calle import C;suma(C,(168,148,200))
if 'metro' in QUE:from metro_calle import C;suma(C,(176,182,212))
if 'torre' in QUE:from torre_calle import C;suma(C,(206,190,214))
if 'frente' in QUE:from frente import C;L.update(C)
if L:
    for n,q in pinta(L).items():
        if n in NOCHE:q=ilumina(q,NOCHE[n][0],LUCES.get(n[5:],()),dia=NOCHE[n][1])
        q.save(SAL/f'{n}.webp',quality=86,method=6);print(n,q.size,(SAL/f'{n}.webp').stat().st_size//1000,'KB')
if 'mapa' in QUE:import aventura_mapa as MP;MP.monta(pinta(MP.C)) # el último, porque usa los edificios ya dibujados
