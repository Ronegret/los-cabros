# Un archivo por cabro

Cada personaje tiene dos archivos y solo se tocan esos dos:

- `shared/cabros/<id>.js`: lo que cuenta para el juego (servidor y cliente).
- `client/src/cabros/<id>.js`: cómo se ve (solo cliente). Lo que no se defina sale de `client/src/cabros/base.js`.

## Juego: `shared/cabros/<id>.js`

```js
export default {
  carga: { nombre, desc, t, freno },     // t: segundos hasta la carga máxima (0.7 a 1.1). freno: 0..1, velocidad al andar cargando
  vuelo: { n, vy, vx, flota, cae },      // n impulsos tras el doble salto (1-3), fuerza vertical (440-600) y horizontal (60-260), segundos de planeo (0.4-1.2) y velocidad de caída al planear (110-220)
  paso(p, lv, btn) {},                   // opcional: empujón propio al soltar (vx, vy, dash, gr, jmp, slam). Se predice en el cliente: SIN azar, reloj ni nada que no esté en p
  lanza(sim, p, btn, lv) {},             // el poder, lv de 0+ a 1. Obligatorio
  cae(sim, p, lv) {},                    // opcional: aterrizaje si `paso` puso p.slam = 1
};
```

- El toque corto sigue lanzando el especial de siempre (`shared/specials.js`); `lanza` solo llega si se ha cargado. El Ki y la espera ya se cobran fuera.
- `btn & 4` es apuntar arriba.
- Herramientas: `sim.shoot(k, x, y, vx, vy, { own: p.id, dmg, r, life, g, splash, pierce: true, hits: {}, homing, roll, rebote, fire, wait, e })` (`e` es el tamaño del dibujo, `s_<k>`; `wait` retrasa la salida), `sim.area(p, x, y, radio, daño, empuje, elevación, aturde)`, `sim.explode(x, y, radio, daño, p.id)`, `sim.heal(p, n)`, `sim.after(seg, fn)` (comprobar dentro `sim.players.has(p.id) && p.st === 0`), embestidas con `p.rush`, `p.rushN = 0`, `p.rushDmg`, `p.rushR`, y `sim.ev('cabro', { p: p.id, k: 'lo que sea', x, y })` para avisar al dibujo. Redondear x e y de los avisos. Azar solo con `sim.rng()`.
- Coordenadas: `p.x, p.y` son los pies; mide 74 px de alto; el centro es `p.y - 44`; `p.face` es 1 o -1. Pantalla de unos 1066 x 600.
- Multiplicar por `c.melee` o `c.range` de `CHARACTERS[p.ch]` según toque.

### Equilibrio

Daño total a un solo rival, medido en aventura con `dano.mjs`: con carga 0,5 entre 40 y 60; con carga 1 entre 65 y 95. Los de poco alcance o más riesgo, arriba; los de lejos y seguros, abajo. Curar o aturdir resta daño. Aturdir nunca más de 1,3 s. Más carga siempre es mejor que menos.

## Dibujo: `client/src/cabros/<id>.js`

Mismas funciones que `base.js` (leerlo). `g` es la escena: `g.puff(x, y, n, tinte)`, `g.burst('chispa'|'trozo'|'fuego'|'humo', x, y, n, tinte)`, `g.flashImg(textura, x, y, escala0, escala1, ms, { add, tint, rot, a, flip })`, `g.aro(x, y, r0, r1, color, ms, grosor, chato)`, `g.estela(v, color, alfa, ms)`, `g.float(x, y, texto, '#color', tamaño)`, `g.shake(n)`, `g.gesto(v, 'furia'|'susto'|'risa'|'mareo', seg)`, `g.tweens`, `g.time.delayedCall`, `g.add`. `v` es el muñeco: `x`, `y` (pies), `face`, `rig`.

- Todo lo que se cree debe destruirse solo. Como mucho unos 6 objetos nuevos por llamada en `carga` y `planea`, que se llaman muchas veces por segundo; tiene que ir fino en un móvil.
- Texturas propias en `arte(T)`: `T('s_mio', ancho, alto, p => ...)` para un proyectil `mio`, `T('x_<id>_algo', ...)` para efectos. El lápiz `p` está en `client/src/pen.js` y hay ejemplos en `client/src/art.js`: contorno grueso oscuro y color plano, igual que el resto. `s_<k>` y las texturas nuevas se dibujan al triple (`S`); para mostrarlas a su tamaño, escala 1/3.
- `pose.extra(o, rig)` devuelve `{ rot, y, sx, sy }` (radianes, px, factores) para una forma propia de correr, cargar o volar. `o` trae `t, dt, vx, vy, ground, chg (-1 si no carga), vuelo, stun, win`; `rig.ph` es la fase de zancada.
- Sin emojis. Textos en español. El efecto no puede tapar a los personajes más de un cuarto de segundo.
