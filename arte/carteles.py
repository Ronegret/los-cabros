# Carteles de Duelo y Aventura con los fondos pintados: python3 arte/carteles.py <carpeta con barrio-a-sin-rotulo.webp y cielo-barrio.webp>
import sys
from PIL import Image
A, B = 'client/assets/', sys.argv[1] + '/'
def corta(i, x, y, w): return i.crop((x, y, x + w, y + round(w * 620 / 800))).resize((800, 620), Image.LANCZOS).convert('RGB')
corta(Image.open(A + 'lucha/bar/fondo.webp'), 900, 180, 1480).save(A + 'sala/cartel-lucha.webp', quality=84, method=6)
c = Image.open(B + 'cielo-barrio.webp').convert('RGBA'); c.alpha_composite(Image.open(B + 'barrio-a-sin-rotulo.webp').convert('RGBA'))
corta(c, 1190, 20, 1190).save(A + 'sala/cartel-etapas.webp', quality=84, method=6)
