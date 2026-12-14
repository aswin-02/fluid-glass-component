import type { GlassTextInputProps } from '../GlassTextInput';

export interface GlassSearchBarProps extends Omit<GlassTextInputProps, 'type'> {
  /** Fired when the user presses Enter inside the search field */
  onSearch?: (value: string) => void;
  /** Displays a subtle spinner while results load */
  loading?: boolean;
  /** Optional keyboard shortcut hint (e.g. '⌘K') shown when empty */
  shortcut?: string;
}
