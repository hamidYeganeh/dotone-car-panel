# DotOne Trip

Persian in-car dashboard for DotOne. Use Node 22 or newer.

```sh
npm ci
npm run dev
npm run check
npm run build
```

Open [localhost:3000](http://localhost:3000). Edit the sample trip, driver, stories and VOD titles in [dashboard.json](app/data/dashboard.json). The dashboard uses the DotOne tokens and Vazirmatn font from the bundled design system.

The interactive map uses [OpenFreeMap](https://openfreemap.org/) street tiles with [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/). The sample drive between East and West Taban Street follows OpenStreetMap roads using a bundled [OSRM route](app/data/trip-route.json). The car position and arrival time are fixtures. The map needs internet access for its street tiles. The bundled [Tehran road extract](public/trip/tehran-roads.json) uses OpenStreetMap data from OpenFreeMap’s 2026-11-01 OpenMapTiles snapshot under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

The browser queries Open-Meteo for the sample destination's weather. A labeled fixture reading appears while the live reading is unavailable. The support dialog and trip route are samples. VOD titles play the bundled sample videos.

[Sample video credits and licenses](public/trip/media-credits.txt)

## Publish on GitHub Pages

Each push to `main` runs the `car-panel-pages` workflow. Configure the `CAR_PANEL_DEPLOY_KEY` Actions secret with the private key for the demo repository’s write-enabled deploy key before publishing. It builds the panel as static files and publishes them to the public repo `amirsalehi-tech/dotone-car-panel-demo` (branch `gh-pages`), served at https://amirsalehi-tech.github.io/dotone-car-panel-demo/. Only the built files are public; the source stays in this repo. The workflow can also be started by hand from the Actions tab.

Build the static site locally the same way:

```bash
STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/dotone-car-panel-demo npm run build   # files in out/
```

Static mode has no server: files from `public/` go through `asset()` (it adds the site's folder), the weather is fetched from the browser, and the story viewer opens from the dashboard using local state.

Set `TRIP_SUPPORT_PHONE` to the support number in the app environment to enable the call button.
