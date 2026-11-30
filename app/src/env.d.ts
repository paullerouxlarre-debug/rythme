declare module 'virtual:legacy' { export function start(): void; }
declare const __STAMP__: string;
interface Window {
  __boot?: { raw: string | null; source: 'idb' | 'local' | 'vide' };
  __persist?: (raw: string) => void;
  __sig?: (s: string) => string;
  __lastJson?: string;
  __wipeStore?: () => Promise<void>;
  __storeInfo?: () => { idb: boolean; lastIdb: number };
}
