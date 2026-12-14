import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  GlassBackdropState,
  GlassMaterialConfig,
  GlassProviderProps,
} from '../types';

export interface GlassContextValue {
  backdrop: GlassBackdropState;
  objectFit: 'cover' | 'fill';
  material: GlassMaterialConfig;
  notifyFrame: () => void;
}

const GlassContext = /* @__PURE__ */ createContext<GlassContextValue | null>(null);

/**
 * Global material configuration and optical backdrop provider for all Fluid Glass
 * foundations and downstream components. Supports nested overrides.
 */
export const GlassProvider: React.FC<GlassProviderProps> = ({
  backdropSrc,
  animated,
  objectFit,
  variant,
  mode,
  blur,
  refraction,
  dispersion,
  specular,
  magnification,
  tintColor,
  tintOpacity,
  hoverOverlay,
  clickAnimation,
  children,
  className,
}) => {
  const parent = useContext(GlassContext);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [version, setVersion] = useState(0);
  const [sourceInfo, setSourceInfo] = useState<{
    source: HTMLImageElement | HTMLCanvasElement | null;
    width: number;
    height: number;
  }>({ source: null, width: 0, height: 0 });

  const hasOwnBackdrop = backdropSrc !== undefined;

  useEffect(() => {
    if (!hasOwnBackdrop) return;

    if (!backdropSrc) {
      setSourceInfo({ source: null, width: 0, height: 0 });
      setVersion((v) => v + 1);
      return;
    }

    if (typeof backdropSrc === 'string') {
      let cancelled = false;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        setSourceInfo({
          source: img,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
        });
        setVersion((v) => v + 1);
      };
      img.onerror = () => {
        if (cancelled) return;
        setSourceInfo({ source: null, width: 0, height: 0 });
        setVersion((v) => v + 1);
      };
      img.src = backdropSrc;

      return () => {
        cancelled = true;
      };
    }

    if (backdropSrc instanceof HTMLImageElement) {
      if (backdropSrc.complete && backdropSrc.naturalWidth > 0) {
        setSourceInfo({
          source: backdropSrc,
          width: backdropSrc.naturalWidth,
          height: backdropSrc.naturalHeight,
        });
        setVersion((v) => v + 1);
        return;
      }
      const handleLoad = () => {
        setSourceInfo({
          source: backdropSrc,
          width: backdropSrc.naturalWidth || backdropSrc.width,
          height: backdropSrc.naturalHeight || backdropSrc.height,
        });
        setVersion((v) => v + 1);
      };
      backdropSrc.addEventListener('load', handleLoad);
      return () => backdropSrc.removeEventListener('load', handleLoad);
    }

    if (backdropSrc instanceof HTMLCanvasElement) {
      setSourceInfo({
        source: backdropSrc,
        width: backdropSrc.width,
        height: backdropSrc.height,
      });
      setVersion((v) => v + 1);
    }
  }, [backdropSrc, hasOwnBackdrop]);

  const resolvedMaterial = useMemo<GlassMaterialConfig>(() => {
    const base = parent?.material ?? {};
    return {
      variant: variant ?? base.variant,
      mode: mode ?? base.mode,
      blur: blur ?? base.blur,
      refraction: refraction ?? base.refraction,
      dispersion: dispersion ?? base.dispersion,
      specular: specular ?? base.specular,
      magnification: magnification ?? base.magnification,
      tintColor: tintColor ?? base.tintColor,
      tintOpacity: tintOpacity ?? base.tintOpacity,
      hoverOverlay: hoverOverlay ?? base.hoverOverlay,
      clickAnimation: clickAnimation ?? base.clickAnimation,
    };
  }, [
    parent?.material,
    variant,
    mode,
    blur,
    refraction,
    dispersion,
    specular,
    magnification,
    tintColor,
    tintOpacity,
    hoverOverlay,
    clickAnimation,
  ]);

  const resolvedBackdrop = useMemo<GlassBackdropState>(() => {
    if (!hasOwnBackdrop && parent) {
      return parent.backdrop;
    }
    return {
      source: sourceInfo.source,
      sourceWidth: sourceInfo.width,
      sourceHeight: sourceInfo.height,
      version,
      animated: animated ?? false,
      containerEl: containerRef.current,
    };
  }, [hasOwnBackdrop, parent, sourceInfo, version, animated]);

  const notifyOwnFrame = useCallback(() => setVersion((v) => v + 1), []);
  const notifyFrame = !hasOwnBackdrop && parent ? parent.notifyFrame : notifyOwnFrame;

  const value = useMemo<GlassContextValue>(
    () => ({
      backdrop: resolvedBackdrop,
      objectFit: objectFit ?? parent?.objectFit ?? 'cover',
      material: resolvedMaterial,
      notifyFrame,
    }),
    [resolvedBackdrop, objectFit, parent?.objectFit, resolvedMaterial, notifyFrame]
  );

  return (
    <GlassContext.Provider value={value}>
      <div
        ref={hasOwnBackdrop ? containerRef : undefined}
        className={className}
        style={hasOwnBackdrop ? { position: 'relative' } : undefined}
      >
        {children}
      </div>
    </GlassContext.Provider>
  );
};

export function useGlassContext() {
  return useContext(GlassContext);
}
