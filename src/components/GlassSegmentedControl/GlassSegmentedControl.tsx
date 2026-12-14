import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { GlassSurface } from '../../foundations';
import type { GlassSegmentedControlProps } from './types';
import './GlassSegmentedControl.css';

/**
 * Liquid Glass segmented control with a gliding optical glass thumb,
 * roving tabindex, and arrow-key radio navigation.
 */
function GlassSegmentedControlInner<T extends string = string>(
  {
    options,
    value: controlledValue,
    defaultValue,
    onChange,
    size = 'md',
    fullWidth = false,
    disabled = false,
    variant = 'dark',
    mode,
    backdropSrc,
    radius = 'pill',
    blur,
    refraction,
    dispersion,
    specular,
    tintColor,
    tintOpacity,
    hoverOverlay = false,
    clickAnimation = false,
    className = '',
    'aria-label': ariaLabel = 'Segmented control',
    ...rest
  }: GlassSegmentedControlProps<T>,
  ref: React.ForwardedRef<HTMLElement>
) {
  const firstEnabled = options.find((opt) => !opt.disabled)?.value;
  const [uncontrolledValue, setUncontrolledValue] = useState<T | undefined>(
    defaultValue ?? firstEnabled
  );
  const isControlled = controlledValue !== undefined;
  const activeValue = isControlled ? controlledValue : uncontrolledValue;

  // Keep keyboard entry independent of a missing or disabled controlled value.
  const tabStop = options.some(opt => !opt.disabled && opt.value === activeValue)
    ? activeValue
    : firstEnabled;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [thumb, setThumb] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measureThumb = useCallback(() => {
    const activeIndex = options.findIndex((opt) => opt.value === activeValue);
    const activeEl = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
    if (!activeEl) {
      setThumb((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }

    const left = activeEl.offsetLeft;
    const width = activeEl.offsetWidth;
    setThumb((prev) =>
      prev.left === left && prev.width === width && prev.ready
        ? prev
        : { left, width, ready: true }
    );
  }, [activeValue, options]);

  useLayoutEffect(() => {
    measureThumb();
  }, [measureThumb]);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined' || !trackRef.current) return;
    const ro = new ResizeObserver(() => measureThumb());
    ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [measureThumb]);

  const selectValue = (next: T) => {
    if (!isControlled) {
      setUncontrolledValue(next);
    }
    onChange?.(next);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const enabledIndices = options
      .map((opt, idx) => (!opt.disabled && !disabled ? idx : -1))
      .filter((idx) => idx >= 0);
    if (enabledIndices.length === 0) return;

    const currentEnabledPos = enabledIndices.indexOf(index);
    let nextIndex: number | undefined;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextIndex =
        enabledIndices[(currentEnabledPos + 1) % enabledIndices.length];
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextIndex =
        enabledIndices[
          (currentEnabledPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIndex = enabledIndices[0];
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== undefined) {
      const targetOption = options[nextIndex];
      if (targetOption) {
        selectValue(targetOption.value);
        itemRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <GlassSurface
      ref={ref}
      role="radiogroup"
      aria-label={ariaLabel}
      variant={variant}
      mode={mode}
      backdropSrc={backdropSrc}
      radius={radius}
      blur={blur}
      refraction={refraction}
      dispersion={dispersion}
      specular={specular}
      tintColor={tintColor}
      tintOpacity={tintOpacity}
      hoverOverlay={hoverOverlay}
      clickAnimation={clickAnimation}
      elevation="sm"
      className={[
        'fg-segmented',
        `fg-segmented--${size}`,
        fullWidth ? 'fg-segmented--full-width' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <div ref={trackRef} className="fg-segmented__track">
        <span
          aria-hidden="true"
          className="fg-segmented__thumb"
          style={{
            width: `${thumb.width}px`,
            transform: `translateX(${thumb.left}px)`,
            opacity: thumb.ready ? 1 : 0,
          }}
        />
        {options.map((option, index) => {
          const isSelected = option.value === activeValue;
          const isItemDisabled = disabled || Boolean(option.disabled);

          return (
            <button
              key={option.value}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={option['aria-label']}
              disabled={isItemDisabled}
              tabIndex={!isItemDisabled && option.value === tabStop ? 0 : -1}
              className="fg-segmented__item"
              onClick={() => {
                if (!isItemDisabled) selectValue(option.value);
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              {option.icon && <span className="fg-btn__icon">{option.icon}</span>}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </GlassSurface>
  );
}

export const GlassSegmentedControl = /* @__PURE__ */ forwardRef(GlassSegmentedControlInner) as <
  T extends string = string,
>(
  props: GlassSegmentedControlProps<T> & {
    ref?: React.ForwardedRef<HTMLElement>;
  }
) => React.ReactElement;
