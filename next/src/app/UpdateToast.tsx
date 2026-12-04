import { RefreshCw, X } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { Button, Card } from '../design';
import { applyAppUpdate, isUpdateReady, subscribeUpdate } from './pwaUpdate';

export function UpdateToast() {
  const ready = useSyncExternalStore(subscribeUpdate, isUpdateReady, () => false);
  const [dismissed, setDismissed] = useState(false);

  if (!ready || dismissed) return null;

  return (
    <div
      className="fixed inset-x-3 z-[60] mx-auto max-w-md"
      role="status"
      aria-live="polite"
      style={{
        bottom: 'calc(max(env(safe-area-inset-bottom, 0px), var(--safe-area-inset-bottom, 0px)) + 12px)',
      }}
    >
      <Card className="flex items-start gap-3 border-line-strong p-4 shadow-pop">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-strong">
          <RefreshCw className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[0.9375rem] font-semibold text-ink">Доступно обновление</p>
          <p className="mt-0.5 text-[0.8125rem] leading-5 text-muted">
            Новая версия уже скачана. Обновите страницу, чтобы её применить.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={applyAppUpdate}>
              <RefreshCw className="h-4 w-4" />
              Обновить
            </Button>
            <Button variant="ghost" onClick={() => setDismissed(true)}>
              Позже
            </Button>
          </div>
        </div>
        <button
          type="button"
          aria-label="Закрыть уведомление"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-subtle hover:bg-sunken hover:text-ink"
          onClick={() => setDismissed(true)}
        >
          <X className="h-4 w-4" />
        </button>
      </Card>
    </div>
  );
}
