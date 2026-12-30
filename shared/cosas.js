// Objetos que aparecen en la pelea y se pueden recoger y tirar. Solo datos: los usan el duelo (shared/lucha) y la arena (shared/bronca).
// Unidades: px y tics (60 por segundo); alturas hacia arriba. vx, vy al tirarlo; alta: vy al tirarlo con arriba; gr gravedad; r radio; h alto del dibujo.
// aguanta: veces que se puede tirar antes de romperse.
// que: resbala (se queda en el suelo y tumba a quien lo pise), rueda (por el suelo hasta chocar), revienta (al chocar o caer) queda (cae al suelo y se puede volver a tirar), cura (se lo come quien lo recoge) o sorpresa (al romperse suelta otra cosa).
// Impacto como en golpes.js: d daño (sobre 1000 de vida), p parón, at aturdimiento, cu tics cubierto, em empuje, vyg salida hacia arriba, g desgaste de guardia, ch 1 = araña cubierto, bajo: no lo para la guardia de pie.
export const COSAS = {
  platano: { n: 'Plátano', que: 'resbala', peso: 3, r: 11, h: 30, vx: 7.4, vy: 3.4, alta: 9, gr: 0.5, vida: 900, golpe: { d: 26, p: 8, at: 24, cu: 10, em: 2.2, vyg: 7.2, g: 4, tumba: 1, trampa: 1, peso: 1 } },
  barril: { n: 'Barril de cerveza', que: 'rueda', peso: 3, r: 20, h: 52, vx: 7.2, vy: 1.4, alta: 8.6, gr: 0.6, vida: 200, golpe: { d: 88, p: 13, at: 30, cu: 20, em: 6.5, vyg: 8.2, g: 26, ch: 1, tumba: 1, peso: 3 } },
  vino: { n: 'Caja de vino', que: 'revienta', peso: 3, r: 17, h: 42, vx: 9, vy: 4.6, alta: 10.5, gr: 0.42, vida: 200, golpe: { d: 74, p: 13, at: 30, cu: 18, em: 8, vyg: 5.4, g: 20, ch: 1, tumba: 1, pared: 1, peso: 3 } },
  sorpresa: { n: 'Caja sorpresa', que: 'sorpresa', peso: 3, r: 18, h: 42, vx: 8.6, vy: 4.6, alta: 10.5, gr: 0.42, vida: 200, golpe: { d: 40, p: 10, at: 24, cu: 14, em: 4.4, vyg: 4.6, g: 10, peso: 2 } },
  botella: { n: 'Botella', que: 'revienta', peso: 2, r: 10, h: 36, vx: 12.4, vy: 2, alta: 10, gr: 0.3, vida: 160, golpe: { d: 46, p: 9, at: 26, cu: 13, em: 4.6, g: 8, peso: 1 } },
  taburete: { n: 'Taburete', que: 'queda', aguanta: 2, peso: 2, r: 19, h: 50, vx: 8.2, vy: 4.4, alta: 10, gr: 0.46, vida: 260, golpe: { d: 62, p: 12, at: 28, cu: 17, em: 7, vyg: 4.8, g: 18, tumba: 1, peso: 2 } },
  jamon: { n: 'Jamón', que: 'queda', aguanta: 3, peso: 1, r: 15, h: 52, vx: 9.6, vy: 4, alta: 10.5, gr: 0.42, vida: 260, golpe: { d: 54, p: 12, at: 30, cu: 15, em: 5.6, g: 14, peso: 2 } },
  bocata: { n: 'Bocata', que: 'cura', cura: 12, peso: 1, r: 13, h: 26 },
};
// Lo que puede salir de la caja sorpresa: un objeto, o algo bueno para quien la rompe (vida y ki sobre 100)
export const PREMIOS = [{ k: 'bocata' }, { k: 'barril' }, { k: 'vida', v: 12 }, { k: 'platano' }, { k: 'ki', v: 35 }, { k: 'vino' }];
export const RITMO = { primero: 420, cada: 620, varia: 420, max: 2, espera: 620 }; // cuándo cae el siguiente, cuántos a la vez y cuánto esperan en el suelo
// Azar que da lo mismo en todas partes: s es la semilla y va en el estado de la pelea
export const dado = (o, n) => { o.sem = (Math.imul(o.sem, 1103515245) + 12345) & 0x7fffffff; return (o.sem >>> 8) % n; };
export const cualCae = o => { const L = Object.keys(COSAS), T = L.reduce((a, k) => a + COSAS[k].peso, 0); let q = dado(o, T); return L.find(k => (q -= COSAS[k].peso) < 0); };
