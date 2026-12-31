import sys,math,os; from PIL import Image
import monta as m; from monta import cab
E=.6; D=Image.open('plaza.png').convert('RGB').resize((2140,1204),1).crop((110,60,2030,1140)).convert('RGBA'); D=Image.blend(D,Image.new('RGBA',D.size,(44,34,92,255)),.26)
P={k:(lambda i:i.resize((round(i.width*E),round(i.height*E)),1))(Image.open(f'pz_s_{k}.png')) for k in('casa','balcon')}
SU=850; m.SU=SU; X,Y=m.X,m.Y
def cap(f,i,x,y): f.alpha_composite(i,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y))))
def cuadro_t(t):
    f=D.copy(); w=2*math.pi/8; h1=290+430*math.sin(w*t-1.57); h2=290+430*math.sin(w*t+1.57)
    l=lambda k,x,h,y0:cap(f,P[k],X(x)-P[k].width/2,Y(h)-y0*E)
    l('balcon',-810,h1,20); l('balcon',810,h2,20); l('casa',0,0,1080); n=lambda v:(t*v)%1
    for q,x,h,s in(('rodrigo',-20,960,1),('charles',810,h2,-1),('tono',-810,h1,1),('sammy',290,720,-1),('jano',-260,720,1),('migue',-190,480,1),('isa',330,240,-1),('luis',-520,0,1),('polonio',480,0,-1)): cab(f,q,'reposo',n(1),x,h,s)
    return f
if __name__=='__main__':
    cuadro_t(2.6).convert('RGB').save('santiago-t.png')
    if 'video' in sys.argv:
        os.makedirs('cus',exist_ok=True)
        for i in range(192): cuadro_t(i/24).convert('RGB').resize((1280,720),1).save(f'cus/{i:03}.jpg',quality=93)
        J=Image.new('RGB',(1280,1440)); J.paste(cuadro_t(0).convert('RGB').resize((1280,720)),(0,0)); J.paste(cuadro_t(4).convert('RGB').resize((1280,720)),(0,720)); J.save('exts.jpg')
