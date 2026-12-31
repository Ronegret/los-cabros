"""Sonidos propios del duelo, hechos con ruido y ondas (sin grabaciones ni librerias de terceros).
Uso: python3 arte/sonidos.py [carpeta]   Necesita numpy, scipy y ffmpeg. Sin carpeta, client/assets/sfx."""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'client', 'assets', 'sfx')
R = np.random.default_rng(7)
T = lambda d: np.arange(int(d * SR)) / SR
ruido = lambda d: R.uniform(-1, 1, int(d * SR))
def filtro(x, lo=None, hi=None, n=2):
    if lo and hi: return sosfilt(butter(n, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
    return sosfilt(butter(n, lo or hi, 'highpass' if lo else 'lowpass', fs=SR, output='sos'), x)
def baja(d, f0, f1, k=18):  # tono que cae: el cuerpo del golpe
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * k); return np.sin(2 * np.pi * np.cumsum(f) / SR)
cae = lambda d, k: np.exp(-T(d) * k)
def pon(b, x, en=0., v=1.):
    i = int(en * SR); n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * v
    return b
def barra(d, base, razones, k, v=None):  # metal o cristal: parciales que no son armonicos
    t = T(d); return sum((v[i] if v else 1 / (i + 1)) * np.sin(2 * np.pi * base * r * t + i) * np.exp(-t * k * (1 + i * .45)) for i, r in enumerate(razones))
METAL = [1, 1.51, 2.31, 2.93, 4.07, 5.4]

def puno():
    b = np.zeros(int(.2 * SR)); pon(b, baja(.2, 210, 70, 30) * cae(.2, 26)); pon(b, filtro(ruido(.09), 500, 3400) * cae(.09, 60), 0, 1.5); return b
def patada():
    b = np.zeros(int(.3 * SR)); pon(b, baja(.3, 160, 46, 22) * cae(.3, 15), 0, 1.2); pon(b, filtro(ruido(.14), 250, 1800) * cae(.14, 38), 0, 1.6); return b
def metal():
    b = np.zeros(int(.65 * SR)); pon(b, barra(.65, 330, METAL, 7), 0, .5); pon(b, baja(.3, 150, 50) * cae(.3, 16), 0, 1.); pon(b, filtro(ruido(.05), 2000, 9000) * cae(.05, 90)); return b
def lata():
    b = np.zeros(int(.42 * SR))
    for en, v, f in [(0, 1, 1480), (.09, .5, 1640), (.17, .3, 1390), (.23, .18, 1720)]: pon(b, barra(.18, f, METAL, 34), en, v * .7); pon(b, filtro(ruido(.03), 2500, 9000) * cae(.03, 120), en, v)
    return b
def cristal():
    b = np.zeros(int(.7 * SR)); pon(b, filtro(ruido(.16), 2200, 8500) * cae(.16, 26), 0, 1.)
    for _ in range(26): f = R.uniform(2300, 7600); pon(b, barra(.2, f, [1, 1.47, 2.09], R.uniform(18, 45)), R.uniform(0, 1) ** 2 * .45, R.uniform(.08, .32))
    return b
def madera():
    b = np.zeros(int(.5 * SR)); pon(b, baja(.25, 170, 70) * cae(.25, 18), 0, .9)
    for en, v in [(0, 1), (.03, .8), (.075, .6), (.13, .45), (.2, .3), (.3, .18)]:
        q = ruido(.07) * cae(.07, 55); pon(b, sum(filtro(q, f * .9, f * 1.1) for f in (420, 910, 1650)), en, v * 3)
    return b
def barril():
    b = np.zeros(int(.75 * SR)); t = T(.75); pon(b, (np.sin(2 * np.pi * 88 * t) + .6 * np.sin(2 * np.pi * 171 * t) + .3 * np.sin(2 * np.pi * 263 * t)) * np.exp(-t * 7)); pon(b, madera(), 0, .55); return b
def resbala():
    t = T(.42); f = 1500 * np.exp(-t * 3.4) + 200 + 30 * np.sin(t * 60); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t * 60) * np.minimum(1, (.42 - t) * 12) * .8
def blando():  # jamon y bocata
    b = np.zeros(int(.26 * SR)); pon(b, filtro(ruido(.26), 160, 900) * cae(.26, 24), 0, 2.4); pon(b, baja(.2, 130, 60) * cae(.2, 22), 0, .9); return b
def campana():
    b = np.zeros(int(1.3 * SR))
    for en in (0, .17): pon(b, barra(1.1, 1180, [1, 2.0, 2.76, 5.4], 4.2, [1, .5, .6, .2]), en, .6)
    return b
def latido():  # un compas exacto, para repetir
    b = np.zeros(int(.86 * SR)); pon(b, baja(.2, 78, 42, 14) * cae(.2, 16)); pon(b, baja(.2, 70, 38, 14) * cae(.2, 18), .22, .7); return b
def voces(d, n, tono, formas, sube=0., corta=None):  # mucha gente a la vez: dientes de sierra desafinados por los formantes de una vocal
    t = T(d); x = np.zeros(len(t))
    for _ in range(n):
        f = tono * 2 ** R.uniform(-.55, .6); en = R.uniform(0, .16); vib = 1 + .012 * np.sin(2 * np.pi * R.uniform(4, 6.5) * t + R.uniform(0, 6)) + sube * np.sin(np.pi * np.minimum(1, t / d))
        s = 2 * ((np.cumsum(f * vib) / SR + R.uniform()) % 1) - 1; a = np.clip((t - en) * 9, 0, 1) * np.clip((d - R.uniform(0, .3) * d - t) * 6, 0, 1); x += s * a * R.uniform(.5, 1)
    x = x / n + ruido(d) * .05 * np.clip(t * 8, 0, 1) * np.clip((d - t) * 4, 0, 1)
    return sum(filtro(x, f * .82, f * 1.2) * v for f, v in formas)
def uh(): return voces(.95, 34, 170, [(400, 1.), (800, .7), (2500, .1)], .14)
def ovacion():
    d = 2.4; b = voces(d, 46, 215, [(640, 1.), (1250, .8), (2700, .3)], .1); m = np.max(np.abs(b)); t = T(d)
    for _ in range(150): en = R.beta(1.4, 1.8) * (d - .1); pon(b, filtro(ruido(.035), 900, 3600) * cae(.035, 110), en, m * R.uniform(.25, .8))
    return b * np.minimum(1, (d - t) * 1.6)
def murmullo():  # cuatro segundos que encajan consigo mismos; el archivo repite un poco para poder cortar por dentro
    d = 4.; n = int(d * SR); x = np.zeros(n)
    for _ in range(90):
        q = voces(R.uniform(.12, .32), 1, R.uniform(100, 230), [(R.uniform(350, 700), 1.), (R.uniform(900, 1900), .6)]); i = R.integers(n); idx = (i + np.arange(len(q))) % n; x[idx] += q * np.hanning(len(q))
    for _ in range(5): q = barra(.25, R.uniform(2100, 3300), [1, 1.5, 2.2], 20); i = R.integers(n); idx = (i + np.arange(len(q))) % n; x[idx] += q * .02
    return np.tile(x, 2)[:int(4.4 * SR)]
def redoble():
    d = 5.6; b = np.zeros(int(d * SR)); en = 0.
    while en < d - .1: k = en / d; pon(b, filtro(ruido(.06), 350, 5200) * cae(.06, 60) + .5 * baja(.06, 210, 170) * cae(.06, 50), en, (.25 + .75 * k) * R.uniform(.8, 1)); en += .052 - .012 * k
    return b
# nombre: funcion y pico
TODO = {'puno': (puno, .9), 'patada': (patada, .95), 'metal': (metal, .9), 'lata': (lata, .7), 'cristal': (cristal, .75), 'madera': (madera, .9), 'barril': (barril, .95), 'resbala': (resbala, .6), 'blando': (blando, .9),
        'campana': (campana, .7), 'latido': (latido, .95), 'uh': (uh, .7), 'ovacion': (ovacion, .8), 'murmullo': (murmullo, .6), 'redoble': (redoble, .75)}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k, (f, pico) in TODO.items():
        x = f(); x = np.tanh(x / np.max(np.abs(x)) * 1.5); x *= pico / np.max(np.abs(x))
        if k != 'murmullo': n = int(.004 * SR); x[-n:] *= np.linspace(1, 0, n)
        p = os.path.join(OUT, f'{k}.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', p], input=(x * 32767).astype('<i2').tobytes(), check=True)
        F = np.abs(np.fft.rfft(x)) ** 2; c = np.sum(F * np.fft.rfftfreq(len(x), 1 / SR)) / np.sum(F); print(f'{k:9} {len(x) / SR:.2f} s  volumen {20 * np.log10(np.sqrt(np.mean(x ** 2))):.0f} dB  centro {c:.0f} Hz  {os.path.getsize(p) // 1024} KB')
