import { TorneoSim } from './lucha/torneo.js';
import { HistoriaSim } from './lucha/historia.js';
import { LEVELS, levelIndex } from './levels.js';
import { RULES } from './config.js';
import { Sim } from './sim.js';
import { ArenaSim, STAGES as ARENAS, arenaLevel, think as arenaThink } from './arena.js';
import { LuchaSim } from './lucha/red.js';
import { LISTOS as LUCHAN } from './lucha/golpes.js';
import { BroncaSim } from './bronca/red.js';
import { LUCHADOR as BRONCAN, ESCENARIOS as BRONCAS } from './bronca/datos.js';
import { EtapaSim } from './aventura/red.js';
import { ETAPAS, CABROS as ANDAN } from './aventura/motor.js';
import { ANCHAS } from './aventura/etapas.js';
import { BarrilSim } from './barriles/red.js';
import { ETAPAS as BARRILES } from './barriles/motor.js';
import { PompaSim } from './pompas/red.js';
import { ETAPAS as POMPAS } from './pompas/motor.js';
import { ChapaSim } from './chapas/red.js';
import { CANCHAS } from './chapas/motor.js';
import { ParchisSim } from './parchis/red.js';
import { DuelSim, STAGES as DUELOS, stageLevel, think as duelThink } from './duel.js';

// Los modos que se ofrecen en la sala. arena, duelo y aventura son las versiones antiguas: siguen aquí hasta que se retiren, pero no se enseñan.
export const MENU = ['bronca', 'lucha', 'etapas', 'barriles', 'burbujas', 'chapas', 'parchis'];
// Escenarios del duelo. Uno nuevo: arte/escenarios/LEEME.md
const LUGARES = [
  { id: 'bar', name: 'El bar de los jamones', donde: 'El barrio' }, { id: 'playa', name: 'El chiringuito al atardecer', donde: 'Barcelona' }, { id: 'feria', name: 'La feria de noche', donde: 'El barrio' },
  { id: 'club', name: 'Club La Ola', donde: 'Barcelona' }, { id: 'santiago', name: 'Patio Buena Vista', donde: 'Santiago' },
  { id: 'playanoche', name: 'La fiesta en la playa', donde: 'Barcelona' }, { id: 'terraza', name: 'La terraza de la cordillera', donde: 'Santiago' }, { id: 'neones', name: 'El callejón de los neones', donde: 'Tokio' }, { id: 'rio', name: 'El paseo de las olas', donde: 'Río de Janeiro' }, { id: 'isla', name: 'La isla del volcán', donde: 'Pacífico' },
];
export const esLucha = m => m === 'lucha' || m === 'parejas' || m === 'torneo' || m === 'historia'; // los dos se pelean con el motor de shared/lucha
// Registro de modos. Para añadir otro estilo de juego basta con una subclase de Sim y una entrada aquí.
export const MODES = {
  arena: { id: 'arena', name: 'Arena', tag: 'Todos contra todos', desc: 'Sube el porcentaje del rival y mándalo fuera de la pantalla. De 2 a 5 jugadores, 3 vidas.', versus: true, stages: ARENAS, level: arenaLevel, make: (s, o) => new ArenaSim(s, o), think: arenaThink, rules: RULES.arena, music: 'arena' },
  // Duelo nuevo: motor propio con respuesta inmediata online (shared/lucha). De momento pelean solo los cabros que ya tienen sus golpes
  lucha: { id: 'lucha', name: 'Duelo', turnos: true, tag: 'Uno contra uno', desc: 'Combos, guardia, agarres y súper. Al mejor de 3 rondas; si sois más, quien gana se queda.', versus: true, stages: LUGARES, make: (s, o) => new LuchaSim(s, o), pelean: LUCHAN, niveles: 4, rules: RULES.duelo, music: 'duelo' },
  // Arena nueva, de 2 a 5: mismos golpes que el duelo nuevo y motor propio (shared/bronca). Los cabros sin dibujos pelean en silueta
  bronca: { id: 'bronca', name: 'Arena', tag: 'Todos contra todos', desc: 'Sube la cuenta de los demás y mándalos a la calle. De 2 a 5 cabros, 3 vidas y cosas que tirar.', versus: true, stages: Object.values(BRONCAS).map(({ id, name }) => ({ id, name })), make: (s, o) => new BroncaSim(s, o), pelean: BRONCAN, niveles: 4, rules: RULES.arena, music: 'arena' },
  // Para uno solo: modo historia y Aguante (shared/lucha/historia.js). relato: entre pelea y pelea manda quien juega
  historia: { id: 'historia', name: 'Modo historia', tag: 'Contra todos, y Rodd al final', desc: 'Una historia por cabro. Cada rival es más duro que el anterior.', versus: true, relato: 1, repite: 1, stages: LUGARES, make: (s, o) => new HistoriaSim(s, o), pelean: LUCHAN, niveles: 4, rules: RULES.duelo, music: 'duelo' },
  // El mismo motor con dos o tres cabros por jugador, o con dos jugadores por equipo (shared/lucha/parejas.js)
  parejas: { id: 'parejas', name: 'Duelo por parejas', tag: 'Dos contra dos', desc: 'Llevas dos cabros: uno pelea y el otro ayuda o le da el relevo. Gana quien tumbe a los dos.', versus: true, stages: LUGARES, make: (s, o) => new LuchaSim(s, { parejas: 1, ...o }), pelean: LUCHAN, niveles: 4, rules: RULES.duelo, music: 'duelo' },
  // Los duelos seguidos, con sorteo y cuadro (shared/lucha/torneo.js). repite: dos personas pueden llevar al mismo cabro
  torneo: { id: 'torneo', name: 'Torneo de duelos', tag: 'Cuadro y campeón', desc: 'Sorteo, eliminatorias a un asalto y final al mejor de 3. Los demás miran. De 3 a 5 cabros.', versus: true, torneo: 1, repite: 1, minimo: 3, stages: LUGARES, make: (s, o) => new TorneoSim(s, o), pelean: LUCHAN, niveles: 4, rules: RULES.duelo, music: 'duelo' },
  duelo: { id: 'duelo', name: 'Duelo', tag: 'Uno contra uno', desc: 'Combos, bloqueos y súper. Al mejor de 3 rondas; si sois más, quien gana se queda.', versus: true, stages: DUELOS, level: id => ({ ...stageLevel(id), bounds: DuelSim.prototype.bounds() }), make: (s, o) => new DuelSim(s, o), think: duelThink, rules: RULES.duelo, music: 'duelo' },
  aventura: { id: 'aventura', name: 'Aventura', tag: 'Cooperativo por etapas', desc: 'Tres mundos con jefe final. Cada nivel superado desbloquea un personaje.', versus: false, stages: LEVELS, level: id => LEVELS[levelIndex(id)], make: (s, o) => new Sim(s, o), rules: RULES.aventura },
  // Aventura nueva: motor propio (shared/aventura), con compañeros de la máquina
  etapas: { id: 'etapas', name: 'Aventura', tag: 'Cooperativo por etapas', desc: 'Oleadas, plataformas y jefe final. Al ganar se suma un cabro.', versus: false, etapas: true, stages: [...ANCHAS, ...ETAPAS].map(e => ({ id: e.id, name: e.nombre })), make: (s, o) => new EtapaSim(s, o), pelean: ANDAN, rules: RULES.aventura },
  // Laberinto de casillas con barriles que explotan en cruz (shared/barriles). Entre todos contra los malos, o todos contra todos. solo: se puede jugar sin rival
  barriles: { id: 'barriles', name: 'Barrilazo', tag: 'Entre todos', desc: 'Un laberinto, barriles que explotan en cruz y una bodega llena de malos. De 1 a 5 cabros.', versus: true, solo: true, stages: Object.entries(BARRILES).map(([id, e]) => ({ id, name: e.name, donde: e.donde })), make: (s, o) => new BarrilSim(s, o), pelean: LUCHAN, niveles: 4, rules: RULES.arena },
  // Plataformas en una pantalla: se encierra a los malos en pompas y se revientan (shared/pompas). Usa las mismas formas que Barrilazo (room.barril)
  burbujas: { id: 'burbujas', name: 'Pompazo', tag: 'Entre todos', desc: 'Encierra a los malos en pompas y revienta todas las que puedas de golpe. Treinta pantallas y cinco jefes, de 1 a 5 cabros.', versus: true, solo: true, stages: Object.entries(POMPAS).map(([id, e]) => ({ id, name: e.name, donde: e.donde })), make: (s, o) => new PompaSim(s, o), pelean: LUCHAN, niveles: 4, rules: RULES.arena },
  // Mesa de aire con una portería por cabro: la forma de la mesa depende de cuántos quedan (shared/chapas)
  chapas: { id: 'chapas', name: 'Chapazo', tag: 'Cada uno por su cuenta o por equipos', desc: 'Una mesa de aire y una chapa que corre más a cada golpe. Dos, tres, cuatro o cinco lados, según cuántos seáis.', versus: true, stages: CANCHAS, make: (s, o) => new ChapaSim(s, o), pelean: LUCHAN, niveles: 4, rules: RULES.arena },
  // Ludo por turnos, con ataques y casillas de suerte (shared/parchis)
  parchis: { id: 'parchis', name: 'Cabrochís', tag: 'De dos a cinco', desc: 'Ludo de bar: un dado de diez caras, cuatro fichas, suerte y un ataque por cabro. Gana quien lleve antes sus fichas al barril.', versus: true, stages: [{ id: 'mesa', name: 'La mesa del bar', donde: 'Un poco de todo' }, { id: 'terraza', name: 'La terraza', donde: 'Más casillas seguras' }, { id: 'playa', name: 'La playa', donde: 'Más rayos: ataques a menudo' }, { id: 'club', name: 'La discoteca', donde: 'Mucha suerte, buena y mala' }], make: (s, o) => new ParchisSim(s, o), pelean: LUCHAN, niveles: 4, rules: RULES.arena },
};
