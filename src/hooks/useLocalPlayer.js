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
// Remember that this guest pressed Reveal, so Results shows the answer side.
const markRevealed = () => {
  const current = store.get();
  if (current && !current.revealed) store.set({ ...current, revealed: true });
};

/** The guest who played on this device: { playerId, name, revealed? } or null. */
export function useLocalPlayer() {
  const player = useSyncExternalStore(store.subscribe, store.get);
  return { player, savePlayer, clearPlayer, markRevealed };
}
