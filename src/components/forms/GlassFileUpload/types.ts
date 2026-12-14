import type { HTMLAttributes, ReactNode } from 'react';
import type { GlassFieldBaseProps } from '../shared/types';

export interface GlassFileUploadProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onError'>,
    GlassFieldBaseProps {
  /** Controlled list of selected files */
  files?: File[];
  /** Initial uncontrolled file list */
  defaultFiles?: File[];
  /** Fired when the file list changes */
  onChange?: (files: File[]) => void;
  /** Fired when selected files fail validation (size, count, etc.) */
  onError?: (message: string) => void;
  /** Accepted file MIME types or extensions (e.g. 'image/*,.pdf') */
  accept?: string;
  /** Allow selecting multiple files */
  multiple?: boolean;
  /** Maximum size per file in bytes */
  maxSize?: number;
  /** Maximum number of files */
  maxFiles?: number;
  /** Primary dropzone prompt */
  dropzoneText?: ReactNode;
  /** Secondary hint inside the dropzone */
  hintText?: ReactNode;
  /** Shows the list of attached files (default: true) */
  showFileList?: boolean;
  /** Optional form field name for the accepted files */
  name?: string;
}
