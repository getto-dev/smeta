import { Dialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAndroidBackLayer } from '../app/backLayer';
import { IconButton } from './components';

export function Sheet({
  open,
  title,
  description,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  description?: string | undefined;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useAndroidBackLayer(open, onClose);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]" />
        <Dialog.Popup
          aria-label={title}
          className="sheet-popup safe-bottom fixed bottom-0 left-1/2 z-50 max-h-[92dvh] w-full max-w-lg -translate-x-1/2 overflow-y-auto rounded-t-card border border-line bg-surface shadow-pop outline-none sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 sm:rounded-card"
        >
          <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-surface/95 px-5 py-4 backdrop-blur">
            <div>
              <Dialog.Title className="text-lg font-bold text-ink">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-1 text-[0.8125rem] leading-5 text-muted">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close render={<IconButton label="Закрыть" />}>
              <X className="h-5 w-5" />
            </Dialog.Close>
          </header>
          <div className="px-5 py-5">{children}</div>
          {footer ? <footer className="border-t border-line px-5 py-4">{footer}</footer> : null}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
