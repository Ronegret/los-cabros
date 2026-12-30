"""Portada provisional en cómic, con dibujos que ya están en el juego. Uso: python3 arte/portada.py
La portada animada definitiva la prepara diseño (diseno/portada-v5) y sustituirá a esta."""
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw, ImageChops
A = 'client/assets/'
bar = Image.open(A + 'lucha/bar/fondo.webp').convert('RGB')
fig = lambda n: Image.open(f'{A}sala/{n}.webp').convert('RGBA')

def pinta(W, H, alto, sep, sale):
    e = max(W / bar.width, H / bar.height); f = bar.resize((round(bar.width * e), round(bar.height * e)), Image.LANCZOS)
    x, y = (f.width - W) // 2, (f.height - H) // 2; f = ImageEnhance.Brightness(f.crop((x, y, x + W, y + H)).filter(ImageFilter.GaussianBlur(W / 640))).enhance(.62)
    # luz cálida detrás de los dos, y el suelo oscuro para que se lean los botones
    luz = Image.new('L', (W, H)); ImageDraw.Draw(luz).ellipse((W * .02, H * .12, W * .98, H * 1.15), fill=150); luz = luz.filter(ImageFilter.GaussianBlur(W / 9))
    f = Image.composite(ImageChops.screen(f, Image.new('RGB', (W, H), (122, 62, 14))), f, luz)
    for n, lado, giro in (('rodrigo-golpe', -1, 0), ('charles-golpe', 1, 1)):
        p = fig(n); k = H * alto / p.height; p = p.resize((round(p.width * k), round(H * alto)), Image.LANCZOS)
        if giro: p = p.transpose(Image.FLIP_LEFT_RIGHT)
        cx = W / 2 + lado * W * sep; px, py = round(cx - p.width / 2), round(H * .985 - p.height)
        s = Image.new('L', (W, H)); ImageDraw.Draw(s).ellipse((cx - p.width * .5, H * .95, cx + p.width * .5, H * 1.0), fill=170); f.paste((14, 5, 8), (0, 0), s.filter(ImageFilter.GaussianBlur(W / 160))); f.paste(p, (px, py), p)
    f.save(sale, quality=86, optimize=True); print(sale, f.size)

pinta(1920, 1056, .74, .31, 'client/portada/h.jpg')
pinta(1410, 1056, .74, .235, 'client/portada/v.jpg')
