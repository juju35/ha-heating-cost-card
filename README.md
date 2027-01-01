# ha-heating-cost-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-heating-cost-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-heating-cost-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-heating-cost-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-heating-cost-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-heating-cost-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-heating-cost-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-heating-cost-card)](https://github.com/juju35/ha-heating-cost-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-heating-cost-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/icon.svg" alt="Heating Cost Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-heating-cost-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.nordpoolgroup.com"><img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/nordpool.png" alt="Nord Pool" height="48"></a>&nbsp;&nbsp;
  <a href="https://tibber.com"><img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/tibber.png" alt="Tibber" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.shelly.com"><img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/shelly.png" alt="Shelly" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.met.no"><img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/met.png" alt="Met.no" height="48"></a>
</p>

An illustrated Lovelace card for the **cost of heating**: what 1 kWh of heat costs from each source — heat pump, wood logs, pellets, gas, heating oil, electric heaters —, the cheapest right now and the outside temperature at which that changes, and what the winter has cost month by month.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-heating-cost-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Heating cost](#screenshots) | `custom:heating-cost-card` | The cheapest of your sources right now and when it changes with the weather, every source ranked by the price of 1 kWh of heat with yours marked, and this winter month by month with what it saved, under the boiler room drawn in the header. |
| [Heating cost mini](#heating-cost-mini) | `custom:heating-cost-mini-card` | The header alone: the cheapest of yours and its price, the status, with a zoom to the full card. |

| Heat pump cheapest | A cheaper source |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-home.png" alt="Heat pump cheapest" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-switch.png" alt="A cheaper source" width="400"> |

## Features

- **The price of 1 kWh of heat** for each source: its price (a number, or a sensor such as a spot price) divided by the energy in one unit (`kwh_per_unit`: 10 kWh in a litre of heating oil, 4.8 in a kilogram of pellets, 1,700 in a stere of logs…) and by its efficiency, or a heat pump's COP; a price per bag with `pack` (*6.20 € per 15 kg*)
- **The ranking**: every source with its bar, green within 25 % of the cheapest, amber up to twice its price, red beyond; the line under it gives its price and efficiency, or the heat pump's COP; the sources marked `installed` carry a **yours** badge
- **The advice**: *Cheapest right now* among yours, with its COP and price; for a heat pump on a **COP curve**, the outside temperature under which another source of yours wins (*Pellets wins under −4 °C*), or above which the heat pump wins again
- **A cheaper source** that is not yours (by more than 15 %): the status turns amber, *Heat pump would be cheaper*, with both prices
- **The heat pump's COP**: fixed (`cop`), from a sensor, or on a curve of the outside temperature (`cop_curve`), read in the outside sensor's own unit (°C or °F)
- **This winter**, month by month from October (`season_start` for another month, 4 south of the equator): each source's cost sensor, or its energy sensor times its price, from the recorder's monthly statistics; the current month projected to its end; the total and an estimate of what it **saved** against heating with the dearest of your own sources (`installed`), else with electric heaters when listed — never against a source you do not have (once the season is over: the whole last season)
- **Illustrated header**: the boiler room — the heat pump's outdoor unit through the window (its **fan spins** while a heat pump is yours), the wall-hung boiler (its screen lit for gas or oil), a radiator (warm for electric heating), the stove and its flue (its **flame** for pellets or logs), a bag of pellets and a basket of logs; a green light on the floor under the cheapest source; night with a dark theme
- **Mini card**: the header alone, its zoom button opens the full card in place
- **Tap a source** with a price sensor to open its details
- Visual editor for both cards (the sources stay in YAML), light and dark themes, 22 languages, no external dependency

## Supported integrations

Any sensor with a price, an energy or a cost works. Among the integrations that give them:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/nordpool.png" alt="Nord Pool" width="16"> | [Nord Pool](https://www.home-assistant.io/integrations/nordpool/) (built in) | The electricity spot price, for the heat pump and the electric heaters |
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/tibber.png" alt="Tibber" width="16"> | [Tibber](https://www.home-assistant.io/integrations/tibber/) (built in) | The electricity price of the hour, the energy used |
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/shelly.png" alt="Shelly" width="16"> | [Shelly](https://www.home-assistant.io/integrations/shelly/) (built in) | The energy a heat pump or the electric heaters use, for the winter |
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/images/met.png" alt="Met.no" width="16"> | [Met.no](https://www.home-assistant.io/integrations/met/) (built in) | The temperature outside, for the heat pump's COP curve |
| | [Energy](https://www.home-assistant.io/docs/energy/) / [Utility Meter](https://www.home-assistant.io/integrations/utility_meter/) (built in) | Energy and cost sensors (`total_increasing`), such as the cost sensors the Energy dashboard creates |

## Prerequisites

- Home Assistant 2024.8 or later
- The prices of your energies: numbers in YAML, or sensors
- For the winter: an energy or cost sensor per source with long-term statistics (`state_class: total_increasing` or `total`)

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-heating-cost-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-heating-cost-card` — Type: **Dashboard**
3. Open **Heating Cost Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-heating-cost-card/ha-heating-cost-card.js`.

### Manual

1. Download `ha-heating-cost-card.js` and the `ha-heating-cost-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-heating-cost-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-heating-cost-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

The sources are a list: they are set in YAML; every other option is in the visual editor.

```yaml
type: custom:heating-cost-card
outside: sensor.outdoor_temperature
sources:
  - type: heat_pump
    price: sensor.electricity_price      # €/kWh, from a sensor
    installed: true
    energy: sensor.heat_pump_energy      # kWh used, for the winter
    cop_curve:                           # [outside temperature, COP]
      - [-10, 2.0]
      - [0, 2.8]
      - [7, 3.4]
      - [15, 4.2]
  - type: pellets
    price: 6.20
    pack: 15                             # 6.20 € per 15 kg bag
    installed: true
    cost: sensor.pellets_bought          # € spent, for the winter
  - type: wood
    price: 115                           # € per stere
    efficiency: 70
  - type: gas
    price: 0.113
  - type: oil
    price: 1.18                          # € per litre
  - type: electric
    price: sensor.electricity_price
```

```yaml
# The mini card
type: custom:heating-cost-mini-card
sources:
  - type: heat_pump
    price: 0.2516
    cop: 3
    installed: true
  - type: electric
    price: 0.2516
```

| Option | Type | Default | Description |
|---|---|---|---|
| `sources` | list | | Both, YAML only: the heating sources (below) |
| `outside` | string | a sensor named *outdoor* or *outside* | Both: the outside temperature, for a heat pump's `cop_curve` |
| `season_start` | number | `10` | Both: the month the heating season starts in, 1 to 12 (seven months long; `4` south of the equator) |
| `title` | string | *Heating cost* | Card title |
| `navigation_path` | string | | Both: a path to open on a tap on the header |
| `show_title` | boolean | `true` | Both: the title |
| `show_subtitle` | boolean | `true` | Both: the cheapest of yours and its price under the title |
| `show_advice` | boolean | `true` | Both: the advice frame |
| `show_winter` | boolean | `true` | Both: this winter month by month (`false`: no statistics fetched) |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the heat pump's fan and the stove's flame. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

Each source:

| Key | Type | Default | Description |
|---|---|---|---|
| `type` | string | | `heat_pump`, `electric`, `gas`, `oil`, `pellets` or `wood` |
| `price` | number or entity | | The price of one unit (or of one `pack`), in Home Assistant's currency |
| `name` | string | the type's name | Its name on the card |
| `installed` | boolean | `false` | Yours: the advice and the status look at yours first, a **yours** badge |
| `unit` | string | kWh, L (oil), kg (pellets), stere (wood) | The unit of the price |
| `pack` | number | `1` | How many units the price is for (a 15 kg bag: `15`) |
| `kwh_per_unit` | number or entity | 1 (kWh), 10 (oil), 4.8 (pellets), 1700 (wood) | The energy in one unit |
| `efficiency` | number or entity | 100 % electric, 92 % gas, 85 % oil and pellets, 70 % wood | The system's efficiency, as `0.85` or `85` |
| `cop` | number or entity | `3` | A heat pump's COP |
| `cop_curve` | list | | A heat pump's COP by outside temperature: `[temperature, COP]` pairs, in the outside sensor's unit; wins over `cop` |
| `energy` | entity | | For the winter: what the source used, in its unit (`total_increasing`) |
| `cost` | entity | | For the winter: what the source cost (`total_increasing`); wins over `energy` |
| `icon` | string | the type's | Its icon |

## Screenshots

| Heat pump cheapest | Colder: the pellets win | A cheaper source |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-home.png" alt="Heat pump cheapest" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-cold.png" alt="Colder: the pellets win" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-switch.png" alt="A cheaper source" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-home-dark.png" alt="Heat pump cheapest, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-cold-dark.png" alt="Colder: the pellets win, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-switch-dark.png" alt="A cheaper source, dark" width="400"> |

| Narrow |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-narrow-dark.png" alt="Narrow, dark" width="300"> |

### Animations

**Heat pump**: the fan of its outdoor unit spins while a heat pump is yours. **Stove**: its flame flickers while pellets or logs are yours (both still with `animations: false`, or when the system asks for reduced motion).

| | Light | Dark |
|---|---|---|
| Heat pump | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-fan.gif" alt="Fan animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-fan-dark.gif" alt="Fan animation, dark" width="400"> |
| Stove | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-flame.gif" alt="Flame animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-flame-dark.gif" alt="Flame animation, dark" width="400"> |

### Heating cost mini

| Heat pump cheapest | A cheaper source | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-mini-home.png" alt="Mini, heat pump cheapest" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-mini-switch.png" alt="Mini, a cheaper source" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-mini-zoom.png" alt="Mini, zoomed in" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-mini-home-dark.png" alt="Mini, heat pump cheapest, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-mini-switch-dark.png" alt="Mini, a cheaper source, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-heating-cost-card/main/screenshots/heating-cost-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> |

## How it works

- **Price of heat**: `price ÷ pack ÷ kwh_per_unit ÷ efficiency` (a heat pump: ÷ its COP); an efficiency over 1.5 is read as a percentage; a source whose price cannot be read is left out of the ranking
- **Prices**: shown in cents for the euro (*7.8 c€*), with three decimals in any other currency (Home Assistant's `currency`)
- **COP curve**: straight lines between its points, flat past the first and the last; the crossing with the cheapest other source of yours is looked for from 15° below the curve's first point to 15° above its last, and shown in whole degrees of the outside sensor's unit
- **Status**: *X cheapest* (green) names the cheapest of yours (of every source when none is marked `installed`); *X would be cheaper* (amber) when a source that is not yours costs at least 15 % less
- **Winter**: the monthly `change` of every `cost` and `energy` statistic (`recorder/statistics_during_period`, period `month`) from the 1st of the season's first month (October by default), in Home Assistant's time zone; a source's cost is its `cost` change, else its `energy` change times its price now; the current month is projected to its end once a tenth of it has passed; *saved*: the heat (energy × kWh per unit × efficiency, today's efficiency and prices, so an estimate) priced at the dearest of your `installed` sources (at least two), else at electric heaters, less what it cost; not shown without either
- **Refresh**: the card redraws on each change of its sensors; the statistics are fetched again every hour and on a new day

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-heating-cost-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock home into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/heating-cost-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-heating-cost-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-heating-cost-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-heating-cost-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
