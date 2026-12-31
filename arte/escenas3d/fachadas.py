# Fachadas: color, luz de ventanas y relieve. 8 huecos x 8 plantas, 3,2 m cada uno
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, random, sys
N=8; Q=192; S=N*Q
def mancha(s,esc,a):
    r=np.random.default_rng(s); m=np.zeros((S,S))
    for k,w in((esc,1),(esc*2,.5),(esc*4,.3),(esc*8,.2)):
        i=Image.fromarray((r.random((k,k))*255).astype('uint8')); i2=Image.new('L',(k*3,k*3))
        for x in range(3):
            for y in range(3): i2.paste(i,(x*k,y*k))
        m+=np.asarray(i2.resize((S*3,S*3),Image.BICUBIC).crop((S,S,2*S,2*S)),float)/255*w
    return (m/2-.5)*a
def hoja(nombre,pared,tipo,sem,luz=.35):
    random.seed(sem); c=Image.new('RGB',(S,S),pared); e=Image.new('RGB',(S,S)); h=Image.new('L',(S,S),128); C,E,H=map(ImageDraw.Draw,(c,e,h))
    t=lambda k,f:tuple(int(max(0,min(255,v*f))) for v in k)
    if tipo=='ladrillo':
        for j in range(0,S,12):
            for i in range(-24,S,24): C.rectangle([i+(j//12%2)*12,j,i+(j//12%2)*12+22,j+10],fill=t(pared,random.uniform(.82,1.12))); H.line([i+(j//12%2)*12+23,j,i+(j//12%2)*12+23,j+11],fill=100)
            H.line([0,j+11,S,j+11],fill=100)
    for j in range(N):
        y=j*Q
        if tipo in('piso','ladrillo'): C.rectangle([0,y+Q-14,S,y+Q-4],fill=t(pared,1.18)); C.rectangle([0,y+Q-4,S,y+Q],fill=t(pared,.55)); H.rectangle([0,y+Q-14,S,y+Q-4],fill=190)
        for i in range(N):
            x=i*Q; on=random.random()<luz; col=random.choice([(255,196,110),(255,214,150),(255,176,90),(210,226,255)]); f=random.uniform(.35,1)
            if tipo=='vidrio': a=[x+4,y+8,x+Q-4,y+Q-26]; C.rectangle([x,y,x+Q,y+Q],fill=t(pared,.8)); C.rectangle([x,y+Q-26,x+Q,y+Q],fill=t(pared,.55))
            elif tipo=='flats': a=[x+16,y+34,x+Q-16,y+Q-52]
            else: a=[x+50,y+30,x+Q-50,y+Q-22]
            if tipo!='vidrio': C.rectangle([a[0]-10,a[1]-10,a[2]+10,a[3]+8],fill=t(pared,1.22)); H.rectangle([a[0]-10,a[1]-10,a[2]+10,a[3]+8],fill=170); C.rectangle([a[0]-16,a[3]+6,a[2]+16,a[3]+16],fill=t(pared,1.3)); H.rectangle([a[0]-16,a[3]+6,a[2]+16,a[3]+16],fill=235); C.rectangle([a[0]-16,a[3]+16,a[2]+16,a[3]+24],fill=t(pared,.6))
            H.rectangle(a,fill=40); g=random.uniform(.7,1.25)
            for v in range(a[1],a[3]): C.line([a[0],v,a[2],v],fill=t((44,62,86),g*(1.5-.8*(v-a[1])/(a[3]-a[1]))))
            C.rectangle([a[0],a[1],a[2],a[1]+9],fill=(16,20,34))
            if on:
                E.rectangle(a,fill=t(col,f)); C.rectangle(a,fill=t(col,.8))
                if random.random()<.6: w=(a[2]-a[0])//random.choice([3,4]); k=t(random.choice([(190,120,80),(230,200,160),(120,90,110)]),f); [ (E.rectangle([u,a[1],u+w,a[3]],fill=t(k,.75)),C.rectangle([u,a[1],u+w,a[3]],fill=k)) for u in (a[0],a[2]-w) ]
                if random.random()<.25: u=random.randint(a[0]+20,a[2]-30); E.ellipse([u,a[3]-74,u+22,a[3]-50],fill=(30,18,14)); E.rectangle([u-8,a[3]-50,u+30,a[3]],fill=(30,18,14))
            elif random.random()<.4 and tipo!='vidrio':
                b=a[1]+int((a[3]-a[1])*random.choice([.35,.6,1])); k=random.choice([(92,112,96),(130,92,70),(150,140,126),(84,100,120)])
                for v in range(a[1],b,7): C.rectangle([a[0],v,a[2],v+5],fill=t(k,1)); C.line([a[0],v+6,a[2],v+6],fill=t(k,.55)); H.rectangle([a[0],v,a[2],v+5],fill=120)
            mx=(a[0]+a[2])//2; fr=(38,40,52) if tipo=='vidrio' else (214,206,196)
            for u in ([mx] if tipo!='flats' else [a[0]+(a[2]-a[0])*k//4 for k in(1,2,3)]): C.rectangle([u-4,a[1],u+4,a[3]],fill=fr); E.rectangle([u-4,a[1],u+4,a[3]],fill=0); H.rectangle([u-4,a[1],u+4,a[3]],fill=90)
            if tipo!='vidrio': C.rectangle([a[0],a[1],a[2],a[3]],outline=fr,width=6)
            if tipo=='piso' and (i+j*3+sem)%4<2:
                b=[x+26,a[3]-58,x+Q-26,a[3]+18]; C.rectangle([b[0]-4,b[3]-4,b[2]+4,b[3]+12],fill=t(pared,1.25)); C.rectangle([b[0]-4,b[3]+12,b[2]+4,b[3]+22],fill=t(pared,.5)); H.rectangle([b[0]-4,b[1],b[2]+4,b[3]+12],fill=225)
                for u in range(b[0],b[2]+1,10): C.line([u,b[1],u,b[3]],fill=(26,24,34),width=3); E.line([u,b[1],u,b[3]],fill=0,width=3)
                C.rectangle([b[0]-2,b[1]-5,b[2]+2,b[1]],fill=(26,24,34)); E.rectangle([b[0]-2,b[1]-5,b[2]+2,b[1]],fill=0)
                if random.random()<.5:
                    for u in range(b[0]+4,b[2]-14,16): C.ellipse([u,b[1]-16,u+20,b[1]+8],fill=random.choice([(70,120,72),(92,146,80),(196,84,92)])); E.ellipse([u,b[1]-16,u+20,b[1]+8],fill=0)
            if tipo in('flats','ladrillo') and random.random()<.22: b=[x+Q-44,a[3]+22,x+Q-6,a[3]+46]; C.rectangle(b,fill=(206,206,204)); C.ellipse([b[0]+6,b[1]+3,b[0]+24,b[3]-3],fill=(90,92,98)); H.rectangle(b,fill=250)
    A=np.asarray(c,float); m=mancha(sem,4,60)+mancha(sem+9,24,26); A=np.clip(A+m[...,None],0,255); Image.fromarray(A.astype('uint8')).save(f'tex/{nombre}_c.png'); e.save(f'tex/{nombre}_e.png'); h.filter(ImageFilter.GaussianBlur(1.2)).save(f'tex/{nombre}_h.png')
T=[('p1',(206,160,120),'piso',1),('p2',(188,120,104),'piso',2),('p3',(214,190,156),'piso',3),('p4',(150,140,158),'piso',4),('l1',(150,78,62),'ladrillo',5),('l2',(170,112,82),'ladrillo',6),('f1',(168,164,166),'flats',7),('f2',(196,176,150),'flats',8),('v1',(70,92,120),'vidrio',9),('v2',(104,92,120),'vidrio',10)]
if __name__=='__main__':
    for a in T: hoja(*a)
