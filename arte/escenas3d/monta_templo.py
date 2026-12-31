import sys,math,os; from PIL import Image
import monta as m; from monta import cab
E=.6; D=Image.open('desierto.png').convert('RGB').resize((2140,1204),1); D=D.crop((110,30,2030,1110)).convert('RGBA')
if '--suave' in sys.argv or 1: D=Image.blend(D,Image.new('RGBA',D.size,(232,190,140,255)),.12)
K=Image.open('pz_t_casa.png'); K=K.resize((round(K.width*E),round(K.height*E)),1); L=Image.open('pz_t_losa.png'); L=L.resize((round(L.width*E),round(L.height*E)),1)
SU=905; m.SU=SU; X,Y=m.X,m.Y
def cap(f,i,x,y): f.alpha_composite(i,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y))))
def base(): f=D.copy(); return f
def cuadro_t(t):
    f=D.copy(); w=2*math.pi/8; h1=331+299*math.sin(w*t-1.57); h2=331+299*math.sin(w*t+1.57)
    l=lambda x,h:cap(f,L.crop((0,0,L.width,min(L.height,round(20*E+h*E+30)))),X(x)-L.width/2,Y(h)-20*E)
    l(-1000,h1); l(1000,h2)
    cap(f,K,960-K.width/2,SU-1400*E)
    if '--delante' in sys.argv: l(-1000,h1); l(1000,h2)
    n=lambda v:(t*v)%1
    cab(f,'rodrigo','reposo',n(1),-60,840); cab(f,'charles','reposo',n(1),1000,h2,-1); cab(f,'tono','reposo',n(1),-1000,h1); cab(f,'sammy','reposo',n(1),520,420,-1); cab(f,'jano','reposo',n(1),-330,630); cab(f,'migue','reposo',n(1),-700,210); cab(f,'isa','reposo',n(1),760,0,-1); return f
if __name__=='__main__':
    cuadro_t(2.6).convert('RGB').save('templo-t.png')
    if 'video' in sys.argv:
        os.makedirs('cut',exist_ok=True)
        for i in range(192): cuadro_t(i/24).convert('RGB').resize((1280,720),1).save(f'cut/{i:03}.jpg',quality=93)
        J=Image.new('RGB',(1280,1440)); J.paste(cuadro_t(0).convert('RGB').resize((1280,720)),(0,0)); J.paste(cuadro_t(4).convert('RGB').resize((1280,720)),(0,720)); J.save('ext.jpg')
