# Añadir un escenario al duelo
1. Copia `playanoche.py`, `terraza.py`, `neones.py` o `rio.py` con el nombre nuevo y cambia `fondo`, `barra`, `jamon` (lo que cuelga) y `primer`. Piezas comunes en `comun.py`.
   En un PC solo se ve de y 820 a 1700, y el marcador tapa hasta 940: lo que da nombre al sitio va entre 940 y 1180.
2. `python3 hornea.py <id> x` y copia `out/<id>/*.webp` a `client/assets/lucha/<id>/`.
3. `python3 scripts/suelo-alto.py <id>` (añádelo a la lista) da `sy` y el color de `suelo`; `python3 arte/escenarios/mini.py <id>` hace la miniatura y la foto de la sala.
4. Añádelo a `LUGAR` (y a `PRESTADA` si no tiene canción) en client/src/lucha/bar.js, a `SITIO` en ciudad.js, a `PIEZAS` en scripts/ciudad.mjs (`node scripts/ciudad.mjs`) y a `LUGARES` en shared/modes.js. El menú lo coge solo.
5. Míralo en 1280x720, 844x390 y 390x844. Como mucho tres cosas moviéndose.

Sonido propio: una función por escenario en `arte/ambientes.py` (ocho segundos que encajan consigo mismos) y `python3 arte/ambientes.py <id>`. Lo pone solo `sonido.js`.

## Fondo pintado y con capas (de momento, solo terraza)

1. `python3 hornea.py terraza x` saca las láminas y después `python3 terraza_real.py` repinta encima cielo, cordillera, ciudad, barra y público, con las piezas de `real.py` (cielo, sierra, edificios, contraluz, madera). Lo lejano va a media resolución.
2. Se copian a `client/assets/lucha/terraza/` y se pasa `scripts/suelo-alto.py` y `mini.py`.
3. En `bar.js`, `capas: { nombre: [altura, cuánto sigue a la cámara, orden] }` y `fy` (altura del fondo). Cuanto más lejos, más sigue a la cámara. Las mismas alturas van en `mini.py`. Una lámina pintada en Pinokio entra igual: opaca la del cielo, transparentes las demás.
