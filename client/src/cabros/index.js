// Animación y efectos de cada cabro, un archivo por personaje. Lo que no defina cada uno sale de base.js
import base from './base.js';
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
const mix = m => ({ ...base, ...m, pose: { ...base.pose, ...m.pose } });
export const ESTILO = Object.fromEntries(Object.entries({ rodrigo, charles, migue, polonio, tono, vegano, carreno, luis, isa, jano, peter, sammy, marcial: rodrigo, luchin: tono }).map(([k, m]) => [k, mix(m)]));
