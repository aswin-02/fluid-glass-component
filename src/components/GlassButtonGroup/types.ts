import type { HTMLAttributes, ReactNode } from 'react';
import type {
  GlassMaterialConfig,
  GlassRenderMode,
  GlassVariant,
} from '../../foundations';

export type GlassButtonGroupOrientation = 'horizontal' | 'vertical';

export interface GlassButtonGroupProps
  extends HTMLAttributes<HTMLDivElement>,
    GlassMaterialConfig {
  /** Buttons or action controls rendered inside the group */
  children: ReactNode;
  /** Layout axis of the group (default: 'horizontal') */
  orientation?: GlassButtonGroupOrientation;
  /** Merges buttons into one continuous glass capsule separated by dividers (default: true) */
  attached?: boolean;
  /** Gap in px when `attached` is false (default: 8) */
  gap?: number;
  /** Visual glass preset for the attached outer capsule */
  variant?: GlassVariant;
  /** Rendering engine */
  mode?: GlassRenderMode;
  /** Optional direct backdrop image URL */
  backdropSrc?: string;
  /** Corner radius in CSS px or 'pill' (default: 'pill' horizontal, 20 vertical) */
  radius?: number | 'pill';
  /** Stretches the group to fill container width */
  fullWidth?: boolean;
}
