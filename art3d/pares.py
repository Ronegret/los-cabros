"""Láminas para comparar con el dibujo: el personaje en la misma actitud, sobre fondo dorado. uso: pares.py <clip:n> <salida.webp>"""
import sys; from estudio2 import *; import animaciones as A; from PIL import Image, ImageFilter
e = Estudio2('rodrigo', '/tmp/art/rod2.npz', '/tmp/glb/rod_Image_0.png', 1300, 40); e.encuadra(5); c, i = sys.argv[1].split(':'); P, g, m, b = A.pose(c, int(i)); e.posa(P, 'furia', barril=b); e.foto('/tmp/art/par.png')
a = Image.open('/tmp/art/par.png'); q = a.getbbox(); a = a.crop(q); W, H = 580, 940; k = min(W * .94 / a.width, H * .88 / a.height); a = a.resize((int(a.width * k), int(a.height * k)))
Y, X = np.mgrid[0:H, 0:W]; r = np.hypot((X - W * .5) / W, (Y - H * .4) / H); f = np.clip(1 - r * 1.35, 0, 1)[..., None] ** 1.5; F = Image.fromarray((V(26, 9, 5) + f * V(120, 58, 12)).astype('uint8')); x, y = (W - a.width) // 2, H - a.height - 40
h = Image.new('RGBA', (W, H)); h.paste(Image.new('RGBA', a.size, (255, 170, 40, 255)), (x, y), a); F.paste(h.filter(ImageFilter.GaussianBlur(14)), (0, 0), h.filter(ImageFilter.GaussianBlur(14))); F.paste(a, (x, y), a); F.save(sys.argv[2], quality=88)
