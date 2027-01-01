import { tex, INK } from './pen.js';

// Aspecto de cada personaje: cabeza (76x80), torso (52x46) y extremidades. Todos miran a la derecha.
const FACE = 'M20 38 C19 19 57 18 58 38 C59 53 51 61 40 61 C28 61 20 53 20 38Z';
const face = (p, skin, { ear = true } = {}) => {
  p.d(FACE, skin).clip(FACE, q => q.a(0.16, z => z.d('M14 30 C22 58 36 60 60 58 L60 70 L10 70Z', '#5a1030', 0)));
  if (ear) p.e(23, 43, 4.5, 6, skin, 2.6).l('M22 41 q3 2 0 5', INK, 1.4);
  p.d('M57 43 q7 3 1 7', skin, 2.4);
};
const eyes = (p, { y = 39, mad = 0, lid = null, iris = INK, lash = 0 } = {}) => {
  p.e(43, y, 4.6, 5.6, '#fff', 2).e(54, y, 3.8, 5.4, '#fff', 2).c(45, y + 0.6, 2.4, iris, 0).c(55.2, y + 0.6, 2.2, iris, 0).c(45.8, y - 0.6, 0.8, '#fff', 0);
  if (lid) p.d(`M38 ${y - 1} q5 -8 10 0Z`, lid, 1.6).d(`M50 ${y - 1} q4 -8 8 0Z`, lid, 1.6);
  if (lash) p.l(`M39 ${y - 4} l-3 -3 M41 ${y - 6} l-2 -3 M57 ${y - 4} l3 -3`, INK, 1.8);
  if (mad) p.l(`M37 ${y - 9 + mad * -1} L48 ${y - 6} M51 ${y - 6} L59 ${y - 9 - mad}`, INK, 3.4);
};

// Flores de camisa hawaiana
const flores = (p, cols, seed = 3) => { let r = seed; const q = () => ((r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 26; i++) p.e(6 + q() * 60, 4 + q() * 42, 3.4, 2, cols[i % cols.length], 0, INK, q() * 3); };
// Prenda abierta por delante: deja ver lo de debajo entre x0 y x1
const abierta = (p, under, x0 = 30, x1 = 43) => p.d(`M${x0} 3 L${x1} 3 L${x1 + 2} 46 L${x0 - 1} 46Z`, under, 2.2);
const cara = (ox, oy, k = 0.182) => ({ ox, oy, k });

// Los 12 de la lámina: la cara sale recortada de ella (img/cara-<id>.webp) y el cuerpo se dibuja aquí a juego.
export const LOOKS = {
  rodrigo: { cara: cara(0.47, 0.83), skin: '#e3a987', top: '#26262c', topHi: '#41414b', sleeve: 'corta', tattoo: true, w: 15, pants: '#6f7f45', cargo: true, shoe: '#ffffff', sole: '#cfd6dd',
    torso(p) { p.l('M26 17 q9 5 18 0', '#44444f', 2); } },
  charles: { cara: cara(0.47, 0.85), escala: 1.05, skin: '#efb592', top: '#7c5a44', topHi: '#9a7359', sleeve: 'larga', w: 18, belly: 7, pants: '#4d6f8f', shoe: '#2c3346', sole: '#ffffff',
    torso(p) { abierta(p, '#6c7174', 29, 48); p.l('M29 6 v13 M47 6 v11', '#e8dccb', 1.8); }, post(p) { p.d('M17 9 Q36 -4 54 9 Q46 13 36 12 Q26 13 17 9Z', '#6a4b38', 2.6); } },
  migue: { cara: cara(0.6, 0.92, 0.165), skin: '#f0b48c', top: '#26221f', topHi: '#4a3f33', sleeve: 'larga', puno: '#d8a93a', w: 13, pants: '#26221f', stripe: '#d8a93a', boots: '#8a5229', shoe: '#8a5229', sole: '#4a2a14', belt: '#d8a93a',
    torso(p) { abierta(p, '#f0b48c', 32, 42); p.l('M24 12 q5 4 0 9 q-4 4 1 9 M48 12 q-4 4 0 9 q4 4 0 9', '#d8a93a', 2).d('M36 8 l-8 -4 v9Z M36 8 l8 -4 v9Z', '#c8322b', 1.8).c(36, 8, 2.4, '#e2402b', 1.6); } },
  polonio: { cara: cara(0.48, 0.93, 0.2), escala: 1.12, skin: '#f0b48c', top: '#7fae6a', topHi: '#a8d08a', sleeve: 'corta', brazo: 2, w: 16, pants: '#33475f', shoe: '#23222b', sole: '#111',
    torso(p) { flores(p, ['#ff9a6a', '#ffd27a', '#5fae8e', '#ff7a94']); abierta(p, '#ffffff', 27, 46); p.d('M29 3 q7 11 14 0Z', '#f0b48c', 2); } },
  tono: { cara: cara(0.45, 0.9), skin: '#a8693f', top: '#463c36', topHi: '#63564d', sleeve: 'larga', w: 13, pants: '#3f5a78', boots: '#9a5f2e', shoe: '#9a5f2e', sole: '#5a3416',
    torso(p) { abierta(p, '#d8cbb4', 31, 43); p.d('M24 3 l8 0 l-4 12Z M49 3 l-7 0 l3 12Z', '#5a4d45', 2); } },
  vegano: { cara: cara(0.48, 0.92, 0.19), skin: '#f3bd98', top: '#2b4a9e', topHi: '#4468c4', sleeve: 'larga', manga: '#ffffff', puno: '#c8322b', w: 12, pants: '#2b4a9e', stripe: '#ffffff', shoe: '#2f6fd0', sole: '#ffffff', belt: '#c8322b',
    torso(p) { p.d('M25 3 L36 12 L47 3 L45 0 L27 0Z', '#c8322b', 2).l('M36 12 v30', '#e8ecf6', 1.8).t('U', 45, 21, 10, '#ff5b45', { line: 2.4, lc: '#fff' }); } },
  carreno: { cara: cara(0.45, 0.93, 0.19), skin: '#eba983', top: '#d86a86', topHi: '#f08aa4', sleeve: 'corta', w: 14, pants: '#4f7399', shoe: '#c8322b', sole: '#ffffff', belt: '#6b4128',
    torso(p) { flores(p, ['#4fb3b0', '#ffd27a', '#7a4a9e'], 9); abierta(p, '#eba983', 28, 45); p.l('M31 6 q6 14 12 0', '#ffc62e', 2.6).l('M36 20 v14 M31 24 q5 3 10 0', '#b87450', 1.6); } },
  luis: { cara: cara(0.45, 0.93, 0.2), skin: '#b9774a', top: '#e0703a', topHi: '#f7955a', sleeve: 'corta', w: 13, pants: '#c9a66a', shorts: true, sandal: true, shoe: '#6b3f24', sole: '#3d2415',
    torso(p) { flores(p, ['#6fae4a', '#ffd27a', '#c8322b'], 21); abierta(p, '#ffffff', 28, 45); p.d('M30 3 q6 10 12 0Z', '#b9774a', 2); } },
  isa: { cara: cara(0.45, 0.88), escala: 1.03, skin: '#f0b48c', top: '#ffffff', topHi: '#ffffff', sleeve: 'corta', w: 18, belly: 8, pants: '#a8835a', shorts: true, cargo: true, cargoC: '#8f6d48', shoe: '#33333b', sole: '#ffffff',
    torso(p) { p.d('M25 2 q11 11 22 0 l3 2 q-14 14 -28 0Z', '#c8322b', 1.8).l('M20 6 l-4 9 M24 5 l-4 9', '#23222b', 1.8).c(47, 20, 4, '#23222b', 0).c(47, 20, 2, '#fff', 0); } },
  jano: { cara: cara(0.52, 0.92, 0.19), skin: '#f0b48c', top: '#ffffff', topHi: '#ffffff', sleeve: 'corta', mangaC: '#2f5fae', muneca: '#ffffff', w: 13, pants: '#ffffff', shorts: true, stripe: '#2f5fae', shoe: '#ffffff', sole: '#2f5fae', belt: '#dfe6ee',
    torso(p) { p.d('M10 0 h52 v15 q-26 9 -52 0Z', '#2f5fae', 1.8).d('M28 1 l8 11 l8 -11Z', '#ffffff', 2); } },
  peter: { cara: cara(0.45, 0.88, 0.18), skin: '#f3bd98', top: '#5fbfb8', topHi: '#86d8d2', sleeve: 'corta', w: 13, pants: '#4d76a0', shoe: '#7a4a2a', sole: '#4a2a14', belt: '#4da39d',
    torso(p) { p.d('M28 1 L36 15 L44 1Z', '#f3bd98', 2.2).r(43, 20, 9, 9, 1, '#4da39d', 1.8).l('M46 20 v-5 M49 20 v-4', '#e8ecf2', 1.8); } },
  sammy: { cara: cara(0.45, 0.93, 0.19), skin: '#8f5533', top: '#d8432c', topHi: '#f0673f', sleeve: 'larga', puno: '#ffd04a', volante: true, w: 13, pants: '#2b2830', shoe: '#1d1b20', sole: '#000', belt: '#ffd04a',
    torso(p) { flores(p, ['#ff9a3d', '#ffc62e', '#a82a1e'], 31); p.d('M26 1 L36 24 L46 1Z', '#8f5533', 2.2).d('M24 0 l4 6 l-3 3 l5 3 l-1 5 l5 1 l2 7 l-9 -5 l-6 -11Z M48 0 l-4 6 l3 3 l-5 3 l1 5 l-5 1 l-2 7 l9 -5 l6 -11Z', '#ffd04a', 1.8); } },
  marcial: { cara: cara(0.45, 0.9), skin: '#eba983', top: '#23222b', topHi: '#41414b', sleeve: 'corta', w: 15, pants: '#33475f', shoe: '#ffffff', sole: '#cfd6dd', torso() {} },
  luchin: { cara: cara(0.45, 0.9), skin: '#9a623c', top: '#1d1b20', topHi: '#3a3742', sleeve: 'corta', w: 13, pants: '#1d1b20', shoe: '#23222b', sole: '#000', torso() {} },
  // ----- Enemigos humanos -----
  patinete: {
    skin: '#e6b48f', top: '#7d4fd1', topHi: '#a07ae6', sleeve: 'larga', pants: '#23222b', shoe: '#ffc62e', sole: '#fff',
    head(p) { face(p, this.skin); p.d('M16 46 C8 12 40 2 56 18 C62 24 61 30 58 31 C46 20 30 26 27 40 C27 50 24 54 21 56Z', '#7d4fd1').r(36, 33, 25, 9, 4, '#101018', 2.4).l('M40 36 l8 0', '#7be0a1', 2.4).l('M44 53 q6 -4 11 1', INK, 2.6); },
    torso(p) { p.l('M24 10 v9 M32 10 v7', '#fff', 2); },
  },
  jubilado: {
    skin: '#efc0a0', top: '#8a9a6a', topHi: '#a6b586', sleeve: 'larga', pants: '#6a6258', shoe: '#4a3428', sole: '#2a1c14',
    head(p) { face(p, this.skin); p.l('M20 46 q-3 6 3 8 M24 52 q0 5 5 6', '#dfe3ea', 4); p.d('M14 27 C16 10 52 6 62 24 C64 29 58 30 54 28 C42 23 28 24 18 31 C15 31 13 30 14 27Z', '#555b6b').l('M36 11 l1 -4', INK, 3); eyes(p, { y: 41, mad: 1 }); p.l('M37 32 l10 2 M51 34 l8 -3', '#dfe3ea', 3.4).e(58, 47, 5, 4.4, '#e59a80', 2.2).d('M42 55 q6 -6 13 0 q-6 3 -13 0Z', '#5a1a24', 2); },
    torso(p) { p.l('M18 12 v28 M36 12 v28 M12 22 h30 M12 32 h30', '#6f7d52', 1.6).d('M22 8 l6 8 l6 -8', '#f4ead2', 2); },
  },
  influencer: {
    skin: '#e0a078', top: '#ffd9e6', topHi: '#fff', sleeve: 'corta', pants: '#9adfff', shoe: '#fff', sole: '#ff5fa2',
    back(p) { p.d('M22 20 C8 30 10 56 16 66 C28 68 30 50 28 40Z', '#f4d27a'); },
    head(p) { face(p, this.skin, { ear: false }); p.d('M18 48 C10 18 32 8 44 13 C56 13 62 24 58 34 C52 22 42 24 36 24 C32 34 30 46 26 54 C22 55 19 52 18 48Z', '#ffe49a'); eyes(p, { lash: 1, iris: '#2b8fd6' }); p.d('M44 51 q3 -3 5 0 q3 -3 5 0 q-5 7 -10 0Z', '#ff3b7f', 1.8).a(0.5, q => q.e(38, 48, 4, 2.6, '#ff6a8a', 0)); },
    torso(p) { p.t('LOL', 27, 24, 11, '#ff3b7f'); },
  },
  promesas: {
    skin: '#eab08a', top: '#24365e', topHi: '#38508a', sleeve: 'larga', pants: '#24365e', shoe: '#17151c', sole: '#000', belly: 6,
    head(p) {
      face(p, this.skin); p.d('M17 36 C10 14 34 4 48 9 C62 8 66 20 60 29 C54 20 44 23 36 21 C30 28 28 34 25 39 C21 41 18 40 17 36Z', '#e8b54a').l('M26 17 q12 -7 24 -3 M24 24 q8 -7 18 -6', '#b98122', 2.4);
      eyes(p, { y: 38, mad: 1 }); p.d('M38 48 Q50 53 59 47 Q58 58 48 58 Q40 57 38 48Z', '#fff', 2.4).l('M43 50 v6 M48 51 v6 M53 50 v6 M40 53 h17', '#8a8f9c', 1.3).c(56, 53, 2, '#ffc62e', 0);
    },
    torso(p) { p.d('M20 7 L28 26 L36 7Z', '#fff', 2).d('M26 9 h5 l2 16 l-4 5 l-4 -5Z', '#e2402b', 2).l('M15 9 L26 30 M40 9 L30 30', INK, 2.4).c(18, 18, 3.4, '#ffc62e', 1.6); },
  },
};

const limb = (p, x, y, w, h, fill) => p.r(x, y, w, h, w / 2, fill);
export function buildLook(scene, id) {
  const L = LOOKS[id], k = n => `${id}_${n}`, thin = L.thin ? 1 : 0;
  if (L.head) tex(scene, k('head'), 76, 80, p => { L.back?.(p); L.head(p); });
  tex(scene, k('torso'), 72, 48, p => {
    const b = L.belly || 0, w = L.w || 13, c = 36, d = `M${c - w} 6 Q${c} 1 ${c + w} 6 Q${c + w + b} 18 ${c + w + b} 32 Q${c + w + b * 0.6} 44 ${c + w - 2} 44 L${c - w + 2} 44 Q${c - w - b * 0.5 - 1} 32 ${c - w} 18Z`;
    p.d(d, L.top).clip(d, q => {
      if (L.head) { q.g.translate(9, 0); L.torso?.call(L, q); q.g.translate(-9, 0); } else L.torso?.call(L, q);
      q.a(0.35, z => z.d(`M${c - w} 4 Q${c - w + 6} 24 ${c - w + 3} 46 L0 46 L0 4Z`, L.topHi, 0)); q.a(0.2, z => z.d(`M${c + w - 4} 4 Q${c + w - 6 + b * 0.5} 28 ${c + w + b} 46 L72 46 L72 4Z`, '#1a0a20', 0));
    }); p.d(d, null, 3); L.post?.(p);
    if (L.falda) p.d('M23 38 h27 l4 8 h-35Z', L.top); else p.r(c - w + 1, 39, w * 2 - 2 + b * 0.5, 6, 2, L.belt || '#3a2a22', 2.2);
  });
  const B = L.brazo || 0;
  tex(scene, k('uarm'), 22, 24, p => { limb(p, 6 - B / 2, 2, 10 + B, 20, L.skin); if (L.tattoo) { p.g.translate(2, 0); tattoo(p, 0); p.g.translate(-2, 0); } if (L.sleeve === 'larga') limb(p, 6, 2, 10, 20, L.top); else p.d('M4.5 9 Q4.5 2 11 2 Q17.5 2 17.5 9 L18 14 L4 14Z', L.mangaC || L.top); if (L.manga) p.l('M9 5 v14 M12 5 v14', L.manga, 1.5); });
  tex(scene, k('farm'), 24, 30, p => {
    limb(p, 7 - B / 2, 2, 9.5 + B, 19, L.skin); if (L.tattoo) { p.g.translate(2, 0); tattoo(p, 1); p.g.translate(-2, 0); } if (L.sleeve === 'larga') p.r(6.8, 2, 10, 15, 4.5, L.top); if (L.manga) p.l('M10 5 v9 M13 5 v9', L.manga, 1.5); if (L.muneca) p.r(6.5, 12, 10.5, 5, 1.5, L.muneca, 1.8);
    if (L.volante) p.d('M4 13 l4 -2 h8 l4 2 l-1 5 l-3 -2 l-2 3 l-2 -3 l-2 3 l-2 -3 l-3 2Z', L.puno, 1.8); else if (L.puno) p.r(6.4, 13, 10.6, 4.5, 1.5, L.puno, 1.8);
    p.c(12, 22, 6 + B * 0.4, L.skin, 2.8).l('M15 20.5 q2 2 0 4', INK, 1.5);
  });
  tex(scene, k('thigh'), 20, 24, p => { const w = 12 - thin; limb(p, 4, 2, w, 21, L.falda ? L.legs : L.pants); if (L.cargo) p.r(6, 9, 8, 9, 1.5, L.cargoC || '#58673a', 1.8).l('M6 12 h8', INK, 1.4); if (L.stripe) p.l('M7 5 v14', L.stripe, 2); });
  tex(scene, k('shin'), 28, 28, p => {
    const w = 11 - thin, bare = L.falda || L.shorts; limb(p, 5, 2, w, 19, bare ? L.legs || L.skin : L.pants); if (L.shorts) p.r(4, 1.5, 13, 5, 2, L.pants, 2.4); if (L.stripe && !bare) p.l('M8 5 v11', L.stripe, 2);
    if (L.sandal) { p.d('M5 19 h11 q3 3 8 5 v2 h-19Z', L.skin, 2.4).l('M4.5 25.6 h21', L.sole, 3).l('M8 24 l8 -4 M13 25 l6 -3', L.shoe, 2.6); return; }
    if (L.shorts) p.r(5, 13, 11, 6, 1, '#fff', 1.8); if (L.boots) p.r(4, 9, 13, 11, 2, L.boots, 2.6);
    p.d('M4 18 h13 q2 3 7 4 q3 1 2 4 h-22Z', L.shoe, 2.8).l('M4.5 25.4 h21', L.sole, 2.4).l('M13 20 l3 -1 M15 22 l3 -1', INK, 1.3);
  });
}
// Mangas de tatuajes: tribal, rosa y ancla, todo en trazo
function tattoo(p, fore) {
  if (fore) p.l('M7 5 q5 2 0 5 q5 2 1 5 M12 4 l-2 4 l2 3 l-2 4', '#1f3b57', 1.9).c(9.5, 9, 1.8, '#a8324a', 0);
  else p.l('M6 13 l6 3 l-6 3 M12 13 l-5 6', '#1f3b57', 1.9);
}
