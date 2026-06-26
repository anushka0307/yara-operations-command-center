type PersistFn = () => void;

let persistFn: PersistFn | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const DEBOUNCE_MS = 400;

export function registerPersistHandler(fn: PersistFn): void {
  persistFn = fn;
}

export function persistImmediately(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  persistFn?.();
}

export function persistDebounced(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    persistFn?.();
  }, DEBOUNCE_MS);
}
