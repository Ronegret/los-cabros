"""Los malos de la calle pintados: python3 arte/calle_pintada.py [carpeta con los PNG]
Con carpeta, guarda antes una copia ligera en arte/pintados/calle. Junta todo en cosas7.webp y apunta CALLE en hoja.js.
Ojo: `aventura.py barrio2` pinta los provisionales; pasar este después."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

R = Path(__file__).resolve().parent; SUYOS = R / 'pintados/calle'; KP = 3.6  # KP: píxeles por medida del juego; el doble de lo que se ve en una pantalla corriente
if len(sys.argv) > 1:
    for f in [*Path(sys.argv[1]).glob('*.png'), *Path(sys.argv[1], 'andar').glob('*.png')]:
        if not f.stem.endswith('andar-a'): Image.open(f).convert('RGBA').save(SUYOS / f'{f.stem}.webp', quality=95, method=6)
lee = lambda n: Image.open(SUYOS / f'{n}.webp').convert('RGBA')

# Lo que mide cada uno de pie, y cuánto se encoge al sentarse o agacharse (vienen dibujados más grandes que al andar)
QUIEN = dict(borracho=('borracho', 94 / 528), barra=('hincha', 95 / 520), bombo=('bombo', 107 / 542), ladron=('ladron', 91 / 521), rico=('rico', 96 / 527))
POSE = dict(avisa='aviso', ataca='ataque', dano='golpeado', cansa='cansado')
MENOS = dict(borracho_cansa=.86, barra_cansa=.86, bombo_cansa=.88, ladron_cansa=.72, ladron_avisa=.88, rico_cansa=.77)


def chorro(m):
    k = 4; L = Image.new('RGBA', (m.width * k, m.height * k)); d = ImageDraw.Draw(L)
    def lado(P): return [tuple(k * sum(c * p[j] for c, p in zip(((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3), P)) for j in (0, 1)) for t in np.linspace(0, 1, 40)]
    arriba, abajo = lado([(352, 172), (452, 152), (532, 280), (552, 560)]), lado([(352, 196), (426, 200), (466, 340), (478, 560)])
    forma = arriba + abajo[::-1]; d.line(forma + forma[:2], fill='#241018', width=7 * k * 2, joint='curve'); d.polygon(forma, fill='#9cc23a')
    d.line(lado([(372, 189), (438, 192), (480, 340), (494, 556)]), fill='#6f9426', width=10 * k, joint='curve'); d.line(lado([(376, 176), (456, 168), (518, 300), (536, 552)]), fill='#d3ea84', width=7 * k, joint='curve')
    for x, y, r, c in ((474, 268, 6, '#e88a3a'), (506, 390, 7, '#d8542e'), (514, 490, 6, '#e88a3a')): d.ellipse([k * (x - r - 3), k * (y - r - 3), k * (x + r + 3), k * (y + r + 3)], fill='#241018'); d.ellipse([k * (x - r), k * (y - r), k * (x + r), k * (y + r)], fill=c)
    for x, y, r in ((478, 552, 15), (516, 560, 19), (550, 550, 14)): d.ellipse([k * (x - r - 7), k * (y - r - 7), k * (x + r + 7), k * (y + r + 7)], fill='#241018')
    for x, y, r in ((478, 552, 15), (516, 560, 19), (550, 550, 14)): d.ellipse([k * (x - r), k * (y - r), k * (x + r), k * (y + r)], fill='#9cc23a')
    d.ellipse([k * 336, k * 164, k * 366, k * 202], fill='#241018'); m = m.copy(); m.alpha_composite(L.resize(m.size, Image.LANCZOS)); return m


def tinte(m, gira):  # otro color de carrocería: solo cambia lo rojo
    a = np.asarray(m.convert('RGB').convert('HSV')).astype(int).copy(); rojo = ((a[..., 0] < 14) | (a[..., 0] > 240)) & (a[..., 1] > 120); a[..., 0] = np.where(rojo, (a[..., 0] + gira) % 256, a[..., 0]); a[..., 2] = np.where(rojo, a[..., 2] * .84, a[..., 2])
    o = Image.fromarray(a.astype('uint8'), 'HSV').convert('RGB').convert('RGBA'); o.putalpha(m.getchannel('A')); return o


D = {}  # nombre: (dibujo, escala, punto de apoyo)
for q, (n, e) in QUIEN.items():
    for i in range(8): D[f'{q}_anda{i + 1}'] = (lee(f'{n}-andar-{i}'), e, (312, 563))
    for p, f in POSE.items(): D[f'{q}_{p}'] = (lee(f'{n}-{f}'), e * MENOS.get(f'{q}_{p}', 1), (312, 563))
    if q == 'ladron':
        for i in range(8): D[f'ladron_huye{i + 1}'] = (lee(f'ladron-huye-{i}'), e, (312, 563))
e = QUIEN['borracho'][1]; D['borracho_nausea'] = (lee('borracho-vomita'), e, (312, 563)); D['borracho_vomita'] = (chorro(lee('borracho-vomita')), e, (312, 563))
for a in ('abuela', 'abuelo'):
    for i, p in enumerate(('quieto', 'aviso', 'ataque')): D[f'{a}{i + 1}'] = (lee(f'{a}-{p}'), .163, (372, 676))
for v, gira in enumerate((0, 32, 126)):
    for i in range(3): D[f'coche{v}{i}'] = (tinte(lee(f'coche-{i}'), gira) if gira else lee(f'coche-{i}'), .21, (500, 402))

I = {}
for n, (m, e, (ox, oy)) in D.items():
    k = e * KP; b = m.getchannel('A').point(lambda v: 255 * (v > 8)).getbbox(); b = (max(0, b[0] - 2), max(0, b[1] - 2), min(m.width, b[2] + 2), min(m.height, b[3] + 2))
    q = m.crop(b); q = q.convert('RGBa').resize((round(q.width * k), round(q.height * k)), Image.LANCZOS).convert('RGBA'); I[n] = (q, round((ox - b[0]) * k), round((oy - b[1]) * k))
W = 2560; x = y = al = 0; P = {}; im = Image.new('RGBA', (W, 4096))
for n in sorted(I, key=lambda n: -I[n][0].height):
    q, ox, oy = I[n]
    if x + q.width + 4 > W: x = 0; y += al + 4; al = 0
    im.paste(q, (x, y)); P[n] = [x, y, q.width, q.height, ox, oy]; x += q.width + 4; al = max(al, q.height)
im = im.crop((0, 0, W, y + al + 2)); im.save(R.parent / 'client/assets/aventura/cosas7.webp', quality=90, method=6); print('cosas7', im.size)
H = R.parent / 'client/src/aventura/hoja.js'; L = [l for l in H.read_text().split('\n') if l and not l.startswith(('export const CALLE =', 'export const KP ='))]
# cuánto avanza un ciclo de andar entero, en medidas del juego: así el pie no patina
CICLO = {q: round(px * QUIEN[q][1], 1) for q, px in dict(borracho=273, barra=256, bombo=215, ladron=254, rico=273).items()} | {'huye': round(508 * QUIEN['ladron'][1], 1)}
H.write_text('\n'.join(L + [f'export const KP = {KP}, CICLO = {json.dumps(CICLO, separators=(",", ":"))};', f'export const CALLE = {json.dumps(P, separators=(",", ":"))};']) + '\n'); print(CICLO)
