/* Socle des données (phase 2).
   La source de vérité devient IndexedDB (base « rythme_db ») : plus de limite de 5 Mo.
   localStorage reste un miroir, pour que l'ancienne version et la version Claude lisent toujours les mêmes données.
   Au démarrage, on prend la copie la plus récente des deux. Rien n'est jamais effacé ici sans demande explicite. */
const KEY = 'rythme_v4';
const AT = 'rythme_saved_at';
const SIG = 'rythme_saved_sig';
/* empreinte courte d'un texte (FNV-1a) : sert à savoir si localStorage a été écrit par cette version */
export function sig(s: string): string { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + ':' + s.length; }
let db: IDBDatabase | null = null;
let lastIdb = 0;

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open('rythme_db', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
}
function get<T>(k: string): Promise<T | undefined> {
  return new Promise((res, rej) => {
    const q = db!.transaction('kv').objectStore('kv').get(k);
    q.onsuccess = () => res(q.result as T | undefined);
    q.onerror = () => rej(q.error);
  });
}
function put(k: string, v: unknown): Promise<void> {
  return new Promise((res, rej) => {
    const t = db!.transaction('kv', 'readwrite');
    t.objectStore('kv').put(v, k);
    t.oncomplete = () => res();
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  });
}
const ls = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  num(k: string) { const v = Number(ls.get(k)); return isFinite(v) ? v : 0; }
};

type Rec = { raw: string; t: number };

export async function initStore(): Promise<void> {
  const local = ls.get(KEY);
  let rec: Rec | undefined;
  try { db = await open(); rec = await get<Rec>('R'); } catch { db = null; }
  lastIdb = rec?.t ?? 0;
  const localAt = ls.num(AT);
  let raw = local, source: 'idb' | 'local' | 'vide' = local ? 'local' : 'vide';
  /* IndexedDB gagne s'il est plus récent que le dernier enregistrement réussi dans localStorage,
     ou si localStorage est vide (nettoyé, plein). */
  /* localStorage modifié par une ancienne version (son empreinte ne correspond plus) : il est forcément le plus récent */
  const foreign = !!local && ls.get(SIG) !== sig(local);
  if (rec?.raw && (!local || (rec.t > localAt && !foreign))) { raw = rec.raw; source = 'idb'; }
  window.__boot = { raw, source };
  /* première ouverture avec le socle : on recopie tout de suite les données dans IndexedDB */
  if (db && raw && source === 'local') queue(raw);
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
}

let pending: string | null = null, timer = 0;
function queue(raw: string) { pending = raw; clearTimeout(timer); timer = window.setTimeout(flush, 250); }
function flush() {
  if (!db || pending == null) return;
  const raw = pending; pending = null; const t = Date.now();
  put('R', { raw, t }).then(() => { lastIdb = t; }).catch(() => { pending = pending ?? raw; });
}

window.__persist = (raw: string) => queue(raw);
window.__sig = sig;
window.__wipeStore = async () => { pending = null; clearTimeout(timer); if (db) { try { await put('R', { raw: '', t: Date.now() }); } catch { /* rien */ } } };
window.__storeInfo = () => ({ idb: !!db, lastIdb });
