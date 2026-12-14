import type { HTMLAttributes } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassColorPickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassFieldBaseProps {
  /** Controlled hex color string */
  value?: string;
  /** Initial uncontrolled hex color string (default: '#3b82f6') */
  defaultValue?: string;
  /** Fired when color changes */
  onChange?: (hex: string) => void;
  /** Enables the alpha opacity slider */
  showAlpha?: boolean;
  /** Preset color swatches */
  swatches?: string[];
  /** Optional form field name */
  name?: string;
}
