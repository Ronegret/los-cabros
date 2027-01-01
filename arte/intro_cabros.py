# Rehace a los catorce cabros de la intro y de la portada con los dibujos que tenga ahora el duelo. Se pasa cada vez que cambia el aspecto de alguien:
#   python3 arte/intro_cabros.py && node arte/portada_quieta.cjs
# Los malos salen de arte/intro/malos.webp; fondos, caras y fuegos no se tocan (arte/intro.py).
import json,re,sys
C=open(__file__.replace('_cabros','')).read();sys.argv[1:]=['x']
exec(C[:C.index('def bb')].replace('__file__',repr(__file__))+C[C.index('def esc_im'):C.index('def malo')]+C[C.index('def empaqueta'):C.index('import re\n')])
# poses con otro nombre en el duelo: pieza -> golpe, dibujo
OTRA={'rodrigo/victoria0':('balanceo',5),'rodrigo/pesazo1':('pesazo',2),'jano/tira0':('baile',2),'tono/danobajo0':('danobarriga',0)}
J=json.load(open(OUT+'/intro.json'));J={k:v for k,v in J.items() if k.startswith('cara/')}
malos=Image.open(A+'../arte/intro/malos.webp').convert('RGBA');M=json.load(open(A+'../arte/intro/malos.json'))
for hoj,D in F.items():
    P=[(c,malos.crop((x,y,x+w,y+h)),px,py) for c,(n,x,y,w,h,px,py) in M.items() if n.split('-')[0]==hoj]
    for i,s in D.items():
        cl=anim(i)['clips']
        for c in dict.fromkeys(s.split()):
            m=re.match(r'(\D+)(\d+)$',c);a,n=m[1],int(m[2])
            if a not in cl:a+=m[2][0];n=int(m[2][1:])
            a,n=OTRA.get(f'{i}/{c}',(a,n))
            if a=='dash' and hoj=='final':N=len(cl[a]['f']);n=n if N>6 else n*N//8 # carreras de seis dibujos
            im,px,py,_,_=cuadro(i,a,n);e=.7 if hoj=='final' and c.startswith('dash') else 1
            P.append((f'{i}/{c}' if e==1 else f'{i}/r{int(m[2])//2}',esc_im(im,e) if e<1 else im,px*e,py*e,e))
    empaqueta(hoj,P,80 if hoj=='final' else 84)
json.dump(J,open(OUT+'/intro.json','w'),separators=(',',':'))
