/* Stage chart tooltips for the CSS-drawn charts on the Production, Storage, Distribution,
   Collection, Treatment and Reuse pages. The line charts and donuts stay CSS drawings (no chart library is introduced); this
   adds the same white-card hover tooltip the Overview charts show, including the dashed axis
   pointer on the Production line charts. The card styling mirrors tooltipStyle in app.js
   one to one. All three OPEX rings were redrawn with five value-proportional sectors so every
   legend item has a visible slice to hover.
   To add another stage: tag its donuts with a unique data-donut value and append a matching
   entry (degree stops from styles.css + the figures printed on the card) to `donuts`. */
const stageChartTooltips = (() => {
  const volumeHover = document.querySelector('#production-volume-hover');
  const energyHover = document.querySelector('#production-energy-hover');
  if (!volumeHover || !energyHover) return { setActive() {}, resize() {} };

  const DAY_COUNT = 61; // 01/24/2025 - 03/24/2025
  const pad = (value) => String(value).padStart(2, '0');

  const dates = Array.from({ length: DAY_COUNT }, (_, index) => {
    const day = new Date(Date.UTC(2025, 0, 24 + index));
    return `${pad(day.getUTCMonth() + 1)}/${pad(day.getUTCDate())}/2025`;
  });

  // Volumes in m³, sitting inside the 4M-8M band printed on the card. The drawn line is
  // almost flat, so the series only drifts by a few thousand m³.
  const wave = (index, period, amplitude) => Math.sin(index / period) * amplitude;
  const actualVolumes = dates.map((_, index) =>
    Math.round((6.07 + wave(index, 5.4, 0.018) + wave(index, 2.1, 0.006) - index * 0.00035) * 1e6)
  );
  const exportedVolumes = actualVolumes.map((value, index) =>
    Math.round(value - 620000 + wave(index, 4.2, 12000))
  );

  // The CSS area shape is a fixed silhouette; sampling it keeps the tooltip in step with it.
  const energyShape = [1.648, 1.837, 1.407, 1.896, 1.663, 2.083, 1.781, 1.952, 1.837, 2.185, 2.096];
  const energyValues = dates.map((_, index) => {
    const position = (index / (DAY_COUNT - 1)) * (energyShape.length - 1);
    const from = Math.floor(position);
    const to = Math.min(from + 1, energyShape.length - 1);
    const mix = position - from;
    return Number((energyShape[from] + (energyShape[to] - energyShape[from]) * mix).toFixed(3));
  });

  const tooltip = document.createElement('div');
  tooltip.className = 'chart-tooltip';
  tooltip.setAttribute('role', 'status');
  tooltip.hidden = true;
  document.body.append(tooltip);

  function card(rows, date) {
    const body = rows.map(({ color, label, value }) => `
      <div class="chart-tooltip-row">
        <span><i style="background:${color}"></i>${label}</span>
        <strong>${value}</strong>
      </div>`).join('');
    return `<div class="chart-tooltip-date">${date}</div>${body}`;
  }

  // Matches pieTooltip() in app.js: a gray item name above a bold value + unit.
  function itemCard(name, value) {
    return `<div class="chart-tooltip-date">${name}</div><strong class="chart-tooltip-value">${value}</strong>`;
  }

  function hide() {
    tooltip.hidden = true;
    volumeHover.classList.remove('is-active');
    energyHover.classList.remove('is-active');
  }

  // One shared placement rule: just above the cursor, or flipped below it near the top edge.
  function show(html, event) {
    tooltip.innerHTML = html;
    tooltip.hidden = false;
    tooltip.style.left = '0px';
    tooltip.style.top = '0px';

    const width = tooltip.offsetWidth;
    const height = tooltip.offsetHeight;
    const edge = 8;
    const gap = 12;
    const left = Math.max(edge, Math.min(event.clientX - width / 2, window.innerWidth - width - edge));
    let top = event.clientY - height - gap;
    if (top < edge) top = event.clientY + gap;
    top = Math.max(edge, Math.min(top, window.innerHeight - height - edge));
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function attach(layer, render) {
    const pointer = layer.querySelector('.chart-hover-pointer');

    const move = (event) => {
      const rect = layer.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const index = Math.round(ratio * (DAY_COUNT - 1));
      show(render(index), event);

      pointer.style.left = `${ratio * 100}%`;
      layer.classList.add('is-active');
      const other = layer === volumeHover ? energyHover : volumeHover;
      other.classList.remove('is-active');
    };

    layer.addEventListener('mousemove', move);
    layer.addEventListener('mouseleave', hide);
    layer.addEventListener('mouseenter', move);
  }

  attach(volumeHover, (index) => card([
    { color: '#1971e5', label: 'Actual Production', value: `${actualVolumes[index].toLocaleString('en-US')} m³` },
    { color: '#5fc8ff', label: 'Exported Volumes', value: `${exportedVolumes[index].toLocaleString('en-US')} m³` }
  ], dates[index]));

  attach(energyHover, (index) => card([
    { color: '#ff5f00', label: 'Energy Consumption', value: `${energyValues[index].toFixed(2)} kWh` }
  ], dates[index]));

  // CSS conic-gradient donuts in the Production, Storage and Distribution stages. Slice boundaries below
  // are the exact degree stops from styles.css (0deg = 12 o'clock, clockwise). Values come
  // from the figures printed next to each donut, so the tooltip never invents new numbers.
  const donuts = [
    {
      element: document.querySelector('[data-donut="opex"]'),
      unit: 'M SAR',
      // Five sectors proportional to the printed values; boundaries match the conic-gradient
      // for [data-donut="opex"] in styles.css.
      slices: [
        { to: 138.49, name: 'Annual other costs', value: '456.98' },
        { to: 238.01, name: 'Annual G&A cost', value: '328.41' },
        { to: 279.29, name: 'Annual labor cost', value: '136.21' },
        { to: 321.21, name: 'Annual O&M cost', value: '138.32' },
        { to: 360, name: 'Annual energy cost', value: '128.00' }
      ]
    },
    {
      element: document.querySelector('[data-donut="period"]'),
      unit: 'hrs',
      slices: [
        { to: 295, name: 'Availability Hours', value: '11,450' },
        { to: 325, name: 'Planned Outage Hours', value: '300' },
        { to: 360, name: 'Maintenance Outage Hours', value: '200' }
      ]
    },
    {
      element: document.querySelector('[data-donut="outage"]'),
      unit: 'hrs',
      slices: [
        { to: 230, name: 'Planned Outage Hours', value: '300' },
        { to: 360, name: 'Maintenance Outage Hours', value: '200' }
      ]
    },
    {
      // Storage OPEX: figures on the card are whole numbers, angles from 456/328/136/138/128.
      element: document.querySelector('[data-donut="storage-opex"]'),
      unit: 'M SAR',
      slices: [
        { to: 138.41, name: 'Annual other costs', value: '456' },
        { to: 237.98, name: 'Annual G&A cost', value: '328' },
        { to: 279.26, name: 'Annual labor cost', value: '136' },
        { to: 321.15, name: 'Annual O&M cost', value: '138' },
        { to: 360, name: 'Annual energy cost', value: '128' }
      ]
    },
    {
      element: document.querySelector('[data-donut="storage-period"]'),
      unit: 'hrs',
      slices: [
        { to: 295, name: 'Availability Hours', value: '11,450' },
        { to: 325, name: 'Planned Outage Hours', value: '300' },
        { to: 360, name: 'Maintenance Outage Hours', value: '200' }
      ]
    },
    {
      element: document.querySelector('[data-donut="storage-outage"]'),
      unit: 'hrs',
      slices: [
        { to: 230, name: 'Planned Outage Hours', value: '300' },
        { to: 360, name: 'Maintenance Outage Hours', value: '200' }
      ]
    },
    {
      // Distribution OPEX: same printed values and degree stops as the Storage ring.
      element: document.querySelector('[data-donut="distribution-opex"]'),
      unit: 'M SAR',
      slices: [
        { to: 138.41, name: 'Annual other costs', value: '456' },
        { to: 237.98, name: 'Annual G&A cost', value: '328' },
        { to: 279.26, name: 'Annual labor cost', value: '136' },
        { to: 321.15, name: 'Annual O&M cost', value: '138' },
        { to: 360, name: 'Annual energy cost', value: '128' }
      ]
    },
    {
      // Non-Revenue Water Losses: the card prints no unit, so the tooltip shows bare counts.
      // 735 / 1,783 of the ring = 148.4deg, matching styles.css.
      element: document.querySelector('[data-donut="distribution-loss"]'),
      unit: '',
      slices: [
        { to: 148.4, name: 'Commercial', value: '735' },
        { to: 360, name: 'Technical', value: '1,048' }
      ]
    },
    {
      // Collection: 95% of parameters meet quality standards (342deg of the ring).
      element: document.querySelector('[data-donut="collection-quality"]'),
      unit: '',
      inner: 0.8,
      slices: [
        { to: 342, name: 'Water Meeting Quality Standards', value: '95%' },
        { to: 360, name: 'Remaining', value: '5%' }
      ]
    },
    {
      // The CAPEX / OPEX rings have no printed slice legend, so instead of inventing a
      // breakdown they show the total cost figures printed on the left-hand KPI card.
      element: document.querySelector('[data-donut="collection-capex"]'),
      unit: '',
      inner: 0.78,
      slices: [{ to: 360, name: 'Total Capital Servicing Cost', value: '308 M SAR' }]
    },
    {
      element: document.querySelector('[data-donut="collection-opex"]'),
      unit: '',
      inner: 0.78,
      slices: [{ to: 360, name: 'Total Operating Cost', value: '405 M SAR' }]
    },
    {
      // Bill Collection Ratio: 80% = 288deg of the ring.
      element: document.querySelector('[data-donut="collection-ratio"]'),
      unit: '',
      inner: 0.8,
      slices: [
        { to: 288, name: 'Bill Collection Ratio', value: '80%' },
        { to: 360, name: 'Remaining', value: '20%' }
      ]
    },
    {
      // Treatment: 95% of water meets quality standards (342deg from 12 o'clock).
      element: document.querySelector('[data-donut="treatment-quality"]'),
      unit: '',
      inner: 0.75,
      slices: [
        { to: 342, name: 'Water Meeting Quality Standards', value: '95%' },
        { to: 360, name: 'Remaining', value: '5%' }
      ]
    },
    {
      // Treatment CAPEX / OPEX rings have no printed slice legend; show the KPI card totals.
      element: document.querySelector('[data-donut="treatment-capex"]'),
      unit: '',
      inner: 0.75,
      slices: [{ to: 360, name: 'Total Capital Servicing Cost', value: '408 M SAR' }]
    },
    {
      element: document.querySelector('[data-donut="treatment-opex"]'),
      unit: '',
      inner: 0.75,
      slices: [{ to: 360, name: 'Total Net Operating Cost', value: '372 M SAR' }]
    },
    {
      // Treatment Period Hours: conic-gradient(#009e73 0deg 345deg, #ff5f00 345deg 360deg).
      element: document.querySelector('[data-donut="treatment-period"]'),
      unit: 'hrs',
      inner: 0.75,
      slices: [
        { to: 345, name: 'Availability Hours', value: '11,450' },
        { to: 360, name: 'Outage Hours', value: '500' }
      ]
    },
    {
      // Treatment Outage Hours: conic-gradient(#ff7f33 0deg 216deg, #ffc6a4 216deg 360deg).
      element: document.querySelector('[data-donut="treatment-outage"]'),
      unit: 'hrs',
      inner: 0.75,
      slices: [
        { to: 216, name: 'Planned Outage Hours', value: '300' },
        { to: 360, name: 'Maintenance Outage Hours', value: '200' }
      ]
    },
    {
      // Reuse: 95% of reused water meets quality standards (342deg from 12 o'clock).
      element: document.querySelector('[data-donut="reuse-quality"]'),
      unit: '',
      inner: 0.75,
      slices: [
        { to: 342, name: 'Water Meeting Quality Standards', value: '95%' },
        { to: 360, name: 'Remaining', value: '5%' }
      ]
    },
    {
      // Reuse CAPEX / OPEX rings have no printed slice legend; show the KPI card totals.
      element: document.querySelector('[data-donut="reuse-capex"]'),
      unit: '',
      inner: 0.75,
      slices: [{ to: 360, name: 'Total Capital Servicing Cost', value: '500 M SAR' }]
    },
    {
      element: document.querySelector('[data-donut="reuse-opex"]'),
      unit: '',
      inner: 0.75,
      slices: [{ to: 360, name: 'Total Net Operating Cost', value: '3 B SAR' }]
    },
    {
      // Reuse Bills: conic-gradient(#478eea 0deg 275deg, #fa4d56 275deg 360deg).
      element: document.querySelector('[data-donut="reuse-bills"]'),
      unit: '',
      inner: 0.75,
      slices: [
        { to: 275, name: 'Metered', value: '2,456' },
        { to: 360, name: 'Issued', value: '232' }
      ]
    }
  ];

  function attachDonut({ element, slices, unit, inner = 0.7, start = 0 }) {
    if (!element) return;

    const move = (event) => {
      const rect = element.getBoundingClientRect();
      if (!rect.width) return;
      const radius = rect.width / 2;
      const dx = event.clientX - (rect.left + radius);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const distance = Math.hypot(dx, dy);
      // Only the coloured ring is a slice; the white centre hole is a label, not data.
      // `inner` matches each ring's ::before inset so the whole white hole stays inert.
      if (distance > radius || distance < radius * inner) {
        hide();
        return;
      }
      const angle = (Math.atan2(dx, -dy) * 180 / Math.PI - start + 720) % 360;
      const slice = slices.find((item) => angle < item.to) || slices[slices.length - 1];
      show(itemCard(slice.name, unit ? `${slice.value} ${unit}` : slice.value), event);
      volumeHover.classList.remove('is-active');
      energyHover.classList.remove('is-active');
    };

    element.addEventListener('mousemove', move);
    element.addEventListener('mouseenter', move);
    element.addEventListener('mouseleave', hide);
  }

  donuts.forEach(attachDonut);

  // The metric columns scroll; a tooltip anchored to a scrolled-away donut would
  // otherwise hang in place.
  document.querySelectorAll('.production-right-column .production-right-scroll, .storage-right-column .production-right-scroll, .distribution-right-column .distribution-right-scroll, .collection-right-column .collection-right-scroll, .treatment-right-column .treatment-right-scroll, .reuse-right-column .reuse-right-scroll')
    .forEach((scroller) => scroller.addEventListener('scroll', hide));

  return {
    // setDashboardStage() runs on every stage change: always clear a lingering hover card,
    // including when moving between two stages that both have tooltips.
    setActive() {
      hide();
    },
    resize() {
      hide();
    }
  };
})();
