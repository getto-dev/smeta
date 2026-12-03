import { X } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import { IconButton } from '../../design';

export function EstimateDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Закрыть смету"
        className="absolute inset-0 cursor-default bg-black/45 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Смета"
        className="safe-top absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-line bg-canvas shadow-pop"
      >
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
          <div>
            <h2 className="text-[17px] font-bold text-ink">Смета</h2>
            <p className="text-[12px] text-subtle">Позиции, скидка и документы</p>
          </div>
          <IconButton label="Закрыть смету" onClick={onClose}>
            <X className="h-5 w-5" />
          </IconButton>
        </header>
        <div className="safe-bottom min-h-0 flex-1 overflow-hidden p-3">
          <div className="h-full">{children}</div>
        </div>
      </aside>
    </div>
  );
}
