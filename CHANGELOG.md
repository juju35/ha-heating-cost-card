# Changelog

## 1.0.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.0.1 - 2026-12-26

### Fixes
- The card was drawn again at every update of Home Assistant, several times a second, during a heating season: the projection of the current month follows the clock.
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-20

### Features
- **Heating Cost Card** (`custom:heating-cost-card`): what **1 kWh of heat** costs from each heating source — heat pump, wood logs, pellets, gas, heating oil, electric heaters —, from its price (a number or a sensor), the energy in one unit and its efficiency or COP; every source ranked with its bar, the sources marked `installed` badged **yours**.
- **The advice**: the cheapest of yours right now, and for a heat pump on a **COP curve** the outside temperature at which another source wins; the status turns amber when a source that is not yours would cost at least 15 % less.
- **This winter**, month by month from October (`season_start` for the southern hemisphere), from each source's cost or energy statistics: the current month projected, the total and an estimate of what it saved against the dearest of your own sources, else electric heaters.
- **Illustrated header**: the boiler room — the heat pump's outdoor unit through the window with its fan spinning, the wall-hung boiler, a radiator, the stove and its flame, a bag of pellets and a basket of logs, a light under the cheapest source; night with a dark theme.
- **Heating Cost Mini Card** (`custom:heating-cost-mini-card`): the header alone, with a zoom to the full card.
- Visual editor for both cards (sources in YAML), °C and °F, light and dark themes, 22 languages.
