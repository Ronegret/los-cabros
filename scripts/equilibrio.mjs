// Cuántos combates gana cada cabro contra los demás, con la máquina en difícil: node scripts/equilibrio.mjs [combates por pareja]. Reparte el trabajo entre procesos
import { fork } from 'node:child_process';
import os from 'node:os';
import { crea, paso } from '../shared/lucha/motor.js';
import { mente, piensa } from '../shared/lucha/cpu.js';
import { CABROS } from '../shared/lucha/golpes.js';
const ids = Object.keys(CABROS), N = +process.argv[2] || 12;
if (process.send) process.on('message', c => { const F = {}; let g = 0, n = 0, t = 0; for (const r of ids) if (r !== c) { let k = 0; for (let j = 0; j < N; j++) { const s = crea(c, r, j * 97 + 5), m = [mente(j * 7 + 1), mente(j * 13 + 5)]; while (s.fase !== 'fin' && s.n < 36000) paso(s, piensa(s, 0, m[0], 3), piensa(s, 1, m[1], 3)); k += s.gana === 0; t += s.n; n++; } F[r] = Math.round(k / N * 100); g += k; } process.send([c, Math.round(g / n * 100), Math.round(t / n / 60), F]); });
else { const cola = [...ids], P = Math.min(os.availableParallelism(), cola.length); for (let i = 0; i < P; i++) { const p = fork(new URL(import.meta.url).pathname, [String(N)]), da = () => (cola.length ? p.send(cola.shift()) : p.disconnect()); p.on('message', ([c, g, t, F]) => { console.log(c.padEnd(8), `gana ${g} %`, `${t} s`, JSON.stringify(F)); da(); }); da(); } }
