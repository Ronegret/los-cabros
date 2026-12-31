"""Los veinticinco malos de las etapas y lo que cruza la calle, dibujados: python3 arte/malos_etapas.py [carpeta con los PNG] [--solo 4,9]
Con carpeta, guarda antes una copia ligera en arte/pintados/etapas. Una hoja por lugar (malos, malos3..6), que se carga con su cosas; malos9 lleva carretilla, coches de choque y ola (originales en arte/pintados/cruces).
Quita de las hojas cosas*.webp los provisionales de esos malos. Ojo: `aventura.py` los vuelve a pintar; pasar este después."""
import json, re, sys
from pathlib import Path
from PIL import Image

R = Path(__file__).resolve().parent; SUYOS = R / 'pintados/etapas'; KM = 3.6; AV = R.parent / 'client/assets/aventura'; SUYOS.mkdir(parents=True, exist_ok=True)
A = sys.argv[1:]; SOLO = A[A.index('--solo') + 1].split(',') if '--solo' in A else None
if A and A[0] != '--solo':
    for f in Path(A[0]).glob('*.png'): Image.open(f).convert('RGBA').save(SUYOS / f'{f.stem}.webp', quality=95, method=6)
# malo: (hoja, alto en medidas del juego, alto en el dibujo, dibujos al andar, lo que avanza una vuelta en píxeles del dibujo)
QUIEN = dict(bombona=('', 74, 415, 5, 260), croqueta=('', 64, 395, 5, 220), rata=('', 74, 445, 5, 290), paloma=('', 44, 305, 2, 0),
             gamba=('3', 74, 445, 5, 300), cangrejo=('3', 58, 311, 4, 190), altavoz=('4', 86, 435, 5, 260), peluche=('4', 86, 450, 5, 300),
             musico=('5', 92, 422, 5, 280), maleta=('5', 54, 310, 4, 220), moneda=('6', 64, 402, 5, 200), corbata=('6', 102, 468, 5, 335),
             portero=('', 126, 459, 4, 219), jamon=('', 112, 426, 4, 200), patinete=('', 86, 458, 2, 0), pulpo=('3', 88, 391, 4, 244), medusa=('3', 70, 366, 4, 0), sandia=('3', 96, 414, 4, 201),
             churro=('4', 88, 478, 4, 171), forzudo=('4', 122, 443, 4, 222), senora=('5', 88, 414, 4, 238), mochila=('5', 122, 462, 4, 211), dron=('6', 52, 229, 2, 0), datafono=('6', 96, 432, 4, 147), hucha=('6', 80, 335, 4, 80))
MEDIO = dict(patinete=300)  # los que no vienen centrados en x=400
POSE = dict(avisa='aviso', ataca='ataque', dano='golpeado', cansa='cansado')
SUELO = dict(gamba_ataca=590, maleta_ataca=590, bombona_ataca=640, paloma=545, paloma_cansa=660, medusa=460, dron=441, jamon_ataca=590, senora_ataca=572, hucha_ataca=601)  # los que ya vienen levantados: el salto lo pone el juego

def recorta(m, e, ox, oy):
    k = e * KM; b = m.getchannel('A').point(lambda v: 255 * (v > 8)).getbbox(); b = (max(0, b[0] - 2), max(0, b[1] - 2), min(m.width, b[2] + 2), min(m.height, b[3] + 2))
    q = m.crop(b); q = q.convert('RGBa').resize((round(q.width * k), round(q.height * k)), Image.LANCZOS).convert('RGBA'); return q, round((ox - b[0]) * k), round((oy - b[1]) * k)

def coloca(I, W):
    x = y = al = 0; P = {}; im = Image.new('RGBA', (W, 4096))
    for n in sorted(I, key=lambda n: -I[n][0].height):
        q, ox, oy = I[n]
        if x + q.width > W: x = 0; y += al + 4; al = 0
        im.paste(q, (x, y)); P[n] = [x, y, q.width, q.height, ox, oy]; x += q.width + 4; al = max(al, q.height)
    return im.crop((0, 0, W, y + al + 2)), P

H = R.parent / 'client/src/aventura/hoja.js'; L = [l for l in H.read_text().split('\n') if l and not l.startswith('export const MALOS') and not l.startswith('export const PASOS')]
SALE = next((json.loads(l[len('export const MALOS = '):-1]) for l in H.read_text().split('\n') if l.startswith('export const MALOS')), {})
# lo que cruza: (dibujo, ancho en medidas del juego); el segundo de cada par, dos píxeles más abajo, hace el traqueteo
CRUCE = dict(toro='carretilla 142', olon='ola 200', auto0='coche-choque-rojo 122', auto1='coche-choque-azul 122', auto2='coche-choque-morado 122', auto3='coche-choque-amarillo 122')
for h in SOLO or ('', '3', '4', '5', '6', '9'):
    I = {}
    for q, (hoja, alto, px, n, _) in QUIEN.items():
        if hoja != h: continue
        for i in range(n): I[f'{q}_anda{i + 1}'] = recorta(Image.open(SUYOS / f'{q}-andar-{i}.webp').convert('RGBA'), alto / px, MEDIO.get(q, 400), SUELO.get(q, 660))
        for p, f in (POSE | ({'bolso': 'bolso'} if q == 'senora' else {})).items(): I[f'{q}_{p}'] = recorta(Image.open(SUYOS / f'{q}-{f}.webp').convert('RGBA'), alto / px, MEDIO.get(q, 400), SUELO.get(f'{q}_{p}', SUELO.get(q, 660)))
    if h == '4': m = Image.open(R / 'pintados/cruces/disco.webp').convert('RGBA'); I['disco'] = recorta(m, 36 / 130, 78, 78)
    if h == '9':
        for n, v in CRUCE.items():
            f, an = v.split(); m = Image.open(R / f'pintados/cruces/{f}.webp').convert('RGBA'); I[n + '0'] = recorta(m, int(an) / m.width, m.width / 2, m.height - 4)
    im, SALE['malos' + h] = coloca(I, 2048); im.save(AV / f'malos{h}.webp', quality=90, method=6); print('malos' + h, im.size)
    if h == '9': SALE['malos9'] |= {n + '1': [*SALE['malos9'][n + '0'][:5], SALE['malos9'][n + '0'][5] - 3] for n in CRUCE}
# fuera los provisionales
VIEJAS = dict(HOJA='cosas', COSTA='cosas3', FERIA='cosas4', METRO='cosas5', TORRE='cosas6', CRUCES='cosas9'); quita = re.compile('^(' + '|'.join(QUIEN) + r')_|^disco$|^(toro|auto\d|olon)\d$')
for i, l in enumerate(L):
    m = re.match(r'export const (\w+) = (\{.*\});$', l)
    if not m or m[1] not in VIEJAS: continue
    P = json.loads(m[2]); queda = {n: v for n, v in P.items() if not quita.match(n)}
    if len(queda) == len(P): continue
    f = AV / f'{VIEJAS[m[1]]}.webp'; a = Image.open(f).convert('RGBA'); im, N = coloca({n: (a.crop((v[0], v[1], v[0] + v[2], v[1] + v[3])), v[4], v[5]) for n, v in queda.items()}, a.width)
    im.save(f, quality=92, method=6); print(f.name, a.size, '->', im.size); L[i] = f'export const {m[1]} = {json.dumps({n: N[n] for n in queda}, separators=(",", ":"))};'
# Cuándo entra cada dibujo en la vuelta (de 0 a 1), medido por el pie que apoya: a partes iguales patinan
REPARTO = {"pulpo": [0, 0.225, 0.45, 0.975], "corbata": [0, 0.08, 0.3, 0.38, 0.46], "musico": [0, 0.08, 0.38, 0.46, 0.54], "peluche": [0, 0.08, 0.42, 0.5, 0.6], "altavoz": [0, 0.08, 0.5, 0.6, 0.68], "gamba": [0, 0.08, 0.38, 0.46, 0.54], "bombona": [0, 0.08, 0.3, 0.38, 0.46], "moneda": [0, 0.08, 0.44, 0.78, 0.88], "rata": [0, 0.1, 0.44, 0.52, 0.76], "croqueta": [0, 0.18, 0.36, 0.54, 0.64],
  "churro": [0, 0.09, 0.335, 0.745], "senora": [0, 0.13, 0.435, 0.755], "portero": [0, 0.055, 0.355, 0.8], "jamon": [0, 0.05, 0.325, 0.7], "datafono": [0, 0.13, 0.38, 0.75], "mochila": [0, 0.09, 0.355, 0.74], "sandia": [0, 0.115, 0.455, 0.84], "forzudo": [0, 0.1, 0.41, 0.81]}
PASOS = {q: [n, round(av * alto / px, 1)] + ([REPARTO[q]] if q in REPARTO else []) for q, (_, alto, px, n, av) in QUIEN.items() if av}
H.write_text('\n'.join(L + [f'export const PASOS = {json.dumps(PASOS, separators=(",", ":"))}; // dibujos al andar y lo que avanza cada vuelta', f'export const MALOS = {json.dumps(SALE, separators=(",", ":"))};']) + '\n'); print(PASOS)
