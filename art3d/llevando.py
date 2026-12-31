"""Andar con algo en alto: el tronco de «lleva» sobre las piernas de «retro», cosidos por la cintura. CINTURA: fila (lienzo de 720) donde acaba la ropa de arriba en «lleva»."""
import os, glob, numpy as np; from PIL import Image
CINTURA = {'rodrigo': 486, 'charles': 492, 'tono': 483, 'carreno': 482, 'isa': 482, 'migue': 460, 'luis': 478, 'vegano': 498, 'sammy': 437, 'jano': 468, 'polonio': 488, 'peter': 506}
# De negro sobre negro no hay costura que buscar: a mano, el bajo de la chaqueta en «lleva» y en los cuatro dibujos de «atras»
BAJO = {'charles': (497, 480, (498, 492, 498, 500)), 'tono': (481, 464, (497, 487, 486, 485)), 'vegano': (498, 480, (503, 504, 488, 486)), 'sammy': (437, 436, (468, 463, 452, 451))}
LOMO = {'vegano': -14, 'sammy': 2}  # se casan por la espalda, mirando esta fila respecto a la costura: la rodilla alta de delante no cuenta
RODILLA = {'vegano': 26, 'sammy': 24}  # filas por encima de la costura donde se conserva la rodilla que sube
# Palma de la mano de delante en «lleva» (lienzo de 720): ahí se apoya lo que carga
PALMA = {'rodrigo': (486, 307), 'charles': (480, 270), 'tono': (457, 283), 'carreno': (470, 302), 'isa': (448, 288), 'migue': (474, 228), 'luis': (470, 250), 'vegano': (488, 288), 'sammy': (502, 232), 'jano': (501, 290), 'polonio': (506, 247), 'peter': (508, 292)}
# Remiendos a mano donde asoma la camisa de las piernas por debajo de la costura: (color, puntos del lienzo de 720) y al final la línea de fuera
def remienda(o, id_, k, q):
    if (id_, k) != ('luis', 6): return o
    from PIL import ImageDraw
    V = lambda P: [((260 + x / 6.25) * q * 4, (400 + y / 6.25) * q * 4) for x, y in P]; n = o.shape[0]; borra = Image.new('L', (n * 4, n * 4)); ImageDraw.Draw(borra).polygon(V([(225, 345), (312, 345), (296, 400), (290, 480), (225, 480)]), fill=255)
    o = o.copy(); o[..., 3] *= 1 - np.asarray(borra.resize((n, n), Image.BOX)) / 255; C = Image.new('RGBA', (n * 4, n * 4)); d = ImageDraw.Draw(C)
    d.polygon(V([(316, 362), (548, 366), (548, 490), (330, 520), (300, 440)]), fill=(214, 200, 165, 255)); d.polygon(V([(738, 366), (842, 366), (842, 400), (795, 448), (775, 448)]), fill=(214, 200, 165, 255))
    d.polygon(V([(314, 350), (400, 350), (350, 400), (360, 480), (372, 525), (330, 525), (302, 440)]), fill=(158, 134, 124, 255)); d.line(V([(322, 300), (309, 350), (300, 400), (303, 450), (318, 505), (330, 535)]), fill=(20, 12, 16, 255), width=round(2.6 * q * 4), joint='curve')
    c = np.asarray(C.resize((n, n), Image.BOX)).astype('f4'); a = c[..., 3:] / 255; o[..., :3] = o[..., :3] * (1 - a) + c[..., :3] * a / np.maximum(a, .001) * a; o[..., 3] = np.maximum(o[..., 3], c[..., 3]); return o
def borde(A, y, x):  # tramo opaco de esa fila que pasa por x
    v = A[y, :, 3] > 128; a = b = x
    while v[a - 1]: a -= 1
    while v[b + 1]: b += 1
    return a, b
def polonio(T, R, q):
    # Lleva el portátil bajo el brazo en estas piernas: se queda solo el pantalón y se le pone encima la ropa de «lleva», casada por el pico de la camiseta blanca
    import cv2; from PIL import ImageDraw; n = T.shape[0]
    def pico(A):
        m = (A[..., :3].min(-1) > 185) & (A[..., 3] > 200); m[:round(400 * q)] = 0; _, L, S, _ = cv2.connectedComponentsWithStats(m.astype('u1')); y, x = np.nonzero(L == 1 + S[1:, 4].argmax()); y0 = y.max() - round(4 * q); return x[y >= y0 - round(6 * q)].max(), y.max()
    def vaquero(A):
        M = A[..., :3].max(-1); m = (A[..., 2] - A[..., 0] > 9) & (M < 100) & (A[..., 3] > 60); _, L, S, _ = cv2.connectedComponentsWithStats(m.astype('u1')); return L == 1 + S[1:, 4].argmax()
    (xt, yt), (xr, yr) = pico(T), pico(R); dx, dy = xr - xt, yr - yt; U = np.roll(T, (dy, dx), (0, 1)); v = vaquero(R); fin = yr + round(24 * q)
    piel = (R[..., 0] - R[..., 2] > 45) & (R[..., 0] > 120) & (R[..., 3] > 128); piel[:, xr:] = 0; piel[fin + round(20 * q):] = 0; fin = max(fin, np.nonzero(piel.any(1))[0].max() + round(3 * q))
    gordo = cv2.dilate(v.astype('u1'), np.ones((round(5 * q) | 1,) * 2)) > 0; o = R.copy(); arriba = np.arange(n)[:, None] < fin; o[arriba & ~(gordo & (R[..., :3].max(-1) < 100))] = 0; izq = lambda y: np.nonzero(v[y])[0][0] - round(2 * q)
    for y in range(yr + round(6 * q), fin + round(16 * q)): o[y, :max(izq(y), 0)] = 0  # nada del portátil por fuera de la pierna
    e = izq(fin + round(2 * q)); e2 = izq(fin + round(14 * q)); tela = (U[..., 3] > 60) & ~vaquero(U); tela[yr + round(22 * q):] = 0; hx = np.nonzero(tela[yr - round(6 * q)])[0][0] + round(9 * q)
    hx = max(min(hx, e + round(6 * q)), e - round(16 * q)); g = 4; C = Image.new('RGBA', (n * g, n * g)); d = ImageDraw.Draw(C); V = lambda P: [(x * g, y * g) for x, y in P]; yh = yr - round(10 * q)
    d.polygon(V([(hx, yh), (xr, yh), (xr, yr + 4), (xr - 20 * q, fin + 3 * q), (e + 1, fin + 3 * q)]), fill=(35, 41, 66, 255)); d.polygon(V([(hx, yh), (hx + 8 * q, yh), (e + 8 * q, fin + 3 * q), (e + 1, fin + 3 * q)]), fill=(26, 29, 52, 255)); d.line(V([(hx, yh), (e + .8 * q, fin + 2 * q), (e2 + .8 * q, fin + 14 * q)]), fill=(14, 12, 20, 255), width=round(1.7 * q * g), joint='curve')
    c = np.asarray(C.resize((n, n), Image.BOX)).astype('f4'); a = o[..., 3:] / 255; a = np.where(arriba[..., None] & (o[..., :3].max(-1, keepdims=True) < 34) & (np.arange(n)[None, :, None] < e + 14 * q), 0, a); o[..., :3] = o[..., :3] * a + c[..., :3] * (1 - a); o[..., 3:] = np.maximum(a * 255, c[..., 3:])
    k = U.copy(); w = vaquero(U); w[:yr - round(12 * q)] = 0; _, L = cv2.connectedComponents((~w & (U[..., 3] > 0) & (np.arange(n)[:, None] < yr + round(14 * q))).astype('u1')); m = (L == L[yr - round(60 * q), xr - round(8 * q)]).astype('u1'); z = np.ones((round(5 * q) | 1,) * 2); z = cv2.morphologyEx(m, cv2.MORPH_OPEN, z); z[:yr - round(14 * q)] = m[:yr - round(14 * q)]; k[z == 0] = 0
    a = k[..., 3:] / 255; o[..., :3] = o[..., :3] * (1 - a) + k[..., :3] * a; o[..., 3:] = np.maximum(o[..., 3:], k[..., 3:]); return o, dx, dy
# Ciclo dibujado (carga/carga_00..07, las piernas de paso_00..07 con los brazos arriba, y carga_quieto, parado). Lo de abajo solo sirve a quien no lo tenga
def palma(im):  # palma de delante (lienzo de 720) y, desde ella, el centro entre las dos manos, donde va lo grande
    a = np.array(im.convert('RGBA'))[..., 3] > 128; q = a.shape[0] / 720; xs = np.nonzero(a[:round(380 * q)].any(0))[0] / q; l, r = xs[0], xs[-1]; alto = lambda c: np.median([np.argmax(a[:, round((c + d) * q)]) for d in range(-4, 5)]) / q
    x, y = r - 17, alto(r - 17); return x, y + 2.5, (l + r) / 2 - x, (alto(l + 17) - y) / 2 + 6
def carga(dib, sale, id_, clips, meta, encaja):
    F = [f'{dib}/carga/carga_{k:02d}.png' for k in range(8)]
    if 'ph' not in clips.get('anda', {}) or not all(map(os.path.exists, F)): return False
    j = 0; ph = []; n = lambda f: encaja(Image.open(f)); W = n(F[0]).width / 720; x, y, cx, cy = palma(n(F[0])); m = [float(x * W), float(y * W)]
    for k in range(8): ph.append(clips['anda']['ph'][j]); j += 1 + os.path.exists(f'{dib}/paso/paso_{k:02d}m{(k + 1) % 8:02d}.png')
    assert j == len(clips['anda']['ph']), 'carga y anda no van a juego'
    for f in glob.glob(f'{sale}/retro_??.png'): os.remove(f)
    for k in [k for k in meta if k.startswith('retro_')]: del meta[k]
    clips.pop('retro', None)
    for k, f in enumerate(F): n(f).save(f'{sale}/llevanda_{k:02d}.png'); meta[f'llevanda_{k:02d}'] = m
    Q = f'{dib}/carga/carga_quieto.png'; n(Q if os.path.exists(Q) else F[0]).save(f'{sale}/lleva_00.png'); meta['lleva_00'] = m; T = f'{dib}/mas/tira_i0.png'; meta['tira_00'] = [float(v * W) for v in (palma(n(T))[:2] if os.path.exists(T) else PALMA[id_])]; cen = [round(float(cx * W)), round(float(cy * W))]; clips['lleva']['cen'] = cen
    clips['llevanda'] = dict(n=8, p=None, d=.55, l=1, z=clips['anda']['z'], ph=ph, cen=cen, ad=1); print('llevanda dibujada', ph); return True
def mas(dib, sale, clips, meta, ref, encaja):
    # Dibujos propios para un golpe que usaba los de otro: mas/<golpe>_i0.png (prepara), _a0 (pega), _r0 (recoge); puede haber _i1, _a1... Si falta alguna de las tres partes, se queda como estaba
    F = {}
    for f in sorted(glob.glob(f'{dib}/mas/*_[iar][0-9].png')): c, k = os.path.basename(f)[:-4].rsplit('_', 1); F.setdefault(c, {}).setdefault(k[0], []).append(f)
    for c, P in F.items():
        if len(P) < 3: print('mas: faltan partes de', c); continue
        for f in glob.glob(f'{sale}/{c}_??.png'): os.remove(f)
        for k in [k for k in meta if k.rsplit('_', 1)[0] == c]: del meta[k]
        L = P['i'] + P['a'] + P['r']
        for j, f in enumerate(L): encaja(Image.open(f)).save(f'{sale}/{c}_{j:02d}.png'); meta[f'{c}_{j:02d}'] = ref
        clips[c] = {**clips.get(c, dict(d=.4, l=0)), 'n': len(L), 'p': (len(P['i']), len(P['a']), len(P['r']))}; print('mas:', c, len(L))
def cose(sale, id_, clips, meta):
    n = clips.get('retro', {}).get('n'); f = f'{sale}/lleva_00.png'
    if not n or id_ not in CINTURA or not os.path.exists(f): return
    T = np.array(Image.open(f).convert('RGBA')).astype('f4'); q = T.shape[0] / 720; c = round(CINTURA[id_] * q); b = round(9 * q); P = lambda a: np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3:]])
    if id_ == 'vegano': F = T[487:, 390:]; F[(F[..., :3].min(-1) > 130) & (F[..., 3] > 60), :3] = (56, 122, 190)  # el arranque de las rayas del pantalón, que en estas piernas no van
    for k in range(n):
        R = np.array(Image.open(f'{sale}/retro_{k:02d}.png').convert('RGBA')).astype('f4'); t = P(T[c - b:c + b]); mejor = None
        if id_ == 'polonio':
            o, dx, dy = polonio(T, R, q); Image.fromarray(o.clip(0, 255).astype('u1')).save(f'{sale}/llevanda_{k:02d}.png'); meta[f'llevanda_{k:02d}'] = [float(PALMA[id_][0] * q + dx), float(PALMA[id_][1] * q + dy)]; os.remove(f'{sale}/retro_{k:02d}.png'); del meta[f'retro_{k:02d}']; continue
        if id_ in BAJO:
            c, y1, L = BAJO[id_]; h = k / n * 4; i = int(h); yr = round(L[i] + (L[(i + 1) % 4] - L[i]) * (h - i)); m = lambda A, y: int(np.median(np.nonzero(A[y, :, 3] > 128)[0]))
            a, z = borde(T, y1, m(T, y1)); fy = yr + LOMO.get(id_, -14); u, w = borde(R, fy, m(R, fy)); mejor = (0, u - a if id_ in LOMO else round((u + w - a - z) / 2), yr - c); T = T.copy(); T[y1:c + 2, :a - 1] = 0; T[y1:c + 2, z + 2:] = 0
        else:
         for dy in range(round(-20 * q), round(20 * q) + 1, 1):  # cuánto se mueve el tronco para caer sobre estas piernas
             r = P(R[c + dy - b:c + dy + b]); 
             for dx in range(round(-90 * q), round(60 * q) + 1, 2):
                 e = np.abs(np.roll(t, dx, 1) - r).mean() + abs(dy) * .03
                 if mejor is None or e < mejor[0]: mejor = (e, dx, dy)
        e, dx, dy = mejor; U = np.roll(T, (dy, dx), (0, 1)); y = c + dy; o = R.copy(); o[:y] = U[:y]
        if id_ in RODILLA: h = RODILLA[id_]; V = R[y - h:y].copy(); V[:, :z + dx - 3] = 0
        if id_ in RODILLA and id_ == 'sammy':  # el codo rojo baja hasta ahí: solo vale el pantalón
            import cv2; q_ = ((V[..., :3].max(-1) < 95) & (V[..., 3] > 60)).astype('u1'); _, L_ = cv2.connectedComponents(q_); v_ = np.unique(L_[-1][q_[-1] > 0]); V[~np.isin(L_, v_)] = 0
        if id_ in RODILLA: f = V[..., 3:] / 255 * (1 - o[y - h:y, :, 3:] / 255); O = o[y - h:y]; O[..., :3] = O[..., :3] * (1 - f) + V[..., :3] * f; O[..., 3:] = np.maximum(O[..., 3:], V[..., 3:] * (f > 0))
        for j in range(3): w = (j + 1) / 4; o[y - 1 + j] = U[y - 1 + j] * (1 - w) + R[y - 1 + j] * w if id_ not in RODILLA else np.where((U[y - 1 + j, :, 3:] > 128) & (R[y - 1 + j, :, 3:] > 128), U[y - 1 + j] * (1 - w) + R[y - 1 + j] * w, np.where(R[y - 1 + j, :, 3:] > U[y - 1 + j, :, 3:], R[y - 1 + j], U[y - 1 + j]))
        o = remienda(o, id_, k, q); Image.fromarray(o.clip(0, 255).astype('u1')).save(f'{sale}/llevanda_{k:02d}.png'); meta[f'llevanda_{k:02d}'] = [PALMA[id_][0] * q + dx, PALMA[id_][1] * q + dy]; os.remove(f'{sale}/retro_{k:02d}.png'); del meta[f'retro_{k:02d}']; print('llevanda', k, dx, dy, round(float(e), 1))
    for k in list(meta):
        if k in ('lleva_00', 'tira_00'): meta[k] = [v * q for v in PALMA[id_]]
    clips['llevanda'] = clips.pop('retro')  # andar hacia atrás es el andar de siempre al revés: así ningún pie resbala
