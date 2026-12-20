// The mock home of the screenshots and animations: the electricity price, the temperature outside, a heat pump on a
// COP curve, a pellet stove and the other energies to compare, and the recorder's monthly changes of the heat pump's
// energy and of the pellets bought since October. The clock is fixed, so that a capture only changes when the card
// does.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-12-01T00:00:00Z" });

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const month = (i) => new Date(2026, 9 + i, 1).getTime();

const CURVE = [
  [-10, 2],
  [-5, 2.4],
  [0, 2.8],
  [7, 3.4],
  [15, 4.2],
];
const OTHERS = [
  { type: "wood", price: 115, efficiency: 70 },
  { type: "gas", price: 0.113, efficiency: 92 },
  { type: "oil", price: 1.18, efficiency: 85 },
  { type: "electric", price: "sensor.electricity_price" },
];
const HP = { type: "heat_pump", price: "sensor.electricity_price", energy: "sensor.heat_pump_energy", cop_curve: CURVE };
const PELLETS = { type: "pellets", price: 6.2, pack: 15, cost: "sensor.pellets_bought" };

// `scene`: home (heat pump and pellet stove yours, 5 °C: the heat pump cheapest), cold (−8 °C: the pellets win),
// switch (gas and electric heaters yours: a heat pump would be cheaper), heatpump (the heat pump alone: its fan
// spins), stove (pellets and logs yours: the flame).
const SCENES = {
  home: { outside: 5, sources: [{ ...HP, installed: true }, { ...PELLETS, installed: true }, ...OTHERS] },
  cold: { outside: -8, sources: [{ ...HP, installed: true }, { ...PELLETS, installed: true }, ...OTHERS] },
  switch: { outside: 5, sources: [HP, PELLETS, OTHERS[0], { ...OTHERS[1], installed: true }, OTHERS[2], { ...OTHERS[3], installed: true }] },
  heatpump: { outside: 5, sources: [{ ...HP, installed: true }, PELLETS, ...OTHERS] },
  stove: { outside: 5, sources: [HP, { ...PELLETS, installed: true }, { ...OTHERS[0], installed: true }, ...OTHERS.slice(1)] },
};

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    return msg.type === "recorder/statistics_during_period" ? (this.__ws?.stats ?? null) : null;
  };
})();`;

export const setup = (s) => {
  const v = SCENES[s.scene];
  const rows = (vals) => vals.map((change, i) => ({ start: month(i), end: month(i + 1), change }));
  return {
    hass: {
      language: "en",
      locale: { language: "en" },
      config: { currency: "EUR" },
      entities: {},
      states: {
        "sensor.electricity_price": st("sensor.electricity_price", "0.2516", { unit_of_measurement: "EUR/kWh", friendly_name: "Electricity price" }),
        "sensor.outdoor_temperature": st("sensor.outdoor_temperature", String(v.outside), { unit_of_measurement: "°C", device_class: "temperature", friendly_name: "Outdoor temperature" }),
        "sensor.heat_pump_energy": st("sensor.heat_pump_energy", "4210", { unit_of_measurement: "kWh", state_class: "total_increasing", friendly_name: "Heat pump energy" }),
        "sensor.pellets_bought": st("sensor.pellets_bought", "93", { unit_of_measurement: "EUR", state_class: "total_increasing", friendly_name: "Pellets bought" }),
      },
      __ws: { stats: { "sensor.heat_pump_energy": rows([210, 480, 520]), "sensor.pellets_bought": rows([0, 31, 62]) } },
    },
    config: { sources: v.sources, ...s.config },
    open: s.open,
  };
};
