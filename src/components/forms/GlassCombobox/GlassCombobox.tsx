import { forwardRef, useCallback, useEffect, useId, useRef, useState } from 'react';
import { GlassPanel, GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { CheckIcon, ChevronDownIcon, ClearIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import { useDismissablePopup } from '../shared/useDismissablePopup';
import type { GlassComboboxProps } from './types';
import './GlassCombobox.css';

function optionText<T extends string>(opt: { value: T; label: React.ReactNode }): string {
  return typeof opt.label === 'string' ? opt.label : opt.value;
}

function GlassComboboxInner<T extends string = string>(
  {
    options,
    value: controlledValue,
    defaultValue,
    onChange,
    onInputChange,
    placeholder = 'Type to search…',
    allowCustomValue = false,
    clearable = true,
    emptyText = 'No matches found',
    name,
    label,
    helperText,
    error,
    required = false,
    disabled = false,
    fullWidth = true,
    size = 'md',
    variant = 'dark',
    mode,
    backdropSrc,
    radius = 14,
    blur,
    refraction,
    dispersion,
    specular,
    magnification,
    tintColor,
    tintOpacity,
    hoverOverlay = false,
    clickAnimation = false,
    className = '',
    style,
    'aria-label': ariaLabel,
    ...rest
  }: GlassComboboxProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
  const autoId = useId();
  const inputId = `${autoId}-combo`;
  const labelId = `${autoId}-label`;
  const listboxId = `${autoId}-listbox`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [value, setValue] = useControllableState<T | undefined>({
    value: controlledValue,
    defaultValue,
    onChange,
  });

  const [query, setQuery] = useState(() => {
    const initialValue = controlledValue ?? defaultValue;
    const initialOption = options.find((opt) => opt.value === initialValue);
    return initialOption ? optionText(initialOption) : (initialValue ?? '');
  });
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);

  const controlledOption = controlledValue === undefined
    ? undefined
    : options.find((opt) => opt.value === controlledValue);
  const controlledText = controlledOption ? optionText(controlledOption) : (controlledValue ?? '');
  useEffect(() => {
    if (controlledValue !== undefined) setQuery(controlledText);
  }, [controlledValue, controlledText]);

  const syncQueryToSelected = useCallback(() => {
    if (allowCustomValue) return;
    const match = options.find((opt) => opt.value === value);
    setQuery(match ? optionText(match) : '');
  }, [allowCustomValue, options, value]);

  const dismiss = useCallback(
    (reason: 'escape' | 'outside') => {
      setOpen(false);
      syncQueryToSelected();
      if (reason === 'escape') {
        inputRef.current?.focus();
      }
    },
    [syncQueryToSelected]
  );

  useDismissablePopup({ open, containerRef, onDismiss: dismiss });

  const search = query.trim().toLowerCase();
  const filtered = options.filter((opt) => optionText(opt).toLowerCase().includes(search));

  const commitOption = (index: number) => {
    const opt = filtered[index];
    if (!opt || opt.disabled) return;
    setValue(opt.value);
    setQuery(optionText(opt));
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) {
          setOpen(true);
          setHighlighted(0);
        } else if (filtered.length > 0) {
          setHighlighted((prev) => (prev + 1) % filtered.length);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) {
          setOpen(true);
          setHighlighted(Math.max(0, filtered.length - 1));
        } else if (filtered.length > 0) {
          setHighlighted((prev) => (prev - 1 + filtered.length) % filtered.length);
        }
        break;
      case 'Enter':
        if (open && filtered[highlighted] && !filtered[highlighted].disabled) {
          e.preventDefault();
          commitOption(highlighted);
        } else if (allowCustomValue && query.trim()) {
          e.preventDefault();
          setValue(query.trim() as T);
          setOpen(false);
        }
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          dismiss('escape');
        }
        break;
    }
  };

  const hasError = Boolean(error);
  const activeId =
    open && filtered[highlighted] ? `${autoId}-opt-${highlighted}` : undefined;

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      className={`fg-select-root ${className}`.trim()}
      style={style}
      {...rest}
    >
      <GlassFieldWrapper
        label={label}
        labelId={labelId}
        htmlFor={inputId}
        helperText={helperText}
        error={error}
        descriptionId={descId}
        errorId={errId}
        required={required}
        disabled={disabled}
        fullWidth={fullWidth}
      >
        <GlassSurface
          variant={variant}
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
          hoverOverlay={hoverOverlay}
          clickAnimation={clickAnimation}
          elevation="sm"
          disabled={disabled}
          className={`fg-input-shell fg-input-shell--${size}`}
        >
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            role="combobox"
            autoComplete="off"
            value={query}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? listboxId : undefined}
            aria-activedescendant={activeId}
            aria-label={label === undefined ? (ariaLabel ?? 'Combobox') : ariaLabel}
            aria-invalid={hasError || undefined}
            aria-describedby={
              hasError ? errId : helperText !== undefined ? descId : undefined
            }
            className="fg-native-input"
            onFocus={() => {
              if (!disabled) setOpen(true);
            }}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              onInputChange?.(next);
              setHighlighted(0);
              setOpen(true);
              if (allowCustomValue) {
                setValue((next || undefined) as T | undefined);
              }
            }}
            onKeyDown={handleKeyDown}
          />

          {clearable && query.length > 0 && !disabled && (
            <button
              type="button"
              className="fg-field-btn"
              aria-label="Clear selection"
              onClick={() => {
                setQuery('');
                setValue(undefined);
                onInputChange?.('');
                inputRef.current?.focus();
              }}
            >
              <ClearIcon />
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            className="fg-field-btn fg-combobox__toggle"
            aria-label="Toggle options"
            disabled={disabled}
            onClick={() => {
              setOpen((prev) => !prev);
              inputRef.current?.focus();
            }}
          >
            <ChevronDownIcon />
          </button>
        </GlassSurface>

        {open && (
          <GlassPanel
            variant="dark"
            mode={mode}
            backdropSrc={backdropSrc}
            padding="sm"
            radius={16}
            elevation="floating"
            className="fg-popup"
          >
            <div
              id={listboxId}
              role="listbox"
              aria-labelledby={label !== undefined ? labelId : undefined}
              aria-label={label === undefined ? (ariaLabel ?? 'Suggestions') : undefined}
              className="fg-popup__list"
            >
              {filtered.length === 0 ? (
                <div className="fg-popup__empty">{emptyText}</div>
              ) : (
                filtered.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      id={`${autoId}-opt-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={opt.disabled || undefined}
                      data-highlighted={idx === highlighted ? 'true' : 'false'}
                      className="fg-popup__option"
                      onMouseEnter={() => setHighlighted(idx)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => commitOption(idx)}
                    >
                      <span>{opt.label}</span>
                      {isSelected && <CheckIcon />}
                    </button>
                  );
                })
              )}
            </div>
          </GlassPanel>
        )}
      </GlassFieldWrapper>

      {name !== undefined && (
        <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />
      )}
    </div>
  );
}

/**
 * Accessible ARIA combobox with live option filtering, keyboard navigation,
 * and optional custom value creation.
 */
export const GlassCombobox = /* @__PURE__ */ forwardRef(GlassComboboxInner) as <
  T extends string = string,
>(
  props: GlassComboboxProps<T> & {
    ref?: React.ForwardedRef<HTMLDivElement>;
  }
) => React.ReactElement;
