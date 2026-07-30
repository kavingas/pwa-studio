# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a custom Adobe Commerce PWA Studio storefront built on top of `@magento/venia-concept`. It connects to a Magento 2 / Adobe Commerce backend and renders as a React single-page application served by an UPWARD-compliant server.

Backend URL: configured in `.env` as `MAGENTO_BACKEND_URL`.

## Commands

```bash
# Development server (HTTPS, hot reload)
npm run watch

# Production build
npm run build

# Development build (unminified)
npm run build:dev

# Lint JS files
npm run lint

# Format code
npm run prettier:fix

# Check formatting without writing
npm run prettier:check

# Storybook component explorer
npm run storybook

# UPWARD staging server (serves built dist/)
npm start
```

> **Note:** `npm run build` sets `NODE_OPTIONS=--openssl-legacy-provider` automatically. Webpack 4 requires Node ≤18 or this flag on newer Node versions.

## Architecture

### Entry Points

- `src/index.js` — bootstraps the React tree, attaches Redux store, registers the service worker, and wires online/offline events.
- `src/store.js` — creates the Redux store by combining reducers and enhancers from `@magento/peregrine`.
- `src/drivers.js` — re-exports routing primitives (`Link`, `Route`, etc.) and `Adapter` from `@magento/venia-ui/lib/drivers`, making them available project-wide as `@magento/venia-drivers` (see `package.json` `browser` field alias).

### Key Package Dependencies

| Package | Role |
|---|---|
| `@magento/peregrine` | Business logic: React hooks, Redux reducers/enhancers, GraphQL queries |
| `@magento/venia-ui` | UI component library (CSS Modules + Tailwind) |
| `@magento/pwa-buildpack` | Webpack config, UPWARD dev server, BuildBus target system |
| `@magento/pwa-theme-venia` | Tailwind preset (design tokens, breakpoints) |
| `@magento/pagebuilder` | Adobe Commerce PageBuilder content renderer |
| `@apollo/client` | GraphQL client; mutations queue via `@adobe/apollo-link-mutation-queue` |

### Customization via Targets (BuildBus)

`local-intercept.js` is the project's intercept file. Buildpack's **BuildBus** calls it last during the build, allowing you to tap targets declared by any dependency. Currently empty — add `targetProvider.tap(...)` calls here to override or extend behavior (routes, reducers, component wrappers, etc.) without forking upstream packages.

### Styling

- Components use **CSS Modules** (`.module.css` files) scoped per component.
- **Tailwind** classes are composed *inside* CSS Modules using `composes: <class> from global;` — direct className usage in JSX is not the pattern here.
- `tailwind.config.js` uses the Venia preset and sets the variant separator to `_` instead of `:` (CSS Modules incompatibility).
- PostCSS pipeline: `autoprefixer` + `tailwindcss`.

### Service Worker

`src/ServiceWorker/` implements a Workbox-based service worker:
- `sw.js` — entry point; imports and wires all handlers.
- `registerRoutes.js` — defines caching strategies (CacheFirst for images, StaleWhileRevalidate for static assets, NetworkFirst for API).
- `Utilities/imageCacheHandler.js` — custom handler for resized image variants; avoids caching duplicates by finding a same-or-larger cached version.
- Registered in `src/registerSW.js` at `/sw.js`.

### Webpack Configuration

`webpack.config.js` extends the Buildpack base config and:
- Fetches `MAGENTO_MEDIA_BACKEND_URL`, store config, and GraphQL `possibleTypes` at build time from the backend.
- Injects `POSSIBLE_TYPES`, `STORE_NAME`, `STORE_VIEW_CODE`, `AVAILABLE_STORE_VIEWS`, `DEFAULT_LOCALE`, `DEFAULT_COUNTRY_CODE`, and `__DEV__` as compile-time constants via `DefinePlugin`.
- Strips UPWARD mustache from `template.html` during `watch` mode by writing a `template.generated.html`.
- Adds `../extensions/` to Babel's include paths for optional local extension packages.

### Environment Configuration

All runtime/build-time configuration lives in `.env`. Key variables:
- `MAGENTO_BACKEND_URL` — required; the Magento store URL.
- `MAGENTO_BACKEND_EDITION` — `AC` (Adobe Commerce) or `MOS` (Magento Open Source).
- `STORE_VIEW_CODE` / `USE_STORE_CODE_IN_URL` — multistore configuration.
- `UPWARD_JS_UPWARD_PATH` — path to UPWARD spec (default: `upward.yml`).
