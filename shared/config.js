// Constantes compartidas por servidor y cliente. Tocar aquí para equilibrar el juego.
export const TICK = 60;
export const DT = 1 / TICK;
export const SNAP_EVERY = 3; // 20 instantáneas por segundo
export const MAX_PLAYERS = 5;
export const T = 48; // tamaño de casilla en px
export const KI_MAX = 100;

export const BTN = { L: 1, R: 2, U: 4, D: 8, JUMP: 16, ATK: 32, DASH: 64, SPEC: 128, BURLA: 256, COLEGA: 512, PATADA: 512, COMPA: 1024 };
export const SPEC_CD = 0.8;
export const CARGA_MIN = 0.2; // segundos manteniendo el especial antes de que empiece a cargar
// Reglas que cambian de un modo a otro. Viajan al cliente porque afectan a la predicción del movimiento.
export const RULES = {
  aventura: { kiRegen: 0, block: false, hyper: false },
  // propio: cada cabro pelea con lo suyo (cabros/<id>.js, bloque pelea), con su trago y su burla. carga: Ki del poder cargado.
  arena: { kiRegen: 5, block: false, hyper: true, propio: true, carga: 15 },
  duelo: { kiRegen: 4, block: true, hyper: true, propio: true, carga: 15, combo: true },
};
// Burla: dura y Ki que da si termina entera. Trago propio: lo que se tarda en beberlo y lo que dura su efecto.
export const GESTO = { burla: 1, kiBurla: 10, trago: 0.7, efecto: 5, aturde: 1.3, inmune: 2, fuerte: 30 };
export const HYPER_KI = 100;

export const PHYS = {
  run: 310, accel: 2600, airAccel: 1900, friction: 2800,
  gravity: 2200, maxFall: 980, jump: 770, jump2: 690, bounce: 1180,
  coyote: 0.09, buffer: 0.11, dashSpeed: 720, dashTime: 0.17, dashCd: 0.55,
  w: 34, h: 74,
};
export const COST = { doubleJump: 5, dash: 8, impulso: 4 };

// Los puños no gastan Ki: sin energía siempre queda algo con lo que defenderse.
export const WEAPONS = [
  { id: 'punos', name: 'Puños', ki: 0, cd: 0.32, dmg: 9 },
  { id: 'bate', name: 'Arma propia', ki: 4, cd: 0.42, dmg: 24 },
  { id: 'botella', name: 'Botellas', ki: 7, cd: 0.45, dmg: 26 },
  { id: 'bazuca', name: 'Bazuca', ki: 20, cd: 0.95, dmg: 62 },
  { id: 'chancla', name: 'Chancla', ki: 9, cd: 0.6, dmg: 20 },
];

// Efectos aleatorios del alcohol. El orden es el índice dentro de player.fx
export const FX = [
  { id: 'salto', name: 'Piernas de muelle', desc: 'Saltas muchísimo más', color: '#7be0a1' },
  { id: 'lento', name: 'Resaca exprés', desc: 'Vas a cámara lenta', color: '#8fb4c9' },
  { id: 'borracho', name: 'Efecto borrachera', desc: 'Tus pies no te obedecen', color: '#ffc62e' },
  { id: 'amigos', name: 'Mal beber', desc: 'Tus golpes hieren a tus amigos', color: '#ff5b45' },
];

export const ITEMS = {
  semilla: { name: 'Semilla del ermitaño', ki: 100, hp: 40 },
  burger: { name: 'Hamburguesa', ki: 30, hp: 15 },
  cerveza: { name: 'Cerveza', drink: 8, hp: -3 },
  chupito: { name: 'Chupito', drink: 12, hp: -6 },
  agua: { name: 'Agua', ki: -30, sober: true },
  chapa: { name: 'Chapa' },
};
export const CHAPAS_PER_SEED = 50;

// jump/speed/hp/melee/range son multiplicadores. spec: ataque especial (tecla L); arma: aspecto del arma cuerpo a cuerpo.
export const CHARACTERS = [
  { id: "rodrigo", name: "Rodd", role: "El líder", arma: "Barril", speed: 1, jump: 1, hp: 115, melee: 1.2, range: 1, kiCost: 1,
    spec: { k: "barril", ki: 30, call: "¡Barril va!", desc: "Lanza un barril que rueda y revienta" }, perk: "Pega un 20 % más fuerte",
    lines: ["¡Esta ronda la dirijo yo!", "Me brilla la calva y el futuro.", "¿Quién ha pedido la cuenta?", "¡Que corra el aire, cabros!"] },
  { id: "charles", name: "Charles", role: "El de la energética", arma: "Bate", speed: 0.92, jump: 0.97, hp: 145, melee: 1.1, range: 1, kiCost: 1, burger: 2,
    spec: { k: "panzazo", ki: 30, call: "¡Panzazo!", desc: "Salta y cae a plomo haciendo temblar el suelo" }, perk: "La comida le recarga el doble",
    lines: ["¡Me da alas... o algo!", "Con la sudadera no se mete nadie.", "Un trago y sigo.", "¡Tres latas y sin dormir!"] },
  { id: "migue", name: "Migue", role: "El del güiro", arma: "Güiro", speed: 1, jump: 1.02, hp: 100, melee: 1, range: 1.1, kiCost: 1,
    spec: { k: "nota", ki: 26, call: "¡Ay, ay, ay!", desc: "Tres notas que atraviesan todo" }, perk: "Gasta un poco menos de Ki en su especial",
    lines: ["¡Y dice así!", "¡Ajúa!", "¿Conocéis la del güiro?", "¡No me tiréis el sombrero!"] },
  { id: "polonio", name: "Polonio", role: "El gigante de la bachata", arma: "Puñazos", speed: 1.03, jump: 0.98, hp: 125, melee: 1.15, range: 1, kiCost: 1,
    spec: { k: "bachata", ki: 30, call: "¡Bachata mortal!", desc: "Embiste girando y golpea varias veces" }, perk: "Es invulnerable mientras baila",
    lines: ["Un, dos, tres... ¡y golpe!", "Déjate llevar.", "¿Bailas o cobras?", "¡Mira qué cintura!"] },
  { id: "tono", name: "Toño", role: "El de ojos claros 8 claros", arma: "Botellín", speed: 1, jump: 1, hp: 100, melee: 1, range: 1.15, kiCost: 1,
    spec: { k: "molotov", ki: 30, call: "¡Fuego!", desc: "Botella que deja el suelo ardiendo" }, perk: "Hace más daño a distancia",
    lines: ["Tranqui, tío.", "¿Tienes fuego?", "Son verdes, según la luz.", "Yo controlo."] },
  { id: "vegano", name: "Javivega", role: "El de la U", arma: "Calabacín", speed: 1.1, jump: 1.05, hp: 90, melee: 0.95, range: 1, kiCost: 1,
    spec: { k: "batido", ki: 34, call: "¡Batido verde!", desc: "Se cura y cura a los amigos cercanos" }, perk: "El más rápido del grupo",
    lines: ["¡Vamos la U!", "¿Sabías que el tofu...?", "Pura clorofila.", "Esto no lleva huevo, ¿no?"] },
  { id: "carreno", name: "El Carreño", role: "El fiestero", arma: "Megáfono", speed: 1.02, jump: 1, hp: 105, melee: 1, range: 1.05, kiCost: 1, push: 1.25,
    spec: { k: "megafono", ki: 26, call: "¡¡TEMAZO!!", desc: "Un berrido que empuja y devuelve proyectiles" }, perk: "Manda más lejos que nadie",
    lines: ["¡¿DÓNDE ESTÁ ESA GENTE?!", "¡OTRA, OTRA!", "¡AQUÍ NO DUERME NADIE!", "¡SE VIENE!"] },
  { id: "luis", name: "Luis Alfredo", role: "El fiestero", arma: "Cóctel", speed: 1.05, jump: 1.06, hp: 95, melee: 1, range: 1, kiCost: 1, drunk: 0.5,
    spec: { k: "confeti", ki: 28, call: "¡Fiestón!", desc: "Explosión de confeti a su alrededor" }, perk: "Los malos efectos del alcohol le duran la mitad",
    lines: ["¡Esto acaba de empezar!", "¿Otra? Otra.", "¡Sombrillita para todos!", "Yo invito... mañana."] },
  { id: "isa", name: "Isa", role: "El de los gatos", arma: "Gato", speed: 0.95, jump: 0.98, hp: 130, melee: 1.05, range: 1, kiCost: 1,
    spec: { k: "gato", ki: 30, call: "¡A por él, Michi!", desc: "Un gato que persigue al rival" }, perk: "Aguanta mucho",
    lines: ["Michi dice que no.", "No le toques la barriga.", "Tengo otros siete en casa.", "¿Ronroneas o arañas?"] },
  { id: "jano", name: "Jano", role: "El tenista", arma: "Raqueta", speed: 1.1, jump: 1.04, hp: 95, melee: 1, range: 1.15, kiCost: 1,
    spec: { k: "pelota", ki: 26, call: "¡Ace!", desc: "Saque rapidísimo que rebota" }, perk: "Su especial sale muy barato",
    lines: ["¡Ha entrado!", "¡Ojo de halcón!", "Quince, nada.", "Punto, set y partido."] },
  { id: "peter", name: "Peter", role: "El dentista", arma: "Espejo dental", speed: 1, jump: 1.02, hp: 105, melee: 1.05, range: 1, kiCost: 1,
    spec: { k: "taladro", ki: 30, call: "¡Esto no duele!", desc: "Sube taladrando todo lo que pilla" }, perk: "También sirve para volver al escenario",
    lines: ["Abre grande.", "¿Usas hilo dental?", "Eso es una caries.", "Notarás una pequeña presión."] },
  { id: "sammy", name: "Sammy", role: "El salsero", arma: "Maracas", speed: 1.07, jump: 1.07, hp: 95, melee: 1, range: 1, kiCost: 1,
    spec: { k: "azucar", ki: 28, call: "¡Azúcar!", desc: "Onda de ritmo que deja aturdido" }, perk: "Salta más que nadie",
    lines: ["¡Azúcar!", "¡Con sabor!", "¡Mueve esos pies!", "¡Echa p'allá!"] },
  { id: "marcial", name: "Marcial", role: "El boxeador sin blanca", arma: "Guantes de boxeo", speed: 1, jump: 1, hp: 110, melee: 1.15, range: 1, kiCost: 1,
    spec: { k: "barril", ki: 30, call: "¡Toma, ni un euro!", desc: "Lanza un barril que rueda y revienta" }, perk: "Cuando va perdiendo, llora",
    lines: ["¡Segundos fuera!", "No llevo nada suelto.", "¡Sonríe, que te saco!", "¡No estoy llorando!"] },
  { id: "luchin", name: "Luchín", role: "El del podcast", arma: "Micrófono", speed: 1.05, jump: 1.08, hp: 100, melee: 1, range: 1.1, kiCost: 1,
    spec: { k: "molotov", ki: 30, call: "¡Estamos en directo!", desc: "Botella que deja el suelo ardiendo" }, perk: "Le quita los juguetes a su hijo",
    lines: ["¡Estamos en directo!", "Eso da para un episodio.", "¡Nani!", "Ese juguete era de mi hijo."] },
];
// En la aventura se empieza con los cinco primeros; el resto se gana superando niveles.
export const STARTERS = 5;
export const UNLOCKS = { '1-1': 5, '1-2': 6, '1-3': 7, '2-1': 8, '2-2': 9, '2-3': 10, '3-1': 11 };

export const ENEMIES = {
  caja: { name: 'Caja', w: 44, h: 44, hp: 1, dmg: 0 },
  croqueta: { name: 'Croqueta Zombi', w: 46, h: 40, hp: 34, dmg: 12, stomp: true, pts: 10 },
  croquetita: { name: 'Croquetita', w: 28, h: 25, hp: 12, dmg: 7, stomp: true, pts: 4 },
  paloma: { name: 'Paloma Kamikaze', w: 44, h: 34, hp: 22, dmg: 13, stomp: true, fly: true, pts: 12 },
  patinete: { name: 'Patinete Loco', w: 46, h: 80, hp: 48, dmg: 20, stomp: true, pts: 18 },
  jubilado: { name: 'Jubilado de Obra', w: 40, h: 74, hp: 60, dmg: 8, stomp: true, pts: 18 },
  influencer: { name: 'Influencer', w: 38, h: 78, hp: 46, dmg: 8, stomp: true, pts: 18 },
  roomba: { name: 'Aspiradora Asesina', w: 58, h: 26, hp: 55, dmg: 18, pts: 20 },
  tostadora: { name: 'Tostadora Rebelde', w: 52, h: 46, hp: 60, dmg: 10, stomp: true, pts: 20 },
  promesas: { name: 'DON PROMESAS', sub: 'Candidato a todo, culpable de nada', w: 70, h: 132, hp: 900, dmg: 18, boss: true },
  gordzilla: { name: 'GORDZILLA', sub: 'Vino a destruir la ciudad, se quedó por las tapas', w: 150, h: 220, hp: 1350, dmg: 22, boss: true },
  frigotron: { name: 'FRIGOTRÓN', sub: 'Más de lo que ves: clase energética F', w: 116, h: 190, hp: 1750, dmg: 22, boss: true },
};
