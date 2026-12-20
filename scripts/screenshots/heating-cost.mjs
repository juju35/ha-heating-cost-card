// Renders the heating cost cards with a mock home and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/heating-cost.mjs
// Renders heating-cost-home, heating-cost-cold, heating-cost-switch, heating-cost-narrow, heating-cost-mini-home,
// heating-cost-mini-switch and heating-cost-mini-zoom, each with its -dark twin (the fan and flame GIFs:
// animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stills the fan and the flame, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
const scenes = ["home", "cold", "switch"].flatMap((scene) => still(scene, { scene }));
await shoot({ prefix: "heating-cost", tag: "heating-cost-card", shots: [...scenes, ...still("narrow", { scene: "home", width: 300 })], setup, ws: pageScript() });
await shoot({
  prefix: "heating-cost-mini",
  tag: "heating-cost-mini-card",
  shots: [...still("home", { scene: "home" }), ...still("switch", { scene: "switch" }), ...still("zoom", { scene: "home", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
