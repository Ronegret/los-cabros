import sys,math,os; from PIL import Image
import monta as m; from monta import cab
E=.6; D=Image.open('isla.png').convert('RGB').resize((2140,1204),1).crop((110,60,2030,1140)).convert('RGBA'); D=Image.blend(D,Image.new('RGBA',D.size,(190,220,235,255)),.18)
P={k:(lambda i:i.resize((round(i.width*E),round(i.height*E)),1))(Image.open(f'pz_i_{k}.png')) for k in('casa','geiser','globo')}
SU=760; m.SU=SU; X,Y=m.X,m.Y
def cap(f,i,x,y): f.alpha_composite(i,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y))))
def cuadro_t(t):
    f=D.copy(); w=2*math.pi/8; h1=70+190*math.sin(w*t-1.57); h2=70+190*math.sin(w*t+1.57); g=660*math.sin(w*t+.6)
    l=lambda k,x,h,y0:cap(f,P[k],X(x)-P[k].width/2,Y(h)-y0*E)
    l('geiser',-630,h1,20); l('geiser',630,h2,20); l('casa',0,0,660); l('globo',g,580,640)
    n=lambda v:(t*v)%1
    for q,x,h,s in(('rodrigo',-40,300,1),('charles',630,h2,-1),('tono',-630,h1,1),('sammy',g,580,-1),('jano',-1040,260,1),('migue',-330,0,1),('isa',1130,0,-1),('luis',330,0,-1)): cab(f,q,'reposo',n(1),x,h,s)
    return f
if __name__=='__main__':
    cuadro_t(2.6).convert('RGB').save('isla-t.png')
    if 'video' in sys.argv:
        os.makedirs('cui',exist_ok=True)
        for i in range(192): cuadro_t(i/24).convert('RGB').resize((1280,720),1).save(f'cui/{i:03}.jpg',quality=93)
        J=Image.new('RGB',(1280,1440)); J.paste(cuadro_t(0).convert('RGB').resize((1280,720)),(0,0)); J.paste(cuadro_t(4).convert('RGB').resize((1280,720)),(0,720)); J.save('exti.jpg')
