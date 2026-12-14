import type { HTMLAttributes } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassTimePickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassFieldBaseProps {
  /** Controlled 24h time string (`HH:mm` or `HH:mm:ss`) */
  value?: string;
  /** Initial uncontrolled time string */
  defaultValue?: string;
  /** Fired when time changes */
  onChange?: (value: string | undefined) => void;
  /** Uses 12-hour AM/PM display & selector (default: false) */
  use12Hour?: boolean;
  /** Includes a seconds column */
  showSeconds?: boolean;
  /** Step between minute options (default: 5) */
  minuteStep?: number;
  /** Placeholder when empty */
  placeholder?: string;
  /** Allows clearing the selected time */
  clearable?: boolean;
  /** Optional form field name */
  name?: string;
}
