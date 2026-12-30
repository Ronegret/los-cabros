// Dificultad de la aventura, toda en este archivo. 1 es lo normal: subir un número lo hace más duro, salvo en «aviso» y «respiro», donde más es más fácil.
// vida y dano de los enemigos; aviso: lo que tardan en pegar desde que avisan; respiro: lo que dura cansado un jefe; juntos: cuántos atacan a la vez a la misma persona.
export const NIVELES = {
  facil: { nombre: 'Fácil', vida: 0.75, dano: 0.65, aviso: 1.35, respiro: 1.35, juntos: 1 },
  normal: { nombre: 'Normal', vida: 1, dano: 1, aviso: 1, respiro: 1, juntos: 2 },
  dificil: { nombre: 'Difícil', vida: 1.3, dano: 1.35, aviso: 0.8, respiro: 0.75, juntos: 3 },
};
export const PREDETERMINADO = 'normal';
// Retoque propio de cada etapa, encima del nivel elegido
export const POR_ETAPA = { barrio: { vida: 1, dano: 1 }, poligono: { vida: 1, dano: 1 }, paseo: { vida: 1, dano: 1 }, feria: { vida: 1.05, dano: 1.05 }, metro: { vida: 1.05, dano: 1.05 }, torre: { vida: 1.1, dano: 1.1 } };
export const AYUDA = { jugador: 0.4, jugadorJefe: 0.7, jugadorPoste: 0.9 }; // vida que gana un enemigo por cada cabro de más
export const nivel = s => NIVELES[s.df] || NIVELES[PREDETERMINADO];
export const ajuste = (s, k) => nivel(s)[k] * (POR_ETAPA[s.et]?.[k] ?? 1);
