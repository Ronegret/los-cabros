// Lo propio de cada cabro en la arena y el duelo (diseño: diseno/FICHAS-PELEA.md). Un archivo por personaje; ayudas en util.js y en sim.js.
// normal: cadena de golpes { d daño, dd daño en duelo, cd recuperación, a alcance, k empuje, l elevación }; cargado, especial y super: (sim, p, botones, carga, pulsaciones)
// trago: { nombre, cuenta, n, dura, anda, hace, acaba }; pega/recibe/duele: antes de dar, antes de recibir (false = no llega) y después de recibir
// golpe: al lanzar el normal; tic: cada paso; mueve: lo que desplaza al propio jugador, dentro de la predicción (sin azar); estado: número para dibujarlo
import rodrigo from './rodrigo.js';
import charles from './charles.js';
import migue from './migue.js';
import polonio from './polonio.js';
import tono from './tono.js';
import vegano from './vegano.js';
import carreno from './carreno.js';
import luis from './luis.js';
import isa from './isa.js';
import jano from './jano.js';
import peter from './peter.js';
import sammy from './sammy.js';
export const PELEA = { rodrigo, charles, migue, polonio, tono, vegano, carreno, luis, isa, jano, peter, sammy, marcial: { ...rodrigo, frase: '¡Segundos fuera!' }, luchin: { ...tono, frase: '¡En directo!' } };
