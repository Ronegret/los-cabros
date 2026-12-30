"""Sonidos propios de la arena, hechos con ruido y ondas (sin grabaciones ni librerias de terceros). Usa las piezas de sonidos.py.
Uso: python3 arte/sonidos-arena.py [carpeta]   Necesita numpy, scipy y ffmpeg. Sin carpeta, client/assets/sfx."""
import os, subprocess
import numpy as np
from sonidos import SR, OUT, R, T, METAL, ruido, filtro, baja, cae, pon, barra, voces, madera

def anillo(x, q, en, v=1.):  # suma dando la vuelta: asi el trozo encaja consigo mismo
    i = np.arange(len(q)) + int(en * SR); np.add.at(x, i % len(x), q * v)
def cose(d, f):  # ruido que encaja: se funde el final con el principio
    m = int(.5 * SR); x = f(d + .5); k = np.linspace(0, 1, m); x[:m] = x[:m] * np.sqrt(k) + x[-m:] * np.sqrt(1 - k); return x[:int(d * SR)]
def eco(q, d, veces=5, cada=.17, k=.5):
    b = np.zeros(int(d * SR))
    for i in range(veces): pon(b, filtro(q, None, 5000 * .75 ** i), i * cada, k ** i)
    return b

def ciudad():  # azotea de noche: trafico lejano, brisa, grillos y un claxon perdido
    d = 6.; x = cose(d, lambda s: filtro(ruido(s), None, 260) * 2.2); t = T(d); x += cose(d, lambda s: filtro(ruido(s), 350, 900)) * (.35 + .25 * np.sin(2 * np.pi * t / d))
    for en in np.arange(0, d, .75):
        for j in range(3): anillo(x, np.sin(2 * np.pi * 4300 * T(.03)) * np.hanning(len(T(.03))), en + j * .055, .05)
    for f in (392, 494): anillo(x, filtro(np.sign(np.sin(2 * np.pi * f * T(.35))), None, 900) * np.hanning(len(T(.35))), 3.4, .05)
    return x
def feria():  # organillo lejano (melodia propia), gente y una campana
    d = 7.2; x = cose(d, lambda s: filtro(ruido(s), 200, 700) * .3); p = d / 24
    for i, n in enumerate([0, 7, 7, 4, 7, 7, 5, 9, 9, 2, 5, 5, 4, 7, 12, 9, 7, 4, 2, 5, 11, 12, 7, 4]):
        t = T(p * .9); f = 523.25 * 2 ** (n / 12); q = sum(a * np.sin(2 * np.pi * f * h * t + .25 * np.sin(2 * np.pi * 6 * t)) for h, a in ((1, 1), (2, .5), (3, .25))) * np.minimum(1, t * 60) * np.minimum(1, (p * .9 - t) * 30)
        anillo(x, filtro(q, None, 1800), i * p, .08 if i % 3 else .12)
    for _ in range(40): q = voces(R.uniform(.15, .4), 1, R.uniform(150, 330), [(R.uniform(400, 800), 1.), (R.uniform(1000, 2000), .6)]); anillo(x, q * np.hanning(len(q)) / (np.max(np.abs(q)) + 1e-9), R.uniform(0, d), .16)
    return x
def bodega():  # cueva: aire grave y gotas con eco
    d = 6.; x = cose(d, lambda s: filtro(ruido(s), 60, 210) * 1.6)
    for en, f in ((.5, 1250), (2.1, 980), (2.9, 1420), (4.7, 1120)): q = np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * (1 - np.exp(-T(.09) * 30)))) / SR) * cae(.09, 45); anillo(x, eco(q, 1.4), en, .5)
    anillo(x, eco(madera(), 1.6) * .1, 3.7); return x
def motor():  # la noria: motor grave y cadena; al acelerar se sube el tono
    d = 2.; t = T(d); x = .5 * np.sin(2 * np.pi * 55 * t) + .35 * np.sin(2 * np.pi * 110 * t) * (1 + .5 * np.sin(2 * np.pi * 8 * t)) + cose(d, lambda s: filtro(ruido(s), 250, 900) * .3)
    for i in range(8): anillo(x, barra(.12, 760, METAL, 40) + filtro(ruido(.12), 1500, 5000) * cae(.12, 80), i * .25, .3 if i % 2 else .45)
    return x
def rodar():  # barril rodando: duelas que golpean el suelo a cada vuelta
    d = 1.6; x = cose(d, lambda s: filtro(ruido(s), 70, 380) * 1.8)
    for i in range(16): anillo(x, baja(.12, 150, 85) * cae(.12, 28) + filtro(ruido(.12), 300, 1300) * cae(.12, 50), i * .1 + (i % 2) * .012, .9 if i % 4 == 0 else .5)
    return x
def sirena():  # aviso de la noria: dos bocinas de feria
    b = np.zeros(int(.95 * SR))
    for en, d in ((0, .28), (.36, .55)):
        t = T(d); q = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (311, 392, 466)); pon(b, filtro(q, 200, 2200) * np.minimum(1, t * 50) * np.minimum(1, (d - t) * 25), en)
    return b
def vacio():  # silbido de caida y porrazo contra algo alla abajo
    b = np.zeros(int(1.5 * SR)); t = T(.75); f = 1500 * np.exp(-t * 2.1); pon(b, np.sin(2 * np.pi * np.cumsum(f) / SR + .3 * np.sin(2 * np.pi * 9 * t)) * np.minimum(1, t * 30) * (1 - t / .75) ** .6, 0, .55)
    pon(b, baja(.4, 120, 36) * cae(.4, 11), .74); pon(b, madera(), .74, .5)
    for i in range(3): pon(b, barra(.25, 640 + 90 * i, METAL, 16), .84 + i * .11, .28 * .7 ** i)
    return b
def cobra():  # la cuenta: caja registradora, quien cae paga
    b = np.zeros(int(1.1 * SR)); pon(b, filtro(ruido(.05), 1500, 7000) * cae(.05, 70), 0, .8); pon(b, madera(), .06, .35); pon(b, barra(.95, 2093, [1, 2.0, 3.01], 5.5, [1, .4, .2]), .12, .7)
    for _ in range(12): pon(b, barra(.12, R.uniform(3200, 5600), [1, 1.5, 2.3], 38), R.uniform(.22, .6), R.uniform(.08, .2))
    return b
def tela():  # el paracaidas de mantel se abre
    b = np.zeros(int(.5 * SR)); pon(b, filtro(ruido(.13), 180, 1500) * cae(.13, 30), .02, 1.7)
    for i in range(5): pon(b, filtro(ruido(.06), 400, 2400) * np.hanning(int(.06 * SR)), .13 + i * .065, .5 * .72 ** i)
    return b
def cascotes():  # rebote contra la pared
    b = np.zeros(int(.8 * SR)); pon(b, baja(.35, 140, 44) * cae(.35, 13), 0, 1.2); pon(b, filtro(ruido(.2), 200, 1500) * cae(.2, 24), 0, 1.5)
    for _ in range(18): pon(b, filtro(ruido(.03), 700, 3200) * cae(.03, 130), .06 + R.uniform(0, 1) ** 1.6 * .6, R.uniform(.15, .6))
    return b
# nombre: funcion, pico y segundos que se repiten (0: suena una vez)
TODO = {'ciudad': (ciudad, .5, 6), 'feria': (feria, .55, 7.2), 'bodega': (bodega, .55, 6), 'motor': (motor, .6, 2), 'rodar': (rodar, .8, 1.6), 'sirena': (sirena, .6, 0), 'vacio': (vacio, .8, 0), 'cobra': (cobra, .7, 0), 'tela': (tela, .7, 0), 'cascotes': (cascotes, .95, 0)}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k, (f, pico, rep) in TODO.items():
        x = f(); x = np.tanh(x / np.max(np.abs(x)) * 1.4); x *= pico / np.max(np.abs(x)); salto = 0
        if rep: salto = abs(x[0] - x[-1]); x = np.tile(x, 2)[:int((rep + .4) * SR)]
        else: n = int(.01 * SR); x[-n:] *= np.linspace(1, 0, n)
        p = os.path.join(OUT, f'arena-{k}.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', p], input=(x * 32767).astype('<i2').tobytes(), check=True)
        F = np.abs(np.fft.rfft(x)) ** 2; c = np.sum(F * np.fft.rfftfreq(len(x), 1 / SR)) / np.sum(F); print(f'{k:9} {len(x) / SR:.2f} s  volumen {20 * np.log10(np.sqrt(np.mean(x ** 2))):.0f} dB  centro {c:.0f} Hz  costura {salto:.3f}  {os.path.getsize(p) // 1024} KB')
