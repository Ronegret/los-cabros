import sys,math,os; from PIL import Image
import monta as m; from monta import cab
E=.6; D=Image.open('playa.png').convert('RGB').resize((2140,1204),1).crop((110,60,2030,1140)).convert('RGBA'); D=Image.blend(D,Image.new('RGBA',D.size,(206,120,130,255)),.14)
P={k:(lambda i:i.resize((round(i.width*E),round(i.height*E)),1))(Image.open(f'pz_c_{k}.png')) for k in('casa','cabina','dron')}
SU=800; m.SU=SU; X,Y=m.X,m.Y
def cap(f,i,x,y): f.alpha_composite(i,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y))))
def cuadro_t(t):
    f=D.copy(); w=2*math.pi/8; h=352+308*math.sin(w*t-1.57); g=540+160*math.sin(w*t)
    l=lambda k,x,h,y0,al=None:cap(f,P[k] if al is None else P[k].crop((0,0,P[k].width,min(P[k].height,round(al*E)))),X(x)-P[k].width/2,Y(h)-y0*E)
    l('casa',0,0,820); l('cabina',0,h,200,200+h+20); l('dron',-g,690,30); l('dron',g,690,30); n=lambda v:(t*v)%1
    for q,x,hh,s in(('rodrigo',-110,h,1),('charles',760,230,-1),('tono',-g,690,1),('sammy',g,690,-1),('jano',-960,460,1),('migue',-420,0,1),('isa',960,460,-1),('luis',380,0,-1),('polonio',-720,230,1)): cab(f,q,'reposo',n(1),x,hh,s)
    return f
if __name__=='__main__':
    cuadro_t(2.6).convert('RGB').save('club-t.png')
    if 'video' in sys.argv:
        os.makedirs('cuc',exist_ok=True)
        for i in range(192): cuadro_t(i/24).convert('RGB').resize((1280,720),1).save(f'cuc/{i:03}.jpg',quality=93)
        J=Image.new('RGB',(1280,1440)); J.paste(cuadro_t(0).convert('RGB').resize((1280,720)),(0,0)); J.paste(cuadro_t(4).convert('RGB').resize((1280,720)),(0,720)); J.save('extc.jpg')
