import React, { useEffect, useRef } from 'react';
import type { Preview } from '@storybook/react-vite';
import { GlassProvider } from '../src/foundations';
import {
  useProceduralBackdrop,
  type ProceduralBackdropPreset,
} from '../src/utils/proceduralBackdrop';
import { useSmoothScroll } from '../src/utils/useSmoothScroll';

type ToolbarBackdrop = ProceduralBackdropPreset | 'none';

const VIEWPORT_HEIGHT = 420;
const BACKDROP_HEIGHT = 1600;

const StageDecorator: React.FC<{
  preset: ToolbarBackdrop;
  justify?: 'center' | 'flex-start';
  children: React.ReactNode;
}> = ({ preset, justify = 'center', children }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useSmoothScroll({ targetRef: scrollRef, damping: 8.5 });

  const backdropUrl = useProceduralBackdrop(preset === 'none' ? null : preset);

  useEffect(() => {
    // Position initial scroll near the horizon/tree area so refraction is immediately visible
    if (scrollRef.current && preset === 'horizon') {
      scrollRef.current.scrollTop = 360;
    }
  }, [preset]);

  return (
    <div
      ref={scrollRef}
      style={{
        position: 'relative',
        height: `${VIEWPORT_HEIGHT}px`,
        width: '100%',
        borderRadius: '18px',
        overflowY: 'auto',
        overflowX: 'hidden',
        background:
          preset === 'none'
            ? 'radial-gradient(circle at 25% 25%, #1d4ed8 0%, #0f172a 55%, #090b12 100%)'
            : '#05091a',
      }}
    >
      <GlassProvider backdropSrc={backdropUrl || null}>
        <div
          style={{
            position: 'relative',
            height: `${BACKDROP_HEIGHT}px`,
            width: '100%',
          }}
        >
          {backdropUrl && (
            <img
              src={backdropUrl}
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                pointerEvents: 'none',
                display: 'block',
              }}
            />
          )}

          {/* Fixed (sticky) foreground overlay — stays stationary while tall background scrolls */}
          <div
            style={{
              position: 'sticky',
              top: 0,
              height: `${VIEWPORT_HEIGHT}px`,
              width: '100%',
              zIndex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: justify,
              gap: '16px',
              padding: '24px',
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                pointerEvents: 'auto',
              }}
            >
              {children}
            </div>

            <span
              style={{
                position: 'absolute',
                bottom: '12px',
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.72)',
                background: 'rgba(5, 9, 26, 0.48)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                borderRadius: '999px',
                padding: '4px 10px',
                backdropFilter: 'blur(8px)',
              }}
            >
              Scroll here ↕ — only the 1600px background moves behind the fixed
              button
            </span>
          </div>
        </div>
      </GlassProvider>
    </div>
  );
};

const preview: Preview = {
  globalTypes: {
    backdrop: {
      description: 'Optical backdrop behind Fluid Glass components',
      toolbar: {
        title: 'Backdrop',
        icon: 'photo',
        items: [
          { value: 'horizon', title: 'Horizon & Tree' },
          { value: 'aurora', title: 'Aurora Mesh' },
          { value: 'grid', title: 'Refraction Grid' },
          { value: 'none', title: 'CSS Gradient Only' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    backdrop: 'horizon',
  },
  decorators: [
    (Story, context) => {
      const preset = (context.globals.backdrop as ToolbarBackdrop) ?? 'horizon';
      const justify =
        (context.parameters.stageJustify as 'center' | 'flex-start' | undefined) ??
        'center';
      return (
        <StageDecorator preset={preset} justify={justify}>
          <Story />
        </StageDecorator>
      );
    },
  ],
  parameters: {
    layout: 'padded',
    controls: {
      matchers: {
        color: /(background|color|tintColor)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
