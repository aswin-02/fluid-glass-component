import type { ReactNode } from 'react';
import type { FluidGlassButtonProps } from '../FluidGlassButton';

export type GlassSpinnerPosition = 'start' | 'end' | 'center';

export interface GlassLoadingButtonProps extends FluidGlassButtonProps {
  /** Whether the button is currently performing an async action */
  loading?: boolean;
  /** Optional replacement text displayed while loading */
  loadingText?: ReactNode;
  /** Placement of the spinner relative to button content */
  spinnerPosition?: GlassSpinnerPosition;
  /** Optional custom spinner element */
  spinner?: ReactNode;
}
