import type { HTMLAttributes, ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../../foundations';
import type { GlassFormSize } from '../shared/types';

export type GlassRangeValue = [number, number];

export interface GlassRangeSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassMaterialConfig {
  /** Controlled `[min, max]` range tuple */
  value?: GlassRangeValue;
  /** Initial uncontrolled `[min, max]` tuple */
  defaultValue?: GlassRangeValue;
  /** Minimum track bound (default: 0) */
  min?: number;
  /** Maximum track bound (default: 100) */
  max?: number;
  /** Step increment (default: 1) */
  step?: number;
  /** Minimum enforced separation between thumbs (default: 0) */
  minDistance?: number;
  /** Fired continuously while dragging or adjusting via keyboard */
  onChange?: (value: GlassRangeValue) => void;
  /** Fired when a drag or keyboard step commits */
  onChangeCommit?: (value: GlassRangeValue) => void;
  /** Size preset */
  size?: GlassFormSize;
  /** Slider axis (default: 'horizontal') */
  orientation?: 'horizontal' | 'vertical';
  /** Disables interaction */
  disabled?: boolean;
  /** Optional visible label */
  label?: ReactNode;
  /** Shows formatted range readout */
  showValue?: boolean;
  /** Formats individual values */
  formatValue?: (value: number) => string;
  /** Optional custom active fill CSS background */
  fillColor?: string;
  /** Glass preset for the optical thumb lenses */
  thumbVariant?: GlassVariant;
  /** Glass preset for the track */
  variant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
  /** Track corner radius */
  radius?: number | 'pill';
  /** Accessible name for the lower thumb (default: 'Minimum') */
  minAriaLabel?: string;
  /** Accessible name for the upper thumb (default: 'Maximum') */
  maxAriaLabel?: string;
  /** Optional form field base name (renders `${name}-min` and `${name}-max` hidden inputs) */
  name?: string;
}
