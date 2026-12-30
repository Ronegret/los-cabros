"""Rodrigo: calvo, barba grande, camiseta negra, brazos tatuados, pantalón cargo y zapatillas blancas."""
import numpy as np
from escultor import *

# Esqueleto en reposo: mira a +X, su izquierda es +Y. C = lado cercano a la cámara (-Y), L = lejano
S = 0.445; A45 = np.radians(45)
J = {'pelvis': V(0, 0, 1.16), 'pecho': V(0, 0, 1.42), 'cabeza': V(0.05, 0, 1.98)}
LARGO = {'brazo': 0.42, 'antebrazo': 0.40, 'muslo': 0.47, 'pierna': 0.46}
for k, s in (('C', -1), ('L', 1)):
    d = V(0, s * np.sin(A45), -np.cos(A45)); h = V(-0.01, s * 0.46, 1.83)
    J['brazo' + k] = h; J['antebrazo' + k] = h + d * LARGO['brazo']; J['mano' + k] = h + d * (LARGO['brazo'] + LARGO['antebrazo'])
    J['muslo' + k] = V(0, s * 0.215, 1.12); J['pierna' + k] = V(0.015, s * 0.235, 1.12 - LARGO['muslo']); J['pie' + k] = V(0, s * 0.245, 1.12 - LARGO['muslo'] - LARGO['pierna'])
PIEL, PIEL2, BARBA, NEGRO, OLIVA, BLANCO = V(.70, .30, .165), V(.62, .13, .07), V(.075, .030, .012), V(.010, .010, .011), V(.085, .088, .022), V(.72, .69, .62)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mez = lambda a, b, t: a + (b - a) * t[..., None]

def camiseta(p):
    d = elip(p, (0.03, 0, 1.70), (0.31, 0.47, 0.36)); d = une(d, elip(p, (0.04, 0, 1.30), (0.335, 0.415, 0.34)), .14)
    for s in (-1, 1): d = une(d, elip(p, (0.15, s * 0.17, 1.70), (0.19, 0.21, 0.17)), .07)  # pectorales
    d = une(d, cap(p, (0, 0, 1.85), (0.03, 0, 1.99), .23, .17), .10)
    for s, k in ((-1, 'C'), (1, 'L')):
        a, b = J['brazo' + k], J['antebrazo' + k]; e = (b - a) / LARGO['brazo']; m = cap(p, a, a + e * 0.27, .205, .205); m = corta(m, (p - a) @ e - 0.25, .02); d = une(d, m, .09)
    d = corta(d, 1.045 - p[:, 2] + 0.018 * np.sin(p[:, 1] * 9), .03)
    arr = np.sin((p[:, 2] * 1.3 + np.abs(p[:, 1]) * .9 + ruido(p, 5) * .25) * 26) * ss(1.55, 1.2, p[:, 2]) * .010 + (ruido(p * V(1, 1, 2), 4.5) - .5) * .022  # arrugas en la cintura
    return d + arr

def brazo(k):
    a, b, c = J['brazo' + k], J['antebrazo' + k], J['mano' + k]; e = (c - a) / norm(c - a)
    def f(p):
        d = cap(p, a + e * .05, b, .150, .130); d = une(d, elip2(p, a + e * .24 + V(.045, 0, 0), e, .20, .145), .05); d = une(d, elip2(p, b + e * .11 + V(.01, 0, 0), e, .21, .160), .06); return une(d, cap(p, b, c, .130, .098), .04)
    return f
def elip2(p, c, e, l, r):  # elipsoide alargado según e
    q = p - c; t = q @ e; return elip(np.stack([t, norm(q - t[..., None] * e), 0 * t], -1), (0, 0, 0), (l, r, r))

def mano(tipo):
    """En reposo cuelga hacia -Z desde la muñeca; el dorso mira a -Y y los nudillos a +X al flexionar."""
    def f(p):
        d = une(cap(p, (0, 0, .03), (0, 0, -.05), .085, .10), caja(p, (.01, 0, -.13), (.105, .085, .10), .055), .05)
        if tipo == 'puno':
            for i in range(4):
                x = .085 - i * .058; d = une(d, cap(p, (x, .075, -.215), (x, -.045, -.225), .043), .014); d = une(d, cap(p, (x, .085, -.20), (x, .095, -.12), .039), .014)
            d = une(d, cap(p, (.12, .02, -.08), (.115, .10, -.155), .048, .042), .02); d = une(d, cap(p, (.115, .10, -.155), (.03, .135, -.175), .042, .038), .015)
        else:
            for i in range(4):
                x = .085 - i * .058; z = [-.40, -.42, -.40, -.355][i]; doblado = tipo == 'senala' and i > 1
                if doblado: d = une(d, cap(p, (x, .02, -.215), (x, .09, -.19), .043), .014)
                else: d = une(d, une(cap(p, (x, 0, -.20), (x * 1.18, .015, (z - .2) / 2 - .02), .041), cap(p, (x * 1.18, .015, (z - .2) / 2 - .02), (x * 1.3, .05, z), .041, .034), .01), .016)
            d = une(d, cap(p, (.09, .02, -.08), (.20, .05, -.17), .05, .042), .03); d = une(d, cap(p, (.20, .05, -.17), (.235, .07, -.25), .042, .034), .012)
        return d
    return f

def pantalon(p):
    d = elip(p, (-.01, 0, 1.13), (.29, .365, .20))
    d = une(d, elip(p, (-.13, -.13, 1.07), (.19, .19, .19)), .06); d = une(d, elip(p, (-.13, .13, 1.07), (.19, .19, .19)), .06)
    for k, s in (('C', -1), ('L', 1)):
        h, r, t = J['muslo' + k], J['pierna' + k], J['pie' + k]
        g = cap(p, h, r, .225, .190); g = une(g, cap(p, r, t + V(0, 0, .02), .190, .172), .05); g = corta(g, t[2] + .035 - p[:, 2], .02)
        z = p[:, 2]; g = g + np.sin(z * 62 + ruido(p, 6) * 5) * .011 * (ss(.42, .22, z) + ss(.14, 0, np.abs(z - r[2])) * .6)  # tela acumulada
        g = une(g, caja(p, h + V(-.01, s * .205, -.30), (.115, .045, .115), .03, rot('x', s * 3)), .012); g = une(g, caja(p, h + V(-.01, s * .222, -.215), (.125, .045, .035), .02), .006)
        d = une(d, g, .045)
    return d

def zapato(p):  # tobillo en el origen, suela en z = -0.19
    d = une(elip(p, (.135, 0, -.105), (.225, .118, .095)), elip(p, (-.03, 0, -.07), (.14, .112, .125)), .07); d = une(d, cap(p, (0, 0, -.02), (-.01, 0, .06), .105, .10), .04)
    d = corta(d, -.15 - p[:, 2], .02); s = cap(p * V(1, 1, 2.2), (-.055, 0, -.36), (.23, 0, -.36), .118, .122); return une(d, corta(s, -.19 - p[:, 2], .01), .006)

# ---------- Cabeza: origen en el cuello (J['cabeza']) ----------
def cabeza(p):
    d = elip(p, (-.035, 0, .50), (.345, .345, .325)); d = une(d, elip(p, (.06, 0, .33), (.285, .285, .27)), .10); d = une(d, cap(p, (-.05, 0, -.12), (-.03, 0, .2), .19), .06)
    for s in (-1, 1):
        d = une(d, elip(p, (.215, s * .155, .345), (.115, .105, .085)), .06)  # pómulos
        o = elip(p, (-.045, s * .375, .40), (.095, .050, .135)); o = resta(o, elip(p, (-.02, s * .425, .41), (.058, .036, .092)), .015); d = une(d, o, .025)
        d = une(d, cap(p, (.285, s * .045, .545), (.225, s * .20, .555), .045, .035), .05)  # arco de la ceja
        d = resta(d, elip(p, (.325, s * .125, .465), (.09, .088, .072)), .03)
    d = une(d, cap(p, (.30, 0, .49), (.40, 0, .385), .042, .070), .045); d = une(d, elip(p, (.415, 0, .372), (.082, .080, .070)), .03)
    for s in (-1, 1): d = une(d, elip(p, (.37, s * .070, .355), (.055, .042, .044)), .02)
    return d

def hueco(b, p):
    x, y, z = p.T; return elip(np.stack([x, y, z - .215 - b.get('z', 0) - b['curva'] * (y / b['ancho']) ** 2 * .5], -1), (.40, 0, 0), (.20, b['ancho'], b['alto']))
def barba(boca):
    an, al, cu = boca['ancho'], boca['alto'], boca['curva']
    def f(p):
        x, y, z = p[:, 0], p[:, 1], p[:, 2]; baja = boca['baja'] * ss(.25, .05, z); q = p + V(0, 0, 1) * baja[..., None]
        d = elip(q, (.075, 0, .20), (.325, .325, .235)); d = une(d, elip(q, (.17, 0, .02), (.235, .235, .25)), .09); d = une(d, cap(q, (.20, 0, -.05), (.235, 0, -.235), .15, .045), .08)
        for s in (-1, 1): d = une(d, cap(q, (-.02, s * .295, .20), (-.045, s * .315, .43), .055, .025), .06)
        lim = .30 + .05 * ss(.1, .3, np.abs(y)) + .10 * ss(.08, -.1, x); d = corta(d, (z - lim) * .8, .05)
        m = 9  # bigote
        for s in (-1, 1): d = une(d, une(cap(p, (.385, s * .02, .292), (.345, s * .13, .272 + cu * .25), .042, .044), cap(p, (.345, s * .13, .272 + cu * .25), (.25, s * .225, .22 + cu * .5), .044, .016), .02), .02)
        ang = np.arctan2(y, x - .02); u = ang * 15 + np.sin(z * 8 + ang * 3) * .7 + ruido(p, 5) * 2.2; mech = np.abs(np.sin(u)) ** .7 - .6; fino = np.sin(ang * 70 + z * 9 + ruido(p, 8) * 5)
        k = ss(.38, .16, z) + .35 * ss(.3, .4, z); d = d - (mech * .021 + fino * .0045) * k; s_ = np.abs(y); big = ss(.24, .28, z) * ss(.33, .30, z) * ss(.25, .3, x); d = d - np.sin(s_ * 95 + z * 40) * .005 * big
        return resta(d, hueco(boca, p), .012)
    return f

# Gestos: boca {ancho, alto, curva (+ sonríe), baja (mandíbula)}, dientes, lengua; párpado sup/inf 0..1 cerrado; ceja (altura, giro: + enfado)
GESTOS = {
    'normal':   dict(boca=dict(ancho=.10, alto=.013, curva=.02, baja=0), dientes=0, sup=.24, inf=.06, ceja=[(0, 7), (0, 7)], pupila=1),
    'decidido': dict(boca=dict(ancho=.135, alto=.040, curva=.05, baja=.01), dientes=2, sup=.34, inf=.22, ceja=[(-.022, 19), (-.022, 19)], pupila=1),
    'furia':    dict(boca=dict(ancho=.155, alto=.062, curva=-.02, baja=.03), dientes=2, sup=.36, inf=.30, ceja=[(-.045, 30), (-.045, 30)], pupila=.72),
    'grito':    dict(boca=dict(ancho=.145, alto=.125, curva=0, baja=.12, z=-.055), dientes=1, lengua=1, sup=.16, inf=.16, ceja=[(-.03, 27), (-.03, 27)], pupila=.8),
    'susto':    dict(boca=dict(ancho=.075, alto=.085, curva=0, baja=.07, z=-.035), dientes=0, sup=-.05, inf=-.02, ceja=[(.075, -14), (.075, -14)], pupila=.5),
    'dolor':    dict(boca=dict(ancho=.14, alto=.055, curva=-.06, baja=.02), dientes=2, sup=.62, inf=.60, ceja=[(-.02, -22), (-.03, 24)], pupila=1),
    'burla':    dict(boca=dict(ancho=.13, alto=.05, curva=.08, baja=.02), dientes=0, lengua=2, sup=.30, inf=.10, ceja=[(.07, -4), (-.03, 22)], pupila=1, sup2=.62),
    'risa':     dict(boca=dict(ancho=.155, alto=.115, curva=.09, baja=.09, z=-.035), dientes=1, lengua=1, sup=.58, inf=.60, ceja=[(.055, -8), (.055, -8)], pupila=1),
    'mareo':    dict(boca=dict(ancho=.10, alto=.04, curva=-.05, baja=.04), dientes=0, lengua=2, sup=.48, inf=.0, ceja=[(.05, -18), (0, 8)], pupila=.6, bizco=1),
    'cerrado':  dict(boca=dict(ancho=.10, alto=.013, curva=.02, baja=0), dientes=0, sup=.6, inf=.5, ceja=[(-.006, 7), (-.006, 7)], pupila=1),
}

def tatuaje(p):  # dibujo a línea: contornos, espirales y sombras
    n = ruido(p + 1.7, 6.5) + .35 * ruido(p + 3, 14); m = ruido(p + 11, 5); q = ruido(p + 5, 8) + .3 * ruido(p, 17)
    lin = ss(.075, .035, np.abs((n * 4) % 1 - .5) * .8) ; lin2 = ss(.06, .03, np.abs((q * 3) % 1 - .5) * .8) * ss(.45, .55, m); return np.clip(lin * ss(.70, .6, m) + lin2 + ss(.66, .72, n * .8) * .8, 0, 1)
