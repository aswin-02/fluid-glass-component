# Changelog

## 0.1.0

First public release of [fluid-glass-component on npm](https://www.npmjs.com/package/fluid-glass-component/v/0.1.0).

- Add React 19 glass surfaces, buttons, and form controls with CSS backdrop blur and optional WebGL refraction.
- Include interactive Storybook examples for foundations, components, and form controls.

- Release shared WebGL textures when the last surface stops using them and reuse animated uploads across surfaces in the same frame.
- Keep segmented controls keyboard accessible when options change, and move focus into split menus on open and back to the trigger on selection.
- Use visible copy button labels as accessible names while preserving explicit labels and icon-only defaults.
- Package React glass controls and foundations with ESM, CommonJS, CSS and TypeScript declarations.
- Add a component generator, ESLint checks and server-rendering tests.
- Add local installation instructions and a Storybook getting started guide.
