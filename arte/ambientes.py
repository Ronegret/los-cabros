"""El sonido de fondo de cada escenario del duelo: ocho segundos que encajan consigo mismos, hechos con ruido y ondas, sin grabaciones ni servicios de pago.
Uso: python3 arte/ambientes.py [lugar ...]   Escribe client/assets/sfx/amb-<lugar>.mp3 y comprueba que la costura no se oye."""
import os, subprocess, sys
import numpy as np
from sonidos import SR, T, filtro, baja, cae, barra, ruido, voces
D, N = 8., int(8 * SR); R = np.random.default_rng(11); t = np.arange(N) / SR; F = np.fft.rfftfreq(N, 1 / SR)
az = lambda a, b: R.uniform(a, b)
def mar(lo, hi, k=1.): # ruido que ya da la vuelta solo: se le da forma en frecuencia
    e = 1 / (1 + (lo / np.maximum(F, 1)) ** 4) / (1 + (F / hi) ** 4) / np.maximum(F, 20) ** (k / 2)
    x = np.fft.irfft(e * np.exp(2j * np.pi * R.uniform(size=len(F))), N); return x / np.sqrt(np.mean(x ** 2))
def onda(n, f=0., p=1.): return ((1 + np.sin(2 * np.pi * (n * t / D + f))) / 2) ** p # n vueltas enteras en los ocho segundos
def pon(b, x, en, v=1.): b[(int(en * SR) + np.arange(len(x))) % N] += x * v # lo que pasa del final sigue por el principio
def suave(x, a=.02, z=.05): n = len(x); q = np.arange(n) / SR; return x * np.clip(q / a, 0, 1) * np.clip((n / SR - q) / z, 0, 1)
def tono(d, f, forma=np.sin): q = np.interp(T(d), np.linspace(0, d, len(f)), f); return forma(2 * np.pi * np.cumsum(q) / SR)
def olas(n=2, fuerza=1.):
    x = mar(60, 420, 1.2) * (.35 + .65 * onda(n, 0, 1.5)); return (x + mar(500, 4200, .8) * onda(n, -.12, 4) * .8) * fuerza
def gaviota(d=.34): return suave(tono(d, [1500, 2350, 2100, 1300]) + .5 * tono(d, [3000, 4700, 4200, 2600]) + .2 * tono(d, [4500, 7000, 6300, 3900]), .03, .1)
def gaviotas(b, en, v):
    for i in range(3): pon(b, gaviota(az(.26, .36)), en + i * .42, v * (1 - i * .22))
def grillos(v, f=4300):
    return np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * 22 * t), 0, 1) ** 2 * (onda(8, 0, 3) + .6 * onda(6, .3, 4)) * v
def vaso(b, en, v): pon(b, suave(barra(.5, az(1900, 3100), [1, 1.5, 2.2, 3.1], 14), .001), en, v)
def brindis(b, en, v):
    for i in range(3): vaso(b, en + i * az(.05, .12), v * az(.6, 1))
def grito(b, en, v, tono_=260, d=.7): pon(b, suave(voces(d, 9, tono_, [(700, 1.), (1300, .8), (2700, .3)], .25), .05, .2), en, v)
def silbido(b, en, v): pon(b, suave(tono(.5, [1500, 2300, 2500]), .03, .06), en, v); pon(b, suave(tono(.6, [2300, 2700, 1500]), .03, .15), en + .56, v)
def chispas(b, n, v, lo=1200, hi=6000):
    for _ in range(n): d = az(.006, .025); pon(b, filtro(ruido(d), lo, hi) * cae(d, 160), az(0, D), v * az(.2, 1) ** 2)
def sala(v): return mar(70, 380, 1.) * v
def bar():
    b = sala(.5) + .1 * np.sin(2 * np.pi * 100 * t) # la nevera
    for en in (.9, 3.1, 5.2, 6.8): brindis(b, en, 2.2)
    for en in (2.2, 4.4, 7.4): pon(b, filtro(ruido(.09), 180, 900) * cae(.09, 45), en, 4) # vasos y banquetas en la madera
    pon(b, suave(filtro(ruido(1.1), 2500, 7000), .1, .4), 5.8, .7); return b # el grifo de cerveza
def playa():
    b = olas(2); gaviotas(b, 1.6, .7); gaviotas(b, 5.9, .4); brindis(b, 3.9, .8); return b
def feria():
    b = sala(.6); b += .5 * tono(D, 190 + 90 * onda(2)[::4000]) * (.4 + .6 * onda(2)) * onda(48, 0, .5) # la noria y los coches
    for en, k in ((.6, 1), (.85, 1.26), (1.1, 1.5), (4.6, 1), (4.75, 1), (4.9, 1.5)): pon(b, suave(barra(.7, 1050 * k, [1, 2, 2.76], 6), .001), en, 1.) # la tómbola
    grito(b, 2.4, 7, 330); grito(b, 6.3, 6, 380)
    for en in (3.4, 3.75, 7.2): pon(b, filtro(ruido(.06), 500, 4500) * cae(.06, 60), en, 5) # la caseta de tiro
    return b
def club():
    b = sala(.9) + mar(35, 90, .5) * .8
    for en, k in ((.8, 260), (3.3, 320), (5.7, 240)): grito(b, en, 8, k, .9)
    silbido(b, 2.1, 1.); silbido(b, 6.6, .7); brindis(b, 4.7, 1.6); pon(b, suave(filtro(ruido(1.6), 3500, 9000), .02, 1.4), 7., 1.1); return b # la máquina de humo
def santiago():
    b = sala(.55) + grillos(.55, 3900); 
    for en in (1.2, 2.9, 5.5): brindis(b, en, 1.7)
    grito(b, 3.7, 6, 250); chispas(b, 260, 2.2); return b # la parrilla
def playanoche():
    b = olas(2, .8); grito(b, 1.5, 7, 300); grito(b, 5.1, 6, 270); silbido(b, 3.4, .7); brindis(b, 6.7, 1.3); chispas(b, 120, 1.6); return b
def terraza():
    b = mar(120, 700, 1.) * (.4 + .6 * onda(1, 0, 1.4)) + mar(900, 2400, .6) * onda(1, .06, 3) * .3 + grillos(.45) # el viento que baja de la montaña
    brindis(b, 2.7, 1.3); brindis(b, 6.1, 1.); return b
def neones():
    b = mar(1800, 7000, .4) * (.1 + .09 * onda(5)) + sala(.5) + .16 * np.sign(np.sin(2 * np.pi * 120 * t)) * (R.uniform(size=N // 2000 + 1).repeat(2000)[:N] > .06) # la plancha y un neón que falla
    b = b * 1.; chispas(b, 200, 3)
    for en, k in ((1.4, 1), (1.62, 1.19), (1.95, .89), (5.6, 1.19), (5.9, 1.5)): pon(b, suave(barra(1.1, 1480 * k, [1, 2.76, 5.4], 4), .001), en, .7) # un móvil de viento
    for en in (3.2, 3.95, 7.1): pon(b, suave(tono(.09, [900, 1700]), .005, .04), en, 1.3) # gotas
    return b
def rio():
    b = olas(2, 1.15)
    for en in (1.1, 4.9): 
        for i in range(5): pon(b, suave(tono(.1, [2600, 3500, 2900]), .01, .03), en + i * .16, .5)
    silbido(b, 3., .5); grito(b, 6.4, 5, 320); gaviotas(b, 6.9, .3); return b
def isla():
    b = olas(2, .75) + mar(28, 95, .4) * (.7 + .9 * onda(1, .3, 2)) # el volcán por debajo de todo
    for en in (2.6, 6.2): x = filtro(ruido(1.8), 40, 260) * cae(1.8, 2.2); pon(b, suave(x, .04, .3), en, 9)
    chispas(b, 330, 3.2, 700, 5000) # las antorchas
    for en, k in ((.9, 1), (4.4, 1.2)):
        for i in range(4): pon(b, suave(tono(.16, np.array([1100, 1750, 1250]) * k), .02, .06), en + i * .24, .6 - i * .1) # un pájaro
    return b
LUGARES = {f.__name__: f for f in (bar, playa, feria, club, santiago, playanoche, terraza, neones, rio, isla)}
if __name__ == '__main__':
    for k, f in LUGARES.items():
        if sys.argv[1:] and k not in sys.argv[1:]: continue
        x = f(); x -= x.mean(); x /= np.sqrt(np.mean(x ** 2)); x = np.tanh(x * .3) / .3; x *= 10 ** (-23 / 20) / np.sqrt(np.mean(x ** 2)); pico = np.max(np.abs(x))
        y = np.r_[x, x[:int(.4 * SR)]]; p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'client', 'assets', 'sfx', f'amb-{k}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', p], input=(y * 32767).astype('<i2').tobytes(), check=True)
        q = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<i2') / 32768
        a, z = int(.1 * SR), int(8.1 * SR); salto = abs(q[z] - q[a]); normal = np.percentile(np.abs(np.diff(q)), 99); m = int(.02 * SR); r = np.corrcoef(q[a - m:a + m], q[z - m:z + m])[0, 1]
        P = np.abs(np.fft.rfft(x)) ** 2; print(f'{k:11} pico {pico:.2f}  costura {salto:.4f} (normal {normal:.4f}) parecido {r:.3f}  centro {np.sum(P * F) / np.sum(P):.0f} Hz  {os.path.getsize(p) // 1024} KB')
