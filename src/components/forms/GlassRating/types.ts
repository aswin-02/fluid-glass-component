import type { HTMLAttributes, ReactNode } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassRatingProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassFieldBaseProps {
  /** Controlled rating value */
  value?: number;
  /** Initial uncontrolled rating value */
  defaultValue?: number;
  /** Fired when rating changes */
  onChange?: (value: number) => void;
  /** Total number of rating items (default: 5) */
  max?: number;
  /** Allows 0.5 increments (default: false). Fractional values round to whole stars when disabled. */
  allowHalf?: boolean;
  /** Clicking the active rating resets it to 0 */
  allowClear?: boolean;
  /** Displays current rating without allowing edits */
  readOnly?: boolean;
  /** Custom star/symbol renderer */
  icon?: ReactNode;
  /** Optional form field name */
  name?: string;
}
