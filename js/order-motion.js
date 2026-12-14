document.addEventListener('sections:loaded', () => {
  const section = document.querySelector('#order');
  if (!section) return;

  const board = section.querySelector('.order-board');
  const picker = section.querySelector('.order-picker');
  const modes = section.querySelectorAll('[data-mode]');
  const cards = [...board.querySelectorAll('.order-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 700px)');
  const groups = [...board.querySelectorAll('.order-group')].map(group => ({
    name: group.querySelector('h3').textContent,
    tools: [...group.querySelectorAll('li')].map(card => card.dataset.tool)
  }));
  const pairs = [
    { name: 'Задаём направление', tools: ['strategy', 'plans'] },
    { name: 'Готовим продавцов', tools: ['hiring', 'training'] },
    { name: 'Ведём сделки', tools: ['funnel', 'crm'] },
    { name: 'Договариваемся о правилах', tools: ['rules', 'scripts'] },
    { name: 'Поощряем результат', tools: ['metrics', 'motivation'] },
    { name: 'Проверяем итоги', tools: ['reports', 'control'] }
  ];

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
  let timer;
  let entered = false;

  function positionCards() {
    const { clientWidth: width, clientHeight: height } = board;
    const mobile = compact.matches;
    const positions = mobile ? scatteredMobile : scattered;
    // The board is the offset parent. Layout coordinates ignore in-flight transforms.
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
      const dy = y * height - card.offsetTop - card.offsetHeight / 2;
      card.style.setProperty('--scatter', `translate(${dx}px, ${dy}px) rotate(${angle}deg) scale(${scale})`);
    });
  }

  function setMode(mode) {
    clearTimeout(timer);
    section.dataset.mode = mode;
    modes.forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
  }

  function assemble() {
    if (reduced.matches) return;
    timer = setTimeout(() => setMode('ordered'), 1400);
  }

  function showLayout(value) {
    section.classList.remove('order-animated');
    section.dataset.layout = value;
    const layout = value === 'pairs' ? pairs : groups;
    const fragment = document.createDocumentFragment();
    layout.forEach(({ name, tools }, index) => {
      const group = document.createElement('div');
      group.className = 'order-group';
      group.style.setProperty('--group', index);
      const heading = document.createElement('h3');
      heading.textContent = name;
      const list = document.createElement('ul');
      tools.forEach((tool, slot) => {
        const card = cards.find(item => item.dataset.tool === tool);
        card.style.setProperty('--slot', slot);
        list.append(card);
      });
      group.append(heading, list);
      fragment.append(group);
    });
    board.replaceChildren(fragment);
    setMode(reduced.matches ? 'ordered' : 'chaos');
    positionCards();
    section.classList.add('order-animated');
    if (entered) assemble();
  }

  try {
    const saved = localStorage.getItem('order-layout');
    const option = [...picker.querySelectorAll('input')].find(input => input.value === saved);
    if (option) option.checked = true;
  } catch { /* The selector works with storage disabled. */ }

  section.querySelector('.order-controls').hidden = false;
  showLayout(picker.querySelector(':checked').value);
  const resize = new ResizeObserver(positionCards);
  resize.observe(board);
  cards.forEach(card => resize.observe(card));
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    entered = true;
    assemble();
  }, { threshold: .35 });
  observer.observe(board);

  picker.addEventListener('change', event => {
    observer.disconnect();
    entered = true;
    showLayout(event.target.value);
    try { localStorage.setItem('order-layout', event.target.value); } catch { /* Storage is optional. */ }
  });
  modes.forEach(button => button.addEventListener('click', () => {
    observer.disconnect();
    entered = true;
    setMode(button.dataset.mode);
  }));
  reduced.addEventListener('change', () => setMode('ordered'));
});
