const productionPlants = (() => {
  const layer = document.querySelector('#production-plant-layer');
  const popup = document.querySelector('#plant-popup');
  const inspector = document.querySelector('#plant-inspector');
  const surface = document.querySelector('.canvas');
  const title = popup.querySelector('h2');
  const statusBadge = popup.querySelector('.plant-status');
  const location = popup.querySelector('.plant-popup-location');
  const inspectorTitle = inspector.querySelector('h2');
  const inspectorBody = inspector.querySelector('.plant-inspector-body');
  const inspectorClose = inspector.querySelector('button[aria-label="Close plant panel"]');
  const downloadButton = inspector.querySelector('.plant-list-download');
  const listDemoLabel = inspector.querySelector('.plant-list-demo');
  const filters = document.querySelector('#production-filters');
  const assets = './assets/markers/production/';
  const statusLabels = { operation: 'In Operation', outage: 'Outage', 'near-eof': 'Near EOF', off: '2 Days Off', 'under-dev': 'Under Dev' };
  const typeLabels = { purification: 'Purification', desalination: 'Desalination' };
  const listColumns = [
    ['Plants', 'States'], ['Plants', 'Name'], ['Actual', 'Production'], ['Reserve', 'Production'],
    ['Total', 'Production'], ['Design', 'Capability'], ['Production', 'Utilization'], ['Production', 'Availability']
  ];
  const volumeFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const percentFormat = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
  const plantNudge = { x: -56, y: -3 };
  // Figma has coordinates, categories and statuses, but no facility records. The names and ownership are demo data.
  const plants = [
    [781,429,'Madinah'], [772,450,'Madinah'], [733,406,'Madinah'],
    [930,341,'Al Qassim'], [912,398,'Al Qassim'], [877,389,'Al Qassim'],
    [888,411,'Al Qassim'], [930,398,'Al Qassim'], [991,389,'Riyadh'],
    [1046,480,'Riyadh'], [1022,504,'Riyadh'], [998,480,'Riyadh'],
    [954,471,'Riyadh'], [936,489,'Makkah','off','purification','public','Taif'],
    [1009,549,'Riyadh'], [985,609,'Riyadh'], [967,609,'Asir','operation','desalination'],
    [974,649,'Najran'], [934,700,'Jazan','outage'], [785,518,'Makkah','under-dev'],
    [864,670,'Asir'],
    [888,679,'Asir'], [877,609,'Al Bahah'], [893,628,'Al Bahah','under-dev'],
    [829,573,'Makkah'], [781,568,'Makkah'], [829,609,'Makkah'],
    [888,228,'Al Jawf'], [950,262,'Northern Borders'], [1009,308,"Ha’il"],
    [1064,348,'Ash Sharqiyah','near-eof'], [1100,439,'Ash Sharqiyah'],
    [1303,579,'Ash Sharqiyah'], [698,280,'Tabuk'],
    [1101,320,'Ash Sharqiyah','operation','desalination','private'],
    [1125,347,'Ash Sharqiyah','operation','desalination']
  ].map(([x,y,region,status = 'operation',type = 'purification',scope = 'public',city], index) => ({
    // Invert the existing full-screen map transform so the pins stay with the geography on zoom.
    x: (x + 242 + plantNudge.x) / 1.2 - 12, y: (y + 158 + plantNudge.y) / 1.2 - 79,
    region, city, status, type, scope, index, name: city ? 'Taif Plant' : `Plant ${String(index + 1).padStart(2, '0')}`
  }));
  let selected = null;
  let inspectorReturnFocus = null;

  function create(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value) el.textContent = value;
    return el;
  }

  const markers = plants.map((plant) => {
    const button = create('button', 'plant-marker');
    button.type = 'button';
    button.setAttribute('aria-label', `${plant.name}, ${plant.region}, ${typeLabels[plant.type]}, ${statusLabels[plant.status]}`);
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', popup.id);
    button.style.left = `${plant.x}px`;
    button.style.top = `${plant.y}px`;
    const pin = create('img', 'plant-marker-pin');
    pin.alt = '';
    pin.src = `${assets}${plant.status}.svg`;
    const highlight = create('img', 'plant-marker-highlight');
    highlight.alt = '';
    highlight.src = `${assets}${plant.status}-selected.svg`;
    button.append(pin, highlight);
    if (plant.status === 'outage' || plant.status === 'under-dev') {
      const stripes = create('img', 'plant-marker-stripes');
      stripes.alt = '';
      stripes.src = `${assets}${plant.status}-stripes.svg`;
      button.append(stripes);
    }
    const icon = create('img', 'plant-marker-icon');
    icon.alt = '';
    icon.src = `${assets}${plant.type}.svg`;
    button.append(icon);
    const marker = { plant, button };
    button.addEventListener('click', () => selected === marker ? close(true) : open(marker));
    return marker;
  });
  layer.append(...markers.map(({button}) => button));

  function position() {
    if (!selected) return;
    const canvasRect = surface.getBoundingClientRect();
    const scale = canvasRect.width / surface.offsetWidth;
    const rect = selected.button.getBoundingClientRect();
    const x = (rect.left + rect.width / 2 - canvasRect.left) / scale;
    const y = (rect.top - canvasRect.top) / scale;
    const width = popup.offsetWidth;
    const right = 1424 - width;
    const left = Math.min(right, Math.max(496, x - width / 2));
    const below = y - popup.offsetHeight < 154;
    popup.classList.toggle('is-below', below);
    popup.style.left = `${left}px`;
    popup.style.top = `${below ? (rect.bottom - canvasRect.top) / scale + 3 : y - popup.offsetHeight - 3}px`;
    popup.style.setProperty('--pointer-left', `${Math.max(20, Math.min(width - 20, x - left))}px`);
  }

  function closeInspector(restoreFocus = false) {
    if (inspector.hidden) return;
    const wasList = inspector.classList.contains('plant-inspector--list');
    inspector.hidden = true;
    if (restoreFocus) {
      if (wasList && selected) {
        popup.hidden = false;
        position();
      }
      (selected ? inspectorReturnFocus : filters.querySelector('#production-filter-go'))?.focus({ preventScroll: true });
    }
    inspectorReturnFocus = null;
  }

  function close(restoreFocus = false) {
    if (selected) {
      selected.button.setAttribute('aria-expanded', 'false');
      if (restoreFocus) selected.button.focus({ preventScroll: true });
    }
    selected = null;
    popup.hidden = true;
    closeInspector();
  }

  function open(marker) {
    close();
    selected = marker;
    const { plant, button } = marker;
    button.setAttribute('aria-expanded', 'true');
    title.textContent = plant.name;
    statusBadge.dataset.status = plant.status;
    statusBadge.textContent = statusLabels[plant.status];
    location.replaceChildren();
    const region = create('span', '', plant.region);
    location.append(region);
    if (plant.city) {
      const separator = create('span', 'plant-popup-location-separator', '｜');
      const city = create('span', '', plant.city);
      location.append(separator, city);
    }
    popup.hidden = false;
    position();
    popup.querySelector('.plant-close').focus({ preventScroll: true });
  }

  function visibleMarkers() {
    return markers.filter(({button}) => !button.hidden);
  }

  function plantMetrics({index, status, type}) {
    if (status === 'under-dev') return ['—', '—', '—', '—', '—', '—'];
    const capacity = (type === 'desalination' ? 95000 : 25000) + (index % 9) * 4500;
    const isOffline = status === 'off' || status === 'outage';
    const actual = isOffline ? 0 : Math.round(capacity * (.72 + (index % 14) / 100));
    const reserve = isOffline ? 0 : Math.round(capacity * (.04 + (index % 6) / 100));
    const availability = status === 'outage' ? .72 : status === 'off' ? .935 : .957 + (index % 28) / 1000;
    return [actual, reserve, actual + reserve, capacity].map((value) => volumeFormat.format(value))
      .concat(percentFormat.format(actual / capacity), percentFormat.format(availability));
  }

  function renderList() {
    const { appliedScope, appliedType } = filters.dataset;
    const ownership = appliedScope === 'private' ? 'Private' : 'Public';
    inspectorTitle.textContent = appliedType === 'all'
      ? `${ownership} - All Plants List` : `${ownership} - ${typeLabels[appliedType]} List`;
    const table = create('table', 'plant-list');
    table.setAttribute('aria-labelledby', inspectorTitle.id);
    const heading = table.createTHead().insertRow();
    for (const [line1, line2] of listColumns) {
      const cell = create('th', '', line1);
      cell.append(document.createElement('br'), line2);
      cell.scope = 'col';
      heading.append(cell);
    }

    const body = table.createTBody();
    const results = visibleMarkers();
    for (const marker of results) {
      const { plant } = marker;
      const row = body.insertRow();
      const dot = create('span', 'plant-list-status');
      dot.dataset.status = plant.status;
      dot.title = statusLabels[plant.status];
      dot.append(create('span', 'visually-hidden', statusLabels[plant.status]));
      row.insertCell().append(dot);
      const link = create('button', 'plant-list-name', plant.name);
      link.type = 'button';
      if (marker === selected) link.setAttribute('aria-current', 'true');
      link.addEventListener('click', () => open(marker));
      row.insertCell().append(link);
      for (const value of plantMetrics(plant)) row.insertCell().textContent = value;
    }
    if (!results.length) {
      const empty = body.insertRow().insertCell();
      empty.colSpan = listColumns.length;
      empty.textContent = 'No plants match the applied filters.';
    }
    downloadButton.disabled = !results.length;
    inspectorBody.replaceChildren(table);
    inspectorBody.scrollTop = 0;
  }

  function showInspector(action, trigger) {
    const isList = action === 'list';
    inspector.classList.toggle('plant-inspector--list', isList);
    downloadButton.hidden = !isList;
    listDemoLabel.hidden = !isList;
    if (isList) {
      renderList();
      popup.hidden = true;
    } else {
      const {plant} = selected;
      inspectorTitle.textContent = plant.name;
      const fields = create('dl', 'plant-detail-fields');
      for (const [label, value] of Object.entries({
        Region: plant.region, ...(plant.city ? { City: plant.city } : {}),
        'Plant Type': typeLabels[plant.type], Ownership: plant.scope === 'public' ? 'Public' : 'Private',
        Status: statusLabels[plant.status]
      })) fields.append(create('dt', '', label), create('dd', '', value));
      inspectorBody.replaceChildren(create('p', 'plant-demo-label', 'Demo data'), fields);
    }
    inspectorReturnFocus = trigger;
    inspector.hidden = false;
    inspectorClose.focus({ preventScroll: true });
  }

  downloadButton.addEventListener('click', () => {
    const rows = [
      listColumns.map((lines) => lines.join(' ')),
      ...visibleMarkers().map(({ plant }) => [statusLabels[plant.status], plant.name, ...plantMetrics(plant)])
    ];
    const csv = rows.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `plants-${filters.dataset.appliedScope}-${filters.dataset.appliedType}-demo.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  popup.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-plant-action]');
    if (!selected || !trigger) return;
    showInspector(trigger.dataset.plantAction, trigger);
  });
  popup.querySelector('.plant-close').addEventListener('click', () => close(true));
  inspectorClose.addEventListener('click', () => closeInspector(true));
  document.addEventListener('click', (event) => {
    if (event.target.closest('.plant-marker, #plant-popup, #plant-inspector')) return;
    if (!inspector.hidden && inspector.classList.contains('plant-inspector--list') && filters.contains(event.target)) return;
    if (selected || !inspector.hidden) close();
  });

  return {
    close,
    setActive(active) {
      layer.hidden = !active;
      if (!active) close();
    },
    filter(scope, type) {
      const listOpen = !inspector.hidden && inspector.classList.contains('plant-inspector--list');
      if (!listOpen) close();
      markers.forEach(({plant, button}) => {
        button.hidden = plant.scope !== scope || (type !== 'all' && plant.type !== type);
      });
      if (listOpen) {
        if (selected?.button.hidden) {
          selected.button.setAttribute('aria-expanded', 'false');
          selected = null;
        }
        renderList();
      }
    },
    escape() {
      if (!inspector.hidden) closeInspector(true);
      else if (selected) close(true);
      else return false;
      return true;
    },
    position
  };
})();
