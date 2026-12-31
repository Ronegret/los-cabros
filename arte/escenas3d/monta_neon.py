import sys,math,os; from PIL import Image
import monta as m; from monta import cab
E=.6; D=Image.open('calle_neon.png').convert('RGB').resize((2140,1204),1).crop((110,60,2030,1140)).convert('RGBA'); D=Image.blend(D,Image.new('RGBA',D.size,(22,34,66,255)),.36)
P={k:(lambda i:i.resize((round(i.width*E),round(i.height*E)),1))(Image.open(f'pz_n_{k}.png')) for k in('casa','taxi','placa')}
SU=810; m.SU=SU; X,Y=m.X,m.Y
def cap(f,i,x,y): f.alpha_composite(i,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y))))
def cuadro_t(t):
    f=D.copy(); w=2*math.pi/8; h=680+180*math.sin(w*t-1.57); g=280*math.sin(w*t)
    l=lambda k,x,h,y0:cap(f,P[k],X(x)-P[k].width/2,Y(h)-y0*E)
    l('casa',0,0,700); l('taxi',g,260,40); l('placa',0,h,40); n=lambda v:(t*v)%1
    for q,x,hh,s in(('rodrigo',0,h,1),('charles',g,260,-1),('tono',-700,520,1),('sammy',700,520,-1),('jano',-1000,260,1),('migue',-420,0,1),('isa',1020,260,-1),('luis',400,0,-1)): cab(f,q,'reposo',n(1),x,hh,s)
    return f
if __name__=='__main__':
    cuadro_t(2.6).convert('RGB').save('neon-t.png')
    if 'video' in sys.argv:
        os.makedirs('cun',exist_ok=True)
        for i in range(192): cuadro_t(i/24).convert('RGB').resize((1280,720),1).save(f'cun/{i:03}.jpg',quality=93)
        J=Image.new('RGB',(1280,1440)); J.paste(cuadro_t(0).convert('RGB').resize((1280,720)),(0,0)); J.paste(cuadro_t(4).convert('RGB').resize((1280,720)),(0,720)); J.save('extn.jpg')
