import { useEffect, useRef } from 'react';

interface BackLayer {
  close: () => void;
}

const layers: BackLayer[] = [];

/**
 * Registers an open modal layer for Android's hardware Back.
 * The topmost layer closes first; App exits only when no layer is open.
 */
export function useAndroidBackLayer(open: boolean, onClose: () => void): void {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const layer: BackLayer = { close: () => closeRef.current() };
    layers.push(layer);
    return () => {
      const index = layers.indexOf(layer);
      if (index >= 0) layers.splice(index, 1);
    };
  }, [open]);
}

export function closeTopBackLayer(): boolean {
  const layer = layers.at(-1);
  if (!layer) return false;
  layer.close();
  return true;
}
