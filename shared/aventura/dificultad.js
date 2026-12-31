// Dificultad de la aventura, toda en este archivo. 1 es lo normal: subir un número lo hace más duro, salvo en «aviso» y «respiro», donde más es más fácil.
// vida y dano de los enemigos; aviso: lo que tardan en pegar desde que avisan; respiro: lo que dura cansado un jefe; juntos: cuántos atacan a la vez a la misma persona.
export const NIVELES = {
  facil: { nombre: 'Fácil', vida: 0.75, dano: 0.65, aviso: 1.35, respiro: 1.35, juntos: 1 },
  normal: { nombre: 'Normal', vida: 1, dano: 1, aviso: 1, respiro: 1, juntos: 2 },
  dificil: { nombre: 'Difícil', vida: 1.25, dano: 1.3, aviso: 0.85, respiro: 0.8, juntos: 3 },
};
export const PREDETERMINADO = 'normal';
// Retoque propio de cada etapa, encima del nivel elegido
export const POR_ETAPA = { barrio: { vida: 1, dano: 1 }, poligono: { vida: 1.05, dano: 1.15 }, paseo: { vida: 1.05, dano: 1.1 }, feria: { vida: 1, dano: 0.95 }, metro: { vida: 0.95, dano: 0.85 }, torre: { vida: 1.05, dano: 1 }, calle: { vida: 1, dano: 1 }, poligono2: { vida: 1.1, dano: 1.2 }, paseo2: { vida: 1, dano: 0.95 }, feria2: { vida: 1.05, dano: 1.25 }, metro2: { vida: 1.05, dano: 1.1 }, torre2: { vida: 0.85, dano: 0.78 }, mercado2: { vida: 1, dano: 1.2 }, estadio2: { vida: 1, dano: 1.3 }, puerto2: { vida: 1.05, dano: 1.4 }, cerro2: { vida: 1.05, dano: 1.5 }, disco2: { vida: 1.05, dano: 1.4 }, nieve2: { vida: 1.05, dano: 1.4 } };
export const AYUDA = { jugador: 0.4, jugadorJefe: 0.7, jugadorPoste: 0.9 }; // vida que gana un enemigo por cada cabro de más
// Lo que duelen los golpes según cuántos sois: solo no hay quien te levante; en grupo os repartís los malos y además os levantáis
export const GRUPO = [0, 0.8, 1.05, 1.25, 1.5, 1.7];
const ANCHO = [0, 0.8, 1.1, 1.4, 1.7, 1.95]; // en las etapas a lo ancho hay más sitio para esquivar y más manos para levantar: en grupo pegan más
export const grupo = s => (s.et.endsWith('2') || s.et === 'calle' ? ANCHO : GRUPO)[Math.max(1, Math.min(5, s.a.length))];
// Con más gente al jefe le dura menos el cansancio y tiene algo más de vida: si no, entre cinco caía sin haber enseñado sus ataques
const ALIENTO = [1, 1, 0.92, 0.84, 0.77, 0.7];
export const aliento = s => nivel(s).respiro * ALIENTO[Math.max(1, Math.min(5, s.a.length))];
export const vidaJefe = n => 1 + (n - 1) * (AYUDA.jugadorJefe + 0.07 * (n - 1));
export const nivel = s => NIVELES[s.df] || NIVELES[PREDETERMINADO];
export const ajuste = (s, k) => nivel(s)[k] * (POR_ETAPA[s.et]?.[k] ?? 1) * (k === 'dano' ? grupo(s) : 1);
