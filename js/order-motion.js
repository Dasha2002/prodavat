document.addEventListener('sections:loaded', () => {
  const section = document.querySelector('#order');
  if (!section || section.closest('.order-scroll')) return;

  const layout = section.querySelector('.order-section__layout');
  const scene = section.querySelector('.order-section__groups');
  const cards = [...scene.querySelectorAll('.order-section__tool')];
  const header = document.querySelector('.header');
  const desktop = matchMedia('(min-width: 1001px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const track = document.createElement('div');
  track.className = 'order-scroll';
  section.before(track);
  track.append(section);

  // Mix the three groups across the scene, keeping the route fixed on reverse scroll.
  const scattered = [
    [.46, .10, -9], [.94, .72, 9], [.03, .55, -12],
    [.66, .90, -8], [.97, .04, 12], [.01, .13, 7],
    [.09, .93, 8], [.90, .38, -7], [.48, .55, 10]
  ];
  const assembly = [[.16, .49], [.26, .62], [.36, .75]];
  const scatterScale = .68;
  const clamp = value => Math.max(0, Math.min(1, value));
  let offsets = [];
  let enabled = false;
  let frame = 0;
  let lastFrameTime = 0;
  let progress;
  let start;
  let distance;

  function render(next) {
    progress = next;
    section.style.setProperty('--order-progress', next.toFixed(4));

    cards.forEach((card, i) => {
      const [begin, end] = assembly[Math.floor(i / 3)];
      const stagger = i % 3 * .027;
      const t = clamp((next - begin - stagger) / (end - begin - stagger));
      const remaining = 1 - t * t * (3 - 2 * t);
      const { x, y, angle } = offsets[i];
      const scale = 1 - (1 - scatterScale) * remaining;
      card.style.transform = remaining
        ? `translate(${x * remaining}px, ${y * remaining}px) rotate(${angle * remaining}deg) scale(${scale})`
        : '';
    });
  }

  function update(now) {
    frame = 0;
    if (!enabled) return;

    const target = clamp((start - track.getBoundingClientRect().top) / distance);
    const elapsed = lastFrameTime ? Math.max(0, now - lastFrameTime) : 16;
    const next = progress === undefined
      ? target
      : target + (progress - target) * Math.exp(-elapsed / 76);

    if (Math.abs(target - next) < .001) {
      if (target !== progress) render(target);
      lastFrameTime = 0;
      return;
    }

    render(next);
    lastFrameTime = now;
    schedule();
  }

  function schedule() {
    if (enabled && !frame) frame = requestAnimationFrame(update);
  }

  function measure() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastFrameTime = 0;

    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const headerHeight = header?.offsetHeight ?? 0;
    const viewport = innerHeight - headerHeight;
    enabled = desktop.matches && !reduced.matches && layout.offsetHeight + 3.5 * rem <= viewport;

    const run = Math.min(36 * rem, viewport * .65);
    start = headerHeight + 5.5 * rem;
    distance = start - headerHeight + run;
    track.style.setProperty('--order-top', `${headerHeight}px`);
    track.style.setProperty('--order-viewport', `${viewport}px`);
    track.style.setProperty('--order-run', `${run}px`);
    track.classList.toggle('order-scroll--active', enabled);

    cards.forEach(card => { card.style.transform = ''; });
    progress = undefined;

    if (!enabled) {
      section.style.removeProperty('--order-progress');
      return;
    }

    const bounds = scene.getBoundingClientRect();
    const inset = 0.875 * rem;
    offsets = cards.map((card, i) => {
      const rect = card.getBoundingClientRect();
      const [left, top, angle] = scattered[i];
      const width = rect.width * scatterScale;
      const height = rect.height * scatterScale;
      return {
        x: bounds.left + inset + width / 2 + (bounds.width - 2 * inset - width) * left - (rect.left + rect.width / 2),
        y: bounds.top + inset + height / 2 + (bounds.height - 2 * inset - height) * top - (rect.top + rect.height / 2),
        angle
      };
    });

    update(performance.now());
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure);
  desktop.addEventListener('change', measure);
  reduced.addEventListener('change', measure);

  const size = new ResizeObserver(measure);
  size.observe(layout);
  if (header) size.observe(header);

  measure();
});
