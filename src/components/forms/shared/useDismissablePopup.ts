import { useEffect } from 'react';

export interface UseDismissablePopupOptions {
  open: boolean;
  containerRef: React.RefObject<HTMLElement | null>;
  onDismiss: (reason: 'escape' | 'outside') => void;
}

/**
 * Closes an open form popover on Escape or outside pointer down.
 */
export function useDismissablePopup({
  open,
  containerRef,
  onDismiss,
}: UseDismissablePopupOptions) {
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && containerRef.current && !containerRef.current.contains(target)) {
        onDismiss('outside');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onDismiss('escape');
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, containerRef, onDismiss]);
}
