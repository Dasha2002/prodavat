document.addEventListener('sections:loaded', () => {
  const section = document.querySelector('#order');
  if (!section) return;

  const container = section.querySelector('.container');
  const groups = container.querySelectorAll('.order-group');
  const cards = [...container.querySelectorAll('.order-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 700px)');
  if (reduced.matches) return;

  groups.forEach((group, index) => {
    group.style.setProperty('--group', index);
    group.querySelectorAll('.order-card').forEach((card, slot) => card.style.setProperty('--slot', slot));
  });

  // Each position describes a card centre and angle on the work surface.
  const scattered = [
    [.42, .78, -18], [.58, .185, 7], [.15, .55, -22],
    [.84, .71, 23], [.32, .27, -24], [.62, .49, -10],
    [.22, .81, 7], [.84, .23, -15], [.38, .51, 13],
    [.16, .215, 15], [.64, .81, 12], [.82, .46, -6]
  ];
  const scatteredMobile = [
    [.68, .58, 12], [.29, .86, -7], [.31, .26, 17],
    [.69, .12, -9], [.73, .88, 10], [.24, .45, -6],
    [.26, .12, -15], [.74, .405, 9], [.28, .71, 12],
    [.67, .235, -15], [.32, .59, -10], [.73, .73, -8]
  ];

  function positionCards() {
    const width = container.clientWidth;
    const top = groups[0].offsetTop;
    const height = container.clientHeight - top;
    const mobile = compact.matches;
    const positions = mobile ? scatteredMobile : scattered;
    // Keep scattered cards below the heading and lead in the shared grid.
    cards.forEach((card, index) => {
      const [x, y, angle] = positions[index];
      const radians = Math.abs(angle) * Math.PI / 180;
      const rotatedHeight = card.offsetHeight * Math.cos(radians) + card.offsetWidth * Math.sin(radians);
      const rotatedWidth = card.offsetWidth * Math.cos(radians) + card.offsetHeight * Math.sin(radians);
      const scale = Math.min(1, width * (mobile ? .45 : .215) / card.offsetWidth,
        height * (mobile ? .15 : .29) / card.offsetHeight,
        2 * height * (Math.min(y, 1 - y) - .025) / rotatedHeight,
        2 * width * (Math.min(x, 1 - x) - .015) / rotatedWidth);
      const dx = x * width - card.offsetLeft - card.offsetWidth / 2;
      const dy = top + y * height - card.offsetTop - card.offsetHeight / 2;
      card.style.setProperty('--scatter', `translate(${dx}px, ${dy}px) rotate(${angle}deg) scale(${scale})`);
    });
  }

  function assemble() {
    observer.disconnect();
    resize.disconnect();
    section.classList.add('order-animated');
    section.dataset.mode = 'ordered';
  }

  section.dataset.mode = 'chaos';
  positionCards();
  const resize = new ResizeObserver(positionCards);
  resize.observe(container);
  cards.forEach(card => resize.observe(card));
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) assemble();
  }, { threshold: .1 });
  observer.observe(groups[0]);
  reduced.addEventListener('change', assemble, { once: true });
});
