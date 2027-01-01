// Lo que se ve de los golpes propios de la arena y el duelo. Las reglas están en shared/pelea/.
// Los objetos se dibujan aquí; si existe assets/objetos/<clave>.webp se usa esa imagen en su lugar (ver assets.js).
import { PELEA } from '../../shared/pelea/index.js';
import { COMPAS } from '../../shared/pelea/migue.js';
import { ESTILO } from './cabros/index.js';
import BASE from './cabros/base.js';
import { S, INK } from './pen.js';
import { sfx } from './audio.js';

const az = (a, b) => a + Math.random() * (b - a), K = 1 / S, ORO = 0xffc62e, CLARO = 0xfff6e0, POLVO = 0xe8dccb;
// Objetos de suelo o de pie: no giran al moverse. LISO: además no se balancean
export const RECTO = new Set(['gatonegro', 'gatogordo', 'gatopasa', 'coche', 'ventana', 'humo', 'pata', 'charco', 'bloques', 'nota', 'gato', 'torno', 'patito']);
export const LISO = new Set(['humo', 'charco', 'bloques', 'gatogordo', 'coche', 'pata']);
const DETRAS = new Set(['charco', 'bloques', 'humo']);
export const hondo = k => (k === 'humo' ? 29 : DETRAS.has(k) ? 6 : 28);

export function arte(T) {
  // Rodrigo
  T('s_pesa', 46, 52, p => p.d('M12 24 Q9 4 23 4 Q37 4 34 24', null, 11).l('M12 24 Q9 4 23 4 Q37 4 34 24', '#5b5f6a', 6).c(23, 32, 17.5, p.rad(17, 26, 28, '#8d93a3', '#3a3d47', '#1f2027'), 3).e(16, 25, 5, 3, 'rgba(255,255,255,.55)', 0, INK, -0.6).r(13, 28, 20, 9, 2, '#ffc62e', 2).t('24', 23, 33, 8, '#1a1420'));
  T('s_pesaroja', 46, 52, p => p.d('M12 24 Q9 4 23 4 Q37 4 34 24', null, 11).l('M12 24 Q9 4 23 4 Q37 4 34 24', '#ff9a3d', 6).c(23, 32, 17.5, p.rad(18, 27, 28, '#fff0a8', '#ff7a3d', '#c8261e'), 3).e(16, 25, 5, 3, '#fff', 0, INK, -0.6));
  T('s_petaca', 26, 36, p => p.r(8, 2, 10, 7, 2, '#8a5a34', 2.4).d('M3 12 Q3 9 7 9 H19 Q23 9 23 12 V30 Q23 34 19 34 H7 Q3 34 3 30Z', p.grad(0, 0, 26, 0, '#aeb8c4', '#f4f8fc', '#8d98a4'), 2.8).r(7, 16, 12, 11, 2, '#8a5a34', 1.8));
  T('s_cana', 28, 34, p => p.d('M20 13 q7 0 6 7 q0 6 -6 6', null, 4.6).l('M20 13 q7 0 6 7 q0 6 -6 6', '#e8f4ff', 2).d('M4 9 h16 l-1.500 22 h-13Z', p.grad(0, 9, 0, 31, '#ffd75a', '#f0a020'), 2.6).d('M2 10 Q2 3 8 5 Q12 0 16 4 Q23 4 21 11 Q12 15 2 10Z', '#fffaf0', 2.2).l('M9 15 v11 M14 15 v11', 'rgba(255,255,255,.6)', 1.8));
  // El Vegano
  T('s_lechuga', 44, 40, p => p.d('M5 22 Q0 12 10 10 Q12 1 22 5 Q32 0 36 9 Q45 12 40 22 Q43 33 32 34 Q22 41 14 35 Q3 34 5 22Z', '#6fc04a', 3).d('M11 22 Q9 13 18 13 Q23 8 29 13 Q36 15 33 24 Q33 31 24 30 Q12 33 11 22Z', '#b6ec7c', 0).l('M22 33 V16 M22 26 L14 19 M22 24 L31 18', '#f2ffd8', 2.4));
  T('s_berenjena', 90, 44, p => p.d('M18 22 Q18 8 40 9 Q78 2 86 24 Q84 42 56 40 Q22 42 18 22Z', p.grad(0, 4, 0, 42, '#a04fc0', '#5e2378', '#33104a'), 3.2).l('M36 15 Q58 9 74 16', 'rgba(255,255,255,.65)', 3.6).d('M20 22 Q28 12 34 12 L28 19 L36 23 L28 26 L33 34 Q23 33 20 22Z', '#5aa83c', 2.6).d('M20 18 L5 15 L4 25 L20 26Z', '#7cc85a', 2.6));
  T('s_calabaza', 100, 88, p => p.d('M46 20 Q42 6 54 3 L60 8 Q54 12 56 20Z', '#6f9a3a', 3).e(24, 52, 20, 30, '#e8761e', 3.4).e(76, 52, 20, 30, '#e8761e', 3.4).e(37, 52, 20, 33, '#ff962e', 3).e(63, 52, 20, 33, '#ff962e', 3).e(50, 52, 15, 34, '#ffb14a', 3).l('M34 34 Q30 48 33 64', 'rgba(255,255,255,.5)', 3.4).d('M34 48 l8 -7 l3 11Z M66 48 l-8 -7 l-3 11Z', INK, 0).l('M38 64 Q50 73 62 64', INK, 4));
  T('s_mata', 60, 70, p => p.d('M30 68 Q8 60 10 34 Q20 40 24 52 Q18 24 30 3 Q42 24 36 52 Q40 40 50 34 Q52 60 30 68Z', p.grad(0, 0, 0, 70, '#b6ec7c', '#5aa83c', '#2f6e2e'), 3).l('M30 64 V22 M27 62 Q18 54 15 44 M33 62 Q42 54 45 44', '#e4ffc0', 2));
  T('s_batido', 24, 38, p => p.l('M14 16 L19 1', INK, 5).l('M14 16 L19 1', '#ff5fa2', 2.6).d('M3 12 h18 l-2.500 23 h-13Z', p.grad(0, 12, 0, 36, '#9be05a', '#4f9a2e'), 2.6).e(12, 12, 9.5, 3.4, '#d8ffb0', 2.2).l('M8 18 l1 12', 'rgba(255,255,255,.6)', 2));
  // Isa
  T('s_gatonegro', 66, 44, p => p.l('M14 24 q-12 -4 -8 -17', INK, 9).l('M18 30 l-8 9 M24 32 l-3 9 M42 31 l9 8 M38 32 l5 9', INK, 7.500).e(30, 26, 18, 10, '#2c2836', 2.6).d('M42 14 l1 -11 l8 6 h4 l8 -5 l-1 11 q2 13 -10 13 q-12 -1 -10 -14Z', '#2c2836', 2.6).c(49, 16, 2.8, '#ffe04a', 0).c(57, 16, 2.8, '#ffe04a', 0).l('M22 22 q8 -4 14 0', '#57506a', 2));
  T('s_gatopasa', 44, 48, p => p.l('M34 42 q9 -2 6 -12', INK, 8).l('M34 42 q9 -2 6 -12', '#e8913a', 4).d('M9 44 Q6 26 16 22 H28 Q38 26 35 44Z', '#e8913a', 2.8).d('M17 44 Q16 32 22 30 Q28 32 27 44Z', '#ffe9c8', 0).d('M9 14 l0 -11 l8 5 h10 l8 -5 l0 11 q1 13 -13 13 q-14 0 -13 -13Z', '#e8913a', 2.8).l('M13 15 h6 M25 15 h6 M20 20 q2 2 4 0', INK, 2.2).l('M20 8 v4 M24 8 v4', '#a85a1a', 2));
  T('s_gatogordo', 76, 58, p => p.l('M64 48 q12 -4 6 -16', INK, 10).l('M64 48 q12 -4 6 -16', '#c9c2ba', 5).d('M8 54 Q2 24 26 20 H50 Q74 24 68 54Z', '#c9c2ba', 3).d('M22 54 Q20 34 38 32 Q56 34 54 54Z', '#fffaf0', 0).d('M18 14 l0 -11 l9 5 h22 l9 -5 l0 12 q2 16 -20 16 q-22 0 -20 -17Z', '#c9c2ba', 3).l('M25 15 q4 -3 7 0 M44 15 q4 -3 7 0 M34 22 q4 3 8 0', INK, 2.4).l('M10 38 h9 M57 38 h9 M12 46 h7 M57 46 h7', '#8f8780', 2.6));
  T('s_escudo', 62, 62, p => p.c(31, 31, 27, '#ffc62e', 3.4).c(31, 31, 21.5, '#fffaf0', 2.4).clip('M31 9 a22 22 0 0 0 0 44Z', q => q.c(31, 31, 21.5, '#23202b', 0)).l('M31 10 v42', INK, 2.4).e(31, 37, 8, 6.500, '#ffc62e', 2.4).c(20, 28, 3.6, '#ffc62e', 2).c(27, 22, 3.6, '#ffc62e', 2).c(35, 22, 3.6, '#ffc62e', 2).c(42, 28, 3.6, '#ffc62e', 2).l('M14 20 Q18 13 25 11', 'rgba(255,255,255,.7)', 3));
  T('s_pata', 170, 150, p => p.d('M4 40 Q60 20 96 24 Q160 18 164 74 Q164 134 98 126 Q60 130 4 112Z', p.grad(0, 20, 0, 130, '#ffb35a', '#e8913a', '#b9641e'), 5).l('M30 38 q10 14 2 30 M56 32 q10 14 2 28', '#a85a1a', 6).e(110, 82, 25, 21, '#ff94a8', 4).c(104, 44, 11, '#ff94a8', 3.4).c(132, 50, 11, '#ff94a8', 3.4).c(148, 74, 11, '#ff94a8', 3.4).c(140, 101, 11, '#ff94a8', 3.4));
  // Jano
  T('s_pelotaviva', 32, 32, p => p.c(16, 16, 13, p.rad(12, 11, 20, '#f6ff9a', '#d8f03a', '#9ab81e'), 2.8).l('M6 9 q8 7 1 15 M26 8 q-8 8 -1 16', '#fff', 2.2).l('M10 14 l5 2 M22 14 l-5 2', INK, 2.2).c(13, 18, 1.8, INK, 0).c(19, 18, 1.8, INK, 0).l('M13 23 q3 -2 6 0', INK, 1.8));
  T('s_pelotafuego', 54, 34, p => p.d('M36 3 Q12 0 1 12 Q12 12 8 17 Q2 19 4 25 Q12 23 18 28 Q30 34 38 31Z', p.grad(0, 0, 54, 0, '#e2402b', '#ff9a3d', '#ffe07a'), 2.4).c(38, 17, 13, '#f6ff9a', 2.8).l('M29 9 q7 8 0 16 M47 9 q-7 8 0 16', '#fff', 2.2));
  T('s_lanzador', 74, 56, p => p.c(16, 47, 7, '#2a2028', 3).c(54, 47, 7, '#2a2028', 3).r(6, 18, 52, 26, 6, p.grad(0, 18, 0, 44, '#4aa8d8', '#1f6a9c'), 3).d('M10 18 L4 3 H46 L42 18Z', '#dfe7ee', 3).c(16, 9, 5.500, '#d8f03a', 2).c(27, 8, 5.500, '#d8f03a', 2).c(37, 10, 5.500, '#d8f03a', 2).r(56, 23, 15, 16, 3, '#2a2028', 3).r(12, 26, 20, 8, 2, '#ffc62e', 2));
  // Charles
  T('s_mando', 52, 40, p => p.l('M26 10 q0 -8 -10 -8', INK, 4).d('M12 9 Q26 5 40 9 Q50 14 49 31 Q46 40 38 30 L33 26 H19 L14 30 Q6 40 3 31 Q2 14 12 9Z', p.grad(0, 6, 0, 36, '#5b6072', '#2b2d38'), 3).l('M14 14 v8 M10 18 h8', '#dfe7ee', 3.4).c(38, 13.500, 2.500, '#ff5b45', 0).c(42, 18, 2.500, '#ffc62e', 0).c(38, 22, 2.500, '#7be07a', 0).c(34, 18, 2.500, '#4aa8ff', 0).c(20, 24, 3.6, '#17161d', 1.6).c(32, 24, 3.6, '#17161d', 1.6));
  T('s_lata', 22, 38, p => p.r(3, 4, 16, 31, 4, p.grad(0, 0, 22, 0, '#1c7a5a', '#4be0a0', '#125a42'), 2.8).e(11, 5, 7.500, 2.800, '#dfe7ee', 2.2).d('M13 11 L6 21 H11 L9 30 L16 19 H11Z', '#ffe04a', 1.8));
  T('x_pausa', 70, 70, p => p.c(35, 35, 31, 'rgba(26,20,32,.72)', 0).c(35, 35, 31, null, 4, '#8fdcff').r(21, 18, 10, 34, 3, '#fff', 0).r(39, 18, 10, 34, 3, '#fff', 0));
  // Polonio
  T('s_ventana', 56, 44, p => p.r(3, 3, 50, 38, 4, '#f2f4fa', 3).r(3, 3, 50, 11, 3, '#e2402b', 2.6).l('M43 5.500 l6 6 M49 5.500 l-6 6', '#fff', 2.2).c(15, 26, 7.500, '#e2402b', 2).l('M12 23 l6 6 M18 23 l-6 6', '#fff', 2.4).l('M27 22 h19 M27 28 h14', '#8d93a3', 2.6).r(33, 32, 14, 6, 1.500, '#c9ceda', 1.6));
  T('s_portatil', 58, 42, p => p.r(9, 2, 40, 27, 3, '#3a3d47', 3).r(13, 6, 32, 19, 1, '#0f2a1c', 0).l('M16 10 h12 M16 14 h20 M16 18 h8 M27 18 h9', '#5cff9a', 1.8).d('M3 30 h52 l-4 9 h-44Z', '#aeb8c4', 3).l('M13 34 h32', '#5b6072', 2));
  T('s_papelera', 54, 64, p => p.d('M8 16 h38 l-4 45 h-30Z', p.grad(0, 0, 54, 0, '#8d98a4', '#dfe7ee', '#8d98a4'), 3).l('M18 24 l2 30 M27 24 v30 M36 24 l-2 30', '#5b6072', 3).r(4, 9, 46, 9, 3, '#c9d2dc', 3).r(20, 3, 14, 7, 2, '#c9d2dc', 2.6));
  T('s_cubata', 24, 36, p => p.l('M15 14 L20 1', INK, 4.600).l('M15 14 L20 1', '#e2402b', 2.4).d('M3 9 h18 l-2 25 h-14Z', p.grad(0, 9, 0, 34, '#b9641e', '#4a1f10'), 2.6).r(6, 13, 7, 7, 1.500, 'rgba(230,245,255,.85)', 1.4).r(11, 20, 6, 6, 1.500, 'rgba(230,245,255,.75)', 1.4).c(5, 9, 4.500, '#b6ec5a', 2));
  // Toño
  T('s_patito', 44, 42, p => p.d('M4 24 Q2 14 12 20 Q22 24 26 20 Q17 14 20 8 Q25 0 34 5 Q40 9 37 17 Q42 24 38 32 Q32 40 18 38 Q5 36 4 24Z', p.grad(0, 0, 0, 42, '#fff07a', '#ffc62e', '#e89a1a'), 3).d('M36 10 q9 -1 6 5 q-4 3 -8 0Z', '#ff7a3d', 2.4).c(29, 10, 2.4, INK, 0).l('M12 27 q8 6 16 0', '#d8891a', 2.6));
  T('s_coche', 56, 34, p => p.d('M4 24 Q3 15 12 14 Q17 4 29 4 Q39 4 43 14 Q53 15 52 24Z', p.grad(0, 4, 0, 26, '#ff7a94', '#e2307a'), 3).d('M17 14 Q20 8 27 8 V14Z M30 8 Q36 8 39 14 H30Z', '#bfe9ff', 2).c(15, 25, 6.500, '#2a2028', 2.6).c(41, 25, 6.500, '#2a2028', 2.6).c(15, 25, 2.4, '#ffc62e', 0).c(41, 25, 2.4, '#ffc62e', 0).c(50, 18, 2.4, '#fff6a0', 1.600));
  T('s_bloques', 66, 30, p => { const b = (x, y, c) => p.r(x + 3, y - 4, 5, 5, 1, c, 2).r(x + 12, y - 4, 5, 5, 1, c, 2).r(x, y, 20, 11, 1.500, c, 2.6); b(2, 17, '#e2402b'); b(23, 17, '#4aa8ff'); b(44, 17, '#7be07a'); b(13, 7, '#ffc62e'); });
  T('s_humo', 240, 210, p => { p.g.filter = 'blur(5px)'; for (const [x, y, r] of [[70, 130, 58], [120, 100, 72], [170, 128, 58], [96, 66, 44], [150, 62, 42], [120, 158, 52]]) p.c(x, y, r, p.rad(x, y, r, 'rgba(214,226,206,.62)', 'rgba(190,210,180,.34)', 'rgba(180,200,170,0)'), 0); p.g.filter = 'none'; p.l('M66 118 q18 -26 44 -8 q16 12 2 22 M128 88 q24 -18 40 6 q6 18 -14 18', 'rgba(255,255,255,.4)', 5); }, 1.5);
  T('s_cigarro', 34, 14, p => p.d('M2 6 L26 4 Q30 7 26 10 L2 9Z', '#fff6e0', 2.4).d('M24 4 Q32 3 32 7 Q32 11 24 10Z', '#ff7a3d', 2).c(29, 7, 2, '#ffe07a', 0));
  T('s_unicornio', 210, 190, p => {
    p.l('M176 118 q30 4 24 44', INK, 24).l('M176 118 q30 4 24 44', '#ff94d0', 15).l('M180 122 q16 12 12 36', '#8fdcff', 6);
    p.r(66, 130, 26, 54, 12, '#fff', 4).r(140, 130, 26, 54, 12, '#fff', 4).d('M56 112 Q60 78 112 82 Q184 80 182 122 Q182 158 118 158 Q56 158 56 112Z', '#fffaff', 4.500);
    p.d('M78 20 L70 -2 L58 20Z', '#ffc62e', 4).d('M30 70 Q20 34 54 20 Q92 8 104 48 Q110 92 84 112 Q62 124 56 98 Q30 100 30 70Z', '#fffaff', 4.500).d('M84 22 Q118 20 122 58 Q126 96 104 112 Q100 70 78 48Z', '#ff94d0', 4).l('M94 34 q18 24 14 58', '#8fdcff', 7).e(38, 78, 9, 7, '#ffc2dc', 0).l('M56 54 q7 -7 14 0', INK, 4).l('M32 88 q8 6 16 2', INK, 3.400).c(76, 72, 7, '#ffc2dc', 0).d('M108 138 l5 10 l11 1 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -8 l11 -1Z', '#ffc62e', 0);
  }, 2);
  // Carreño
  T('s_movil', 26, 42, p => p.r(3, 3, 20, 36, 4, '#23222b', 3).r(6, 7, 14, 26, 1.500, p.grad(0, 7, 0, 33, '#8fdcff', '#ff94d0'), 0).c(13, 36, 1.600, '#8d93a3', 0).c(17, 5, 1.300, '#4aa8ff', 0));
  T('s_electrodo', 26, 26, p => p.c(13, 13, 10.500, '#fff', 2.8).c(13, 13, 6, '#4aa8ff', 1.800).l('M14 8 l-4 6 h5 l-3 5', '#ffe04a', 2.2));
  T('w_p_carreno', 40, 56, p => p.r(13, 2, 11, 28, 4, '#23222b', 2.8).r(4, 26, 30, 17, 5, p.grad(0, 26, 0, 43, '#ff7a3d', '#c8421e'), 3).r(31, 31, 6, 8, 2, '#8d98a4', 2.4).c(10, 50, 0, null, 0).l('M19 43 v4', INK, 8).l('M19 43 v4', '#c9d2dc', 4).c(19, 50, 4.500, '#23222b', 2));
  T('s_camilla', 110, 56, p => p.l('M22 28 L14 52 M88 28 L96 52 M22 44 H88', INK, 8).l('M22 28 L14 52 M88 28 L96 52 M22 44 H88', '#aeb8c4', 4).r(4, 14, 102, 15, 6, p.grad(0, 14, 0, 29, '#7be0d0', '#35a89c'), 3).r(6, 6, 24, 11, 5, '#fff', 2.8));
  T('s_embudo', 36, 44, p => p.l('M18 26 V42', INK, 8).l('M18 26 V42', '#ff94d0', 4).d('M3 5 H33 L21 27 H15Z', '#ff5fa2', 3).e(18, 6, 14, 3.600, '#ffc62e', 2.4));
  // Luis
  T('s_chupitofuego', 32, 44, p => p.d('M9 20 Q3 8 14 1 Q14 8 19 10 Q21 6 20 2 Q31 12 23 21Z', p.grad(0, 0, 0, 22, '#ffe07a', '#ff7a3d'), 2.4).d('M5 18 h22 l-4 23 h-14Z', 'rgba(230,245,255,.6)', 2.8).d('M7 24 h18 l-2.500 14 h-13Z', '#ff7a3d', 0));
  T('s_bandeja', 70, 34, p => p.e(35, 26, 32, 6, '#dfe7ee', 3).e(35, 24, 25, 3.400, '#aeb8c4', 0).d('M10 8 h12 l-2 15 h-8Z M29 6 h12 l-2 17 h-8Z M48 8 h12 l-2 15 h-8Z', '#ff9a3d', 2.4));
  T('w_p_luis', 48, 60, p => p.d('M22 3 Q30 3 28 10 Q46 22 38 34 Q48 46 34 57 Q28 48 24 56 Q18 46 8 52 Q12 38 6 30 Q14 20 21 10 Q18 4 22 3Z', p.grad(0, 0, 0, 60, '#fff', '#ffe0ec', '#ff94b8'), 3).l('M25 12 Q22 30 27 44 M29 14 Q36 26 34 40', '#e06a94', 2));
  // Peter
  T('s_pasta', 40, 24, p => p.r(12, 4, 24, 15, 3, '#fff', 2.8).r(18, 4, 9, 15, 0, '#4aa8ff', 0).d('M12 6 L4 9 V15 L12 17Z', '#e2402b', 2.400).c(3, 12, 2.600, '#8ff0d8', 1.600).l('M36 5 v13', INK, 3));
  T('s_charco', 160, 24, p => p.d('M6 14 Q14 4 40 8 Q70 1 96 7 Q136 2 152 12 Q158 20 120 20 Q80 24 42 20 Q4 22 6 14Z', '#b8fbea', 2.800).d('M30 12 Q60 7 84 11 Q60 15 30 12Z M106 12 q16 -3 28 1 q-14 3 -28 -1Z', '#fff', 0).l('M52 17 q24 3 50 0', '#4aa8ff', 2));
  T('s_torno', 56, 22, p => p.l('M4 11 q-3 -7 4 -8', INK, 4).r(6, 5, 28, 12, 4, p.grad(0, 5, 0, 17, '#f4f8fc', '#8d98a4'), 2.800).r(32, 7, 7, 8, 1.500, '#4aa8ff', 2.200).d('M39 8 L54 11 L39 14Z', '#dfe7ee', 2.200).l('M42 9 l2 4 M46 9.500 l2 3', INK, 1.500));
  T('s_jeringa', 90, 34, p => p.l('M66 17 H89', INK, 5).l('M66 17 H88', '#dfe7ee', 2.4).l('M6 8 V26 M6 17 H20', INK, 7).l('M6 9 V25 M6 17 H20', '#8d98a4', 3.4).r(18, 6, 44, 22, 4, 'rgba(230,245,255,.9)', 3).r(30, 9, 30, 16, 2, '#7be0d0', 0).l('M36 7 v6 M44 7 v6 M52 7 v6', INK, 1.800).r(61, 12, 7, 10, 1.500, '#4aa8ff', 2.4));
  T('s_tornogigante', 190, 70, p => p.r(6, 14, 92, 42, 14, p.grad(0, 14, 0, 56, '#f4f8fc', '#c9d2dc', '#7f8b98'), 4.500).r(20, 26, 44, 8, 4, '#fff', 0).r(96, 21, 24, 28, 5, '#4aa8ff', 4).d('M120 23 L186 35 L120 47Z', '#dfe7ee', 4).l('M132 25 l7 20 M146 28 l6 14 M160 31 l4 9', INK, 3));
  T('s_copa', 26, 38, p => p.l('M13 20 V34 M6 35 H20', INK, 5).l('M13 20 V34 M6 35 H20', '#e8f4ff', 2.200).d('M3 3 H23 Q23 20 13 21 Q3 20 3 3Z', 'rgba(230,245,255,.5)', 2.600).d('M5 9 H21 Q19 18 13 18.500 Q7 18 5 9Z', '#b3213e', 0));
  T('x_zeta', 34, 34, p => p.t('Z', 17, 18, 30, '#bfe9ff', { line: 6 }));
  // Migue y Sammy
  T('s_sombrero', 76, 40, p => p.e(38, 29, 35, 9, '#e8b04a', 3).d('M22 28 Q24 3 38 3 Q52 3 54 28 Q38 35 22 28Z', '#f2c66a', 3).d('M22 25 Q38 32 54 25 L54 19 Q38 26 23 19Z', '#e2402b', 2.200).l('M9 29 q29 11 58 0', '#e2402b', 2.400));
  T('s_tequila', 20, 26, p => p.d('M3 4 h14 l-2 19 h-10Z', 'rgba(230,245,255,.5)', 2.600).d('M4.500 9 h11 l-1.500 12 h-8Z', '#f0c84a', 0).c(16, 5, 4, '#b6ec5a', 2));
  T('x_onda', 160, 40, p => { p.e(80, 20, 74, 16, null, 7, 'rgba(255,255,255,.9)'); p.e(80, 20, 54, 10, null, 4, 'rgba(255,255,255,.5)'); }, 2);
}

// Objeto que acompaña al muñeco durante ms. pon(im, q, v): q va de 0 a 1
function con(g, v, key, ms, pon, o = {}) {
  const im = g.add.image(v.x, v.y, key).setDepth(o.d ?? 26).setScale(K); if (o.add) im.setBlendMode(1);
  const tw = g.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: t => { if (!im.active) return; if (!v.rig.box.active) { im.destroy(); tw.remove(); return; } im.setFlipX(false); pon(im, t.getValue(), v); }, onComplete: () => { if (im.active) { if (o.queda) g.tweens.add({ targets: im, alpha: 0, duration: o.queda, onComplete: () => im.destroy() }); else im.destroy(); } } });
  pon(im, 0, v); return im;
}
const espejo = (im, f, k = 1) => im.setScale(K * k * f, K * k);
const suelta = (g, key, x, y, dx, dy, ms, o = {}) => { const im = g.add.image(x, y, key).setDepth(o.d ?? 40).setScale(K * (o.k || 1)).setRotation(o.r || 0); g.tweens.add({ targets: im, x: x + dx, duration: ms }); g.tweens.add({ targets: im, y: y + dy, duration: ms, ease: dy > 0 ? 'Quad.easeIn' : 'Quad.easeOut' }); g.tweens.add({ targets: im, alpha: 0, rotation: (o.r || 0) + (o.gira || 0), delay: ms * 0.6, duration: ms * 0.4, onComplete: () => im.destroy() }); return im; };
const otro = (g, id, v) => g.pv.get(id) || v;
const brillo = (g, x, y, tint, k = 2, ms = 300) => g.flashImg('x_luz', x, y, k * 0.3, k, ms, { add: true, tint });
const rayo = (g, a, b, tint, ms = 260) => { const G = g.add.graphics().setDepth(42), t = g.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: q => { G.clear(); for (const [w, c, al] of [[9, tint, 0.5], [3.5, 0xffffff, 1]]) { G.lineStyle(w, c, al * (1 - q.getValue() * 0.7)).beginPath().moveTo(a.x, a.y - 46); for (let i = 1; i < 7; i++) G.lineTo(a.x + (b.x - a.x) * i / 7 + az(-9, 9), a.y - 46 + (b.y - a.y) * i / 7 + az(-16, 16)); G.lineTo(b.x, b.y - 46).strokePath(); } }, onComplete: () => { G.destroy(); t.remove(); } }); };
const arco = (g, v, key, ms, r, a0, a1, k = 1, o) => con(g, v, key, ms, (im, q) => { const e = 1 - (1 - q) ** 2, a = a0 + (a1 - a0) * e; espejo(im, v.face, k).setPosition(v.x + v.face * Math.cos(a) * r, v.y - 48 + Math.sin(a) * r).setRotation(v.face * (a + 1.57)); }, o);

// Objeto que crece mientras se carga, y dónde se sujeta
const CARGA = { rodrigo: ['s_pesa', 22, -30, 0.9, 1.25], vegano: ['s_berenjena', -8, -84, 0.55, 1.5], isa: ['s_escudo', 26, -44, 0.95, 1.25], charles: ['s_mando', 24, -44, 0.9, 1.15], migue: ['s_sombrero', 0, -106, 0.8, 1], polonio: ['x_onda', 0, -2, 0.5, 0.9], tono: ['s_cigarro', 22, -68, 0.9, 1.15], carreno: ['s_electrodo', 26, -50, 0.9, 1.3], luis: ['w_p_luis', 26, -52, 0.8, 1], peter: ['s_jeringa', 26, -50, 0.6, 1.1], sammy: ['s_cana', 22, -80, 0.9, 1.15], marcial: ['s_pesa', 22, -30, 0.9, 1.25], luchin: ['s_cigarro', 22, -68, 0.9, 1.15] };
const cargaDe = id => (g, v, lv, col) => {
  BASE.carga(g, v, lv, col); if (!CARGA[id]) return; const [key, x, y, k0, k1] = CARGA[id]; v.obLv = lv; v.obT = g.now + 0.12; if (v.ob?.active) return;
  v.ob = g.add.image(v.x, v.y, key).setDepth(26); const im = v.ob, tw = g.tweens.addCounter({ from: 0, to: 1, duration: 1000, repeat: -1, onUpdate: () => {
    if (!im.active) { tw.remove(); return; } if (g.now > v.obT || !v.rig.box.active) { im.destroy(); tw.remove(); return; }
    const l = v.obLv, t = g.now, s = k0 + (k1 - k0) * l, bal = id === 'rodrigo' ? Math.sin(t * 7) : 0;
    espejo(im, v.face, s * (1 + Math.sin(t * 30) * 0.02 * l)).setPosition(v.x + v.face * (x - bal * 20) + (l >= 1 ? az(-1.5, 1.5) : 0), v.y + y + Math.abs(bal) * -5).setRotation(bal * -0.5 * v.face);
    if (l >= 1 && Math.floor(t * 12) % 2) im.setTint(0xffe9a0); else im.clearTint();
  } });
};
const vs = {};
export const estilo = id => (vs[id] ??= { ...ESTILO[id], ...(id === 'rodrigo' && { impulso: BASE.impulso, planea: BASE.planea }), carga: cargaDe(id), lista: BASE.lista, suelta: BASE.suelta, suceso: (g, v, e, col) => HACE[id][e.k]?.(g, v, e, col) ?? COMUN[e.k]?.(g, v, e, col) });

const COMUN = { falla: (g, v) => { g.float(v.x, v.y - 120, '¡AL AIRE!', '#c9d2dc', 20); } };
const HACE = {
  rodrigo: {
    balanceo: (g, v, e) => { arco(g, v, 's_pesa', 330, 58, 2.3, -1.5, 1.15 + e.lv * 0.35); g.puff(v.x, v.y, 4, POLVO); },
    sube: (g, v, e) => { g.flashImg('x_arco', v.x + v.face * 62, v.y - 60, 0.6, 1.1 + e.lv * 0.4, 240, { rot: -1.3 * v.face, flip: v.face < 0 }); g.shake(5 + 7 * e.lv); },
    puno: (g, v) => g.flashImg('x_pum', v.x + v.face * 46, v.y - 48, 0.15, 0.7, 180),
    clava: (g, v, e) => { g.puff(e.x, e.y + 14, 7, POLVO); g.aro(e.x, e.y + 12, 10, 62, POLVO, 260, 7, 0.24); g.burst('trozo', e.x, e.y, 5, 0xb9a58c); g.shake(8); sfx('slam'); },
    vuelve: (g, v) => { brillo(g, v.x + v.face * 14, v.y - 34, ORO, 1.2); g.float(v.x, v.y - 112, '¡A CASA!', '#ffe9a0', 17); sfx('check'); },
    petaca: (g, v) => { con(g, v, 's_petaca', 420, (im, q) => espejo(im, v.face, 1.15).setPosition(v.x + v.face * 16, v.y - 70 - Math.sin(q * 3.1) * 8).setRotation(-v.face * (0.4 + q * 1.5)), { d: 30 }); brillo(g, v.x, v.y - 50, 0xff7a3d, 3, 600); },
    rojo: (g, v, e) => { const b = e.n === 3; arco(g, v, 's_pesaroja', b ? 300 : 210, b ? 74 : 62, e.n % 2 ? 1.4 : -1.9, e.n % 2 || b ? -1.5 : 1.3, b ? 1.9 : 1.35); g.burst('fuego', v.x + v.face * 56, v.y - 50, b ? 14 : 5); g.shake(b ? 18 : 6); if (b) sfx('boom'); },
  },
  vegano: {
    berenjena: (g, v, e) => { arco(g, v, 's_berenjena', 260, 40 + e.lv * 30, -2.4, 0.5, 0.9 + e.lv * 1.1); g.burst('trozo', v.x + v.face * 60, v.y - 50, 6, 0x7a3a96); },
    huerto: (g, v) => { g.burst('trozo', v.x + v.face * 20, v.y - 4, 10, 0x6d4a2c); con(g, v, 's_batido', 300, (im, q) => im.setPosition(v.x + v.face * 20, v.y - 80 - q * 10)); },
    brote: (g, v, e) => { const im = g.add.image(e.x, e.y + 4, 's_mata').setOrigin(0.5, 1).setDepth(24).setScale(K, 0.02); g.tweens.add({ targets: im, scaleY: K * (1.2 + e.n * 0.12), scaleX: K * (1 + e.n * 0.08), duration: 130, ease: 'Back.out' }); g.tweens.add({ targets: im, scaleY: 0, alpha: 0, delay: 650, duration: 220, onComplete: () => im.destroy() }); g.burst('trozo', e.x, e.y, 5, 0x6d4a2c); sfx('jump2'); },
  },
  isa: {
    escudo: (g, v, e) => con(g, v, 's_escudo', 260 + e.lv * 160, im => { espejo(im, v.face, 1.3 + e.lv * 0.4).setPosition(v.x + v.face * 34, v.y - 46); if (Math.random() < 0.6) g.burst('chispa', v.x + v.face * 50, v.y - 46 + az(-24, 24), 1, ORO); }),
    para: (g, v) => { con(g, v, 's_escudo', 200, (im, q) => espejo(im, v.face, 1.5 - q * 0.3).setPosition(v.x + v.face * 28, v.y - 46)); g.burst('chispa', v.x + v.face * 44, v.y - 46, 12, ORO); g.float(v.x, v.y - 112, '¡PARADO!', '#ffc62e', 20); sfx('parry'); },
    ciega: (g, v, e) => { const q = otro(g, e.q, v); g.float(e.x, e.y - 116, '¡EN LA CARA!', '#ffe04a', 20); con(g, q, 's_gatonegro', 900, (im, t) => im.setPosition(q.x + Math.sin(t * 40) * 3, q.y - 74).setRotation(Math.sin(t * 26) * 0.2), { d: 30 }); },
    siete: (g, v) => { brillo(g, v.x, v.y - 60, ORO, 2.4); for (let i = 0; i < 7; i++) g.time.delayedCall(i * 60, () => g.burst('chispa', v.x - v.face * 200, v.y - 20 - i * 10, 2, 0xffb35a)); },
  },
  jano: {
    saque: (g, v, e) => { arco(g, v, 'w_m_jano', 260, 44, -2.3, 0.7, 1.05); g.aro(v.x + v.face * 34, v.y - 60, 8, 40 + 40 * e.lv, 0xd8f03a, 220, 6); sfx('parry'); },
    propia: (g, v) => g.float(v.x, v.y - 116, '¡LA TUYA!', '#d8f03a', 20),
    maquina: (g, v) => { const x = v.x + v.face * 44, y = v.y - 24, im = g.add.image(x, y, 's_lanzador').setDepth(24).setScale(K * 1.1 * v.face, K * 1.1); g.tweens.add({ targets: im, x: x - v.face * 5, duration: 65, yoyo: true, repeat: 9 }); g.tweens.add({ targets: im, alpha: 0, delay: 1350, duration: 250, onComplete: () => im.destroy() }); },
  },
  charles: {
    machaca: (g, v, e) => { con(g, v, 's_mando', e.n * 70 + 60, (im, q) => espejo(im, v.face, 1.2).setPosition(v.x + v.face * (34 + Math.abs(Math.sin(q * e.n * 3.14)) * 24), v.y - 48 + az(-3, 3))); for (let i = 0; i < e.n; i++) g.time.delayedCall(40 + i * 70, () => g.flashImg('x_pum', v.x + v.face * az(46, 72), v.y - az(26, 70), 0.12, 0.42 + (i === e.n - 1) * 0.5, 150, { rot: az(0, 6) })); g.float(v.x, v.y - 128, `x${e.n}`, '#ffc62e', 20 + e.n * 2); },
    pausa: (g, v) => { g.flashImg('x_pausa', v.x + v.face * 92, v.y - 56, 0.2, 0.75, 520); g.aro(v.x + v.face * 40, v.y - 50, 20, 170, 0x8fdcff, 260, 6); con(g, v, 's_mando', 300, im => espejo(im, v.face, 1.15).setPosition(v.x + v.face * 28, v.y - 52)); },
    trucos: (g, v) => { for (let i = 0; i < 3; i++) g.time.delayedCall(i * 130, () => { con(g, v, 's_lata', 170, (im, q) => espejo(im, v.face, 1.2).setPosition(v.x + v.face * 14, v.y - 82).setRotation(-v.face * (0.6 + q * 1.2)), { d: 30 }); g.time.delayedCall(170, () => suelta(g, 's_lata', v.x + v.face * 14, v.y - 84, -v.face * 60, 70, 420, { gira: 7 })); }); g.time.delayedCall(420, () => { g.aro(v.x, v.y - 44, 20, 160, 0x4be0a0, 340, 12); g.burst('chispa', v.x, v.y - 50, 18, 0x4be0a0); g.shake(12); }); },
    bajon: (g, v) => { g.float(v.x, v.y - 112, 'BAJÓN…', '#9aa4b8', 21); g.gesto(v, 'mareo', 1.4); },
  },
  migue: {
    compas: (g, v) => { g.float(v.x, v.y - 112, '¡A COMPÁS!', '#ffc62e', 18); brillo(g, v.x, v.y - 44, ORO, 1.4, 200); },
    taconazo: (g, v, e) => { g.aro(v.x, v.y - 2, 12, 90 + 60 * e.lv, ORO, 280, 8, 0.24); g.puff(v.x, v.y, 7, POLVO); g.shake(6 + 6 * e.lv); suelta(g, 's_sombrero', v.x, v.y - 100, 0, -36, 300, { k: 0.8, gira: 0.5 }); },
    cancion: (g, v) => { for (let i = 0; i < 6; i++) g.time.delayedCall(i * 180, () => suelta(g, 's_nota', v.x + az(-50, 50), v.y - 90, az(-30, 30), -60, 600)); },
    paso: (g, v, e) => { g.aro(v.x, v.y - 2, 14, 74, [0xff5b45, ORO, 0x7be07a][e.n % 3], 240, 7, 0.24); g.float(v.x, v.y - 126, `${e.n}`, '#fff6e0', 24); },
    patada: (g, v) => { g.flashImg('x_pum', v.x + v.face * 50, v.y - 40, 0.3, 1.5, 260); suelta(g, 's_sombrero', v.x, v.y - 104, v.face * 50, -90, 700, { gira: 9 }); g.shake(16); sfx('boom'); },
  },
  polonio: {
    vuelta: (g, v, e) => { g.aro(v.x, v.y - 30, 18, 74, 0xff5fa2, 320, 6, 0.4); if (e.q) for (let i = 0; i < 4; i++) g.time.delayedCall(i * 90, () => g.puff(v.x + v.face * 20, v.y - 4, 2, 0xff94b8)); },
    teclea: (g, v) => { con(g, v, 's_portatil', 560, im => espejo(im, v.face, 1.05).setPosition(v.x + v.face * 26, v.y - 42 + az(-1, 1))); },
    fatal: (g, v, e) => { if (!e.q) return; const q = otro(g, e.q, v), G = g.add.graphics().setDepth(42), tw = g.tweens.addCounter({ from: 0, to: 1, duration: 1100, onUpdate: t => { G.clear(); const a = 1 - t.getValue() * 0.4; G.lineStyle(4, 0x4aa8ff, a).strokeRect(q.x - 38, q.y - 100, 76, 104).fillStyle(0x4aa8ff, 0.22 * a).fillRect(q.x - 38, q.y - 100, 76, 104); G.fillStyle(0xffffff, a); for (const [x, y] of [[-38, -100], [38, -100], [-38, 4], [38, 4]]) G.fillRect(q.x + x - 4, q.y + y - 4, 8, 8); }, onComplete: () => { G.destroy(); tw.remove(); } }); con(g, v, 's_portatil', 1000, im => espejo(im, v.face, 1.05).setPosition(v.x + v.face * 24, v.y - 42)); },
    papelera: (g, v, e) => { const q = otro(g, e.q, v), im = g.add.image(q.x, q.y - 26, 's_papelera').setDepth(29).setScale(K * 1.5); g.tweens.add({ targets: im, scaleX: K * 1.9, scaleY: K * 1.2, duration: 110, yoyo: true }); g.tweens.add({ targets: im, alpha: 0, delay: 500, duration: 220, onComplete: () => im.destroy() }); for (let i = 0; i < 6; i++) suelta(g, 's_ventana', q.x, q.y - 50, az(-110, 110), az(-110, 30), 600, { k: 0.5, gira: az(-4, 4) }); g.shake(16); sfx('crash'); },
  },
  tono: {
    calada: (g, v, e) => { con(g, v, 's_cigarro', 320, im => espejo(im, v.face, 1).setPosition(v.x + v.face * 20, v.y - 68)); for (let i = 0; i < 7; i++) g.time.delayedCall(i * 35, () => g.puff(v.x + v.face * (24 + i * 16), v.y - 56, 3, 0xd6e2ce)); },
    pisa: (g, v, e) => { g.float(e.x, e.y - 60, '¡AY, EL PIE!', '#ff5b45', 22); for (const c of [0xe2402b, 0x4aa8ff, 0x7be07a, ORO]) g.burst('trozo', e.x, e.y, 3, c); sfx('crash'); },
    sombra: (g, v, e) => { const im = g.add.image(e.x, e.y, 'x_sombra').setDepth(7).setScale(0.4, 0.8); g.tweens.add({ targets: im, scaleX: 3.4, scaleY: 1.8, duration: 580, onComplete: () => im.destroy() }); const u = g.add.image(e.x, e.y - 640, 's_unicornio').setDepth(38).setScale(1.25 / 2); g.tweens.add({ targets: u, y: e.y - 108, duration: 600, ease: 'Quad.easeIn', onComplete: () => { g.tweens.add({ targets: u, scaleY: 0.4, scaleX: 0.78, y: e.y - 76, duration: 90, yoyo: true }); g.tweens.add({ targets: u, alpha: 0, delay: 700, duration: 300, onComplete: () => u.destroy() }); } }); },
    unicornio: (g, v, e) => { for (const c of [0xff94d0, 0x8fdcff, ORO, 0xffffff]) g.burst('trozo', e.x, e.y - 30, 6, c); g.aro(e.x, e.y - 4, 30, 190, 0xff94d0, 340, 12, 0.24); g.puff(e.x - 60, e.y, 7, POLVO); g.puff(e.x + 60, e.y, 7, POLVO); g.shake(20); sfx('boom'); },
  },
  carreno: {
    parche: (g, v, e) => { const q = otro(g, e.q, v); con(g, q, 's_electrodo', 1500, im => im.setPosition(q.x, q.y - 54).setScale(K * 0.95), { d: 30 }); g.float(q.x, q.y - 112, '¡PEGADO!', '#8fdcff', 17); },
    descarga: (g, v, e) => { const q = otro(g, e.q, v); rayo(g, v, q, 0x8fdcff, 320); brillo(g, q.x, q.y - 46, 0x8fdcff, 3); g.burst('chispa', q.x, q.y - 46, 16, 0x8fdcff); g.shake(10); sfx('beam'); },
    chispazo: (g, v) => { g.burst('chispa', v.x + v.face * 50, v.y - 48, 12, 0x8fdcff); brillo(g, v.x + v.face * 50, v.y - 48, 0x8fdcff, 1.8); },
    selfi: (g, v) => { con(g, v, 's_movil', 620, im => espejo(im, v.face, 1.1).setPosition(v.x + v.face * 34, v.y - 84).setRotation(v.face * 0.15)); g.flashImg('x_luz', v.x + v.face * 50, v.y - 84, 0.6, 7, 420, { add: true }); sfx('flash'); },
    mira: (g, v) => g.time.delayedCall(350, () => g.float(v.x, v.y - 134, 'A ver… salgo bien', '#ff94d0', 16)),
    sesion: (g, v, e) => { if (!e.q) return; const x = v.x + v.face * 46, im = g.add.image(x, v.y - 14, 's_camilla').setDepth(18).setScale(K); g.tweens.add({ targets: im, alpha: 0, delay: 1300, duration: 250, onComplete: () => im.destroy() }); },
    tiempo: (g, v, e) => { const q = otro(g, e.q, v); g.float(q.x, q.y - 90, ['', '¡CRAC!', '¡CREC!', '¡CROC!'][e.n % 4], '#7be0d0', 26); g.flashImg('x_pum', q.x, q.y - 40, 0.15, 0.8, 200, { rot: az(0, 6) }); g.shake(8); },
    foto: (g, v) => { g.cameras.main.flash(120, 255, 255, 255); g.float(v.x, v.y - 130, '¡PATATA!', '#ff94d0', 26); g.shake(16); sfx('flash'); },
  },
  luis: {
    chupito: (g, v, e) => { con(g, v, 'i_chupito', 260, (im, q) => espejo(im, v.face, 0.9).setPosition(v.x + v.face * 14, v.y - 76).setRotation(-v.face * (0.3 + q * 1.3)), { d: 30 }); g.float(v.x, v.y - 142, ['+ FUERZA', '+ VELOCIDAD', '+ SALTO'][e.i], ['#ff5b45', '#8fdcff', '#7be07a'][e.i], 20); if (e.n >= 3) g.time.delayedCall(300, () => g.float(v.x, v.y - 160, 'Y VAN TRES…', '#ffc62e', 18)); },
    posa: (g, v) => { con(g, v, 'w_p_luis', 420, (im, q) => espejo(im, v.face, 0.8).setPosition(v.x + v.face * 24, v.y - 60).setRotation(Math.sin(q * 14) * 0.25)); g.aro(v.x, v.y - 46, 46, 60, 0xfff6e0, 400, 4); },
    contra: (g, v, e) => { g.float(v.x, v.y - 128, '¡A MÍ NO!', '#ffc62e', 28); brillo(g, v.x, v.y - 46, ORO, 3); arco(g, v, 'w_p_luis', 240, 56, -2, 0.6, 1.2); g.shake(12); sfx('parry'); },
    panuelo: (g, v) => arco(g, v, 'w_p_luis', 240, 48, -2, 0.6, 1),
    bandeja: (g, v) => con(g, v, 's_bandeja', 700, im => espejo(im, v.face, 1.1).setPosition(v.x + v.face * 24, v.y - 78 + az(-1, 1))),
  },
  peter: {
    jeringa: (g, v, e) => { con(g, v, 's_jeringa', 240, (im, q) => espejo(im, v.face, 0.95 + e.lv * 0.4).setPosition(v.x + v.face * (40 + Math.sin(q * 3.14) * 34), v.y - 50)); g.burst('chispa', v.x + v.face * 96, v.y - 50, 6, 0x7be0d0); },
    cremallera: (g, v) => { g.float(v.x, v.y - 116, '¡ZIIIP!', '#ffc62e', 24); g.gesto(v, 'susto', 1.2); },
    sube: (g, v) => { v.rig.box.setRotation(0); g.float(v.x, v.y - 112, 'Perdón, perdón…', '#fff6e0', 16); },
    ronca: (g, v) => { for (let i = 0; i < 6; i++) g.time.delayedCall(i * 300, () => zeta(g, v)); },
    siesta: (g, v) => { for (let i = 0; i < 8; i++) g.time.delayedCall(i * 240, () => zeta(g, v)); },
    despierta: (g, v) => { arco(g, v, 's_tornogigante', 340, 62, -1.7, 0.35, 1.15); g.float(v.x, v.y - 130, '¡¿QUÉ PASA?!', '#ff5b45', 28); g.flashImg('x_pum', v.x + v.face * 100, v.y - 50, 0.3, 1.6, 280); g.shake(18); sfx('boom'); },
  },
  sammy: {
    gira: (g, v, e) => { for (let i = 0; i < 3; i++) g.time.delayedCall(i * 80, () => g.aro(v.x, v.y - 40, 130 - i * 26, 24, [ORO, 0xff5b45, 0x7be07a][i], 240, 7, 0.4)); g.time.delayedCall(270, () => { g.flashImg('x_pum', v.x, v.y - 46, 0.3, 1.3 + e.lv * 0.6, 260); g.shake(8 + 6 * e.lv); }); con(g, v, 's_cana', 480, (im, q) => im.setPosition(v.x + Math.cos(q * 18) * 30, v.y - 82).setRotation(0)); },
    derrama: (g, v) => { g.float(v.x, v.y - 118, '¡MI CERVEZA!', '#ffc62e', 24); suelta(g, 's_cana', v.x + v.face * 20, v.y - 70, v.face * 40, 66, 420, { gira: 5 }); g.burst('trozo', v.x + v.face * 20, v.y - 60, 8, 0xffd75a); g.gesto(v, 'susto', 1.2); },
    rueda: (g, v, e) => { if (!e.q) return; const q = otro(g, e.q, v); for (let k = 0; k < 4; k++) { const id = 'x_onda'; con(g, q, id, 1150, (im, t) => { const a = t * 11 + k * 1.571; im.setPosition(q.x + Math.cos(a) * 66, q.y - 8 + Math.sin(a) * 14).setScale(0.32).setTint([ORO, 0xff5b45, 0x7be07a, 0xff94d0][k]).setDepth(Math.sin(a) > 0 ? 27 : 17); }); } for (let i = 0; i < 7; i++) g.time.delayedCall(i * 150, () => suelta(g, 's_nota', q.x + az(-60, 60), q.y - 70, 0, -50, 480)); },
  },
}; HACE.marcial = HACE.rodrigo; HACE.luchin = HACE.tono;
const zeta = (g, v) => { if (v.rig.box.active) suelta(g, 'x_zeta', v.x + v.face * 14, v.y - 86, v.face * az(16, 44), -58, 900, { k: az(0.6, 1) }); };

const VASO = { rodrigo: 's_cana', charles: 's_lata', migue: 's_tequila', polonio: 's_cubata', tono: 'w_botella', vegano: 's_batido', carreno: 's_embudo', luis: 'i_chupito', isa: 's_cana', jano: 's_cana', peter: 's_copa', sammy: 's_cana', marcial: 's_cana', luchin: 's_lata' };
export const sucesos = {
  bebe: (g, v, id) => { con(g, v, VASO[id], id === 'sammy' ? 520 : 700, (im, q) => espejo(im, v.face, 1.05).setPosition(v.x + v.face * (20 - q * 6), v.y - 62 - Math.min(1, q * 2.4) * 16).setRotation(-v.face * Math.min(1.5, q * 2.2)), { d: 30 }); sfx('say'); },
  trago: (g, v, e, id) => { g.float(v.x, v.y - 116, `¡${e.n}!`, '#ffc62e', 21); brillo(g, v.x, v.y - 46, ORO, 2); g.burst('chispa', v.x, v.y - 60, 8, 0xffe9a0); sfx('check'); },
  mofa: (g, v, col) => { g.float(v.x, v.y - 134, '+10 KI', '#8fdcff', 17); g.aro(v.x, v.y - 44, 20, 60, col, 300, 5); },
  aturde: (g, v, e) => {
    const [s, c] = { pausa: ['EN PAUSA', '#8fdcff'], selfi: ['¡DESLUMBRADO!', '#ff94d0'], resbala: ['¡RESBALÓN!', '#b8fbea'], baile: ['¡A BAILAR!', '#ffc62e'], reves: ['MANDOS AL REVÉS', '#ff5b45'], dormida: ['MEDIO DORMIDO', '#7be0d0'], golpe: ['¡GROGUI!', '#ffc62e'] }[e.k] || ['¡GROGUI!', '#ffc62e'];
    g.float(v.x, v.y - 118, s, c, 21); v.rev = e.k === 'reves' ? 1 : v.rev;
    if (e.k === 'pausa') con(g, v, 'x_pausa', e.s * 1000, im => im.setPosition(v.x, v.y - 112).setScale(K * 0.55), { d: 44 });
    if (e.k === 'reves') con(g, v, 's_ventana', 1000, (im, q) => im.setPosition(v.x + Math.sin(q * 24) * 5, v.y - 108).setScale(K * 0.65), { d: 44 });
    if (e.k === 'dormida') for (let i = 0; i < 3; i++) g.time.delayedCall(i * 350, () => zeta(g, v));
  },
  nota: (g, v, e) => {},
};
// Lo que se lleva puesto mientras dura: se llama en cada fotograma. e: estado del personaje, tr: segundos de trago, tick: reloj del servidor
export function puesto(g, v, id, { e = 0, tr = 0, act = 0, tick = 0, rev = 0, vm = 1, vt = 0, noche }, dt) {
  const cada = (k, s) => { v[k] = (v[k] || 0) - dt; if (v[k] > 0) return false; v[k] = s; return true; };
  if (id === 'rodrigo') v.rig.sinPesa = !!e;
  if (id === 'charles' && e && cada('tP', 0.05)) g.flashImg('x_luz', v.x + az(-20, 20), v.y - az(10, 80), 0.3, 0.05, 260, { add: true, tint: 0x4be0a0 });
  if (id === 'peter' && e && cada('tP', 0.14)) g.aro(v.x, v.y - 44, 40, 64, 0xbfe9ff, 220, 5);
  if (id === 'luis' && e && cada('tP', 0.24)) for (let i = 0; i < e; i++) g.flashImg('i_chupito', v.x + (i - (e - 1) / 2) * 18, v.y - 116, 0.17, 0.17, 320);
  if (id === 'sammy' && tr && !act && cada('tP', 0.12)) g.flashImg('s_cana', v.x + v.face * 24, v.y - 66, K * 0.85, K * 0.85, 170);
  if (tr && cada('tT', 0.16)) g.flashImg('x_luz', v.x + az(-16, 16), v.y - az(20, 80), 0.22, 0.05, 380, { add: true, tint: ORO });
  if (vt > 0 && vm < 0.8 && cada('tV', 0.2)) g.puff(v.x, v.y - 8, 1, 0xb8c4b0);
  if (id === 'migue') { // el pulso bajo los pies: se cierra justo a tiempo
    v.pul ??= g.add.image(v.x, v.y, 'x_onda').setDepth(6); if (!v.pul.active) return; const f = ((tick % COMPAS) + COMPAS) % COMPAS / COMPAS, d = Math.min(f, 1 - f), en = d < 0.18;
    v.pul.setPosition(v.x, v.y - 1).setScale(0.32 + f * 0.0 + (1 - f) * 0.36, 0.3 + (1 - f) * 0.3).setTint(en || tr ? 0xffc62e : 0xffffff).setAlpha(en ? 0.95 : 0.3);
  }
}
// Celebración: se llama cada 0,45 s mientras celebra; n cuenta las llamadas
const lluvia = (g, v, key, o = {}) => suelta(g, key, v.x + az(-110, 110), v.y - 250, 0, 236, 1100, { k: az(0.7, 1.1), gira: az(-5, 5), ...o });
const FIESTA = {
  rodrigo: (g, v, n) => { con(g, v, n % 2 ? 's_pesa' : 's_cana', 440, (im, q) => espejo(im, v.face, 1.3).setPosition(v.x + v.face * 4, v.y - 112 - Math.abs(Math.sin(q * 3.14)) * 26).setRotation(q * 0.4)); if (n % 2) { g.shake(4); g.puff(v.x, v.y, 3, POLVO); } },
  charles: (g, v, n) => { suelta(g, 's_lata', v.x, v.y - 86, az(-90, 90), 80, 700, { gira: 9 }); if (n === 0) g.float(v.x, v.y - 150, '¡HE GANADO DORMIDO!', '#4be0a0', 24); },
  migue: (g, v, n) => { suelta(g, 's_sombrero', v.x, v.y - 104, 0, -80, 440, { gira: 6.28, k: 0.9 }); suelta(g, 's_nota', v.x + az(-70, 70), v.y - 60, 0, -70, 800); },
  polonio: (g, v, n) => { suelta(g, 's_ventana', v.x + az(-90, 90), v.y - 10, 0, -150, 900, { k: 0.8 }); if (n === 1) g.float(v.x, v.y - 150, 'RIVAL ELIMINADO: ¿ACEPTAR?', '#8fdcff', 22); },
  tono: (g, v, n) => { g.puff(v.x + v.face * 20, v.y - 74, 5, 0xd6e2ce); if (n === 0) con(g, v, 's_unicornio', 2600, (im, q) => im.setPosition(v.x - v.face * 80, v.y - 42).setScale(0.26 * v.face, 0.26 + Math.sin(q * 40) * 0.008), { d: 18, queda: 300 }); },
  vegano: (g, v, n) => { lluvia(g, v, ['s_lechuga', 's_berenjena'][n % 2], { k: 0.7 }); lluvia(g, v, 's_lechuga', { k: 0.6 }); },
  carreno: (g, v, n) => { con(g, v, 's_movil', 440, im => espejo(im, v.face, 1.2).setPosition(v.x + v.face * 34, v.y - 92).setRotation(v.face * 0.2)); if (n % 2 === 0) { g.flashImg('x_luz', v.x + v.face * 40, v.y - 92, 0.4, 4, 300, { add: true }); g.float(v.x + az(-50, 50), v.y - 130, '♥ +1', '#ff94d0', 22); } },
  luis: (g, v, n) => { suelta(g, 'i_chupito', v.x + az(-60, 60), v.y - 30, 0, -120, 800, { k: 0.9 }); if (n % 3 === 0) for (const c of [0xff5fa2, ORO, 0x35c2ba]) g.burst('trozo', v.x, v.y - 120, 6, c); if (n === 0) g.float(v.x, v.y - 150, '¡PAGA OTRO!', '#ffc62e', 26); },
  isa: (g, v, n) => { const k = ['s_gato', 's_gatonegro', 's_gatopasa'][n % 3], d = n % 2 ? 1 : -1, im = g.add.image(v.x - d * 200, v.y - 18, k).setDepth(27).setScale(K * d, K); g.tweens.add({ targets: im, x: v.x + d * 34, duration: 600 }); g.tweens.add({ targets: im, alpha: 0, delay: 1700, duration: 300, onComplete: () => im.destroy() }); },
  jano: (g, v, n) => { suelta(g, 's_pelota', v.x + v.face * 20, v.y - 60, az(-160, 160), -190, 800, { gira: 9, k: 1.2 }); if (n === 0) g.float(v.x, v.y - 150, 'JUEGO, SET Y CUENTA', '#d8f03a', 24); },
  peter: (g, v, n) => { suelta(g, ['s_dentadura', 's_pasta', 's_copa'][n % 3], v.x + az(-70, 70), v.y - 40, 0, -110, 800, { gira: 2 }); if (n === 3) for (let i = 0; i < 4; i++) g.time.delayedCall(i * 250, () => zeta(g, v)); },
  sammy: (g, v, n) => { g.aro(v.x, v.y - 2, 20, 90, [ORO, 0xff5b45, 0x7be07a][n % 3], 400, 7, 0.24); suelta(g, 's_nota', v.x + az(-70, 70), v.y - 60, 0, -80, 800); con(g, v, 's_cana', 440, (im, q) => im.setPosition(v.x + Math.cos(q * 6.28) * 30, v.y - 92)); },
}; FIESTA.marcial = FIESTA.rodrigo; FIESTA.luchin = FIESTA.tono;
export function fiesta(g, v, id, dt) { v.fiT = (v.fiT ?? 0.25) - dt; if (v.fiT > 0) return; v.fiT = 0.45; v.fiN = (v.fiN ?? -1) + 1; FIESTA[id](g, v, v.fiN); }
export const armas = { sin: new Set(['polonio', 'tono', 'sammy', 'marcial', 'luchin']), de: id => ({ carreno: 'w_p_carreno', luis: 'w_p_luis', rodrigo: 's_pesa', charles: 's_mando' })[id] };
export const nombres = id => PELEA[id].nombres;
