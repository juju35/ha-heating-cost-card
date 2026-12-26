import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass, SOURCES, st } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const hc = load({ now: NOW });
const { cards } = hc;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));

// A card whose shadow root answers every selector with nodes recording their click listeners; the winter's
// statistics fetched (callWS) before the test reads it.
const make = async (tag, config, hass = makeHass({ now: NOW })) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  await settle();
  return card;
};
const HOME = { sources: SOURCES, outside: "sensor.outdoor_temperature" };

test("the time that goes by does not redraw the card while it shows the same", async () => {
  let now = NOW;
  const later = load({ now: () => now });
  const hass = makeHass({ now: NOW });
  for (const tag of ["heating-cost-card", "heating-cost-mini-card"]) {
    const card = new later.cards[tag]();
    card.attachShadow();
    card.setConfig(HOME);
    card.hass = hass;
    await settle();
    await settle();
    card.hass = { ...hass };
    assert.match(card.shadowRoot.innerHTML, /class="lvl-best/);
    let draws = 0;
    const fill = card._fill;
    card._fill = function (...args) {
      draws++;
      return fill.apply(this, args);
    };
    for (let i = 0; i < 120; i++) {
      now += 160;
      card.hass = { ...hass };
    }
    assert.equal(draws, 0, tag);
  }
});

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["heating-cost-card", "heating-cost-mini-card"]) {
    assert.ok(hc.customElements.get(tag), tag);
    assert.ok(hc.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(hc.window.customCards.map((c) => c.type)), ["heating-cost-card", "heating-cost-mini-card"]);
});

test("the COP curve: straight lines between its points, flat past its ends", () => {
  const curve = [[0, 2.8], [-10, 2], [7, 3.4]];
  assert.equal(hc.hcCop(curve, -10), 2);
  assert.equal(hc.hcCop(curve, -20), 2, "flat under the first point");
  assert.equal(hc.hcCop(curve, 20), 3.4, "flat over the last");
  assert.ok(Math.abs(hc.hcCop(curve, -5) - 2.4) < 1e-9);
  assert.equal(hc.hcCop([{ temperature: 0, cop: 3 }], 4), 3, "points as objects");
  assert.equal(hc.hcCop(curve, null), null);
});

test("the price of 1 kWh of heat: price ÷ pack ÷ kWh per unit ÷ efficiency, entities and percentages read", () => {
  const h = makeHass({ now: NOW });
  const list = hc.hcSources(h, { sources: SOURCES }, 5);
  const by = Object.fromEntries(list.map((s) => [s.type, s]));
  assert.ok(Math.abs(by.pellets.cost - 6.2 / 15 / 4.8 / 0.85) < 1e-12, "a 15 kg bag");
  assert.ok(Math.abs(by.wood.cost - 115 / 1700 / 0.7) < 1e-12, "70 means 70 %");
  assert.ok(Math.abs(by.electric.cost - 0.2516) < 1e-12, "the price from its sensor");
  assert.ok(Math.abs(by.heat_pump.eff - (2.8 + (0.6 * 5) / 7)) < 1e-9, "the COP at 5 °C on its curve");
  assert.equal(hc.hcSources(h, { sources: [{ type: "heat_pump", price: 0.2, cop: 4 }] })[0].cost, 0.05, "a fixed COP");
  assert.equal(hc.hcSources(h, { sources: [{ type: "gas", price: "sensor.nothing" }] })[0].cost, null, "no price");
  assert.equal(hc.hcSources(h, { sources: [{ type: "coal", price: 1 }] }).length, 0, "an unknown kind is left out");
  assert.deepEqual(json(hc.hcRank(list).map((s) => s.type)), ["heat_pump", "wood", "pellets", "gas", "oil", "electric"]);
});

test("the crossing: under which outside temperature the pellets beat the heat pump", () => {
  const list = hc.hcSources(makeHass({ now: NOW }), { sources: SOURCES }, 5);
  const hp = list.find((s) => s.type === "heat_pump");
  const pellets = list.find((s) => s.type === "pellets");
  assert.equal(hc.hcCrossing(hp, pellets), -4);
  assert.equal(hc.hcCrossing({ ...hp, src: { cop_curve: [] } }, pellets), null, "no curve");
});

test("the season: October to this month, the whole last winter in summer, in Home Assistant's zone", () => {
  const dec = hc.hcSeason(NOW);
  assert.equal(dec.months.length, 3);
  assert.equal(dec.months[0].start, new Date(2026, 9, 1).getTime());
  assert.equal(dec.last, false);
  const feb = hc.hcSeason(new Date(2027, 1, 10).getTime());
  assert.equal(feb.months.length, 5);
  const june = hc.hcSeason(new Date(2027, 5, 10).getTime());
  assert.equal(june.months.length, 7);
  assert.equal(june.last, true);
  assert.equal(june.months.at(-1).end, new Date(2027, 4, 1).getTime());
  // In Auckland, October starts at its midnight, not the browser's.
  const nz = hc.hcSeason(NOW, "Pacific/Auckland");
  assert.equal(new Date(nz.months[0].start).toISOString(), "2026-09-30T11:00:00.000Z");
  // South of the equator: from April (season_start: 4), the whole last season in December.
  const south = hc.hcSeason(NOW, undefined, 4);
  assert.equal(south.last, true);
  assert.equal(south.months[0].start, new Date(2026, 3, 1).getTime());
  assert.equal(south.months.at(-1).end, new Date(2026, 10, 1).getTime());
  assert.equal(hc.hcSeason(new Date(2027, 5, 10).getTime(), undefined, 4).months.length, 3, "April to June");
});

test("the winter: the cost of each month, the current one projected, the saving against the dearest source", () => {
  const list = hc.hcSources(makeHass({ now: NOW }), { sources: SOURCES }, 5);
  const season = hc.hcSeason(NOW);
  const rows = {
    "sensor.heat_pump_energy": season.months.map((m, i) => ({ start: m.start, change: [210, 480, 520][i] })),
    "sensor.pellets_bought": season.months.map((m, i) => ({ start: m.start, change: [0, 31, 62][i] })),
  };
  const w = hc.hcWinter(list, rows, season, NOW);
  assert.ok(Math.abs(w.months[0].cost - 210 * 0.2516) < 1e-9);
  assert.ok(Math.abs(w.months[1].cost - (480 * 0.2516 + 31)) < 1e-9);
  assert.equal(w.months[2].projected, true);
  assert.ok(w.months[2].total > w.months[2].cost * 1.5, "December projected to its 31st");
  assert.ok(w.saved > 0);
  // Against your dearest source, never one you do not have: with a single source of yours, against electric heaters.
  const mine = list.filter((x) => x.mine);
  const ref = Math.max(...mine.map((x) => x.cost));
  assert.ok(Math.abs(w.saved - (w.heat * ref - w.cost)) < 1e-6);
  const one = list.map((x) => ({ ...x, mine: x.type === "heat_pump" }));
  const elec = list.find((x) => x.type === "electric").cost;
  assert.ok(Math.abs(hc.hcWinter(one, rows, season, NOW).saved - (w.heat * elec - w.cost)) < 1e-6);
  assert.equal(hc.hcWinter(one.filter((x) => x.type !== "electric"), rows, season, NOW).saved, 0, "nothing to weigh against");
  assert.equal(hc.hcWinter(list, {}, season, NOW).any, false, "no statistics");
});

test("discovery: the outside sensor by its name, memoized; the picker's config", async () => {
  const h = makeHass({ now: NOW });
  assert.equal(hc.hcOutside(h, {}), "sensor.outdoor_temperature");
  assert.equal(hc.hcOutside(h, { outside: "sensor.other" }), "sensor.other");
  const card = await make("heating-cost-card", { sources: SOURCES }, h);
  assert.equal(card._outsideId(), "sensor.outdoor_temperature");
  assert.equal(card._memo.outside.value ?? card._outsideId(), "sensor.outdoor_temperature");
  assert.deepEqual(json(cards["heating-cost-card"].getStubConfig()).sources.map((s) => s.type), ["heat_pump", "electric"]);
});

test("full card: the advice and when it changes, the ranking with yours marked, the winter fetched", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("heating-cost-card", HOME, hass);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-best">/);
  assert.match(html, /class="bpt">Heat pump cheapest</);
  assert.match(html, /Heat pump · 7\.8 c€/);
  assert.match(html, /Cheapest right now: Heat pump/);
  assert.match(html, /COP 3\.2 at 5 °C · €0\.2516\/kWh · Pellets wins under -4 °C/);
  assert.match(html, /€6\.20 per 15 kg · 85 %/);
  assert.match(html, /€115\.00\/stere · 70 %/);
  assert.match(html, /class="yo">yours</);
  assert.equal((html.match(/class="yo"/g) || []).length, 2);
  assert.match(html, /This winter/);
  assert.match(html, /Dec\*/);
  assert.match(html, /\* projected/);
  assert.match(html, /saved ≈ €/);
  assert.deepEqual(json(hass.ws[0].statistic_ids), ["sensor.heat_pump_energy", "sensor.pellets_bought"]);
  assert.equal(hass.ws[0].period, "month");
  assert.match(html, /class="fan"><path[\s\S]*animateTransform/, "the fan spins: a heat pump is yours");
  assert.match(html, /url\(#hc\w+f\)/, "the stove's flame: pellets are yours");
});

test("states: colder (the pellets win), a cheaper source not yours, no price, no source", async () => {
  const cold = await make("heating-cost-card", HOME, makeHass({ now: NOW, outside: "-8" }));
  assert.match(cold.shadowRoot.innerHTML, /Cheapest right now: Pellets/);
  assert.match(cold.shadowRoot.innerHTML, /Heat pump wins above -4 °C/);
  const mine = SOURCES.map((s) => ({ ...s, installed: ["gas", "electric"].includes(s.type) }));
  const sw = await make("heating-cost-card", { sources: mine }, makeHass({ now: NOW }));
  assert.match(sw.shadowRoot.innerHTML, /lvl-switch/);
  assert.match(sw.shadowRoot.innerHTML, /class="bpt">Heat pump would be cheaper</);
  assert.match(sw.shadowRoot.innerHTML, /7\.8 c€ against 12\.3 c€ for Gas/);
  assert.doesNotMatch(sw.shadowRoot.innerHTML, /animateTransform/, "the heat pump is not yours: its fan stands");
  const off = await make("heating-cost-card", { sources: [{ type: "gas", price: "sensor.nothing" }] });
  assert.match(off.shadowRoot.innerHTML, /lvl-offline/);
  assert.match(off.shadowRoot.innerHTML, /No price can be read/);
  const none = await make("heating-cost-card", {});
  assert.match(none.shadowRoot.innerHTML, /No heating source/);
});

test("°F: the outside temperature, the curve and the crossing in the sensor's unit", async () => {
  const h = makeHass({ now: NOW, outside: "41" });
  h.states["sensor.outdoor_temperature"].attributes.unit_of_measurement = "°F";
  const curve = [[14, 2], [23, 2.4], [32, 2.8], [45, 3.4], [59, 4.2]];
  const card = await make("heating-cost-card", { ...HOME, sources: [{ ...SOURCES[0], cop_curve: curve }, ...SOURCES.slice(1)] }, h);
  assert.match(card.shadowRoot.innerHTML, /at 41 °F/);
  assert.match(card.shadowRoot.innerHTML, /Pellets wins under 25 °F/);
});

test("another currency: the price of heat with three decimals", async () => {
  const card = await make("heating-cost-card", HOME, makeHass({ now: NOW, config: { currency: "USD" } }));
  assert.match(card.shadowRoot.innerHTML, /Heat pump · \$0\.078/);
});

test("names and HTML: a source's name and price entity are escaped", async () => {
  const card = await make("heating-cost-card", { sources: [{ type: "gas", name: "<b id=x>Gas</b>", price: 0.1 }], title: '"><img src=x>' });
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /<b id=x>/);
  assert.doesNotMatch(html, /<img src=x>/);
  assert.match(html, /&lt;b id=x&gt;Gas&lt;\/b&gt;/);
});

test("a price sensor opens its details", async () => {
  const card = await make("heating-cost-card", HOME);
  assert.match(card.shadowRoot.innerHTML, /data-id="sensor.electricity_price"/);
  const events = [];
  card.dispatchEvent = (e) => events.push(e.detail?.entityId);
  const buttons = [{ dataset: { id: "sensor.electricity_price" }, addEventListener(_t, fn) { this.fn = fn; } }];
  card.shadowRoot.querySelectorAll = (s) => (s === "[data-id]" ? buttons : []);
  card._bindAfter(card.shadowRoot);
  buttons[0].fn();
  assert.deepEqual(events, ["sensor.electricity_price"]);
});

test("mini card: the banner alone, and the zoom to the full card", async () => {
  const card = await make("heating-cost-mini-card", HOME);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-best bn">/);
  assert.match(html, /Heat pump · 7\.8 c€/);
  assert.doesNotMatch(html, /class="sr /);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="sr t-green"/);
});

test("mini card: illustration false is the plain compact card", async () => {
  const card = await make("heating-cost-mini-card", { ...HOME, illustration: false });
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="banner/);
  assert.match(html, /<div class="mini">/);
  assert.match(html, /<div class="title">Heating cost<\/div>/);
});

test("the dark theme: night scene, dimmed, the flame glowing", async () => {
  const card = await make("heating-cost-card", HOME, makeHass({ now: NOW, themes: { darkMode: true } }));
  assert.match(card.shadowRoot.innerHTML, /<ha-card class="lvl-best dk">/);
  assert.match(card.shadowRoot.innerHTML, /class="banner night"/);
  assert.match(card.shadowRoot.innerHTML, /url\(#hc\w+h\)/);
  const day = await make("heating-cost-card", { ...HOME, illustration_theme: "day" }, makeHass({ now: NOW, themes: { darkMode: true } }));
  assert.doesNotMatch(day.shadowRoot.innerHTML, /class="banner night"/);
});

test("options: no advice, no winter (and nothing fetched), no animation", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("heating-cost-card", { ...HOME, show_advice: false, show_winter: false, animations: false }, hass);
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="adv/);
  assert.doesNotMatch(html, /This winter/);
  assert.doesNotMatch(html, /<animate/);
  assert.equal(hass.ws.length, 0);
});

test("translations: every language has every English key", () => {
  const en = Object.keys(hc.HC_I18N.en);
  for (const [lang, table] of Object.entries(hc.HC_I18N)) assert.deepEqual(en.filter((k) => !(k in table)), [], lang);
  assert.equal(Object.keys(hc.HC_I18N).length, 22);
});

test("French: the advice and the units", async () => {
  const fr = await make("heating-cost-card", { ...HOME, language: "fr" });
  assert.match(fr.shadowRoot.innerHTML, /Le moins cher en ce moment : Pompe à chaleur/);
  assert.match(fr.shadowRoot.innerHTML, /stère/);
});

test("charter: no filled button, a 10 px radius", async () => {
  const card = await make("heating-cost-card", HOME);
  const css = card.shadowRoot.innerHTML;
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.match(rule(".adv"), /border-radius: 10px/);
  assert.doesNotMatch(css, /class="btn/);
});

test("the editor writes only what differs from the defaults, the sources kept", () => {
  const ed = new (hc.customElements.get("heating-cost-card-editor"))();
  ed.setConfig({ type: "custom:heating-cost-card", sources: SOURCES });
  ed.hass = makeHass({ now: NOW });
  const form = ed.children[0];
  const names = form.schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  for (const n of ["outside", "show_advice", "show_winter", "illustration_theme", "language"]) assert.ok(names.includes(n), n);
  assert.ok(!names.includes("sources"), "YAML only");
  let out;
  ed.dispatchEvent = (e) => (out = e.detail.config);
  form.listeners["value-changed"]({ detail: { value: { type: "custom:heating-cost-card", show_winter: true, outside: "sensor.outdoor_temperature" } } });
  assert.deepEqual(json(out), { type: "custom:heating-cost-card", outside: "sensor.outdoor_temperature" });
});

test("the winter is fetched again every hour", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("heating-cost-card", HOME, hass);
  card.connectedCallback();
  const n = hass.ws.length;
  hc.window.tick();
  await settle();
  assert.equal(hass.ws.length, n + 1);
  card.disconnectedCallback();
});

test("an unavailable price sensor leaves its sources out of the ranking", async () => {
  const h = makeHass({ now: NOW });
  h.states["sensor.electricity_price"] = st("sensor.electricity_price", "unavailable");
  const card = await make("heating-cost-card", HOME, h);
  assert.match(card.shadowRoot.innerHTML, /Cheapest right now: Pellets/);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /Electric heaters/);
});
