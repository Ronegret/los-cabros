import { LEVELS, levelIndex } from './levels.js';
import { RULES } from './config.js';
import { Sim } from './sim.js';
import { ArenaSim, STAGES as ARENAS, arenaLevel, think as arenaThink } from './arena.js';
import { LuchaSim } from './lucha/red.js';
import { BroncaSim } from './bronca/red.js';
import { LUCHADOR as BRONCAN, ESCENARIOS as BRONCAS } from './bronca/datos.js';
import { LISTOS as LUCHAN } from './lucha/golpes.js';
import { DuelSim, STAGES as DUELOS, stageLevel, think as duelThink } from './duel.js';

// Registro de modos. Para añadir otro estilo de juego basta con una subclase de Sim y una entrada aquí.
export const MODES = {
  arena: { id: 'arena', name: 'Arena', tag: 'Todos contra todos', desc: 'Sube el porcentaje del rival y mándalo fuera de la pantalla. De 2 a 5 jugadores, 3 vidas.', versus: true, stages: ARENAS, level: arenaLevel, make: (s, o) => new ArenaSim(s, o), think: arenaThink, rules: RULES.arena, music: 'arena' },
  // Duelo nuevo: motor propio con respuesta inmediata online (shared/lucha). De momento pelean solo los cabros que ya tienen sus golpes
  lucha: { id: 'lucha', name: 'Duelo nuevo', tag: 'Uno contra uno', desc: 'Combos, guardia, agarres y súper. Al mejor de 3 rondas.', versus: true, stages: [{ id: 'bar', name: 'El bar de los jamones' }, { id: 'playa', name: 'El chiringuito al atardecer' }, { id: 'feria', name: 'La feria de noche' }], make: (s, o) => new LuchaSim(s, o), pelean: LUCHAN, rules: RULES.duelo, music: 'duelo' },
  // Arena nueva, de 2 a 5: mismos golpes que el duelo nuevo y motor propio (shared/bronca). Los cabros sin dibujos pelean en silueta
  bronca: { id: 'bronca', name: 'Arena nueva', tag: 'Todos contra todos', desc: 'Sube la cuenta de los demás y mándalos a la calle. De 2 a 5 cabros, 3 vidas y cosas que tirar.', versus: true, stages: Object.values(BRONCAS).map(({ id, name }) => ({ id, name })), make: (s, o) => new BroncaSim(s, o), pelean: BRONCAN, rules: RULES.arena, music: 'arena' },
  duelo: { id: 'duelo', name: 'Duelo', tag: 'Uno contra uno', desc: 'Combos, bloqueos y súper. Al mejor de 3 rondas; si sois más, quien gana se queda.', versus: true, stages: DUELOS, level: id => ({ ...stageLevel(id), bounds: DuelSim.prototype.bounds() }), make: (s, o) => new DuelSim(s, o), think: duelThink, rules: RULES.duelo, music: 'duelo' },
  aventura: { id: 'aventura', name: 'Aventura', tag: 'Cooperativo por etapas', desc: 'Tres mundos con jefe final. Cada nivel superado desbloquea un personaje.', versus: false, stages: LEVELS, level: id => LEVELS[levelIndex(id)], make: (s, o) => new Sim(s, o), rules: RULES.aventura },
};
