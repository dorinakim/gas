"use strict";

// Bar heights were read from the Figma sample graphs. Values without a
// supplied label are estimates based on the visible axis.
const monthly2023 = [108, 56, 29, 73, 49, 44, 63, 68, 113, 145, 145, 145];
// Additional years contain example data for the usability study.
const monthlyExamples = {
  "2022": [122, 90, 66, 58, 42, 81, 78, 99, 127, 155, 166, 138],
  "2024": [74, 43, 86, 117, 130, 149, 142, 151, 123, 105, 83, 62],
  "2025": [62, 72, 93, 106, 118, 138, 151, 147, 136, 111, 86, 48],
  "2026": [51, 68, 88, 103, 125, 140, 147, 138, 116, 95, 77, 69]
};
const yearOffsets = { "2022": 14, "2024": 9, "2025": 18, "2026": 25 };
const daily = [29, 71, 83, 92, 97, 97, 103, 83, 92, 96, 104, 105, 107, 128, 92, 103, 96, 83, 55, 63, 55, 63, 67, 38, 55, 77, 77, 67, 63, 67];
const hourly = [29, 58, 46, 58, 58, 94, 77, 69, 77, 90, 110, 96, 110, 117, 145, 140, 145, 151, 158, 154, 158, 164, 158];
const charts = {
  "monthly-gas": { bars: monthly2023, unit: "m³", period: "월", max: 0.8, tooltipOverride: { 7: 0.7 } },
  "daily-gas": { bars: daily, unit: "m³", period: "일", max: 0.8 },
  "hourly-gas": { bars: hourly, unit: "m³", period: "시", max: 0.8, hourly: true },
  "monthly-electric": { bars: monthly2023, unit: "kWh", period: "월", max: 400, tooltipOverride: { 7: 330 } },
  "daily-electric": { bars: daily, unit: "kWh", period: "일", max: 40440, missingDay: 9 },
  "hourly-electric": { bars: hourly, unit: "kWh", period: "시", max: 50550, min: 10110, hourly: true }
};
const gridY = [221, 184, 136, 87, 29];
const chartEvents = new WeakMap();
const number = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });

function sampleReading(y, min, step) {
  const upper = gridY.findIndex(line => line <= y);
  if (upper <= 0) return min;
  const lowerY = gridY[upper - 1];
  return min + step * (upper - 1 + (lowerY - y) / (lowerY - gridY[upper]));
}

function chartElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderUsageChart(chart, config) {
  const { bars, unit, period, max, min = 0, hourly: isHourly, missingDay, tooltipOverride = {} } = config;
  const isMonthly = period === "월";
  const step = (max - min) / 4;
  chart.classList.add("usage-chart");
  chart.setAttribute("role", "group");
  chart.setAttribute("aria-label", chart.previousElementSibling.textContent.trim());
  chart.replaceChildren();
  chartEvents.get(chart)?.abort();
  const events = new AbortController();
  chartEvents.set(chart, events);

  const axes = chartElement("div", "usage-axes");
  axes.setAttribute("aria-hidden", "true");
  axes.append(chartElement("span", "usage-unit", `(${unit})`));
  gridY.forEach((y, index) => {
    const tick = chartElement("div", "usage-tick");
    tick.style.top = `${y}px`;
    tick.append(chartElement("span", "usage-tick-label", number.format(min + step * index)));
    axes.append(tick);
  });
  axes.append(chartElement("span", "usage-period", `(${period})`));
  chart.append(axes);

  const tooltip = chartElement("div", "usage-tooltip");
  tooltip.hidden = true;
  tooltip.setAttribute("aria-hidden", "true");
  chart.append(tooltip);

  let pinned;
  function hide() { tooltip.hidden = true; }
  function show(point, x, y) {
    tooltip.textContent = point.getAttribute("aria-label");
    tooltip.hidden = false;
    const half = tooltip.offsetWidth / 2;
    const center = Math.max(half + 4, Math.min(chart.clientWidth - half - 4, x));
    tooltip.style.left = `${center}px`;
    tooltip.style.top = `${y}px`;
    tooltip.style.setProperty("--arrow-x", `${x - center}px`);
  }

  const spacing = isMonthly ? 22.5 : isHourly ? 11.25 : 8.9;
  const first = isMonthly ? 62 : isHourly ? 61 : 59.5;
  bars.forEach((y, index) => {
    const day = index + 1;
    const x = first + index * spacing;
    const missing = day === missingDay;
    const estimate = sampleReading(y, min, step);
    const value = tooltipOverride[day] ?? (unit === "kWh" ? Math.round(estimate) : estimate);
    const point = chartElement("button", "usage-point");
    point.type = "button";
    point.style.left = `${x}px`;
    point.style.width = `${spacing}px`;
    point.style.setProperty("--bar-height", `${gridY[0] - y}px`);
    point.style.setProperty("--bar-width", isMonthly ? "8px" : isHourly ? "6px" : "3px");
    point.classList.toggle("usage-point-missing", missing);
    point.setAttribute("aria-label", `${day}${period} · ${missing ? "사용량 데이터 없음" : `${number.format(value)} ${unit}`}`);
    const reveal = () => show(point, x, y);
    point.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse") return;
      if (pinned !== point) pinned = undefined;
      reveal();
    });
    point.addEventListener("pointerleave", () => {
      if (!pinned && !point.matches(":focus-visible")) hide();
    });
    point.addEventListener("focus", () => {
      if (point.matches(":focus-visible")) {
        pinned = undefined;
        reveal();
      }
    });
    point.addEventListener("blur", () => { if (!pinned) hide(); });
    point.addEventListener("click", () => {
      if (pinned === point) {
        pinned = undefined;
        hide();
      } else {
        pinned = point;
        reveal();
      }
    });
    chart.append(point);
    if (isMonthly || index % 2 === 0) {
      const label = chartElement("span", "usage-point-label", day);
      label.style.left = `${x}px`;
      label.setAttribute("aria-hidden", "true");
      chart.append(label);
    }
  });

  document.addEventListener("pointerdown", event => {
    if (!event.target.closest(".usage-point")) {
      pinned = undefined;
      hide();
    }
  }, { signal: events.signal });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      pinned = undefined;
      hide();
    }
  }, { signal: events.signal });
}

for (const chart of document.querySelectorAll('[data-name^="chart/"]')) {
  const config = charts[chart.dataset.name.slice("chart/".length)];
  if (!config) continue;
  const year = document.querySelector(".usage-year");
  if (!year) {
    renderUsageChart(chart, config);
    continue;
  }

  const requestedYear = new URLSearchParams(location.search).get("year");
  year.value = requestedYear === "2023" || Object.hasOwn(yearOffsets, requestedYear)
    ? requestedYear
    : "2026";
  const renderYear = () => {
    const offset = yearOffsets[year.value];
    const bars = config.period === "월"
      ? monthlyExamples[year.value]
      : offset && config.bars.map((top, index) => Math.max(29, Math.min(220, top + offset - index % 7 * 5)));
    renderUsageChart(chart, bars ? { ...config, bars, tooltipOverride: {} } : config);
    for (const link of document.querySelectorAll('.action[href]')) {
      const destination = new URL(link.href);
      if (!/\/(697|738|786|835|139|879)\.html$/.test(destination.pathname)) continue;
      destination.searchParams.set("year", year.value);
      link.href = destination.href;
    }
  };
  year.addEventListener("change", renderYear);
  year.dispatchEvent(new Event("change"));
}
