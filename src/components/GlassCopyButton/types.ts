import type { ReactNode } from 'react';
import type { FluidGlassButtonProps } from '../FluidGlassButton';

export interface GlassCopyButtonProps
  extends Omit<FluidGlassButtonProps, 'onCopy' | 'value'> {
  /** Text string (or lazy getter) copied to the clipboard on click */
  value: string | (() => string);
  /** Duration in milliseconds that the copied state stays active (default: 2000) */
  copiedDuration?: number;
  /** Optional label displayed while in the copied state */
  copiedLabel?: ReactNode;
  /** Optional idle icon override */
  icon?: ReactNode;
  /** Optional copied confirmation icon override */
  copiedIcon?: ReactNode;
  /** Called after text is copied successfully */
  onCopy?: (copiedValue: string) => void;
  /** Called if clipboard writing fails */
  onCopyError?: (error: unknown) => void;
}
