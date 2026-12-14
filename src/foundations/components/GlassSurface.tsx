import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { GLASS_VARIANT_DEFAULTS, parseCssColorToRgb } from '../rendering/color';
import { GlassHighlight } from './GlassHighlight';
import { useGlassContext } from './GlassProvider';
import type { GlassBackdropState, GlassSurfaceProps } from '../types';
import { useGlassWebGL } from '../hooks/useGlassWebGL';
import '../foundations.css';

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
 * Base Fluid Glass material primitive. Combines shared WebGL optical
 * refraction, CSS backdrop-filter fallback, elevation shadow, and GlassHighlight.
 */
export const GlassSurface = /* @__PURE__ */ forwardRef<HTMLElement, GlassSurfaceProps>(
  function GlassSurface(
    {
      as: Component = 'div',
      variant,
      mode,
      backdropSrc,
      radius = 20,
      elevation = 'md',
      blur,
      refraction,
      dispersion,
      specular,
      magnification,
      tintColor,
      tintOpacity,
      hoverOverlay,
      clickAnimation,
      highlight = true,
      pressRef,
      pressed = false,
      disabled = false,
      className = '',
      style,
      onPointerEnter,
      onPointerLeave,
      onPointerMove,
      children,
      ...rest
    },
    forwardedRef
  ) {
    const internalRef = useRef<HTMLElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const ctx = useGlassContext();
    const globalMat = ctx?.material ?? {};
    const resolvedMode = mode ?? globalMat.mode ?? 'auto';
    const usesBackdrop = resolvedMode !== 'css';

    const [localBackdrop, setLocalBackdrop] =
      useState<GlassBackdropState | null>(null);
    const [isHovered, setIsHovered] = useState(false);
    const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });

    useEffect(() => {
      if (!usesBackdrop || !backdropSrc) {
        setLocalBackdrop(null);
        return;
      }

      let cancelled = false;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        setLocalBackdrop({
          source: img,
          sourceWidth: img.naturalWidth || img.width,
          sourceHeight: img.naturalHeight || img.height,
          version: Date.now(),
          animated: false,
          containerEl: null,
        });
      };
      img.onerror = () => {
        if (!cancelled) setLocalBackdrop(null);
      };
      img.src = backdropSrc;

      return () => {
        cancelled = true;
      };
    }, [backdropSrc, usesBackdrop]);

    const resolvedVariant = variant ?? globalMat.variant ?? 'clear';
    const resolvedHoverOverlay = hoverOverlay ?? globalMat.hoverOverlay ?? false;
    const resolvedClickAnimation =
      clickAnimation ?? globalMat.clickAnimation ?? true;
    const preset = GLASS_VARIANT_DEFAULTS[resolvedVariant];

    const resolvedBlur = blur ?? globalMat.blur ?? preset.blur;
    const resolvedRefraction =
      refraction ?? globalMat.refraction ?? preset.refraction;
    const resolvedDispersion =
      dispersion ?? globalMat.dispersion ?? preset.dispersion;
    const resolvedSpecular = specular ?? globalMat.specular ?? preset.specular;
    const resolvedMagnification =
      magnification ?? globalMat.magnification ?? preset.magnification;

    const resolvedTintColor = tintColor ?? globalMat.tintColor;
    const parsedTintRgb = useMemo(
      () => parseCssColorToRgb(resolvedTintColor) ?? preset.tintRgb,
      [resolvedTintColor, preset.tintRgb]
    );
    const resolvedTintAlpha =
      tintOpacity ?? globalMat.tintOpacity ?? preset.tintAlpha;

    const effectiveBackdrop = localBackdrop ?? ctx?.backdrop ?? null;
    const effectiveObjectFit = ctx?.objectFit ?? 'cover';

    const wantWebGL =
      resolvedMode === 'webgl' ||
      (resolvedMode === 'auto' && Boolean(effectiveBackdrop?.source));

    const webglActive = useGlassWebGL(internalRef, canvasRef, {
      enabled: wantWebGL,
      backdrop: effectiveBackdrop,
      objectFit: effectiveObjectFit,
      radius,
      blur: resolvedBlur,
      refraction: resolvedRefraction,
      dispersion: resolvedDispersion,
      specular: resolvedSpecular,
      magnification: resolvedMagnification,
      tintRgb: parsedTintRgb,
      tintAlpha: resolvedTintAlpha,
      isHovered: resolvedHoverOverlay && isHovered && !disabled,
      isPressed: resolvedClickAnimation && pressed && !disabled,
      springPressRef: pressRef,
      pointer,
    });

    const updatePointer = useCallback(
      (e: React.PointerEvent<HTMLElement>) => {
        if (!resolvedHoverOverlay || !internalRef.current) return;
        const rect = internalRef.current.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        setPointer({ x, y });
      },
      [resolvedHoverOverlay]
    );

    const cssVars = useMemo(() => {
      const [r, g, b] = parsedTintRgb.map((v) => Math.round(v * 255));
      return {
        '--fg-radius': radius === 'pill' ? '9999px' : `${radius}px`,
        '--fg-blur': `${Math.round(resolvedBlur * 14)}px`,
        '--fg-specular': String(resolvedSpecular),
        '--fg-tint': `rgba(${r}, ${g}, ${b}, ${resolvedTintAlpha})`,
        '--fg-pointer-x': `${(pointer.x * 100).toFixed(1)}%`,
        '--fg-pointer-y': `${(pointer.y * 100).toFixed(1)}%`,
        '--fg-pointer-active':
          resolvedHoverOverlay && isHovered && !disabled ? '1' : '0',
        ...style,
      } as React.CSSProperties;
    }, [
      parsedTintRgb,
      resolvedTintAlpha,
      radius,
      resolvedBlur,
      resolvedSpecular,
      pointer.x,
      pointer.y,
      resolvedHoverOverlay,
      isHovered,
      disabled,
      style,
    ]);

    const classes = [
      'fg-surface',
      `fg-surface--${resolvedVariant}`,
      `fg-elevation--${elevation}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <Component
        ref={mergeRefs(internalRef, forwardedRef)}
        disabled={Component === 'button' ? disabled : undefined}
        data-hover-overlay={resolvedHoverOverlay ? 'true' : 'false'}
        data-click-animation={resolvedClickAnimation ? 'true' : 'false'}
        className={classes}
        style={cssVars}
        onPointerEnter={(e: React.PointerEvent<HTMLElement>) => {
          if (resolvedHoverOverlay) {
            setIsHovered(true);
            updatePointer(e);
          }
          onPointerEnter?.(e);
        }}
        onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
          if (resolvedHoverOverlay) {
            updatePointer(e);
          }
          onPointerMove?.(e);
        }}
        onPointerLeave={(e: React.PointerEvent<HTMLElement>) => {
          setIsHovered(false);
          onPointerLeave?.(e);
        }}
        {...rest}
      >
        {wantWebGL && (
          <canvas
            ref={canvasRef}
            className="fg-surface__canvas"
            aria-hidden="true"
            style={{ opacity: webglActive ? 1 : 0 }}
          />
        )}

        {!webglActive && (
          <span className="fg-surface__css-glass" aria-hidden="true" />
        )}

        {highlight && <GlassHighlight caustic={!webglActive} />}

        <span className="fg-surface__content">{children}</span>
      </Component>
    );
  }
);
