"""Medidas de Rodrigo en cómic (rodrigo-comic.glb, 3 unidades de alto, mira a +X): articulaciones, cara y colores de su dibujo aprobado."""
from escultor import V
J = {'pelvis': V(-.08, 0, 1.10), 'pecho': V(-.07, 0, 1.45), 'cabeza': V(-.08, 0, 2.20)}
for k, s in (('C', -1), ('L', 1)):
    J |= {'brazo' + k: V(-.09, s * .43, 1.96), 'antebrazo' + k: V(-.13, s * .565, 1.47), 'mano' + k: V(.03, s * .67, 1.11), 'muslo' + k: V(-.09, s * .20, 1.04), 'pierna' + k: V(-.09, s * .275, .60), 'pie' + k: V(-.16, s * .335, .22)}
CABEZA = 1.0; MANO = 1.18; PINTADA = True; GIRO = -27; NEUTRA = {'normal', 'decidido'}; DZ = -.06; DB = -.17; BAJO = .70
OJO = dict(y=.12, z=2.622, r=.060, hondo=.043); CEJA = dict(y=.12, z=2.70, sy=.085, sz=.042); BOCA = dict(z=2.35, ancho=.088, bisagra=(-.06, 2.45), fondo=.16, dientes=.222)
MARCO = (.225, .275, 2.13, 2.165, 2.84, 2.90)
LINEA = [(.70, .468), (.90, .475), (1.02, .47), (1.12, .47), (1.2, .47), (1.3, .43), (1.4, .40), (1.5, .375), (1.6, .35), (1.7, .345), (1.9, .355), (2.1, .36)]  # hueco entre brazo y tronco a cada altura
PELO = lambda c, v: (c[:, 0] - c[:, 2] > .08) & (c.sum(-1) < 1.2) & (v[:, 2] > 2.12) & (abs(v[:, 1]) < .32) & (v[:, 0] > .05)  # la barba va con la cabeza
COMIC = dict(ojos=(107, 396), boca=636, alto=1.02, cabeza=[(136, 130), (152, 82), (192, 48), (250, 35), (308, 48), (348, 82), (364, 130), (364, 190), (361, 270), (351, 310), (327, 348), (298, 376), (250, 391), (202, 376), (173, 348), (149, 310), (139, 270), (136, 190)])  # medio ancho entre ojos, alto de ojos y boca (px de 1024) y contorno de la cabeza (en 500 px) de las caras de cómic
def VINETA(d, cara, cosa):  # zonas de color plano; las rayas del dibujo salen de la textura
    import numpy as np, cv2; from comic import hexa
    H, a, r, w = cara.shape, d['alb'], d['rep'], d['zon']; x, y, z = r[..., 0], abs(r[..., 1]), r[..., 2]; m = cv2.GaussianBlur(a, (0, 0), 1.2); l = m.max(-1); cal = m[..., 0] - m[..., 2]
    cab, bra, pie = w[..., 0] > .5, w[..., 1] > .5, w[..., 2] > .5; oro = (cal > .42) & (m[..., 1] > .45) & (m[..., 2] < .35); k = np.full(H, 1); brazo = z < 1.6 + (y - .36) * .58
    k[~bra & (z < 1.125)] = 3; k[~bra & (z < .27) & (cal < .12) & (l > .55)] = 4; k[~bra & (z < .19)] = 4; k[(k == 4) & (z < .05)] = 8; k[bra & brazo] = 2
    alto = (z > 2.02) & ~bra; k[alto & (cal > .22) & (l > .6)] = 2; k[cab & (z > 2.2)] = 2; k[cab & (cal > .04) & (l < .52) & (z < 2.68) & (x > -.12)] = 5; k[cab & oro & (y > .24)] = 7; k[cosa] = 6; k[cara] = 2
    par = [('ffffff', 'ffffff'), ('4a4540', '2e221c'), ('edb78f', 'c28d71'), ('bba587', '927b65'), ('f8f4ea', 'c7c4c2'), ('4b3a30', '35271f'), ('ffffff', 'a89a9a'), ('e3b04b', 'a5752a'), ('d9d3ca', 'b3aca6')]  # luz y sombra de cada zona, medidas en su dibujo
    P = np.array([hexa(a) for a, _ in par], 'f4'); S = np.array([hexa(b) / hexa(a) for a, b in par], 'f4'); c = P[k]
    tat = (k == 2) & bra & (z > 1.12) & (l < .62); raya = ((k == 1) & (l < .17) | (k == 3) & (l < .42) | (k == 4) & (l < .5) | (k == 2) & ((bra & (z < 1.12)) | cab) & (l < .5)) & ~cara
    c = np.where(tat[..., None], c * hexa('7c7a7c'), c); c = np.where(raya[..., None], hexa('2a1a14'), c); c = np.where((cosa | cara)[..., None], a, c); return c, S[k], k
