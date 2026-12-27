/**
 * heating-cost-card / heating-cost-mini-card: what 1 kWh of heat costs from each heating source — heat pump, wood,
 * pellets, gas, heating oil, electric heaters —, the cheapest right now and when it changes with the weather, and what
 * the winter has cost month by month.
 * https://github.com/juju35/ha-heating-cost-card
 */

// One turn of the heat pump's fan, one flicker of the stove's flame (s): the scene loops in HC_LOOP.
const HC_LOOP = 3;
// The winter's statistics are fetched again every hour.
const HC_REFRESH = 60 * 60 * 1000;
// A source within 25 % of the cheapest is green, within twice its price amber, dearer red.
const HC_TONES = [
  [1.25, "green"],
  [2, "amber"],
];
// A source that is not yours is worth the switch once yours costs 15 % more.
const HC_SWITCH = 1.15;
// Where each kind of source stands in the scene (x, floor y): the heat pump outside the window, the boiler, the
// radiator, the stove.
const HC_SPOT = { heat_pump: [31, 60], gas: [87, 76], oil: [87, 76], electric: [128, 76], pellets: [175, 76], wood: [175, 76] };

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80, drawn to the banner's right edge, in a room (the wall is the banner's
// background, the parquet its ground strip). A window at the left with the heat pump's outdoor unit on the terrace
// (its fan spins while a heat pump is yours), the wall-hung boiler and its pipes (its screen lit for gas or oil), a
// radiator with its valve (warm for electric heating), the stove and its flue (its flame lit for pellets or wood), a
// bag of pellets and a basket of logs. A green light on the floor under the cheapest source. By night (the dark theme)
// the room is dimmed by a filter, the flame and the boiler's screen still glow.
const hcScene = ({ night, on, best, animate, uid }) => {
  const id = (n) => `hc${uid}${n}`;
  const lg = (n, a, b, h = false) => `<linearGradient id="${id(n)}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const warm = on.has("electric");
  const lit = on.has("pellets") || on.has("wood");
  const screen = on.has("gas") || on.has("oil");
  const fan = on.has("heat_pump") && animate ? `<animateTransform attributeName="transform" type="rotate" values="0 22 47;360 22 47" dur="${HC_LOOP / 2}s" repeatCount="indefinite"/>` : "";
  const flick = animate ? `<animate attributeName="opacity" values="1;.82;.95;.78;1" dur="${HC_LOOP / 2}s" repeatCount="indefinite"/>` : "";
  const blades = [0, 1, 2, 3, 4, 5, 6, 7]
    .map((k) => {
      const a = (k * Math.PI) / 4;
      return `<path d="M22 47 L${(22 + 6.4 * Math.cos(a)).toFixed(2)} ${(47 + 6.4 * Math.sin(a)).toFixed(2)}" stroke="#aab2bc" stroke-width=".5"/>`;
    })
    .join("");
  const grille = [0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M33 ${(41 + k * 1.8).toFixed(1)} H43" stroke="#c3c9d1" stroke-width=".6"/>`).join("");
  const pipes = [
    [78, "#c27a3a"],
    [84, "#c27a3a"],
    [90, "#b9c0c9"],
    [96, "#d8dde3"],
  ]
    .map(([x, c]) => `<path d="M${x} 54 V76" stroke="${c}" stroke-width="2"/>`)
    .join("");
  const fins = [112, 116, 120, 124, 128, 132, 136, 140, 144].map((x) => `<path d="M${x} 57.5 V72.5" stroke="${warm ? "#e9c9b4" : "#d3d8de"}" stroke-width="1.6"/>`).join("");
  const logs = [
    [219, 64.6],
    [225, 64.2],
    [222, 61.6],
  ]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2" fill="#b88a5c" stroke="#7a5a3c" stroke-width=".4"/><ellipse cx="${x}" cy="${y}" rx="1.2" ry=".8" fill="#d8b98a"/>`)
    .join("");
  const flame = lit
    ? `<g>${flick}<ellipse cx="175" cy="58" rx="9" ry="10" fill="url(#${id("f")})"/><path d="M170 63 Q171 54 175 50 Q174 56 178 54 Q181 59 179 63 Z" fill="#ffb43a"/><path d="M173 63 Q173 58 175.5 55 Q176 59 177.5 63 Z" fill="#fff2b0"/></g>`
    : "";
  const display = screen ? `<text x="87" y="45.2" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="4.2" fill="#7fd0ff">55°</text>` : "";
  const spot = HC_SPOT[best];
  const glow = spot ? `<ellipse class="best" cx="${spot[0]}" cy="${spot[1]}" rx="16" ry="2.6" fill="url(#${id("g")})"/>` : "";
  const defs = `<defs>${lg("s", "#bcd8ef", "#e6f0f8")}${lg("b", "#fbfbfa", "#e3e6ea", true)}${lg("k", "#3a3f47", "#23272e")}${lg("r", warm ? "#fff6ef" : "#ffffff", warm ? "#f3dccb" : "#e7eaee")}
    <radialGradient id="${id("f")}"><stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#ffb43a"/><stop offset="1" stop-color="#e8590c" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id("g")}"><stop offset="0" stop-color="#4fd07a" stop-opacity=".7"/><stop offset="1" stop-color="#4fd07a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id("h")}"><stop offset="0" stop-color="#ffb43a" stop-opacity=".3"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></radialGradient></defs>`;
  const base = `<rect x="4" y="10" width="54" height="50" fill="${night ? "#16243c" : `url(#${id("s")})`}" stroke="#f6f3ee" stroke-width="3"/><path d="M31 10 V60 M4 35 H58" stroke="#f6f3ee" stroke-width="2"/>
    <rect x="4" y="52" width="54" height="8" fill="#a9bfa0"/><rect x="10" y="38" width="36" height="18" rx="1.6" fill="#eef0f2" stroke="#b7bec7" stroke-width=".7"/>
    <circle cx="22" cy="47" r="7" fill="#d6dbe1" stroke="#aab2bc" stroke-width=".6"/><g class="fan">${blades}${fan}</g><circle cx="22" cy="47" r="1.6" fill="#8a95a3"/>${grille}
    <rect x="2" y="60" width="58" height="3" fill="#e9e2d6"/>
    <rect x="72" y="14" width="30" height="40" rx="2" fill="url(#${id("b")})" stroke="#c3c9d1" stroke-width=".7"/><rect x="78" y="40" width="18" height="7" rx="1" fill="#1f2530"/>
    <circle cx="80" cy="50" r="1" fill="#9aa1ab"/><circle cx="94" cy="50" r="1" fill="#9aa1ab"/>${pipes}
    <rect x="76.5" y="62" width="9" height="2.4" rx=".6" fill="#d64545"/><rect x="88.5" y="64" width="4" height="2" rx=".5" fill="#e9b949"/>
    <rect x="108" y="56" width="40" height="18" rx="1.6" fill="url(#${id("r")})" stroke="#c9ced5" stroke-width=".6"/>${fins}
    <path d="M110 74 V77 M146 74 V77" stroke="#c9ced5" stroke-width="1.4"/><rect x="148" y="66" width="4" height="7" rx="1.6" fill="#f4f5f7" stroke="#b9c0c9" stroke-width=".5"/>
    <rect x="160" y="34" width="30" height="42" rx="2" fill="url(#${id("k")})"/><rect x="164" y="44" width="22" height="20" rx="1.6" fill="#141820"/>
    <rect x="162" y="30" width="26" height="4" rx="1" fill="#2a2e35"/><path d="M175 30 V8" stroke="#2a2e35" stroke-width="5"/><rect x="167" y="67" width="16" height="2" rx=".8" fill="#4a4f58"/>
    <path d="M196 76 L198 60 Q204 57 210 60 L212 76 Z" fill="#d9c9a8" stroke="#b9a684" stroke-width=".5"/><path d="M200 67 H208 M201 70 H207" stroke="#9a8462" stroke-width=".8"/>
    <path d="M214 76 L216 66 H230 L232 76 Z" fill="#9a6b3c"/>${logs}`;
  const hot = `${glow}${lit && night ? `<circle cx="175" cy="56" r="20" fill="url(#${id("h")})"/>` : ""}${flame}${display}`;
  const dim = `<filter id="${id("n")}"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope=".55"/>`).join("")}</feComponentTransfer></filter>`;
  const body = night ? `<g filter="url(#${id("n")})">${base}</g>${hot}` : `${base}${hot}`;
  return `${night ? `<defs>${dim}</defs>` : ""}${defs}<g transform="translate(36 16.16) scale(.84)">${body}</g>`;
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const hcTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const hcPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? hcTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (hcTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// ── Card ─────────────────────────────────────────────────────────────────────
class HeatingCostCard extends RcCard {
  static tag = "heating-cost-card";
  static i18n = HC_I18N;
  static defaults = {
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    show_advice: true,
    show_winter: true,
    animations: true,
  };

  // Two sources to start from: a heat pump and electric heaters on the same electricity price.
  static getStubConfig() {
    return {
      sources: [
        { type: "heat_pump", price: 0.2516, cop: 3, installed: true },
        { type: "electric", price: 0.2516 },
      ],
    };
  }

  getCardSize() {
    return 6;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), HC_REFRESH);
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  // The outside sensor, looked for again only when the config or the list of entities changes.
  _outsideId() {
    const h = this._hass;
    return rcMemo((this._memo ||= {}), "outside", [this._config, h.entities, Object.keys(h.states || {}).length], () => hcOutside(h, this._config));
  }

  // The statistics the winter is drawn from: every source's `cost` and `energy` entity.
  _statIds() {
    return [...new Set((this._config.sources || []).flatMap((s) => [s?.cost, s?.energy]).filter((id) => typeof id === "string" && id.includes(".")))];
  }

  // The monthly changes of those statistics since the season's first month.
  async _fetch() {
    const h = this._hass;
    const ids = this._statIds();
    if (!h?.callWS || !ids.length || this._busy || this._config.show_winter === false) return;
    this._busy = true;
    const now = Date.now();
    const tz = rcZone(h);
    const season = hcSeason(now, tz, this._config.season_start);
    try {
      const r = await h
        .callWS({
          type: "recorder/statistics_during_period",
          start_time: new Date(season.months[0].start).toISOString(),
          end_time: new Date(Math.min(now, season.months.at(-1).end)).toISOString(),
          statistic_ids: ids,
          period: "month",
          types: ["change"],
        })
        .catch(() => null);
      const rows = Object.fromEntries(ids.map((id) => [id, (r?.[id] || []).map((x) => ({ start: typeof x.start === "number" ? x.start : new Date(x.start).getTime(), change: Number(x.change) })).filter((x) => Number.isFinite(x.change))]));
      this._ws = { key: ids.join(","), rows, day: rcDayStart(now, tz) };
    } finally {
      this._busy = false;
    }
    this._sig = null;
    this._render();
  }

  _fmt(v, digits = 0) {
    try {
      return hcIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  _currency() {
    return this._hass.config?.currency || "EUR";
  }

  // An amount in Home Assistant's currency.
  _money(v, digits = 2) {
    try {
      return hcIntl(Intl.NumberFormat, this._lang(), { style: "currency", currency: this._currency(), minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return `${v.toFixed(digits)} ${this._currency()}`;
    }
  }

  // The price of 1 kWh of heat: in cents for the euro (« 6.8 c€ »), else in the currency with three decimals.
  _per(cost) {
    return this._currency() === "EUR" ? `${this._fmt(cost * 100, 1)} c€` : this._money(cost, 3);
  }

  // A temperature of the outside sensor, in its own unit.
  _deg(v) {
    return `${this._fmt(v, 0)} ${this._outUnit || "°C"}`;
  }

  _name(s) {
    return s.name || this._t(`src_${s.type}`);
  }

  // The line under a source: its COP (at the temperature outside, on a curve) and price, or its price and efficiency.
  _detail(s, outside) {
    const unit = s.unit === "stere" ? this._t("u_stere") : s.unit;
    const p = s.price == null ? "—" : this._money(s.price, s.price < 1 ? 4 : 2);
    const price = s.pack !== 1 ? this._t("per_pack", { p, q: this._fmt(s.pack, 0), u: unit }) : `${p}/${unit}`;
    if (s.type === "heat_pump") {
      const cop = this._fmt(s.eff, 1);
      return `${s.curve && outside != null ? this._t("cop_at", { c: cop, t: this._deg(outside) }) : this._t("cop", { c: cop })} · ${price}`;
    }
    return `${price} · ${this._fmt(s.eff * 100, 0)} %`;
  }

  // The sources, ranked, the cheapest and the advice.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const now = Date.now();
    const outId = this._outsideId();
    const oSt = outId ? h.states[outId] : undefined;
    const outside = hcNum(oSt);
    this._outUnit = oSt?.attributes?.unit_of_measurement;
    const list = hcSources(h, c, outside);
    const ranked = hcRank(list);
    const mine = ranked.filter((s) => s.mine);
    const best = ranked[0] || null;
    // Yours: the cheapest of the sources marked `installed`, else of them all.
    const yours = mine[0] || best;
    let state;
    if (!list.length) state = "none";
    else if (!best) state = "offline";
    else if (mine.length && !best.mine && yours.cost > best.cost * HC_SWITCH) state = "switch";
    else state = "best";
    // When the heat pump on a COP curve stops (or starts) being the cheapest of yours as it gets colder.
    let cross = null;
    const pool = (mine.length ? mine : ranked).filter((s) => s.type !== "heat_pump");
    const hp = (mine.length ? mine : ranked).find((s) => s.type === "heat_pump" && s.curve);
    if (hp && pool[0]) {
      const t = hcCrossing(hp, pool[0]);
      if (t != null) cross = { t, other: pool[0], hpBest: yours === hp, hp };
    }
    const ids = this._statIds();
    const ws = this._ws;
    const key = ids.join(",");
    const tz = rcZone(h);
    // Fetched at first, every HC_REFRESH, and on a new day or new statistics.
    if (ids.length && c.show_winter !== false && h.callWS && !this._busy && (!ws || ws.key !== key || ws.day !== rcDayStart(now, tz))) this._fetch();
    const season = hcSeason(now, tz, this._config.season_start);
    const winter = ws && ws.key === key ? hcWinter(list, ws.rows, season, now) : null;
    return { state, none: state === "none", list, ranked, best, yours, outside, outId, cross, winter, season, name: c.title || this._t("title"), now };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // Unique per card: the SVG ids of several cards on one page never clash.
  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  // The kinds the scene shows at work: those marked installed, else every configured one.
  _on(m) {
    const mine = m.list.filter((s) => s.mine);
    return new Set((mine.length ? mine : m.list).map((s) => s.type));
  }

  // The illustrated header: the badge (a radiator, in the state's colour), the title and `sub` at the left, the room
  // at the right, a 10 px parquet strip edge to edge.
  _banner(m, sub, pill = "") {
    const nav = this._config.navigation_path;
    const night = this._night();
    const scene = hcScene({ night, on: this._on(m), best: m.best?.type, animate: this._animate(), uid: this._id() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge"><ha-icon icon="mdi:radiator"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="0 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see hcPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      hcPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  _status(m) {
    if (m.state === "none" || m.state === "offline") return this._t("st_offline");
    return m.state === "switch" ? this._t("st_better", { s: this._name(m.best) }) : this._t("st_cheapest", { s: this._name(m.yours) });
  }

  // "Heat pump · 6.8 c€": yours, the cheapest.
  _sub(m) {
    return m.yours ? `${this._name(m.yours)} · ${this._per(m.yours.cost)}` : "";
  }

  _tone(s, best) {
    return HC_TONES.find(([r]) => s.cost <= best.cost * r)?.[1] ?? "red";
  }

  // The advice: the cheapest of yours and when that changes with the weather, or the source that would be cheaper.
  _advice(m) {
    if (this._config.show_advice === false || !m.yours) return "";
    let title;
    let line;
    let tone = "green";
    let icon = m.yours.icon;
    if (m.state === "switch") {
      tone = "amber";
      icon = m.best.icon;
      title = this._t("st_better", { s: this._name(m.best) });
      line = this._t("better_line", { a: this._per(m.best.cost), b: this._per(m.yours.cost), s: this._name(m.yours) });
    } else {
      title = this._t("best_now", { s: this._name(m.yours) });
      line = this._detail(m.yours, m.outside);
      if (m.cross) {
        const x = m.cross;
        const turn = x.hpBest ? this._t("wins_below", { s: this._name(x.other), t: this._deg(x.t) }) : this._t("wins_above", { s: this._name(x.hp), t: this._deg(x.t) });
        line = `${line} · ${turn}`;
      }
    }
    return `<div class="adv t-${tone}"><span class="ci"><ha-icon icon="${rcEsc(icon)}"></ha-icon></span><span class="cx"><span class="an">${rcEsc(title)}</span><span class="cs">${rcEsc(line)}</span></span></div>`;
  }

  // Every source ranked by the price of 1 kWh of heat, a bar each, yours marked.
  _ranking(m) {
    if (!m.ranked.length) return "";
    const max = m.ranked.at(-1).cost || 1;
    const rows = m.ranked
      .map((s) => {
        const tone = this._tone(s, m.best);
        const id = typeof s.src.price === "string" && s.src.price.includes(".") ? s.src.price : "";
        return `<button class="sr t-${tone}"${id ? ` data-id="${rcEsc(id)}"` : ""}><span class="ci"><ha-icon icon="${rcEsc(s.icon)}"></ha-icon></span><span class="sb">
          <span class="sl"><span class="sn">${rcEsc(this._name(s))}${s.mine ? `<span class="yo">${rcEsc(this._t("yours"))}</span>` : ""}</span><span class="sv">${rcEsc(this._per(s.cost))}</span></span>
          <span class="tr"><span style="width:${Math.max(3, (s.cost / max) * 100).toFixed(1)}%"></span></span><span class="sd">${rcEsc(this._detail(s, m.outside))}</span></span></button>`;
      })
      .join("");
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("sec_rank"))}</span><span class="mu">${rcEsc(this._t("today"))}</span></div>${rows}</div>`;
  }

  // The winter month by month: a bar per month, the current one projected to its end (grey, starred).
  _winter(m) {
    const w = m.winter;
    if (this._config.show_winter === false || !w?.any) return "";
    const tz = rcZone(this._hass);
    const max = Math.max(...w.months.map((x) => x.total), 1);
    const bars = w.months
      .map((x) => {
        let month;
        try {
          month = hcIntl(Intl.DateTimeFormat, this._lang(), { month: "short", timeZone: tz }).format(new Date(x.start));
        } catch {
          month = String(rcParts(x.start, tz).mo + 1);
        }
        return `<span class="wb${x.projected ? " pj" : ""}" title="${rcEsc(this._money(x.total, 0))}"><span class="wv">${rcEsc(this._money(x.total, 0))}</span><span class="wc"><span style="height:${Math.max(4, (x.total / max) * 100).toFixed(1)}%"></span></span><span class="wl">${rcEsc(month)}${x.projected ? "*" : ""}</span></span>`;
      })
      .join("");
    const total = w.saved > 0.5 ? this._t("winter_saved", { t: this._money(w.cost, 0), s: this._money(w.saved, 0) }) : this._money(w.cost, 0);
    const note = w.months.some((x) => x.projected) ? `<div class="fn">* ${rcEsc(this._t("projected"))}</div>` : "";
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t(m.season.last ? "sec_last_winter" : "sec_winter"))}</span><span class="wt">${rcEsc(total)}</span></div><div class="wg">${bars}</div>${note}</div>`;
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    // The winter as drawn: the projection of the current month follows the clock, its decimals would redraw the card at
    // every update.
    const winter = this._winter(m);
    const parts = [m.state, m.ranked.map((s) => [s.i, s.cost, s.eff, s.price]), m.outside, m.cross?.t, winter, this._night(), this._dark()];
    if (!this._changed(parts)) return;
    const sub = c.show_subtitle !== false ? this._sub(m) : "";
    const subHtml = sub ? `<div class="subt">${rcEsc(sub)}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="mdi:radiator"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none || m.state === "offline") {
      if (this._paint(m.state, `${head}<div class="hint">${rcEsc(this._t(m.none ? "no_source" : "no_price"))}</div>`, "", dk)) this._fitPill();
      return;
    }
    if (this._paint(m.state, head + this._advice(m) + this._ranking(m) + winter, "", dk)) this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll("[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
  }

  static styles = `
    ha-card.lvl-best { --c: #2f9e44; }
    ha-card.lvl-switch { --c: #e67700; }
    ha-card.lvl-offline, ha-card.lvl-none { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .hint { margin-top: 10px; border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--secondary-text-color); background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .t-green { --t: #2f9e44; } .t-amber { --t: #e67700; } .t-red { --t: #d64545; }
    .ci { flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; color: var(--t); background: color-mix(in srgb, var(--t) 16%, transparent); }
    .ci ha-icon { --mdc-icon-size: 18px; }
    .cx { display: flex; flex-direction: column; min-width: 0; }
    .cs { font-size: 12px; font-weight: 500; margin-top: 1px; color: color-mix(in srgb, var(--t) 70%, var(--primary-text-color)); overflow-wrap: anywhere; }
    /* The advice: a tinted frame, its icon, the cheapest and when that changes. */
    .adv { display: flex; align-items: center; gap: 10px; margin-top: 12px; padding: 10px; border-radius: 10px;
           background: color-mix(in srgb, var(--t) 10%, transparent); border: 1px solid color-mix(in srgb, var(--t) 35%, transparent); }
    .an { font-size: 13px; font-weight: 600; color: var(--primary-text-color); overflow-wrap: anywhere; }
    /* Sections. */
    .sec { margin-top: 12px; }
    .sh { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 0 2px 6px; }
    .sh .st { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
    .mu { font-size: 12px; color: var(--secondary-text-color); }
    .wt { font-size: 12px; font-weight: 700; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    /* The ranking: a row per source, its bar under its name and price. */
    .sr { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 10px; padding: 5px 0; cursor: default; }
    .sr[data-id] { cursor: pointer; }
    .sr:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; border-radius: 10px; }
    .sr .ci { width: 28px; height: 28px; }
    .sr .ci ha-icon { --mdc-icon-size: 16px; }
    .sb { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .sl { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 13px; margin-bottom: 4px; }
    .sn { font-weight: 600; color: var(--primary-text-color); min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sv { flex: none; font-weight: 700; color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); }
    .yo { margin-left: 6px; padding: 0 6px; border-radius: 999px; font-size: 10.5px; font-weight: 700; line-height: 16px; color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color));
          border: 1px solid color-mix(in srgb, var(--t) 45%, transparent); }
    .tr { position: relative; height: 7px; border-radius: 4px; background: color-mix(in srgb, var(--primary-text-color) 9%, transparent); overflow: hidden; }
    .tr > span { position: absolute; inset: 0 auto 0 0; border-radius: 4px; background: var(--t); }
    .sd { font-size: 11px; margin-top: 3px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    /* The winter: a column per month. */
    .wg { display: flex; gap: 6px; height: 86px; align-items: stretch; }
    .wb { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .wv { font-size: 10.5px; font-weight: 600; color: var(--secondary-text-color); white-space: nowrap; }
    .wc { flex: 1; width: 100%; display: flex; align-items: flex-end; }
    .wc > span { width: 100%; border-radius: 4px 4px 2px 2px; background: #2f9e44; }
    .wb.pj .wc > span { background: color-mix(in srgb, var(--primary-text-color) 22%, transparent); }
    .wl { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; }
    .fn { margin-top: 4px; font-size: 11px; color: var(--secondary-text-color); }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the wall at the left, the room at the right, a
       10 px parquet strip at the bottom. The badge's icon is in the state's colour, grey when idle. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: linear-gradient(#efe8de, #e4dace);
              --bt: #2a2118; --bs: #5d5246; --ic: color-mix(in srgb, var(--c) 85%, #1d2330); --sw: min(230px, 60%); }
    .banner.night { background: linear-gradient(#2a2f3a, #232833); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(42,33,24,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: repeating-linear-gradient(90deg, #b98f63 0 37px, #a07a52 37px 38px); box-shadow: inset 0 2px 0 #d2c6b6; }
    .banner.night .ground { background: repeating-linear-gradient(90deg, #4a3a2c 0 37px, #3b2e23 37px 38px); box-shadow: inset 0 2px 0 #363b47; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #4a3f33;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #4a3f33; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see hcPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #2a2118); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(230px, 50%); }
    /* Narrower cards: the scene is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 172px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 129px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 80px; --sk: .5; } }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
// The sources are a list: YAML only.
const hcSchema = (booleans) => (lang) => [
  { name: "outside", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
  { name: "season_start", selector: { number: { min: 1, max: 12, step: 1, mode: "box" } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(HC_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(HC_I18N, lang, "language"),
];

const HC_HELPERS = ["outside", "season_start", "show_winter", "zoom", "language"];

const HeatingCostCardEditor = rcEditor({
  card: HeatingCostCard,
  helpers: HC_HELPERS,
  schema: hcSchema(["show_title", "show_subtitle", "illustration", "show_advice", "show_winter", "animations"]),
});

rcRegister(HeatingCostCard, HeatingCostCardEditor, "Heating Cost Card", "What 1 kWh of heat costs from each heating source, the cheapest right now and the winter month by month");

// ── Mini card ────────────────────────────────────────────────────────────────
// The banner alone: the cheapest of yours and its price in the subtitle, the status pill; the zoom button opens the
// full card.
class HeatingCostMiniCard extends rcMini(HeatingCostCard, "heating-cost-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    if (!this._changed(["mini", m.state, m.yours?.i, m.yours?.cost, m.best?.i, night, this._dark()])) return;
    const status = this._status(m);
    const c = this._config;
    const sub = m.none ? this._t("no_source") : c.show_subtitle !== false ? this._sub(m) : "";
    const subHtml = sub ? `<div class="subt">${rcEsc(sub)}</div>` : "";
    // `illustration: false`: the plain mini card, like the full card's plain header.
    if (c.illustration !== false) {
      if (!this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, subHtml, m.none ? "" : status))) return;
      if (c.navigation_path) rcBindNav(this.shadowRoot.querySelector(".head"), c.navigation_path);
    } else if (!this._paintMini({ level: m.state, icon: "mdi:radiator", status: m.none ? "" : status, chips: sub ? `<span class="r"><span>${rcEsc(sub)}</span></span>` : "", cls: this._dark() ? " dk" : "", title: m.name }))
      return;
    this._fitPill();
  }
}

const HeatingCostMiniCardEditor = rcEditor({
  card: HeatingCostMiniCard,
  helpers: HC_HELPERS,
  schema: hcSchema(["show_title", "show_subtitle", "illustration", "show_advice", "show_winter", "animations", "zoom"]),
});

rcRegister(HeatingCostMiniCard, HeatingCostMiniCardEditor, "Heating Cost Mini Card", "The cheapest heating source of yours and its price on one banner, with a zoom to the full card");
