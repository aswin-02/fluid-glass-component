import { memo, useEffect, useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

let mapUrl: string | undefined;

// Red and green encode the horizontal and vertical sampling offsets.
// Stretch this small vector field to each wave, never copy the page into JS.
function displacementMap() {
  if (mapUrl) return mapUrl;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const image = ctx.createImageData(64, 64);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const i = (y * 64 + x) * 4;
      image.data[i] = 128 + 127 * ((x - 31.5) / 31.5) ** 3;
      image.data[i + 1] = 128 + 127 * ((y - 31.5) / 31.5) ** 3;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  mapUrl = canvas.toDataURL();
  return mapUrl;
}

interface RippleProps {
  button: HTMLButtonElement;
  radius: number | 'pill';
  distance: number;
  onEnd: () => void;
}

export const WaterRipple = /* @__PURE__ */ memo(function WaterRipple({ button, radius, distance, onEnd }: RippleProps) {
  const root = useRef<HTMLDivElement>(null);
  const id = 'fg-wave-' + useId().replace(/[^\w-]/g, '');

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    // Anchor to the resting outline, independent of the press spring.
    const rect = button.getBoundingClientRect();
    const width = button.offsetWidth;
    const height = button.offsetHeight;
    const corner = Math.min(width / 2, height / 2, radius === 'pill' ? Infinity : radius);
    el.style.left = rect.left + (rect.width - width) / 2 + 'px';
    el.style.top = rect.top + (rect.height - height) / 2 + 'px';
    el.style.width = width + 'px';
    el.style.height = height + 'px';
    // Size once at full resolution. Only the transform and opacity change
    // during playback, so the browser can reuse each painted band.
    const bands = el.querySelectorAll<HTMLElement>('.fg-wave__band');
    bands.forEach((band, index) => {
      const reach = index === 0 ? distance : Math.max(14, distance * 0.82);
      band.style.inset = -reach + 'px';
      band.style.borderRadius = corner + reach + 'px';
      band.style.setProperty('--wave-x', String((width + 24) / (width + 2 * reach)));
      band.style.setProperty('--wave-y', String((height + 24) / (height + 2 * reach)));
    });
  }, [button, radius, distance]);

  useEffect(() => {
    // Stop a fixed-position wave if its page moves out from under it.
    const timer = window.setTimeout(onEnd, 1600);
    window.addEventListener('scroll', onEnd, true);
    window.addEventListener('resize', onEnd);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onEnd, true);
      window.removeEventListener('resize', onEnd);
    };
  }, [onEnd]);

  return createPortal(
    <div ref={root} className="fg-wave" aria-hidden="true">
      <svg width="0" height="0">
        <defs>
          <filter id={id} x="0" y="0" width="100%" height="100%"
            colorInterpolationFilters="sRGB">
            <feImage href={displacementMap()} preserveAspectRatio="none"
              width="100%" height="100%" result="field" />
            <feDisplacementMap in="SourceGraphic" in2="field" scale="7"
              xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <div className="fg-wave__band fg-wave__crest"
        style={{ '--wave-filter': `url("#${id}")` } as React.CSSProperties} />
      <div className="fg-wave__band" onAnimationEnd={event => {
        if (event.animationName === 'fg-wave-echo-fade') onEnd();
      }} />
    </div>,
    document.body
  );
});
