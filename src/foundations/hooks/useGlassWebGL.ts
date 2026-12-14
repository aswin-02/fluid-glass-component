import { useEffect, useRef, useState } from 'react';
import { releaseGlassTexture, renderFluidGlassFrame } from '../rendering/webglCompositor';
import type { GlassBackdropState } from '../types';

export interface GlassWebGLParams {
  enabled: boolean;
  backdrop: GlassBackdropState | null;
  objectFit: 'cover' | 'fill';
  radius: number | 'pill';
  blur: number;
  refraction: number;
  dispersion: number;
  specular: number;
  magnification: number;
  tintRgb: [number, number, number];
  tintAlpha: number;
  isHovered: boolean;
  isPressed: boolean;
  springPressRef?: React.RefObject<number>;
  pointer: { x: number; y: number };
}

const containerRects = new WeakMap<HTMLElement, { time: number; rect: DOMRect }>();

function computeBackdropRect(
  el: HTMLElement,
  cssW: number,
  cssH: number,
  containerEl: HTMLElement | null,
  sourceWidth: number,
  sourceHeight: number,
  objectFit: 'cover' | 'fill',
  frameTime: number
): [number, number, number, number] {
  if (!containerEl || sourceWidth <= 0 || sourceHeight <= 0) {
    return [0, 0, 1, 1];
  }

  const bRect = el.getBoundingClientRect();
  let cachedRect = containerRects.get(containerEl);
  if (cachedRect?.time !== frameTime) {
    cachedRect = { time: frameTime, rect: containerEl.getBoundingClientRect() };
    containerRects.set(containerEl, cachedRect);
  }
  const cRect = cachedRect.rect;
  if (cRect.width <= 0 || cRect.height <= 0) {
    return [0, 0, 1, 1];
  }

  const centerX = (bRect.left + bRect.right) * 0.5;
  const centerY = (bRect.top + bRect.bottom) * 0.5;
  const left = centerX - cssW * 0.5;
  const right = centerX + cssW * 0.5;
  const top = centerY - cssH * 0.5;
  const bottom = centerY + cssH * 0.5;

  let u0 = (left - cRect.left) / cRect.width;
  let u1 = (right - cRect.left) / cRect.width;
  let vTop = 1 - (top - cRect.top) / cRect.height;
  let vBot = 1 - (bottom - cRect.top) / cRect.height;

  if (objectFit === 'cover') {
    const containerAspect = cRect.width / cRect.height;
    const sourceAspect = sourceWidth / sourceHeight;

    if (sourceAspect > containerAspect) {
      const scaleX = containerAspect / sourceAspect;
      u0 = 0.5 + (u0 - 0.5) * scaleX;
      u1 = 0.5 + (u1 - 0.5) * scaleX;
    } else if (sourceAspect < containerAspect) {
      const scaleY = sourceAspect / containerAspect;
      vBot = 0.5 + (vBot - 0.5) * scaleY;
      vTop = 0.5 + (vTop - 0.5) * scaleY;
    }
  }

  return [u0, vBot, u1, vTop];
}

export function useGlassWebGL(
  elementRef: React.RefObject<HTMLElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  params: GlassWebGLParams
): boolean {
  const [webglReady, setWebglReady] = useState(false);
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const scheduleDrawRef = useRef<(() => void) | null>(null);
  const isVisibleRef = useRef(true);
  const sizeRef = useRef({ w: 0, h: 0 });

  const animStateRef = useRef({
    pointerActive: 0,
    pointerX: 0.5,
    pointerY: 0.5,
    lastPress: 0,
  });

  const canRender =
    params.enabled &&
    Boolean(params.backdrop?.source) &&
    typeof ResizeObserver !== 'undefined' &&
    typeof MutationObserver !== 'undefined';

  useEffect(() => {
    if (!canRender || !canvasRef.current) {
      setWebglReady(false);
      scheduleDrawRef.current = null;
      return;
    }

    let target = canvasRef.current;
    let rafId = 0;
    let active = true;
    const readyRef = { current: false };
    let backdropRect: ReturnType<typeof computeBackdropRect> | undefined;

    const drawFrame = (frameTime: number) => {
      if (!active || !isVisibleRef.current) return;

      const hostEl = elementRef.current;
      const canvasEl = canvasRef.current;
      const p = paramsRef.current;

      if (!hostEl || !canvasEl || !p.backdrop?.source) {
        return;
      }

      // Changing the polymorphic host replaces its canvas without remounting the hook.
      if (target !== canvasEl) {
        releaseGlassTexture(target);
        target = canvasEl;
        backdropRect = undefined;
        sizeRef.current = { w: 0, h: 0 };
      }

      if (sizeRef.current.w <= 0 || sizeRef.current.h <= 0) {
        sizeRef.current = {
          w: Math.max(1, hostEl.offsetWidth || hostEl.getBoundingClientRect().width),
          h: Math.max(1, hostEl.offsetHeight || hostEl.getBoundingClientRect().height),
        };
      }

      const cssW = sizeRef.current.w;
      const cssH = sizeRef.current.h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pxW = Math.max(1, Math.round(cssW * dpr));
      const pxH = Math.max(1, Math.round(cssH * dpr));

      const anim = animStateRef.current;
      const targetActive = p.isHovered ? 1 : 0;
      const springPress = p.springPressRef?.current ?? (p.isPressed ? 1 : 0);
      const springMoving = Boolean(p.springPressRef) &&
        Math.abs(springPress - anim.lastPress) > 0.0005;
      anim.lastPress = springPress;
      anim.pointerActive += (targetActive - anim.pointerActive) * 0.18;
      anim.pointerX += (p.pointer.x - anim.pointerX) * 0.24;
      anim.pointerY += (p.pointer.y - anim.pointerY) * 0.24;

      const settled =
        !p.backdrop.animated &&
        !springMoving &&
        Math.abs(targetActive - anim.pointerActive) < 0.004 &&
        // Reduced motion leaves the spring at rest even while held.
        (springPress === 0 || Math.abs(springPress - (p.isPressed ? 1 : 0)) < 0.004) &&
        Math.abs(p.pointer.x - anim.pointerX) < 0.004 &&
        Math.abs(p.pointer.y - anim.pointerY) < 0.004;

      // A center-origin press changes scale only. Reuse the resting bounds
      // between spring frames to avoid forcing layout after each CSS write.
      if (!backdropRect || p.backdrop.animated) {
        backdropRect = computeBackdropRect(
          hostEl,
          cssW,
          cssH,
          p.backdrop.containerEl,
          p.backdrop.sourceWidth,
          p.backdrop.sourceHeight,
          p.objectFit,
          frameTime
        );
      }

      const resolvedRadius =
        p.radius === 'pill' ? Math.min(cssW, cssH) * 0.5 : p.radius;

      const ok = renderFluidGlassFrame({
        targetCanvas: canvasEl,
        frameTime,
        pxW,
        pxH,
        cssW,
        cssH,
        source: p.backdrop.source,
        sourceVersion: p.backdrop.version,
        sourceAnimated: p.backdrop.animated,
        backdropRect,
        cornerRadius: resolvedRadius,
        pointerX: anim.pointerX,
        pointerY: anim.pointerY,
        pointerActive: anim.pointerActive,
        press: springPress,
        blur: p.blur,
        refraction: p.refraction,
        dispersion: p.dispersion,
        specular: p.specular,
        magnification: p.magnification,
        tintRgb: p.tintRgb,
        tintAlpha: p.tintAlpha,
      });

      if (!ok) {
        // A previous backdrop may still have a successful frame on screen.
        readyRef.current = false;
        setWebglReady(false);
        return;
      }

      if (!readyRef.current) {
        readyRef.current = true;
        setWebglReady(true);
      }

      if (!settled && active && !rafId) {
        rafId = requestAnimationFrame(rafTick);
      }
    };

    const rafTick = (time: number) => {
      rafId = 0;
      drawFrame(time);
    };

    const scheduleDraw = () => {
      backdropRect = undefined;
      if (!rafId && active && isVisibleRef.current) {
        rafId = requestAnimationFrame(rafTick);
      }
    };

    const handleScroll = (event: Event) => {
      // Docs embeds independent scroll areas. Only ancestors can move this surface.
      const target = event.target;
      if (target instanceof Element && !target.contains(elementRef.current)) return;
      scheduleDraw();
    };

    scheduleDrawRef.current = scheduleDraw;
    scheduleDraw();

    const hostEl = elementRef.current;
    const resizeObserver = new ResizeObserver(() => {
      const currentHost = elementRef.current;
      if (currentHost) {
        sizeRef.current = {
          w: Math.max(1, currentHost.offsetWidth || currentHost.getBoundingClientRect().width),
          h: Math.max(1, currentHost.offsetHeight || currentHost.getBoundingClientRect().height),
        };
      }
      scheduleDraw();
    });

    const mutationObserver = new MutationObserver(scheduleDraw);

    if (hostEl) {
      resizeObserver.observe(hostEl);
      let ancestor: HTMLElement | null = hostEl.parentElement;
      while (ancestor) {
        resizeObserver.observe(ancestor);
        mutationObserver.observe(ancestor, {
          attributes: true,
          attributeFilter: ['style', 'class'],
        });
        if (ancestor === paramsRef.current.backdrop?.containerEl) break;
        ancestor = ancestor.parentElement;
      }
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (hostEl && typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            scheduleDraw();
          }
        },
        { rootMargin: '80px' }
      );
      intersectionObserver.observe(hostEl);
    }

    window.addEventListener('scroll', handleScroll, {
      passive: true,
      capture: true,
    });
    window.addEventListener('resize', scheduleDraw, { passive: true });

    return () => {
      active = false;
      releaseGlassTexture(target);
      scheduleDrawRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', scheduleDraw);
    };
  }, [
    canRender,
    params.backdrop?.source,
    params.backdrop?.containerEl,
    elementRef,
    canvasRef,
  ]);

  useEffect(() => {
    scheduleDrawRef.current?.();
  }, [
    params.backdrop?.version,
    params.backdrop?.animated,
    params.objectFit,
    params.radius,
    params.blur,
    params.refraction,
    params.dispersion,
    params.specular,
    params.magnification,
    params.tintRgb,
    params.tintAlpha,
    params.isHovered,
    params.isPressed,
    params.pointer.x,
    params.pointer.y,
  ]);

  return webglReady && canRender;
}
