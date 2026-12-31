# Miniaturas de los escenarios: menú del duelo (mini.webp, 360x203) y sala (out/sala/lugar-<id>.webp, 800x620). python3 mini.py [playanoche ...]
import sys,os;from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../client/assets/lucha/');S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out/sala/');os.makedirs(S,exist_ok=True)
for n in sys.argv[1:] or ['bar','playa','feria','club','santiago','playanoche','terraza','neones','rio','isla']:
    P=lambda k:Image.open(f'{R}{n}/{k}.webp').convert('RGBA');F=Image.new('RGBA',(3280,1845));CA={'terraza':(('cielo',0),('monte',700),('fondo',780),('cerca',880)),'playa':(('cielo',0),('lejos',908),('fondo',132)),'rio':(('cielo',0),('lejos',776),('fondo',132)),'isla':(('cielo',0),('lejos',896),('fondo',132)),'playanoche':(('cielo',0),('lejos',664),('fondo',132)),'feria':(('cielo',0),('lejos',290),('fondo',833)),'neones':(('cielo',0),('lejos',450),('fondo',324)),'santiago':(('cielo',0),('monte',700),('lejos',780),('fondo',760)),'club':(('fondo',640),),'bar':(('fondo',640),)}[n] # las mismas alturas que capas en bar.js
    for k,y in CA:i=P(k);F.alpha_composite(i.resize((3280,i.height*3280//i.width),1),(0,y))
    for i,x in enumerate((60,460,860,1160,1560,1960,2360,2660,3060)):
        if x=={'playa':1560,'bar':1960,'club':1560,'playanoche':1560,'neones':1560}.get(n):continue
        j=P('jamon-'+'abc'[i%3]);F.alpha_composite(j,(max(0,x-j.width//2),962))
    F.alpha_composite(P('publico-1'),(0,1040));F.alpha_composite(P('barra'),(0,1228));F=F.convert('RGB')
    F.crop((840,640,2440,1542)).resize((360,203),1).save(f'{R}{n}/mini.webp',quality=80,method=6);F.crop((1000,640,2280,1632)).resize((800,620),1).save(f'{S}lugar-{n}.webp',quality=82,method=6)
