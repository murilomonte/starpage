# Starpage

A personal, configurable start page. Everything — layout, theme, wallpaper, shortcuts and search engines — lives in a single `config.yaml`, so you can make it yours without touching the code.

Starpage is fully static: it is built with Vite and React and can be hosted anywhere that serves files, such as GitHub Pages.

> **Status:** early development. The clock, search, shortcuts, weather and tasks widgets, the GitHub Pages deploy and the theme (including colors generated from the wallpaper) work; wallpaper rotation, a settings screen and more widgets are on the way.

## Features

- **One config file.** `public/config.yaml` controls the whole page and is validated on load: mistakes show up on screen with the exact field, like `shortcuts[2].url`.
- **Free layout.** Place each widget in any of the 9 positions of a 3×3 grid, and pick a separate order for phones.
- **Search with `@`.** Type `@` to pick a search engine, or `@key terms` to search with it right away.
- **Weather and tasks.** Current weather for your location or a city of your choice, and a to-do list saved in your browser.
- **Colors from your wallpaper.** A Material You color scheme generated from the wallpaper or an accent color, or one you write yourself, in light and dark mode.
- **Your look.** Wallpaper with optional blur, frosted glass widgets, font and icons.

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
| `weather`   | Current temperature and conditions, day or night             | `weather.fallback`, `weather.units`                      |
| `tasks`     | To-do list saved only in your browser                        | None                                                     |

Search engines use `{query}` where the search terms go:

```yaml
search:
  default: ddg
  engines:
    - key: ddg
      name: DuckDuckGo
      url: https://duckduckgo.com/?q={query}
```

### Weather

The weather comes from [Open-Meteo](https://open-meteo.com) and is updated every 30 minutes. If an update fails, the widget keeps showing the last weather along with when it was fetched.

The widget shows the weather for:

1. **Your browser location**, after you click **Use my location**. Once you have allowed it, the page uses it on every visit without asking again. Its city name comes from [BigDataCloud](https://www.bigdatacloud.com), in the language of `locale`, and a pin next to the name shows that the location is automatic.
2. **`weather.fallback`**, a place set in the config, when there is no browser location.

```yaml
weather:
  fallback:
    name: Lisbon, Portugal
    latitude: 38.72
    longitude: -9.14
  units: metric # metric (°C) or imperial (°F)
```

Use the center of a city for `fallback`, never your address: the config file is public. The fallback is commented out in the example config, so a copy made from the template does not show someone else's city.

**Privacy:** the browser location is saved only in your browser and never goes into `config.yaml`. Coordinates are rounded to about 1 km before they are sent to Open-Meteo for the weather, and to BigDataCloud for the city name.

### Tasks

The `tasks` widget is a simple to-do list: click **+** to add a task (Enter adds it, Escape closes the field), click a task to mark it as done, and use the × that appears on hover to remove it.

Tasks are saved only in the browser where you added them. They are not in `config.yaml`, are not shared between browsers or devices, and are lost if you clear the site's data.

### Wallpaper

Put your images in `public/wallpapers/` and select one by file name. JPEG, PNG, WebP and AVIF files are supported (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`).

```yaml
theme:
  wallpaper:
    selected: beach.jpg
```

Use `selected: null` for no wallpaper. `npm run validate` warns when the selected file is not in the folder.

### Colors

`theme.colors.source` sets where the colors come from:

| Source      | Colors                                                             |
| ----------- | ------------------------------------------------------------------ |
| `default`   | Generated from `theme.colors.accent`                               |
| `wallpaper` | Generated from the main color of the selected wallpaper            |
| `user`      | Your own color scheme, written in `public/colors.yaml` (see below) |

```yaml
theme:
  mode: auto # auto, light or dark
  colors:
    source: wallpaper
    accent: "#485898"
    variant: tonal-spot
    contrast: 0
```

`default` and `wallpaper` use [Material You](https://m3.material.io/styles/color/overview) to build a full scheme for light and dark mode from a single color:

- `variant` sets the style of the scheme: `tonal-spot` (the default), `vibrant`, `expressive`, `neutral`, `fidelity`, `content`, `monochrome`, `rainbow` or `fruit-salad`.
- `contrast` goes from `-1` (less contrast) to `1` (more contrast); `0` is the standard.

The main color of each wallpaper is computed when the site is built, so the page shows the right colors from the first visit. With `source: wallpaper` and no wallpaper selected, the colors come from `accent`, as with `default`.

`mode: auto` follows the light or dark setting of the system. The page remembers the last theme and applies it before anything else loads, so it opens without a flash of the wrong colors.

#### Your own colors

With `source: user`, the colors come from `public/colors.yaml`. It needs every color for both light and dark mode, as hex values:

```yaml
light:
  background: "#f8faf5" # page background, behind the wallpaper
  container: "#ffffff" # widgets and dialogs
  containerHigh: "#eef2ea" # fields and selected items inside widgets
  text: "#1a1c19" # main text
  textMuted: "#5c6359" # secondary text, like the date and placeholders
  accent: "#4a7c59" # buttons, toggles and selections
  onAccent: "#ffffff" # text and icons on top of the accent color
  border: "#c2c8bd" # borders and dividers

dark:
  # the same colors for dark mode
```

`colors.yaml` is validated just like `config.yaml`, with the same error messages on screen and in the build. The example file in the repository is a good starting point.

### Blur

Both blurs take an intensity in pixels, from 0 to 64:

```yaml
theme:
  blur:
    elements: # frosted glass behind widgets
      enabled: true
      intensity: 12
    wallpaper: # blur on the wallpaper itself
      enabled: true
      intensity: 20
```

### Icons

Starpage ships with [Lucide](https://lucide.dev) icons. To use your own, set `theme.icons: user` and add SVG files with the same name to `public/icons/` (for example, `public/icons/search.svg`). Icons missing from that folder keep the built-in version. Icons are drawn in the current text color, so any SVG works regardless of its own colors.

## Deploying to GitHub Pages

The repository includes a workflow that tests, builds and publishes the page on every push to `main`. To turn it on in your copy:

1. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Open the **Actions** tab, select **Deploy to GitHub Pages** and click **Run workflow** (or push any commit).

The page is published at `https://<user>.github.io/<repository>/`. The base path is detected automatically, so the same workflow also works for a `<user>.github.io` repository and for a custom domain, with no changes to the code.

From then on, editing `public/config.yaml` and pushing is all it takes to update the page.

### When the config has errors

- **On GitHub:** the build validates `public/config.yaml` (and `public/colors.yaml`) and stops if it has errors, so the published page keeps the last working version. The failed run in the **Actions** tab marks each error on its line of the file.
- **In the browser:** the page remembers the last valid config and shows it right away on the next visit. If a newer config turns out to be invalid (for example, while running `npm run dev`), the page keeps working with the previous one and shows a notice listing the errors. Without a previous config, the errors take up the whole page.

### Sharing your copy as a template

To let others start from your copy with **Use this template**, open **Settings → General** and check **Template repository**. `public/config.yaml` is meant to be an example: whoever uses the template edits it to make the page theirs.

## Building

```sh
npm run build
```

The build validates `public/config.yaml` and `public/colors.yaml` first and stops if they have errors. The site is written to `dist/`. To host it somewhere other than GitHub Pages, upload that folder. If it will be served from a subpath, such as `https://user.github.io/starpage/`, set the base path when building:

```sh
STARPAGE_BASE=/starpage/ npm run build
```

The built page has a Content Security Policy that allows requests only to the site itself, Open-Meteo and BigDataCloud. If you add a feature that loads anything from another domain, add that domain to `plugins/csp.ts`.

## Scripts

| Command                | Description                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Start the development server                                    |
| `npm run build`        | Validate the config, type-check and build the site into `dist/` |
| `npm run preview`      | Serve the built site locally                                    |
| `npm run validate`     | Check `public/config.yaml` and `public/colors.yaml` for errors  |
| `npm test`             | Run the tests                                                   |
| `npm run typecheck`    | Type-check the project                                          |
| `npm run format`       | Format the code with Prettier                                   |
| `npm run format:check` | Check the formatting                                            |

## License

Starpage is licensed under the [GNU General Public License v3.0](LICENSE).

The built-in icons are from [Lucide](https://lucide.dev), licensed under the [ISC License](src/assets/icons/LICENSE).
