# Un cartel por etapa de la aventura para la pantalla «dónde»: sala/lugar-etapa-<id>.webp, hecho con los dibujos de la propia etapa. python3 arte/lugares.py
import os
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'client', 'assets')
abre = lambda f: Image.open(os.path.join(A, f)).convert('RGBA')
ETAPAS = {'barrio': ('backgrounds/azotea.jpg', '', ['tejas', 'bar', 'kebab']), 'poligono': ('aventura/cielo2.webp', '2', ['nave', 'fabrica', 'camara']),
          'paseo': ('aventura/cielo3.webp', '3', ['hotel', 'chiringuito', 'heladeria']), 'feria': ('aventura/cielo4.webp', '4', ['tombola', 'noria', 'tiro']), 'metro': ('aventura/cielo5.webp', '5', ['maquinas', 'boca', 'tornos']), 'torre': ('aventura/cielo6.webp', '6', ['atico', 'banco', 'torre']),
          'calle': ('backgrounds/azotea.jpg', '', ['azul', 'carnes', 'portal'])}
# Las de calle ancha repiten cielo y horizonte, con otras fachadas
for n, casas in {'poligono': ['fabrica', 'nave', 'camara'], 'paseo': ['chiringuito', 'heladeria', 'hotel'], 'feria': ['noria', 'tombola', 'tiro'], 'metro': ['boca', 'maquinas', 'tornos'], 'torre': ['hall', 'cajeros', 'boveda']}.items(): ETAPAS[n + '2'] = (*ETAPAS[n][:2], casas)
ANCHAS = {'calle': ('7', 230), 'poligono2': ('8', 230), 'paseo2': ('9', 230), 'feria2': ('10', 230), 'metro2': ('11', 230), 'torre2': ('12', 230)}  # calle ancha: su suelo y lo que ocupa de alto
W, H = 1100, 720
def ancho(i, w): return i.resize((w, max(1, round(i.height * w / i.width))), Image.LANCZOS)
for n, (cielo, k, casas) in ETAPAS.items():
    ks, al = ANCHAS.get(n, (k, 110)); S = H - al
    c = abre(cielo); e = max(W / c.width, H / c.height); c = c.resize((round(c.width * e), round(c.height * e)), Image.LANCZOS); L = Image.new('RGBA', (W, H)); L.alpha_composite(c.crop(((c.width - W) // 2, 0, (c.width - W) // 2 + W, H)))
    l = ancho(abre(f'aventura/lejos{k}.webp'), int(W * 1.15)); L.alpha_composite(l.crop((0, 0, W, l.height)), (0, max(0, S - l.height - 40)))
    I = [abre(f'aventura/casa_{q}.webp') for q in casas]; z = .49 if n in ANCHAS else .82; I = [i.resize((round(i.width * z), round(i.height * z)), Image.LANCZOS) for i in I]; x = W // 2 - I[1].width // 2
    for i, px in ((I[0], x - I[0].width + 6), (I[2], x + I[1].width - 6), (I[1], x)):
        if px >= W or px + i.width <= 0: continue
        y = S - i.height; i = i.crop((max(0, -px), max(0, -y), min(i.width, W - px), i.height)); L.alpha_composite(i, (max(0, px), max(0, y)))
    s = abre(f'aventura/suelo{ks}.webp'); s = s.resize((max(1, round(s.width * al / s.height)), al), Image.LANCZOS)
    for px in range(0, W, s.width): L.alpha_composite(s.crop((0, 0, min(s.width, W - px), al)), (px, S))
    L.convert('RGB').save(os.path.join(A, 'sala', f'lugar-etapa-{n}.webp'), quality=84)
# La calle de los bares ya está pintada entera: el cartel es un recorte
b = abre('aventura/barrio-a.webp'); c = abre('aventura/cielo-barrio.webp').resize(b.size); c.alpha_composite(b)
c.crop((560, 0, 2400, 1204)).resize((W, H), Image.LANCZOS).convert('RGB').save(os.path.join(A, 'sala', 'lugar-etapa-calle.webp'), quality=84)
# Los lugares pintados enteros que no llevan jefe
for n, x in {'mercado': 560, 'estadio': 560, 'puerto': 560, 'cerro': 560, 'disco': 560, 'nieve': 560}.items():
    b = abre(f'aventura/{n}-a.webp'); c = abre(f'aventura/cielo-{n}.webp').resize(b.size); c.alpha_composite(b); h = c.height; w = round(h * W / H); x = min(x, c.width - w)
    c.crop((x, 0, x + w, h)).resize((W, H), Image.LANCZOS).convert('RGB').save(os.path.join(A, 'sala', f'lugar-etapa-{n}2.webp'), quality=84)
