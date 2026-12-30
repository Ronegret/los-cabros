"""Clips de cada cabro que no son los de Rodrigo. COMUN vale para todos los demás."""
from animaciones import *
ARMADO = con(G0, pelvis=(4, -18, 0), pecho=(2, -34, 0), cabeza=(-4, 36, 0), z=-.27, x=-.04, sueloC=(-.30, 0, 0, .44), sueloL=(.32, 0, 0, .40), brazoC=(-52, 34, 0), codoC=104, brazoL=(52, 16, 0), codoL=74, gesto='furia')
def carga(t):  # brazo atrás, cuerpo encogido como un muelle
    b = sin(4 * pi * t); return con(ARMADO, z=-.27 + .016 * b, pecho=(2 + b, -34, 1.5 * b), brazoC=(-52 + 3 * b, 34, 0), codoC=104 + 4 * b)
FUERTE = con(G0, pelvis=(10, 24, 0), pecho=(18, 38, 0), cabeza=(-18, -50, 0), x=.20, z=-.24, sueloC=(-.56, 0, -34, .32), sueloL=(.46, 0, 0, .32), brazoC=(108, 0, 0), codoC=2, brazoL=(-44, 34, 0), codoL=92, escala={'manoC': 1.35}, gesto='grito')
def suelta(t): return claves(t, [(0, ARMADO), (.16, con(ARMADO, brazoC=(-62, 38, 0), codoC=116)), (.38, FUERTE), (.72, con(FUERTE, x=.23, z=-.27)), (1, G0)])
def victoria(t):
    s = abs(sin(2 * pi * t)); b = sin(2 * pi * t); return con(G0, pelvis=(-4, 0, 0), pecho=(-8 - 3 * s, 6 * b, 0), cabeza=(-2, -6 * b, 0), z=-.14 + .10 * s, dz=.24 * s, sueloC=(-.12, 0, -20 * s, .36), sueloL=(.16, 0, -20 * s, .36), brazoC=(166, 26 + 8 * b, 0), codoC=22, brazoL=(166, 26 - 8 * b, 0), codoL=22, gesto='risa')
COMUN = dict(carga=(8, .55, 1, carga), suelta=(8, .42, 0, suelta), victoria=(CLIPS['victoria'][0], CLIPS['victoria'][1], 1, victoria))
n, dur, *_ = CLIPS['burla']; V_ = {'petaca': 'L'}; NADA = {}
def burla_charles(t):  # se bebe la lata, la aplasta en la frente y se le abren los ojos
    H = con(G0, giro=12, lleva=V_, brazoL=(20, 34, 0), codoL=106); D = con(H, pecho=(-10, 0, 0), cabeza=(-18, 12, -4), brazoL=(84, 36, 0), codoL=84, gesto='cerrado', z=-.10); D2 = con(D, cabeza=(-24, 12, -4), z=-.06); A = con(H, pecho=(4, 0, 0), cabeza=(-6, 4, 0), brazoL=(96, 30, 0), codoL=60, gesto='furia'); F = con(A, cabeza=(14, 4, 0), pecho=(14, 0, 0), brazoL=(104, 24, 0), codoL=104, gesto='dolor', aplasta=.96); O = con(G0, giro=12, lleva=NADA, brazoC=(14, 60, 0), codoC=100, brazoL=(14, 60, 0), codoL=100, pecho=(-8, 0, 0), cabeza=(-4, 0, 0), gesto='burla')
    return claves(t, [(0, con(G0, lleva=V_)), (.08, H), (.18, D), (.28, D2), (.38, D), (.48, A), (.54, F), (.60, F), (.66, O), (.74, con(O, z=-.03, dz=.04)), (.82, O), (.90, con(O, z=-.03)), (1, con(G0, lleva=NADA))])
def burla_vegano(t):  # sorbe el batido y niega con el dedo
    H = con(G0, giro=12, lleva=V_, brazoL=(24, 34, 0), codoL=112); D = con(H, cabeza=(6, 8, -4), brazoL=(58, 26, 0), codoL=112, gesto='cerrado'); D2 = con(D, z=-.05, cabeza=(9, 8, -4)); N = con(H, pecho=(-6, 4, 0), cabeza=(-4, -4, 6), brazoC=(72, 30, 0), codoC=92, gesto='burla'); N2 = con(N, brazoC=(72, 52, 0), cabeza=(-4, 8, -6)); N1 = con(N, brazoC=(72, 14, 0), cabeza=(-4, -14, 8))
    return claves(t, [(0, con(G0, lleva=V_)), (.08, H), (.18, D), (.28, D2), (.38, D), (.48, N), (.56, N1), (.64, N2), (.72, N1), (.80, N2), (.90, N), (1, con(G0, lleva=V_))])
def burla_jano(t):  # bota la pelota, bosteza y señala adónde va el saque
    H = con(G0, giro=12, lleva=V_, brazoL=(34, 20, 0), codoL=40, cabeza=(10, 0, 0)); B = con(H, brazoL=(28, 20, 0), codoL=12, z=-.12); Y = con(G0, giro=12, lleva=V_, pecho=(-14, 0, 0), cabeza=(-14, 8, 6), brazoC=(40, 50, 0), codoC=128, brazoL=(-10, 30, 0), codoL=20, gesto='burla'); S = con(G0, giro=12, lleva=V_, pecho=(2, -20, 0), cabeza=(-6, 14, 0), brazoL=(112, 6, 0), codoL=4, gesto='furia')
    return claves(t, [(0, con(G0, lleva=V_)), (.07, H), (.13, B), (.19, H), (.25, B), (.31, H), (.37, B), (.42, H), (.52, Y), (.68, con(Y, cabeza=(-20, 8, 6))), (.78, S), (.92, con(S, x=.03)), (1, con(G0, lleva=V_))])
def burla_tono(t):  # amaga con tirar algo, se encoge de hombros y guiña un ojo
    A_ = con(G0, giro=10, brazoC=(-150, 30, 0), codoC=90, pecho=(-10, -24, 0), cabeza=(0, 34, 0), gesto='normal'); H = con(G0, giro=16, pecho=(-4, 0, 0), cabeza=(-4, 6, 14), brazoC=(24, 58, 0), codoC=104, brazoL=(24, 58, 0), codoL=104, manos=('abierta', 'abierta'), gesto='burla'); return claves(t, [(0, G0), (.16, A_), (.30, con(A_, x=-.03)), (.42, H), (.56, con(H, z=-.02, dz=.03)), (.70, con(H, cabeza=(-4, 6, -12))), (.88, H), (1, G0)])
def victoria_tono(t):  # estira los brazos, bosteza y saluda con dos dedos
    s = sin(2 * pi * t); return con(G0, giro=12, pecho=(-10 - 2 * s, 0, 0), cabeza=(-6 + 2 * s, 8, 6 * s), brazoC=(150 + 6 * s, 34, 0), codoC=96, brazoL=(20, 40, 0), codoL=112, gesto='risa')
CLIPS = dict(tono=dict(burla=(n, dur, 0, burla_tono), victoria=(CLIPS['victoria'][0], CLIPS['victoria'][1], 1, victoria_tono)), charles=dict(burla=(n, dur, 0, burla_charles)), vegano=dict(burla=(n, dur, 0, burla_vegano)), jano=dict(burla=(n, dur, 0, burla_jano)))
