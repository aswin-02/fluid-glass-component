import {
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { GlassPanel, GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { CheckIcon, ChevronDownIcon, ClearIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import { useDismissablePopup } from '../shared/useDismissablePopup';
import type { GlassSelectProps } from './types';
import './GlassSelect.css';

function GlassSelectInner<T extends string = string>(
  {
    options,
    value: controlledValue,
    defaultValue,
    onChange,
    placeholder = 'Select an option…',
    clearable = false,
    open: controlledOpen,
    onOpenChange,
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
  }: GlassSelectProps<T>,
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
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const highlightedRef = useRef<HTMLButtonElement | null>(null);

  const [value, setValue] = useControllableState<T | undefined>({
    value: controlledValue,
    defaultValue,
    onChange,
  });

  const [open, setOpen] = useControllableState<boolean>({
    value: controlledOpen,
    defaultValue: false,
    onChange: onOpenChange,
  });

  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [showRequiredError, setShowRequiredError] = useState(false);

  const dismiss = useCallback(
    (reason: 'escape' | 'outside') => {
      setOpen(false);
      if (reason === 'escape') {
        triggerRef.current?.focus();
      }
    },
    [setOpen]
  );

  useDismissablePopup({ open, containerRef, onDismiss: dismiss });

  const selectedOption = options.find((opt) => opt.value === value);
  const enabledIndices = options
    .map((opt, idx) => (!opt.disabled ? idx : -1))
    .filter((idx) => idx >= 0);
  const activeIndex = enabledIndices.includes(highlightedIndex)
    ? highlightedIndex
    : enabledIndices[0];
  const optionId = (index: number) => `${listboxId}-option-${index}`;

  useLayoutEffect(() => {
    if (open && !disabled) listboxRef.current?.focus({ preventScroll: true });
  }, [open, disabled]);

  useLayoutEffect(() => {
    const listbox = listboxRef.current;
    const item = highlightedRef.current;
    if (!listbox || !item) return;
    if (item.offsetTop < listbox.scrollTop) {
      listbox.scrollTop = item.offsetTop;
    } else if (item.offsetTop + item.offsetHeight > listbox.scrollTop + listbox.clientHeight) {
      listbox.scrollTop = item.offsetTop + item.offsetHeight - listbox.clientHeight;
    }
  }, [open, activeIndex]);

  const openMenu = (targetIndex?: number) => {
    if (disabled) return;
    const selectedIdx = options.findIndex(
      (opt) => opt.value === value && !opt.disabled
    );
    const fallback = enabledIndices[0] ?? 0;
    setHighlightedIndex(targetIndex ?? (selectedIdx >= 0 ? selectedIdx : fallback));
    setOpen(true);
  };

  const selectIndex = (index: number) => {
    const opt = options[index];
    if (!opt || opt.disabled) return;
    setValue(opt.value);
    setShowRequiredError(false);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveHighlight = (delta: number) => {
    if (activeIndex === undefined) return;
    const pos = enabledIndices.indexOf(activeIndex);
    const nextPos = (pos + delta + enabledIndices.length) % enabledIndices.length;
    setHighlightedIndex(enabledIndices[nextPos]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) openMenu(enabledIndices[0]);
        else moveHighlight(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) openMenu(enabledIndices[enabledIndices.length - 1]);
        else moveHighlight(-1);
        break;
      case 'Home':
        if (open && enabledIndices.length > 0) {
          e.preventDefault();
          setHighlightedIndex(enabledIndices[0]);
        }
        break;
      case 'End':
        if (open && enabledIndices.length > 0) {
          e.preventDefault();
          setHighlightedIndex(enabledIndices[enabledIndices.length - 1]);
        }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!open) openMenu();
        else if (activeIndex !== undefined) selectIndex(activeIndex);
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          dismiss('escape');
        }
        break;
    }
  };

  const resolvedError = error || (required && showRequiredError && !selectedOption?.value
    ? 'Select an option.'
    : undefined);
  const hasError = Boolean(resolvedError);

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
        error={resolvedError}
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
          className={`fg-input-shell fg-input-shell--${size} fg-select`}
        >
          <button
            ref={triggerRef}
            id={triggerId}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listboxId : undefined}
            aria-labelledby={label !== undefined ? labelId : undefined}
            aria-label={label === undefined ? (ariaLabel ?? 'Select option') : ariaLabel}
            aria-invalid={hasError || undefined}
            aria-describedby={
              hasError ? errId : helperText !== undefined ? descId : undefined
            }
            className="fg-select__trigger"
            onClick={() => (open ? setOpen(false) : openMenu())}
            onKeyDown={handleKeyDown}
          >
            <span
              className={`fg-select__value ${
                !selectedOption ? 'fg-select__placeholder' : ''
              }`.trim()}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </button>

          {clearable && selectedOption && !disabled && (
            <button
              type="button"
              className="fg-field-btn"
              aria-label="Clear selection"
              onClick={() => {
                setValue(undefined);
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
            className="fg-popup"
          >
            <div
              ref={listboxRef}
              id={listboxId}
              role="listbox"
              tabIndex={-1}
              aria-activedescendant={activeIndex === undefined ? undefined : optionId(activeIndex)}
              aria-labelledby={label !== undefined ? labelId : undefined}
              aria-label={label === undefined ? (ariaLabel ?? 'Options') : undefined}
              className="fg-popup__list fg-select__list"
              onKeyDown={handleKeyDown}
              onBlur={(event) => {
                if (event.relatedTarget && !containerRef.current?.contains(event.relatedTarget)) {
                  setOpen(false);
                }
              }}
            >
              {options.length === 0 ? (
                <div className="fg-popup__empty">No options available</div>
              ) : (
                options.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      ref={idx === activeIndex ? highlightedRef : undefined}
                      id={optionId(idx)}
                      key={opt.value}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={isSelected}
                      aria-disabled={opt.disabled || undefined}
                      data-highlighted={idx === activeIndex ? 'true' : 'false'}
                      className="fg-popup__option"
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => { if (!opt.disabled) setHighlightedIndex(idx); }}
                      onClick={() => selectIndex(idx)}
                    >
                      <span className="fg-select__opt-body">
                        {opt.icon && <span className="fg-field-icon">{opt.icon}</span>}
                        <span className="fg-select__opt-text">
                          <span>{opt.label}</span>
                          {opt.description && (
                            <span className="fg-select__opt-desc">
                              {opt.description}
                            </span>
                          )}
                        </span>
                      </span>
                      {isSelected && <CheckIcon />}
                    </button>
                  );
                })
              )}
            </div>
          </GlassPanel>
        )}
      </GlassFieldWrapper>

      {required ? (
        // Keep native form validation while the visible button handles focus and feedback.
        <select
          className="fg-sr-input"
          name={name}
          tabIndex={-1}
          aria-hidden="true"
          required
          disabled={disabled}
          value={selectedOption?.value ?? ''}
          onChange={() => {}}
          onInvalid={(event) => {
            event.preventDefault();
            setShowRequiredError(true);
            triggerRef.current?.focus();
          }}
        >
          <option value="" />
          {selectedOption?.value && <option value={selectedOption.value}>{selectedOption.value}</option>}
        </select>
      ) : name !== undefined && (
        <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />
      )}
    </div>
  );
}

/**
 * Accessible Fluid Glass select dropdown with listbox keyboard navigation,
 * custom glass panel popover, and optional clear button.
 */
export const GlassSelect = /* @__PURE__ */ forwardRef(GlassSelectInner) as <
  T extends string = string,
>(
  props: GlassSelectProps<T> & {
    ref?: React.ForwardedRef<HTMLDivElement>;
  }
) => React.ReactElement;
