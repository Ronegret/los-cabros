# Añadir un escenario al duelo
1. Copia `playanoche.py`, `terraza.py`, `neones.py` o `rio.py` con el nombre nuevo y cambia `fondo`, `barra`, `jamon` (lo que cuelga) y `primer`. Piezas comunes en `comun.py`.
   En un PC solo se ve de y 820 a 1700, y el marcador tapa hasta 940: lo que da nombre al sitio va entre 940 y 1180.
2. `python3 hornea.py <id> x` y copia `out/<id>/*.webp` a `client/assets/lucha/<id>/`.
3. `python3 scripts/suelo-alto.py <id>` (añádelo a la lista) da `sy` y el color de `suelo`; `python3 arte/escenarios/mini.py <id>` hace la miniatura y la foto de la sala.
4. Añádelo a `LUGAR` (y a `PRESTADA` si no tiene canción) en client/src/lucha/bar.js, a `SITIO` en ciudad.js, a `PIEZAS` en scripts/ciudad.mjs (`node scripts/ciudad.mjs`) y a `LUGARES` en shared/modes.js. El menú lo coge solo.
5. Míralo en 1280x720, 844x390 y 390x844. Como mucho tres cosas moviéndose.

Sonido propio: una función por escenario en `arte/ambientes.py` (ocho segundos que encajan consigo mismos) y `python3 arte/ambientes.py <id>`. Lo pone solo `sonido.js`.

## Fondo pintado y con capas (los diez)

1. `python3 hornea.py <id> x` saca las láminas planas y `python3 pinta.py <id>` les da el acabado: bulto con luz desde arriba a la izquierda, resplandor de neones y bombillas, mar, arena, cielo y suelo según el material (`T` en pinta.py). Las piezas están en `real.py`. Escribe todo en `out/<id>/`.
2. En `fondo(parte=0)`, parte 1 devuelve solo lo lejano y parte 2 solo lo cercano, sin cielo ni mar: así sale en capas.
3. `club`, `santiago` y `bar` no tienen fondo por módulo: pinta.py lee sus láminas planas de git (03d2332). `terraza` y `santiago` pintan cielo, cordillera y ciudad con `terraza_real.py` y `santiago_real.py`, que llaman a pinta.py al acabar.
4. Se copian las `.webp` a `client/assets/lucha/<id>/` y se pasan `scripts/suelo-alto.py` (su `sy` y `suelo` van en bar.js) y `mini.py`.
5. En `bar.js`, `capas: { nombre: [altura, cuánto sigue a la cámara, orden] }` y `fy` (altura del fondo); pinta.py escribe las alturas al acabar. Las mismas van en `CA` de `mini.py`. Donde el sol o la luna se reflejan en el mar, el cielo sigue poco a la cámara para que el reflejo no se separe.
