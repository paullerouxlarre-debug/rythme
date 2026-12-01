/// <reference types="svelte" />
declare module 'virtual:legacy' { export function start(): void; }
declare module 'virtual:n3' { const s: string; export default s; }
declare module '*.svelte' { import type { Component } from 'svelte'; const c: Component<any>; export default c; }
declare const __STAMP__: string;
interface Window {
  __n3html?: string;
  __buzz?: () => void;
  __boot?: { raw: string | null; source: 'idb' | 'local' | 'vide' };
  __persist?: (raw: string) => void;
  __sig?: (s: string) => string;
  __lastJson?: string;
  __wipeStore?: () => Promise<void>;
  __storeInfo?: () => { idb: boolean; lastIdb: number };
  __prefs?: () => { snd?: number; hap?: number };
  __cadranModel?: () => import('./ui/model').Model;
  __cadran?: { mount(el: HTMLElement): void; unmount(): void };
}
