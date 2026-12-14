# Starpage

A personal, configurable start page. Everything — layout, theme, wallpaper, shortcuts and search engines — lives in a single `config.yaml`, so you can make it yours without touching the code.

Starpage is fully static: it is built with Vite and React and can be hosted anywhere that serves files, such as GitHub Pages.

> **Status:** early development. The clock, search and shortcuts widgets work; the deploy workflow, colors generated from the wallpaper, wallpaper rotation, a settings screen and more widgets are on the way.

## Features

- **One config file.** `public/config.yaml` controls the whole page and is validated on load: mistakes show up on screen with the exact field, like `shortcuts[2].url`.
- **Free layout.** Place each widget in any of the 9 positions of a 3×3 grid, and pick a separate order for phones.
- **Search with `@`.** Type `@` to pick a search engine, or `@key terms` to search with it right away.
- **Your look.** Wallpaper with optional blur, frosted glass widgets, light and dark mode, accent color, font and icons.

## Getting started

You need [Node.js](https://nodejs.org) 22.18 or newer.

1. Create your own copy: on GitHub, use **Use this template** (or fork or clone the repository).
2. Install the dependencies and start the development server:

   ```sh
   npm install
   npm run dev
   ```

3. Edit `public/config.yaml` and reload the page.

## Configuration

`public/config.yaml` documents every option in its comments. Every field is optional: anything left out uses its default.

> The config file is public. Never put passwords, tokens or other secrets in it.

### Layout

On larger screens the page is a 3×3 grid. Widgets in the same position are stacked in the order listed, and each widget can be placed only once:

```yaml
layout:
  desktop:
    bottom-left: [clock, search]
    middle-right: [shortcuts]
  mobile: [clock, search, shortcuts]
```

The positions are `top-left`, `top-center`, `top-right`, `middle-left`, `middle-center`, `middle-right`, `bottom-left`, `bottom-center` and `bottom-right`.

On small screens the widgets become a single column. `layout.mobile` sets their order; widgets left out of it follow in reading order of the desktop layout.

### Widgets

| Widget      | What it does                                                 | Options                                                  |
| ----------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| `clock`     | Large time and date in your language                         | `clock.format`, `clock.showDate`                         |
| `search`    | Search bar; `@` picks one of your search engines             | `search.default`, `search.engines`, `search.placeholder` |
| `shortcuts` | Bar of links, vertical on the sides and horizontal elsewhere | `shortcuts` (name, url, enabled)                         |

Search engines use `{query}` where the search terms go:

```yaml
search:
  default: ddg
  engines:
    - key: ddg
      name: DuckDuckGo
      url: https://duckduckgo.com/?q={query}
```

### Wallpaper

Put your images in `public/wallpapers/` and select one by file name:

```yaml
theme:
  wallpaper:
    selected: beach.jpg
  blur:
    wallpaper:
      enabled: true
      intensity: 8
```

### Icons

Starpage ships with [Lucide](https://lucide.dev) icons. To use your own, set `theme.icons: user` and add SVG files with the same name to `public/icons/` (for example, `public/icons/search.svg`). Icons missing from that folder keep the built-in version. Icons are drawn in the current text color, so any SVG works regardless of its own colors.

## Building

```sh
npm run build
```

The build validates `public/config.yaml` first and stops if it has errors. The site is written to `dist/`. If it will be served from a subpath, such as `https://user.github.io/starpage/`, set the base path when building:

```sh
STARPAGE_BASE=/starpage/ npm run build
```

## Scripts

| Command                | Description                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Start the development server                                    |
| `npm run build`        | Validate the config, type-check and build the site into `dist/` |
| `npm run preview`      | Serve the built site locally                                    |
| `npm run validate`     | Check `public/config.yaml` for errors                           |
| `npm test`             | Run the tests                                                   |
| `npm run typecheck`    | Type-check the project                                          |
| `npm run format`       | Format the code with Prettier                                   |
| `npm run format:check` | Check the formatting                                            |

## License

Starpage is licensed under the [GNU General Public License v3.0](LICENSE).

The built-in icons are from [Lucide](https://lucide.dev), licensed under the [ISC License](src/assets/icons/LICENSE).
