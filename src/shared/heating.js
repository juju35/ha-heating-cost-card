// ── Heating cost ─────────────────────────────────────────────────────────────
// The heating sources and the price of 1 kWh of heat from each: shared by the full and the mini card, and read by
// the tests.
// Each kind of source: the unit its price is in, the kWh of energy in one unit, its usual efficiency (a heat pump's
// COP) and its icon. A source's own `unit`, `kwh_per_unit` and `efficiency` (or `cop`) win.
export const HC_KINDS = {
  heat_pump: { unit: "kWh", kwh: 1, eff: 3, icon: "mdi:heat-pump" },
  electric: { unit: "kWh", kwh: 1, eff: 1, icon: "mdi:flash" },
  gas: { unit: "kWh", kwh: 1, eff: 0.92, icon: "mdi:gas-burner" },
  oil: { unit: "L", kwh: 10, eff: 0.85, icon: "mdi:oil" },
  pellets: { unit: "kg", kwh: 4.8, eff: 0.85, icon: "mdi:fire" },
  wood: { unit: "stere", kwh: 1700, eff: 0.7, icon: "mdi:pine-tree" },
};
// The heating season: seven months from `season_start` (October by default, 4 for April south of the equator).
export const HC_SEASON_START = 10;
export const HC_SEASON_MONTHS = 7;
// An outside temperature sensor, by its name.
export const HC_OUTSIDE = /outdoor|outside|ext(é|e)rieur|au(ss|ß)en|exterior|esterno|buiten/i;

// A state's number (null when unavailable, unknown or not a number).
export const hcNum = (st) => {
  if (!st || ["unavailable", "unknown", ""].includes(st.state)) return null;
  const v = Number(st.state);
  return Number.isFinite(v) ? v : null;
};

// A number in YAML, or an entity's state.
export const hcValue = (hass, v) => {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && /^[a-z_]+\.[\w-]+$/.test(v)) return hcNum(hass.states?.[v]);
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

// A heat pump's COP at `t` from its curve ([temperature, COP] pairs, in the outside sensor's unit): straight lines
// between the points, flat past the first and the last.
export const hcCop = (curve, t) => {
  const pts = (Array.isArray(curve) ? curve : [])
    .map((p) => (Array.isArray(p) ? [Number(p[0]), Number(p[1])] : [Number(p?.temperature), Number(p?.cop)]))
    .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b))
    .sort((a, b) => a[0] - b[0]);
  if (!pts.length || t == null) return null;
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t1, c1] = pts[i];
    if (t <= t1) {
      const [t0, c0] = pts[i - 1];
      return c0 + ((c1 - c0) * (t - t0)) / (t1 - t0 || 1);
    }
  }
  return pts.at(-1)[1];
};

// The configured sources, each with its price, efficiency and the price of 1 kWh of heat (`cost`, null when its
// price or efficiency cannot be read). An efficiency over 1.5 is a percentage, except a heat pump's COP.
export const hcSources = (hass, config, outside = null) =>
  (Array.isArray(config.sources) ? config.sources : [])
    .filter((s) => s && HC_KINDS[s.type])
    .map((s, i) => {
      const kind = HC_KINDS[s.type];
      const price = hcValue(hass, s.price);
      const pack = Math.max(0, hcValue(hass, s.pack) ?? 1) || 1;
      const kwh = hcValue(hass, s.kwh_per_unit) ?? kind.kwh;
      const hp = s.type === "heat_pump";
      const curve = hp && s.cop_curve != null ? hcCop(s.cop_curve, outside) : null;
      let eff = hp ? (curve ?? hcValue(hass, s.cop) ?? kind.eff) : (hcValue(hass, s.efficiency) ?? kind.eff);
      if (!hp && eff > 1.5) eff /= 100;
      const cost = price != null && price >= 0 && eff > 0 && kwh > 0 ? price / pack / kwh / eff : null;
      return { i, type: s.type, name: s.name, mine: s.installed === true, price, pack, unit: s.unit || kind.unit, kwh, eff, curve: hp && s.cop_curve != null, cost, icon: s.icon || kind.icon, energy: s.energy, costEntity: s.cost, src: s };
    });

// The sources ranked by the price of their heat, the cheapest first (those without a price left out).
export const hcRank = (list) => list.filter((s) => s.cost != null).sort((a, b) => a.cost - b.cost || a.i - b.i);

// Where a heat pump on a COP curve and the cheapest other source cost the same: the outside temperature (in the
// curve's unit, whole degrees) under which the other source wins, looked for from 15 below the curve's first point to
// 15 above its last. Null without a crossing.
export const hcCrossing = (hp, other) => {
  const pts = (hp.src.cop_curve || []).map((p) => Number(Array.isArray(p) ? p[0] : p?.temperature)).filter(Number.isFinite);
  if (!pts.length || other?.cost == null || hp.price == null) return null;
  const cost = (t) => hp.price / hp.pack / hp.kwh / (hcCop(hp.src.cop_curve, t) || Number.POSITIVE_INFINITY);
  const lo = Math.min(...pts) - 15;
  const hi = Math.max(...pts) + 15;
  let prev = cost(lo) - other.cost;
  for (let t = lo + 0.25; t <= hi; t += 0.25) {
    const d = cost(t) - other.cost;
    if ((prev > 0 && d <= 0) || (prev < 0 && d >= 0)) return Math.round(t);
    prev = d;
  }
  return null;
};

// The heating season the card shows, in `tz`: from its first month (1 to 12) to the current month while it lasts; the
// whole last season once it is over (`last`). Each month's start and end (ms).
export const hcSeason = (now, tz, first = HC_SEASON_START) => {
  const p = rcParts(now, tz);
  const start = (Math.round(Number(first)) || HC_SEASON_START) - 1;
  const offset = (((p.mo - start) % 12) + 12) % 12;
  const over = offset >= HC_SEASON_MONTHS;
  const n = over ? HC_SEASON_MONTHS : offset + 1;
  const months = Array.from({ length: n }, (_, k) => ({
    start: rcWall(p.y, p.mo - offset + k, 1, 0, 0, tz),
    end: rcWall(p.y, p.mo - offset + k + 1, 1, 0, 0, tz),
  }));
  return { last: over, months };
};

// Each month's cost (and heat) from the recorder's monthly changes: a source's `cost` entity, else its `energy`
// (consumed, in its unit: kWh, L, kg…) times its price now. `rows`: statistic id → [{ start, change }]. The current month
// is projected to its end (`projected`), once a tenth of it has passed. `saved`: what the same heat would have cost
// from the dearest source of the list, less what it cost.
export const hcWinter = (list, rows, season, now) => {
  // The saving is weighed against the dearest of your own sources, else against electric heaters when listed: never
  // against a source you do not have and would not heat with. None without one (no `saved`).
  const mine = list.filter((s) => s.mine && s.cost != null);
  const electric = list.find((s) => s.type === "electric" && s.cost != null);
  const dearest = mine.length > 1 ? Math.max(...mine.map((s) => s.cost)) : (electric?.cost ?? 0);
  const months = season.months.map((m) => {
    let cost = 0;
    let heat = 0;
    let any = false;
    for (const s of list) {
      const at = (id) => (rows[id] || []).filter((r) => r.start >= m.start && r.start < m.end).reduce((a, r) => a + (Number(r.change) || 0), 0);
      const has = (id) => typeof id === "string" && rows[id];
      if (!has(s.costEntity) && !has(s.energy)) continue;
      any = true;
      const used = has(s.energy) ? at(s.energy) : null;
      const c = has(s.costEntity) ? at(s.costEntity) : used != null && s.price != null ? (used * s.price) / s.pack : 0;
      cost += c;
      heat += used != null ? used * s.kwh * s.eff : s.cost ? c / s.cost : 0;
    }
    const open = now < m.end;
    const part = open ? (now - m.start) / (m.end - m.start) : 1;
    const projected = open && part >= 0.1;
    return { start: m.start, cost, heat, any, open, projected, total: projected ? cost / part : cost };
  });
  const cost = months.reduce((a, m) => a + m.cost, 0);
  const heat = months.reduce((a, m) => a + m.heat, 0);
  return { months, cost, heat, saved: dearest > 0 ? heat * dearest - cost : 0, any: months.some((m) => m.any) };
};

// The outside temperature sensor: the config's, else one named outdoor / outside.
export const hcOutside = (hass, config) => {
  if (config.outside) return config.outside;
  return (
    Object.keys(hass.states || {}).find((id) => {
      const st = hass.states[id];
      return id.startsWith("sensor.") && st.attributes?.device_class === "temperature" && HC_OUTSIDE.test(`${id} ${st.attributes?.friendly_name || ""}`);
    }) || null
  );
};

// The Intl formats, made once per language and options (a render formats many numbers).
export const hcIntlCache = new Map();
export const hcIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!hcIntlCache.has(key)) hcIntlCache.set(key, new Kind(lang, opts));
  return hcIntlCache.get(key);
};
