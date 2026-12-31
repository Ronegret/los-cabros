"""Clips de la pelea. Un golpe se dibuja en tres fases y el juego las reparte según sus datos: t va de 0 a 1 en la preparación, de 1 a 2 mientras pega y de 2 a 3 al recogerse.
CLIPS[nombre] = (fotogramas, segundos, bucle, función). En los golpes, fotogramas = (preparación, golpe, recogida)."""
from animaciones import *
import animaciones as A
S1 = lambda c, l: dict(sueloC=c, sueloL=l)
PIE = dict(A.G0); GU = con(PIE, giro=-12, z=-.13, sueloC=(-.30, 0, 0, .40), sueloL=(.30, 0, 0, .36))
sal = lambda t: 1 - (1 - t) ** 3  # arranca de golpe y frena
def fases(t, ks): return claves(t, ks, sal)
# ---- moverse ----
def reposo(t):  # rebota sobre los pies, puños vivos
    b = sin(2 * pi * t); d = cos(2 * pi * t); g = 'cerrado' if .80 < t < .88 else 'decidido'
    return con(GU, z=-.15 + .035 * b, pelvis=(4, 2 * d, 0), pecho=(4 - 3 * b, 6 + 2 * d, 0), cabeza=(2 * d - 2, -6, 0), brazoC=(10 + 7 * d, 24 + 3 * b, 0), codoC=98 - 7 * b, brazoL=(28 + 7 * d, 18 + 3 * b, 0), codoL=100 - 7 * b, aplasta=1 + .012 * b, gesto=g)
def anda(t):  # paso de guardia: nunca cruza los pies
    a, b = sin(2 * pi * t), cos(2 * pi * t); return con(GU, z=-.15 + .02 * cos(4 * pi * t), pelvis=(5, 5 * a, 0), pecho=(5, 6 - 5 * a, 0), sueloC=(-.30 + .15 * a, max(0, b) * .12, -14 * max(0, b), .38), sueloL=(.28 - .15 * a, max(0, -b) * .12, -10 * max(0, -b), .36), brazoC=(10 + 9 * a, 24, 0), codoC=98, brazoL=(28 - 9 * a, 18, 0), codoL=100)
def dash(t):  # se lanza tumbado hacia delante
    a = sin(2 * pi * t); P = A.corre(t); return con(P, pelvis=(20, 9 * a, 0), pecho=(24, -20 * a, 0), cabeza=(-36, 10 * a, 0), brazoC=(-58 + 14 * a, 34, 0), codoC=40, brazoL=(-52 - 14 * a, 34, 0), codoL=44, gesto='decidido')
def atras(t): return con(GU, pelvis=(-14, 6, 0), pecho=(-6, 8, 0), cabeza=(16, -10, 0), z=-.20, x=-.10, sueloC=(-.36, .05, -20, .34), sueloL=(.34, .16 - .06 * t, 18, .32), brazoC=(30, 30, 0), codoC=96, brazoL=(52, 24, 0), codoL=80, gesto='decidido')
ACU = con(GU, pelvis=(24, -8, 0), pecho=(18, -4, 0), cabeza=(-26, 8, 0), z=-.54, sueloC=(-.26, 0, -34, .30), sueloL=(.24, 0, 0, .26), brazoC=(40, 18, 0), codoC=106, brazoL=(66, 10, 0), codoL=104)
CUB = con(GU, pelvis=(6, -10, 0), pecho=(16, -10, 0), cabeza=(12, 10, 0), z=-.25, sueloC=(-.36, 0, -14, .38), sueloL=(.26, 0, 0, .38), brazoC=(58, 6, 0), codoC=112, brazoL=(84, -4, 0), codoL=104, gesto='decidido')
def cubre(t): return claves(t, [(0, con(CUB, pecho=(8, -6, 0), z=-.18)), (1, CUB)])
def cubregolpe(t): return claves(t, [(0, con(CUB, pecho=(-6, -14, 0), cabeza=(24, 10, 0), x=-.10, z=-.28, gesto='cerrado')), (1, CUB)])
def cubrebajo(t): return con(ACU, brazoC=(72, 6, 0), codoC=112, brazoL=(96, -4, 0), codoL=108, cabeza=(-12, 10, 0), z=-.60)
# ---- golpes en el suelo ----
def jab(t):
    B = con(GU, pelvis=(6, 14, 0), pecho=(8, 30, 0), cabeza=(-8, -34, 0), x=.08, z=-.16, brazoL=(-6, 26, 0), codoL=112, brazoC=(94, 0, 0), codoC=2, escala={'manoC': 1.18}, gesto='furia')
    return fases(t, [(0, con(GU, pecho=(2, -14, 0), brazoC=(-18, 30, 0), codoC=122, escala={'manoC': 1})), (1, B), (2, con(B, x=.10)), (3, con(GU, escala={'manoC': 1}))])
def gancho(t):  # al cuerpo, de abajo arriba y con la cadera
    I = con(GU, pelvis=(12, 26, 0), pecho=(16, 30, 6), cabeza=(-16, -44, 0), z=-.34, brazoL=(-34, 34, 0), codoL=84, brazoC=(40, 10, 0), codoC=96, escala={'manoL': 1}, gesto='furia')
    B = con(GU, pelvis=(2, -24, 0), pecho=(4, -46, -4), cabeza=(-6, 52, 0), x=.18, z=-.14, sueloL=(.26, 0, -30, .34), brazoL=(52, 14, 0), codoL=44, brazoC=(-20, 28, 0), codoC=112, escala={'manoL': 1.28}, gesto='grito')
    return fases(t, [(0, I), (1, B), (2, con(B, brazoL=(66, 10, 0), pecho=(0, -52, -4))), (3, con(GU, escala={'manoL': 1}))])
PZ = dict(lleva={'pesa': 'C'}, codoC=12)
def pesazo(t):  # vuelta entera de la pesa y cae por delante
    I = con(GU, **PZ, pelvis=(-8, -26, 0), pecho=(-18, -40, 0), cabeza=(6, 50, 0), x=-.10, z=-.10, brazoC=(-170, 34, 0), brazoL=(80, 10, 0), codoL=30, gesto='furia')
    B = con(GU, **PZ, pelvis=(20, 24, 0), pecho=(28, 34, 0), cabeza=(-34, -44, 0), x=.26, z=-.34, sueloC=(-.62, 0, -42, .36), sueloL=(.52, 0, 0, .36), brazoC=(-278, 4, 0), brazoL=(-46, 34, 0), codoL=60, pesa=1.25, gesto='grito')
    return fases(t, [(0, con(I, brazoC=(-60, 30, 0), pesa=1)), (.6, con(I, pesa=1)), (1, B), (2, con(B, brazoC=(-306, 4, 0), pecho=(36, 36, 0), z=-.42)), (3, con(GU, **{**PZ, 'codoC': 30}, brazoC=(-352, 24, 0), pesa=1))])
def barrigazo(t):  # toma aire y mete la barriga
    I = con(GU, pelvis=(22, 0, 0), pecho=(14, 0, 0), cabeza=(-24, 0, 0), x=-.18, z=-.30, brazoC=(-40, 40, 0), codoC=60, brazoL=(-40, 40, 0), codoL=60, gesto='furia')
    B = con(GU, pelvis=(-30, 0, 0), pecho=(-26, 0, 0), cabeza=(34, 0, 0), x=.34, z=-.12, sueloC=(-.44, 0, -36, .36), sueloL=(.34, 0, -10, .36), brazoC=(-64, 62, 0), codoC=40, brazoL=(-64, 62, 0), codoL=40, aplasta=.94, gesto='grito')
    return fases(t, [(0, I), (.6, con(I, z=-.38)), (1, B), (2, con(B, x=.40, pecho=(-20, 0, 0))), (3, con(GU, aplasta=1))])
def barrido(t):  # patada a ras de suelo
    I = con(ACU, pecho=(20, -26, 0), brazoC=(20, 40, 0), codoC=70, gesto='furia')
    B = dict(giro=26, pelvis=(-26, 0, 0), pecho=(30, 0, 0), cabeza=(4, -10, 0), z=-.44, x=-.12, musloC=(92, 0), rodillaC=2, pieC=16, musloL=(84, 22), rodillaL=128, pieL=-10, brazoC=(-50, 50, 0), codoC=20, brazoL=(30, 60, 0), codoL=70, gesto='grito')
    return fases(t, [(1, B), (2, con(B, musloC=(86, 8), pieC=20))]) if 1 <= t < 2 else claves(t, [(0, I), (1, con(I, z=-.66))]) if t < 1 else claves(t, [(2, con(B, musloC=(82, 10))), (2.5, con(B, musloC=(76, 14), rodillaC=60)), (2.51, ACU), (3, ACU)])
def lanza(t):  # gancho al cielo, se estira entero
    I = con(GU, pelvis=(24, 18, 0), pecho=(24, 28, 0), cabeza=(-30, -40, 0), z=-.60, brazoC=(-46, 24, 0), codoC=70, brazoL=(50, 14, 0), codoL=100, escala={'manoC': 1}, gesto='furia')
    B = con(GU, giro=18, pelvis=(-4, -10, 0), pecho=(-8, -18, 0), cabeza=(-16, 10, 0), x=.18, z=.05, sueloC=(-.16, .10, -50, .32), sueloL=(.24, 0, -26, .32), brazoC=(138, 10, 0), codoC=16, brazoL=(-34, 30, 0), codoL=74, escala={'manoC': 1.35}, gesto='grito')
    return fases(t, [(0, I), (1, B), (2, con(B, z=.02, brazoC=(154, 12, 0))), (3, con(GU, escala={'manoC': 1}))])
def directo(t):  # todo el peso detrás del puño
    I = con(GU, pelvis=(2, -30, 0), pecho=(0, -48, 0), cabeza=(-4, 60, 0), x=-.14, z=-.32, brazoC=(-60, 34, 0), codoC=122, brazoL=(84, 4, 0), codoL=20, escala={'manoC': 1}, gesto='furia')
    B = con(GU, pelvis=(14, 32, 0), pecho=(20, 42, 0), cabeza=(-20, -58, 0), x=.34, z=-.34, sueloC=(-.82, 0, -46, .34), sueloL=(.52, 0, 0, .36), brazoC=(112, -4, 0), codoC=0, brazoL=(-52, 32, 0), codoL=100, escala={'manoC': 1.5}, gesto='grito')
    return fases(t, [(0, I), (.7, I), (1, B), (2, con(B, x=.38)), (3, con(GU, escala={'manoC': 1}))])
# ---- en el aire ----
AI = dict(pelvis=(8, 0, 0), pecho=(6, 0, 0), cabeza=(-10, 0, 0), musloC=(30, 8), rodillaC=80, pieC=-20, musloL=(70, 8), rodillaL=96, pieL=-15, brazoC=(20, 26, 0), codoC=100, brazoL=(40, 20, 0), codoL=100, gesto='decidido')
def aire1(t):  # rodillazo
    B = con(AI, giro=34, pelvis=(-8, 12, 0), pecho=(18, -6, 0), cabeza=(-14, 0, 0), musloC=(128, 4), rodillaC=104, musloL=(-20, 6), rodillaL=60, brazoC=(-34, 36, 0), brazoL=(-20, 40, 0), codoC=60, codoL=60, gesto='furia'); return fases(t, [(0, AI), (1, B), (2, B), (3, AI)])
def aire2(t):  # patada estirada
    B = con(AI, giro=34, pelvis=(-22, -14, 0), pecho=(8, 16, 0), cabeza=(8, -14, 0), musloL=(108, 2), rodillaL=2, pieL=10, musloC=(16, 10), rodillaC=112, brazoC=(-10, 40, 0), codoC=90, brazoL=(-60, 36, 0), codoL=20, gesto='grito'); return fases(t, [(0, con(AI, musloL=(104, 6), rodillaL=120)), (1, B), (2, con(B, musloL=(100, 2))), (3, AI)])
def aire3(t):  # a dos manos hacia abajo
    I = con(AI, pelvis=(-14, 0, 0), pecho=(-26, 0, 0), cabeza=(10, 0, 0), musloC=(-20, 8), musloL=(4, 8), rodillaC=90, rodillaL=100, brazoC=(196, -4, 0), codoC=40, brazoL=(196, -4, 0), codoL=40, gesto='furia')
    B = con(AI, pelvis=(30, 0, 0), pecho=(40, 0, 0), cabeza=(-40, 0, 0), musloC=(60, 10), rodillaC=96, musloL=(74, 10), rodillaL=100, brazoC=(96, -8, 0), codoC=4, brazoL=(96, -8, 0), codoL=4, giro=16, escala={'manoC': 1.35, 'manoL': 1.35}, gesto='grito')
    return fases(t, [(0, con(I, escala={'manoC': 1, 'manoL': 1})), (.6, con(I, escala={'manoC': 1, 'manoL': 1})), (1, B), (2, con(B, brazoC=(70, -8, 0), brazoL=(70, -8, 0))), (3, con(AI, escala={'manoC': 1, 'manoL': 1}))])
def plomo(t):  # cae con la pesa por delante
    I = con(AI, **PZ, pecho=(-24, 0, 0), brazoC=(192, 14, 0), brazoL=(150, 20, 0), codoL=30, musloC=(90, 10), musloL=(96, 10), gesto='furia')
    B = con(AI, **PZ, pelvis=(24, 0, 0), pecho=(34, 10, 0), cabeza=(-30, 0, 0), musloC=(-30, 8), rodillaC=70, musloL=(20, 8), rodillaL=110, brazoC=(58, 0, 0), brazoL=(-60, 50, 0), codoL=30, pesa=1.3, gesto='grito')
    F = con(ACU, **PZ, pelvis=(30, 0, 0), pecho=(34, 10, 0), brazoC=(72, 4, 0), z=-.56, pesa=1.2, gesto='furia'); return fases(t, [(0, con(I, pesa=1)), (.7, con(I, pesa=1)), (1, B), (1.99, con(B, brazoC=(50, 0, 0))), (2, F), (2.4, F), (3, con(GU, **PZ, pesa=1))]) if t < 2 else claves(t, [(2, F), (2.5, con(F, z=-.60)), (3, con(GU, **PZ, pesa=1))])
def panzazo(t):  # plancha: brazos en cruz y barriga por delante
    I = con(AI, pecho=(-20, 0, 0), brazoC=(120, 70, 0), brazoL=(120, 70, 0), codoC=20, codoL=20, musloC=(80, 14), musloL=(80, 14), gesto='risa')
    B = dict(pelvis=(6, 0, 0), pecho=(-22, 0, 0), cabeza=(-26, 0, 0), musloC=(-24, 16), rodillaC=30, pieC=-40, musloL=(-18, 16), rodillaL=36, pieL=-40, brazoC=(80, 86, 0), codoC=14, brazoL=(80, 86, 0), codoL=14, vuelta=66, gesto='grito', aplasta=1)
    F = con(B, vuelta=80, dz=-.86, aplasta=.92, cabeza=(-34, 0, 0), gesto='furia'); return claves(t, [(0, con(I, vuelta=0, aplasta=1)), (.6, con(I, vuelta=20)), (1, B), (1.99, con(B, vuelta=74, brazoC=(84, 80, 0), brazoL=(84, 80, 0)))]) if t < 2 else claves(t, [(2, F), (2.45, con(F, aplasta=.98)), (3, con(ACU, vuelta=0, dz=0, aplasta=1))])
# ---- pies, por abajo, corriendo y con todo el cuerpo ----
def pata(P, k='C', **q): return {a: b for a, b in con(P, **q).items() if a != 'suelo' + k}  # esa pierna va por ángulos; la otra sigue clavada
PA = con(GU, sueloL=(.10, 0, 0, .20), brazoC=(-20, 40, 0), codoC=70, brazoL=(44, 22, 0), codoL=96)
def recoge(t, X, fin=None): return claves(t, [(2, X), (2.45, con(X, rodillaC=96, musloC=(70, 6), pelvis=(0, 0, 0)))]) if t < 2.45 else fin or con(GU, z=-.20)
def patada(t):  # media, a las costillas
    I = pata(PA, pelvis=(-6, -10, 0), pecho=(6, -8, 0), musloC=(84, 8), rodillaC=112, pieC=10, gesto='furia')
    B = pata(PA, giro=22, pelvis=(-16, 10, 0), pecho=(10, -16, 0), cabeza=(4, 8, 0), x=.10, musloC=(84, 4), rodillaC=3, pieC=-10, brazoC=(-46, 40, 0), codoC=40, gesto='grito')
    return recoge(t, B) if t >= 2 else fases(t, [(0, I), (1, B), (2, con(B, musloC=(88, 4)))])
def patadafrontal(t):  # con la suela, todo el peso detrás
    I = pata(PA, pelvis=(4, 0, 0), pecho=(16, -6, 0), cabeza=(-14, 0, 0), x=-.10, z=-.20, musloC=(98, 6), rodillaC=124, pieC=10, brazoC=(20, 30, 0), codoC=110, gesto='furia')
    B = pata(PA, giro=26, pelvis=(-26, 0, 0), pecho=(6, 0, 0), cabeza=(16, 0, 0), x=.26, z=-.14, sueloL=(.12, .02, -24, .20), musloC=(72, 2), rodillaC=0, pieC=12, brazoC=(-60, 44, 0), codoC=30, brazoL=(-30, 50, 0), codoL=50, gesto='grito')
    return recoge(t, B) if t >= 2 else fases(t, [(0, con(I, x=0)), (.86, I), (1, B), (2, con(B, x=.32))])
def patadagiro(t):  # da la espalda, gira y cae a la altura de la cabeza
    E = con(GU, giro=150, pelvis=(6, 0, 0), pecho=(8, 30, 0), cabeza=(-6, 50, 0), z=-.24, brazoC=(40, 30, 0), codoC=100, gesto='furia')
    I = pata(PA, giro=290, pelvis=(-10, 0, 0), pecho=(8, 20, 0), cabeza=(0, 30, 0), musloC=(96, 20), rodillaC=100, gesto='furia')
    B = pata(PA, giro=378, pelvis=(-34, 6, 0), pecho=(4, -20, 0), cabeza=(26, 14, 0), x=.12, z=-.06, sueloL=(.08, .03, -30, .18), musloC=(98, 4), rodillaC=2, pieC=-20, brazoC=(-50, 60, 0), codoC=24, brazoL=(60, 60, 0), codoL=50, gesto='grito')
    if t < 1: return claves(t, [(0, con(E, giro=70)), (.45, E), (.85, I), (1, B)], lambda t: t)
    return recoge(t, con(B, musloC=(80, 10), giro=356), con(GU, giro=348, z=-.22)) if t >= 2 else fases(t, [(1, B), (2, con(B, giro=370, musloC=(94, 6)))])
def agachado(t): return claves(t, [(0, con(ACU, z=-.40, pelvis=(16, -8, 0), pecho=(12, -4, 0))), (1, con(ACU, gesto='decidido'))])
def punobajo(t):
    B = con(ACU, pelvis=(26, 10, 0), pecho=(20, 26, 0), cabeza=(-34, -30, 0), x=.10, brazoC=(134, 0, 0), codoC=2, brazoL=(10, 26, 0), codoL=112, escala={'manoC': 1.18}, gesto='furia')
    return fases(t, [(0, con(ACU, pecho=(16, -20, 0), brazoC=(-10, 30, 0), codoC=120, escala={'manoC': 1})), (1, B), (2, con(B, x=.12)), (3, con(ACU, escala={'manoC': 1}))])
def patadabaja(t):  # agachado, a la espinilla
    P = pata(ACU, sueloL=(-.02, 0, -20, .24), brazoC=(-30, 40, 0), codoC=60, brazoL=(50, 24, 0), codoL=90); I = con(P, z=-.34, musloC=(104, 8), rodillaC=124, pieC=10, gesto='furia')
    B = con(P, giro=14, pelvis=(-4, 0, 0), pecho=(26, 0, 0), cabeza=(-14, 0, 0), x=-.04, musloC=(66, 4), rodillaC=2, pieC=20, gesto='grito'); return recoge(t, con(B, rodillaC=30), ACU) if t >= 2 else fases(t, [(0, I), (1, B), (2, con(B, x=0))])
BOLA = dict(pelvis=(0, 0, 0), pecho=(48, 0, 0), cabeza=(34, 0, 0), musloC=(126, 8), rodillaC=140, pieC=-20, musloL=(130, 8), rodillaL=142, pieL=-20, brazoC=(66, 10, 0), codoC=80, brazoL=(66, 10, 0), codoL=80, gesto='furia')
def rueda(t):  # hombro al suelo, bola, espalda y en pie
    if t < .12: return con(ACU, pelvis=(40, 0, 0), pecho=(34, 0, 0), cabeza=(10, 0, 0), brazoC=(110, 14, 0), codoC=30, brazoL=(110, 14, 0), codoL=30)
    if t > .92: return con(ACU, gesto='furia')
    u = (t - .12) / .8; return con(BOLA, vuelta=70 + 250 * u, dz=float(np.interp(t * 7, [1, 2, 3, 4, 5, 6], [-.14, .12, -.22, -.92, -1.06, -.96])))
def deslizada(t):  # entrada de fútbol, casi tumbado
    I = dict(giro=10, pelvis=(-14, 0, 0), pecho=(-6, 0, 0), cabeza=(16, 0, 0), z=-.22, musloC=(74, 6), rodillaC=50, pieC=10, musloL=(40, 8), rodillaL=100, pieL=-20, brazoC=(-50, 40, 0), codoC=40, brazoL=(40, 40, 0), codoL=60, gesto='furia')
    B = dict(giro=18, pelvis=(0, 0, 0), pecho=(24, 0, 0), cabeza=(26, 0, 0), vuelta=-54, dz=-.86, x=.10, musloC=(38, 4), rodillaC=2, pieC=30, musloL=(74, 14), rodillaL=112, pieL=-10, brazoC=(-34, 50, 0), codoC=20, brazoL=(70, 50, 0), codoL=30, gesto='grito')
    return fases(t, [(0, I), (.99, con(I, vuelta=-30, dz=.42, z=0)), (1, B), (2, con(B, x=.16))]) if t < 2 else claves(t, [(2, B), (2.5, con(B, vuelta=-40, dz=-.80, rodillaC=40))]) if t < 2.5 else ACU
def hombro(t):
    I = con(GU, pelvis=(26, -14, 0), pecho=(24, -26, 0), cabeza=(-34, 30, 0), z=-.30, sueloC=(-.62, .10, -44, .34), sueloL=(.36, 0, 0, .34), brazoC=(20, 10, 0), codoC=120, gesto='furia')
    B = con(GU, pelvis=(26, 20, 0), pecho=(26, 56, 0), cabeza=(-28, -60, 0), x=.30, z=-.28, sueloC=(-.80, .04, -50, .34), sueloL=(.54, 0, 0, .34), brazoC=(24, -6, 0), codoC=128, brazoL=(-40, 40, 0), codoL=70, gesto='grito'); return fases(t, [(0, I), (1, B), (2, con(B, x=.36)), (3, con(GU, pecho=(-6, 0, 0), z=-.24))])
def airepuno(t):
    B = con(AI, giro=16, pelvis=(14, 16, 0), pecho=(18, 34, 0), cabeza=(-24, -44, 0), musloC=(-6, 8), rodillaC=84, brazoC=(100, 0, 0), codoC=2, brazoL=(-30, 34, 0), codoL=100, escala={'manoC': 1.25}, gesto='grito'); return fases(t, [(0, con(AI, pecho=(0, -26, 0), brazoC=(-40, 30, 0), codoC=118, escala={'manoC': 1})), (1, B), (2, B), (3, con(AI, escala={'manoC': 1}))])
def picado(t):  # cae con la pierna por delante
    I = con(AI, pelvis=(-10, 0, 0), pecho=(16, 0, 0), musloC=(118, 6), rodillaC=130, musloL=(110, 8), rodillaL=128, gesto='furia')
    B = con(AI, giro=20, pelvis=(-20, 0, 0), pecho=(6, 0, 0), cabeza=(-2, 0, 0), musloC=(66, 2), rodillaC=0, pieC=24, musloL=(110, 10), rodillaL=132, brazoC=(-60, 44, 0), codoC=24, brazoL=(-50, 60, 0), codoL=50, gesto='grito'); return fases(t, [(0, I), (1, B), (2, B), (2.3, con(ACU, gesto='furia')), (3, GU)]) if t < 2 else ACU if t < 2.6 else con(GU, z=-.30)
def martillo(t):  # junta los puños arriba y los baja como un mazo
    I = con(GU, pelvis=(-14, 0, 0), pecho=(-22, 0, 0), cabeza=(6, 0, 0), x=-.10, z=-.06, brazoC=(190, -14, 0), codoC=50, brazoL=(190, -14, 0), codoL=50, escala={'manoC': 1.1, 'manoL': 1.1}, gesto='furia')
    B = con(GU, pelvis=(30, 0, 0), pecho=(36, 0, 0), cabeza=(-40, 0, 0), x=.24, z=-.38, sueloC=(-.56, 0, -34, .36), sueloL=(.48, 0, 0, .36), brazoC=(116, -16, 0), codoC=4, brazoL=(116, -16, 0), codoL=4, escala={'manoC': 1.4, 'manoL': 1.4}, gesto='grito')
    return fases(t, [(0, con(I, brazoC=(120, -10, 0), brazoL=(120, -10, 0))), (.86, I), (1, B), (2, con(B, brazoC=(92, -16, 0), brazoL=(92, -16, 0), z=-.44)), (3, con(GU, escala={'manoC': 1, 'manoL': 1}))])
def palmada(t):  # abre los brazos y pega con las dos palmas a la vez
    I = con(GU, giro=20, pelvis=(-6, 0, 0), pecho=(-16, 0, 0), cabeza=(6, 0, 0), x=-.08, brazoC=(84, 84, 0), codoC=14, brazoL=(84, 84, 0), codoL=14, manos=('abierta', 'abierta'), gesto='risa')
    B = con(GU, pelvis=(14, 0, 0), pecho=(18, 0, 0), cabeza=(-20, 0, 0), x=.22, z=-.24, sueloL=(.46, 0, 0, .36), brazoC=(100, -12, 0), codoC=10, brazoL=(100, -12, 0), codoL=10, manos=('abierta', 'abierta'), escala={'manoC': 1.3, 'manoL': 1.3}, gesto='grito'); return fases(t, [(0, con(I, brazoC=(50, 60, 0), brazoL=(50, 60, 0))), (.86, I), (1, B), (2, con(B, x=.26)), (3, con(GU, escala={'manoC': 1, 'manoL': 1}))])
def dospies(t, B2={}):  # salta, encoge y estira las dos suelas; cae de espaldas
    I = con(AI, vuelta=-24, pecho=(26, 0, 0), musloC=(120, 8), rodillaC=128, pieC=20, musloL=(116, 8), rodillaL=126, pieL=20, gesto='furia')
    B = {**dict(giro=8, pelvis=(0, 0, 0), pecho=(14, 0, 0), cabeza=(30, 0, 0), vuelta=-68, musloC=(20, 5), rodillaC=0, pieC=30, musloL=(28, 5), rodillaL=4, pieL=30, brazoC=(-20, 56, 0), codoC=30, brazoL=(40, 60, 0), codoL=40, gesto='grito'), **B2}
    return fases(t, [(0, con(I, vuelta=-6, rodillaC=100, rodillaL=100)), (.7, I), (1, B), (1.99, con(B, vuelta=-76))]) if t < 2 else claves(t, [(2, con(tirado(0), dz=-.5)), (2.4, tirado(0)), (3, tirado(1))])
def dospies_sofa(t): return dospies(t, dict(brazoC=(150, 40, 0), codoC=130, brazoL=(150, 40, 0), codoL=130, gesto='risa'))
def cabezazo(t, mano={}):  # coge impulso con el cuello y mete la frente
    I = con(GU, pelvis=(-10, 0, 0), pecho=(-20, 0, 0), cabeza=(-26, 0, 0), x=-.08, z=-.16, **{**dict(brazoC=(-30, 40, 0), codoC=80, brazoL=(-30, 40, 0), codoL=80), **mano}, gesto='cerrado')
    B = con(GU, pelvis=(26, 0, 0), pecho=(34, 0, 0), cabeza=(16, 0, 0), x=.24, z=-.22, sueloC=(-.50, 0, -36, .34), sueloL=(.42, 0, 0, .34), **{**dict(brazoC=(-60, 34, 0), codoC=60, brazoL=(-60, 34, 0), codoL=60), **mano}, gesto='grito'); return fases(t, [(0, I), (1, B), (2, con(B, x=.28)), (3, GU)])
def cabezalata(t):  # aplasta la lata con la frente
    P = cabezazo(t, dict(brazoC=(120, 6, 0), codoC=128)); return con(P, lleva={'petaca': 'C'})
# ---- especiales ----
def lanzapesa(t):  # la voltea y la suelta; al soltarla la mano queda vacía
    I = con(GU, **PZ, pelvis=(0, -34, 0), pecho=(-10, -50, 0), cabeza=(0, 64, 0), x=-.14, z=-.26, brazoC=(-70, 40, 0), brazoL=(90, 10, 0), codoL=10, gesto='furia')
    B = con(GU, pelvis=(18, 28, 0), pecho=(26, 44, 0), cabeza=(-28, -56, 0), x=.26, z=-.28, sueloC=(-.60, 0, -44, .34), sueloL=(.50, 0, 0, .34), brazoC=(118, 0, 0), codoC=4, brazoL=(-56, 34, 0), codoL=60, gesto='grito'); return fases(t, [(0, con(I, brazoC=(10, 30, 0))), (.65, I), (.99, con(B, **PZ, brazoC=(90, 0, 0)))]) if t < 1 else fases(t, [(1, B), (2, con(B, brazoC=(134, 4, 0))), (3, GU)])
def balanceo(t):  # dos vueltas: baja al frente y sube
    I = con(GU, **PZ, pelvis=(30, 0, 0), pecho=(26, 0, 0), cabeza=(-40, 0, 0), z=-.46, x=-.10, brazoC=(-50, 10, 0), brazoL=(-50, 20, 0), codoL=12, gesto='furia')
    M = con(GU, **PZ, pelvis=(10, 0, 0), pecho=(6, 10, 0), cabeza=(-10, -10, 0), z=-.30, x=.16, sueloL=(.48, 0, 0, .36), brazoC=(82, 4, 0), brazoL=(-30, 34, 0), codoL=60, pesa=1.2, gesto='grito')
    B = con(GU, **PZ, giro=14, pelvis=(-6, -8, 0), pecho=(-12, -14, 0), cabeza=(-8, 10, 0), z=-.02, x=.26, sueloC=(-.30, 0, -44, .34), brazoC=(148, 6, 0), brazoL=(-44, 36, 0), codoL=40, pesa=1.35, gesto='grito')
    return fases(t, [(0, con(I, pesa=1, z=-.2)), (.6, con(I, pesa=1)), (1, M), (1.4, con(I, pesa=1.1, x=.10)), (1.7, B), (2, con(B, brazoC=(176, 10, 0))), (3, con(GU, **PZ, pesa=1))])
def arranque(t):  # de cuclillas a brazo arriba: nadie salta por encima
    I = con(ACU, **PZ, brazoC=(20, 4, 0), brazoL=(-30, 40, 0), codoL=40, gesto='furia')
    B = con(GU, **PZ, giro=14, pelvis=(-2, 0, 0), pecho=(-6, 4, 0), cabeza=(-26, 0, 0), z=.06, sueloC=(-.20, .06, -52, .34), sueloL=(.20, .04, -46, .34), brazoC=(146, 12, 0), brazoL=(-30, 60, 0), codoL=50, pesa=1.35, gesto='grito'); return fases(t, [(0, con(I, pesa=1)), (.5, con(I, pesa=1)), (1, B), (2, con(B, z=-.02)), (3, con(GU, **PZ, pesa=1))])
def lanzalata(t):  # la tira por encima del hombro, rápida
    L = dict(lleva={'petaca': 'C'}); I = con(GU, **L, pelvis=(-4, -20, 0), pecho=(-12, -34, 0), cabeza=(0, 44, 0), x=-.10, z=-.18, brazoC=(-150, 30, 0), codoC=100, brazoL=(84, 10, 0), codoL=20, gesto='risa')
    B = con(GU, pelvis=(12, 18, 0), pecho=(16, 34, 0), cabeza=(-18, -46, 0), x=.16, z=-.22, sueloL=(.42, 0, 0, .34), brazoC=(-256, 0, 0), codoC=6, brazoL=(-40, 34, 0), codoL=70, gesto='risa'); return I if t < 1 else fases(t, [(1, B), (2, con(B, brazoC=(-280, 4, 0))), (3, con(GU, brazoC=(-350, 24, 0)))])
M_ = dict(lleva={'mando': 'C'})
def pausa(t):  # enseña el mando y aprieta PAUSA
    I = con(GU, **M_, pelvis=(0, -20, 0), pecho=(-6, -30, 0), cabeza=(0, 40, 0), brazoC=(20, 20, 0), codoC=120, gesto='burla')
    B = con(GU, **M_, pelvis=(8, 18, 0), pecho=(10, 34, 0), cabeza=(-10, -44, 0), x=.16, z=-.20, sueloL=(.44, 0, 0, .36), brazoC=(98, 0, 0), codoC=4, brazoL=(-30, 40, 0), codoL=90, gesto='risa'); return fases(t, [(0, I), (.6, con(I, z=-.18)), (1, B), (2, con(B, brazoC=(104, 0, 0))), (3, con(GU, **M_))])
def machaca(t):  # ráfaga: los dos puños a la vez, uno va y otro viene
    if t <= 1 or t >= 2: return fases(t, [(0, con(GU, pecho=(6, -20, 0), z=-.24, gesto='furia')), (1, con(GU, pecho=(14, 20, 0), z=-.26, x=.10, gesto='furia')), (2, con(GU, pecho=(14, 20, 0), z=-.26, x=.12, gesto='grito')), (3, GU)])
    k = int((t - 1) * 8 - 1e-6) ; h = k == 7
    if h: return con(directo(1.5), escala={'manoC': 1.6})
    w = 1 if k % 2 else -1; alto = (0, 16, -10, 10)[k % 4]; a = dict(brazoC=(94 + alto, 0, 0), codoC=2, brazoL=(-20, 30, 0), codoL=118) if w > 0 else dict(brazoL=(94 + alto, -4, 0), codoL=2, brazoC=(-20, 30, 0), codoC=118); return con(GU, pelvis=(10, 14 * w, 0), pecho=(18, 34 * w, 0), cabeza=(-22, -44 * w, 0), x=.16, z=-.28 + .03 * w, sueloC=(-.46, 0, -30, .36), sueloL=(.42, 0, 0, .36), **a, escala={'manoC' if w > 0 else 'manoL': 1.35, 'manoL' if w > 0 else 'manoC': .9}, gesto='grito')
# ---- Toño: guantazos con la mano abierta, humo y juguetes; nunca tiene prisa ----
AB1 = dict(manos=('abierta', 'puno'))
def guantazo(t):  # de revés a palma, con el brazo suelto
    I = con(GU, **AB1, pelvis=(0, -22, 0), pecho=(-4, -40, 0), cabeza=(2, 46, 0), x=-.08, z=-.12, brazoC=(60, 70, 0), codoC=34, brazoL=(10, 26, 0), codoL=90, gesto='normal')
    B = con(GU, **AB1, pelvis=(6, 22, 0), pecho=(8, 46, 0), cabeza=(-8, -50, 0), x=.18, z=-.18, sueloL=(.44, 0, 0, .36), brazoC=(100, -14, 0), codoC=6, brazoL=(-26, 34, 0), codoL=70, escala={'manoC': 1.4}, gesto='furia'); return fases(t, [(0, con(I, escala={'manoC': 1})), (.8, con(I, escala={'manoC': 1})), (1, B), (2, con(B, brazoC=(96, -34, 0), pecho=(8, 56, 0))), (3, con(GU, escala={'manoC': 1}))])
def empujon(t):  # apoya las dos manos y lo aparta
    I = con(GU, pelvis=(-2, 0, 0), pecho=(-6, 0, 0), cabeza=(4, 0, 0), x=-.04, brazoC=(60, 16, 0), codoC=100, brazoL=(60, 16, 0), codoL=100, manos=('abierta', 'abierta'), gesto='cerrado')
    B = con(GU, pelvis=(12, 0, 0), pecho=(14, 0, 0), cabeza=(-18, 0, 0), x=.24, z=-.24, sueloC=(-.52, 0, -30, .36), sueloL=(.46, 0, 0, .36), brazoC=(90, 2, 0), codoC=2, brazoL=(90, 2, 0), codoL=2, manos=('abierta', 'abierta'), escala={'manoC': 1.3, 'manoL': 1.3}, gesto='normal'); return fases(t, [(0, I), (.86, con(I, x=-.10)), (1, B), (2, con(B, x=.28)), (3, con(GU, escala={'manoC': 1, 'manoL': 1}))])
def estirado(t): return dospies(t, dict(brazoC=(168, 30, 0), codoC=60, brazoL=(168, 30, 0), codoL=60, pecho=(-4, 0, 0), manos=('abierta', 'abierta'), gesto='cerrado'))
def apoya(t):  # apoya la cabeza como para dormir y lo tumba
    I = con(GU, pecho=(-6, 0, -6), cabeza=(-4, 0, -18), brazoC=(-10, 14, 0), codoC=20, brazoL=(-10, 14, 0), codoL=20, manos=('abierta', 'abierta'), gesto='cerrado')
    B = con(I, pelvis=(20, 0, 0), pecho=(28, 0, 6), cabeza=(24, 0, 16), x=.24, z=-.20, sueloC=(-.46, 0, -30, .36), sueloL=(.40, 0, 0, .36), brazoC=(-34, 16, 0), brazoL=(-34, 16, 0)); return fases(t, [(0, I), (1, B), (2, con(B, x=.28)), (3, GU)])
def soplahumo(t):  # calada honda y suelta el humo
    I = con(GU, giro=8, pelvis=(-4, 0, 0), pecho=(-18, 0, 0), cabeza=(-16, 0, 0), z=-.08, brazoC=(96, 10, 0), codoC=132, brazoL=(6, 20, 0), codoL=60, gesto='cerrado')
    B = con(GU, pelvis=(12, 0, 0), pecho=(26, 0, 0), cabeza=(-14, 0, 0), x=.16, z=-.24, sueloL=(.44, 0, 0, .36), brazoC=(40, 46, 0), codoC=80, brazoL=(-30, 40, 0), codoL=50, manos=('abierta', 'puno'), gesto='susto'); return fases(t, [(0, con(I, pecho=(-4, 0, 0), cabeza=(-2, 0, 0))), (.7, I), (1, B), (2, con(B, pecho=(32, 0, 0))), (3, GU)])
def juguete(t):  # lo saca del bolsillo y lo tira de cuchara, sin mirar
    I = con(GU, pelvis=(0, -16, 0), pecho=(4, -26, 0), cabeza=(8, 10, 0), brazoC=(-34, 20, 0), codoC=60, brazoL=(20, 20, 0), codoL=80, gesto='cerrado')
    B = con(GU, **AB1, pelvis=(2, 14, 0), pecho=(-2, 24, 0), cabeza=(-2, -30, 0), x=.10, z=-.16, brazoC=(92, 6, 0), codoC=14, brazoL=(-10, 30, 0), codoL=70, gesto='burla'); return fases(t, [(0, I), (.7, con(I, z=-.2)), (1, B), (2, con(B, brazoC=(128, 8, 0))), (3, GU)])
def agarre(t):  # engancha y estampa
    I = con(GU, pecho=(14, 10, 0), x=.10, brazoC=(74, 24, 0), codoC=30, brazoL=(74, 24, 0), codoL=30, manos=('abierta', 'abierta'), gesto='furia'); B = con(I, x=.20, brazoC=(92, -4, 0), codoC=40, brazoL=(92, -4, 0), codoL=40, z=-.24)
    F = con(GU, pelvis=(20, -30, 0), pecho=(30, -44, 0), cabeza=(-30, 50, 0), x=.14, z=-.40, brazoC=(66, -10, 0), codoC=10, brazoL=(60, 30, 0), codoL=10, gesto='grito'); return fases(t, [(0, I), (1, B), (1.6, con(B, pelvis=(-12, 14, 0), pecho=(-20, 26, 0), brazoC=(150, 0, 0), brazoL=(150, 0, 0), z=-.10)), (2, F), (2.4, F), (3, GU)])
# ---- recibir ----
ABI = dict(manos=('abierta', 'abierta'))
def dano(t):  # en la cara
    A_ = con(GU, pelvis=(-10, -10, 0), pecho=(-18, -20, 6), cabeza=(-8, -16, 18), brazoC=(-10, 60, 0), codoC=40, brazoL=(40, 64, 0), codoL=30, x=-.16, z=-.16, sueloC=(-.44, 0, 0, .36), sueloL=(.24, .06, 24, .34), gesto='dolor'); return claves(t, [(0, A_), (.3, con(A_, cabeza=(-14, -20, 22), pecho=(-24, -24, 6))), (1, con(GU, pecho=(8, -6, 0), cabeza=(10, 4, 0), gesto='dolor'))], sal)
def danobajo(t):  # en la barriga: se dobla
    A_ = con(GU, pelvis=(16, 0, 0), pecho=(38, 6, 0), cabeza=(-22, -6, 0), brazoC=(70, 10, 0), codoC=96, brazoL=(64, 16, 0), codoL=100, x=-.22, z=-.30, sueloC=(-.34, 0, -20, .36), sueloL=(.14, 0, -12, .36), gesto='susto'); return claves(t, [(0, A_), (.35, con(A_, pecho=(52, 6, 0), z=-.36, gesto='dolor')), (1, con(GU, pecho=(16, 0, 0), z=-.24, gesto='dolor'))], sal)
def vuela(t):  # 0 sale despedido, .5 arriba, 1 cae de cabeza
    B = dict(pelvis=(0, 10, 0), pecho=(-22, 10, 0), cabeza=(14, -14, 10), musloC=(50, 12), rodillaC=50, pieC=-20, musloL=(24, 16), rodillaL=70, pieL=-30, brazoC=(120, 60, 0), codoC=24, brazoL=(110, 70, 0), codoL=30, gesto='dolor', **ABI); return claves(t, [(0, con(B, vuelta=-34)), (.5, con(B, vuelta=-78, musloC=(76, 12), pecho=(-14, 10, 0))), (1, con(B, vuelta=-124, brazoC=(150, 40, 0), brazoL=(150, 50, 0), musloC=(60, 12), musloL=(70, 12)))])
def tirado(t): B = dict(pelvis=(0, 0, 0), pecho=(-6, 0, 0), cabeza=(6, -20, 6), musloC=(6, 14), rodillaC=16, pieC=-10, musloL=(40, 16), rodillaL=74, pieL=-10, brazoC=(60, 72, 0), codoC=20, brazoL=(30, 70, 0), codoL=30, vuelta=-88, dz=-1.02, gesto='mareo', **ABI); return claves(t, [(0, con(B, dz=-.90, musloC=(50, 14), musloL=(70, 14), gesto='dolor')), (1, B)])
def levanta(t): return claves(t, [(0, con(tirado(1), gesto='dolor')), (.4, dict(pelvis=(10, 0, 0), pecho=(40, 0, 0), cabeza=(-10, 0, 0), musloC=(100, 10), rodillaC=120, pieC=0, musloL=(110, 10), rodillaL=124, pieL=0, brazoC=(-30, 30, 0), codoC=20, brazoL=(20, 40, 0), codoL=40, vuelta=-14, dz=-.72, gesto='dolor'))]) if t <= .4 else claves(t, [(.41, con(ACU, gesto='furia')), (1, GU)])
def mareo(t): a, b = sin(2 * pi * t), cos(2 * pi * t); return con(GU, pelvis=(4 * a, 0, 5 * b), pecho=(10 + 8 * a, 6 * b, 10 * b), cabeza=(14 + 16 * a, 0, 20 * b), z=-.24, x=.05 * a, brazoC=(14 + 10 * a, 14, 0), codoC=16, brazoL=(20 - 10 * a, 14, 0), codoL=20, gesto='mareo', **ABI)
def derrota(t): return con(tirado(1), gesto='mareo', cabeza=(6, -20 + 8 * sin(2 * pi * t), 6))
def trago(t):  # de un golpe y se limpia con el brazo
    H = con(GU, giro=12, lleva={'petaca': 'L'}, z=-.10, brazoL=(24, 36, 0), codoL=112); D = con(H, pecho=(-16, 0, 0), cabeza=(-24, 12, -4), brazoL=(92, 34, 0), codoL=84, gesto='cerrado'); L = con(H, pecho=(8, 0, 0), cabeza=(-2, 0, 0), brazoC=(66, 10, 0), codoC=126, gesto='risa'); return claves(t, [(0, H), (.22, D), (.40, con(D, cabeza=(-30, 12, -4), z=-.05)), (.58, con(D, cabeza=(-26, 12, -4))), (.74, L), (1, con(GU, giro=0, lleva={'petaca': 'L'}))])
def salto(t): return A.salto(t)
F_ = lambda p, a, r: (p, a, r)
CLIPS = dict(reposo=(12, .9, 1, reposo), anda=(10, .55, 1, anda), dash=(8, .36, 1, dash), atras=(2, .2, 0, atras), cubre=(2, .06, 0, cubre), cubregolpe=(3, .2, 0, cubregolpe), cubrebajo=(1, .1, 0, cubrebajo),
    salto=(8, 1, 0, salto), aterriza=(3, .10, 0, A.aterriza), doble=(9, .32, 0, A.doble), impulso=(3, .16, 0, A.impulso), jab=(F_(1, 2, 2), .3, 0, jab), gancho=(F_(2, 2, 3), .3, 0, gancho), barrido=(F_(2, 2, 3), .4, 0, barrido), lanza=(F_(2, 2, 4), .5, 0, lanza),
    directo=(F_(2, 2, 3), .4, 0, directo), aire1=(F_(1, 2, 2), .3, 0, aire1), aire2=(F_(2, 2, 2), .3, 0, aire2), aire3=(F_(3, 2, 3), .4, 0, aire3), agarre=(F_(1, 3, 4), .5, 0, agarre), dano=(4, .3, 0, dano), danobajo=(4, .3, 0, danobajo), vuela=(6, 1, 0, vuela), tirado=(2, .1, 0, tirado), levanta=(5, .3, 0, levanta), mareo=(8, .9, 1, mareo),
    patada=(F_(1, 2, 2), .3, 0, patada), patadafrontal=(F_(2, 2, 2), .4, 0, patadafrontal), patadagiro=(F_(3, 2, 2), .5, 0, patadagiro), agachado=(2, .08, 0, agachado), punobajo=(F_(1, 2, 2), .3, 0, punobajo), patadabaja=(F_(1, 2, 2), .3, 0, patadabaja),
    rueda=(8, .5, 0, rueda), deslizada=(F_(1, 3, 2), .5, 0, deslizada), hombro=(F_(2, 2, 2), .4, 0, hombro), airepuno=(F_(1, 2, 2), .3, 0, airepuno), picado=(F_(1, 2, 2), .4, 0, picado),
    trago=(10, .63, 0, trago), carga=(4, .4, 1, A.carga), suelta=(7, .42, 0, A.suelta), embiste=(3, .2, 0, A.embiste), golpe=(6, .32, 0, A.golpe), golpeup=(6, .30, 0, A.golpeup), puno=(6, .28, 0, A.puno), victoria=(12, 1.0, 1, A.victoria), burla=(20, 1.1, 0, A.burla))
PROPIOS = dict(rodrigo=dict(dosmanos=(F_(2, 2, 2), .5, 0, martillo), dospies=(F_(2, 2, 3), .6, 0, dospies), cabezazo=(F_(1, 2, 2), .4, 0, cabezazo), lanzalata=(F_(1, 2, 2), .4, 0, lanzalata), pesazo=(F_(3, 3, 4), .5, 0, pesazo), lanzapesa=(F_(4, 2, 3), .5, 0, lanzapesa), balanceo=(F_(3, 6, 4), .7, 0, balanceo), arranque=(F_(2, 3, 4), .6, 0, arranque), plomo=(F_(3, 2, 3), .5, 0, plomo)),
    charles=dict(dosmanos=(F_(2, 2, 2), .5, 0, palmada), dospies=(F_(2, 2, 3), .6, 0, dospies_sofa), cabezazo=(F_(1, 2, 2), .4, 0, cabezalata), barrigazo=(F_(3, 3, 3), .5, 0, barrigazo), pausa=(F_(3, 2, 3), .5, 0, pausa), machaca=(F_(2, 8, 3), .8, 0, machaca), panzazo=(F_(3, 2, 4), .6, 0, panzazo)),
    tono=dict(dosmanos=(F_(2, 2, 2), .5, 0, empujon), dospies=(F_(2, 2, 3), .6, 0, estirado), cabezazo=(F_(1, 2, 2), .4, 0, apoya), guantazo=(F_(2, 2, 3), .4, 0, guantazo), soplahumo=(F_(3, 3, 2), .7, 0, soplahumo), juguete=(F_(2, 2, 2), .5, 0, juguete)))
def instala(id_):
    """Pone los clips de la pelea en lugar de los de antes, conservando la ropa y los objetos de cada cabro."""
    A.viste(id_); viejos = dict(A.CLIPS); C = dict(CLIPS); C.update(PROPIOS[id_])
    for k in ('carga', 'suelta', 'victoria', 'burla'): n, d, b, _ = C[k]; C[k] = (n, d, b, viejos[k][3])
    if id_ == 'tono':  # el cigarro no se le cae nunca, salvo al beber
        fuma = lambda f: lambda t: (lambda P: P if 'petaca' in P.get('lleva', {}) else {**P, 'lleva': {'cigarro': 'B'}})(dict(f(t))); C = {k: (n, d, b, fuma(f)) for k, (n, d, b, f) in C.items()}
    A.CLIPS.clear(); A.FASES = {}
    for k, (n, d, b, f) in C.items():
        if isinstance(n, tuple): p, a, r = n; T = [*np.linspace(0, .85 if p > 1 else .3, p), *(1 + .999 * (np.arange(a) + (.0 if a > 1 else .5)) / max(1, a)), *(2 + (np.arange(r) + .35) / r)]; A.FASES[k] = (p, a, r); A.CLIPS[k] = (len(T), d, 0, (lambda T, f: lambda t: f(float(T[int(round(t * (len(T) - 1)))])))(T, f))
        else: A.CLIPS[k] = (n, d, b, f)
    A.BARRIL.clear(); A.BARRIL.update({'golpe', 'golpeup'} if id_ == 'rodrigo' else set()); print(id_, sum(v[0] for v in A.CLIPS.values()), 'fotogramas')
