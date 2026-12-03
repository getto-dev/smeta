const CHECK_INTERVAL_MS = 60 * 60 * 1000;

let registration: ServiceWorkerRegistration | null = null;
let updateReady = false;
const listeners = new Set<() => void>();

const emit = () => {
  for (const listener of listeners) listener();
};

export function subscribeUpdate(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isUpdateReady(): boolean {
  return updateReady;
}

export function applyAppUpdate(): void {
  if (!registration?.waiting) {
    window.location.reload();
    return;
  }
  registration.waiting.postMessage({ type: 'SKIP_WAITING' });
}

/**
 * Регистрирует service worker и показывает обновление только тогда,
 * когда новая версия уже ждёт активации.
 */
export async function registerServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD || import.meta.env.MODE === 'native') return;

  const scope = import.meta.env.BASE_URL;
  const reg = await navigator.serviceWorker.register(`${scope}sw.js`, { scope });
  registration = reg;

  const checkWaiting = () => {
    if (reg.waiting && navigator.serviceWorker.controller) {
      updateReady = true;
      emit();
    }
  };

  checkWaiting();

  reg.addEventListener('updatefound', () => {
    const worker = reg.installing;
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') checkWaiting();
    });
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updateReady) window.location.reload();
  });

  window.setInterval(() => {
    void reg.update();
  }, CHECK_INTERVAL_MS);
}
