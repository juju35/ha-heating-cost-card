// A mock Home Assistant with a heated home: the electricity price (a sensor), the temperature outside, the heat
// pump's energy and the pellets bought (total_increasing sensors), and callWS answering the recorder's monthly
// changes of those two since October.
export const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });

// The first of a month, `offset` months from `now`'s.
export const monthStart = (now, offset = 0) => {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth() + offset, 1).getTime();
};

// The sources of the home: a heat pump on a COP curve and a pellet stove (both installed), the others to compare.
export const SOURCES = [
  { type: "heat_pump", price: "sensor.electricity_price", installed: true, energy: "sensor.heat_pump_energy", cop_curve: [[-10, 2], [-5, 2.4], [0, 2.8], [7, 3.4], [15, 4.2]] },
  { type: "pellets", price: 6.2, pack: 15, installed: true, cost: "sensor.pellets_bought" },
  { type: "wood", price: 115, efficiency: 70 },
  { type: "gas", price: 0.113, efficiency: 92 },
  { type: "oil", price: 1.18, efficiency: 85 },
  { type: "electric", price: "sensor.electricity_price" },
];
// The monthly changes, from October: the heat pump's kWh and the pellets bought (€).
export const ENERGY = [210, 480, 520];
export const BOUGHT = [0, 31, 62];

export const makeHass = ({ now = Date.now(), outside = "5", price = "0.2516", ws = true, ...overrides } = {}) => {
  const hass = {
    language: "en",
    locale: { language: "en" },
    config: { currency: "EUR" },
    themes: { darkMode: false },
    entities: {},
    states: {
      "sensor.electricity_price": st("sensor.electricity_price", price, { unit_of_measurement: "EUR/kWh", friendly_name: "Electricity price" }),
      "sensor.outdoor_temperature": st("sensor.outdoor_temperature", outside, { unit_of_measurement: "°C", device_class: "temperature", friendly_name: "Outdoor temperature" }),
      "sensor.heat_pump_energy": st("sensor.heat_pump_energy", "4210", { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing", friendly_name: "Heat pump energy" }),
      "sensor.pellets_bought": st("sensor.pellets_bought", "93", { unit_of_measurement: "EUR", device_class: "monetary", state_class: "total_increasing", friendly_name: "Pellets bought" }),
    },
    calls: [],
    ws: [],
    callService(domain, service, data) {
      this.calls.push([domain, service, data]);
    },
    ...overrides,
  };
  if (ws)
    hass.callWS = async (msg) => {
      hass.ws.push(msg);
      if (msg.type !== "recorder/statistics_during_period") return null;
      const first = new Date(msg.start_time).getTime();
      const rows = (vals) => vals.map((change, i) => ({ start: monthStart(first, i), end: monthStart(first, i + 1), change }));
      return { "sensor.heat_pump_energy": rows(ENERGY), "sensor.pellets_bought": rows(BOUGHT) };
    };
  return hass;
};
