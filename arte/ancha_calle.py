# Suelo de la calle ancha: acera, calzada con su línea y bordillo de abajo. 400 unidades que se repiten y 170 de fondo, a 3 px por unidad.
import re
from aventura_calle import pol,rec,lin,forma,elipse,INK
import numpy as np
C={};R=np.random.default_rng(12);w,h=1200,600
def carril():
    s=pol(rec(0,0,w,h),'#565266')+pol(rec(0,0,w,112),'#a89c96')+pol(rec(0,0,w,16),'#8a7e7a')
    for y0,y1,d in((16,62,0),(62,112,38)):
        for x in range(0,w,100):s+=lin(x+d+8,y0,x+d-6,y1,2.2,op=.55)
    s+=lin(0,62,w,62,2.2,op=.5)
    for x,y in((60,84),(410,40),(840,90),(1090,44)):s+=pol(elipse(x,y,22,5,14),'#8f837e',.8)
    s+=pol(rec(0,112,w,22),'#7d7276')+pol(rec(0,134,w,16),INK,.32)
    for x in range(0,w,200):s+=lin(x+70,112,x+70,134,2.4)
    s+=f'<path d="M0 112H{w}M0 134H{w}" stroke="{INK}" stroke-width="3.8"/>'
    # calzada: manchas, parches, línea y alcantarillas
    s+=pol(rec(0,150,w,120),'#4e4a5e',.6)+pol([(180,176),(420,172),(440,232),(160,238)],'#494559')+pol([(760,420),(1010,412),(1040,476),(748,480)],'#494559')
    for _ in range(44):x,y=R.uniform(20,w-90),R.uniform(170,h-60);s+=lin(x,y,x+R.uniform(14,70),y+R.normal(0,2),2,op=.32)
    for x in(60,460,860):s+=pol([(x,330),(x+230,330),(x+218,352),(x-14,352)],'#d8ccb8',.62)
    s+=forma(elipse(650,236,64,15,26),'#35313f',3)+''.join(lin(612+i*15,229,608+i*15,243,2) for i in range(6))
    s+=pol(rec(0,h-62,w,16),'#d8ccb8',.45)+pol(rec(0,h-34,w,34),'#7d7276')+f'<path d="M0 {h-34}H{w}" stroke="{INK}" stroke-width="4"/>'
    for x in range(0,w,200):s+=lin(x+130,h-34,x+126,h,2.4)
    C['suelo7']=(w,h,f'<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{w}" height="{h}">{s}</svg>')
carril()
