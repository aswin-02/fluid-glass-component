import React, { useEffect, useRef, useState } from 'react';
import {
  FluidGlassButton,
  FluidGlassProvider,
  type FluidGlassRenderMode,
} from '../components/FluidGlassButton';
import {
  useProceduralBackdrop,
  type ProceduralBackdropPreset,
} from '../utils/proceduralBackdrop';
import { useSmoothScroll } from '../utils/useSmoothScroll';
import './App.css';

type BackdropPreset = ProceduralBackdropPreset | 'pexels';

const GLASS_DEFAULTS = {
  blur: 0.32,
  refraction: 1.05,
  dispersion: 0.45,
  specular: 0.1,
};

const PEXELS_URL =
  'https://images.pexels.com/photos/268533/pexels-photo-268533.jpeg?cs=srgb&dl=pexels-pixabay-268533.jpg&fm=jpg';

const PlayIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5.14v14l11-7-11-7z" />
  </svg>
);

const HeartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

const SparkleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
  </svg>
);

export default function App() {
  const [preset, setPreset] = useState<BackdropPreset>('horizon');
  const proceduralUrl = useProceduralBackdrop(preset === 'pexels' ? null : preset);
  const backdropUrl = preset === 'pexels' ? PEXELS_URL : proceduralUrl;
  const [mode, setMode] = useState<FluidGlassRenderMode>('auto');
  const [blur, setBlur] = useState(GLASS_DEFAULTS.blur);
  const [refraction, setRefraction] = useState(GLASS_DEFAULTS.refraction);
  const [dispersion, setDispersion] = useState(GLASS_DEFAULTS.dispersion);
  const [specular, setSpecular] = useState(GLASS_DEFAULTS.specular);
  const [isPill, setIsPill] = useState(true);
  const [isSquircleLens, setIsSquircleLens] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [clicks, setClicks] = useState(0);
  const scrollMeterRef = useRef<HTMLSpanElement | null>(null);

  useSmoothScroll({ damping: 8.5 });

  const [fixedPos, setFixedPos] = useState(() => ({
    x: typeof window !== 'undefined' ? Math.max(20, window.innerWidth / 2 - 105) : 320,
    y: typeof window !== 'undefined' ? Math.max(80, window.innerHeight * 0.38) : 240,
  }));

  const dragOffsetRef = useRef<{
    dx: number;
    dy: number;
    startX: number;
    startY: number;
    captured: boolean;
    active: boolean;
  }>({
    dx: 0,
    dy: 0,
    startX: 0,
    startY: 0,
    captured: false,
    active: false,
  });

  useEffect(() => {
    const onScroll = () => {
      if (scrollMeterRef.current) {
        scrollMeterRef.current.textContent = `scrollY: ${Math.round(window.scrollY)}px / 2400px`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    dragOffsetRef.current = {
      dx: e.clientX - fixedPos.x,
      dy: e.clientY - fixedPos.y,
      startX: e.clientX,
      startY: e.clientY,
      captured: false,
      active: true,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffsetRef.current.active) return;
    const dist = Math.hypot(
      e.clientX - dragOffsetRef.current.startX,
      e.clientY - dragOffsetRef.current.startY
    );
    if (!dragOffsetRef.current.captured && dist < 4) return;
    if (!dragOffsetRef.current.captured) {
      dragOffsetRef.current.captured = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const btnW = isSquircleLens ? 140 : 210;
    const btnH = isSquircleLens ? 140 : 54;
    const maxX = Math.max(0, window.innerWidth - btnW);
    const maxY = Math.max(0, window.innerHeight - btnH);
    setFixedPos({
      x: Math.max(0, Math.min(maxX, e.clientX - dragOffsetRef.current.dx)),
      y: Math.max(0, Math.min(maxY, e.clientY - dragOffsetRef.current.dy)),
    });
  };

  const handleDragEnd = () => {
    dragOffsetRef.current.active = false;
  };

  const radius = isPill ? 'pill' : 14;

  return (
    <FluidGlassProvider backdropSrc={backdropUrl} className="stage">
      {/* Tall 2400px scrollable background image */}
      {backdropUrl && (
        <img
          src={backdropUrl}
          alt=""
          className="stage__backdrop"
          crossOrigin="anonymous"
        />
      )}

      {/* Fixed hero Fluid Glass button — stays pinned while background scrolls */}
      <div
        className="fixed-button-anchor"
        style={{ left: `${fixedPos.x}px`, top: `${fixedPos.y}px` }}
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
      >
        <FluidGlassButton
          size="lg"
          variant="clear"
          mode={mode}
          radius={isSquircleLens ? 28 : radius}
          blur={blur}
          refraction={refraction}
          dispersion={dispersion}
          specular={specular}
          leftIcon={isSquircleLens ? undefined : <SparkleIcon />}
          style={
            isSquircleLens
              ? { width: 140, height: 140, padding: 0 }
              : undefined
          }
          onClick={() => setClicks((c) => c + 1)}
        >
          {isSquircleLens
            ? 'Lens'
            : `Fluid Glass${clicks > 0 ? ` (${clicks})` : ''}`}
        </FluidGlassButton>
      </div>

      {/* Fixed viewport HUD */}
      <div className="fixed-hud">
        <header className="fixed-header">
          <div className="fixed-badge">
            <strong>Apple Fluid Glass</strong>
            <span>Scroll page to move background behind fixed button</span>
            <span ref={scrollMeterRef} className="scroll-meter">
              scrollY: 0px / 2400px
            </span>
          </div>

          <button
            type="button"
            className="pill-toggle pill-toggle--active"
            style={{ pointerEvents: 'auto' }}
            onClick={() => setShowControls((v) => !v)}
          >
            {showControls ? 'Hide Controls' : 'Show Controls'}
          </button>
        </header>

        {showControls && (
          <section className="fixed-dock">
            <div className="dock-row">
              <div className="row">
                <FluidGlassButton
                  size="sm"
                  variant="clear"
                  mode={mode}
                  radius={radius}
                  blur={blur}
                  refraction={refraction}
                  dispersion={dispersion}
                  specular={specular}
                  leftIcon={<PlayIcon />}
                >
                  Clear
                </FluidGlassButton>
                <FluidGlassButton
                  size="sm"
                  variant="frosted"
                  mode={mode}
                  radius={radius}
                  refraction={refraction}
                  dispersion={dispersion}
                  specular={specular}
                >
                  Frosted
                </FluidGlassButton>
                <FluidGlassButton
                  size="sm"
                  variant="tinted"
                  tintColor="#3b82f6"
                  mode={mode}
                  radius={radius}
                  refraction={refraction}
                  dispersion={dispersion}
                  specular={specular}
                >
                  Tinted
                </FluidGlassButton>
                <FluidGlassButton
                  size="sm"
                  variant="dark"
                  mode={mode}
                  radius={radius}
                  refraction={refraction}
                  dispersion={dispersion}
                  specular={specular}
                >
                  Dark
                </FluidGlassButton>
                <FluidGlassButton
                  size="icon"
                  variant="clear"
                  mode={mode}
                  radius={radius}
                  blur={blur}
                  refraction={refraction}
                  dispersion={dispersion}
                  specular={specular}
                  aria-label="Favorite"
                >
                  <HeartIcon />
                </FluidGlassButton>
              </div>

              <div className="segmented">
                <button
                  type="button"
                  className={`pill-toggle ${isSquircleLens ? 'pill-toggle--active' : ''}`}
                  onClick={() => setIsSquircleLens((v) => !v)}
                >
                  {isSquircleLens ? '140×140 Squircle' : 'Pill Button'}
                </button>
                <button
                  type="button"
                  className={`pill-toggle ${isPill ? 'pill-toggle--active' : ''}`}
                  onClick={() => setIsPill((v) => !v)}
                >
                  {isPill ? 'Radius: Pill' : 'Radius: 14px'}
                </button>
              </div>
            </div>

            <div className="dock-row">
              <div className="segmented">
                {(['horizon', 'aurora', 'grid', 'pexels'] as const).map(
                  (item) => (
                    <button
                      key={item}
                      type="button"
                      className={`pill-toggle ${
                        preset === item ? 'pill-toggle--active' : ''
                      }`}
                      onClick={() => setPreset(item)}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>

              <div className="segmented">
                {(['auto', 'webgl', 'css'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`pill-toggle ${
                      mode === m ? 'pill-toggle--active' : ''
                    }`}
                    onClick={() => setMode(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="controls-grid">
              <label className="control">
                <span className="control__head">
                  <span>Blur</span>
                  <span className="control__val">{blur.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.05}
                  value={blur}
                  onChange={(e) => setBlur(Number(e.target.value))}
                />
              </label>

              <label className="control">
                <span className="control__head">
                  <span>Refraction</span>
                  <span className="control__val">{refraction.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1.8}
                  step={0.05}
                  value={refraction}
                  onChange={(e) => setRefraction(Number(e.target.value))}
                />
              </label>

              <label className="control">
                <span className="control__head">
                  <span>Dispersion</span>
                  <span className="control__val">{dispersion.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.05}
                  value={dispersion}
                  onChange={(e) => setDispersion(Number(e.target.value))}
                />
              </label>

              <label className="control">
                <span className="control__head">
                  <span>Specular</span>
                  <span className="control__val">{specular.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.05}
                  value={specular}
                  onChange={(e) => setSpecular(Number(e.target.value))}
                />
              </label>
            </div>
          </section>
        )}
      </div>
    </FluidGlassProvider>
  );
}
