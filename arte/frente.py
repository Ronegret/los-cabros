# Primer plano de cada etapa: siluetas oscuras que pasan por delante de la calzada, más deprisa que la calle. 800 unidades que se repiten.
from aventura_calle import *
import math
C={};LW,LH=2400,250;A=LH+6
P_=lambda P:pol(P,INK)
O=lambda x,y,a,b=None:pol(elipse(x,y,a,b or a),INK)
def bolardo(x):return P_([(x-15,A),(x-13,120),(x+13,120),(x+15,A)])+O(x,112,19)+P_(rec(x-20,134,40,11))
def cadena(a,b):return ''.join(O(a+(b-a)*t,140+58*4*t*(1-t),6.5,5) for t in np.linspace(.05,.95,24))
def jarra(x,y):return P_(rec(x-13,y-34,26,34))+''.join(O(x+q,y-36,8) for q in(-9,0,9))+f'<path d="M{x+13} {y-27} q15 0 15 10 t-15 10" fill="none" stroke="{INK}" stroke-width="5"/>'
def mesa(x):return O(x,120,92,11)+P_(rec(x-7,120,14,140))+O(x,A,60,16)+jarra(x-34,114)+jarra(x+30,115)+P_([(x-6,112),(x-6,78),(x-2,62),(x-2,48),(x+6,48),(x+6,62),(x+10,78),(x+10,112)])
def silla(x,k=1):return P_(rec(x-30*k-5,60,10,200))+P_([(x-34*k,66),(x-26*k,66),(x-26*k,126),(x-34*k,126)])+P_(rec(min(x-34*k,x+34*k),156,68,14))+P_(rec(x+26*k-5,160,10,100))
def gato(x):return O(x,196,30,40)+O(x+16,146,21,19)+P_([(x+0,140),(x+2,112),(x+16,130)])+P_([(x+18,130),(x+32,112),(x+35,142)])+f'<path d="M{x-24} 222 q-40 -4 -36 -46 q2 -16 14 -14" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'+P_(rec(x-28,200,56,60))
def contenedor(x):return P_([(x-88,A),(x-96,92),(x+96,92),(x+88,A)])+P_([(x-104,92),(x-88,62),(x+88,62),(x+104,92)])+O(x-40,56,30,20)+O(x+6,50,34,24)
def cono(x,h=150):return P_([(x-10,A-h),(x+10,A-h),(x+34,A-14),(x-34,A-14)])+P_(rec(x-50,A-20,100,26))
def ruedas(x,n):return ''.join(P_(cr(rec(x-62+(i%2)*8,A-40*(i+1),124,37),6,True)) for i in range(n))
def bidon(x):return P_(rec(x-48,96,96,170))+P_(rec(x-53,96,106,10))+P_(rec(x-53,150,106,9))+P_(rec(x-53,206,106,9))
def valla(x,w):return P_(rec(x,96,w,9))+P_(rec(x,190,w,9))+''.join(P_(rec(q,82,9,190)) for q in np.arange(x,x+w+1,w/2-4))+''.join(lin(q,100,q+46,192,3.4)+lin(q+46,100,q,192,3.4) for q in np.arange(x,x+w-40,46))
def palet(x):return ''.join(P_(rec(x-90,A-20-i*30,180,14)) for i in range(3))+''.join(P_(rec(x+q,A-90,20,94)) for q in(-90,-10,70))
def mata(x,k=1):return ''.join(P_(cr([(x,A),(x+math.cos(a)*70*k,A-70*k-math.sin(a)*60*k),(x+math.cos(a)*150*k,A-40*k-math.sin(a)*120*k),(x+math.cos(a)*76*k+12,A-50*k-math.sin(a)*56*k),(x+14,A)],8,True)) for a in(.25,.75,1.25,1.8,2.35,2.9))
def sombrilla(x):return P_(rec(x-5,60,10,200))+P_(cr([(x-150,112),(x-96,56),(x,30),(x+96,56),(x+150,112)],10)[:].tolist()+[(x+100,102),(x+50,114),(x,102),(x-50,114),(x-100,102)])+O(x,30,7)
def nevera(x):return P_(rec(x-52,146,104,120))+P_(rec(x-58,128,116,22))+f'<path d="M{x-34} 130 q0 -30 34 -30 t34 30" fill="none" stroke="{INK}" stroke-width="8"/>'
def tabla(x):return P_(cr([(x-26,A+10),(x-34,140),(x-8,34),(x+4,24),(x+16,34),(x+38,140),(x+28,A+10)],10,True))
def globos(x):return ''.join(O(x+a,b,28,33)+P_([(x+a-6,b+40),(x+a+6,b+40),(x+a,b+30)])+lin(x+a,b+36,x+4,A,3) for a,b in((-46,84),(8,46),(58,92)))
def vallaf(x,w):return P_(rec(x,104,w,12))+P_(rec(x,206,w,10))+''.join(P_(rec(q,108,8,100)) for q in np.arange(x,x+w,30))+''.join(P_(rec(q,92,14,180))+O(q+7,86,14) for q in(x-6,x+w-8))
def palomitas(x):return P_([(x-46,120),(x+46,120),(x+34,A),(x-34,A)])+''.join(O(x+a,b,17) for a,b in((-36,114),(-14,104),(10,108),(34,114),(-24,92),(2,84),(24,94)))
def premio(x):return O(x,206,54,60)+O(x,126,44,40)+O(x-34,92,18)+O(x+34,92,18)+O(x-54,190,18,26)+O(x+54,190,18,26)
def monta(n,L,o,f):s='<filter id="s" x="0" y="0" width="100%%" height="100%%"><feFlood flood-color="%s"/><feComposite in2="SourceAlpha" operator="in" result="o"/><feOffset in="SourceAlpha" dx="5" dy="6" result="d"/><feFlood flood-color="%s" flood-opacity=".8"/><feComposite in2="SourceAlpha" operator="in"/><feComposite in2="d" operator="out" result="f"/><feMerge><feMergeNode in="o"/><feMergeNode in="f"/></feMerge></filter><g filter="url(#s)">%s</g>'%(o,f,''.join(L));C[n]=(LW,LH,f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{LW}" height="{LH}">{s}</svg>')
monta('frente1',[bolardo(90),cadena(100,350),bolardo(360),mesa(760),silla(620,-1),silla(910),contenedor(1420),gato(1660),bolardo(1960),cadena(1970,2230),bolardo(2240)],'#120e1e','#8a6a78')
monta('frente2',[cono(100),cono(210,120),valla(420,460),ruedas(1080,4),ruedas(1210,2),bidon(1500),bidon(1612),palet(1960),cono(2180)],'#0f0d1c','#7a5a80')
monta('frente3',[mata(120),f'<g transform="translate(0 60)">{sombrilla(520)}</g>',nevera(720),tabla(1080),tabla(1170),mata(1500,.9),mata(1640,1.1),f'<g transform="translate(0 60)">{sombrilla(2040)}</g>',nevera(2250)],'#1f3a4e','#9adcf0')
monta('frente4',[globos(110),vallaf(300,420),premio(960),premio(1110),palomitas(1440),vallaf(1640,420),globos(2230)],'#150d26','#a860c0')
def maletas(x):return P_(cr(rec(x-44,130,88,140),12,True))+P_(rec(x-24,84,7,50))+P_(rec(x+17,84,7,50))+P_(rec(x-24,80,48,9))+P_(cr(rec(x+58,176,96,94),10,True))+f'<path d="M{x+86} 178 q0 -22 20 -22 t20 22" fill="none" stroke="{INK}" stroke-width="8"/>'
def banco(x):return P_(rec(x,128,300,16))+P_(rec(x,154,300,14))+P_(rec(x-6,190,312,18))+''.join(P_(rec(q,120,12,150)) for q in(x+20,x+144,x+268))
def torno(x):return P_(cr(rec(x-26,96,52,180),8,True))+lin(x+20,150,x+110,150,11)+lin(x+20,150,x+76,214,11)
def monton(x):return ''.join(O(x+(i-(3-j)/2)*52,A-16-j*26,30,15) for j in range(4) for i in range(4-j))
def planta(x):return P_([(x-40,A),(x-50,170),(x+50,170),(x+40,A)])+mata(x,.62)
def poste(x):return P_(rec(x-6,90,12,170))+O(x,84,14)+O(x,A,34,14)
def cinta(a,b):return poste(a)+poste(b)+f'<path d="M{a} 106 Q{(a+b)/2} 176 {b} 106" fill="none" stroke="{INK}" stroke-width="14"/>'
def oficinista(x):return P_(rec(x-64,120,128,16))+P_(rec(x-6,136,12,120))+P_(rec(x-34,56,68,48))+P_(rec(x-8,100,16,22))+O(x,A,50,14)
monta('frente6',[cinta(60,250),monton(520),planta(860),oficinista(1180),cinta(1420,1610),oficinista(1900),monton(2200)],'#1a0f24','#d89a50')
monta('frente5',[bolardo(90),maletas(420),banco(760),bidon(1230),torno(1480),torno(1610),cono(1900,120),maletas(2120)],'#0d1120','#6a86b8')
