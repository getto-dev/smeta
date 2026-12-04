import { Drawer } from '@base-ui/react/drawer';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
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
    <Drawer.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      swipeDirection="right"
    >
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px]" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex justify-end">
          <Drawer.Popup className="drawer-popup safe-top flex h-full w-full max-w-[460px] flex-col border-l border-line bg-canvas shadow-pop outline-none touch-auto">
            <Drawer.Content className="flex h-full min-h-0 flex-col">
              <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
                <div>
                  <Drawer.Title className="text-[1.0625rem] font-bold text-ink">Смета</Drawer.Title>
                  <Drawer.Description className="text-[0.75rem] text-subtle">
                    Позиции, скидка и документы
                  </Drawer.Description>
                </div>
                <Drawer.Close render={<IconButton label="Закрыть смету" />}>
                  <X className="h-5 w-5" />
                </Drawer.Close>
              </header>
              <div className="safe-bottom min-h-0 flex-1 overflow-hidden p-3">
                <div className="h-full">{children}</div>
              </div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
