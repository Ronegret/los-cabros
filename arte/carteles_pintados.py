# Carteles de la sala y miniaturas de la arena a partir de los fondos pintados: python3 arte/carteles_pintados.py
from PIL import Image
A = 'client/assets/'
for e, x in (('playa', 700), ('feria', 760)):
    b = Image.open(f'{A}lucha/{e}/fondo.webp').convert('RGBA')
    b.alpha_composite(Image.open(f'{A}lucha/{e}/barra.webp').convert('RGBA').crop((0, 0, 3280, b.height - 1228)), (0, 1228))
    w = 1880; h = round(w * 620 / 800); b.crop((x, 1845 - h, x + w, 1845)).convert('RGB').resize((800, 620), Image.LANCZOS).save(f'{A}sala/lugar-{e}.webp', quality=86, method=6)
for e, c, h, y in (('azotea', 'azotea', 195, 215), ('bodega', 'casa', 176, 40)):
    f = Image.open(f'{A}lucha/{e}/pintado.webp').convert('RGBA'); k = round(2400 * h / 460); f = f.crop((0, 1200 - k, 2400, 1200)); d = Image.open(f'{A}lucha/{e}/{c}.webp').convert('RGBA'); d = d.resize((2140, round(d.height * 2140 / d.width)), Image.LANCZOS)
    y0 = 0 if e == 'bodega' else max(0, k - 900); f.alpha_composite(d.crop((0, y if e == 'azotea' else 0, 2140, min(d.height, (y if e == 'azotea' else 0) + k - y0))), (130, y0)); f.convert('RGB').resize((460, h), Image.LANCZOS).save(f'{A}lucha/{e}/mini.webp', quality=88, method=6)
