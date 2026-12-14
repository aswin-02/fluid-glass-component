import type { HTMLAttributes, ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../foundations';

export type GlassSegmentedControlSize = 'sm' | 'md' | 'lg';

export interface GlassSegmentedOption<T extends string = string> {
  /** Unique option value */
  value: T;
  /** Visible segment label */
  label: ReactNode;
  /** Optional leading icon */
  icon?: ReactNode;
  /** Disables selection for this option */
  disabled?: boolean;
  /** Accessible label fallback */
  'aria-label'?: string;
}

export interface GlassSegmentedControlProps<T extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>,
    GlassMaterialConfig {
  /** List of selectable segment options */
  options: Array<GlassSegmentedOption<T>>;
  /** Controlled active option value */
  value?: T;
  /** Initial option value for uncontrolled usage */
  defaultValue?: T;
  /** Fired when the active segment changes */
  onChange?: (value: T) => void;
  /** Segment height & typography preset */
  size?: GlassSegmentedControlSize;
  /** Stretches segments equally to fill available width */
  fullWidth?: boolean;
  /** Disables all segments */
  disabled?: boolean;
  /** Visual glass preset of the outer track */
  variant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
  /** Corner radius in CSS px or 'pill' (default: 'pill') */
  radius?: number | 'pill';
}
