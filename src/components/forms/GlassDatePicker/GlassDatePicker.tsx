import { forwardRef, useCallback, useId, useRef, useState } from 'react';
import { GlassPanel, GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClearIcon,
} from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import { useDismissablePopup } from '../shared/useDismissablePopup';
import type { GlassDatePickerProps } from './types';
import './GlassDatePicker.css';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const YEARS_PER_PAGE = 24;
const LAST_YEAR = 9999;
type CalendarView = 'days' | 'months' | 'years';

function toIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseIsoDate(iso?: string): { year: number; month: number; day: number } | null {
  if (!iso) return null;
  const match = /^(\d{4})-(0[1-9]|1[0-2])-(\d{2})$/.exec(iso);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

function calendarDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
}

function yearPageStart(year: number): number {
  return Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;
}

function defaultFormatDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return iso;
  return `${MONTHS[parsed.month].slice(0, 3)} ${parsed.day}, ${parsed.year}`;
}

/**
 * Fluid Glass calendar date picker emitting `YYYY-MM-DD` strings with
 * day, month, and year navigation, min/max bounds, Today shortcut, and clear support.
 */
export const GlassDatePicker = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassDatePickerProps
>(function GlassDatePicker(
  {
    value: controlledValue,
    defaultValue,
    onChange,
    minDate,
    maxDate,
    isDateDisabled,
    formatDisplay = defaultFormatDate,
    placeholder = 'Select date…',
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
  const triggerId = `${autoId}-date`;
  const labelId = `${autoId}-label`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;
  const chooserId = `${autoId}-calendar-chooser`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const monthButtonRef = useRef<HTMLButtonElement | null>(null);
  const yearButtonRef = useRef<HTMLButtonElement | null>(null);

  const [value, setValue] = useControllableState<string | undefined>({
    value: controlledValue,
    defaultValue,
    onChange,
  });
  const [open, setOpen] = useState(false);
  const [calendarView, setCalendarView] = useState<CalendarView>('days');
  const [yearPage, setYearPage] = useState(0);

  const today = new Date();
  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());
  const initialParsed = parseIsoDate(value);
  const [monthIndex, setMonthIndex] = useState(
    (initialParsed?.year ?? today.getFullYear()) * 12 + (initialParsed?.month ?? today.getMonth())
  );
  const min = parseIsoDate(minDate);
  const max = parseIsoDate(maxDate);
  const firstMonth = min ? min.year * 12 + min.month : 0;
  const lastMonth = max ? max.year * 12 + max.month : LAST_YEAR * 12 + 11;
  const clampMonth = (index: number) => Math.min(Math.max(index, firstMonth), lastMonth);
  const visibleMonth = clampMonth(monthIndex);
  const viewYear = Math.floor(visibleMonth / 12);
  const viewMonth = visibleMonth % 12;
  const firstYear = Math.floor(firstMonth / 12);
  const lastYear = Math.floor(lastMonth / 12);
  const visibleYearPage = Math.min(Math.max(yearPage, yearPageStart(firstYear)), yearPageStart(lastYear));

  const dismiss = useCallback((reason: 'escape' | 'outside') => {
    if (reason === 'escape' && calendarView !== 'days') {
      setCalendarView('days');
      (calendarView === 'months' ? monthButtonRef : yearButtonRef).current?.focus();
      return;
    }
    setOpen(false);
    if (reason === 'escape') {
      triggerRef.current?.focus();
    }
  }, [calendarView]);

  useDismissablePopup({ open, containerRef, onDismiss: dismiss });

  const period = calendarView === 'days' ? 'month' : calendarView === 'months' ? 'year' : 'years';
  const canNavigate = (direction: -1 | 1) => {
    if (firstMonth > lastMonth) return false;
    if (calendarView === 'years') {
      return direction < 0 ? visibleYearPage > firstYear : visibleYearPage + YEARS_PER_PAGE <= lastYear;
    }
    if (calendarView === 'months') {
      return direction < 0 ? viewYear > firstYear : viewYear < lastYear;
    }
    return direction < 0 ? visibleMonth > firstMonth : visibleMonth < lastMonth;
  };
  const navigate = (direction: -1 | 1) => {
    if (calendarView === 'years') {
      setYearPage(visibleYearPage + direction * YEARS_PER_PAGE);
    } else {
      const step = calendarView === 'months' ? 12 : 1;
      setMonthIndex(clampMonth(visibleMonth + direction * step));
    }
  };

  const firstWeekday = calendarDate(viewYear, viewMonth, 1).getUTCDay();
  const daysInMonth = calendarDate(viewYear, viewMonth + 1, 0).getUTCDate();
  const cells: Array<number | null> = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, idx) => idx + 1),
  ];

  const isDisabledDay = (iso: string) =>
    Boolean(
      (minDate && iso < minDate) ||
        (maxDate && iso > maxDate) ||
        isDateDisabled?.(iso)
    );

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
            aria-label={label === undefined ? (ariaLabel ?? 'Date picker') : ariaLabel}
            aria-invalid={hasError || undefined}
            className="fg-select__trigger"
            onClick={() => {
              if (!open) {
                setCalendarView('days');
                const parsed = parseIsoDate(value);
                if (parsed) {
                  setMonthIndex(parsed.year * 12 + parsed.month);
                }
              }
              setOpen((prev) => !prev);
            }}
          >
            <span className={value ? 'fg-select__value' : 'fg-select__value fg-select__placeholder'}>
              {value ? formatDisplay(value) : placeholder}
            </span>
          </button>

          {clearable && value && !disabled && (
            <button
              type="button"
              className="fg-field-btn"
              aria-label="Clear date"
              onClick={() => {
                setValue(undefined);
                triggerRef.current?.focus();
              }}
            >
              <ClearIcon />
            </button>
          )}

          <span className="fg-field-icon">
            <CalendarIcon />
          </span>
        </GlassSurface>

        {open && (
          <GlassPanel
            role="dialog"
            aria-label="Choose date"
            variant="dark"
            mode={mode}
            backdropSrc={backdropSrc}
            padding="md"
            radius={18}
            elevation="floating"
            gap={10}
            className="fg-popup fg-date__popover"
          >
            <div className="fg-date__nav">
              <button
                type="button"
                className="fg-field-btn"
                aria-label={`Previous ${period}`}
                disabled={!canNavigate(-1)}
                onClick={() => navigate(-1)}
              >
                <ChevronLeftIcon />
              </button>
              <div className="fg-date__period">
                <button
                  ref={monthButtonRef}
                  type="button"
                  className="fg-date__period-button"
                  aria-label={`Choose month, ${MONTHS[viewMonth]}`}
                  aria-expanded={calendarView === 'months'}
                  aria-controls={calendarView === 'months' ? chooserId : undefined}
                  onClick={() => setCalendarView(calendarView === 'months' ? 'days' : 'months')}
                >
                  {MONTHS[viewMonth]}
                </button>
                <button
                  ref={yearButtonRef}
                  type="button"
                  className="fg-date__period-button"
                  aria-label={`Choose year, ${viewYear}`}
                  aria-expanded={calendarView === 'years'}
                  aria-controls={calendarView === 'years' ? chooserId : undefined}
                  onClick={() => {
                    setYearPage(yearPageStart(viewYear));
                    setCalendarView(calendarView === 'years' ? 'days' : 'years');
                  }}
                >
                  {viewYear}
                </button>
              </div>
              <button
                type="button"
                className="fg-field-btn"
                aria-label={`Next ${period}`}
                disabled={!canNavigate(1)}
                onClick={() => navigate(1)}
              >
                <ChevronRightIcon />
              </button>
            </div>

            {calendarView === 'years' && (
              <div
                id={chooserId}
                className="fg-date__choices fg-date__choices--years"
                role="group"
                aria-label="Years"
              >
                {Array.from({ length: YEARS_PER_PAGE }, (_, offset) => visibleYearPage + offset)
                  .filter((year) => year >= firstYear && year <= lastYear)
                  .map((year) => (
                    <button
                      key={year}
                      type="button"
                      className="fg-date__option"
                      aria-pressed={year === viewYear}
                      onClick={() => {
                        setMonthIndex(clampMonth(year * 12 + viewMonth));
                        setCalendarView('months');
                        monthButtonRef.current?.focus();
                      }}
                    >
                      {year}
                    </button>
                  ))}
              </div>
            )}

            {calendarView === 'months' && (
              <div id={chooserId} className="fg-date__choices" role="group" aria-label={`Months in ${viewYear}`}>
                {MONTHS.map((month, index) => {
                  const candidate = viewYear * 12 + index;
                  return (
                    <button
                      key={month}
                      type="button"
                      className="fg-date__option"
                      aria-pressed={index === viewMonth}
                      disabled={candidate < firstMonth || candidate > lastMonth}
                      onClick={() => {
                        setMonthIndex(candidate);
                        setCalendarView('days');
                        monthButtonRef.current?.focus();
                      }}
                    >
                      {month}
                    </button>
                  );
                })}
              </div>
            )}

            {calendarView === 'days' && (
              <div className="fg-date__grid" role="grid" aria-label={`${MONTHS[viewMonth]} ${viewYear}`}>
                {WEEKDAYS.map((day) => (
                  <span key={day} className="fg-date__weekday" aria-hidden="true">
                    {day}
                  </span>
                ))}
                {cells.map((day, idx) => {
                  if (day === null) {
                    return <span key={`empty-${idx}`} />;
                  }
                  const iso = toIsoDate(viewYear, viewMonth, day);
                  const selected = iso === value;
                  const isToday = iso === todayIso;
                  const dayDisabled = isDisabledDay(iso);

                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={dayDisabled}
                      aria-label={`${MONTHS[viewMonth]} ${day}, ${viewYear}`}
                      aria-pressed={selected}
                      className={[
                        'fg-date__day',
                        selected ? 'fg-date__day--selected' : '',
                        isToday ? 'fg-date__day--today' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => {
                        setValue(iso);
                        setOpen(false);
                        triggerRef.current?.focus();
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="fg-popup__footer">
              <button
                type="button"
                className="fg-popup__action"
                disabled={isDisabledDay(todayIso)}
                onClick={() => {
                  setValue(todayIso);
                  setMonthIndex(today.getFullYear() * 12 + today.getMonth());
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                Today
              </button>
              {clearable && (
                <button
                  type="button"
                  className="fg-popup__action"
                  onClick={() => {
                    setValue(undefined);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                >
                  Clear
                </button>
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
});
