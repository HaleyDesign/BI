// Share Overview's 900ms cubic-out reveal with business-page charts.
const chartEntrance = (() => {
  const duration = 900;
  const states = new Map();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ringSelector = '.production-donut, .mini-donut, .distribution-loss-donut, .collection-donut, .collection-ratio-donut, .treatment-quality-ring, .treatment-cost-ring, .treatment-hours-ring, .reuse-bill-ring';

  function isVisible(element) {
    if (!element.checkVisibility() || element.closest('[hidden]')) return false;
    const rect = element.getBoundingClientRect();
    let top = 0, left = 0, right = innerWidth, bottom = innerHeight;
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      const bounds = parent.getBoundingClientRect();
      if (/auto|scroll|hidden|clip/.test(style.overflowY)) {
        top = Math.max(top, bounds.top);
        bottom = Math.min(bottom, bounds.bottom);
      }
      if (/auto|scroll|hidden|clip/.test(style.overflowX)) {
        left = Math.max(left, bounds.left);
        right = Math.min(right, bounds.right);
      }
    }
    return Math.min(rect.bottom, bottom) - Math.max(rect.top, top) > rect.height * .1 &&
      Math.min(rect.right, right) - Math.max(rect.left, left) > rect.width * .1;
  }

  function finish(state) {
    cancelAnimationFrame(state.frame);
    state.finish?.();
    state.element.dataset.chartEntrance = 'complete';
    state.running = false;
    state.played = true;
    observer.unobserve(state.element);
  }

  function start(state) {
    if (state.played || state.running || !isVisible(state.visibilityElement || state.element)) return;
    state.running = true;
    state.element.dataset.chartEntrance = 'running';
    if (reducedMotion.matches) { finish(state); return; }
    let startedAt;
    const tick = now => {
      if (!isVisible(state.visibilityElement || state.element)) { finish(state); return; }
      startedAt ??= now;
      const progress = Math.min(1, (now - startedAt) / duration);
      state.draw(1 - Math.pow(1 - progress, 3));
      if (progress === 1) finish(state);
      else state.frame = requestAnimationFrame(tick);
    };
    state.draw(0);
    state.frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const state = states.get(entry.target);
      if (state && entry.isIntersecting && entry.intersectionRatio > .1) start(state);
    });
  }, { threshold: [.1, .5] });

  function watch(state) {
    states.set(state.element, state);
    state.element.dataset.chartEntrance = 'pending';
    observer.observe(state.element);
  }

  // Preserve final axis extents while the series rises from the plot baseline.
  // This also prevents auto-scaled sparklines from rescaling on every frame.
  function render(chart, option, notMerge = true) {
    const element = chart.getDom();
    const previous = states.get(element);
    const finalOption = { ...option, animation: false };
    if (previous?.running) finish(previous);
    chart.setOption(finalOption, notMerge);
    if (previous?.played || reducedMotion.matches) return;
    const hasData = option.series?.some(series => series.data?.length);
    if (!hasData) {
      if (previous) { observer.unobserve(element); states.delete(element); }
      delete element.dataset.chartEntrance;
      return;
    }
    const axes = [].concat(option.yAxis || {}).map((axis, index) => {
      const [min, max] = chart.getModel().getComponent('yAxis', index).axis.scale.getExtent();
      return { ...axis, min, max };
    });
    const draw = progress => chart.setOption({
      animation: false,
      tooltip: { show: false },
      yAxis: axes,
      series: option.series.map(series => ({
        data: series.data.map(value => {
          const baseline = axes[series.yAxisIndex || 0]?.min || 0;
          return baseline + (value - baseline) * progress;
        })
      }))
    });
    const state = { element, draw, finish: () => chart.setOption(finalOption, notMerge) };
    if (previous) observer.unobserve(element);
    draw(0);
    watch(state);
  }

  document.querySelectorAll(ringSelector).forEach(element => {
    const fill = getComputedStyle(element).backgroundImage;
    element.style.setProperty('--chart-ring-fill', fill);
    element.classList.add('chart-ring-entrance');
    watch({
      element,
      draw: progress => element.style.setProperty('--chart-ring-sweep', `${360 * progress}deg`),
      finish: () => {
        element.classList.remove('chart-ring-entrance');
        element.style.removeProperty('--chart-ring-fill');
        element.style.removeProperty('--chart-ring-sweep');
      }
    });
  });

  // Production's original trend charts are CSS drawings rather than ECharts.
  document.querySelectorAll('.production-left-column .energy-line, .production-right-column .line, .production-right-column .energy-line, .production-right-column .energy-area').forEach(element => {
    const chart = element.closest('.production-line-chart, .energy-chart');
    watch({
      element,
      visibilityElement: chart,
      draw: progress => {
        const distance = chart.offsetHeight - element.offsetTop - (element.classList.contains('energy-area') ? element.offsetHeight : 0);
        element.style.translate = `0 ${distance * (1 - progress)}px`;
        if (element.classList.contains('energy-line')) {
          const overflow = Math.max(0, element.offsetHeight - distance * progress);
          element.style.clipPath = `inset(0 0 ${overflow}px)`;
        }
        if (element.classList.contains('energy-area')) {
          element.style.transformOrigin = 'center bottom';
          element.style.scale = `1 ${progress}`;
        }
      },
      finish: () => {
        element.style.removeProperty('translate');
        element.style.removeProperty('scale');
        element.style.removeProperty('transform-origin');
        element.style.removeProperty('clip-path');
      }
    });
  });

  function syncVisibility() {
    states.forEach(state => {
      if (state.running && !isVisible(state.visibilityElement || state.element)) finish(state);
      else start(state);
    });
  }
  new MutationObserver(syncVisibility).observe(document.querySelector('.canvas'), {
    subtree: true, attributes: true, attributeFilter: ['hidden']
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) states.forEach(state => { if (state.running) finish(state); });
  });
  return { render, syncVisibility };
})();
