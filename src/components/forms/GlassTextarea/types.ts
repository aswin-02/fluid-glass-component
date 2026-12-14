import type { TextareaHTMLAttributes } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassTextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'onChange'>,
    GlassFieldBaseProps {
  /** Controlled textarea value */
  value?: string;
  /** Initial uncontrolled value */
  defaultValue?: string;
  /** Value change handler */
  onChange?: (value: string, event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  /** Automatically grows height to fit content */
  autoResize?: boolean;
  /** Shows a live character counter below the textarea */
  showCount?: boolean;
  /** CSS resize behavior (default: 'vertical') */
  resize?: 'none' | 'vertical' | 'both';
}
