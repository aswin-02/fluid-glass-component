import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { parseCssColorToRgb } from '../rendering/color';
import type { GlassOverlayProps } from '../types';
import '../foundations.css';

/**
 * Background dark shadow scrim and optional backdrop-blur for modals, sheets,
 * drawers, and focus states. Animates smoothly on both open and close, and
 * portals to document.body when `fixed` is true so it centers on the screen.
 */
export const GlassOverlay: React.FC<GlassOverlayProps> = ({
  open = true,
  blur = 6,
  dim = 0.58,
  tintColor = '#02040c',
  fixed = true,
  duration = 240,
  onDismiss,
  onClick,
  className = '',
  style,
  children,
  ...rest
}) => {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const raf1Ref = useRef<number>(0);
  const raf2Ref = useRef<number>(0);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (raf1Ref.current) cancelAnimationFrame(raf1Ref.current);
    if (raf2Ref.current) cancelAnimationFrame(raf2Ref.current);

    if (open) {
      setRendered(true);
      if (reducedMotion || duration <= 0) {
        setVisible(true);
        return;
      }
      // Two rAFs ensure the initial closed state commits before transitioning in
      raf1Ref.current = requestAnimationFrame(() => {
        raf2Ref.current = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);
      if (!rendered) return;
      if (reducedMotion || duration <= 0) {
        setRendered(false);
        return;
      }
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setRendered(false);
      }, duration);
    }

    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (raf1Ref.current) cancelAnimationFrame(raf1Ref.current);
      if (raf2Ref.current) cancelAnimationFrame(raf2Ref.current);
    };
  }, [open, duration, rendered]);

  useEffect(() => {
    if (!open || !onDismiss) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onDismiss]);

  if (!rendered) return null;

  const rgb = parseCssColorToRgb(tintColor) ?? [0.008, 0.016, 0.047];
  const [r, g, b] = rgb.map((v) => Math.round(v * 255));

  const overlayStyle: React.CSSProperties = {
    position: fixed ? 'fixed' : 'absolute',
    '--fg-overlay-duration': `${duration}ms`,
    background: `radial-gradient(ellipse 68% 68% at 50% 50%, rgba(${r}, ${g}, ${b}, ${dim}) 0%, rgba(${r}, ${g}, ${b}, ${(dim * 0.55).toFixed(3)}) 52%, rgba(${r}, ${g}, ${b}, 0) 100%)`,
    ...(blur > 0
      ? {
          backdropFilter: `blur(${blur}px)`,
          WebkitBackdropFilter: `blur(${blur}px)`,
        }
      : {}),
    ...style,
  } as React.CSSProperties;

  const node = (
    <div
      data-state={visible ? 'open' : 'closed'}
      className={`fg-overlay ${className}`.trim()}
      style={overlayStyle}
      onClick={(e) => {
        if (visible && e.target === e.currentTarget) {
          onDismiss?.();
        }
        onClick?.(e);
      }}
      {...rest}
    >
      <div className="fg-overlay__content">{children}</div>
    </div>
  );

  if (fixed && typeof document !== 'undefined') {
    return createPortal(node, document.body);
  }

  return node;
};
