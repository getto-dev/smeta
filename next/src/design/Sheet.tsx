import { X } from 'lucide-react';
import { type ReactNode, useRef } from 'react';
import {
  Sheet as ShadcnSheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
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
  const titleRef = useRef<HTMLHeadingElement>(null);

  return (
    <ShadcnSheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <SheetContent
        side="bottom"
        showCloseButton={false}
        initialFocus={titleRef}
        className="sheet-popup safe-bottom flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden border border-line bg-surface shadow-pop sm:left-1/2! sm:right-auto! sm:top-1/2 sm:bottom-auto sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-card"
      >
        <SheetHeader className="flex-row items-start justify-between gap-4 border-b border-line bg-surface/95 p-0 px-5 py-4">
          <div>
            <SheetTitle
              ref={titleRef}
              tabIndex={-1}
              style={{ outline: 'none' }}
              className="text-lg font-bold text-ink outline-none focus-visible:outline-none"
            >
              {title}
            </SheetTitle>
            {description ? (
              <SheetDescription className="mt-1 text-[0.8125rem] leading-5 text-muted">
                {description}
              </SheetDescription>
            ) : null}
          </div>
          <IconButton label="Закрыть" onClick={onClose}>
            <X className="h-5 w-5" />
          </IconButton>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer ? (
          <footer className="shrink-0 border-t border-line bg-surface px-5 py-4">{footer}</footer>
        ) : null}
      </SheetContent>
    </ShadcnSheet>
  );
}
