// Mandos fáciles del móvil: palanca y tres botones (Golpe, Salto, Especial), iguales en duelo, arena, fiesta y aventura.
// Convierte gestos en los mismos botones (BTN) del teclado y el mando: las reglas y el online no se enteran.
import { BTN } from '../../shared/config.js';

const { L, R, U, D, JUMP, ATK, DASH, SPEC, BURLA, PATADA, COMPA } = BTN, LADO = L | R, DOS = ATK | PATADA;
const MANTEN = 280, DOBLE = 300, SEGUIDO = 650, CARRERA = 16, RECIEN = 100; // ms de mantener, doble toque y cadena; tics andando antes de echar a correr; ms que cuenta un arriba o abajo recién pulsado (6 tics)

// yo: lo que cuenta la escena de tu cabro (input.yo). Además de Ki y trago:
//   aire, f (lado al que mira, 1 o -1), ob (lleva algo en la mano), da (su golpe acaba de acertar), corre (conviene echar a correr),
//   rem (te toca hacer el CABROTITI), escudo (la arena: cubrirse es DASH), tabla (está sobre una tabla de la que puede bajar),
//   hondo (etapa con profundidad: arriba y abajo son andar; no hay cubrirse), cae (en el aire y fuera del tejado: el Especial lo salva)
export class Gestos {
  constructor(pide = () => {}) { this.pide = pide; this.limpia(); }
  limpia() { this.ud = -1e9; this.d = this.fijo = this.pulso = this.n = this.anda = this.ult = 0; this.g = null; this.toque = [0, -1e9]; this.ultGolpe = -1e9; }
  // Palanca. Dos empujones seguidos al mismo lado, soltando entre medias: esquiva o carrera. Uno justo tras acertar: persigue
  mueve(d, yo, t) {
    const a = this.d; this.d = d; const eje = yo?.hondo ? LADO | U | D : LADO, nuevo = d & eje & ~a; if (d & (U | D) & ~a) this.ud = t; if (!nuevo) return; const k = d & eje;
    if (yo?.da && (k & LADO) === (yo.f > 0 ? R : L)) { this.pulso |= DASH; this.toque = [0, -1e9]; return; }
    if (a) return; if (this.toque[0] & k && t - this.toque[1] < DOBLE) { this.pulso |= DASH; this.toque = [0, -1e9]; } else this.toque = [k, t];
  }
  // Con profundidad, arriba y abajo solo cambian el golpe si se acaban de pulsar: si ya ibas andando, no cuentan
  dir(yo, t) { return yo?.hondo && t - this.ud > RECIEN ? this.d & LADO : this.d; }
  baja(k, yo, t) {
    if (k === 'golpe') {
      // Puño y patada alternos dan la cadena entera sin aprenderla. Con arriba o con algo en la mano, siempre puño
      this.n = t - this.ultGolpe < SEGUIDO ? this.n + 1 : 0; this.ultGolpe = t; const b = this.n % 2 && !yo?.ob && !(this.dir(yo, t) & U) ? PATADA : ATK;
      this.g = { t, b }; this.pulso |= b;
    } else if (k === 'poder') { const q = poder(yo, this.dir(yo, t)); if (q === 'super' || q === 'trago') this.pide(q); else if (q === 'cae') this.pulso |= U | SPEC; else { this.fijo |= SPEC; this.pulso |= SPEC; } }
    else { const b = k === 'salto' ? JUMP : COMPA; this.fijo |= b; this.pulso |= b; }
  }
  sube(k) { if (k === 'golpe') this.g = null; else this.fijo &= ~(k === 'poder' ? SPEC : k === 'salto' ? JUMP : COMPA); }
  burla() { this.pulso |= BURLA; }
  // Una vez por tic de la partida
  lee(yo, t) {
    let b = this.d | this.fijo | this.pulso; this.pulso = 0; const g = this.g;
    // Mantener Golpe: golpe único. Se suelta un tic para que las reglas vean los dos botones nuevos a la vez; seguir manteniendo lo carga
    if (b & U) b &= ~D;
    if (g) { if (!g.largo && t - g.t >= MANTEN) { g.largo = 1; b &= ~DOS; } else b |= g.largo ? DOS : g.b; }
    if (yo?.corre && b & LADO) { if (++this.anda === CARRERA) b |= DASH; } else this.anda = 0;
    if (yo?.escudo && !yo.aire && !yo.tabla && b & D && !(b & (SPEC | JUMP))) b = (b & ~D) | DASH; // abajo = cubrirse, también en la arena
    return b;
  }
}
// Qué hace ahora mismo el botón Especial
export function poder(yo, d = 0) {
  if (!yo) return 'poder'; if (yo.rem) return 'remate'; if (yo.cae) return 'cae'; if (yo.aire) return 'poder';
  return yo.ki >= 99.5 ? 'super' : d & D && yo.tn > 0 ? 'trago' : 'poder';
}

// Lo justo para la Pausa y las primeras peleas en el móvil
export const GUIA = (modo, parejas, hondo) => [
  ['Palanca', hondo ? 'Moverte por la calle, también hacia el fondo y hacia delante' : modo === 'arena' ? 'Moverte. Abajo te cubres; abajo y a un lado, ruedas' : modo === 'etapas' ? 'Moverte. Abajo te cubres' : 'Moverte. Atrás o abajo te cubres'],
  ['Dos empujones', hondo ? 'Esquivar rodando, hacia cualquier lado' : modo === 'arena' ? 'Rodar, o esquivar en el aire' : 'Esquivar'],
  ['Golpe', 'Repite para encadenar. Arriba lo lanza. Mantén para el golpe fuerte'],
  ['Salto', 'Otra vez en el aire, doble salto'],
  ['Especial', 'Cambia según hacia dónde empujes. En ámbar: súper, o CABROTITI al ganar'],
  ...(parejas ? [['Compa', 'Un toque, ayuda. Mantén, relevo']] : []),
  ['Abajo + Especial', 'Echar un trago'],
];
