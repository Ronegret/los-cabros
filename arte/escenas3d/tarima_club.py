import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *
import templo; from casona import cinta, maceta; from islas import palma, mats as mi
def mats():
    M=mi(); M|={'bla':mat('bla',(.80,.66,.56),.7,ruido=.12,esc=3),'pis':mat('pis',(.20,.09,.20),.35,ruido=.2,esc=2),'neg':mat('neg',(.055,.035,.085),.55,ruido=.25,esc=3,relieve=.2),'neg2':mat('neg2',(.11,.06,.16),.6,ruido=.2,esc=3),'con':mat('con',(.025,.02,.04),.45),'con2':mat('con2',(.17,.13,.24),.35,ruido=.15,esc=4),'met':mat('met',(.28,.24,.36),.35,.6,ruido=.2,esc=3),'mag':mat('mag',(.02,0,.01),luz=(1,.03,.36),fl=.95),'cia':mat('cia',(0,.01,.02),luz=(.02,.62,.95),fl=.9),'ama':mat('ama',(.02,.01,0),luz=(1,.55,.05),fl=.95),'osc':mat('osc',(.03,.02,.05),.7),'bom':mat('bom',(.9,.7,.4),luz=(1,.60,.14),fl=1.1),'mad':mat('mad',(.24,.10,.045),.75,ruido=.4,esc=3,relieve=.5),'mac':mat('mac',(.50,.17,.07),.85,ruido=.2,esc=3)}
    for i,c in enumerate(((.8,.07,.07),(.9,.55,.06),(.04,.5,.48),(.8,.15,.45),(.85,.78,.65))): M[f'b{i}']=mat(f'b{i}',c,.7)
    return M
def anillo(A,m,x,y,z,r,g=.035,n=28):
    for i in range(n): a,b=i*2*math.pi/n,(i+1)*2*math.pi/n; A.barra(m,(x+math.cos(a)*r,y,z+math.sin(a)*r),(x+math.cos(b)*r,y,z+math.sin(b)*r),g,5)
def cono(A,x,y,z,r,luz):
    A.barra('con2',(x,y+.05,z),(x,y-.07,z),r,26); A.barra('con',(x,y,z),(x,y-.085,z),r*.84,26); anillo(A,luz,x,y-.09,z,r*.88,.03); [anillo(A,'con2',x,y-.09,z,r*q,.014) for q in(.66,.5)]; A.barra('con2',(x,y,z),(x,y-.15,z),r*.34,16,r*.22)
def caja_alt(A,x,y,z,w,h,k=0):
    A.caja('neg',x,y+.9,z,w-.05,1.8,h-.04); [A.caja('met',x+s*(w/2-.1),y-.01,z+q,.16,.08,.16) for s in(-1,1) for q in(.04,h-.24)]; A.caja('neg2',x,y,z+.1,w-.36,.06,h-.24)
    r=min(w*.36,h*.29); cono(A,x,y-.03,z+h*.36,r,'mag' if k%2 else 'cia'); [cono(A,x+s*w*.22,y-.03,z+h*.80,min(w*.13,h*.12),'ama') for s in(-1,1)]
def filo(A,x0,x1,z,p,luz):  # el canto claro es lo que se pisa
    x,w=(x0+x1)/2,x1-x0; A.caja('bla',x,-.3+p/2,z-.18,w,p,.18); A.caja('pis',x,-.3+p/2+.14,z,w-.2,p-.24,.008); A.caja(luz,x,-.27+p/2,z-.27,w-.12,p,.09)
def casa(A):
    W=10.8; filo(A,-W,W,0,4.6,'mag')
    # pista de baldosas de luz, muy tenue para no confundir
    for i in range(12):
        for j in range(3): A.caja(['neg2','con2','pis'][(i*2+j)%3],-5.5+i*1.0,.55+j*1.1,.008,.94,1.0,.01)
    z1,z2=esc_z(2.3,-.3),esc_z(4.6,-.3)
    for s in(-1,1):
        for q in range(3): caja_alt(A,s*(6.8+q*1.6),.02,.0,1.6,z1-.27,q)
        a,b=sorted((s*6,s*W)); filo(A,a,b,z1,2.6,'cia'); caja_alt(A,s*9.6,.02,z1,2.4,z2-z1-.27,1); a,b=sorted((s*8.4,s*W)); filo(A,a,b,z2,2.4,'mag')
        # torre de focos detrás de los altavoces, y foco robot
        x=s*5.4
        for a in(-.22,.22):
            for y in(2.9,3.3): A.barra('met',(x+a,y,0),(x+a,y,6.2),.045,6)
        for q in range(10): A.barra('met',(x-.22,2.9,q*.62),(x+.22,2.9,q*.62+.62),.028,5); A.barra('met',(x+.22,2.9,q*.62),(x-.22,2.9,q*.62+.62),.028,5)
        A.barra('con',(x,3.0,6.5),(x-s*.35,2.6,6.15),.24,12); A.barra('ama',(x-s*.35,2.6,6.15),(x-s*.37,2.57,6.13),.2,12); luzp(x-s*.6,1.6,5.6,60,(1,.3,.55) if s<0 else (.25,.7,1),.3)
        A.barra('con',(x,3.0,4.3),(x-s*.35,2.6,4.0),.2,12); A.barra('mag' if s<0 else 'cia',(x-s*.35,2.6,4.0),(x-s*.37,2.57,3.98),.165,12)
        palma(A,s*11.35,3.6,0,5.6,3+s,s*.05); maceta(A,s*7.4,1.2,z1,.9)
        for q,c in enumerate(('ver','oro','ver')): A.cilindro(c,s*(7.9+.17*q),1.1,z1,.06,.24,8); A.cilindro(c,s*(7.9+.17*q),1.1,z1+.24,.025,.12,6)
    # barandilla de luces al fondo
    A.barra('met',(-5.1,3.1,1.0),(5.1,3.1,1.0),.05,8); A.barra('met',(-5.1,3.1,.5),(5.1,3.1,.5),.03,6); [A.cilindro('met',-5+i*1.25,3.1,0,.045,1.0,8) for i in range(9)]; cinta(A,-5.0,5.0,.98,3.03,.32,.12)
    # frente: pantalla de ecualizador entre pilares, y vigas abajo
    A.caja('neg',0,1.9,-10,2*W-.5,3.8,9.7); A.caja('bla',0,-.06,-.55,2*W-.4,.12,.1); A.caja('met',0,-.05,-3.25,2*W-.4,.2,.16); r=random.Random(5)
    for i in range(7):
        x=(i-3)*3.0; A.caja('con',x,-.03,-3.0,2.66,.08,2.3); A.caja('met',x-1.5,-.06,-10,.26,.22,9.4)
        if i==6: A.caja('met',x+1.5,-.06,-10,.26,.22,9.4)
        for b in range(9):
            h=int(2+6*abs(math.sin(i*1.7+b*.75))*r.uniform(.6,1))
            for q in range(h): A.caja('cia' if q<3 else 'mag' if q<6 else 'ama',x-1.12+b*.28,-.09,-2.88+q*.25,.2,.03,.17)
        for f in range(2): caja_alt(A,x,-.02,-5.9-f*2.62,2.6,2.55,i+f)
def cabina(A):
    filo(A,-1.84,1.84,0,2.3,'ama'); A.caja('neg',0,.85,-.48,3.4,2.0,.2)
    # mesa del pinchadiscos, al fondo
    A.caja('neg',0,1.35,0,2.3,.55,.86); A.caja('neg2',0,1.06,.1,2.1,.04,.66); [A.caja(['cia','mag'][i%2],-.9+i*.2,1.03,.16,.13,.03,.1+.42*abs(math.sin(i*1.1))) for i in range(10)]; A.caja('bla',0,1.3,.86,2.5,.7,.07)
    for s in(-1,1): A.cilindro('con',s*.72,1.3,.93,.3,.05,20); A.cilindro('bla',s*.72,1.3,.98,.1,.02,14); 
    A.caja('met',0,1.3,.93,.62,.45,.09); [A.cilindro('ama',-.2+i*.13,1.15,1.02,.03,.03,8) for i in range(4)]
    # gato hidráulico
    A.cilindro('met',0,.75,-7.4,.34,6.9,20); [A.cilindro('con2',0,.75,-.9-q*1.35,.42,.2,20) for q in range(5)]; A.caja('cia',0,.36,-7.2,.1,.08,6.6)
    for q in range(5): z=-.55-q*1.35; [A.barra('ama' if q<0 else 'met',(-s*1.35,.55,z),(s*1.35,.55,z-1.35),.075,8) for s in(-1,1)]; [A.barra('con2',(s*1.35,.62,z),(s*1.35,.45,z),.13,12) for s in(-1,1)]
def dron(A):
    filo(A,-1.24,1.24,0,1.9,'cia'); A.caja('neg',0,.6,-.52,1.9,1.3,.26); A.caja('neg2',0,-.08,-.48,1.5,.04,.18); [A.barra('cia',(s*.3,-.02,-.39),(s*.3,-.12,-.39),.075,12) for s in(-1,1)]
    for s in(-1,1):
        A.barra('met',(s*.8,.5,-.4),(s*1.75,.5,-.52),.07,8); A.cilindro('con',s*1.75,.5,-.68,.15,.3,12); A.cilindro('mag' if s<0 else 'ama',s*1.75,.5,-.72,.09,.05,10)
        for t in(.35,2.7): A.cara('bla',[(s*1.75,.5,-.35),(s*1.75+math.cos(t)*.52,.5-math.sin(t)*.35-.08,-.35),(s*1.75+math.cos(t)*.52,.5-math.sin(t)*.35+.08,-.33)])
        anillo(A,'con2',s*1.75,.5,-.52,.0001,.001)
        for i in range(24): a,b=i*math.pi/12,(i+1)*math.pi/12; A.barra('con2',(s*1.75+math.cos(a)*.56,.5+math.sin(a)*.5,-.42),(s*1.75+math.cos(b)*.56,.5+math.sin(b)*.5,-.42),.045,6)
P={'c_casa':(casa,2860,1700,820),'c_cabina':(cabina,440,960,200),'c_dron':(dron,500,150,30)}
if __name__=='__main__':
    S=int(sys.argv[2]) if len(sys.argv)>2 else 24; pct=int(sys.argv[3]) if len(sys.argv)>3 else 100
    for k in sys.argv[1].split(','): f,w,h,y=P[k]; pieza(k,f,w,h,y,mats,n=S,mundo=(.62,.42,.70,.95),luz=(36,-48,3.6,(1,.62,.42),1.5),pct=pct)
