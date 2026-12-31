import sys; sys.path.insert(0,'/home/user/b3'); from lib3 import *
from tarima_club import mats as mc, anillo; from casona import maceta
src=open('/home/user/b3/calle_neon.py').read(); exec(src[src.index('def icono('):src.index('def letrero(')])
def mats():
    M=mc(); M|={'lad':piedra('lad',(.20,.12,.16),.5,.2,.02,.35,.5),'lad2':piedra('lad2',(.10,.15,.21),.5,.2,.02,.35,.5),'cem':mat('cem',(.24,.25,.32),.8,ruido=.3,esc=1.6,relieve=.4),'cem2':mat('cem2',(.12,.13,.18),.8,ruido=.3,esc=1.6,relieve=.4),'cha':mat('cha',(.10,.22,.27),.5,.3,ruido=.4,esc=2,relieve=.4),'bla':mat('bla',(.66,.72,.80),.6,ruido=.12,esc=3),'pis':mat('pis',(.10,.13,.19),.25,ruido=.35,esc=1.2,relieve=.2),'ven':mat('ven',(.02,.01,0),luz=(1,.50,.14),fl=.72),'ven2':mat('ven2',(.01,.01,.02),luz=(.20,.55,.75),fl=.42),'cri':mat('cri',(.02,.03,.06),.15),'roj':mat('roj',(.70,.05,.06),.6),'cre':mat('cre',(.85,.75,.62),.6),'amr':mat('amr',(.90,.50,.03),.4,ruido=.12),'ver2':mat('ver2',(.01,.02,.01),luz=(.10,.95,.40),fl=.8),'vio':mat('vio',(.01,0,.02),luz=(.50,.16,1),fl=.9)}; return M
def filo(A,x0,x1,z,p,luz,y0=-.3):
    x,w=(x0+x1)/2,x1-x0; A.caja('bla',x,y0+p/2,z-.18,w,p,.18); A.caja('pis',x,y0+p/2+.12,z,w-.2,p-.24,.008); A.caja('cem2',x,y0+.05+p/2,z-.36,w-.1,p,.18)
    if luz: A.barra(luz,(x0+.12,y0+.0,z-.255),(x1-.12,y0+.0,z-.255),.04,8)
def rotulo(B,x,y,z,w,h,k,m,m2):
    global A; A=B; A.caja('con',x,y,z,w,.18,h); A.caja('met',x,y+.05,z-.05,w+.12,.12,h+.1); P=lambda u,v:(x+u,y-.13,z+h/2+v); q=[(-w/2+.1,-h/2+.1),(w/2-.1,-h/2+.1),(w/2-.1,h/2-.1),(-w/2+.1,h/2-.1)]; [A.barra(m,P(*q[i]),P(*q[(i+1)%4]),.03,6) for i in range(4)]; icono(k,m2,P,min(w,h)*.42)
def ventana(A,x,z,w,h,m,y=-.02):
    A.caja('cem2',x,y,z-.08,w+.2,.16,h+.16); A.caja(m,x,y-.05,z,w,.1,h); A.caja('con',x,y-.09,z,.05,.05,h); A.caja('con',x,y-.09,z+h*.62,w,.05,.05); A.caja('bla',x,y-.08,z-.14,w+.3,.22,.07)
def aire(A,x,z,y=-.2): A.caja('cem',x,y,z,.72,.4,.52); A.barra('con',(x-.1,y-.2,z+.26),(x-.1,y-.215,z+.26),.2,14); anillo(A,'cem2',x-.1,y-.22,z+.26,.13,.012,12); A.caja('con',x+.26,y-.2,z+.08,.1,.02,.36)
def casa(A):
    r=random.Random(7)
    for s in(-1,1):
        a,b=sorted((s*1.7,s*11)); filo(A,a,b,0,4.2,'cia' if s<0 else 'mag'); mu='lad' if s<0 else 'lad2'; cx=s*6.35; A.caja(mu,cx,1.75,-10,9.0,3.6,9.64)
        A.caja('cem',cx,-.04,-.62,9.1,.2,.18)
        for f in range(4):
            z=-2.15-f*2.05
            for q in range(6):
                x=cx+(q-2.5)*1.45; ventana(A,x,z,.92,1.12,r.choice(['ven','ven2','cri','cri','ven2']))
                if r.random()<.34 and abs(x-s*2.75)>1.1: aire(A,x+.05,z-.62)
            A.caja('cem',cx,-.03,z-.62,9.1,.12,.08)
        # escalera de incendios y tuberías
        ex=cx+s*2.9
        for f in range(4):
            z=-2.35-f*2.05; A.caja('met',ex,-.35,z,2.3,.6,.06); A.caja('met',ex,-.62,z+.62,2.3,.04,.05); [A.caja('met',ex-1.1+g*.275,-.62,z,.03,.03,.62) for g in range(9)]; g=1 if f%2 else -1; [A.barra('met',(ex-g*.8,y,z),(ex+g*.6,y,z-2.05),.035,5) for y in(-.5,-.25)]; [A.caja('met',ex-g*.8+g*1.4*t/8,-.37,z-2.05*t/8,.22,.26,.03) for t in range(1,8)]
        for u in(.62,.45): A.barra('cem',(s*(1.85+u*.6),-.12,-.6),(s*(1.85+u*.6),-.12,-10),.06,10)
        rotulo(A,s*2.95,-.2,-4.9,1.15,3.1,0,'vio' if s<0 else 'ver2','cia' if s<0 else 'mag') if 0 else None
        for i,k in enumerate((0,4,2) if s<0 else (3,1,5)): rotulo(A,s*2.75,-.25,-2.55-i*1.42,1.25,1.25,k,['mag','vio','cia'][i],['ama','cia','mag'][i])
        # planta de 130: puesto de comida en la azotea
        z1=esc_z(2.6,-.3); a,b=sorted((s*6.8,s*11)); x=(a+b)/2; filo(A,a,b,z1,2.5,'ama' if s<0 else 'ver2')
        A.caja('cha',x,2.0,0,4.0,.9,z1-.36); A.caja('ven',x,1.54,.92,3.5,.04,1.0); A.caja('mad',x,1.0,0,3.7,.7,.86); A.caja('mad2',x,.95,.86,3.9,.9,.08); [A.caja('mad2',x-1.7+i*.31,.63,.06,.26,.05,.74) for i in range(12)]
        for i in range(10): A.cilindro(['ver','roj','oro','cre'][i%4],x-1.4+i*.31,1.35,1.2,.07,.3,8)
        for i in range(4): A.cilindro('cre',x-1.2+i*.8,.8,.94,.11,.12,12,.17)
        A.caja('mad',x,1.4,1.16,3.3,.24,.05); [A.cilindro('met',x+q*1.95,.15,0,.07,z1-.36,10) for q in(-1,1)]
        for i in range(14): u=x-1.96+i*.28; A.cara(('roj' if s<0 else 'azu') if i%2 else 'cre',[(u,.0,z1-.62),(u+.28,.0,z1-.62),(u+.28,.5,z1-.36),(u,.5,z1-.36)]); A.cara(('roj' if s<0 else 'azu') if i%2 else 'cre',[(u,.0,z1-.80),(u+.28,.0,z1-.80),(u+.28,.0,z1-.62),(u,.0,z1-.62)])
        luzp(x,.6,1.7,45,(1,.55,.2),.2); [A.cilindro('cha',x+q,-.02+.35,0,.17,.07,12) or A.cilindro('met',x+q,.33,.07,.03,.42,8) or A.cilindro('roj',x+q,.33,.48,.18,.09,14) for q in(-1.1,0,1.1)]
        # planta de 260: pasarela metálica con rótulo detrás
        z2=esc_z(5.2,-.3); a,b=sorted((s*4.6,s*9.2)); x=(a+b)/2; filo(A,a,b,z2,2.0,'vio' if s<0 else 'mag')
        for u,z in((4.85,0),(8.95,z1)):
            for y in(.1,1.4): A.cilindro('met',s*u,y,z,.08,z2-.36-z,10)
        for q in range(6): A.barra('met',(s*(4.85),.75,q*.8+.05),(s*4.85,1.4,q*.8+.85),.035,5)
        A.barra('met',(s*4.85,.1,z2-1.3),(s*5.9,.1,z2-.4),.05,6); A.barra('met',(s*8.95,.1,z2-1.3),(s*7.9,.1,z2-.4),.05,6)
        rotulo(A,s*5.75,1.6,z1+.35,1.35,1.35,1 if s<0 else 2,'cia','ama'); rotulo(A,s*7.55,1.6,z1+.35,1.9,1.35,4 if s<0 else 3,'mag' if s<0 else 'ver2','cia' if s<0 else 'mag')
        # al fondo: depósito, antena, cajas
        x=s*3.1; [A.barra('met',(x+u*.5,2.6+w*.4,0),(x+u*.42,2.6+w*.35,1.1),.05,6) for u in(-1,1) for w in(-1,1)]; A.cilindro('mad',x,2.6,1.1,.72,1.5,22); [A.cilindro('met',x,2.6,1.25+q*.55,.74,.06,22) for q in range(3)]; A.cilindro('cha',x,2.6,2.6,.80,.55,22,.05)
        x=s*10.6; A.barra('met',(x,1.7,z1),(x,1.7,z1+2.9),.04,6); [A.barra('met',(x-.5+q*.1,1.7,z1+2.7-q*.32),(x+.5-q*.1,1.7,z1+2.7-q*.32),.025,5) for q in range(4)]; A.cilindro('mag',x,1.7,z1+2.9,.07,.12,8)
        aire(A,s*9.9,z1,1.3); maceta(A,s*10.55,1.0,z1,.8); maceta(A,s*2.15,1.2,0,.9)
def taxi(A):   # taxi volador inventado: el techo es lo que se pisa
    filo(A,-1.68,1.68,0,1.7,None); A.prisma('amr',[(-1.5,-.2),(1.5,-.2),(1.5,1.3),(-1.5,1.3)],-.62,-.36); A.caja('cri',0,.5,-.98,2.5,1.45,.38); [A.caja('ven2',x,-.24,-.94,.95,.03,.28) for x in(-.62,.62)]; [A.caja('amr',x,.5,-1.0,.16,1.5,.42) for x in(-1.3,0,1.3)]
    A.caja('amr',0,.5,-1.62,3.9,1.6,.64); A.caja('con',0,.5,-1.76,3.6,1.5,.16); [A.caja('con' if i%2 else 'cre',-1.75+i*.25,-.32,-1.28,.25,.03,.14) for i in range(15)]; A.caja('ama',1.93,.0,-1.36,.08,.3,.2); A.caja('mag',-1.93,.0,-1.36,.08,.3,.2)
    for s in(-1,1): A.barra('con2',(s*1.15,-.38,-1.66),(s*1.15,1.3,-1.66),.34,20); A.cilindro('cia',s*1.15,.0,-2.02,.24,.05,18); A.cilindro('con',s*1.15,.0,-1.98,.30,.2,18)
def placa(A):  # panel de neón con propulsores
    filo(A,-1.6,1.6,0,1.9,'vio'); A.caja('con',0,.6,-.95,2.7,1.0,.6); P=lambda u,v:(u,.03,-.65+v); q=[(-1.2,-.22),(1.2,-.22),(1.2,.22),(-1.2,.22)]; [A.barra('cia',P(*q[i]),P(*q[(i+1)%4]),.03,6) for i in range(4)]; [(A.barra('ama',P(-.7+i*.35,-.12),P(-.56+i*.35,.02),.03,6),A.barra('ama',P(-.56+i*.35,.02),P(-.42+i*.35,-.12),.03,6)) for i in range(4)]
    for s in(-1,1): A.caja('met',s*1.5,.6,-.66,.4,.5,.3); A.cilindro('con2',s*1.5,.5,-1.06,.24,.45,18,.18); A.cilindro('cia',s*1.5,.5,-1.10,.18,.05,16)
P={'n_casa':(casa,2320,1560,700),'n_taxi':(taxi,460,280,40),'n_placa':(placa,420,180,40)}
if __name__=='__main__':
    S=int(sys.argv[2]) if len(sys.argv)>2 else 24; pct=int(sys.argv[3]) if len(sys.argv)>3 else 100
    for k in sys.argv[1].split(','): f,w,h,y=P[k]; pieza(k,f,w,h,y,mats,n=S,mundo=(.36,.42,.78,.95),luz=(40,-46,2.6,(.72,.86,1),1.5),pct=pct)
