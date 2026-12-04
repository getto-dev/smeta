import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { IconButton } from '../../design';
import { useAndroidBackLayer } from '../backLayer';

export function EstimateDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  useAndroidBackLayer(open, onClose);

  return (
    <Drawer
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      swipeDirection="right"
    >
      <DrawerContent className="drawer-popup safe-top h-full w-full max-w-[460px] flex-col border-l border-line bg-canvas p-0 shadow-pop">
        <DrawerHeader className="flex h-14 shrink-0 flex-row items-center justify-between gap-3 border-b border-line p-0 px-4 text-left">
          <div className="min-w-0">
            <DrawerTitle className="text-[1.0625rem] font-bold text-ink">Смета</DrawerTitle>
            <DrawerDescription className="text-[0.75rem] text-subtle">
              Позиции, скидка и документы
            </DrawerDescription>
          </div>
          <div className="shrink-0">
            <IconButton label="Закрыть смету" onClick={onClose}>
              <X className="h-5 w-5" />
            </IconButton>
          </div>
        </DrawerHeader>
        <div className="safe-bottom min-h-0 flex-1 overflow-hidden p-3">
          <div className="h-full">{children}</div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
