import { forwardRef, useId, useLayoutEffect, useRef, useState } from 'react';
import { GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { ClearIcon, UploadIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import type { GlassFileUploadProps } from './types';
import './GlassFileUpload.css';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Fluid Glass drag-and-drop file upload dropzone with size/count validation
 * and removable file preview rows.
 */
export const GlassFileUpload = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassFileUploadProps
>(function GlassFileUpload(
  {
    files: controlledFiles,
    defaultFiles = [],
    onChange,
    onError,
    accept,
    multiple = false,
    maxSize,
    maxFiles,
    dropzoneText = 'Drop files here or click to browse',
    hintText,
    showFileList = true,
    name,
    label,
    helperText,
    error,
    required = false,
    disabled = false,
    fullWidth = true,
    variant = 'dark',
    mode,
    backdropSrc,
    radius = 18,
    blur,
    refraction,
    dispersion,
    specular,
    magnification,
    tintColor,
    tintOpacity,
    hoverOverlay = true,
    clickAnimation = false,
    className = '',
    style,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const labelId = `${autoId}-label`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [files, setFiles] = useControllableState<File[]>({
    value: controlledFiles,
    defaultValue: defaultFiles,
    onChange,
  });

  useLayoutEffect(() => {
    const form = inputRef.current?.form;
    if (!form || !name || disabled) return;

    const appendFiles = (event: FormDataEvent) => {
      files.forEach((file) => event.formData.append(name, file));
    };
    form.addEventListener('formdata', appendFiles);
    return () => form.removeEventListener('formdata', appendFiles);
  }, [disabled, files, name]);

  const addFiles = (incomingList: FileList | File[]) => {
    if (disabled) return;
    const incoming = Array.from(incomingList);
    if (incoming.length === 0) return;

    const valid: File[] = [];
    for (const file of incoming) {
      if (maxSize !== undefined && file.size > maxSize) {
        onError?.(`${file.name} exceeds ${formatBytes(maxSize)}`);
        continue;
      }
      valid.push(file);
    }

    if (valid.length === 0) return;

    let next = multiple ? [...files, ...valid] : [valid[0]];
    if (maxFiles !== undefined && next.length > maxFiles) {
      onError?.(`Maximum of ${maxFiles} file${maxFiles === 1 ? '' : 's'} allowed`);
      next = next.slice(0, maxFiles);
    }
    setFiles(next);
  };

  return (
    <div ref={ref} className={`fg-upload-root ${className}`.trim()} style={style} {...rest}>
      <GlassFieldWrapper
        label={label}
        labelId={labelId}
        helperText={helperText}
        error={error}
        descriptionId={descId}
        errorId={errId}
        required={required}
        disabled={disabled}
        fullWidth={fullWidth}
      >
        <GlassSurface
          variant={dragOver ? 'tinted' : variant}
          mode={mode}
          backdropSrc={backdropSrc}
          radius={radius}
          blur={blur}
          refraction={refraction}
          dispersion={dispersion}
          specular={specular}
          magnification={magnification}
          tintColor={tintColor}
          tintOpacity={tintOpacity}
          hoverOverlay={hoverOverlay && !disabled}
          clickAnimation={clickAnimation}
          elevation="sm"
          disabled={disabled}
          data-drag-over={dragOver ? 'true' : 'false'}
          className={`fg-upload__zone ${dragOver ? 'fg-upload__zone--active' : ''}`.trim()}
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (!disabled && e.dataTransfer?.files) {
              addFiles(e.dataTransfer.files);
            }
          }}
        >
          <button
            type="button"
            disabled={disabled}
            aria-labelledby={label !== undefined ? labelId : undefined}
            className="fg-upload__trigger"
            onClick={() => inputRef.current?.click()}
          >
            <span className="fg-upload__icon">
              <UploadIcon />
            </span>
            <span className="fg-upload__text">{dropzoneText}</span>
            {hintText !== undefined && (
              <span className="fg-upload__hint">{hintText}</span>
            )}
          </button>
        </GlassSurface>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          hidden
          onChange={(e) => {
            if (e.target.files) {
              addFiles(e.target.files);
            }
            e.target.value = '';
          }}
        />

        {showFileList && files.length > 0 && (
          <ul className="fg-upload__list">
            {files.map((file, idx) => (
              <li key={`${file.name}-${file.size}-${idx}`} className="fg-upload__item">
                <div className="fg-upload__file-meta">
                  <span className="fg-upload__file-name">{file.name}</span>
                  <span className="fg-upload__file-size">{formatBytes(file.size)}</span>
                </div>
                {!disabled && (
                  <button
                    type="button"
                    className="fg-field-btn"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                  >
                    <ClearIcon />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </GlassFieldWrapper>
    </div>
  );
});
