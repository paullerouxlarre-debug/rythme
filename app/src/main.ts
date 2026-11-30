/* Démarrage : on charge d'abord les données (IndexedDB ou miroir local), puis l'app. */
import { initStore } from './store';
import { start } from 'virtual:legacy';

initStore().catch(() => { /* sans IndexedDB, l'app lit localStorage comme avant */ }).finally(() => start());
