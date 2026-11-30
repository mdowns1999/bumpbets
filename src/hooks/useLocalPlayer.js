import { useSyncExternalStore } from 'react';
import { createStorageStore } from './storageStore.js';

const store = createStorageStore(
  () => window.localStorage,
  'bumpbets:player',
  null,
  (value) => typeof value?.playerId === 'string',
);

const savePlayer = ({ playerId, name }) => store.set({ playerId, name });
const clearPlayer = () => store.set(null);

/** The guest who played on this device: { playerId, name } or null. */
export function useLocalPlayer() {
  const player = useSyncExternalStore(store.subscribe, store.get);
  return { player, savePlayer, clearPlayer };
}
