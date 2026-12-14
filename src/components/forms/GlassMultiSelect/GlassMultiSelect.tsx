import { forwardRef, useCallback, useId, useRef, useState } from 'react';
import { GlassPanel, GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { CheckIcon, ChevronDownIcon, ClearIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import { useDismissablePopup } from '../shared/useDismissablePopup';
import type { GlassMultiSelectProps } from './types';
import './GlassMultiSelect.css';

function GlassMultiSelectInner<T extends string = string>(
  {
    options,
    value: controlledValue,
    defaultValue = [],
    onChange,
    placeholder = 'Select items…',
    maxTags = 3,
    searchable = true,
    clearable = true,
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
  }: GlassMultiSelectProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
  const autoId = useId();
  const triggerId = `${autoId}-trigger`;
  const labelId = `${autoId}-label`;
  const listboxId = `${autoId}-listbox`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const [values, setValues] = useControllableState<T[]>({
    value: controlledValue,
    defaultValue,
    onChange,
  });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const dismiss = useCallback((reason: 'escape' | 'outside') => {
    setOpen(false);
    setQuery('');
    if (reason === 'escape') {
      triggerRef.current?.focus();
    }
  }, []);

  useDismissablePopup({ open, containerRef, onDismiss: dismiss });

  const selectedOptions = values
    .map((val) => options.find((opt) => opt.value === val))
    .filter((opt): opt is NonNullable<typeof opt> => Boolean(opt));

  const visibleTags = selectedOptions.slice(0, maxTags);
  const overflowCount = Math.max(0, selectedOptions.length - visibleTags.length);

  const filteredOptions = options.filter((opt) => {
    if (!query.trim()) return true;
    const labelStr = typeof opt.label === 'string' ? opt.label : opt.value;
    return labelStr.toLowerCase().includes(query.trim().toLowerCase());
  });

  const toggleValue = (val: T) => {
    if (values.includes(val)) {
      setValues(values.filter((v) => v !== val));
    } else {
      setValues([...values, val]);
    }
  };

  const hasError = Boolean(error);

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
        htmlFor={triggerId}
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
          className={`fg-input-shell fg-input-shell--${size} fg-multiselect`}
        >
          <div className="fg-multiselect__tags">
            {visibleTags.map((opt) => (
              <span key={opt.value} className="fg-multiselect__chip">
                <span>{opt.label}</span>
                {!disabled && (
                  <button
                    type="button"
                    className="fg-multiselect__chip-remove"
                    aria-label={`Remove ${typeof opt.label === 'string' ? opt.label : opt.value}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setValues(values.filter((v) => v !== opt.value));
                    }}
                  >
                    <ClearIcon width={11} height={11} />
                  </button>
                )}
              </span>
            ))}
            {overflowCount > 0 && (
              <span className="fg-multiselect__chip fg-multiselect__chip--count">
                +{overflowCount}
              </span>
            )}
            <button
              ref={triggerRef}
              id={triggerId}
              type="button"
              disabled={disabled}
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={open ? listboxId : undefined}
              aria-labelledby={label !== undefined ? labelId : undefined}
              aria-label={label === undefined ? (ariaLabel ?? 'Multi select') : ariaLabel}
              aria-invalid={hasError || undefined}
              className="fg-multiselect__trigger"
              onClick={() => setOpen((prev) => !prev)}
            >
              {selectedOptions.length === 0 ? (
                <span className="fg-select__placeholder">{placeholder}</span>
              ) : (
                <span className="fg-sr-only">
                  {selectedOptions.length} selected
                </span>
              )}
            </button>
          </div>

          {clearable && values.length > 0 && !disabled && (
            <button
              type="button"
              className="fg-field-btn"
              aria-label="Clear all selections"
              onClick={() => {
                setValues([]);
                triggerRef.current?.focus();
              }}
            >
              <ClearIcon />
            </button>
          )}

          <span
            className={`fg-field-icon fg-select__chevron ${
              open ? 'fg-select__chevron--open' : ''
            }`.trim()}
          >
            <ChevronDownIcon />
          </span>
        </GlassSurface>

        {open && (
          <GlassPanel
            variant="dark"
            mode={mode}
            backdropSrc={backdropSrc}
            padding="sm"
            radius={16}
            elevation="floating"
            gap={8}
            className="fg-popup"
          >
            {searchable && (
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter options…"
                aria-label="Filter options"
                className="fg-multiselect__filter"
              />
            )}
            <div
              id={listboxId}
              role="listbox"
              aria-multiselectable="true"
              aria-labelledby={label !== undefined ? labelId : undefined}
              aria-label={label === undefined ? (ariaLabel ?? 'Options') : undefined}
              className="fg-popup__list"
            >
              {filteredOptions.length === 0 ? (
                <div className="fg-popup__empty">No matching options</div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = values.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={opt.disabled || undefined}
                      className="fg-popup__option"
                      onClick={() => {
                        if (!opt.disabled) toggleValue(opt.value);
                      }}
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
        <input type="hidden" name={name} value={values.join(',')} disabled={disabled} />
      )}
    </div>
  );
}

/**
 * Fluid Glass multi-select control with removable glass tag chips,
 * filterable dropdown listbox, and overflow counter.
 */
export const GlassMultiSelect = /* @__PURE__ */ forwardRef(GlassMultiSelectInner) as <
  T extends string = string,
>(
  props: GlassMultiSelectProps<T> & {
    ref?: React.ForwardedRef<HTMLDivElement>;
  }
) => React.ReactElement;
