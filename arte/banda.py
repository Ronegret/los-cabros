"""Flaites y pijos: python3 arte/banda.py [carpeta con los PNG]
Con carpeta, guarda antes una copia ligera en arte/pintados/banda. Hace una hoja por malo, banda_<id>.webp (así cada calle carga solo los suyos), y apunta BANDA y ANDA en hoja.js."""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

R = Path(__file__).resolve().parent; SUYOS = R / 'pintados/banda'; KP = 3.6; E = .192  # E: de píxeles del dibujo a medidas del juego
if len(sys.argv) > 1:
    C = Path(sys.argv[1])
    for f in [*C.glob('*.png'), *(C / 'andar').glob('*.png')]: Image.open(f).convert('RGBA').save(SUYOS / f'{f.stem}.webp', quality=95, method=6)
    (SUYOS / 'avanza.json').write_text((C / 'avanza.json').read_text())
AV = json.loads((SUYOS / 'avanza.json').read_text())
GRUPO = {q: [q] for q in ('maton', 'cadena', 'jefa', 'petardos', 'cogotero', 'heredero', 'guardaespaldas', 'pituca', 'esquiador', 'capitan')}
POSE = {'aviso': 'avisa', 'ataque': 'ataca', 'golpeado': 'dano', 'cansado': 'cansa'}  # los demás se quedan con su nombre
S = 4 * KP  # las cosas pequeñas se pintan a cuatro veces y se reducen


def trazo(w, h, pinta):  # w, h: medidas del juego
    m = Image.new('RGBA', (round(w * S), round(h * S))); d = ImageDraw.Draw(m); pinta(d, S); m = m.resize((round(w * KP), round(h * KP)), Image.LANCZOS); return m, m.width // 2, m.height // 2


T = '#1c0d10'
def cartucho(d, s, c1, c2, c3):
    d.rounded_rectangle([1 * s, 3 * s, 21 * s, 12 * s], 2.4 * s, fill=T); d.rounded_rectangle([2.4 * s, 4.4 * s, 19.6 * s, 10.6 * s], 1.4 * s, fill=c1); d.rectangle([3 * s, 8.6 * s, 19 * s, 10.4 * s], fill=c2); d.rectangle([3.6 * s, 5.2 * s, 18.4 * s, 6.4 * s], fill=c3)
    for x in (6, 14.5): d.rectangle([x * s, 4.4 * s, (x + 1.8) * s, 10.6 * s], fill='#ffcd46')
def petardo(d, s):
    d.line([(20 * s, 7.5 * s), (24 * s, 5 * s), (27 * s, 6 * s)], fill=T, width=round(1.8 * s), joint='curve'); cartucho(d, s, '#e8322a', '#a81a22', '#ff8a6a')
    for r, c in ((4.2, '#ff7a1e'), (2.9, '#ffcd46'), (1.5, '#fffbe8')): d.regular_polygon((28 * s, 6 * s, r * s), 5, 18, fill=c)
def bengala(d, s):
    for (a, b, r), c in (((12, 9, 11), '#ff3a1e'), ((14, 9, 9), '#ff8a1e'), ((17, 9, 6.4), '#ffd23a'), ((19, 9, 3.6), '#fffbe8')):
        d.polygon([(0.12 * a * s, b * s), (a * s, (b - r * .78) * s), ((a + r) * s, b * s), (a * s, (b + r * .78) * s)], fill=c); d.ellipse([(a - r * .5) * s, (b - r * .78) * s, (a + r) * s, (b + r * .78) * s], fill=c)
def golf(d, s):
    d.ellipse([0, 0, 13 * s, 13 * s], fill=T); d.ellipse([1.3 * s, 1.3 * s, 11.7 * s, 11.7 * s], fill='#cfd6e4'); d.ellipse([1.6 * s, 1.4 * s, 10.6 * s, 10.2 * s], fill='#ffffff')
    for x, y in ((4.2, 4), (6.8, 3.4), (5.4, 6.2), (8.2, 5.6), (3.4, 6.8), (7, 8.4), (9.4, 7.8)): d.ellipse([(x - .55) * s, (y - .55) * s, (x + .55) * s, (y + .55) * s], fill='#aab4c8')
def corcho(d, s):
    d.rounded_rectangle([0, 3 * s, 12 * s, 11 * s], 2 * s, fill=T); d.rounded_rectangle([10 * s, 1 * s, 18 * s, 13 * s], 3 * s, fill=T); d.rounded_rectangle([1.3 * s, 4.3 * s, 12 * s, 9.7 * s], 1.2 * s, fill='#d79a5a'); d.rounded_rectangle([11.3 * s, 2.3 * s, 16.7 * s, 11.7 * s], 2.2 * s, fill='#eab878'); d.rectangle([2 * s, 8 * s, 11 * s, 9.6 * s], fill='#b0763c')
    for x, y in ((4, 6), (7.5, 5.4), (13.5, 5), (14.6, 8.4)): d.ellipse([(x - .6) * s, (y - .6) * s, (x + .6) * s, (y + .6) * s], fill='#94602e')
def espuma(d, s):
    B = [(12, 13, 9), (24, 9, 9), (38, 8, 10), (52, 10, 9.4), (62, 14, 8), (52, 18, 8), (38, 19, 9), (23, 18, 8)]
    for g, c, k in ((1.5, T, 1), (0, '#e9dcb4', 1), (-1.6, '#fffdf4', .94)):
        for x, y, r in B: d.ellipse([(x + 2 - (r + g)) * s, (y + 1 - (r + g) * .7 * k) * s, (x + 2 + (r + g)) * s, (y + 1 + (r + g) * .7 * k) * s], fill=c)
        d.ellipse([(14 - g) * s, (7 - g) * s, (64 + g) * s, (20 + g) * s], fill=c)
    for x, y, r in ((20, 11, 2.6), (33, 15, 3.4), (45, 9, 2.4), (55, 15, 2.8), (39, 8, 1.6), (28, 7, 1.7)): d.ellipse([(x - r) * s, (y - r * .7) * s, (x + r) * s, (y + r * .7) * s], outline='#d9bf78', width=round(.7 * s))
COSAS = dict(petardos=dict(petardo=trazo(34, 15, petardo), bengala=trazo(29, 18, bengala)), heredero=dict(bola=trazo(13.4, 13.4, golf)), capitan=dict(corcho=trazo(18.4, 14, corcho), espuma=trazo(76, 28, espuma)))

SALE = {}; ANDA = {}
for g, L in GRUPO.items():
    I = dict(COSAS.get(g, {}))
    for q in L:
        F = sorted(SUYOS.glob(f'{q}-*.webp'))
        for f in F:
            p = f.stem[len(q) + 1:]; n = f'{q}_anda{int(p[6:]) + 1}' if p.startswith('andar-') else f"{q}_{POSE.get(p, p.replace('-', ''))}"; m = Image.open(f).convert('RGBA'); k = E * KP
            b = m.getchannel('A').point(lambda v: 255 * (v > 8)).getbbox(); b = (max(0, b[0] - 2), max(0, b[1] - 2), min(m.width, b[2] + 2), min(m.height, b[3] + 2)); c = m.crop(b).convert('RGBa'); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS).convert('RGBA'); I[n] = (c, round((m.width / 2 - b[0]) * k), round((563 - b[1]) * k))
        if F: A = AV[q]; t = sum(A); ANDA[q] = [8, round(t * E, 1), [round(sum(A[:i]) / t, 3) for i in range(8)]]
    x = y = al = 0; P = {}; im = Image.new('RGBA', (2048, 6000))
    for n in sorted(I, key=lambda n: -I[n][0].height):
        c, ox, oy = I[n]
        if x + c.width + 4 > 2048: x = 0; y += al + 4; al = 0
        im.paste(c, (x, y)); P[n] = [x, y, c.width, c.height, ox, oy]; x += c.width + 4; al = max(al, c.height)
    im = im.crop((0, 0, max(q[0] + q[2] for q in P.values()) + 2, y + al + 2)); assert im.height <= 4096, (g, im.height); im.save(R.parent / f'client/assets/aventura/banda_{g}.webp', quality=88, method=6); SALE[f'banda_{g}'] = P; print(g, im.size, len(P))
H = R.parent / 'client/src/aventura/hoja.js'; L = [l for l in H.read_text().split('\n') if l and not l.startswith(('export const BANDA =', 'export const ANDA ='))]
H.write_text('\n'.join(L + [f'export const ANDA = {json.dumps(ANDA, separators=(",", ":"))};', f'export const BANDA = {json.dumps(SALE, separators=(",", ":"))};']) + '\n'); print(ANDA)
