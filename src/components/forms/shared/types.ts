import type { ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../../foundations';

export type GlassFormSize = 'sm' | 'md' | 'lg';

export interface GlassFieldBaseProps extends GlassMaterialConfig {
  /** Visual glass preset (default: 'dark') */
  variant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
  /** Corner radius in CSS px or 'pill' */
  radius?: number | 'pill';
  /** Field size preset (default: 'md') */
  size?: GlassFormSize;
  /** Visible field label */
  label?: ReactNode;
  /** Supplementary hint displayed below the control */
  helperText?: ReactNode;
  /** Error message; also marks the control invalid when truthy */
  error?: ReactNode;
  /** Marks the field as required */
  required?: boolean;
  /** Disables user interaction */
  disabled?: boolean;
  /** Stretches the field to fill its container (default: true) */
  fullWidth?: boolean;
}
