// A tiny external store over Web Storage, read with useSyncExternalStore.
// Writes hit storage synchronously, so data saved right before a navigate()
// is never lost when the old page unmounts.
export function createStorageStore(storage, key, fallback, isValid = () => true) {
  const listeners = new Set();
  let current = read();

  function read() {
    try {
      const raw = storage().getItem(key);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && isValid(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function emit() {
    listeners.forEach((listener) => listener());
  }

  return {
    get: () => current,
    set(next) {
      current = next;
      try {
        if (next === fallback) storage().removeItem(key);
        else storage().setItem(key, JSON.stringify(next));
      } catch {
        // private mode / storage full: keep the in-memory value
      }
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      // keep tabs in sync (localStorage only fires this in *other* tabs)
      const onStorage = (e) => {
        if (e.key === key) {
          current = read();
          emit();
        }
      };
      window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', onStorage);
      };
    },
  };
}
