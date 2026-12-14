import type { HTMLAttributes } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassOtpInputProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassFieldBaseProps {
  /** Controlled OTP string */
  value?: string;
  /** Initial uncontrolled OTP string */
  defaultValue?: string;
  /** Fired whenever the OTP string updates */
  onChange?: (value: string) => void;
  /** Fired once all slots are filled */
  onComplete?: (value: string) => void;
  /** Number of character cells (default: 6) */
  length?: number;
  /** Allowed character set (default: 'numeric') */
  type?: 'numeric' | 'alphanumeric';
  /** Masks entered characters like a password */
  mask?: boolean;
  /** Focuses the first cell on mount */
  autoFocus?: boolean;
  /** Optional form field name */
  name?: string;
}
