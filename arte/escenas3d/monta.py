import sys,math,os,subprocess
sys.path.insert(0,'/home/user/intro'); from saca import cuadro,anim
from PIL import Image, ImageDraw
Y0={'losa':40,'losa_corta':40,'pilar':10,'montacargas':370,'viga':335,'andamio':310,'palet':275,'guia':0}
E=.6; Pz={k:Image.open(f'pz_{k}.png') for k in Y0}; ed=Image.open('pz_edificio.png'); red=lambda i,e=E:i.resize((round(i.width*e),round(i.height*e)),1)
R={k:red(v) for k,v in Pz.items()}; Red=red(ed); C=Image.open('ciudad.png').convert('RGBA').resize((2140,1204),1).filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(.9)); C=Image.blend(C,Image.new('RGBA',C.size,(70,38,84,255)),.13)
P0=lambda h:Pz['pilar'].crop((0,0,80,h))
CX,SU=960,905; X=lambda x:CX+x*E; Y=lambda h:SU-h*E   # x y h en px de lámina
def pon(f,k,x,h): i=R[k]; f.alpha_composite(i,(round(X(x)-i.width/2),round(Y(h)-Y0[k]*E))) if -i.width<X(x)-i.width/2 and Y(h)-Y0[k]*E>=0 else f.paste(i,(round(X(x)-i.width/2),round(Y(h)-Y0[k]*E)),i)
memo={}
def cab(f,q,c,u,x,h,m=1,z=.43):
    u=int(u*len(anim(q)['clips'][c]['f']))
    k=(q,c,u,m)
    if k not in memo:
        i,px,py,*_=cuadro(q,c,u); i=i.resize((round(i.width*z),round(i.height*z)),1); px*=z;py*=z
        if m<0: i=i.transpose(Image.FLIP_LEFT_RIGHT); px=i.width-px
        memo[k]=(i,px,py)
    i,px,py=memo[k]; f.paste(i,(round(X(x)-px),round(Y(h)-py)),i)
def quieto():
    f=C.crop((110,40,2030,1120)); cable=ImageDraw.Draw(f)
    for a in range(0,1100,200):
        for s in(-1,1): i=R['guia']; f.paste(i,(round(X(-1010+s*200)-i.width/2),round(Y(a+1200)+.0)-0),i) if 0 else None
    g=R['guia']
    for a in range(-3,8):
        for s in(-1,1): f.paste(g,(round(X(s*200+1240)-g.width/2),round(SU-(a+1)*200*E)),g)
    f.paste(Red,(round(CX-Red.width/2),round(SU-660*E)),Red)
    # plantas fijas: silueta escalonada
    for x,h,l in((-880,300,300),(-420,600,600),(120,600,600),(120,900,300),(-160,900,300)): i=red(P0(l)); f.paste(i,(round(X(x)-i.width/2),round(Y(h)-6)),i)
    pon(f,'losa',-650,300); pon(f,'losa',-150,600); pon(f,'losa_corta',-20,900); return f
def cuadro_t(base,t):
    f=base.copy(); d=ImageDraw.Draw(f); w=2*math.pi/8
    hm=450+450*math.sin(w*t-1.57); xv=560+130*math.sin(w*t); ha=300; xp=-960+110*math.sin(w*t+1); hp=660+70*math.sin(2*w*t)
    d.line([X(xv),0,X(xv),Y(300+315)],fill=(26,16,30),width=5); pon(f,'viga',xv,300)
    d.line([X(xp),0,X(xp),Y(hp+265)],fill=(26,16,30),width=5); pon(f,'palet',xp,hp); pon(f,'montacargas',1240,hm)
    n=lambda v:(t*v)%1
    cab(f,'rodrigo','reposo',n(1),-650,300); cab(f,'charles','reposo',n(1),1240,hm,-1); cab(f,'sammy','reposo',n(1),xp,hp); cab(f,'tono','reposo',n(1),xv,300,-1); cab(f,'jano','reposo',n(1),-20,900); cab(f,'migue','reposo',n(1),-250,0,1); return f,(hm,xv)
if __name__=='__main__':
    b=quieto(); f,_=cuadro_t(b,2.6); f.convert('RGB').save('obra-nueva.png'); FPS=24; os.makedirs('cu',exist_ok=True)
    for i in range(8*FPS): cuadro_t(b,i/FPS)[0].convert('RGB').resize((1280,720),1).save(f'cu/{i:03}.jpg',quality=93)
    v=Image.open('/mnt/project-files/diseno/arenas/obra/lugar-obra.webp').convert('RGB'); a=Image.new('RGB',(1920,1080)); w=Image.open('/mnt/project-files/diseno/arenas/obra/pintado.webp').convert('RGBA').resize((2227,1253)).crop((150,90,2070,1170)); k=Image.open('/mnt/project-files/diseno/arenas/obra/casa.webp').convert('RGBA').resize((1300,975),1); w.alpha_composite(k,(310,400)); a.paste(w.convert('RGB'))
    cab(a,'rodrigo','reposo',0,-300,125); cab(a,'tono','reposo',0,250,125,-1)
    J=Image.new('RGB',(1920,2170),(20,12,24)); J.paste(a,(0,0)); J.paste(f.convert('RGB'),(0,1090)); J.save('antes.jpg',quality=88)
