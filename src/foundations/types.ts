import type {
  ButtonHTMLAttributes,
  ElementType,
  HTMLAttributes,
  ReactNode,
} from 'react';

export type GlassVariant = 'clear' | 'frosted' | 'tinted' | 'dark';
export type GlassRenderMode = 'auto' | 'webgl' | 'css';
export type GlassElevation = 'none' | 'sm' | 'md' | 'lg' | 'floating';
export type GlassPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';
export type GlassDividerOrientation = 'horizontal' | 'vertical';
export type GlassDividerVariant = 'subtle' | 'luminous' | 'etched';

export interface GlassBackdropState {
  /** Backing texture source (HTMLImageElement or HTMLCanvasElement) */
  source: HTMLImageElement | HTMLCanvasElement | null;
  /** Natural width of the texture source */
  sourceWidth: number;
  /** Natural height of the texture source */
  sourceHeight: number;
  /** Monotonic version incremented when source changes or updates */
  version: number;
  /** Whether the backdrop is actively animating (e.g., animated canvas) */
  animated: boolean;
  /** Container element that the backdrop covers */
  containerEl: HTMLElement | null;
}

export interface GlassMaterialConfig {
  /** Default visual preset across nested glass components */
  variant?: GlassVariant;
  /** Default rendering engine */
  mode?: GlassRenderMode;
  /** Frosted blur strength multiplier (0 = crystal clear, 1 = default, 2 = heavy) */
  blur?: number;
  /** Edge meniscus refraction intensity (0 = flat, 1 = default, 2 = strong) */
  refraction?: number;
  /** Subtle RGB chromatic dispersion along the refracted rim (0 to 2) */
  dispersion?: number;
  /** Specular rim & caustic highlight intensity (0 to 2) */
  specular?: number;
  /** Optical center magnification (1 = 1:1, >1 = zoom in) */
  magnification?: number;
  /** Optional tint color (hex or rgb/rgba) */
  tintColor?: string;
  /** Tint overlay opacity (0 to 1) */
  tintOpacity?: number;
  /** Enables pointer-tracking hover sheen overlay and hover elevation feedback */
  hoverOverlay?: boolean;
  /** Enables spring compression and bounce-off click animation */
  clickAnimation?: boolean;
}

export interface GlassProviderProps extends GlassMaterialConfig {
  /** Image URL, Canvas element, or Image element used as the shared optical backdrop */
  backdropSrc?: string | HTMLImageElement | HTMLCanvasElement | null;
  /** Whether the backdrop texture updates continuously */
  animated?: boolean;
  /** Object-fit behavior matching the visual backdrop behind glass elements */
  objectFit?: 'cover' | 'fill';
  children: ReactNode;
  className?: string;
}

export interface GlassSurfaceProps
  extends HTMLAttributes<HTMLElement>,
    GlassMaterialConfig {
  /** Element or component tag to render (default: 'div') */
  as?: ElementType;
  /** Optional button type when `as="button"` */
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
  /** Disabled flag when rendered as a button or disabled surface */
  disabled?: boolean;
  /** Optional direct backdrop image URL (overrides GlassProvider backdrop) */
  backdropSrc?: string;
  /** Corner radius in CSS px or 'pill' for full capsule rounding */
  radius?: number | 'pill';
  /** Elevation shadow preset */
  elevation?: GlassElevation;
  /** Enable or disable the GlassHighlight specular/sheen layer */
  highlight?: boolean;
  /** Optional external spring press ref synced into the WebGL shader */
  pressRef?: React.RefObject<number>;
  /** Explicit pressed state synced into the WebGL shader */
  pressed?: boolean;
  children?: ReactNode;
}

export interface GlassContainerProps extends GlassSurfaceProps {
  /** Inner spacing preset */
  padding?: GlassPadding;
  /** Flex layout direction */
  direction?: 'row' | 'column';
  /** Gap between children in CSS px */
  gap?: number;
  /** Align items */
  align?: 'start' | 'center' | 'end' | 'stretch';
  /** Justify content */
  justify?: 'start' | 'center' | 'end' | 'between';
  /** Optional max width (number in px or CSS string) */
  maxWidth?: number | string;
}

export interface GlassPanelProps extends GlassContainerProps {
  /** Optional panel header slot rendered above a translucent divider */
  header?: ReactNode;
  /** Optional panel footer slot rendered below a translucent divider */
  footer?: ReactNode;
}

export interface GlassDividerProps extends HTMLAttributes<HTMLHRElement> {
  /** Line direction */
  orientation?: GlassDividerOrientation;
  /** Visual styling preset */
  variant?: GlassDividerVariant;
  /** Horizontal or vertical margin inset in px */
  inset?: number;
}

export interface GlassOverlayProps extends HTMLAttributes<HTMLDivElement> {
  /** Controls visibility */
  open?: boolean;
  /** Backdrop blur in CSS px */
  blur?: number;
  /** Dimming opacity (0 to 1) */
  dim?: number;
  /** Optional tint color for the scrim */
  tintColor?: string;
  /** Whether overlay is fixed to viewport or absolute inside parent container */
  fixed?: boolean;
  /** Open/close transition duration in ms (default: 240) */
  duration?: number;
  /** Called when clicking the overlay backdrop itself */
  onDismiss?: () => void;
  children?: ReactNode;
}

export interface GlassLensProps extends GlassSurfaceProps {
  /** Width and height convenience for circular/squircle lenses (px) */
  size?: number;
}

export interface GlassHighlightProps extends HTMLAttributes<HTMLDivElement> {
  /** Specular & caustic intensity (0 to 2) */
  intensity?: number;
  /** Pointer X in [0..1] for dynamic sheen */
  pointerX?: number;
  /** Pointer Y in [0..1] for dynamic sheen */
  pointerY?: number;
  /** Controls visibility of the hover pointer sheen (0..1) */
  pointerActive?: number;
  /** Show top/bottom caustic gradient overlay */
  caustic?: boolean;
  /** Show directional specular rim */
  rim?: boolean;
}
