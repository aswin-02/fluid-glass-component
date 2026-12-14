import type { GlassTextInputProps } from '../GlassTextInput';

export interface GlassPasswordInputProps
  extends Omit<GlassTextInputProps, 'type'> {
  /** Controlled visibility of the password characters */
  visible?: boolean;
  /** Initial visibility for uncontrolled usage */
  defaultVisible?: boolean;
  /** Fired when visibility toggles */
  onVisibleChange?: (visible: boolean) => void;
  /** Displays a 4-segment password strength meter below the input */
  showStrength?: boolean;
}
