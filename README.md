# Fluid Glass Component

[![npm version](https://img.shields.io/npm/v/fluid-glass-component)](https://www.npmjs.com/package/fluid-glass-component)
[![npm monthly downloads](https://img.shields.io/npm/dm/fluid-glass-component)](https://www.npmjs.com/package/fluid-glass-component)

React 19 controls and layout primitives for translucent interfaces. Use CSS for glass over live page content, or supply an image or canvas for WebGL refraction. The library ships TypeScript declarations, ES modules, CommonJS and one shared stylesheet.

[View fluid-glass-component on npm](https://www.npmjs.com/package/fluid-glass-component)

![A scrolling backdrop refracts through a stationary GlassSurface](https://raw.githubusercontent.com/aswin-02/fluid-glass-component/main/docs/assets/glass-surface-refraction.gif)

GlassSurface refracts the backdrop as it scrolls behind the glass.

## Try it locally

Use Node.js 24 and pnpm 10.34.1 (the versions used for development).

```sh
pnpm install --frozen-lockfile
pnpm storybook
```

Open [Storybook](http://localhost:6006) to explore the controls. Change the backdrop in the toolbar and compare variants in the same scene. Run `pnpm dev` for the standalone demo.

## Install in another React app

Install the published package in your React app.

```sh
pnpm add fluid-glass-component
```

To try a local build, run `pnpm pack` in this repository and install the generated archive using its actual path.

```sh
pnpm add /path/to/fluid-glass-component-0.1.0.tgz
```

The host app supplies `react` and `react-dom` 19.x. For TypeScript, use matching React type packages. Import the CSS once in your application entry point or root layout.

```tsx
import 'fluid-glass-component/style.css';
import { FluidGlassButton, GlassCopyButton, GlassPanel } from 'fluid-glass-component';

export function InvitePanel({ url, onShare }: { url: string; onShare: () => void }) {
  return (
    <GlassPanel header="Invite teammates" variant="frosted">
      <GlassCopyButton value={url} copiedLabel="Copied">Copy link</GlassCopyButton>
      <FluidGlassButton type="button" variant="dark" onClick={onShare} rippleEnabled>
        Share invite
      </FluidGlassButton>
    </GlassPanel>
  );
}
```

For frameworks with server components, keep event handlers inside a client component. Use a secure browser context for clipboard actions. Give icon-only buttons an accessible name with `aria-label`.

## Choose a rendering mode

| Mode | When to use it |
| --- | --- |
| `css` | The background is live HTML, or you want to avoid WebGL work. |
| `auto` | The default. Uses WebGL when a suitable texture and renderer are available, with CSS fallback. |
| `webgl` | Request the optical renderer with an explicit backdrop texture. |

The texture should match the visible background. Place a local image at `/coast.jpg` and use the same URL for both layers. For remote images, the host must allow cross-origin access.

```tsx
import { GlassProvider, FluidGlassButton } from 'fluid-glass-component';

export function Hero() {
  return (
    <GlassProvider backdropSrc="/coast.jpg" objectFit="cover" mode="auto">
      <div style={{ background: 'center / cover url(/coast.jpg)', padding: 80 }}>
        <FluidGlassButton variant="clear" refraction={1.1} size="lg">
          Explore
        </FluidGlassButton>
      </div>
    </GlassProvider>
  );
}
```

### FluidGlassButton

| Prop | Options or behavior |
| --- | --- |
| `variant` | `clear`, `frosted`, `tinted`, `dark` |
| `size` | `sm`, `md` (default), `lg`, `icon` |
| `radius` | `pill` (default) or a number in pixels |
| `loading` | Shows a spinner and disables interaction |
| `leftIcon`, `rightIcon` | React nodes alongside the label |
| `hoverOverlay`, `clickAnimation`, `rippleEnabled` | Toggle hover, press and ripple effects |
| `blur`, `refraction`, `dispersion`, `specular` | Adjust the material and optical effects |
| `tintColor`, `tintOpacity` | Hex or RGB color and opacity from 0 to 1 |

Native button attributes and refs are supported. Check contrast over the lightest and darkest areas of your background.

### Other public exports

- **Actions** include `GlassActionBar`, `GlassButtonGroup`, `GlassCopyButton`, `GlassFloatingActionButton`, `GlassIconButton`, `GlassLoadingButton`, `GlassSegmentedControl`, `GlassSplitButton` and `GlassToggleButton`.
- **Foundations** include `GlassProvider`, `GlassSurface`, `GlassPanel`, `GlassContainer`, `GlassDivider`, `GlassHighlight`, `GlassLens` and `GlassOverlay`.
- **Hooks** include `useGlassContext`, `useGlassWebGL` and `useSpringPress`.

Import components and types such as `FluidGlassButtonProps` from the package root. Internal file paths can change.

## Add a component

```sh
pnpm create-component GlassCard
pnpm check
```

The generator creates a starter built on `GlassSurface` under `src/components/GlassCard/`, including styles, props, a story, a React Testing Library test and a local export. It registers the component in `src/components/index.ts` and adds a server-rendering test under `tests/`. Replace the sample with the intended behavior and add coverage for interaction states. Storybook discovers `*.stories.tsx` automatically.

Keep shared primitives in `src/foundations/components`, hooks in `src/foundations/hooks` and WebGL code in `src/foundations/rendering`. The public entry point is `src/index.ts`. Keep demo-only code out of that import tree.

## Checks and builds

| Command | Result |
| --- | --- |
| `pnpm check` | TypeScript, ESLint, component tests, library build and package tests |
| `pnpm typecheck` / `pnpm lint` | Run individual checks |
| `pnpm build` | Create JS, declarations and CSS in `dist/` |
| `pnpm test` | Run Vitest against the source using jsdom. No build needed. |
| `pnpm test:watch` | Rerun affected tests while editing. |
| `pnpm test:a11y` | Audit the action controls with axe-core. |
| `pnpm test:package` | Check exports, CSS and server rendering against the existing build. |
| `pnpm test:coverage` | Rebuild and report Node coverage for the package tests only. |
| `pnpm build:demo` / `pnpm preview` | Build and serve `demo-dist/` |
| `pnpm build-storybook` | Generate static documentation in `storybook-static/` |
| `pnpm pack` | Rebuild and package the library for local installation |

## Testing components

Keep behavior tests beside the component in `*.test.tsx` files. Query controls by role and accessible name, then check observable outcomes such as focus, selection, pending states and callbacks. Run one suite with `pnpm test GlassSurface`. The generator also adds a separate smoke test against the package entry point.

The jsdom suite checks CSS fallback when no texture is available. It cannot verify rendered WebGL pixels or text contrast. The axe audit excludes color contrast. Check the actual backgrounds and keyboard focus in Storybook before releasing.

### Optional browser comparison

Use Node 24 and install the Playwright browser with `pnpm exec playwright install chromium`, or set `CHROME_PATH` to a Chrome executable. Run `pnpm test:visual --update` once on a trusted machine. Review `tests/screenshots/buttons.png` before committing it as the baseline. Then run `pnpm test:visual` on the same browser, OS and fonts. It activates the toggle with Space and compares the button row against the approved PNG. Inspect `test-results/buttons.png` on failure. This exact comparison runs separately from `pnpm check`.

## Release checklist

1. Run `pnpm check`, build the demo and Storybook, and verify keyboard navigation and rendering in a browser.
2. Update the version and [changelog](CHANGELOG.md). Run `pnpm pack` and install the archive in a clean application.
3. Before a public release, confirm the package name and verify that the archive includes the license and third-party notices. Remove the private flag only when ready to publish.
4. Review `npm publish --dry-run` before publishing. Deploy the contents of `storybook-static/` separately to a static host.

## Acknowledgements

The rendering engine draws on [Liquid Glass Shader](https://codepen.io/shingidad/pen/jEPxMgW) by shingidad, featured in [CSS-Tricks](https://css-tricks.com/getting-clarity-on-apples-liquid-glass/). Selected action icons use designs from [Feather](https://feathericons.com/).

## License

Copyright (c) 2026 Aswin. Licensed under the [MIT License](./LICENSE).

See [Third-party notices](./THIRD_PARTY_NOTICES.md) for the shader and icon credits and license terms.
