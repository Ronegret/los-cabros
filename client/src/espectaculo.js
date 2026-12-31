// El espectáculo de la pelea: energía, impactos, retrato, fondo y súper de los 12. Solo dibuja; no decide daño.
// Diseño del hilo de arte; aquí van las capas (setDepth) y las rutas de este juego. Los instantes de cada golpe de los actos están copiados en shared/super.js.
// yo y rival: { x, y (pies), face, im (imagen de Phaser para los ecos), clip?(nombre, ms) }
import { assets, has } from './assets.js';
import { ACTOS } from '../../shared/super.js';
const Phaser = window.Phaser, ADD = 1, az = (a, b) => a + Math.random() * (b - a), PI = Math.PI;
const FUEGO = [0xff3a10, 0xff9a2e, 0xfff0a0], calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const parte = s => { const p = s.split(' '); if (p.length < 2 || s.length < 9) return s; let m = 1, d = 99; for (let i = 1; i < p.length; i++) { const e = Math.abs(p.slice(0, i).join(' ').length - p.slice(i).join(' ').length); if (e < d) { d = e; m = i; } } return p.slice(0, m).join(' ') + '\n' + p.slice(m).join(' '); };
export const ALTO = 100; // alto de un cabro en unidades del mundo

// c: energía propia [oscuro, medio, claro]. s: la del súper. tiro: objeto del poder. mot: objeto que llena el fondo.
const HOJAS = [['expl', 256, 256, 4, 4, 3], ['llama', 160, 224, 6, 2, 3], ['humo', 192, 192, 4, 2, 2], ['salpica', 256, 256, 4, 2, 3]];
// Cada forma son planchas planas: t = tinta, a = borde, b = medio, c = centro
const FORMAS = { haz: 'tabc', arco: 'tabc', estrella: 'tabc', onda: 'tab', destello: 'tab', grieta: 'tab', chispa: 'a' }, TINTA = 0x240f08;
export const PODERES = {
  rodrigo: { n: 'LA PETACA GUARDADA', c: [0x0f8a3c, 0x3fe06a, 0xe6ffd0], s: FUEGO, tiro: 'rodrigo_pesa', mot: 'rodrigo_pesa_rojo', async acto(X, a, b, da) {
    // Trago, tres golpes a ras de suelo, la pesa lo manda arriba, y Rodrigo sube detrás y baja con una pesa enorme
    const M = X.empieza('rodrigo'), d = a.face, y0 = a.y, y1 = b.y, junto = () => { a.x = b.x - d * 62; }; X.posa(a, 'trago', 1, 'burla'); const p = X.obj('rodrigo_petaca', a.x + d * 25, a.y - 84, 26).setAngle(-d * 105); X.aura(a, X.s, 2100, .85); await X.t(300);
    p.destroy(); X.posa(a, 'carga', 1); X.explota(a.x, a.y - 60, 80); X.onda(a.x, a.y - 50, 150, 300); X.grieta(a.x, a.y, 200); X.tiembla(6, 160); await X.hasta(M[0] - 160); a.clip?.('embiste'); X.ecos(a, 140, 5); await X.a(a, { x: b.x - d * 62 }, X.queda(M[0]), 'Quad.out'); let i = 0;
    for (const [c, n, alt, rot, alto] of [['directo', 2, 'golpe', 0, 62], ['patadagiro', 2, 'golpe', -.6, 74], ['cabezazo', 1, 'embiste', .5, 66]]) { X.posa(a, c, n, alt); junto(); X.arco(b.x - d * 20, b.y - alto, rot, 86, d); da(1); await X.hasta(M[i] + 75); X.eco(a, X.s[1]); await X.hasta(i < 2 ? M[i + 1] : M[3] - 100); i++; }
    X.posa(a, 'arranque', 0, 'carga'); await X.hasta(M[3]); X.posa(a, 'arranque', 1, 'golpeup'); junto(); X.arco(b.x - d * 6, b.y - 80, -1.35, 170, d); X.columna(b.x, b.y, 180, 46, 460); X.grieta(b.x, b.y, 170); X.tiembla(9, 160); da(1); X.posa(b, 'vuela', 1, 'dano');
    X.a(b, { y: y1 - 130 }, 330, 'Quad.out'); X.ecos(b, 260, 4); await X.hasta(M[3] + 130); X.humo(a.x, a.y - 4, 40, 0xe8d8cc); X.posa(a, 'plomo', 0, 'golpeup'); X.ecos(a, 220, 6); await X.a(a, { x: b.x - d * 34, y: y0 - 185 }, X.queda(M[3] + 370), 'Quad.out');
    X.gris(true); const k = X.obj('rodrigo_pesa_rojo', a.x, a.y - 118, 34), l = X.sigueLuz(k, X.s, 1.5); X.destello(k.x, k.y, 330); X.a(k, { y: k.y - 34, displayWidth: 118 * k.width / k.height, displayHeight: 118 }, 170, 'Back.out'); await X.hasta(M[4] - 140); X.gris(false); const cae = X.queda(M[4]);
    X.posa(a, 'plomo', 1, 'golpe'); X.ecos(a, 130, 6); X.sombra(b.x, y1, 190, 130); await Promise.all([X.a(a, { x: b.x - d * 48, y: y0 }, cae, 'Quad.in'), X.a(b, { y: y1 }, cae, 'Quad.in'), X.a(k, { x: b.x, y: y1 - 52, angle: 40 * d }, cae, 'Quad.in')]); l(); k.destroy();
    X.explota(b.x, y1 - 40, 130); X.columna(b.x, y1, 330, 120, 900); X.columna(b.x - 84, y1, 190, 44, 700); X.columna(b.x + 84, y1, 190, 44, 700); X.grieta(b.x, y1, 380); X.blanco(130); da(3); for (let i = 0; i < 4; i++) X.humo(b.x + (i - 1.5) * 60, y1 - 8, 60, 0xd8b8a0); await X.t(700); a.clip?.('victoria', 500); } },
  charles: { n: 'MODO TRUCOS', c: [0x1c4bff, 0x5b9dff, 0xe2f4ff], s: [0x1238ff, 0x38b6ff, 0xf0ffff], tiro: 'charles_lata', mot: 'charles_mando', async acto(X, a, b, da) {
    // Mete el truco en el mando, ocho golpes por los dos lados subiendo por el aire, pausa el juego y cae encima en plancha
    const M = X.empieza('charles'), d = a.face, y0 = a.y, y1 = b.y, gira = f => { a.face = f; b.face = -f; }; X.posa(a, 'pausa', 0, 'carga'); X.aura(a, X.s, 2500, .8); const L = [0, 1, 2].map(() => X.obj('charles_lata', a.x, a.y - 60, 34));
    ['↑', '→', '↓', 'OK'].forEach((s, i) => X.t(i * 85).then(() => { if (X.el > M[0] - 110) return; X.posa(a, 'pausa', i % 2 ? 0 : 1, 'carga'); X.rotuloMundo(s, a.x + d * (i * 26 - 24), a.y - 118, 0xffffff); X.onda(a.x + d * 30, a.y - 66, 34, 170); }));
    await X.cuenta(400, q => L.forEach((l, i) => l.setPosition(a.x + Math.cos(q * 9 + i * 2.1) * 54 * (1 - q), a.y - 62 + Math.sin(q * 9 + i * 2.1) * 36 * (1 - q)))); L.forEach(l => l.destroy()); X.explota(a.x, a.y - 60, 80); X.destello(a.x, a.y - 62, 300); X.tiembla(5, 140);
    const T = [['directo', 2], ['patadagiro', 2], ['gancho', 1], ['barrigazo', 2], ['airepuno', 1], ['aire2', 1], ['airepuno', 1], ['aire3', 1]];
    for (let i = 0; i < 8; i++) { const lado = i % 2 ? 1 : -1, sube = i > 2 ? (i - 2) * 26 : 0; X.posa(a, i > 3 ? 'impulso' : 'embiste', 0, 'embiste'); X.ecos(a, 95, 4); if (sube) X.a(b, { y: y1 - sube }, X.queda(M[i])); await X.a(a, { x: b.x + lado * d * 62, y: y0 - sube }, X.queda(M[i])); gira(-lado * d); X.posa(a, T[i][0], T[i][1], 'golpe');
      X.rayo(b.x + az(-90, 90), b.y - az(150, 260), b.x, b.y - 50); if (i % 2) X.arco(b.x, b.y - 54, az(-1, 1), 90, -lado * d); da(1); if (sube) X.posa(b, 'vuela', i % 2 ? 1 : 2, 'dano'); await X.hasta(M[i] + 42); }
    X.posa(a, 'salto', 1, 'embiste'); X.ecos(a, 110, 4); await X.a(a, { x: b.x - d * 58, y: y0 - 200 }, X.queda(M[7] + 170), 'Quad.out'); gira(d); X.posa(a, 'pausa', 2, 'puno'); X.gris(true); X.blanco(90); const p = X.obj('charles_pausa', b.x, b.y - 50, 20).setDepth(17.6); await X.a(p, { displayWidth: 140, displayHeight: 170 }, 120, 'Back.out'); await X.hasta(M[8] - 140); p.destroy(); X.gris(false); const cae = X.queda(M[8]);
    X.posa(a, 'panzazo', 2, 'embiste'); X.ecos(a, 130, 6); X.sombra(b.x, y1, 190, 130); await Promise.all([X.a(a, { x: b.x - d * 30, y: y0 - 16 }, cae, 'Quad.in'), X.a(b, { y: y1 }, cae, 'Quad.in')]);
    a.y = y0; for (let i = 0; i < 5; i++) X.rayo(b.x + az(-60, 60), y1 - 330, b.x + az(-10, 10), y1 - 30, 5); X.explota(b.x, y1 - 40, 120); X.columna(b.x, y1, 330, 110, 700); X.grieta(b.x, y1, 360); X.blanco(130); da(3); await X.t(650); a.clip?.('victoria', 500); } },
  migue: { n: 'ÚLTIMA CANCIÓN', c: [0xff4a00, 0xff9a3a, 0xfff2c0], s: [0xff2a6a, 0xff9020, 0xfff2c0], tiro: 'migue_notas', mot: 'migue_sombrero', async acto(X, a, b, da) {
    X.aura(a, X.s, 2600, 1.2); for (let i = 0; i < 3; i++) { a.clip?.('golpe'); X.onda(a.x + a.face * 20, a.y - 55, 90 + i * 40, 300); await X.t(170); }
    X.haz(a.x + a.face * 34, a.y - 56, a.face, 420, 74, 1150); for (let i = 0; i < 9; i++) { if (!(i % 3)) a.clip?.('rasguea', 340); const n = X.obj('migue_notas', a.x + a.face * 40, a.y - 56, 50); X.a(n, { x: a.x + a.face * 430, y: a.y - 56 + Math.sin(i * 1.7) * 46, angle: az(-40, 40) }, 420).then(() => n.destroy()); if (i % 2) da(1); await X.t(115); }
    const s = X.obj('migue_sombrero', b.x, b.y - 420, 120).setDepth(b.im.depth + 0.4), y0 = b.y - 420; await X.cuenta(230, q => { s.x = b.x; s.y = y0 + (b.y - 44 - y0) * q * q; }); X.grieta(b.x, 0, 300); da(3); const y2 = s.y; await X.cuenta(420, q => { s.y = y2 + (-44 - y2) * Math.min(1, q * 2.4) ** 2; }); X.a(s, { alpha: 0 }, 200).then(() => s.destroy()); await X.t(250); } },
  polonio: { n: '¡ERROR FATAL!', c: [0xe08a00, 0xffc21a, 0xfffbd0], s: [0x00a83a, 0x3dff7a, 0xeaffea], tiro: 'polonio_ventanas', mot: 'polonio_ventanas', async acto(X, a, b, da) {
    const p = X.obj('polonio_portatil', a.x + a.face * 34, a.y - 62, 46); X.aura(a, X.s, 2700, 1.1); await X.t(260); const V = [];
    for (let i = 0; i < 6; i++) { const g = i * PI / 3, v = X.obj('polonio_ventanas', b.x + Math.cos(g) * 105, b.y - 62 + Math.sin(g) * 80, 8); V.push(v); X.a(v, { displayWidth: 62, displayHeight: 46 }, 110, 'Back.out'); X.rayo(p.x, p.y, v.x, v.y); da(1); await X.t(105); }
    X.haz(p.x, p.y, a.face, 420, 58, 700); for (let i = 0; i < 4; i++) { X.pixeles(b.x, b.y - 50, 14); da(1); await X.t(130); } V.forEach(v => X.a(v, { x: b.x, y: b.y - 55 }, 150, 'Quad.in').then(() => v.destroy())); await X.t(150);
    const q = X.obj('polonio_papelera', b.x, b.y - 420, 160); await X.a(q, { y: b.y - 76 }, 210, 'Quad.in'); X.pixeles(b.x, b.y - 60, 46); da(3); await X.t(550); p.destroy(); q.destroy(); } },
  tono: { n: '¡EL UNICORNIO!', c: [0x0a7a78, 0x2fe0d0, 0xe0fff8], s: [0x8a3cff, 0xff6ad0, 0xfff0ff], tiro: 'tono_patito', mot: 'tono_patito', async acto(X, a, b, da) {
    for (let i = 0; i < 7; i++) X.humo(a.x + az(-20, 90) * a.face, a.y - az(20, 90), 90, 0x9affea); a.clip?.('burla'); X.aura(a, X.c, 2600, 1); await X.t(420);
    for (let i = 0; i < 8; i++) { const o = X.obj(i % 2 ? 'tono_cochecito' : 'tono_patito', b.x + az(-170, 60), b.y - 330, 58); X.a(o, { x: b.x + az(-30, 30), y: b.y - 40, angle: az(-300, 300) }, 240, 'Quad.in').then(() => { X.explota(o.x, o.y, 60); o.destroy(); da(1); }); await X.t(105); } await X.t(280);
    const u = X.obj('tono_unicornio', b.x, b.y - 560, 270); await X.a(u, { y: b.y - 120 }, 280, 'Quad.in'); [0xff3b3b, 0xffa52e, 0xfff04a, 0x46e06a, 0x3aa8ff, 0xa95bff].forEach((k, i) => X.columna(b.x - 100 + i * 40, b.y, 340, 46, 800, [k, k, 0xffffff])); X.grieta(b.x, b.y, 340); da(3); await X.t(600); X.a(u, { alpha: 0, y: u.y - 60 }, 220).then(() => u.destroy()); await X.t(200); } },
  vegano: { n: '¡EL HUERTO!', c: [0x1238ff, 0x4a86ff, 0xe4f0ff], s: [0x0c9a2c, 0x7cf04a, 0xf6ffd0], tiro: 'vegano_lechuga', mot: 'vegano_berenjena', async acto(X, a, b, da) {
    // Siembra, riega, le brotan cinco berenjenas debajo, batazo con la más grande, patada de conejo y calabaza del cielo
    const M = X.empieza('vegano'), d = a.face, y1 = b.y, x0 = a.x; X.posa(a, 'victoria', 0, 'carga'); X.aura(a, X.s, 2300, .8); X.rotuloMundo('¡A SEMBRAR!', a.x, a.y - 122); X.grieta(a.x + d * 44, a.y, 100); await X.hasta(210); X.posa(a, 'victoria', 1, 'burla'); X.pixeles(a.x + d * 56, a.y - 20, 16, [0x2f7fe0, 0x7cc8ff, 0xffffff]);
    for (let i = 0; i < 5; i++) { await X.hasta(M[i] - 110); const x = x0 + (b.x - x0) * Math.min(1, .4 + i * .2) + (i === 4 ? d * 16 : 0), o = X.obj('vegano_berenjena', x, y1 + 60, 84 + i * 9); X.columna(x, y1, 130 + i * 18, 50, 340); X.grieta(x, y1, 110); X.a(o, { y: y1 - 46 - i * 5, angle: az(-18, 18) }, X.queda(M[i]), 'Back.out').then(() => { da(1); X.posa(b, i % 2 ? 'danobajo' : 'dano', 0, 'dano'); return X.t(170); }).then(() => X.a(o, { y: y1 + 60, alpha: 0 }, 130)).then(() => o.destroy()); }
    await X.hasta(M[4] + 40); X.posa(a, 'dash', 3, 'embiste'); X.ecos(a, 120, 4); await X.a(a, { x: b.x - d * 66 }, X.queda(M[5] - 80), 'Quad.out'); X.posa(a, 'berenjenazo', 0, 'carga'); await X.hasta(M[5]); X.posa(a, 'berenjenazo', 1, 'golpe'); X.arco(b.x - d * 16, b.y - 62, -.3 * d, 120, d); X.tiembla(9, 150); da(1); b.face = -d; X.posa(b, 'mareo', 0, 'dano');
    await X.hasta(M[6] - 90); X.posa(a, 'conejo', 0, 'carga'); a.x = b.x - d * 52; await X.hasta(M[6]); X.posa(a, 'conejo', 1, 'golpeup'); X.arco(b.x - d * 8, b.y - 70, -1.2 * d, 130, d); X.tiembla(8, 140); da(1); X.posa(b, 'vuela', 1, 'dano'); X.a(b, { y: y1 - 150 }, 260, 'Quad.out');
    await X.hasta(M[6] + 170); X.posa(a, 'dosmanos', 0, 'burla'); X.a(a, { x: b.x - d * 118 }, 160, 'Quad.out'); X.gris(true); X.destello(a.x, a.y - 110, 300); X.rotuloMundo('¡CON PIPAS!', a.x, a.y - 156); await X.hasta(M[7] - 330); X.gris(false); X.posa(a, 'dosmanos', 2, 'golpe');
    const k = X.obj('vegano_calabaza', b.x - d * 130, y1 - 480, 190), l = X.sigueLuz(k, X.s, 1.2); X.cuenta(X.queda(M[7]), q => { b.y = y1 - 150 + Math.max(0, q - .55) / .45 * 150; }); await X.a(k, { x: b.x, y: y1 - 76, angle: 200 * d }, X.queda(M[7]), 'Quad.in'); l(); k.destroy(); b.y = y1; X.posa(b, 'tirado', 0, 'dano'); for (let i = 0; i < 8; i++) X.trozo('vegano_calabaza', b.x, y1 - 70, 38); X.columna(b.x, y1, 320, 120, 700); X.grieta(b.x, y1, 340); da(3); X.posa(a, 'victoria', 3, 'burla'); await X.t(520); } },
  carreno: { n: 'SESIÓN COMPLETA', c: [0x6a12e0, 0xc060ff, 0xf8e6ff], s: [0x7a10ff, 0xd860ff, 0xffffff], tiro: 'carreno_movil', mot: 'carreno_movil', async acto(X, a, b, da) {
    // Selfi que ciega, pistola de masaje a cuatro golpes, crujido por la espalda, corriente en el aire, remate a dos manos y selfi con el paciente en el suelo
    const M = X.empieza('carreno'), d = a.face, y0 = a.y, y1 = b.y; X.posa(a, 'selfi', 0, 'carga'); X.aura(a, X.s, 2500, .8); await X.hasta(190); X.posa(a, 'selfi', 1, 'puno'); X.blanco(230); X.destello(a.x + d * 46, a.y - 84, 420); X.posa(b, 'mareo', 0, 'dano'); X.rotuloMundo('¡PATATA!', a.x + d * 20, a.y - 126); await X.hasta(M[0] - 120);
    X.posa(a, 'embiste', 0, 'dash'); X.ecos(a, 110, 5); await X.a(a, { x: b.x - d * 58 }, X.queda(M[0]), 'Quad.in');
    for (let i = 0; i < 4; i++) { X.posa(a, 'pistola', 1, 'golpe'); a.x = b.x - d * (i % 2 ? 50 : 58); X.onda(b.x - d * 12, b.y - 56, 60 + i * 14, 200); X.tiembla(3 + i, 80); da(1); X.posa(b, i % 2 ? 'dano' : 'danobajo', 0, 'dano'); await X.hasta(M[i] + 60); X.posa(a, 'pistola', 2, 'golpe'); if (i < 3) await X.hasta(M[i + 1]); }
    X.posa(a, 'rueda', 1, 'dash'); X.ecos(a, 120, 5); await X.a(a, { x: b.x + d * 30 }, X.queda(M[4] - 50)); a.face = -d; X.posa(a, 'crujido', 0, 'carga'); await X.hasta(M[4]); X.posa(a, 'crujido', 1, 'golpeup'); X.rotuloMundo('¡CRAC!', b.x, b.y - 150); X.arco(b.x, b.y - 80, -1.35, 150, d); X.grieta(a.x, a.y, 140); X.tiembla(8, 150); da(1); X.posa(b, 'vuela', 1, 'dano'); X.a(b, { y: y1 - 92 }, 200, 'Quad.out');
    await X.hasta(M[4] + 90); X.posa(a, 'electrodos', 0, 'carga'); X.ecos(a, 100, 4); X.a(a, { x: b.x + d * 118 }, 100); const e = [-1, 1].map(s => X.obj('carreno_electrodos', b.x + s * 78, y1 - 200, 50)); await X.hasta(M[5]);
    for (let i = 5; i < 8; i++) { X.posa(a, i < 7 ? 'electrodos' : 'descarga', 1, 'suelta'); for (const o of e) { X.rayo(o.x, o.y + 8, b.x + az(-14, 14), b.y - az(20, 80), 4); X.rayo(o.x, o.y + 8, b.x + az(-14, 14), b.y - az(20, 80), 3); } X.rayo(e[0].x, e[0].y, e[1].x, e[1].y, 3); X.rayo(a.x - d * 40, a.y - 60, b.x, b.y - 46, 4); X.destello(b.x, b.y - 46, 200 + (i - 5) * 60); da(1); X.posa(b, 'vuela', i % 2 ? 2 : 1, 'dano'); await X.hasta(i < 7 ? M[i + 1] : M[7] + 90); }
    e.forEach(o => o.destroy()); X.posa(a, 'salto', 1, 'embiste'); X.ecos(a, 200, 5); await X.a(a, { x: b.x + d * 40, y: y0 - 215 }, X.queda(M[7] + 330), 'Quad.out'); X.gris(true); X.posa(a, 'aire3', 0, 'golpeup'); X.destello(a.x, a.y - 96, 300); await X.hasta(M[8] - 130); X.gris(false); const cae = X.queda(M[8]);
    X.posa(a, 'aire3', 1, 'golpe'); X.ecos(a, 120, 6); X.sombra(b.x, y1, 190, 120); await Promise.all([X.a(a, { x: b.x + d * 40, y: y0 }, cae, 'Quad.in'), X.a(b, { y: y1 }, cae, 'Quad.in')]);
    X.posa(a, 'dosmanos', 1, 'suelta'); for (let i = 0; i < 5; i++) X.rayo(b.x + az(-70, 70), y1 - 330, b.x + az(-10, 10), y1 - 20, 5); X.explota(b.x, y1 - 30, 120); X.columna(b.x, y1, 330, 120, 420); X.grieta(b.x, y1, 360); X.blanco(130); da(3); X.posa(b, 'tirado', 0, 'dano'); await X.t(380);
    X.posa(a, 'selfi', 1, 'puno'); await X.t(170); X.blanco(170); X.destello(a.x - d * 46, a.y - 84, 260); await X.t(260); } },
  luis: { n: 'RONDA DE LA CASA', c: [0xff2a1a, 0xff8060, 0xffeedd], s: [0x1a5aff, 0xff8a2a, 0xfff4c0], tiro: 'luis_chupito', mot: 'luis_chupito', async acto(X, a, b, da) {
    // Brinda, le invita a cinco chupitos ardiendo, pañuelo, puntapié y los dos vasos chocan con él en medio
    const M = X.empieza('luis'), d = a.face, y1 = b.y; X.posa(a, 'trago', 1, 'burla'); X.aura(a, X.s, 2300, .8); X.rotuloMundo('¡SALUD!', a.x, a.y - 128); await X.hasta(170); X.posa(a, 'trago', 2, 'burla'); await X.hasta(M[0] - 230);
    for (let i = 0; i < 5; i++) { X.posa(a, 'lanzalata', i % 2 ? 1 : 0, 'puno'); const o = X.obj('luis_chupito_fuego', a.x + d * 34, a.y - 78, 44), l = X.sigueLuz(o, X.s, .4), h = 50 + i % 3 * 34, x0 = o.x, y0 = o.y; X.cuenta(X.queda(M[i]), q => o.setPosition(x0 + (b.x - x0) * q, y0 + (b.y - 48 - y0) * q - Math.sin(q * PI) * h).setAngle(q * 400 * d)).then(() => { l(); X.explota(o.x, o.y, 74); o.destroy(); da(1); X.posa(b, i % 2 ? 'danobajo' : 'dano', 0, 'dano'); }); await X.hasta(M[i] - 110); }
    await X.hasta(M[4] + 40); X.posa(a, 'dash', 3, 'embiste'); X.ecos(a, 130, 5); await X.a(a, { x: b.x - d * 66 }, X.queda(M[5] - 60), 'Quad.out'); X.posa(a, 'bofetada', 0, 'carga'); await X.hasta(M[5]); X.posa(a, 'bofetada', 1, 'puno'); X.arco(b.x - d * 10, b.y - 76, 0, 100, d); X.rotuloMundo('¡PLAS!', b.x + d * 26, b.y - 118); da(1); b.face = d; X.posa(b, 'mareo', 0, 'dano');
    await X.hasta(M[6] - 80); X.posa(a, 'patadafrontal', 0, 'carga'); await X.hasta(M[6]); X.posa(a, 'patadafrontal', 1, 'golpe'); a.x = b.x - d * 62; X.arco(b.x - d * 14, b.y - 60, -.5, 120, d); X.tiembla(8, 140); da(1); b.face = -d; X.posa(b, 'vuela', 1, 'dano'); X.a(b, { x: b.x + d * 46, y: y1 - 70 }, 200, 'Quad.out').then(() => X.a(b, { y: y1 }, 200, 'Quad.in'));
    await X.hasta(M[6] + 230); X.posa(a, 'victoria', 1, 'burla'); X.gris(true); X.destello(a.x, a.y - 70, 300); X.rotuloMundo('ESTA LA PAGO YO', a.x, a.y - 152); await X.hasta(M[7] - 230); X.posa(b, 'mareo', 0, 'dano'); X.gris(false); X.posa(a, 'victoria', 2, 'burla');
    const g = [-1, 1].map(s => X.obj('luis_chupito', b.x + s * 340, y1 - 78, 158)); await Promise.all(g.map((o, i) => X.a(o, { x: b.x + (i ? 50 : -50), angle: i ? -12 : 12 }, X.queda(M[7]), 'Quad.in'))); X.pixeles(b.x, y1 - 130, 60, [0xffd040, 0xff5a4a, 0x4ac0ff, 0x8aff6a]); X.destello(b.x, y1 - 110, 420); X.columna(b.x, y1, 300, 90, 600); X.grieta(b.x, y1, 300); da(3); g.forEach((o, i) => X.a(o, { x: o.x + (i ? 150 : -150), y: y1 - 40, angle: i ? 80 : -80, alpha: 0 }, 330, 'Quad.out').then(() => o.destroy())); X.posa(a, 'victoria', 3, 'burla'); await X.t(420); } },
  isa: { n: 'LOS OTROS SIETE', c: [0xe02080, 0xff80b8, 0xffeaf4], s: [0xff1a7a, 0xff8ac0, 0xffffff], tiro: 'isa_gato_naranja', mot: 'isa_gato_negro', async acto(X, a, b, da) {
    // Abre la caja: siete gatos cruzan por encima del rival, el último lo manda arriba y del cielo baja la zarpa del más grande
    const M = X.empieza('isa'), d = a.face, y1 = b.y; X.posa(a, 'sueltagato', 0, 'burla'); X.aura(a, X.s, 2500, .8); X.rotuloMundo('¡A COMER!', a.x + d * 10, a.y - 122); await X.hasta(M[0] - 170); X.posa(a, 'sueltagato', 1, 'suelta'); X.humo(a.x + d * 40, a.y - 14, 34, 0xe8d8cc);
    for (let i = 0; i < 7; i++) { const s = i % 2 ? -d : d, o = X.obj(i % 2 ? 'isa_gato_negro' : 'isa_gato_naranja', i ? b.x - s * 250 : a.x + d * 46, i ? b.y - az(30, 90) : a.y - 24, 74).setFlipX(s < 0), h = az(20, 70), x0 = o.x, y0 = o.y, x1 = b.x + s * 270; X.cuenta(320, q => o.setPosition(x0 + (x1 - x0) * q, y0 - Math.sin(q * PI) * h).setAngle(s * (q * 40 - 20))).then(() => o.destroy());
      await X.hasta(M[i]); for (const k of [-16, 0, 16]) X.arco(b.x + k, b.y - 50 + k, .8 * s, 104, s); da(1); if (i > 3) X.a(b, { y: y1 - (i - 3) * 26 }, 110, 'Quad.out'); X.posa(b, i > 3 ? 'vuela' : i % 2 ? 'dano' : 'danobajo', i > 3 ? 1 + i % 2 : 0, 'dano'); }
    X.a(b, { y: y1 }, 420, 'Quad.in'); X.posa(a, 'zarpazoalto', 0, 'carga'); await X.hasta(M[6] + 230); X.gris(true); X.posa(a, 'zarpazoalto', 1, 'golpeup'); X.destello(a.x + d * 20, a.y - 104, 300); X.rotuloMundo('¡MICHI!', a.x - d * 30, a.y - 138); X.sombra(b.x, y1, 330, X.queda(M[7])); X.posa(b, 'mareo', 0, 'dano'); await X.hasta(M[7] - 150); X.gris(false);
    const p = X.obj('isa_zarpa', b.x, y1 - 1240, 1040).setDepth(22); await X.a(p, { y: y1 - 502 }, X.queda(M[7]), 'Quad.in'); X.posa(b, 'tirado', 0, 'dano'); X.grieta(b.x, y1, 380); X.onda(b.x, y1, 260, 420, .3); X.blanco(120); X.tiembla(12, 260); for (let i = 0; i < 6; i++) X.humo(b.x + (i - 2.5) * 56, y1 - 6, 52, 0xe8d8cc); da(3); X.posa(b, 'tirado', 0, 'dano');
    await X.t(420); X.a(p, { y: y1 - 1300 }, 300, 'Quad.in').then(() => p.destroy()); await X.t(330); a.clip?.('victoria', 500); } },
  jano: { n: 'PUNTO DE PARTIDO', c: [0x4aa800, 0xb6f030, 0xfbffd0], s: [0xff6a00, 0xc8ff30, 0xffffe0], tiro: 'jano_pelota', mot: 'jano_pelota', async acto(X, a, b, da) {
    X.aura(a, X.s, 2700, 1.2); a.clip?.('golpe'); const o = X.obj('jano_pelota', a.x + a.face * 30, a.y - 70, 26), l = X.sigueLuz(o, X.c, .6), R = [[1, -150], [-1, -30], [.4, -230], [1, -60], [-1, -170], [.2, -20], [1, -210]];
    for (const [dx, dy] of R) { X.traza(o, 90); await X.a(o, { x: b.x + az(-8, 8), y: b.y - az(35, 75) }, 62); X.estrella(o.x, o.y, 120); da(1); X.traza(o, 90); await X.a(o, { x: b.x + dx * 170, y: b.y + dy }, 72); X.onda(o.x, o.y, 34, 180); }
    await X.a(o, { x: a.x + a.face * 26, y: a.y - 150 }, 200, 'Quad.out'); a.clip?.('golpe'); const r = X.obj('jano_raqueta', a.x - a.face * 10, a.y - 120, 170); r.setAlpha(.9).setFlipX(a.face < 0); X.a(r, { angle: 110 * a.face, x: a.x + a.face * 50 }, 170).then(() => X.a(r, { alpha: 0 }, 150)).then(() => r.destroy()); await X.t(110); l(); o.destroy();
    X.haz(a.x + a.face * 50, a.y - 70, a.face, 460, 96, 640); const f = X.obj('jano_pelota_fuego', a.x + a.face * 60, a.y - 70, 90); f.setFlipX(a.face < 0); await X.a(f, { x: b.x, y: b.y - 55 }, 90); f.destroy(); X.grieta(b.x, b.y, 280); X.columna(b.x, b.y, 280, 90, 600); da(3); await X.t(620); } },
  peter: { n: 'SIESTA', c: [0x0a8ad0, 0x50dcff, 0xecffff], s: [0x0060e0, 0x40e8ff, 0xffffff], tiro: 'peter_dentadura', mot: 'peter_muela', async acto(X, a, b, da) {
    X.rotuloMundo('Z Z Z', a.x + 20, a.y - 120, 0xffffff); a.tumba?.(true); await X.t(620); X.destello(a.x, a.y - 60, 300); a.tumba?.(false); X.aura(a, X.s, 2300, 1.4); a.clip?.('embiste');
    const t = X.obj('peter_torno_gigante', a.x + a.face * 60, a.y - 58, 130); t.setFlipX(a.face < 0); X.haz(a.x + a.face * 90, a.y - 56, a.face, 380, 60, 1050); X.a(t, { x: b.x - a.face * 70 }, 260); for (let i = 0; i < 8; i++) { X.onda(b.x - a.face * az(0, 60), b.y - 55, 60, 200, 1.6); X.rayo(t.x, t.y, b.x + az(-40, 40), b.y - az(10, 100), 3); da(1); await X.t(105); }
    const m = X.obj('peter_dentadura', b.x, b.y - 330, 230); await X.a(m, { y: b.y - 90 }, 190, 'Quad.in'); X.columna(b.x, b.y, 330, 120, 700); X.grieta(b.x, b.y, 300); da(3); await X.t(450); for (const o of [m, t]) X.a(o, { alpha: 0 }, 180).then(() => o.destroy()); await X.t(260); } },
  sammy: { n: 'RUEDA DE CASINO', c: [0xe01020, 0xff7040, 0xfff0c0], s: [0xff1030, 0xffb020, 0xfffbd8], tiro: 'sammy_maracas', mot: 'sammy_maracas', async acto(X, a, b, da) {
    // Un trago, ocho pasos de salsa dando vueltas al rival con un golpe en cada tiempo, patada girando y remate de bailarín
    const M = X.empieza('sammy'), d = a.face, x0 = a.x, y0 = a.y, y1 = b.y, P = [['pasito', 1], ['baile', 2], ['vueltaymedia', 2], ['baile', 1], ['pasito', 1], ['girosalsa', 1], ['vueltaymedia', 0], ['baile', 3]]; X.posa(a, 'trago', 1, 'burla'); X.aura(a, X.s, 2300, .8); X.rotuloMundo('¡AZÚCAR!', a.x, a.y - 122); await X.hasta(M[0] - 130);
    X.posa(a, 'dash', 3, 'embiste'); await X.a(a, { x: b.x - d * 88 }, X.queda(M[0] - 10), 'Quad.out'); let n = -1; const t0 = M[0], T = M[7] - M[0] + 90;
    await X.cuenta(T, q => { const t = q * T, g = t / T * PI * 4 + (d > 0 ? PI : 0); a.x = b.x + Math.cos(g) * 88; a.y = y0 + Math.sin(g) * 14 - Math.abs(Math.sin(t / 160 * PI)) * 7; a.face = a.x < b.x ? 1 : -1; b.face = -a.face; const k = Math.min(7, Math.floor(t / 160)); if (k !== n) { n = k; X.posa(a, P[k][0], P[k][1], k % 2 ? 'golpe' : 'puno'); X.posa(b, ['dano', 'danobajo', 'mareo', 'dano'][k % 4], k % 4 === 2 ? 1 : 0, 'dano'); X.ecos(a, 60, 2, 300); X.onda(b.x, y1 - 4, 120, 280, .3); X.arco(b.x, y1 - 58, az(-1, 1), 104, k % 2 ? 1 : -1); da(1); const s = X.obj('migue_notas', b.x + (k % 2 ? 40 : -40), y1 - 84, 34); X.a(s, { y: y1 - 170, x: b.x + (k % 2 ? 80 : -80), alpha: 0 }, 460, 'Quad.out').then(() => s.destroy()); } });
    a.x = b.x - d * 58; a.y = y0; a.face = d; b.face = -d; X.posa(a, 'girosalsa', 0, 'carga'); await X.hasta(M[8]); X.posa(a, 'girosalsa', 1, 'golpeup'); X.arco(b.x - d * 10, y1 - 66, -.8 * d, 130, d); X.tiembla(9, 150); da(1); X.posa(b, 'vuela', 1, 'dano'); X.a(b, { x: b.x + d * 30, y: y1 - 96 }, 220, 'Quad.out').then(() => X.a(b, { y: y1 }, 200, 'Quad.in'));
    await X.hasta(M[8] + 200); X.posa(a, 'victoria', 0, 'burla'); X.gris(true); X.destello(a.x - d * 40, a.y - 70, 300); X.rotuloMundo('¡Y TIEMPO!', a.x, a.y - 128); await X.hasta(M[9] - 190); X.gris(false);
    for (let i = 0; i < 4; i++) { const g = i * PI * .5 + .6; X.columna(b.x + Math.cos(g) * 84, y1 + Math.sin(g) * 13, 220, 54, 560); await X.hasta(M[9] - 140 + i * 40); } await X.hasta(M[9]); X.columna(b.x, y1, 330, 120, 700); X.grieta(b.x, y1, 340); X.pixeles(b.x, y1 - 70, 34, X.s); da(3); X.posa(b, 'tirado', 0, 'dano'); X.posa(a, 'victoria', 1, 'burla'); await X.t(520); } },
};

const OBJETOS = {
  rodrigo: ['rodrigo_lata', 'rodrigo_lata_rota', 'rodrigo_pesa', 'rodrigo_pesa_rojo', 'rodrigo_petaca'],
  charles: ['charles_lata', 'charles_mando', 'charles_pausa'],
  migue: ['migue_notas', 'migue_onda', 'migue_sombrero'],
  polonio: ['polonio_papelera', 'polonio_portatil', 'polonio_reves', 'polonio_ventanas'],
  tono: ['tono_bloques', 'tono_cochecito', 'tono_humo', 'tono_patito', 'tono_unicornio'],
  vegano: ['vegano_berenjena', 'vegano_calabaza', 'vegano_lechuga'],
  carreno: ['carreno_electrodos', 'carreno_movil'],
  luis: ['luis_chupito', 'luis_chupito_fuego'],
  isa: ['isa_gato_gordo', 'isa_gato_naranja', 'isa_gato_negro', 'isa_zarpa'],
  jano: ['jano_pelota', 'jano_pelota_fuego', 'jano_raqueta'],
  peter: ['peter_charco', 'peter_dentadura', 'peter_jeringa', 'peter_muela', 'peter_pasta', 'peter_torno', 'peter_torno_gigante'],
  sammy: ['migue_notas', 'sammy_jarra', 'sammy_maracas', 'sammy_onda'],
};
export const COSAS_TEX = ['cosa_platano', 'cosa_cascara', 'cosa_barril', 'cosa_vino', 'cosa_sorpresa', 'cosa_botella', 'cosa_taburete', 'cosa_jamon', 'cosa_bocata', 'cosa_tabla', 'cabro_barril', 'cabro_barril_boca', 'cabro_nube', 'cabro_unicornio', 'cabro_rotulo', 'jarra_atras', 'jarra_cerveza', 'jarra_cristal', 'jarra_espuma'];
export const TODOS = Object.keys(PODERES);
const ruta = f => assets.url(`poderes/${f}`);
export const hay = () => has('poderes/fx/luz.webp');
// Texturas de ayuda y, por cada cabro de la partida, su retrato y sus objetos
export function preload(scene, ids = TODOS, cosas = false) {
  if (!hay()) return; const L = scene.load, si = (k, f) => scene.textures.exists(k) || f();
  for (const n of ['luz', 'niebla_t', 'niebla_a', 'niebla_b', 'rayos', 'veloz', 'trama', ...Object.entries(FORMAS).flatMap(([k, q]) => [...q].map(c => k + '_' + c)), ...HOJAS.flatMap(h => [...'tabc'].slice(0, h[5] + 1).map(c => h[0] + '_' + c))]) si('e_' + n, () => L.image('e_' + n, ruta(`fx/${n}.webp`)));
  for (const i of ids) { si('r_' + i, () => L.image('r_' + i, ruta(`cara/${i}.webp`))); for (const k of OBJETOS[i]) si('o_' + k, () => L.image('o_' + k, ruta(`obj/${k}.webp`))); }
  if (cosas) for (const k of COSAS_TEX) si('o_' + k, () => L.image('o_' + k, ruta(`obj/${k}.webp`)));
}

// Capa de pantalla: retrato, combos y rótulos. No se mueve con la cámara
class Capa extends Phaser.Scene {
  constructor() { super('espectaculo'); }
  limpia() { this.tcb?.remove(); this.cb = this.cbv = null; this.letras = new Map(); this.children.removeAll(true); }
  get u() { return Math.min(this.scale.width / 100, this.scale.height / 56); }
  txt(x, y, s, px, c1 = '#fff8d0', c2 = '#ffb21e') { const t = this.add.text(x, y, s, { fontFamily: 'Anton, Impact, sans-serif', fontSize: Math.round(px), color: '#fff', stroke: '#1a0508', strokeThickness: px * .16, align: 'center', lineSpacing: -px * .22, padding: { x: px * .15, y: px * .12 } }).setOrigin(.5); const g = t.context.createLinearGradient(0, 0, 0, t.height); g.addColorStop(.2, c1); g.addColorStop(.75, c2); return t.setFill(g); }
  // Textos de los combos: se crean una vez y se enseñan o esconden
  letra(s, px, c1, c2) { const k = `${s}|${Math.round(px)}|${c2}`; this.letras ??= new Map(); let t = this.letras.get(k); if (!t) { t = this.txt(0, 0, s, px, c1, c2).setVisible(false).setDepth(-1); /* detrás del retrato del súper */ this.letras.set(k, t); } this.tweens.killTweensOf(t); return t.setAlpha(1).setScale(1).setAngle(0); }
  calienta() { const W = this.scale.width, H = this.scale.height, u = W > H ? this.u : W / 52; for (let n = 2; n <= 14; n++) this.letra(String(n), u * 11, '#fff8d0', '#ffb21e'); this.letra('GOLPES', u * 3.6, '#fff', '#ffe0b0'); }
  retrato(id, col, lado, dura = 960) {
    const W = this.scale.width, H = this.scale.height, u = this.u, P = PODERES[id], alto = W > H, h = alto ? H * .6 : W * .86, y = H * (alto ? .46 : .4), d = lado, C = this.add.container(0, 0), k = h * .2;
    const g = this.make.graphics({ add: false }), q = { v: 0 }, pinta = () => { const a = h / 2 * q.v; g.clear().fillStyle(0xffffff).fillPoints([{ x: 0, y: y - a + k * .5 * d }, { x: W, y: y - a - k * .5 * d }, { x: W, y: y + a - k * .5 * d }, { x: 0, y: y + a + k * .5 * d }], true); }; pinta();
    const f = this.add.graphics(); f.fillGradientStyle(col[0], col[1], col[0], col[0], 1).fillRect(0, y - h, W, h * 2); const o = this.add.image(d > 0 ? W * .28 : W * .72, y, 'e_luz').setTint(col[1]).setBlendMode(ADD).setScale(h / 110);
    const v = this.add.tileSprite(W / 2, y, W, h * 1.4, 'e_veloz').setTileScale(u / 5).setAlpha(.5).setTint(col[2]), s = this.add.tileSprite(W / 2, y + h * .45, W, h * .5, 'e_trama').setAlpha(.16).setTint(0);
    const r = this.add.image(0, y + h * .56, 'r_' + id).setOrigin(.5, 1), esc = h * (alto ? .98 : 1.02) / r.height, x0 = d > 0 ? W * (alto ? .25 : .32) : W * (alto ? .75 : .68); r.setScale(esc * 1.25).setX(x0 - d * W * .6); const r2 = this.add.image(r.x, r.y, 'r_' + id).setOrigin(.5, 1).setTintFill(col[2]).setBlendMode(ADD).setScale(esc * 1.25).setAlpha(.8);
    let tam = alto ? h * .3 : W * .13; const t = this.txt(0, alto ? y + h * .06 : y + h * .42, parte(P.n), tam), hueco = W * (alto ? .5 : .94); if (t.width > hueco) t.setScale(hueco / t.width); const tx = alto ? W * (d > 0 ? .69 : .31) : W / 2, ts = t.scale; t.setX(tx + d * W * .5).setScale(ts * 1.6);
    C.add(alto ? [f, o, v, s, r, r2, t] : [f, o, v, s, r, r2]).setMask(g.createGeometryMask()); const T = this.tweens, mueve = this.time.addEvent({ delay: 16, loop: true, callback: () => { v.tilePositionX -= d * 46; pinta(); } });
    const b = [1, -1].map(m => this.add.rectangle(W / 2, y, W * 1.2, u * .7, col[2]).setRotation(-Math.atan(k * d / W)).setData('m', m)); if (!alto) this.children.bringToTop(t); /* de pie, el nombre pisa el borde de abajo y deja la cara libre */ T.add({ targets: q, v: 1, duration: 130, ease: 'Quad.out', onUpdate: () => b.forEach(z => z.setY(y + z.getData('m') * h / 2 * q.v)) });
    T.add({ targets: [r, r2], x: x0, scale: esc, duration: 210, ease: 'Expo.out' }); T.add({ targets: r2, alpha: 0, duration: 330, delay: 120 }); T.add({ targets: r, x: x0 + d * W * .035, duration: 900, delay: 210 }); T.add({ targets: t, x: tx, scale: ts, duration: 220, delay: 140, ease: 'Back.out' });
    return new Promise(ok => this.time.delayedCall(dura, () => { if (!alto) T.add({ targets: t, alpha: 0, duration: 110, onComplete: () => t.destroy() }); T.add({ targets: q, v: 0, duration: 120, onUpdate: () => b.forEach(z => z.setY(y + z.getData('m') * h / 2 * q.v)), onComplete: () => { mueve.remove(); C.clearMask(true); C.destroy(); b.forEach(z => z.destroy()); ok(); } }); }));
  }
  combo(n, col, lado) {
    const W = this.scale.width, H = this.scale.height, u = W > H ? this.u : W / 52, x = lado > 0 ? (W > H ? W * .15 : W * .24) : (W > H ? W * .85 : W * .76), y = H * (W > H ? H < 450 ? .36 : .3 : this.bajaCombo ? this.bajaCombo : this.subeCombo ? .17 : .27); [...this.cb || [], ...this.cbv || []].forEach(o => { this.tweens.killTweensOf(o); o.setVisible(false); }); this.cbv = null; const pal = n >= 12 ? '¡ANIMALADA!' : n >= 8 ? '¡QUÉ PALIZA!' : n >= 4 ? '¡ASÍ SE HACE!' : '';
    const a = this.letra(String(n), u * 11, '#fff8d0', '#ffb21e').setPosition(x, y).setVisible(true), b = this.letra(n > 1 ? 'GOLPES' : 'GOLPE', u * 3.6, '#fff', '#ffe0b0').setPosition(x, y + u * 7.4).setVisible(true); this.cb = [a, b]; if (pal) this.cb.push(this.letra(pal, u * 3.4, '#ffffff', '#' + col[1].toString(16).padStart(6, '0')).setPosition(x, y + u * 11.6).setVisible(true));
    a.setScale(1.35).setAngle(-6).setY(y - u * 1.9); this.tweens.add({ targets: a, scale: 1, y, duration: 110, ease: 'Quad.out' }); this.tcb?.remove(); this.tcb = this.time.delayedCall(1300, () => { const c = this.cbv = this.cb; this.cb = null; this.tweens.add({ targets: c, alpha: 0, x: x - lado * u * 10, duration: 220, onComplete: () => c?.forEach(o => o.setVisible(false)) }); });
  }
  blanco(ms, c = 0xffffff, a = .9) { if (this.bl?.active) { if (this.bl.alpha >= a) return; this.tweens.killTweensOf(this.bl); this.bl.destroy(); } const r = this.bl = this.add.rectangle(0, 0, this.scale.width, this.scale.height, c, a).setOrigin(0); this.tweens.add({ targets: r, alpha: 0, duration: ms, onComplete: () => r.destroy() }); }
}

export class Espectaculo {
  constructor(g, o = {}) {
    this.g = g; this.o = o; this.n = 0; this.auras = new Set(); if (!g.scene.get('espectaculo')) g.scene.add('espectaculo', Capa, true); this.ui = g.scene.get('espectaculo'); g.scene.bringToTop('espectaculo');
    for (const [n, w, h, c, f, p] of HOJAS) for (const z of [...'tabc'].slice(0, p + 1)) {
      const k = `e_${n}_${z}`, t = g.textures.get(k); if (!t.has(0)) for (let i = 0; i < c * f; i++) t.add(i, 0, i % c * w, Math.floor(i / c) * h, w, h);
      if (!g.anims.exists(k)) g.anims.create({ key: k, frames: [...Array(c * f)].map((_, i) => ({ key: k, frame: i })), frameRate: n === 'expl' ? 30 : n === 'salpica' ? 20 : n === 'llama' ? 16 : 12, repeat: n === 'llama' ? -1 : 0 });
    }
    this.colores('rodrigo'); g.events.on('update', this.paso, this); g.events.once('shutdown', () => g.events.off('update', this.paso, this));
  }
  colores(id) { this.id = id; this.c = PODERES[id].c; this.s = PODERES[id].s; this.e = this.c; }
  // Reloj del acto: con el ordenador apurado, cada golpe cae en su sitio y el remate no llega tarde a lo que ya ha decidido la pelea
  empieza(id) { this.el = 0; this.ult = performance.now(); return ACTOS[id].map((t, i, T) => t - (i === T.length - 1 ? 60 : 20)); }
  tic() { const n = performance.now(); this.el += (n - this.ult) * this.g.time.timeScale; this.ult = n; }
  para(si) { if (si && this.ult) this.tic(); else this.ult = performance.now(); this.parado = si; }
  queda(ms) { this.tic(); return Math.max(1, ms - this.el - 8); }
  hasta(ms) { const q = this.queda(ms); return q < 9 ? Promise.resolve() : this.t(q); }
  t(ms) { return new Promise(r => this.g.time.delayedCall(ms, r)); }
  a(o, p, ms, ease = 'Linear') { return new Promise(r => this.g.tweens.add({ targets: o, ...p, duration: ms, ease, onComplete: r })); }
  cuenta(ms, f) { return new Promise(r => this.g.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: t => f(t.getValue()), onComplete: r })); }
  im(k, x, y, c, p = 30, add = true) { const i = this.g.add.image(x, y, 'e_' + k).setDepth(p); if (c !== undefined) i.setTint(c); if (add) i.setBlendMode(ADD); return i; }
  // Un dibujo suelto de un movimiento, quieto hasta el siguiente. alt: qué clip usar si ese muñeco no lo tiene
  posa(v, c, n, alt) { if (v.suelto === false) return; const C = v.A?.clips?.[c]; if (!C) { v.clip?.(alt || c); return; } v.clip(c, 1e6); if (v.orden) v.orden.t = (Math.min(n, C.f.length - 1) + .5) / C.f.length * v.orden.d; }
  // Una forma entera: contenedor con sus planchas ya coloreadas
  forma(k, x, y, col, p = 30) { return this.g.add.container(x, y, [...FORMAS[k]].map(z => this.g.add.image(0, 0, `e_${k}_${z}`).setTint(z === 't' ? TINTA : col['abc'.indexOf(z)]))).setDepth(p); }
  dibujo(k, x, y, col, p = 31, ini = 0, oy = .5) { const n = HOJAS.find(h => h[0] === k)[5]; return this.g.add.container(x, y, [...'tabc'].slice(0, n + 1).map(z => this.g.add.sprite(0, 0, `e_${k}_${z}`).setOrigin(.5, oy).setTint(z === 't' ? TINTA : col['abc'.indexOf(z)]).play({ key: `e_${k}_${z}`, startFrame: ini }))).setDepth(p); }
  obj(k, x, y, h) { const i = this.g.add.image(x, y, 'o_' + k).setDepth(32); return i.setScale(h / i.height); }
  junto(a, b, d) { a.clip?.('embiste'); this.ecos(a, 140, 5); return this.a(a, { x: b.x - a.face * d }, 150, 'Quad.out'); }

  // ---- energía ----
  luz(x, y, c, r, ms, a = .8) { const i = this.im('luz', x, y, c, 17.5).setScale(r / 128).setAlpha(a * .45); this.g.tweens.add({ targets: i, alpha: 0, scale: r / 90, duration: ms, onComplete: () => i.destroy() }); return i; }
  explota(x, y, r, col = this.e) { r *= this.tam ? 0.7 : 1; this.luz(x, y, col[0], r * 2.1, 380, .9); const e = this.dibujo('expl', x, y, col).setScale(r / 100 * 1.12).setRotation(az(0, 6.3)); e.last.once('animationcomplete', () => e.destroy()); }
  humo(x, y, r, c = 0xffffff) { const e = this.dibujo('humo', x, y, [Phaser.Display.Color.IntegerToColor(c).darken(22).color, c], 23).setScale(r / 120); this.g.tweens.add({ targets: e, scale: 0, y: y - 34, delay: 260, duration: 420, ease: 'Quad.in', onComplete: () => e.destroy() }); }
  onda(x, y, r, ms, chato = 1, col = this.e) { const i = this.forma('onda', x, y, col).setScale(.05, .05 * chato); this.g.tweens.add({ targets: i, scaleX: r / 110, scaleY: r / 110 * chato, duration: ms, ease: 'Quad.out' }); this.g.tweens.add({ targets: i, alpha: 0, delay: ms * .55, duration: ms * .45, onComplete: () => i.destroy() }); }
  estrella(x, y, r, col = this.e) { const i = this.forma('estrella', x, y, [col[1], col[2], 0xffffff], 34).setRotation(az(0, 1.5)).setScale(r / 420); this.g.tweens.add({ targets: i, scale: r / 175, duration: 90, ease: 'Back.out' }); this.g.tweens.add({ targets: i, scale: 0, rotation: '+=.5', delay: 130, duration: 110, ease: 'Quad.in', onComplete: () => i.destroy() }); }
  destello(x, y, r, col = this.e) { for (const [g, k] of [[0, 1], [PI / 2, .6]]) { const i = this.forma('destello', x, y, [col[1], 0xffffff], 35).setRotation(g).setScale(.2, r / 160 * k); this.g.tweens.add({ targets: i, scaleX: r / 90 * k, scaleY: 0, duration: 420, ease: 'Expo.out', onComplete: () => i.destroy() }); } this.luz(x, y, col[1], r * .7, 300); }
  arco(x, y, rot, l, d = 1, col = this.e) { const i = this.forma('arco', x, y, [col[0], col[1], 0xffffff], 33).setRotation(rot).setScale(l / 512 * .6 * d, l / 256 * .6); this.g.tweens.add({ targets: i, scaleX: l / 512 * 1.9 * d, scaleY: l / 256 * 1.15, rotation: rot + d * .35, duration: 90, ease: 'Quad.out' }); this.g.tweens.add({ targets: i, scaleY: 0, delay: 100, duration: 120, onComplete: () => i.destroy() }); }
  grieta(x, y, w, col = this.e) { { const i = this.forma('grieta', x, y + 4, [col[0], col[2]], 16).setScale(w / 900, w / 1500); this.g.tweens.add({ targets: i, scaleX: w / 500, scaleY: w / 760, duration: 120, ease: 'Expo.out' }); this.g.tweens.add({ targets: i, alpha: 0, delay: 520, duration: 300, onComplete: () => i.destroy() }); } this.onda(x, y, w * .55, 340, .25, col); for (let i = 0; i < 4; i++) this.humo(x + az(-w, w) * .3, y - 6, 34, 0xd8b8a0); }
  sombra(x, y, w, ms) { const e = this.g.add.ellipse(x, y, w * .3, w * .06, 0, .6).setDepth(16); this.g.tweens.add({ targets: e, scale: 3, duration: ms, onComplete: () => e.destroy() }); }
  // Planchas que se repiten a lo largo: todas corren juntas para que la tinta cuadre con el color
  chorro(x, y, largo, alto, col, rot = 0) { return [...FORMAS.haz, 's'].map(z => Object.assign(this.g.add.tileSprite(x, y, largo, 160, z === 's' ? 'e_chispa_a' : 'e_haz_' + z).setOrigin(0, .5).setRotation(rot).setTint(z === 't' ? TINTA : z === 'a' ? col[0] : z === 'b' ? col[1] : z === 'c' ? 0xffffff : col[2]).setDepth(30), { q: alto * 1.25 / 160 * (z === 's' ? .7 : 1), v: z === 's' ? 34 : 20 })); }
  haz(x, y, d, largo, alto, ms, col = this.e) {
    const P = this.chorro(x, y, largo, alto, col), l = [this.im('luz', x, y, col[1], 17.5).setAlpha(.5), this.forma('estrella', x, y, [col[1], col[2], 0xffffff], 32), this.forma('estrella', x + d * largo, y, [col[0], col[1], col[2]], 31)];
    return this.cuenta(ms, q => { const sale = Math.min(1, q * ms / 90), fin = Math.min(1, (1 - q) * ms / 160), z = (1 + Math.sin(q * ms / 21) * .09) * fin; for (const i of P) { i.tilePositionX -= i.v; i.setScale(d * sale, i.q * z); } l[0].setScale(alto / 62 * z); l[1].setScale(alto / 190 * z).setRotation(q * 9); l[2].setPosition(x + d * largo * sale, y).setScale(alto / 210 * z).setRotation(-q * 14); }).then(() => [...P, ...l].forEach(i => i.destroy()));
  }
  columna(x, y, alto, ancho, ms, col = this.e) {
    if (alto > 180) alto = Math.max(720, y - this.g.cameras.main.worldView.y + 120); // Hasta fuera de la pantalla, también con el móvil de pie: el corte de arriba no se ve
    const pie = [-1, 0, 1].map(d => Object.assign(this.dibujo('llama', x + d * ancho * .36, y + 9 + (d ? 0 : 4), col, 31, Math.floor(az(0, 11)), .97), { d })); // Llamas en la base, que tapan el corte del suelo
    const punta = alto > 180 ? null : this.forma('estrella', x, y + 6 - alto, [col[0], col[1], 0xffffff], 32); // La corta acaba en un estallido, no en un corte recto
    const P = this.chorro(x, y + 6, alto, ancho, col, -PI / 2), b = this.im('luz', x, y, col[1], 17.5).setAlpha(.5);
    this.cuenta(ms, q => { const s = Math.min(1, q * ms / 110), f = Math.min(1, (1 - q) * ms / 260); for (const i of P) { i.tilePositionX -= i.v; i.setScale(s, i.q * f * (1 + Math.sin(q * ms / 24) * .1)); } punta?.setPosition(x, y + 6 - alto * s).setScale(ancho / 105 * f).setRotation(q * 9); b.setScale(ancho / 34 * f, ancho / 120 * f); for (const l of pie) l.setScale(ancho / 150 * f * (l.d || 1), ancho / 190 * s * f); }).then(() => [...P, ...pie, b, punta].forEach(i => i?.destroy()));
  }
  rayo(x0, y0, x1, y1, w = 4, col = this.e) {
    const G = this.g.add.graphics().setDepth(33), traza = () => { const n = 9, p = [], nx = y1 - y0, ny = x0 - x1, L = Math.hypot(nx, ny) || 1; for (let i = 0; i <= n; i++) { const q = i / n, z = i % n ? az(-.13, .13) * L : 0; p.push({ x: x0 + (x1 - x0) * q + nx / L * z, y: y0 + (y1 - y0) * q + ny / L * z }); } G.clear(); for (const [k, c, a] of [[3.4, TINTA, 1], [2.3, col[1], 1], [.9, 0xffffff, 1]]) G.lineStyle(w * k, c, a).strokePoints(p); }; traza(); this.luz(x1, y1, col[1], 60, 180); let n = 0; const e = this.g.time.addEvent({ delay: 38, repeat: 3, callback: () => { if (++n > 3) { G.destroy(); } else traza(); } }); return e;
  }
  pixeles(x, y, n, col = this.e) { for (let i = 0; i < n; i++) { const s = az(4, 11), r = this.g.add.rectangle(x + az(-26, 26), y + az(-40, 40), s, s, col[i % col.length]).setDepth(34), a = az(0, 6.3), v = az(40, 170); this.g.tweens.add({ targets: r, x: r.x + Math.cos(a) * v, y: r.y + Math.sin(a) * v, angle: az(-200, 200), alpha: 0, duration: az(350, 750), ease: 'Quad.out', onComplete: () => r.destroy() }); } }
  trozo(k, x, y, h) { const o = this.obj(k, x, y, h), vx = az(-260, 260), vy = az(-420, -160); this.cuenta(750, q => { const t = q * .75; o.setPosition(x + vx * t, y + vy * t + 620 * t * t).setAngle(q * vx * 2).setAlpha(1 - q); }).then(() => o.destroy()); }
  sigueLuz(o, col, k) { const L = [this.im('luz', o.x, o.y, col[0], 30).setScale(1.3 * k), this.im('luz', o.x, o.y, col[1], 30).setScale(.8 * k)]; const e = this.g.time.addEvent({ delay: 16, loop: true, callback: () => { L.forEach(l => l.setPosition(o.x, o.y)); this.luz(o.x, o.y, col[1], 46 * k, 220, .5); } }); return () => { e.remove(); L.forEach(l => l.destroy()); }; }
  traza(o, ms) { const x = o.x, y = o.y, G = this.g.add.graphics().setDepth(30), e = this.e; this.cuenta(ms + 170, q => { const a = 1 - q; const fin = q * (ms + 170) >= ms; if (!fin) { G.fx = o.x; G.fy = o.y; } G.clear(); for (const [w, c] of [[20, TINTA], [14, e[0]], [6, e[2]]]) G.lineStyle(w * a, c, 1).lineBetween(x, y, G.fx, G.fy); }).then(() => G.destroy()); }
  eco(f, c, ms = 260) { const i = f.im; if (!i) return; const e = this.g.add.image(f.x, f.y, i.texture.key, i.frame.name).setOrigin(i.originX, i.originY).setScale(i.scaleX, i.scaleY).setTintFill(c).setAlpha(.55).setDepth(18.5); this.g.tweens.add({ targets: e, alpha: 0, duration: ms, onComplete: () => e.destroy() }); }
  ecos(f, ms, n, vida) { for (let i = 0; i < n; i++) this.g.time.delayedCall(ms * i / n, () => this.eco(f, this.e[i % 2], vida)); }
  aura(f, col, ms, k = 1) { if (this.tam) k *= 0.72; const s0 = this.dibujo('llama', f.x, f.y, col, 18, Math.floor(az(0, 11)), .97); s0.q = k * .95; const S = [s0], l = this.im('luz', f.x, f.y, col[1], 17.9).setAlpha(.6), A = { f, S, l, t: 0, k }; this.auras.add(A); if (ms) this.g.time.delayedCall(ms, () => this.apaga(A)); return A; }
  apaga(A) { if (!this.auras.delete(A)) return; this.g.tweens.add({ targets: [...A.S, A.l], alpha: 0, duration: 180, onComplete: () => [...A.S, A.l].forEach(s => s.destroy()) }); }

  // ---- la lata de Rodrigo ----
  // Cerveza que salta al dar. d: hacia dónde sale (1 derecha, -1 izquierda)
  salpica(x, y, d, r = 70, col = [0xe88c14, 0xffcd46, 0xfffaeb]) { const e = this.dibujo('salpica', x - d * r * .1, y, col, 36).setScale(r / 100 * d, r / 100); e.list.forEach(s => s.setOrigin(.42, .57)); e.last.once('animationcomplete', () => e.destroy()); }
  // La lata llega: salpica, se aplasta y cae rebotando hasta el suelo (y de los pies)
  rompeLata(x, y, d, suelo = y + 62) { this.salpica(x, y, d); this.estrella(x, y, 62, [0xe88c14, 0xffcd46, 0xfffaeb]); const o = this.obj('rodrigo_lata_rota', x, y, 24), h0 = suelo - 10 - y; this.cuenta(900, q => { const t = q * .9, h = t < .25 ? h0 * (1 - (t / .25) ** 2) : t < .6 ? 26 * (1 - ((t - .425) / .175) ** 2) : 0; o.setPosition(x - d * 80 * Math.min(t, .7), suelo - 10 - h).setAngle(-d * 600 * Math.min(t, .6)).setAlpha(q > .8 ? (1 - q) * 5 : 1); }).then(() => o.destroy()); }
  // Vuelo completo. En la pelea la posición la manda el motor: usar obj('rodrigo_lata', x, y, 30) y, al dar, rompeLata
  async tiraLata(a, b, ms = 260) { const x0 = a.x + a.face * 34, y0 = a.y - 66, x1 = b.x - a.face * 14, y1 = b.y - 62, o = this.obj('rodrigo_lata', x0, y0, 30); let u = 0; await this.cuenta(ms, q => { o.setPosition(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - Math.sin(q * PI) * 22).setAngle(a.face * 900 * q); if (q - u > .16) { u = q; const g = this.g.add.circle(o.x, o.y, 3.2, 0xffcd46).setStrokeStyle(1.6, TINTA).setDepth(31); this.g.tweens.add({ targets: g, y: g.y + 34, scale: .3, duration: 300, ease: 'Quad.in', onComplete: () => g.destroy() }); } }); o.destroy(); this.rompeLata(x1, y1, a.face, b.y); }

  // ---- el humo de Toño ----
  // Punta del cigarro en el dibujo que se ve ahora: [x, y], 0 si no lo lleva a la vista, undefined si el dibujo no lo dice
  brasa(f) { if (!f.br) return f.br; const i = f.im, x = f.br[0] * i.scaleX, y = f.br[1] * i.scaleY, c = Math.cos(i.rotation), s = Math.sin(i.rotation); return [i.x + x * c - y * s, i.y + x * s + y * c]; }
  // Una calada: bolas de humo que suben desde la boca
  calada(f, n = 3) { for (let i = 0; i < n; i++) this.g.time.delayedCall(i * 110, () => this.humo(f.x + f.face * (20 + i * 9), f.y - 66 - i * 6, 12 + i * 5, 0xe6e2da)); }
  // El humo apaga el escenario. Va detrás de los luchadores y del marcador; Toño queda en sombra con la brasa encendida. boca: desplazamiento desde los pies
  tinieblas(f, on = true, boca = [10, -62]) {
    const g = this.g; if (!on) { const T = this.ti; this.ti = null; if (T) { T.e.remove(); f.im?.clearTint(); g.tweens.killTweensOf(T.o); g.tweens.add({ targets: T.o, alpha: 0, duration: 320, onComplete: () => T.o.forEach(z => z.setVisible(false)) }); } return; } if (this.ti) return;
    const { b, l, p, su, N } = this.creaNiebla(), y0 = f.y, o = [b, l, p, su, ...N]; let t = 0; g.tweens.killTweensOf(o); o.forEach(z => z.setVisible(true).setAlpha(0)); l.setAlpha(1); p.setAlpha(1); g.tweens.add({ targets: b, alpha: .8, duration: 260 });
    const e = g.time.addEvent({ delay: 16, loop: true, callback: () => { t += .016; const w = g.cameras.main.worldView, B = this.brasa(f), x = B ? B[0] : f.x + f.face * boca[0], y = B ? B[1] : f.y + boca[1], k = 1 + Math.sin(t * 5) * .25; b.setPosition(w.centerX, w.centerY); f.im?.setTint(0x5a6c78); l.setPosition(x, y).setScale(.15 * k).setVisible(B !== 0); p.setPosition(x, y).setVisible(B !== 0); su.setPosition(w.centerX, y0 + 60).setAlpha(Math.min(1, t / .2)); for (const s of N) { s.tilePositionX = t * s.vel / s.k; s.setPosition(w.centerX, y0 + s.dy + (1 - Math.min(1, t / .35)) * 60 + Math.sin(t * 1.3 + s.k * 9) * 3).setScale(s.k).setAlpha(Math.min(1, t / .2)); } } });
    this.ti = { e, o };
  }
  // Los dos bancos de humo a ras de suelo, a distinta velocidad. Crearlos cuesta un tirón de 40 ms: se hacen una vez y se guardan
  creaNiebla() {
    if (this.nb) return this.nb; const g = this.g, W = Math.max(g.cameras.main.worldView.width * 1.6, 800), b = g.add.rectangle(0, 0, W * 3, W * 3, 0x0c1418).setDepth(16.2), l = this.im('luz', 0, 0, 0xff7a20, 21), p = g.add.circle(0, 0, 2.6, 0xffb040).setStrokeStyle(1.4, TINTA).setDepth(21.1), su = g.add.rectangle(0, 0, W * 3, W * 2, 0x31414b).setOrigin(.5, 0).setDepth(16.34);
    const N = [[16.3, .62, -26, 14, 0x24313a, 0x34444d], [16.35, .46, 4, -26, 0x31414b, 0x4a5c66]].flatMap(([p, k, dy, vel, ca, cb]) => ['t', 'a', 'b'].map(z => Object.assign(g.add.tileSprite(0, 0, W / k, 400, 'e_niebla_' + z).setOrigin(.5, .25).setDepth(p).setTint(z === 't' ? TINTA : z === 'a' ? ca : cb), { k, dy, vel })));
    [b, l, p, su, ...N].forEach(z => z.setVisible(false)); g.events.once('shutdown', () => { this.nb = this.ti = null; }); return (this.nb = { b, l, p, su, N });
  }

  // ---- impacto: nivel 0 toque, 1 golpe, 2 fuerte, 3 remate ----
  golpe(x, y, d, n = 1, col = this.e) {
    const m = this.tam || 1; this.estrella(x, y, [60, 100, 160, 300][n] * m, col); this.explota(x, y, [22, 34, 62, 120][n] * m, col); this.onda(x, y, [40, 66, 120, 280][n] * m, 260 + n * 60, 1, col); const N = [4, 8, 14, 30][n], G = this.g.add.graphics().setDepth(35), P = [...Array(N)].map(() => { const a = az(-1.1, 1.1) + (d < 0 ? PI : 0), v = az(.4, 1) * [120, 200, 300, 460][n]; return [Math.cos(a) * v, Math.sin(a) * v - 40]; });
    this.cuenta(320, q => { G.clear(); P.forEach(([vx, vy], i) => { const t = q * .6, x1 = x + vx * t, y1 = y + vy * t + 260 * t * t; for (const [w, c] of [[6.5, TINTA], [3.2, col[1 + i % 2]]]) G.lineStyle(w * (1 - q), c, 1).lineBetween(x1, y1, x1 - vx * .07, y1 - vy * .07); }); }).then(() => G.destroy());
    this.tiembla([2, 4, 9, 20][n], [80, 110, 190, 480][n]); this.pausa([0, 45, 85, 190][n]); if (n === 3) this.ui.blanco(170, 0xffffff, .55);
  }
  tiembla(k, ms) { if (!calma) this.g.cameras.main.shake(ms, k / 1000 * .9, true); }
  // Congela el dibujo un instante para que el golpe pese
  pausa(ms) { if (!ms || calma || !this.enActo) return; const g = this.g; g.tweens.timeScale = g.time.timeScale = g.anims.globalTimeScale = .04; this.quieto = true; clearTimeout(this.tp); this.tp = setTimeout(() => { if (!g.sys?.isActive()) return; g.tweens.timeScale = g.time.timeScale = g.anims.globalTimeScale = 1; this.quieto = false; }, ms); }
  blanco(ms) { this.ui.blanco(ms); }
  gris(on) { if (on) { const v = this.g.cameras.main.worldView; this.gr = this.g.add.rectangle(v.centerX, v.centerY, v.width * 2, v.height * 2, 0x0a0718, .74).setDepth(17); } else { this.gr?.destroy(); this.gr = null; } }
  dentro(x, w) { const v = this.g.cameras.main.worldView, m = w / 2 + 8; return w + 16 > v.width ? v.centerX : Math.max(v.x + m, Math.min(v.right - m, x)); } // ningún rótulo se sale por los lados
  rotuloMundo(s, x, y, c) { const t = this.g.add.text(x, y, s, { fontFamily: 'Anton', fontSize: 26, color: '#fff', stroke: '#12060a', strokeThickness: 6, resolution: 3 }).setOrigin(.5).setDepth(36); t.x = this.dentro(x, t.width); this.g.tweens.add({ targets: t, y: y - 36, alpha: 0, duration: 900, onComplete: () => t.destroy() }); }

  // ---- fondo del súper ----
  fondo(on, col = this.s, mot = PODERES[this.id].mot) {
    const g = this.g; if (!on) { const F = this.f; this.f = null; if (F) { this.fuera = F; g.tweens.add({ targets: F.t, alpha: 0, duration: 260, onComplete: () => { F.t.forEach(o => o.destroy()); if (this.fuera === F) this.fuera = null; } }); } return; }
    const b = g.add.rectangle(0, 0, 10, 10, Phaser.Display.Color.IntegerToColor(col[0]).darken(84).color).setDepth(15), os = Phaser.Display.Color.IntegerToColor(col[0]), h = this.im('luz', 0, 0, col[0], 15.1).setAlpha(.45), r = this.im('rayos', 0, 0, os.clone().darken(38).color, 15.1, false), r2 = this.im('rayos', 0, 0, os.clone().darken(62).color, 15.1, false), M = [];
    for (let i = 0; i < 15; i++) { const m = g.add.image(0, 0, 'o_' + mot).setDepth(15.2).setAlpha(.3).setTint(col[1]); M.push(m); } const v = g.add.tileSprite(0, 0, 10, 10, 'e_veloz').setDepth(15.3).setAlpha(.5).setTint(col[1]); this.f = { t: [b, h, r, r2, v, ...M], b, h, r, r2, v, M, n: 0 }; this.paso(0, 0);
  }
  paso(_, ms) {
    const dt = this.quieto || this.parado ? 0 : Math.min(.05, ms / 1000), F = this.f || this.fuera; /* mientras se apaga sigue a la cámara */ if (F) { F.n += dt; const V = this.g.cameras.main.worldView, W = V.width, H = V.height, x = V.centerX, y = V.centerY, R = Math.hypot(W, H); F.b.setPosition(x, y).setSize(W * 1.2, H * 1.2).setDisplaySize(W * 1.2, H * 1.2); F.h.setPosition(x, y + H * .1).setScale(R / 150); F.r.setPosition(x, y).setScale(R / 560).setRotation(F.n * .5); F.r2.setPosition(x, y).setScale(R / 500).setRotation(-F.n * .32); F.v.setPosition(x, y).setSize(W * 1.1, H * 1.1); F.v.tilePositionX += dt * 900; F.M.forEach((m, i) => { const c = i % 5, f = Math.floor(i / 5), cw = W / 4; m.setPosition(x - W / 2 + ((c * cw + f * cw / 2 + F.n * 60) % (W + cw)) - cw / 2, y - H / 2 + H * (.2 + f * .32)).setScale(Math.min(H * .2, W * .26) / m.height).setRotation(-.3); }); }
    for (const A of this.auras) { A.t += dt; const e = Math.min(1, A.t / .16), p = 1 + Math.sin(A.t * 30) * .04; A.S.forEach((s, i) => s.setPosition(A.f.x, A.f.y + 8).setScale(s.q * e * p * (i ? 1 : 1.05), s.q * e * (2 - p))); A.l.setPosition(A.f.x, A.f.y - 46).setScale(1.5 * A.k * e); }
  }

  // ---- lo que se llama desde la pelea ----
  da(b, d, n, fuera) { this.n++; this.golpe(b.x + az(-10, 10), b.y - az(38, 66), d, n); this.ui.combo(this.n, this.e, d); fuera?.(n, this.n); }
  combo0() { this.n = 0; }
  async poder(id, a, b, fuera) { // el especial: objeto con estela de energía
    this.colores(id); a.clip?.('carga'); const A = this.aura(a, this.c, 0, 1); for (let i = 0; i < 3; i++) { this.onda(a.x, a.y - 48, 60, 240); await this.t(70); } a.clip?.('suelta'); this.destello(a.x + a.face * 30, a.y - 55, 170); const o = this.obj(PODERES[id].tiro, a.x + a.face * 34, a.y - 56, 54), l = this.sigueLuz(o, this.c, 1.15); this.tiembla(3, 120); await this.a(o, { x: b.x, angle: 540 * a.face }, Math.max(160, Math.abs(b.x - o.x) * 1.15)); l(); o.destroy(); this.apaga(A); this.grieta(b.x, b.y, 130); this.da(b, a.face, 2, fuera);
  }
  async super(id, a, b, fuera) {
    this.colores(id); this.combo0(); a.clip?.('carga'); this.gris(true); this.destello(a.x, a.y - 58, 420, this.s); this.o.abre?.(a, b); const A = this.aura(a, this.s, 0, 1.5); this.tiembla(4, 260); await this.t(330); await this.ui.retrato(id, this.s, a.face); this.gris(false); this.o.acto?.(a, b); this.e = this.s; this.fondo(true); this.ui.blanco(160, 0xffffff, .7); this.apaga(A);
    try { await PODERES[id].acto(this, a, b, n => this.da(b, a.face, n, fuera)); } finally { this.fondo(false); this.e = this.c; this.o.cierra?.(a, b); }
  }
}
