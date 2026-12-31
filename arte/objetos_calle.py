# Objetos pintados de la calle (arte/objetos-calle) en lugar de los hechos por código. En «antes» están los viejos, de los que salen el hueco y el pie de cada uno.
# python3 arte/objetos_calle.py
import pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parent; N = R / 'objetos-calle'; V = N / 'antes'; SAL = R.parent / 'client/assets/aventura'
ab = lambda p: Image.open(p).convert('RGBA')
def nuevo(n, an=0, al=0):
    im = ab(N / f'{n}.webp'); im = im.crop(im.getbbox()); k = an / im.width if an else al / im.height
    return im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')
guarda = lambda im, n: im.save(SAL / f'{n}.webp', quality=92, method=6)
# mismo centro y mismo pie que el viejo: (dibujo, alto)
for n, (f, al) in dict(conos=('conos', 160), contenedor=('contenedor_vidrio', 250), farola=('farola', 540), fuente=('fuente_agua', 480), hamaca=('hamaca', 300), palmera=('palmera', 560), tablas=('tablas', 400), valla=('valla', 240), vending=('vending', 540)).items():
    v = ab(V / f'{n}.webp'); x0, _, x1, y1 = v.getbbox(); im = nuevo(f, al=al); pie = v.height - y1; W = max(v.width, im.width + 4)
    H = im.height + pie + 4; L = Image.new('RGBA', (W, H)); L.paste(im, (max(2, min(W - im.width - 2, (x0 + x1 - im.width) // 2)), 4)); guarda(L, n)
v = ab(V / 'sombrilla.webp'); L = Image.new('RGBA', v.size); L.paste(nuevo('sombrilla', an=395), (18, 13)); L.paste((0, 0, 0, 0), (0, 231, *v.size)); guarda(L, 'sombrilla')
v = ab(V / 'globos.webp'); L = Image.new('RGBA', v.size); L.paste(v.crop((0, 540, 300, 640)), (0, 540)); im = nuevo('globos', an=296); L.alpha_composite(im, (2, 556 - im.height)); guarda(L, 'globos')
v = ab(V / 'caballito.webp'); L = Image.new('RGBA', v.size); palo = v.crop((180, 0, 220, 40)); [L.paste(palo, (180, y)) for y in range(0, 560, 40)]; L.alpha_composite(v.crop((0, 546, 420, 590)), (0, 546)); im = nuevo('caballito', al=380); L.alpha_composite(im, (200 - round(im.width * 0.4), 552 - im.height)); guarda(L, 'caballito')
# género de las tiendas: se limpia el hueco alargando una columna vacía y se pone lo pintado
def limpia(im, x0, y0, x1, y1, col): im.paste(im.crop((col, y0, col + 1, y1)).resize((x1 - x0, y1 - y0)), (x0, y0))
def pon(im, n, x, pie, an): o = nuevo(n, an=an); im.alpha_composite(o, (x, pie - o.height))
q = ab(V / 'casa_quiosco.webp'); limpia(q, 326, 412, 1034, 668, 610); pon(q, 'genero_prensa', 330, 670, 350); pon(q, 'genero_golosinas', 688, 670, 342); guarda(q, 'casa_quiosco')
q = ab(V / 'casa_heladeria.webp'); limpia(q, 112, 662, 908, 864, 235); pon(q, 'helados', 118, 866, 390); pon(q, 'helados', 512, 866, 390); guarda(q, 'casa_heladeria')
q = ab(V / 'casa_taquilla.webp'); o = nuevo('taquillero', an=366); o = o.crop((0, 0, 366, round(o.height * 0.61))); q.alpha_composite(o, (527, 747 - o.height)); guarda(q, 'casa_taquilla')
q = ab(V / 'casa_bar.webp')
for x in (140, 398): limpia(q, x, 752, x + 242, 870, 143); pon(q, 'botellas_bar', x + 2, 880, 238)
guarda(q, 'casa_bar')
q = ab(V / 'casa_chiringuito.webp')
for x in (150, 390, 946, 1184): limpia(q, x, 588, x + 238, 698, 146); pon(q, 'botellas_bar', x, 708, 236)
guarda(q, 'casa_chiringuito')
