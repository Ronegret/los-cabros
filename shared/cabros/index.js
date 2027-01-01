// Movimiento y poder cargado de cada cabro, un archivo por personaje. El contrato está en GUIA.md
import { PELEA } from '../pelea/index.js';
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
export const CABROS = { rodrigo, charles, migue, polonio, tono, vegano, carreno, luis, isa, jano, peter, sammy, marcial: { ...rodrigo }, luchin: { ...tono } }; // los dos últimos, con el poder de otro: los modos que lo usan ya no salen en el menú
for (const id in PELEA) CABROS[id].pelea = PELEA[id]; // golpes propios de la arena y el duelo
