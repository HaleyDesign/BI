const canvas = document.querySelector('.canvas');
const mapViewport = document.querySelector('.map');
const mapContent = document.querySelector('#map-content');
const mapGeography = document.querySelector('#map-geography');
const transmissionGeographyCrumb = document.querySelector('#transmission-map-region');
const distributionGeographyCrumb = document.querySelector('#distribution-geography');
const collectionGeographyCrumb = document.querySelector('#collection-geography');
const mapRegions = [...document.querySelectorAll('.map-region')];
const regionHitTest = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
if (regionHitTest) {
  regionHitTest.canvas.width = 1;
  regionHitTest.canvas.height = 1;
}
const geographyCrumbs = [...document.querySelectorAll('.geography .crumb')];
const metricCards = [...document.querySelectorAll('.metric-card[role="button"]')];
const regionModal = document.querySelector('#region-modal');
const regionModalTitle = document.querySelector('#region-modal-title');
const regionModalBody = document.querySelector('#region-modal-body');
const regionModalClose = document.querySelector('#region-modal-close');
const alertSection = document.querySelector('.alert');
const alertClose = alertSection?.querySelector('.close');
const alertRegionLink = alertSection?.querySelector('[data-region]');
const productionLeftColumn = document.querySelector('.production-left-column');
const productionRightColumn = document.querySelector('.production-right-column');
const chainCards = [...document.querySelectorAll('.chain-card[data-stage]')];
let regionModalOpenFrame = 0;
let leftEntranceAnimationStarted = false;
const regionRows = [
  ['Al-Baha', '9.5M  (8.3%)', '5.9M  (7.7%)', '5.9M  (7.7%)'],
  ['Al-Jawf', '6.3M  (6.1%)', '5.6M  (7.2%)', '5.7M  (7.3%)'],
  ['Asir', '6.3M  (6.1%)', '5.5M  (7.2%)', '5.6M  (7.2%)'],
  ['Eastern', '5.4M  (5.2%)', '5.5M  (7.2%)', '5.6M  (7.2%)'],
  ['Hail', '4.7M  (4.2%)', '5.3M  (7.1%)', '5.3M  (7.0%)'],
  ['Jazan', '4.8M  (4.3%)', '5.2M  (7.0%)', '4.9M  (6.8%)'],
  ['Medina', '5.4M  (5.2%)', '4.9M  (6.9%)', '4.8M  (6.6%)'],
  ['Makkah', '5.1M  (4.3%)', '4.7M  (6.7%)', '4.7M  (6.6%)'],
  ['Najran', '4.2M  (3.9%)', '4.6M  (6.6%)', '4.5M  (6.3%)'],
  ['Northern Borders', '4.1M  (3.8%)', '4.5M  (6.3%)', '4.1M  (5.9%)']
];
const defaultRegionalMetrics = {
  wastewater: [96, 64, 105],
  waterSupply: [65, 50, 8.5],
  consumption: [8, 7.2, 7.2],
  coverage: [88, 76],
  availability: [22.5, 30]
};
const regionalMetrics = {
  Tabuk: { wastewater: [4, 2.5, 4], waterSupply: [2.5, 2, 0.7], consumption: [7.4, 6.5, 6.9], coverage: [81, 67], availability: [19.2, 25] },
  'Al Jawf': { wastewater: [3, 1.5, 2.5], waterSupply: [2, 1.5, 0.6], consumption: [7.1, 6.1, 6.6], coverage: [78, 63], availability: [18.5, 24] },
  'Northern Borders': { wastewater: [3, 1.5, 2], waterSupply: [1.5, 1.1, 0.5], consumption: [6.8, 5.9, 6.3], coverage: [76, 61], availability: [17.8, 23] },
  "Ha'il": { wastewater: [4, 2.5, 4], waterSupply: [2, 1.5, 0.5], consumption: [7.6, 6.4, 6.8], coverage: [83, 69], availability: [20.1, 26] },
  Madinah: { wastewater: [9, 6, 10], waterSupply: [6, 5, 0.7], consumption: [8.2, 7.3, 7.5], coverage: [91, 79], availability: [23.1, 31] },
  Makkah: { wastewater: [16, 11, 21], waterSupply: [12, 9, 1], consumption: [8.5, 7.6, 7.8], coverage: [94, 84], availability: [24.3, 33] },
  'Al Qassim': { wastewater: [6, 4, 6], waterSupply: [4, 3, 0.6], consumption: [7.9, 6.9, 7.1], coverage: [87, 74], availability: [21.6, 29] },
  Riyadh: { wastewater: [20, 14, 22], waterSupply: [14, 11, 1], consumption: [8.7, 7.8, 8.1], coverage: [96, 88], availability: [25.2, 35] },
  'Ash Sharqiyah': { wastewater: [12, 9, 16], waterSupply: [9, 8, 0.8], consumption: [8.4, 7.5, 7.9], coverage: [93, 83], availability: [24.6, 34] },
  'Al Bahah': { wastewater: [2.5, 1, 1], waterSupply: [2, 0.2, 0.3], consumption: [6.7, 5.8, 6.2], coverage: [74, 59], availability: [17.2, 22] },
  Asir: { wastewater: [8, 5, 8], waterSupply: [5, 4, 0.6], consumption: [7.8, 6.8, 7.2], coverage: [86, 72], availability: [21.2, 28] },
  Najran: { wastewater: [3.5, 1.5, 3.5], waterSupply: [1.8, 1.2, 0.5], consumption: [7.2, 6.2, 6.5], coverage: [79, 64], availability: [18.9, 24] },
  Jazan: { wastewater: [5, 4.5, 5], waterSupply: [3.2, 2.5, 0.7], consumption: [7.5, 6.6, 7], coverage: [84, 70], availability: [20.4, 27] }
};
let mapGeographyScale = 1;
let mapGeographyOffsetX = 0;
let mapGeographyOffsetY = 0;
let mapViewportScale = 1;
let mapViewportOffsetX = 0;
let mapViewportOffsetY = 0;
const regionZoomOffsets = {
  Riyadh: { x: 0, y: -32 }
};

function mapBaseTransform() {
  return `translate3d(${mapViewportOffsetX}px, ${mapViewportOffsetY}px, 0) scale(${mapViewportScale})`;
}

function renderGeographyCrumb(crumb, region) {
  if (!crumb) return;
  if (!region) {
    crumb.textContent = 'Saudi Arabia';
    return;
  }
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'distribution-crumb-link';
  reset.textContent = 'Saudi Arabia';
  reset.addEventListener('click', () => resetMap());
  const separator = document.createElement('span');
  separator.className = 'crumb-separator';
  separator.textContent = '/';
  const current = document.createElement('strong');
  current.textContent = region;
  crumb.replaceChildren(reset, separator, current);
}

function resetMap() {
  productionPlants.close();
  transmissionDashboard.close();
  storageDashboard.close();
  mapContent.style.transform = mapBaseTransform();
  mapContent.style.setProperty('--plant-zoom-scale', '1');
  mapRegions.forEach((region) => {
    region.classList.remove('is-selected');
    region.setAttribute('aria-pressed', 'false');
  });
  mapViewport.removeAttribute('data-selected-region');
  geographyCrumbs.forEach((crumb) => renderGeographyCrumb(crumb, ''));
  renderGeographyCrumb(transmissionGeographyCrumb?.closest('.crumb'), '');
  distributionDashboard.setRegion('');
  collectionDashboard.setRegion('');
  treatmentDashboard.setRegion('');
  reuseDashboard.setRegion('');
  storageDashboard.setRegion('');
  updateRegionalMetrics(defaultRegionalMetrics);
}

function formatMetric(value, digits = 2) {
  return value.toFixed(digits);
}

function animateNumberElement(element, duration = 900, delay = 0) {
  if (!element || element.dataset.countupPlayed === 'true') return;
  const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && /\d/.test(node.textContent));
  if (!textNode) return;
  const sourceText = textNode.textContent;
  const match = sourceText.match(/-?\d+(?:\.\d+)?/);
  if (!match) return;
  const target = Number(match[0]);
  const decimals = (match[0].split('.')[1] || '').length;
  const startIndex = match.index || 0;
  const endIndex = startIndex + match[0].length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = () => {
    element.dataset.countupPlayed = 'true';
    if (reducedMotion || duration <= 0) {
      textNode.textContent = `${sourceText.slice(0, startIndex)}${target.toFixed(decimals)}${sourceText.slice(endIndex)}`;
      return;
    }
    const render = (progress) => {
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      textNode.textContent = `${sourceText.slice(0, startIndex)}${value.toFixed(decimals)}${sourceText.slice(endIndex)}`;
    };
    render(0.5);
    window.setTimeout(() => render(1), duration);
  };
  if (delay > 0) window.setTimeout(run, delay);
  else run();
}

function animateStorageCenterValue(target, duration = 900, delay = 0) {
  if (!chartRefs.storage || chartRefs.storage.__countupPlayed) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = () => {
    if (chartRefs.storage) chartRefs.storage.__countupPlayed = true;
    if (reducedMotion || duration <= 0) {
      chartRefs.storage.setOption({ graphic: centerGraphic(`${target.toFixed(1)}%`, 'Storage UT', 16, 10) });
      return;
    }
    const render = (progress) => {
      const eased = 1 - Math.pow(1 - progress, 3);
      chartRefs.storage.setOption({ graphic: centerGraphic(`${(target * eased).toFixed(1)}%`, 'Storage UT', 16, 10) }, { lazyUpdate: true });
    };
    render(0.5);
    window.setTimeout(() => render(1), duration);
  };
  if (delay > 0) window.setTimeout(run, delay);
  else run();
}

function startLeftEntranceAnimation() {
  if (leftEntranceAnimationStarted) return;
  leftEntranceAnimationStarted = true;
  const countupDuration = 500;
  const selectors = [
    '.left-column .cost-card strong',
    '.left-column .supply-volume strong',
    '.left-column .opex b',
    '.left-column .utilization-values strong',
    '.left-column .production-values strong',
    '.left-column .storage-numbers b'
  ];
  const elements = selectors.flatMap((selector) => [...document.querySelectorAll(selector)]);
  elements.forEach((element, index) => animateNumberElement(element, countupDuration, index * 45));
  animateStorageCenterValue(dashboardData.storageUtilization, countupDuration, 0);
}

function startChartDataEntranceAnimation() {
  if (!chartRefs.opex || !chartRefs.storage || !chartRefs.trend) return;
  const duration = 900;
  const opexTarget = dashboardData.opex.map(({ name, value }) => ({ name, value }));
  const storageTarget = [
    { value: dashboardData.storageUtilization, name: 'Utilized' },
    { value: 100 - dashboardData.storageUtilization, name: 'Available' }
  ];
  const trendTarget = [...dashboardData.storageTrend];
  const startedAt = performance.now();
  const update = (now) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const endAngle = 90 - 360 * eased;
    chartRefs.opex.setOption({
      animation: false,
      series: [{ endAngle, data: opexTarget }]
    });
    chartRefs.storage.setOption({
      animation: false,
      series: [{ endAngle, data: storageTarget }]
    });
    chartRefs.trend.setOption({
      animation: false,
      series: [{ data: trendTarget.map((value) => value * eased) }]
    }, { lazyUpdate: true });
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function updateRegionalMetrics(metrics) {
  const [wastewater, waterSupply, consumption, coverage, availability] = [
    document.querySelectorAll('.metric-card')[0].querySelectorAll('strong'),
    document.querySelectorAll('.metric-card')[1].querySelectorAll('strong'),
    document.querySelectorAll('.metric-card')[2].querySelectorAll('strong'),
    document.querySelectorAll('.metric-card')[3].querySelectorAll('strong'),
    document.querySelectorAll('.metric-card')[4].querySelectorAll('strong')
  ];
  metrics.wastewater.forEach((value, index) => { wastewater[index].textContent = `${formatMetric(value)}M`; });
  metrics.waterSupply.forEach((value, index) => { waterSupply[index].textContent = `${formatMetric(value)}M`; });
  metrics.consumption.forEach((value, index) => { consumption[index].textContent = `${formatMetric(value)}M`; });
  coverage[0].innerHTML = `${formatMetric(metrics.coverage[0], 1)}<small>%</small>`;
  coverage[1].innerHTML = `${formatMetric(metrics.coverage[1], 1)}<small>%</small>`;
  availability[0].innerHTML = `${formatMetric(metrics.availability[0], 1)}<small>hrs/day</small>`;
  availability[1].textContent = formatMetric(metrics.availability[1], 0);
}

function positionMapOnRegion(region) {
  const mapRect = mapViewport.getBoundingClientRect();
  const canvasScale = canvas.getBoundingClientRect().width / 1920;
  const x = mapGeographyOffsetX + (623 + Number.parseFloat(region.style.getPropertyValue('--x')) + region.offsetWidth / 2) * mapGeographyScale;
  const y = mapGeographyOffsetY + (117 + Number.parseFloat(region.style.getPropertyValue('--y')) + region.offsetHeight / 2) * mapGeographyScale;
  const targetX = (window.innerWidth / 2 - mapRect.left) / canvasScale;
  const targetY = (window.innerHeight / 2 - mapRect.top) / canvasScale;
  const zoomScale = 2;
  const zoomOffset = regionZoomOffsets[region.dataset.region] || { x: 0, y: 0 };
  mapContent.style.transform = `translate3d(${targetX - x * zoomScale + zoomOffset.x}px, ${targetY - y * zoomScale + zoomOffset.y}px, 0) scale(${zoomScale})`;
  mapContent.style.setProperty('--plant-zoom-scale', String(mapViewportScale / zoomScale));
}

function zoomToRegion(region) {
  if (region.classList.contains('is-selected')) return;
  productionPlants.close();
  transmissionDashboard.close();
  storageDashboard.close();

  mapRegions.forEach((item) => {
    item.classList.toggle('is-selected', item === region);
    item.setAttribute('aria-pressed', String(item === region));
  });

  positionMapOnRegion(region);
  mapViewport.dataset.selectedRegion = region.dataset.region;
  geographyCrumbs.forEach((crumb) => renderGeographyCrumb(crumb, region.dataset.region));
  renderGeographyCrumb(transmissionGeographyCrumb?.closest('.crumb'), region.dataset.region);
  distributionDashboard.setRegion(region.dataset.region);
  collectionDashboard.setRegion(region.dataset.region);
  treatmentDashboard.setRegion(region.dataset.region);
  reuseDashboard.setRegion(region.dataset.region);
  storageDashboard.setRegion(region.dataset.region);
  updateRegionalMetrics(regionalMetrics[region.dataset.region] || defaultRegionalMetrics);
}

function isClickInsideRegion(event, region) {
  const targetIsRegion = event.target.closest('.map-region') === region;
  if (event.detail === 0 || !regionHitTest) return targetIsRegion;

  const image = region.querySelector('img');
  const bounds = image.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  if (x < 0 || y < 0 || x >= 1 || y >= 1) return false;
  if (!image.complete || !image.naturalWidth) return targetIsRegion;

  // The SVG has transparent space inside its button's rectangular bounds.
  try {
    regionHitTest.clearRect(0, 0, 1, 1);
    regionHitTest.drawImage(image, Math.floor(x * image.naturalWidth), Math.floor(y * image.naturalHeight), 1, 1, 0, 0, 1, 1);
    return regionHitTest.getImageData(0, 0, 1, 1).data[3] > 0;
  } catch (error) {
    // Browsers may restrict pixel reads when index.html is opened directly.
    if (error.name !== 'SecurityError') throw error;
    return targetIsRegion;
  }
}

function openRegionModal(card) {
  regionModalTitle.textContent = `${card.dataset.metricTitle} By Region`;
  regionModalBody.replaceChildren(...regionRows.map((row) => {
    const tr = document.createElement('tr');
    row.forEach((value) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      tr.appendChild(cell);
    });
    return tr;
  }));
  regionModal.hidden = false;
  regionModal.setAttribute('aria-hidden', 'false');
  regionModal.setAttribute('aria-modal', 'true');
  if (regionModalOpenFrame) cancelAnimationFrame(regionModalOpenFrame);
  regionModalOpenFrame = requestAnimationFrame(() => {
    regionModal.classList.add('is-open');
    regionModalOpenFrame = 0;
  });
}

function closeRegionModal() {
  if (regionModalOpenFrame) {
    cancelAnimationFrame(regionModalOpenFrame);
    regionModalOpenFrame = 0;
  }
  const activeCard = metricCards.find((card) => card.classList.contains('is-active'));
  activeCard?.classList.remove('is-active');
  activeCard?.setAttribute('aria-pressed', 'false');
  regionModal.classList.remove('is-open');
  regionModal.setAttribute('aria-hidden', 'true');
  regionModal.setAttribute('aria-modal', 'false');
  window.setTimeout(() => {
    if (!regionModal.classList.contains('is-open')) regionModal.hidden = true;
  }, 240);
  activeCard?.focus({ preventScroll: true });
}

function setDashboardStage(stage) {
  const isProduction = stage === 'production';
  const isTransmission = stage === 'transmission';
  const isDistribution = stage === 'distribution';
  const isCollection = stage === 'collection';
  const isTreatment = stage === 'treatment';
  const isReuse = stage === 'reuse';
  const isStorage = stage === 'storage';
  if (isTransmission !== canvas.classList.contains('is-transmission') ||
      isStorage !== canvas.classList.contains('is-storage') ||
      isDistribution !== canvas.classList.contains('is-distribution') ||
      isCollection !== canvas.classList.contains('is-collection') ||
      isTreatment !== canvas.classList.contains('is-treatment') ||
      isReuse !== canvas.classList.contains('is-reuse')) resetMap();
  if (!periodPicker.hidden) closePeriodPicker();
  if ((isTreatment || isReuse) && !regionModal.hidden) closeRegionModal();
  canvas.classList.toggle('is-production', isProduction);
  canvas.classList.toggle('is-transmission', isTransmission);
  canvas.classList.toggle('is-storage', isStorage);
  canvas.classList.toggle('is-distribution', isDistribution);
  canvas.classList.toggle('is-collection', isCollection);
  canvas.classList.toggle('is-treatment', isTreatment);
  canvas.classList.toggle('is-reuse', isReuse);
  productionPlants.setActive(isProduction);
  stageChartTooltips.setActive();
  transmissionDashboard.setActive(isTransmission);
  distributionDashboard.setActive(isDistribution);
  collectionDashboard.setActive(isCollection);
  treatmentDashboard.setActive(isTreatment);
  reuseDashboard.setActive(isReuse);
  storageDashboard.setActive(isStorage);
  productionLeftColumn?.toggleAttribute('hidden', !isProduction);
  productionRightColumn?.toggleAttribute('hidden', !isProduction);
  document.querySelector('.transmission-left-column')?.toggleAttribute('hidden', !isTransmission);
  document.querySelector('.transmission-right-column')?.toggleAttribute('hidden', !isTransmission);
  document.querySelector('.distribution-left-column')?.toggleAttribute('hidden', !isDistribution);
  document.querySelector('.distribution-right-column')?.toggleAttribute('hidden', !isDistribution);
  document.querySelector('.collection-left-column')?.toggleAttribute('hidden', !isCollection);
  document.querySelector('.collection-right-column')?.toggleAttribute('hidden', !isCollection);
  chainCards.forEach((card) => {
    const selected = card.dataset.stage === stage;
    card.classList.toggle('is-active', selected);
    const facilityImage = card.querySelector('.chain-facility');
    if (facilityImage) {
      facilityImage.dataset.defaultSrc ??= facilityImage.getAttribute('src');
      facilityImage.src = selected && card.dataset.stage === 'production' ? './assets/facility/individual/new01-highlight.png' : facilityImage.dataset.defaultSrc;
    }
    if (card.hasAttribute('aria-pressed')) card.setAttribute('aria-pressed', String(selected));
  });
  document.title = `Decision Tower | ${isReuse ? 'Reuse' : isTreatment ? 'Treatment' : isCollection ? 'Collection' : isDistribution ? 'Distribution' : isStorage ? 'Storage' : isProduction ? 'Production' : isTransmission ? 'Transmission' : 'Overview'}`;
  chartEntrance.syncVisibility();
}

const productionFilters = document.querySelector('#production-filters');
if (productionFilters) {
  const scopeTrigger = productionFilters.querySelector('#production-scope-trigger');
  const typeTrigger = productionFilters.querySelector('#production-type-trigger');
  const scopeMenu = scopeTrigger.nextElementSibling;
  const typeMenu = typeTrigger.nextElementSibling;
  const filterStatus = productionFilters.querySelector('#production-filter-status');
  const filterState = { scope: 'public', type: 'all' };
  const filterLabels = {
    scope: { public: 'Public', private: 'Private' },
    type: { all: 'All', desalination: 'Desalination', purification: 'Purification' }
  };

  function closeProductionMenus() {
    [scopeTrigger, typeTrigger].forEach((trigger) => trigger.setAttribute('aria-expanded', 'false'));
    [scopeMenu, typeMenu].forEach((menu) => { menu.hidden = true; });
  }

  function syncProductionFilterOptions() {
    const selected = { scope: filterState.scope, type: filterState.type };
    productionFilters.dataset.draftScope = filterState.scope;
    productionFilters.dataset.draftType = filterState.type;
    [scopeMenu, typeMenu].forEach((menu) => {
      const key = menu === scopeMenu ? 'scope' : 'type';
      menu.querySelectorAll('[role="option"]').forEach((option) => {
        const value = option.dataset[key];
        option.setAttribute('aria-selected', String(value === selected[key]));
        option.disabled = (key === 'scope' && value === 'private' && filterState.type === 'purification') ||
          (key === 'type' && value === 'all' && filterState.scope === 'private') ||
          (key === 'type' && value === 'purification' && filterState.scope === 'private');
      });
    });
    const scopeText = scopeTrigger.firstChild;
    const typeText = typeTrigger.firstChild;
    if (scopeText?.nodeType === Node.TEXT_NODE) scopeText.textContent = `${filterLabels.scope[filterState.scope]} `;
    if (typeText?.nodeType === Node.TEXT_NODE) typeText.textContent = `${filterLabels.type[filterState.type]} `;
  }

  function openProductionMenu(trigger, menu) {
    const wasOpen = trigger.getAttribute('aria-expanded') === 'true';
    closeProductionMenus();
    if (!wasOpen) {
      trigger.setAttribute('aria-expanded', 'true');
      menu.hidden = false;
      menu.querySelector('[aria-selected="true"]:not(:disabled)')?.focus();
    }
  }

  scopeTrigger.addEventListener('click', () => openProductionMenu(scopeTrigger, scopeMenu));
  typeTrigger.addEventListener('click', () => openProductionMenu(typeTrigger, typeMenu));

  scopeMenu.addEventListener('click', (event) => {
    const option = event.target.closest('[data-scope]');
    if (!option || option.disabled) return;
    filterState.scope = option.dataset.scope;
    filterState.type = filterState.scope === 'private' ? 'desalination' : 'all';
    syncProductionFilterOptions();
    closeProductionMenus();
    scopeTrigger.focus();
  });
  typeMenu.addEventListener('click', (event) => {
    const option = event.target.closest('[data-type]');
    if (!option || option.disabled) return;
    filterState.type = option.dataset.type;
    if (filterState.type === 'purification') filterState.scope = 'public';
    syncProductionFilterOptions();
    closeProductionMenus();
    typeTrigger.focus();
  });

  [scopeMenu, typeMenu].forEach((menu) => menu.addEventListener('keydown', (event) => {
    const options = [...menu.querySelectorAll('[role="option"]:not(:disabled)')];
    const current = options.indexOf(document.activeElement);
    let nextIndex = current;
    if (event.key === 'ArrowDown') nextIndex = (current + 1) % options.length;
    else if (event.key === 'ArrowUp') nextIndex = (current - 1 + options.length) % options.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = options.length - 1;
    else return;
    event.preventDefault();
    options[nextIndex]?.focus();
  }));

  productionFilters.querySelector('#production-filter-go').addEventListener('click', () => {
    productionFilters.dataset.appliedScope = filterState.scope;
    productionFilters.dataset.appliedType = filterState.type;
    productionPlants.filter(filterState.scope, filterState.type);
    filterStatus.textContent = `Showing ${filterLabels.scope[filterState.scope]} ${filterLabels.type[filterState.type]} production.`;
    closeProductionMenus();
  });

  document.addEventListener('click', (event) => {
    if (!productionFilters.contains(event.target)) closeProductionMenus();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const activeTrigger = [scopeTrigger, typeTrigger].find((trigger) => trigger.getAttribute('aria-expanded') === 'true');
    if (!activeTrigger) return;
    closeProductionMenus();
    activeTrigger.focus();
  });

  syncProductionFilterOptions();
  productionFilters.dataset.appliedScope = filterState.scope;
  productionFilters.dataset.appliedType = filterState.type;
  productionPlants.filter(filterState.scope, filterState.type);
}

mapRegions.forEach((region) => {
  region.setAttribute('aria-pressed', 'false');
});
function findRegionAtClick(event) {
  const target = event.target.closest('.map-region');
  if (target && isClickInsideRegion(event, target)) return target;
  return mapRegions.find((region) => region !== target && isClickInsideRegion(event, region)) || null;
}

mapViewport.addEventListener('click', (event) => {
  if (event.target.closest('.plant-marker, .transmission-gate')) return;
  const selected = mapRegions.find((region) => region.classList.contains('is-selected'));
  const clicked = findRegionAtClick(event);
  if (selected) {
    if (clicked && clicked !== selected) zoomToRegion(clicked);
    else if (!clicked) resetMap();
    return;
  }
  if (clicked) zoomToRegion(clicked);
});
metricCards.forEach((card) => {
  const toggleActive = () => {
    if (card.classList.contains('is-active')) {
      closeRegionModal();
      return;
    }
    metricCards.forEach((item) => {
      item.classList.toggle('is-active', item === card);
      item.setAttribute('aria-pressed', String(item === card));
    });
    openRegionModal(card);
  };

  card.addEventListener('click', toggleActive);
  card.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggleActive();
  });
});
regionModalClose.addEventListener('click', closeRegionModal);
alertRegionLink?.addEventListener('click', (event) => {
  event.preventDefault();
  const region = mapRegions.find((item) => item.dataset.region === alertRegionLink.dataset.region);
  if (region) zoomToRegion(region);
});
alertClose?.addEventListener('click', () => {
  alertSection.hidden = true;
});
document.querySelector('#production-overview').addEventListener('click', () => {
  setDashboardStage('overview');
  document.querySelector('.chain-card--production').focus({ preventScroll: true });
});
chainCards.forEach((card) => {
  const activate = () => {
    if (!card.hasAttribute('aria-pressed')) return;
    setDashboardStage(card.dataset.stage);
  };
  card.addEventListener('click', activate);
  card.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    activate();
  });
});

const periodPicker = document.querySelector('#period-picker');
const periodTriggers = [...document.querySelectorAll('.period-trigger')];
const periodStartInput = document.querySelector('#period-start');
const periodEndInput = document.querySelector('#period-end');
const periodMonthLeft = document.querySelector('#period-month-left');
const periodMonthRight = document.querySelector('#period-month-right');
const periodError = document.querySelector('#period-error');
const periodState = {
  start: '2025-01-24',
  end: '2025-03-24',
  draftStart: '2025-01-24',
  draftEnd: '2025-03-24',
  visibleYear: 2025,
  visibleMonth: 2
};
const transmissionPeriod = { start: '2024-11-24', end: '2025-03-24' };
const storagePeriod = { start: '2024-01-24', end: '2025-03-24' };
const distributionPeriod = { start: '2024-01-24', end: '2025-03-24' };
const collectionPeriod = { start: '2024-01-24', end: '2025-03-24' };
const treatmentPeriod = { start: '2024-01-24', end: '2025-03-24' };
const reusePeriod = { start: '2024-01-24', end: '2025-03-24' };
let activePeriod = periodState;

function periodForTrigger(trigger) {
  if (trigger.classList.contains('storage-period-trigger')) return storagePeriod;
  if (trigger.classList.contains('distribution-period-trigger')) return distributionPeriod;
  if (trigger.classList.contains('collection-period-trigger')) return collectionPeriod;
  if (trigger.classList.contains('treatment-period-trigger')) return treatmentPeriod;
  if (trigger.classList.contains('reuse-period-trigger')) return reusePeriod;
  if (trigger.classList.contains('transmission-period-trigger')) return transmissionPeriod;
  return periodState;
}

const periodMonthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const periodWeekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parsePeriodDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function periodDateValue(date) {
  return date.toISOString().slice(0, 10);
}

function addPeriodDays(value, days) {
  const date = parsePeriodDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return periodDateValue(date);
}

function startOfPeriodMonth(value) {
  const date = parsePeriodDate(value);
  date.setUTCDate(1);
  return periodDateValue(date);
}

function formatPeriodDate(value) {
  const date = parsePeriodDate(value);
  return `${String(date.getUTCMonth() + 1).padStart(2, '0')}/${String(date.getUTCDate()).padStart(2, '0')}/${date.getUTCFullYear()}`;
}

function formatPeriodShortDate(value) {
  const date = parsePeriodDate(value);
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

function periodDateRangeText(range) {
  return `${formatPeriodDate(range.start)} - ${formatPeriodDate(range.end)}`;
}

function updatePeriodDateLabels() {
  periodTriggers.forEach((trigger) => {
    const textNode = [...trigger.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
    const range = periodForTrigger(trigger);
    if (textNode) textNode.textContent = `${periodDateRangeText(range)} `;
  });

  const midDate = addPeriodDays(periodState.start, Math.max(0, Math.floor((parsePeriodDate(periodState.end) - parsePeriodDate(periodState.start)) / 172800000)));
  const labels = [formatPeriodShortDate(periodState.start), formatPeriodShortDate(midDate), formatPeriodShortDate(periodState.end)];
  document.querySelectorAll('.dates span,.chart-dates span').forEach((element, index) => {
    element.textContent = labels[index % labels.length];
  });
}

function setPeriodDraft(start, end) {
  periodState.draftStart = start;
  periodState.draftEnd = end;
  periodStartInput.value = start || '';
  periodEndInput.value = end || '';
  periodError.textContent = '';
  renderPeriodCalendars();
}

function periodPresetRange(name) {
  const end = activePeriod.end;
  const endDate = parsePeriodDate(end);
  const day = endDate.getUTCDay();
  if (name === 'wtd') return [addPeriodDays(end, -day), end];
  if (name === 'mtd') return [periodDateValue(new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), 1))), end];
  if (name === 'qtd') {
    const quarterMonth = Math.floor(endDate.getUTCMonth() / 3) * 3;
    return [periodDateValue(new Date(Date.UTC(endDate.getUTCFullYear(), quarterMonth, 1))), end];
  }
  if (name === 'ytd') return [periodDateValue(new Date(Date.UTC(endDate.getUTCFullYear(), 0, 1))), end];
  if (name === 'last-week') return [addPeriodDays(end, -(day || 7) - 6), addPeriodDays(end, -(day || 7))];
  if (name === 'last-month') {
    const first = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth() - 1, 1));
    const last = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), 0));
    return [periodDateValue(first), periodDateValue(last)];
  }
  if (name === 'last-quarter') {
    const quarterStart = Math.floor(endDate.getUTCMonth() / 3) * 3 - 3;
    return [periodDateValue(new Date(Date.UTC(endDate.getUTCFullYear(), quarterStart, 1))), periodDateValue(new Date(Date.UTC(endDate.getUTCFullYear(), quarterStart + 3, 0)))];
  }
  if (name === 'last-year') return [`${endDate.getUTCFullYear() - 1}-01-01`, `${endDate.getUTCFullYear() - 1}-12-31`];
  if (name === 'last-7-days') return [addPeriodDays(end, -6), end];
  return [addPeriodDays(end, -29), end];
}

function renderPeriodMonth(container, year, month) {
  const firstDay = new Date(Date.UTC(year, month, 1));
  const gridStart = new Date(Date.UTC(year, month, 1 - firstDay.getUTCDay()));
  let html = `<h3>${periodMonthNames[month]} ${year}</h3><table><thead><tr>${periodWeekdays.map((day) => `<th scope="col">${day}</th>`).join('')}</tr></thead><tbody>`;
  for (let week = 0; week < 6; week += 1) {
    html += '<tr>';
    for (let day = 0; day < 7; day += 1) {
      const date = new Date(gridStart);
      date.setUTCDate(gridStart.getUTCDate() + week * 7 + day);
      const value = periodDateValue(date);
      const muted = date.getUTCMonth() !== month;
      const inRange = periodState.draftStart && periodState.draftEnd && value > periodState.draftStart && value < periodState.draftEnd;
      const selectedStart = value === periodState.draftStart;
      const selectedEnd = value === periodState.draftEnd;
      const classes = [
        'period-day',
        muted ? 'is-muted' : '',
        inRange ? 'is-in-range' : '',
        selectedStart ? 'is-start' : '',
        selectedEnd ? 'is-end' : ''
      ].filter(Boolean).join(' ');
      html += `<td><button class="${classes}" type="button" data-period-date="${value}">${date.getUTCDate()}</button></td>`;
    }
    html += '</tr>';
  }
  container.innerHTML = `${html}</tbody></table>`;
}

function renderPeriodCalendars() {
  const leftDate = new Date(Date.UTC(periodState.visibleYear, periodState.visibleMonth - 1, 1));
  const rightDate = new Date(Date.UTC(periodState.visibleYear, periodState.visibleMonth, 1));
  renderPeriodMonth(periodMonthLeft, leftDate.getUTCFullYear(), leftDate.getUTCMonth());
  renderPeriodMonth(periodMonthRight, rightDate.getUTCFullYear(), rightDate.getUTCMonth());
}

function positionPeriodPicker(trigger) {
  const scale = canvas.getBoundingClientRect().width / 1920;
  const canvasRect = canvas.getBoundingClientRect();
  const triggerRect = trigger.getBoundingClientRect();
  const pickerWidth = 760;
  const left = Math.min(1920 - pickerWidth - 24, Math.max(24, (triggerRect.right - canvasRect.left) / scale - pickerWidth));
  const top = (triggerRect.bottom - canvasRect.top) / scale + 8;
  periodPicker.style.left = `${left}px`;
  periodPicker.style.top = `${top}px`;
}

function openPeriodPicker(trigger) {
  const range = periodForTrigger(trigger);
  if (periodPicker.hidden || activePeriod !== range) {
    activePeriod = range;
    const end = parsePeriodDate(range.end);
    periodState.visibleYear = end.getUTCFullYear();
    periodState.visibleMonth = end.getUTCMonth();
    setPeriodDraft(range.start, range.end);
  }
  positionPeriodPicker(trigger);
  periodPicker.hidden = false;
  periodPicker.setAttribute('aria-hidden', 'false');
  periodTriggers.forEach((item) => item.setAttribute('aria-expanded', String(item === trigger)));
}

function closePeriodPicker() {
  periodPicker.hidden = true;
  periodPicker.setAttribute('aria-hidden', 'true');
  periodTriggers.forEach((item) => item.setAttribute('aria-expanded', 'false'));
}

function applyPeriod() {
  const start = periodStartInput.value;
  const end = periodEndInput.value;
  if (!parsePeriodDate(start) || !parsePeriodDate(end) || start > end) {
    periodError.textContent = 'Choose a valid start and end date.';
    return;
  }
  activePeriod.start = start;
  activePeriod.end = end;
  if (activePeriod === transmissionPeriod) transmissionDashboard.setPeriod(activePeriod);
  if (activePeriod === storagePeriod) storageDashboard.setPeriod(activePeriod);
  if (activePeriod === distributionPeriod) distributionDashboard.setPeriod(activePeriod);
  if (activePeriod === collectionPeriod) collectionDashboard.setPeriod(activePeriod);
  if (activePeriod === treatmentPeriod) treatmentDashboard.setPeriod(activePeriod);
  if (activePeriod === reusePeriod) reuseDashboard.setPeriod(activePeriod);
  updatePeriodDateLabels();
  closePeriodPicker();
}

periodTriggers.forEach((trigger) => trigger.addEventListener('click', () => openPeriodPicker(trigger)));
periodPicker.querySelector('#period-apply').addEventListener('click', applyPeriod);
periodPicker.querySelectorAll('[data-period]').forEach((button) => {
  button.addEventListener('click', () => {
    periodPicker.querySelectorAll('[data-period]').forEach((item) => item.classList.toggle('is-active', item === button));
    setPeriodDraft(...periodPresetRange(button.dataset.period));
  });
});
periodPicker.addEventListener('click', (event) => {
  const dayButton = event.target.closest('[data-period-date]');
  if (!dayButton) return;
  const value = dayButton.dataset.periodDate;
  if (!periodState.draftStart || periodState.draftEnd) {
    setPeriodDraft(value, '');
    return;
  }
  setPeriodDraft(value < periodState.draftStart ? value : periodState.draftStart, value < periodState.draftStart ? periodState.draftStart : value);
});
periodStartInput.addEventListener('change', () => setPeriodDraft(periodStartInput.value, periodState.draftEnd));
periodEndInput.addEventListener('change', () => setPeriodDraft(periodState.draftStart, periodEndInput.value));
document.addEventListener('click', (event) => {
  if (periodPicker.hidden || periodPicker.contains(event.target) || periodTriggers.some((trigger) => trigger.contains(event.target))) return;
  closePeriodPicker();
});
updatePeriodDateLabels();

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !periodPicker.hidden) {
    closePeriodPicker();
    return;
  }
  if (event.key === 'Escape' && !regionModal.hidden) {
    closeRegionModal();
    return;
  }
  if (event.key === 'Escape' && !event.defaultPrevented && transmissionDashboard.escape()) return;
  if (event.key === 'Escape' && !event.defaultPrevented && storageDashboard.escape()) return;
  if (event.key === 'Escape' && !event.defaultPrevented && distributionDashboard.escape()) return;
  if (event.key === 'Escape' && !event.defaultPrevented && collectionDashboard.escape()) return;
  if (event.key === 'Escape' && !event.defaultPrevented && productionPlants.escape()) return;
  if (event.key === 'Escape' && mapViewport.dataset.selectedRegion) resetMap();
});

const dashboardData = {
  opex: [
    { name: 'Annual energy cost', value: 219, color: '#478EEA' },
    { name: 'Annual labor cost', value: 312, color: '#FFB700' },
    { name: 'Annual O&M cost', value: 192, color: '#33B18F' },
    { name: 'Annual G&A cost', value: 615, color: '#DCDCDC' },
    { name: 'Annual other costs', value: 718, color: '#FF5F00' }
  ],
  storageUtilization: 80.8,
  storageTrend: [
    18.6, 19.1, 18.8, 19.6, 19.4, 20.3, 19.9, 20.8, 20.2, 21.2,
    20.6, 21.4, 20.8, 21.7, 22.2, 21.7, 22.8, 22.3, 23.1, 22.4,
    23.6, 22.9, 23.4, 22.5, 23.2, 22.8, 23.8, 23.4, 24.1, 23.7
  ],
  storageTrendDates: Array.from({ length: 30 }, (_, index) => {
    const date = new Date(Date.UTC(2025, 2, 4 + index));
    return `${String(date.getUTCMonth() + 1).padStart(2, '0')}/${String(date.getUTCDate()).padStart(2, '0')}/2025`;
  })
};

const chartRefs = {};
const chartState = { opexSelected: null, storageSelected: null };

const tooltipStyle = [
  'background:#fff',
  'border:1px solid rgba(255,255,255,.95)',
  'border-radius:8px',
  'box-shadow:0 6px 18px rgba(0,0,0,.09)',
  'color:#161616',
  'font-family:Manrope, sans-serif',
  'font-size:11px',
  'line-height:16px',
  'padding:6px 8px'
].join(';');

const tooltipBase = {
  show: true,
  renderMode: 'html',
  appendToBody: true,
  confine: false,
  position: tooltipTopPosition,
  backgroundColor: 'transparent',
  borderWidth: 0,
  padding: 0,
  shadowBlur: 0,
  shadowColor: 'transparent',
  shadowOffsetX: 0,
  shadowOffsetY: 0,
  extraCssText: 'pointer-events:none;box-shadow:none !important;z-index:2147483647 !important;'
};

function tooltipTopPosition(point, params, dom, rect, size) {
  const [tooltipWidth, tooltipHeight] = size.contentSize;
  const [viewWidth] = size.viewSize;
  const edgePadding = 8;
  const gap = 24;
  const left = Math.max(
    edgePadding,
    Math.min(point[0] - tooltipWidth / 2, viewWidth - tooltipWidth - edgePadding)
  );
  return [left, point[1] - tooltipHeight - gap];
}

function formatValue(value, digits = 2) {
  return Number(value).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

function trendDate(index) {
  return dashboardData.storageTrendDates[index] || `Day ${Number(index) + 1}`;
}

function pieTooltip(params, unit = 'M SAR') {
  const item = Array.isArray(params) ? params[0] : params;
  if (!item) return '';
  return `<div style="${tooltipStyle}"><div style="color:#6D6D6D">${item.name}</div><strong>${formatValue(item.value)} ${unit}</strong></div>`;
}

function trendTooltip(params) {
  const item = Array.isArray(params) ? params[0] : params;
  if (!item) return '';
  return `<div style="${tooltipStyle}"><div style="color:#6D6D6D">${trendDate(item.dataIndex)}</div><strong>${formatValue(item.value, 1)} m³</strong></div>`;
}

function bindPieSelection(chart, stateKey) {
  chart.on('click', (params) => {
    if (params.componentType !== 'series' || typeof params.dataIndex !== 'number') return;
    const wasSelected = chartState[stateKey] === params.dataIndex;
    if (wasSelected) {
      chart.dispatchAction({ type: 'unselect', seriesIndex: 0, dataIndex: params.dataIndex });
      chartState[stateKey] = null;
    } else {
      if (chartState[stateKey] !== null) {
        chart.dispatchAction({ type: 'unselect', seriesIndex: 0, dataIndex: chartState[stateKey] });
      }
      chart.dispatchAction({ type: 'select', seriesIndex: 0, dataIndex: params.dataIndex });
      chartState[stateKey] = params.dataIndex;
    }
  });
}

function bindKeyboardSelection(element, chart, stateKey) {
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    const index = chartState[stateKey] === null ? 0 : chartState[stateKey];
    chart.dispatchAction({ type: chartState[stateKey] === null ? 'select' : 'unselect', seriesIndex: 0, dataIndex: index });
    chartState[stateKey] = chartState[stateKey] === null ? index : null;
  });
}

function centerGraphic(value, label, valueSize = 10, labelSize = 7) {
  const children = [{
    type: 'text',
    left: 'center',
    top: label ? -valueSize * 0.72 : 'center',
    style: {
      text: value,
      fill: '#161616',
      font: `600 ${valueSize}px Manrope, sans-serif`,
      textAlign: 'center',
      textVerticalAlign: 'middle'
    }
  }];
  if (label) {
    children.push({
      type: 'text',
      left: 'center',
      top: valueSize * 0.72,
      style: {
        text: label,
        fill: '#6D6D6D',
        font: `300 ${labelSize}px Manrope, sans-serif`,
        textAlign: 'center',
        textVerticalAlign: 'middle'
      }
    });
  }
  return {
    type: 'group',
    left: 'center',
    top: 'center',
    silent: true,
    children
  };
}

function initCharts() {
  if (!window.echarts) return;

  const opexElement = document.getElementById('opex-chart');
  const storageElement = document.getElementById('storage-chart');
  const trendElement = document.getElementById('storage-trend');
  if (!opexElement || !storageElement || !trendElement) return;

  chartRefs.opex = echarts.init(opexElement, null, { renderer: 'canvas', devicePixelRatio: 2 });
  chartRefs.storage = echarts.init(storageElement, null, { renderer: 'canvas', devicePixelRatio: 2 });
  chartRefs.trend = echarts.init(trendElement, null, { renderer: 'canvas', devicePixelRatio: 2 });

  chartRefs.opex.setOption({
    animation: false,
    color: dashboardData.opex.map((item) => item.color),
    tooltip: {
      ...tooltipBase,
      trigger: 'item',
      formatter: (params) => pieTooltip(params),
    },
    series: [{
      type: 'pie',
      radius: ['58%', '84%'],
      center: ['50%', '50%'],
      startAngle: 90,
      endAngle: 90,
      clockwise: true,
      selectedMode: 'single',
      selectedOffset: 2,
      avoidLabelOverlap: false,
      label: { show: false },
      labelLine: { show: false },
      itemStyle: { borderColor: '#fff', borderWidth: 1, borderJoin: 'bevel' },
      emphasis: { scale: true, scaleSize: 2, itemStyle: { shadowBlur: 3, shadowColor: 'rgba(22,22,22,.22)' } },
      data: dashboardData.opex.map(({ name, value }) => ({ name, value }))
    }],
    graphic: centerGraphic('OPEX', '', 12, 1)
  });

  chartRefs.storage.setOption({
    animation: false,
    color: ['#478EEA', '#DBE9FB'],
    tooltip: {
      ...tooltipBase,
      trigger: 'item',
      formatter: (params) => pieTooltip(params, '%'),
    },
    series: [{
      type: 'pie',
      radius: ['58%', '84%'],
      center: ['50%', '50%'],
      startAngle: 90,
      endAngle: 90,
      clockwise: true,
      selectedMode: 'single',
      selectedOffset: 2,
      label: { show: false },
      labelLine: { show: false },
      itemStyle: { borderColor: '#fff', borderWidth: 1, borderJoin: 'bevel' },
      emphasis: { scale: true, scaleSize: 2, itemStyle: { shadowBlur: 3, shadowColor: 'rgba(22,22,22,.22)' } },
      data: [
        { value: dashboardData.storageUtilization, name: 'Utilized' },
        { value: 100 - dashboardData.storageUtilization, name: 'Available' }
      ]
    }],
    graphic: centerGraphic(`${(dashboardData.storageUtilization * 0.875).toFixed(1)}%`, 'Storage UT', 16, 10)
  });

  chartRefs.trend.setOption({
    animation: true,
    animationDuration: 1100,
    animationEasing: 'cubicOut',
    animationDurationUpdate: 1100,
    animationEasingUpdate: 'cubicOut',
    tooltip: {
      ...tooltipBase,
      trigger: 'axis',
      axisPointer: { type: 'line', snap: true, lineStyle: { color: '#FF5F00', width: 1, opacity: .7 } },
      formatter: (params) => trendTooltip(params),
    },
    grid: { left: 0, right: 1, top: 3, bottom: 3 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      show: false,
      data: dashboardData.storageTrend.map((_, index) => index + 1)
    },
    yAxis: { type: 'value', min: 15, max: 25, show: false },
    series: [{
      type: 'line',
      data: dashboardData.storageTrend.map(() => 0),
      smooth: 0.28,
      showSymbol: false,
      symbol: 'none',
      lineStyle: { color: '#FF5F00', width: 1.5 },
      areaStyle: { color: 'rgba(255,95,0,.30)' },
      emphasis: { focus: 'series', showSymbol: true, symbol: 'circle', symbolSize: 5, itemStyle: { color: '#FF5F00', borderColor: '#fff', borderWidth: 1 } }
    }]
  });

  bindPieSelection(chartRefs.opex, 'opexSelected');
  bindPieSelection(chartRefs.storage, 'storageSelected');
  bindKeyboardSelection(opexElement, chartRefs.opex, 'opexSelected');
  bindKeyboardSelection(storageElement, chartRefs.storage, 'storageSelected');
}

function resizeCharts() {
  Object.values(chartRefs).forEach((chart) => chart && chart.resize());
}

function syncViewport() {
  const canvasScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  const mapCoverScale = 1.2 * Math.max(
    window.innerWidth / (1920 * canvasScale),
    window.innerHeight / (1080 * canvasScale)
  );
  const mapNudge = 50 / canvasScale;
  canvas.style.setProperty('--canvas-scale', canvasScale);
  canvas.style.left = `${(window.innerWidth - 1920 * canvasScale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - 1080 * canvasScale) / 2}px`;
  mapViewport.style.width = `${1920 * mapCoverScale}px`;
  mapViewport.style.height = `${1080 * mapCoverScale}px`;
  mapViewport.style.left = `${(1920 - 1920 * mapCoverScale) / 2 - mapNudge}px`;
  mapViewport.style.top = `${(1080 - 1080 * mapCoverScale) / 2 - mapNudge}px`;
  mapViewportScale = mapCoverScale;
  mapViewportOffsetX = 0;
  mapViewportOffsetY = 0;
  mapGeographyScale = 1;
  mapGeographyOffsetX = 12;
  mapGeographyOffsetY = 79;
  canvas.style.setProperty('--map-marker-scale', 1 / mapGeographyScale);
  mapContent.style.transform = mapBaseTransform();
  mapContent.style.setProperty('--plant-zoom-scale', '1');
  mapGeography.style.setProperty('--map-geography-offset-x', `${mapGeographyOffsetX}px`);
  mapGeography.style.setProperty('--map-geography-scale', mapGeographyScale);
  mapGeography.style.setProperty('--map-geography-offset-y', `${mapGeographyOffsetY}px`);
  const selectedRegion = mapRegions.find((region) => region.classList.contains('is-selected'));
  if (selectedRegion) positionMapOnRegion(selectedRegion);
  productionPlants.position();
  stageChartTooltips.resize();
  storageDashboard.resize();
  distributionDashboard.resize();
  collectionDashboard.resize();
  treatmentDashboard.resize();
  reuseDashboard.resize();
  resizeCharts();
}

window.updateDashboardCharts = function updateDashboardCharts(nextData = {}) {
  Object.assign(dashboardData, nextData);
  if (chartRefs.opex && nextData.opex) {
    chartRefs.opex.setOption({
      animation: false,
      color: dashboardData.opex.map((item) => item.color),
      series: [{ data: dashboardData.opex.map(({ name, value }) => ({ name, value })) }]
    });
  }
  if (chartRefs.storage && typeof nextData.storageUtilization === 'number') {
    chartRefs.storage.setOption({
      animation: false,
      series: [{ data: [
        { value: dashboardData.storageUtilization, name: 'Utilized' },
        { value: 100 - dashboardData.storageUtilization, name: 'Available' }
      ] }],
      graphic: centerGraphic(`${dashboardData.storageUtilization.toFixed(1)}%`, 'Storage UT', 16, 10)
    });
  }
  if (chartRefs.trend && nextData.storageTrend) {
    chartRefs.trend.setOption({
      animation: false,
      xAxis: { data: dashboardData.storageTrend.map((_, index) => index + 1) },
      series: [{ data: dashboardData.storageTrend }]
    });
  }
  if (nextData.storageTrendDates) {
    dashboardData.storageTrendDates = nextData.storageTrendDates;
  }
};

syncViewport();
startLeftEntranceAnimation();
function startDashboardCharts() {
  initCharts();
  startChartDataEntranceAnimation();
}
if (document.fonts) {
  Promise.allSettled([document.fonts.load('600 16px Manrope'), document.fonts.load('300 10px Manrope')]).then(startDashboardCharts);
} else {
  startDashboardCharts();
}
window.addEventListener('resize', syncViewport);
if ('ResizeObserver' in window) {
  new ResizeObserver(syncViewport).observe(document.querySelector('#stage'));
}
