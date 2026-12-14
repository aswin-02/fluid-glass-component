import { forwardRef, useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { GlassPanel, GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { ClearIcon, ClockIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import { useDismissablePopup } from '../shared/useDismissablePopup';
import type { GlassTimePickerProps } from './types';
import './GlassTimePicker.css';

function parseTime(value?: string): { hour: number; minute: number; second: number } | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const hour = Math.min(23, Math.max(0, Number(match[1])));
  const minute = Math.min(59, Math.max(0, Number(match[2])));
  const second = match[3] ? Math.min(59, Math.max(0, Number(match[3]))) : 0;
  return { hour, minute, second };
}

function formatTimeString(
  hour: number,
  minute: number,
  second: number,
  showSeconds: boolean
): string {
  const base = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  return showSeconds ? `${base}:${String(second).padStart(2, '0')}` : base;
}

function formatDisplayTime(value: string, use12Hour: boolean, showSeconds: boolean): string {
  const parsed = parseTime(value);
  if (!parsed) return value;
  if (!use12Hour) {
    return formatTimeString(parsed.hour, parsed.minute, parsed.second, showSeconds);
  }
  const period = parsed.hour >= 12 ? 'PM' : 'AM';
  const h12 = parsed.hour % 12 === 0 ? 12 : parsed.hour % 12;
  const base = `${h12}:${String(parsed.minute).padStart(2, '0')}`;
  return `${showSeconds ? `${base}:${String(parsed.second).padStart(2, '0')}` : base} ${period}`;
}

function TimeColumn<T extends number | string>({
  title,
  options,
  selected,
  optionLabel,
  onSelect,
}: {
  title: string;
  options: readonly T[];
  selected: T;
  optionLabel?: (option: T, text: string) => string;
  onSelect: (option: T) => void;
}) {
  const optionsRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const list = optionsRef.current;
    const button = selectedRef.current;
    if (!list || !button || !list.clientHeight) return;

    const top = button.offsetTop;
    const bottom = top + button.offsetHeight;
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = top - (list.clientHeight - button.offsetHeight) / 2;
    }
  }, [options.length, selected]);

  return (
    <div className="fg-time__col" role="group" aria-label={title}>
      <span className="fg-time__col-head" aria-hidden="true">{title}</span>
      <div ref={optionsRef} className="fg-time__options">
        {options.map((option) => {
          const active = option === selected;
          const text = String(option).padStart(2, '0');
          return (
            <button
              key={option}
              ref={active ? selectedRef : undefined}
              type="button"
              aria-label={optionLabel?.(option, text)}
              aria-pressed={active}
              className="fg-time__cell"
              onClick={() => onSelect(option)}
            >
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Fluid Glass time picker with scrollable Hour / Minute (/ Second) columns,
 * optional 12-hour AM/PM mode, Now shortcut, and clear support.
 */
export const GlassTimePicker = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassTimePickerProps
>(function GlassTimePicker(
  {
    value: controlledValue,
    defaultValue,
    onChange,
    use12Hour = false,
    showSeconds = false,
    minuteStep = 5,
    placeholder = 'Select time…',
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
  },
  ref
) {
  const autoId = useId();
  const triggerId = `${autoId}-time`;
  const labelId = `${autoId}-label`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const [value, setValue] = useControllableState<string | undefined>({
    value: controlledValue,
    defaultValue,
    onChange,
  });
  const [open, setOpen] = useState(false);

  const dismiss = useCallback((reason: 'escape' | 'outside') => {
    setOpen(false);
    if (reason === 'escape') {
      triggerRef.current?.focus();
    }
  }, []);

  useDismissablePopup({ open, containerRef, onDismiss: dismiss });

  const parsed = parseTime(value) ?? { hour: 9, minute: 0, second: 0 };
  const safeStep = Math.max(1, Math.min(30, Math.floor(minuteStep)));
  const minutes = Array.from(
    { length: Math.ceil(60 / safeStep) },
    (_, i) => i * safeStep
  ).filter((m) => m < 60);
  const hours = use12Hour
    ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    : Array.from({ length: 24 }, (_, i) => i);
  const seconds = Array.from({ length: 12 }, (_, i) => i * 5);

  const activePeriod = parsed.hour >= 12 ? 'PM' : 'AM';
  const activeHour12 = parsed.hour % 12 === 0 ? 12 : parsed.hour % 12;

  const updateParts = (nextHour: number, nextMin: number, nextSec: number) => {
    setValue(formatTimeString(nextHour, nextMin, nextSec, showSeconds));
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
          className={`fg-input-shell fg-input-shell--${size}`}
        >
          <button
            ref={triggerRef}
            id={triggerId}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-labelledby={label !== undefined ? labelId : undefined}
            aria-label={label === undefined ? (ariaLabel ?? 'Time picker') : ariaLabel}
            aria-invalid={hasError || undefined}
            className="fg-select__trigger"
            onClick={() => setOpen((prev) => !prev)}
          >
            <span className={value ? 'fg-select__value' : 'fg-select__value fg-select__placeholder'}>
              {value ? formatDisplayTime(value, use12Hour, showSeconds) : placeholder}
            </span>
          </button>

          {clearable && value && !disabled && (
            <button
              type="button"
              className="fg-field-btn"
              aria-label="Clear time"
              onClick={() => {
                setValue(undefined);
                triggerRef.current?.focus();
              }}
            >
              <ClearIcon />
            </button>
          )}

          <span className="fg-field-icon">
            <ClockIcon />
          </span>
        </GlassSurface>

        {open && (
          <GlassPanel
            role="dialog"
            aria-label="Choose time"
            variant="dark"
            mode={mode}
            backdropSrc={backdropSrc}
            padding="sm"
            radius={18}
            elevation="floating"
            gap={10}
            className="fg-popup fg-time__popover"
          >
            <div className="fg-time__columns">
              <TimeColumn
                title="Hour"
                options={hours}
                selected={use12Hour ? activeHour12 : parsed.hour}
                optionLabel={(hour) => `Hour ${hour}`}
                onSelect={(hour) => {
                  const resolved = use12Hour
                    ? (hour % 12) + (activePeriod === 'PM' ? 12 : 0)
                    : hour;
                  updateParts(resolved, parsed.minute, parsed.second);
                }}
              />
              <TimeColumn
                title="Minute"
                options={minutes}
                selected={parsed.minute}
                optionLabel={(_, text) => `Minute ${text}`}
                onSelect={(minute) => updateParts(parsed.hour, minute, parsed.second)}
              />
              {showSeconds && (
                <TimeColumn
                  title="Second"
                  options={seconds}
                  selected={parsed.second}
                  optionLabel={(_, text) => `Second ${text}`}
                  onSelect={(second) => updateParts(parsed.hour, parsed.minute, second)}
                />
              )}
              {use12Hour && (
                <TimeColumn
                  title="AM/PM"
                  options={['AM', 'PM'] as const}
                  selected={activePeriod}
                  onSelect={(period) => {
                    const nextHour = (parsed.hour % 12) + (period === 'PM' ? 12 : 0);
                    updateParts(nextHour, parsed.minute, parsed.second);
                  }}
                />
              )}
            </div>

            <div className="fg-popup__footer">
              <button
                type="button"
                className="fg-popup__action"
                onClick={() => {
                  const now = new Date();
                  updateParts(now.getHours(), now.getMinutes(), now.getSeconds());
                }}
              >
                Now
              </button>
              <button
                type="button"
                className="fg-popup__action fg-popup__action--primary"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                Done
              </button>
            </div>
          </GlassPanel>
        )}
      </GlassFieldWrapper>

      {name !== undefined && (
        <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />
      )}
    </div>
  );
});
