import React, {
  forwardRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  GlassSurface,
  useGlassContext,
  useSpringPress,
} from '../../foundations';
import type { FluidGlassButtonProps } from './types';
import { WaterRipple } from './WaterRipple';
import './FluidGlassButton.css';

function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (value) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === 'function') {
        ref(value);
      } else {
        (ref as React.MutableRefObject<T | null>).current = value;
      }
    }
  };
}

/**
 * Interactive Fluid Glass button built on top of GlassSurface and useSpringPress.
 */
export const FluidGlassButton = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  FluidGlassButtonProps
>(function FluidGlassButton(
  {
    children,
    variant,
    size = 'md',
    mode,
    backdropSrc,
    radius = 'pill',
    blur,
    refraction,
    dispersion,
    specular,
    tintColor,
    tintOpacity,
    leftIcon,
    rightIcon,
    loading = false,
    hoverOverlay,
    clickAnimation,
    rippleEnabled = false,
    rippleDistance = 88,
    onClick,
    disabled = false,
    className = '',
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onKeyDown,
    onKeyUp,
    type = 'button',
    ...rest
  },
  forwardedRef
) {
  const internalBtnRef = useRef<HTMLButtonElement | null>(null);
  const [waves, setWaves] = useState<Array<{
    id: number;
    button: HTMLButtonElement;
    onEnd: () => void;
  }>>([]);
  const waveKey = useRef(0);
  useEffect(() => {
    if (!rippleEnabled) setWaves(active => active.length ? [] : active);
  }, [rippleEnabled]);
  const isPressedRef = useRef(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const ctx = useGlassContext();
  const resolvedHoverOverlay =
    hoverOverlay ?? ctx?.material.hoverOverlay ?? false;
  const resolvedClickAnimation =
    clickAnimation ?? ctx?.material.clickAnimation ?? true;

  const canHover = resolvedHoverOverlay && !disabled && !loading;
  const canClickAnimate = resolvedClickAnimation && !disabled && !loading;

  // Scale the existing glass layer during the spring. Only press transitions
  // need a new shader frame, not every intermediate spring position.
  const { triggerPress, triggerRelease } = useSpringPress({
    elementRef: internalBtnRef,
    hoverEnabled: canHover,
    clickEnabled: canClickAnimate,
    isHovered: canHover && isHovered,
  });

  useEffect(() => {
    if (!isPressed) return;
    const handleGlobalUp = () => {
      if (!isPressedRef.current) return;
      isPressedRef.current = false;
      setIsPressed(false);
      triggerRelease(true);
    };
    window.addEventListener('pointerup', handleGlobalUp, { once: true });
    window.addEventListener('pointercancel', handleGlobalUp, { once: true });
    return () => {
      window.removeEventListener('pointerup', handleGlobalUp);
      window.removeEventListener('pointercancel', handleGlobalUp);
    };
  }, [isPressed, triggerRelease]);

  const classes = ['fg-btn', `fg-btn--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <GlassSurface
        ref={mergeRefs(
          internalBtnRef as React.Ref<HTMLElement>,
          forwardedRef as React.Ref<HTMLElement>
        )}
        as="button"
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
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
        hoverOverlay={resolvedHoverOverlay}
        clickAnimation={resolvedClickAnimation}
        pressed={canClickAnimate && isPressed}
        className={classes}
        onClick={(e: React.MouseEvent<HTMLElement>) => {
          if (canClickAnimate && rippleEnabled && rippleDistance > 0 &&
              !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            const id = ++waveKey.current;
            const button = e.currentTarget as HTMLButtonElement;
            // Keep each callback stable so later clicks leave its timer running.
            const onEnd = () => setWaves(active => active.filter(wave => wave.id !== id));
            setWaves(active => [...active, { id, button, onEnd }]);
          }
          onClick?.(e as React.MouseEvent<HTMLButtonElement>);
        }}
        onPointerEnter={(e) => {
          if (canHover) setIsHovered(true);
          onPointerEnter?.(e as React.PointerEvent<HTMLButtonElement>);
        }}
        onPointerLeave={(e) => {
          setIsHovered(false);
          if (isPressedRef.current) {
            isPressedRef.current = false;
            setIsPressed(false);
            triggerRelease(false);
          }
          onPointerLeave?.(e as React.PointerEvent<HTMLButtonElement>);
        }}
        onPointerDown={(e) => {
          if (canClickAnimate) {
            isPressedRef.current = true;
            setIsPressed(true);
            triggerPress();
          }
          onPointerDown?.(e as React.PointerEvent<HTMLButtonElement>);
        }}
        onPointerUp={(e) => {
          if (isPressedRef.current) {
            isPressedRef.current = false;
            setIsPressed(false);
            triggerRelease(true);
          }
          onPointerUp?.(e as React.PointerEvent<HTMLButtonElement>);
        }}
        onPointerCancel={(e) => {
          isPressedRef.current = false;
          setIsPressed(false);
          setIsHovered(false);
          triggerRelease(false);
          onPointerCancel?.(e as React.PointerEvent<HTMLButtonElement>);
        }}
        onKeyDown={(e) => {
          if (canClickAnimate && (e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            isPressedRef.current = true;
            setIsPressed(true);
            triggerPress();
          }
          onKeyDown?.(e as React.KeyboardEvent<HTMLButtonElement>);
        }}
        onKeyUp={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && isPressedRef.current) {
            isPressedRef.current = false;
            setIsPressed(false);
            triggerRelease(true);
          }
          onKeyUp?.(e as React.KeyboardEvent<HTMLButtonElement>);
        }}
        {...(rest as Record<string, unknown>)}
      >
        {loading ? (
          <span className="fg-btn__spinner" aria-hidden="true" />
        ) : (
          leftIcon && <span className="fg-btn__icon">{leftIcon}</span>
        )}
        {children}
        {!loading && rightIcon && (
          <span className="fg-btn__icon">{rightIcon}</span>
        )}
      </GlassSurface>
      {rippleEnabled && waves.map(wave => (
        <WaterRipple
          key={wave.id}
          button={wave.button}
          radius={radius}
          distance={Math.max(14, rippleDistance)}
          onEnd={wave.onEnd}
        />
      ))}
    </>
  );
});
