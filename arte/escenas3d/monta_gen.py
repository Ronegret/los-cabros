"""monta_gen.py <config.json> [video]: fondo + casa + piezas moviles + cabros"""
import sys,math,os,json; from PIL import Image
import monta as m; from monta import cab
c=json.load(open(sys.argv[1])); E=.6; I=c['id']; D=Image.open(c['fondo']).convert('RGB').resize((2140,1204),1).crop((110,60,2030,1140)).convert('RGBA'); v=c['velo']; D=Image.blend(D,Image.new('RGBA',D.size,(*v[:3],255)),v[3])
P={k:(lambda i:i.resize((round(i.width*E),round(i.height*E)),1))(Image.open(f)) for k,f in {'casa':c['casa'],**c['piezas']}.items()}; SU=c['suelo']; m.SU=SU; X,Y=m.X,m.Y
def cap(f,i,x,y): f.alpha_composite(i,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y)))) if x<1920 and y<1080 and x+i.width>0 and y+i.height>0 else None
def pos(o,t):
    s=math.sin(2*math.pi*t/8+o.get('fase',-1.57)); return [2*(a+(b-a)*(s+1)/2) for a,b in(o['x'],o['y'])]
def cuadro_t(t):
    f=D.copy()
    def pon(o): x,h=pos(o,t); i=P[o['p']]; i=i.crop((0,0,i.width,min(i.height,round((o['fila']+h+o['recorta'])*E)))) if 'recorta' in o else i; cap(f,i,X(x)-i.width/2,Y(h)-o['fila']*E)
    [pon(o) for o in c['mueve'] if o.get('detras')]; cap(f,P['casa'],960-P['casa'].width/2,SU-c['fila']*E); [pon(o) for o in c['mueve'] if not o.get('detras')]
    for q,x,h,s in c['cabros']:
        if isinstance(x,str): x,h=pos(c['mueve'][int(x)],t)
        else: x,h=2*x,2*h
        cab(f,q,'reposo',t%1,x,h,s)
    return f
if __name__=='__main__':
    cuadro_t(2.6).convert('RGB').save(f'{I}-t.png')
    if 'video' in sys.argv:
        os.makedirs('cu_'+I,exist_ok=True)
        for i in range(192): cuadro_t(i/24).convert('RGB').resize((1280,720),1).save(f'cu_{I}/{i:03}.jpg',quality=93)
        J=Image.new('RGB',(1280,1440)); J.paste(cuadro_t(0).convert('RGB').resize((1280,720)),(0,0)); J.paste(cuadro_t(4).convert('RGB').resize((1280,720)),(0,720)); J.save(f'ext_{I}.jpg')
