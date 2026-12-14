import type { HTMLAttributes, ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../../foundations';

export type GlassSliderSize = 'sm' | 'md' | 'lg';
export type GlassSliderOrientation = 'horizontal' | 'vertical';

export interface GlassSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassMaterialConfig {
  /** Controlled slider value */
  value?: number;
  /** Initial slider value for uncontrolled usage */
  defaultValue?: number;
  /** Minimum value (default: 0) */
  min?: number;
  /** Maximum value (default: 100) */
  max?: number;
  /** Step increment between values (default: 1) */
  step?: number;
  /** Fired whenever the slider value changes through pointer, wheel or keyboard input */
  onChange?: (value: number) => void;
  /** Fired when pointer dragging finishes or a wheel or keyboard step commits */
  onChangeCommit?: (value: number) => void;
  /** Track and thumb size preset */
  size?: GlassSliderSize;
  /** Slider axis (default: 'horizontal') */
  orientation?: GlassSliderOrientation;
  /** Disables pointer, wheel and keyboard interaction */
  disabled?: boolean;
  /** Optional visible label displayed above the slider */
  label?: ReactNode;
  /** Shows the formatted current value readout */
  showValue?: boolean;
  /** Custom formatter used for the value readout and `aria-valuetext` */
  formatValue?: (value: number) => string;
  /** Optional leading icon (or bottom icon when vertical) */
  leftIcon?: ReactNode;
  /** Optional trailing icon (or top icon when vertical) */
  rightIcon?: ReactNode;
  /** Optional custom CSS color or gradient for the active track fill */
  fillColor?: string;
  /** Visual glass preset for the optical thumb lens (default: 'clear') */
  thumbVariant?: GlassVariant;
  /** Visual glass preset for the track (default: 'dark') */
  variant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
  /** Track corner radius in CSS px or 'pill' (default: 'pill') */
  radius?: number | 'pill';
  /** Optional form field name rendered as a hidden input */
  name?: string;
  /** Accessible name for the slider control */
  'aria-label'?: string;
  /** ID of an external labeling element */
  'aria-labelledby'?: string;
  /** Human-readable value override for assistive technology */
  'aria-valuetext'?: string;
}
