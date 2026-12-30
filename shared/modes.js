import { LEVELS, levelIndex } from './levels.js';
import { RULES } from './config.js';
import { Sim } from './sim.js';
import { ArenaSim, STAGES as ARENAS, arenaLevel, think as arenaThink } from './arena.js';
import { DuelSim, STAGES as DUELOS, stageLevel, think as duelThink } from './duel.js';

// Registro de modos. Para añadir otro estilo de juego basta con una subclase de Sim y una entrada aquí.
export const MODES = {
  arena: { id: 'arena', name: 'Arena', tag: 'Todos contra todos', desc: 'Sube el porcentaje del rival y mándalo fuera de la pantalla. De 2 a 5 jugadores, 3 vidas.', versus: true, stages: ARENAS, level: arenaLevel, make: (s, o) => new ArenaSim(s, o), think: arenaThink, rules: RULES.arena, music: 'arena' },
  duelo: { id: 'duelo', name: 'Duelo', tag: 'Uno contra uno', desc: 'Combos, bloqueos y súper. Al mejor de 3 rondas; si sois más, quien gana se queda.', versus: true, stages: DUELOS, level: id => ({ ...stageLevel(id), bounds: DuelSim.prototype.bounds() }), make: (s, o) => new DuelSim(s, o), think: duelThink, rules: RULES.duelo, music: 'duelo' },
  aventura: { id: 'aventura', name: 'Aventura', tag: 'Cooperativo por etapas', desc: 'Tres mundos con jefe final. Cada nivel superado desbloquea un personaje.', versus: false, stages: LEVELS, level: id => LEVELS[levelIndex(id)], make: (s, o) => new Sim(s, o), rules: RULES.aventura },
};
