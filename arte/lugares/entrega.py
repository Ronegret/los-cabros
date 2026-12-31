import sys,os
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,'/home/user/intro')
from saca import cuadro
D='/mnt/project-files/diseno/arenas/'
L=[('club','Club La Ola','Barcelona'),('santiago','Patio Buena Vista','Santiago'),('isla','La isla del volcán','Playa tropical'),('neon','Callejón de neón','Ciudad futurista'),('obra','La obra en las alturas','Cómic de héroes'),('templo','El templo de arena','Desierto'),('galeon','El galeón','Piratas'),('espacio','Estación a la deriva','Espacio')]
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1,f2=ImageFont.truetype(F,30),ImageFont.truetype(F,20)
Q=[('rodrigo','patada',1),('tono','reposo',0),('charles','dash',2),('jano','remate',1),('isa','patada',1),('sammy','reposo',0)]
S=Image.new('RGB',(1920,4*600),'#1a0b14')
for i,(n,a,b) in enumerate(L):
    p=Image.open(f's/{n}-pintado.png').convert('RGB');k=Image.open(f's/{n}-casa.png').convert('RGBA')
    os.makedirs(D+n,exist_ok=True);p.save(D+n+'/pintado.webp',quality=84,method=6);k.save(D+n+'/casa.webp',quality=88,method=6)
    f=p.convert('RGBA').resize((2227,1253),1).crop((150,90,2070,1170));f.alpha_composite(k.resize((1300,975),1),(310,400))
    f.crop((285,60,1635,1106)).convert('RGB').resize((800,620),1).save(f'{D}{n}/lugar-{n}.webp',quality=84)
    for j,(q,c,u) in enumerate(Q[i%3*2:][:2]):
        m,px,py,*_=cuadro(q,c,u);z=.62;m=m.resize((round(m.width*z),round(m.height*z)),1);f.alpha_composite(m,(int(700+j*430-px*z),int(829-py*z)))
    X,Y=i%2*960+2,i//2*600;S.paste(f.convert('RGB').resize((956,538),1),(X,Y+60));d=ImageDraw.Draw(S);d.text((X+14,Y+14),f'{i+1}. {a}',font=f1,fill='#ffd35c');d.text((X+940,Y+22),b,font=f2,fill='#fff0dc',anchor='ra')
S.save(D+'muestra-8.jpg',quality=88);S.resize((960,1200),1).save('ve.jpg',quality=85)
