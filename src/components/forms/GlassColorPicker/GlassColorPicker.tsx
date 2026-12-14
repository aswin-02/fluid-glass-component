import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { GlassPanel, GlassSurface } from '../../../foundations';
import { GlassFieldWrapper } from '../shared/GlassFieldWrapper';
import { useControllableState } from '../shared/useControllableState';
import { useDismissablePopup } from '../shared/useDismissablePopup';
import { hsvaToHex, parseHexToHsva, type HsvaColor } from './colorUtils';
import type { GlassColorPickerProps } from './types';
import './GlassColorPicker.css';

const DEFAULT_SWATCHES = [
  '#3b82f6',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#8b5cf6',
  '#ffffff',
];

/**
 * Fluid Glass color picker featuring a 2D saturation/brightness plane,
 * hue & optional alpha sliders, hex input, and quick preset swatches.
 */
export const GlassColorPicker = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GlassColorPickerProps
>(function GlassColorPicker(
  {
    value: controlledValue,
    defaultValue = '#3b82f6',
    onChange,
    showAlpha = false,
    swatches = DEFAULT_SWATCHES,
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
  const triggerId = `${autoId}-color`;
  const labelId = `${autoId}-label`;
  const descId = `${autoId}-desc`;
  const errId = `${autoId}-err`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);

  const [value, setValue] = useControllableState<string>({
    value: controlledValue,
    defaultValue,
    onChange,
  });

  const [open, setOpen] = useState(false);
  const [hsva, setHsva] = useState<HsvaColor>(
    () => parseHexToHsva(value) ?? { h: 217, s: 76, v: 96, a: 1 }
  );
  const [hexDraft, setHexDraft] = useState(value);
  const draggingPlane = useRef(false);

  useEffect(() => {
    setHexDraft(value);
    const parsed = parseHexToHsva(value);
    if (parsed) setHsva(parsed);
  }, [value]);

  const dismiss = useCallback((reason: 'escape' | 'outside') => {
    setOpen(false);
    if (reason === 'escape') {
      triggerRef.current?.focus();
    }
  }, []);

  useDismissablePopup({ open, containerRef, onDismiss: dismiss });

  const commitHsva = (next: HsvaColor) => {
    setHsva(next);
    const hex = hsvaToHex(next, showAlpha);
    setHexDraft(hex);
    setValue(hex);
  };

  const updatePlaneFromPointer = (clientX: number, clientY: number) => {
    const plane = planeRef.current;
    if (!plane) return;
    const rect = plane.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const s = Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
    const v = Math.round(Math.min(100, Math.max(0, (1 - (clientY - rect.top) / rect.height) * 100)));
    commitHsva({ ...hsva, s, v });
  };

  const hueColor = hsvaToHex({ h: hsva.h, s: 100, v: 100, a: 1 });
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
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-labelledby={label !== undefined ? labelId : undefined}
            aria-label={label === undefined ? (ariaLabel ?? `Color picker: ${value}`) : ariaLabel}
            aria-invalid={hasError || undefined}
            className="fg-color__trigger"
            onClick={() => setOpen((prev) => !prev)}
          >
            <span className="fg-color__swatch" style={{ background: value }} />
            <span className="fg-color__hex-label">{value.toUpperCase()}</span>
          </button>
        </GlassSurface>

        {open && (
          <GlassPanel
            role="dialog"
            aria-label="Color picker"
            variant="dark"
            mode={mode}
            backdropSrc={backdropSrc}
            padding="md"
            radius={18}
            elevation="floating"
            gap={12}
            className="fg-popup fg-color__popover"
          >
            <div
              ref={planeRef}
              className="fg-color__plane"
              style={{ backgroundColor: hueColor }}
              onPointerDown={(e) => {
                draggingPlane.current = true;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                updatePlaneFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingPlane.current) {
                  updatePlaneFromPointer(e.clientX, e.clientY);
                }
              }}
              onPointerUp={() => {
                draggingPlane.current = false;
              }}
            >
              <div className="fg-color__plane-white" />
              <div className="fg-color__plane-black" />
              <span
                className="fg-color__cursor"
                style={{
                  left: `${hsva.s}%`,
                  bottom: `${hsva.v}%`,
                }}
              />
            </div>

            <label className="fg-color__slider-row">
              <span className="fg-color__slider-label">Hue</span>
              <input
                type="range"
                min={0}
                max={360}
                value={hsva.h}
                aria-label="Hue"
                className="fg-color__hue"
                onChange={(e) => commitHsva({ ...hsva, h: Number(e.target.value) })}
              />
            </label>

            {showAlpha && (
              <label className="fg-color__slider-row">
                <span className="fg-color__slider-label">Opacity</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(hsva.a * 100)}
                  aria-label="Opacity"
                  className="fg-color__alpha"
                  onChange={(e) =>
                    commitHsva({ ...hsva, a: Number(e.target.value) / 100 })
                  }
                />
              </label>
            )}

            <div className="fg-color__hex-row">
              <span className="fg-color__swatch" style={{ background: value }} />
              <input
                type="text"
                value={hexDraft}
                aria-label="Hex color"
                className="fg-multiselect__filter"
                onChange={(e) => {
                  const raw = e.target.value;
                  setHexDraft(raw);
                  const parsed = parseHexToHsva(raw);
                  if (parsed) {
                    setHsva(parsed);
                    setValue(hsvaToHex(parsed, showAlpha));
                  }
                }}
              />
            </div>

            {swatches.length > 0 && (
              <div className="fg-color__swatches">
                {swatches.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    aria-label={`Select color ${swatch}`}
                    className="fg-color__swatch-btn"
                    style={{ background: swatch }}
                    onClick={() => {
                      const parsed = parseHexToHsva(swatch);
                      if (parsed) commitHsva(parsed);
                      else setValue(swatch);
                    }}
                  />
                ))}
              </div>
            )}
          </GlassPanel>
        )}
      </GlassFieldWrapper>

      {name !== undefined && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
    </div>
  );
});
