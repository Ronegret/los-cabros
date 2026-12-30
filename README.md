# Los Cabros

Juego 2D online para navegador, de 1 a 5 jugadores. Phaser 3 en el cliente, Node.js y Socket.io en el servidor.

| Modo | Qué es |
|---|---|
| Arena | Todos contra todos. Sube el porcentaje del rival y échalo de la pantalla. |
| Duelo | Uno contra uno al mejor de tres, con combos, bloqueo y súper. Los demás esperan turno. |
| Aventura | Cooperativo: 3 mundos, 9 niveles, 3 jefes. Superar niveles desbloquea personajes. |

## Arrancar

Hace falta Node.js 20 o superior.

    npm install
    npm start          # http://localhost:3000
    npm test
    npm run build:demo # versión para un jugador en dist/

Para jugar con amigos, crea una sala y comparte el enlace. En la misma wifi basta con la IP del ordenador. Por internet hace falta subirlo a un servidor.

## Controles

| Tecla | Acción |
|---|---|
| A D | Moverse |
| Espacio | Saltar, doble salto y después impulsos para volar; mantenido, planea |
| J o clic | Golpear o disparar |
| L | Especial. Mantenido se carga y al soltarlo sale el poder propio del personaje. En arena y duelo, W + L con el Ki lleno lanza el súper |
| K o Mayús | Esquivar |
| W / S | Apuntar arriba / bajar de plataformas (en duelo, bloquear) |
| Q E | Cambiar de arma |
| T | Burla: animación y frase (también en el botón BURLA del móvil) |

En el móvil salen los mandos en pantalla.

## Estructura

- `shared/`: las reglas. El mismo código corre en el servidor y en el navegador.
  - `sim.js` y `physics.js`: motor común. `arena.js`, `duel.js` y `levels.js`: cada modo. `modes.js`: lista de modos.
  - `config.js`: personajes, armas, enemigos y desbloqueos.
- `server/`: salas, límites y partidas guardadas. El servidor decide todo; el navegador solo envía teclas.
- `client/`: dibujo, menús, sonido y red.
- `test/`: pruebas automáticas, con bots que recorren los niveles.

**Añadir un modo:** crea su simulación en `shared/` a partir de `Sim` y regístrala en `shared/modes.js`. El menú, las salas y la versión en solitario lo recogen solos. Si necesita un marcador propio, se añade en `client/src/ui.js`.

## Recursos

    node scripts/importar-recursos.mjs <carpeta assets>

Convierte música y efectos (con ffmpeg) y copia fondos y poses a `client/assets/`. Lo que falte se dibuja o sintetiza por código.

## Guardado

Solo el Host puede guardar. Recibe un código de 12 caracteres que sirve para continuar otro día. El servidor guarda la partida en `SAVES_DIR` y no conserva el código, solo su huella.

Si el alojamiento borra el disco (Render gratis), define `SAVE_SECRET`: el navegador del Host guarda una copia firmada y la partida se recupera desde ese mismo navegador. Si cambias el secreto, las copias antiguas dejan de valer.

## Render

`render.yaml` lo deja configurado en el plan gratis, en Fráncfort. En Render: New > Blueprint, conectar el repositorio y Deploy Blueprint. Cada cambio en `main` se publica solo. El servicio se duerme tras 15 minutos sin uso y tarda alrededor de un minuto en despertar.

## Subirlo a otro servidor

Necesita un proceso Node siempre encendido y WebSocket; un alojamiento solo de páginas estáticas no vale.

    docker build -t los-cabros . && docker run -d -p 3000:3000 -v cabros:/datos los-cabros

Variables: `PORT`, `SAVES_DIR`, `MAX_ROOMS`, `SAVE_SECRET`. Delante hace falta un proxy con HTTPS. `/salud` responde si está vivo. Las salas viven en memoria, así que se usa una sola instancia.

## Poderes y movimiento de cada personaje

Cada cabro tiene un archivo en `shared/cabros/` (juego) y otro en `client/src/cabros/` (dibujo). El contrato está en `shared/cabros/GUIA.md`.
