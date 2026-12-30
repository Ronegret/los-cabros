"""Fotogramas dibujados a mano (o con un generador) en lugar de los del esqueleto 3D.

  python3 dibujados.py guias <id> <fotogramas 3D> <salida>             siluetas y posturas de referencia, con la lista de lo que hace falta
  python3 dibujados.py encaja <id> <fotogramas 3D> <dibujos> <salida>  reduce los dibujos al tamaño de la hoja y deja una carpeta lista para empaqueta.py

Cada dibujo se llama como su guía (jab_01.png), con fondo transparente y mirando a la derecha. Las reglas del combate no miran el
dibujo: cajas y tiempos salen de shared/lucha/golpes.js, así que un clip puede tener los fotogramas que haga falta.
Un clip se cambia solo si están todos sus dibujos; los demás siguen con los del 3D.
"""
import json, glob, os, sys, cv2, numpy as np
from PIL import Image, ImageDraw
import animaciones as A, lucha

# De cada clip, qué posturas del 3D se dibujan. En los golpes van por tramos: preparar | dar | recoger
CLAVES = {
    'reposo': [0, 3, 6, 9], 'anda': [0, 2, 4, 5, 7, 9], 'dash': [0, 1, 3, 4, 5, 7], 'atras': [0], 'cubre': [1], 'cubregolpe': [0, 2], 'cubrebajo': [0],
    'salto': [0, 3, 5, 7], 'aterriza': [0, 2], 'doble': [0, 2, 3, 4, 5, 7], 'impulso': [1], 'dano': [0, 2], 'danobajo': [0, 2], 'vuela': [0, 2, 3, 5], 'tirado': [1],
    'levanta': [0, 1, 2, 4], 'mareo': [0, 2, 4, 6], 'trago': [0, 2, 4, 7], 'carga': [0, 2], 'suelta': [0, 2, 5], 'embiste': [1], 'golpe': [0, 2, 5], 'golpeup': [0, 3, 5],
    'puno': [0, 2, 4], 'victoria': [0, 3, 6, 9], 'burla': [0, 4, 9, 13, 17],
    'jab': '0|1|3', 'gancho': '0|2|5', 'barrido': '0|2|5', 'lanza': '0|2|5', 'directo': '0|2|4', 'aire1': '0|1|3', 'aire2': '1|2|4', 'aire3': '0|3|6', 'agarre': '0|1 2 3|5',
    'patada': '0|2|3', 'patadafrontal': '1|3|4', 'patadagiro': '1 2|4|5', 'agachado': [0, 1], 'punobajo': '0|2|3', 'patadabaja': '0|2|3', 'rueda': [0, 1, 3, 5, 6], 'deslizada': '0|2|4', 'hombro': '0|3|4',
    'airepuno': '0|2|3', 'picado': '0|2|3', 'dosmanos': '1|3|4', 'dospies': '0 1|3|4', 'cabezazo': '0|2|3', 'lanzalata': '0|2|3',
    'pesazo': '0 2|3 5|7', 'lanzapesa': '0 2|4|7', 'balanceo': '0|3 5 7|10', 'arranque': '0|2 4|6', 'plomo': '0|3|6',
    'barrigazo': '0 2|4|7', 'pausa': '0 2|3|6', 'machaca': '0|2 4 7|11', 'panzazo': '1|3|7'}

N = 720
def claves(c):
    v = CLAVES[c]
    if isinstance(v, list): return v, None
    t = [[int(i) for i in q.split()] for q in v.split('|')]; return sum(t, []), tuple(map(len, t))

def alfa(im): return np.array(im.convert('RGBA'))[..., 3] > 40
def caja(m): ys, xs = np.nonzero(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def guias(src, sale):
    os.makedirs(sale, exist_ok=True); L = 1440; fichas = []; lista = {}
    for c in A.CLIPS:
        if c not in CLAVES: print('sin claves:', c); continue
        K, p = claves(c); lista[c] = dict(dibujos=[f'{c}_{i:02d}' for i in K], segundos=A.CLIPS[c][1], bucle=bool(A.CLIPS[c][2]), **({'preparar_dar_recoger': p} if p else {}))
        for i in K:
            k = f'{c}_{i:02d}'; im = Image.open(f'{src}/{k}.png').convert('RGBA'); g = Image.new('RGBA', (L, L), '#8a8f8a'); g.alpha_composite(im.resize((L, L), Image.LANCZOS)); g.convert('RGB').save(f'{sale}/{k}.png'); fichas.append((k, g))
    json.dump(dict(lienzo=L, alto_de_pie=700, suelo_y=1258, centro_x=720, mira='derecha', clips=lista), open(f'{sale}/lista.json', 'w'), indent=1, ensure_ascii=False)
    n = 12; T = 200; H = Image.new('RGB', (n * T, -(-len(fichas) // n) * (T + 16)), '#8a8f8a'); D = ImageDraw.Draw(H)
    for j, (k, g) in enumerate(fichas): x, y = j % n * T, j // n * (T + 16); H.paste(g.convert('RGB').resize((T, T)), (x, y)); D.text((x + 6, y + T), k, fill='#1a0508')
    H.save(f'{sale}/hoja.jpg', quality=88); print(len(fichas), 'dibujos,', len(lista), 'clips')

def encaja(im, dx=0, dy=0):
    """El lienzo de los dibujos y el del 3D son el mismo a otro tamaño: solo se reduce, igual para todos, y así nada salta entre fotogramas"""
    pre = np.array(im.convert('RGBA')).astype('f4'); pre[..., :3] *= pre[..., 3:] / 255; r = cv2.resize(pre, (N, N), interpolation=cv2.INTER_AREA)  # premultiplicado: sin halo del fondo
    r[..., :3] = r[..., :3] * 255 / np.maximum(r[..., 3:], 1); r[r[..., 3] < 6] = 0; q = N / im.width; return Image.fromarray(np.roll(r.clip(0, 255).astype('u1'), (round(dy * q), round(dx * q)), (0, 1)))

if __name__ == '__main__':
    que, id_, src = sys.argv[1:4]; lucha.instala(id_)
    if que == 'guias': guias(src, sys.argv[4]); sys.exit()
    dib, sale = sys.argv[4:6]; os.makedirs(sale, exist_ok=True); meta = {}; [meta.update(json.load(open(f))) for f in glob.glob(f'{src}/meta*.json')]; nuevo = {}; clips = {}
    ajuste = json.load(open(f'{dib}/ajustes.json')) if os.path.exists(f'{dib}/ajustes.json') else {}  # {"directo_02": [dx, dy]} en píxeles del dibujo
    for f in glob.glob(f'{sale}/*'): os.remove(f)
    for c, (n, *_r) in A.CLIPS.items():
        K, p = claves(c) if c in CLAVES else (list(range(n)), None); F = [f'{dib}/{c}_{i:02d}.png' for i in K]; hay = [os.path.exists(f) for f in F]
        if c not in CLAVES or not all(hay):
            if any(hay): print(f'{c}: faltan', [os.path.basename(f) for f, h in zip(F, hay) if not h])
            for i in range(n): os.symlink(os.path.abspath(f'{src}/{c}_{i:02d}.png'), f'{sale}/{c}_{i:02d}.png'); nuevo[f'{c}_{i:02d}'] = meta[f'{c}_{i:02d}']
            continue
        for j, (i, f) in enumerate(zip(K, F)):
            im = Image.open(f)
            if alfa(im).mean() > .9: sys.exit(f'{f}: no tiene el fondo transparente')
            k = f'{c}_{i:02d}'; dx, dy = ajuste.get(k, (0, 0)); o = encaja(im, dx, dy); o.save(f'{sale}/{c}_{j:02d}.png'); nuevo[f'{c}_{j:02d}'] = meta[k]
            g = caja(alfa(Image.open(f'{src}/{k}.png'))); d = caja(alfa(o)); print(k, 'guía', *g, '| dibujo', *d)
        clips[c] = dict(n=len(K), p=p)
    json.dump(nuevo, open(f'{sale}/meta0.json', 'w')); json.dump(clips, open(f'{sale}/clips.json', 'w'))
