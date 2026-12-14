import type { HTMLAttributes, ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../../foundations';
import type { GlassFormSize } from '../shared/types';

export interface GlassStepItem {
  /** Optional unique step ID */
  id?: string;
  /** Step title */
  label: ReactNode;
  /** Optional secondary description */
  description?: ReactNode;
  /** Custom icon replacing the step number */
  icon?: ReactNode;
  /** Marks the step as optional */
  optional?: ReactNode;
  /** Disables navigation to this step */
  disabled?: boolean;
  /** Marks the step in an error state */
  error?: boolean;
}

export interface GlassStepperProps
  extends Omit<HTMLAttributes<HTMLElement>, 'onChange'>,
    GlassMaterialConfig {
  /** Ordered list of steps */
  steps: GlassStepItem[];
  /** Controlled 0-based active step index */
  activeStep?: number;
  /** Initial uncontrolled 0-based step index */
  defaultStep?: number;
  /** Fired when user selects a step */
  onStepChange?: (stepIndex: number) => void;
  /** Layout axis (default: 'horizontal') */
  orientation?: 'horizontal' | 'vertical';
  /** Prevents jumping ahead of completed + next step */
  linear?: boolean;
  /** Size preset (default: 'md') */
  size?: GlassFormSize;
  /** Glass preset for inactive step badges */
  variant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
}
