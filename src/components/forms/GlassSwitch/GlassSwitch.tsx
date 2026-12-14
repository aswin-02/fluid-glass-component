import { forwardRef, useId } from 'react';
import { GlassLens, GlassSurface } from '../../../foundations';
import { useControllableState } from '../shared/useControllableState';
import type { GlassSwitchProps } from './types';
import '../shared/forms.css';
import './GlassSwitch.css';

/**
 * Fluid Glass toggle switch with a pill GlassSurface track and gliding GlassLens thumb.
 */
export const GlassSwitch = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  GlassSwitchProps
>(function GlassSwitch(
  {
    checked: controlledChecked,
    defaultChecked = false,
    onChange,
    label,
    description,
    labelPosition = 'end',
    checkedIcon,
    uncheckedIcon,
    size = 'md',
    variant = 'dark',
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
    disabled = false,
    name,
    value,
    className = '',
    style,
    onClick,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const labelId = `${autoId}-label`;
  const descId = `${autoId}-desc`;

  const [checked, setChecked] = useControllableState<boolean>({
    value: controlledChecked,
    defaultValue: defaultChecked,
    onChange,
  });

  const resolvedAriaLabelledBy =
    ariaLabelledBy ?? (label !== undefined && !ariaLabel ? labelId : undefined);
  const resolvedAriaLabel =
    ariaLabel ?? (resolvedAriaLabelledBy ? undefined : 'Toggle switch');

  const control = (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={resolvedAriaLabel}
      aria-labelledby={resolvedAriaLabelledBy}
      aria-describedby={
        [ariaDescribedBy, description !== undefined ? descId : undefined]
          .filter(Boolean)
          .join(' ') || undefined
      }
      disabled={disabled}
      data-checked={checked ? 'true' : 'false'}
      className="fg-switch__btn"
      onClick={(event) => {
        if (!disabled) {
          setChecked(!checked);
        }
        onClick?.(event);
      }}
      {...rest}
    >
      <GlassSurface
        aria-hidden="true"
        variant={checked ? activeVariant : variant}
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
        hoverOverlay={hoverOverlay && !disabled}
        clickAnimation={clickAnimation && !disabled}
        elevation="sm"
        className={`fg-switch__track ${checked ? 'fg-switch__track--checked' : ''}`}
      >
        <span className="fg-switch__thumb-wrap">
          <GlassLens
            variant="clear"
            mode={mode}
            backdropSrc={backdropSrc}
            blur={0.16}
            refraction={1.2}
            dispersion={0.5}
            specular={0.2}
            magnification={1.18}
            elevation="md"
            className="fg-switch__thumb"
          >
            {checked ? checkedIcon : uncheckedIcon}
          </GlassLens>
        </span>
      </GlassSurface>
    </button>
  );

  return (
    <div
      data-checked={checked ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
      className={[
        'fg-switch',
        `fg-switch--${size}`,
        `fg-switch--label-${labelPosition}`,
        disabled ? 'fg-switch--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      {labelPosition === 'start' && (label !== undefined || description !== undefined) && (
        <span className="fg-choice__text" onClick={() => !disabled && setChecked(!checked)}>
          {label !== undefined && (
            <span id={labelId} className="fg-choice__label">
              {label}
            </span>
          )}
          {description !== undefined && (
            <span id={descId} className="fg-choice__desc">
              {description}
            </span>
          )}
        </span>
      )}

      {control}

      {labelPosition === 'end' && (label !== undefined || description !== undefined) && (
        <span className="fg-choice__text" onClick={() => !disabled && setChecked(!checked)}>
          {label !== undefined && (
            <span id={labelId} className="fg-choice__label">
              {label}
            </span>
          )}
          {description !== undefined && (
            <span id={descId} className="fg-choice__desc">
              {description}
            </span>
          )}
        </span>
      )}

      {name !== undefined && (
        <input
          type="hidden"
          name={name}
          value={checked ? (typeof value === 'string' ? value : 'on') : ''}
          disabled={disabled}
        />
      )}
    </div>
  );
});
