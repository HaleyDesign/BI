const storageDashboard = (() => {
  const root = document.querySelector('.canvas');
  const leftColumn = document.querySelector('.storage-left-column');
  const rightColumn = document.querySelector('.storage-right-column');
  const layer = document.querySelector('#storage-tank-layer');
  const stageCard = document.querySelector('.chain-card--storage');
  const geography = document.querySelector('#storage-geography');
  const popup = document.querySelector('#storage-popup');
  const detail = document.querySelector('#storage-detail');
  const detailLink = document.querySelector('#storage-open-detail');
  const alertTrigger = document.querySelector('#storage-alert-trigger');
  const alert = document.querySelector('#storage-alert');
  const daily = document.querySelector('#storage-daily-chart');
  const assets = './assets/markers/storage/';
  // Figma points fitted to the shared geography, with out-of-border points removed.
  const locations = [
    [1104.64, 319.08, "Ash Sharqiyah"],
    [1048.06, 275.96, "Ash Sharqiyah"],
    [705.3, 275.08, "Tabuk"],
    [739.74, 327.88, "Madinah"],
    [748.76, 351.64, "Madinah"],
    [760.24, 358.68, "Madinah"],
    [778.28, 392.12, "Madinah"],
    [784.84, 407.96, "Madinah"],
    [799.6, 423.8, "Madinah"],
    [926.7, 333.16, "Al Qassim"],
    [865.2, 387.72, "Madinah"],
    [945.56, 407.96, "Riyadh"],
    [963.6, 472.2, "Riyadh"],
    [1041.5, 616.52, "Najran"],
    [1134.16, 565.48, "Ash Sharqiyah"],
    [1092.34, 476.6, "Ash Sharqiyah"],
    [1134.16, 459, "Ash Sharqiyah"],
    [1071.02, 283, "Ash Sharqiyah"],
    [1086.6, 292.68, "Ash Sharqiyah"],
    [1112.02, 351.64, "Ash Sharqiyah"],
    [1130.06, 365.72, "Ash Sharqiyah"],
    [988.2, 327, "Riyadh"],
    [788.94, 136.04, "Northern Borders"],
    [887.34, 215.24, "Northern Borders"],
    [932.44, 227.56, "Northern Borders"],
    [881.6, 256.6, "Ha'il"],
    [855.36, 287.4, "Ha'il"],
    [819.28, 201.16, "Al Jawf"],
    [822.56, 489.8, "Makkah"],
    [1023.46, 423.8, "Riyadh"],
    [1041.5, 444.92, "Riyadh"],
    [1007.88, 455.48, "Riyadh"],
    [1002.96, 524.12, "Riyadh"],
    [843.06, 513.56, "Makkah"],
    [857, 527.64, "Makkah"],
    [843.06, 538.2, "Makkah"],
    [884.06, 642.92, "Asir"],
    [914.4, 632.36, "Asir"],
    [942.28, 618.28, "Asir"],
    [916.86, 555.8, "Asir"],
    [864.38, 565.48, "Al Bahah"],
    [1124.32, 400.92, "Ash Sharqiyah"],
  ];
  const samples = [23.59, 23.81, 23.70, 23.55, 23.82, 23.69, 24.03, 23.91, 23.95, 23.85, 23.94, 23.87]
    .map((quantity, i) => ({ date: '2025-03-' + String(2 + i * 2).padStart(2, '0'), quantity }));
  let range = { start: '2024-01-24', end: '2025-03-24' };
  let selected = null;
  let chart = null;

  function positionPopup() {
    if (!selected || popup.hidden) return;
    const frame = root.getBoundingClientRect();
    const marker = selected.button.getBoundingClientRect();
    const scale = frame.width / root.offsetWidth;
    const x = (marker.left + marker.width / 2 - frame.left) / scale;
    const y = (marker.top - frame.top) / scale;
    const maxRight = 1424;
    const minLeft = 496;
    const minTop = document.querySelector('.alert').hidden ? 32 : 154;
    const left = Math.max(minLeft, Math.min(maxRight - popup.offsetWidth, x - popup.offsetWidth / 2));
    const below = y - popup.offsetHeight - 7 < minTop;
    const top = below ? (marker.bottom - frame.top) / scale + 7 : y - popup.offsetHeight - 7;
    popup.classList.toggle('is-below', below);
    popup.style.left = left + 'px';
    popup.style.top = Math.max(minTop, Math.min(top, 918 - popup.offsetHeight)) + 'px';
    popup.style.setProperty('--pointer-left', Math.max(15, Math.min(popup.offsetWidth - 15, x - left)) + 'px');
  }

  function closeDetail(restoreFocus = false) {
    detail.hidden = true;
    if (restoreFocus && selected) {
      popup.hidden = false;
      positionPopup();
      detailLink.focus({ preventScroll: true });
    }
  }

  function closePopup(restoreFocus = false) {
    if (!selected) return false;
    const { button } = selected;
    button.setAttribute('aria-expanded', 'false');
    popup.hidden = true;
    closeDetail();
    selected = null;
    if (restoreFocus) button.focus({ preventScroll: true });
    return true;
  }

  function open(tank) {
    if (selected === tank) {
      closePopup(true);
      return;
    }
    closePopup();
    selected = tank;
    tank.button.setAttribute('aria-expanded', 'true');
    popup.querySelector('h2').textContent = tank.name;
    const badge = popup.querySelector('.plant-status');
    badge.dataset.status = tank.status;
    badge.textContent = tank.status === 'off' ? 'Off' : 'In Operation';
    popup.querySelector('.plant-popup-location').textContent = tank.region;
    popup.hidden = false;
    positionPopup();
    popup.querySelector('.plant-close').focus({ preventScroll: true });
  }

  locations.forEach(([x, y, region], index) => {
    const button = document.createElement('button');
    const name = 'Tank ' + String(index + 1).padStart(2, '0');
    const status = index % 12 === 7 ? 'off' : 'operation';
    const tank = { button, name, region, status, code: '#T' + (2300023 + index), capacity: 6 + (index % 7) * .85 };
    button.type = 'button';
    button.className = 'plant-marker storage-tank';
    button.style.left = x + 'px';
    button.style.top = y + 'px';
    button.setAttribute('aria-label', name + ', ' + region + ', ' + (status === 'off' ? 'Off' : 'In Operation'));
    button.setAttribute('aria-controls', popup.id);
    button.setAttribute('aria-expanded', 'false');
    for (const [className, file] of [['plant-marker-pin', status], ['plant-marker-highlight', status + '-selected']]) {
      const image = new Image();
      image.className = className;
      image.alt = '';
      image.src = assets + file + '.svg';
      button.append(image);
    }
    button.addEventListener('click', () => open(tank));
    layer.append(button);
  });

  function showDetail() {
    if (!selected) return;
    const tank = selected;
    detail.querySelector('h2').textContent = tank.name;
    const fields = {
      'Tank Code': tank.code,
      Tank: tank.name,
      Region: tank.region,
      Status: tank.status === 'off' ? 'Off' : 'In Operation',
      'Design Capacity': tank.capacity.toFixed(2) + 'M m³'
    };
    const list = detail.querySelector('dl');
    list.replaceChildren();
    for (const [label, value] of Object.entries(fields)) {
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value;
      list.append(term, description);
    }
    popup.hidden = true;
    detail.hidden = false;
    detail.querySelector('.plant-close').focus({ preventScroll: true });
  }

  function renderChart() {
    if (rightColumn.hidden) return;
    const visible = samples.filter(({ date }) => date >= range.start && date <= range.end);
    chart ??= echarts.init(daily, null, { renderer: 'canvas' });
    chartEntrance.render(chart, {
      animation: false,
      color: ['#1971e5', '#ff5f00'],
      grid: { left: 56, right: 4, top: 10, bottom: 33 },
      // Match the Overview white-card tooltip instead of ECharts' bare default text.
      tooltip: {
        ...tooltipBase,
        trigger: 'axis',
        // Do not confine the card to this chart/section: it lives on <body> with the max
        // z-index (tooltipBase) and should float above every dashboard layer.
        confine: false,
        // Match Production's right-hand charts: 12px above the cursor, clamped to the
        // viewport rather than the chart. tooltipTopPosition() clamps against viewSize
        // (the chart width), which is what pinned the card inside this section. ECharts
        // adds the chart offset to the returned coordinates, so convert back to
        // chart-local values before returning.
        position: (point, _params, _dom, _rect, size) => {
          const [width, height] = size.contentSize;
          const bounds = daily.getBoundingClientRect();
          // The whole dashboard is CSS-scaled on smaller windows: ECharts' point is in
          // unscaled chart pixels, while bounds and the cursor are viewport pixels.
          // ECharts applies the same factor to the coordinates we return.
          const scaleX = bounds.width / (daily.offsetWidth || bounds.width) || 1;
          const scaleY = bounds.height / (daily.offsetHeight || bounds.height) || 1;
          const cursorX = bounds.left + point[0] * scaleX;
          const cursorY = bounds.top + point[1] * scaleY;
          const edge = 8;
          const gap = 12;
          const left = Math.max(edge, Math.min(cursorX - width / 2, window.innerWidth - width - edge));
          let top = cursorY - height - gap;
          if (top < edge) top = cursorY + gap;
          top = Math.max(edge, Math.min(top, window.innerHeight - height - edge));
          return [(left - bounds.left) / scaleX, (top - bounds.top) / scaleY];
        },
        axisPointer: { type: 'line', snap: true, lineStyle: { color: '#ff5f00', width: 1, opacity: .7 } },
        formatter: (params) => {
          const items = Array.isArray(params) ? params : [params];
          if (!items.length) return '';
          const [year, month, day] = String(items[0].axisValue).split('-');
          const date = year && month && day ? `${month}/${day}/${year}` : items[0].axisValue;
          const rows = items.map((item) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px">
              <span style="color:#6d6d6d"><i style="display:inline-block;width:6px;height:6px;border-radius:2px;background:${item.color};margin-right:5px;vertical-align:0"></i>${item.seriesName}</span>
              <strong style="white-space:nowrap">${Number(item.value).toFixed(2)}M m³</strong>
            </div>`).join('');
          return `<div style="${tooltipStyle}"><div style="color:#6d6d6d">${date}</div>${rows}</div>`;
        }
      },
      legend: { bottom: 0, itemWidth: 11, itemHeight: 4, textStyle: { color: '#6d6d6d', fontSize: 10, fontFamily: 'Manrope' } },
      xAxis: { type: 'category', boundaryGap: visible.length === 1, data: visible.map(({ date }) => date),
        axisLabel: { color: '#6d6d6d', fontSize: 10, formatter: formatPeriodShortDate, interval: 4 }, axisTick: { show: false } },
      yAxis: { type: 'value', min: 23.5, max: 24.5, interval: .5, axisLabel: { color: '#6d6d6d', fontSize: 10, formatter: value => value.toFixed(1) + 'M' } },
      graphic: visible.length ? [] : [{ type: 'text', left: 'center', top: 'middle', style: { text: 'No sample data for this period', fill: '#6d6d6d' } }],
      series: [
        { name: 'Designed Capacity', type: 'line', symbol: 'none', data: visible.map(() => 24.5), lineStyle: { width: 1.5 } },
        { name: 'Stock Quantity', type: 'line', symbol: visible.length === 1 ? 'circle' : 'none', smooth: .38, data: visible.map(({ quantity }) => quantity),
          areaStyle: { opacity: .28 }, lineStyle: { width: 1.5 },
          markLine: visible.length ? { silent: true, symbol: 'none', lineStyle: { color: '#33b18f' },
            label: { position: 'insideEndTop', formatter: 'Recommended level (24.00M m³)', color: '#3d3c3c', fontSize: 9 },
            data: [{ yAxis: 24 }] } : undefined }
      ]
    }, true);
  }

  function closeAlert() {
    if (alert.hidden) return false;
    alert.hidden = true;
    alertTrigger.setAttribute('aria-expanded', 'false');
    return true;
  }

  function positionAlert() {
    if (alert.hidden) return;
    const bounds = root.getBoundingClientRect();
    const anchor = alertTrigger.getBoundingClientRect();
    const scale = bounds.width / root.offsetWidth;
    alert.style.left = Math.min(1920 - 24 - alert.offsetWidth, (anchor.left - bounds.left) / scale) + 'px';
    alert.style.top = (anchor.bottom - bounds.top) / scale + 6 + 'px';
  }

  alertTrigger.addEventListener('click', () => {
    if (closeAlert()) return;
    alert.hidden = false;
    alertTrigger.setAttribute('aria-expanded', 'true');
    positionAlert();
  });
  popup.querySelector('.plant-close').addEventListener('click', () => closePopup(true));
  detail.querySelector('.plant-close').addEventListener('click', () => closeDetail(true));
  detailLink.addEventListener('click', showDetail);
  document.querySelector('#storage-overview').addEventListener('click', () => {
    setDashboardStage('overview');
    stageCard.focus({ preventScroll: true });
  });
  document.querySelector('#storage-print').addEventListener('click', () => window.print());
  document.addEventListener('click', event => {
    if (!event.target.closest('.storage-tank, #storage-popup, #storage-detail')) closePopup();
    if (!event.target.closest('#storage-alert, #storage-alert-trigger')) closeAlert();
  });
  rightColumn.querySelector('.production-right-scroll').addEventListener('scroll', () => {
    closeAlert();
    // The floating tooltip lives on <body>, so it would otherwise hang in place
    // when the chart scrolls out from under the cursor.
    chart?.dispatchAction({ type: 'hideTip' });
  });

  return {
    setActive(active) {
      leftColumn.hidden = rightColumn.hidden = layer.hidden = !active;
      if (active) renderChart();
      else this.close();
    },
    setRegion(region) { geography.textContent = region ? 'Saudi Arabia / ' + region : 'Saudi Arabia'; },
    setPeriod(nextRange) { range = { ...nextRange }; renderChart(); },
    close() { closePopup(); closeAlert(); },
    escape() {
      if (!detail.hidden) { closeDetail(true); return true; }
      return closePopup(true) || closeAlert();
    },
    resize() {
      if (rightColumn.hidden) return;
      chart?.resize();
      positionPopup();
      positionAlert();
    }
  };
})();
