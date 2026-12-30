import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const randomCode = n => Array.from({ length: n }, () => ABC[randomInt(ABC.length)]).join('');

// Cada partida es un JSON en disco. El código de 12 letras es el secreto del Host:
// en disco solo queda su hash, así que ver la carpeta no permite cargar partidas ajenas.
export class SaveStore {
  constructor(dir, secret) { this.dir = dir; this.secret = secret; }
  norm(code) { return String(code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  file(code) { return path.join(this.dir, this.id(code) + '.json'); }
  async save(code, data) {
    code ??= randomCode(12).replace(/(.{4})(?=.)/g, '$1-');
    await mkdir(this.dir, { recursive: true });
    const f = this.file(code), tmp = `${f}.${randomCode(6)}.tmp`;
    await writeFile(tmp, JSON.stringify(data)); await rename(tmp, f); // escritura atómica
    return code;
  }
  // Copia firmada que guarda el navegador del Host. Permite recuperar la partida si el alojamiento borra el disco,
  // y la firma impide editarla para desbloquear cosas. Solo se usa si hay SAVE_SECRET.
  hmac(s) { return createHmac('sha256', this.secret).update(s).digest(); }
  id(code) { return createHash('sha256').update(this.norm(code)).digest('hex'); }
  seal(code, data) {
    if (!this.secret) return undefined;
    const body = Buffer.from(JSON.stringify({ id: this.id(code), data })).toString('base64url');
    return `${body}.${this.hmac(body).toString('base64url')}`;
  }
  open(code, copy) {
    if (!this.secret || typeof copy !== 'string') return null;
    const [body, sig] = copy.split('.'), a = Buffer.from(sig || '', 'base64url'), b = this.hmac(body);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const { id, data } = JSON.parse(Buffer.from(body, 'base64url').toString());
    return id === this.id(code) ? data : null;
  }
  async load(code) {
    if (this.norm(code).length !== 12) return null;
    try { return JSON.parse(await readFile(this.file(code), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  }
}
