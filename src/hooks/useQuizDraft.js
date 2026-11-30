import { useSyncExternalStore } from 'react';
import { createStorageStore } from './storageStore.js';

const EMPTY = Object.freeze({
  v: 1,
  name: '',
  answers: {},
  genderGuess: null,
  step: 0,
  submissionId: null,
});

const store = createStorageStore(
  () => window.sessionStorage,
  'bumpbets:draft',
  EMPTY,
  (value) => value?.v === 1,
);

/** RFC 4122 v4. crypto.randomUUID only exists on https/localhost, and guests
 *  on a LAN dev server (http://192.168.x.x) still need a valid id. */
export function uuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const patch = (changes) => store.set({ ...store.get(), ...changes });

const actions = {
  /** Called by Start on the Welcome page. One submissionId per attempt: it is
   *  kept across NAME_TAKEN and network retries, and only replaced after clear(). */
  start(name) {
    const draft = store.get();
    patch({ name, submissionId: draft.submissionId ?? uuid() });
  },
  setAnswer: (questionId, value) => patch({ answers: { ...store.get().answers, [questionId]: value } }),
  setGenderGuess: (genderGuess) => patch({ genderGuess }),
  setStep: (step) => patch({ step }),
  clear: () => store.set(EMPTY),
};

/** Quiz progress (name, answers, gut guess, step, submissionId) in sessionStorage,
 *  so a refresh keeps it and closing the tab drops it. */
export function useQuizDraft() {
  const draft = useSyncExternalStore(store.subscribe, store.get);
  return { draft, ...actions };
}
