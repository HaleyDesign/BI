/* Production stage chart tooltips.
   The two line charts in the Production column are still drawn with the original CSS shapes
   (so the art direction does not change); this adds the same white-card hover tooltip the
   Overview charts show, including the dashed axis pointer. The card styling mirrors
   tooltipStyle in app.js one to one. */
const productionCharts = (() => {
  const volumeHover = document.querySelector('#production-volume-hover');
  const energyHover = document.querySelector('#production-energy-hover');
  const rightColumn = document.querySelector('.production-right-column');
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

  function hide() {
    tooltip.hidden = true;
    volumeHover.classList.remove('is-active');
    energyHover.classList.remove('is-active');
  }

  function attach(layer, render) {
    const pointer = layer.querySelector('.chart-hover-pointer');

    const move = (event) => {
      const rect = layer.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const index = Math.round(ratio * (DAY_COUNT - 1));
      tooltip.innerHTML = render(index);
      tooltip.hidden = false;
      tooltip.style.left = '0px';
      tooltip.style.top = '0px';

      const width = tooltip.offsetWidth;
      const height = tooltip.offsetHeight;
      const edge = 8;
      const gap = 12; // card sits just above the cursor instead of above the whole chart
      const left = Math.max(edge, Math.min(event.clientX - width / 2, window.innerWidth - width - edge));
      let top = event.clientY - height - gap;
      if (top < edge) top = event.clientY + gap; // no room above: flip below the cursor
      top = Math.max(edge, Math.min(top, window.innerHeight - height - edge));
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;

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

  rightColumn?.querySelector('.production-right-scroll')?.addEventListener('scroll', hide);

  return {
    setActive(active) {
      if (!active) hide();
    },
    resize() {
      hide();
    }
  };
})();
