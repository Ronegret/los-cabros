// Hojas de fotogramas de la lucha. Las generan art3d/hornea.py y art3d/empaqueta.py
import rodrigo from './anim-rodrigo.js';
import charles from './anim-charles.js';
import tono from './anim-tono.js';
import carreno from './anim-carreno.js';
import isa from './anim-isa.js';
import migue from './anim-migue.js';
import luis from './anim-luis.js';
import vegano from './anim-vegano.js';
import sammy from './anim-sammy.js';
import jano from './anim-jano.js';
import polonio from './anim-polonio.js';
import { LISTOS } from '../../../shared/lucha/golpes.js';
import { figurin, NUEVE } from './nueve/clips.js';
const TODOS = { rodrigo, charles, tono, ...Object.fromEntries(NUEVE.map((id, i) => [id, i % 2 ? figurin('charles', charles) : figurin('rodrigo', rodrigo)])), carreno, isa, migue, luis, vegano, sammy, jano, polonio };
export const ANIM = Object.fromEntries(Object.keys(LISTOS).map(id => [id, TODOS[id]])); // los provisionales no se cargan
