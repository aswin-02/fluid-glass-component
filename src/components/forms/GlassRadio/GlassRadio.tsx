import { createContext, forwardRef, useContext, useId } from 'react';
import { GlassSurface } from '../../../foundations';
import type { GlassVariant } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import type { GlassFormSize } from '../shared/types';
import { useControllableState } from '../shared/useControllableState';
import type { GlassRadioGroupProps, GlassRadioProps } from './types';
import './GlassRadio.css';

interface GlassRadioContextValue {
  name: string;
  value: string | undefined;
  onSelect: (next: string) => void;
  disabled: boolean;
  size: GlassFormSize;
  variant: GlassVariant;
}

const GlassRadioContext = /* @__PURE__ */ createContext<GlassRadioContextValue | null>(null);

/**
 * Accessible Fluid Glass radio group coordinating selection, name, layout, and errors.
 */
export const GlassRadioGroup = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassRadioGroupProps
>(function GlassRadioGroup(
  {
    value: controlledValue,
    defaultValue = '',
    onChange,
    name: providedName,
    label,
    helperText,
    error,
    orientation = 'vertical',
    disabled = false,
    required = false,
    size = 'md',
    variant = 'dark',
    className = '',
    children,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const groupName = providedName ?? `${autoId}-radio`;
  const labelId = `${autoId}-label`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;

  const [value, setValue] = useControllableState<string>({
    value: controlledValue,
    defaultValue,
    onChange,
  });

  return (
    <GlassRadioContext.Provider
      value={{
        name: groupName,
        value,
        onSelect: setValue,
        disabled,
        size,
        variant,
      }}
    >
      <GlassFieldWrapper
        label={label}
        labelId={labelId}
        helperText={helperText}
        error={error}
        descriptionId={descId}
        errorId={errId}
        required={required}
        disabled={disabled}
        className={className}
      >
        <div
          ref={ref}
          role="radiogroup"
          aria-labelledby={label !== undefined ? labelId : undefined}
          aria-describedby={error ? errId : helperText !== undefined ? descId : undefined}
          aria-required={required || undefined}
          className={`fg-radio-group fg-radio-group--${orientation}`}
          {...rest}
        >
          {children}
        </div>
      </GlassFieldWrapper>
    </GlassRadioContext.Provider>
  );
});

/**
 * Fluid Glass radio button with optical concentric lens dot.
 */
export const GlassRadio = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  GlassRadioProps
>(function GlassRadio(
  {
    value,
    checked: controlledChecked,
    defaultChecked = false,
    onChange,
    name: providedName,
    label,
    description,
    size: providedSize,
    variant: providedVariant,
    activeVariant = 'tinted',
    mode,
    backdropSrc,
    blur,
    refraction,
    dispersion,
    specular,
    magnification,
    tintColor,
    tintOpacity,
    hoverOverlay = true,
    clickAnimation = true,
    disabled: providedDisabled,
    id: providedId,
    className = '',
    style,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref
) {
  const ctx = useContext(GlassRadioContext);
  const autoId = useId();
  const inputId = providedId ?? `${autoId}-radio`;
  const descId = `${autoId}-desc`;

  const [standaloneChecked, setStandaloneChecked] = useControllableState<boolean>({
    value: controlledChecked,
    defaultValue: defaultChecked,
  });

  const inGroup = ctx !== null && value !== undefined;
  const isChecked = inGroup ? ctx.value === value : standaloneChecked;
  const isDisabled = Boolean(providedDisabled ?? ctx?.disabled);
  const size = providedSize ?? ctx?.size ?? 'md';
  const variant = providedVariant ?? ctx?.variant ?? 'dark';
  const name = providedName ?? ctx?.name;

  return (
    <div
      data-checked={isChecked ? 'true' : 'false'}
      data-disabled={isDisabled ? 'true' : 'false'}
      className={[
        'fg-choice-wrap',
        `fg-choice-wrap--${size}`,
        isDisabled ? 'fg-choice-wrap--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      <label htmlFor={inputId} className="fg-choice">
        <input
          ref={ref}
          id={inputId}
          type="radio"
          name={name}
          value={value}
          checked={isChecked}
          disabled={isDisabled}
          aria-describedby={
            [ariaDescribedBy, description !== undefined ? descId : undefined]
              .filter(Boolean)
              .join(' ') || undefined
          }
          className="fg-sr-input"
          onChange={(event) => {
            if (inGroup && value !== undefined) {
              ctx.onSelect(value);
            } else {
              setStandaloneChecked(event.target.checked);
            }
            onChange?.(event.target.checked, event);
          }}
          {...rest}
        />

        <GlassSurface
          aria-hidden="true"
          variant={isChecked ? activeVariant : variant}
          mode={mode}
          backdropSrc={backdropSrc}
          radius="pill"
          blur={blur}
          refraction={refraction}
          dispersion={dispersion}
          specular={specular}
          magnification={magnification}
          tintColor={tintColor}
          tintOpacity={tintOpacity}
          hoverOverlay={hoverOverlay && !isDisabled}
          clickAnimation={clickAnimation && !isDisabled}
          elevation="sm"
          className={`fg-radio__ring ${isChecked ? 'fg-radio__ring--active' : ''}`}
        >
          <span className="fg-radio__dot" />
        </GlassSurface>

        {(label !== undefined || description !== undefined) && (
          <span className="fg-choice__text">
            {label !== undefined && (
              <span className="fg-choice__label">{label}</span>
            )}
            {description !== undefined && (
              <span id={descId} className="fg-choice__desc">
                {description}
              </span>
            )}
          </span>
        )}
      </label>
    </div>
  );
});
