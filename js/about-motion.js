(() => {
  if (document.body.dataset.page !== 'about') return;

  const photos = [...document.querySelectorAll([
    '.inner-hero__photo', '.experts--about .experts__photo',
    '.inner-story .inner-aside__photo', '.inner-duet__photo'
  ].join(','))];
  const texts = [...document.querySelectorAll([
    '.inner-hero__copy h1', '.inner-hero__copy .inner-lead',
    '.experts--about .section-heading h2', '.experts--about .experts__intro-note',
    '.experts--about .experts__name', '.inner-story > div > h2',
    '.inner-dark .section-heading h2', '.inner-principles h3',
    '.inner-duet .section-heading h2', '.team-experience .section-heading h2'
  ].join(','))];
  if (!photos.length || !texts.length) return;

  const photoOptions = [
    ['rise', 'Мягкий подъём'],
    ['top-wipe', 'Кадр сверху'],
    ['side-wipe', 'Сдвиг кадра'],
    ['tilt', 'Поворот'],
  ];
  const textOptions = [
    ['cascade', 'Каскад'],
    ['line-wipe', 'Открытие строк'],
    ['focus', 'Фокус']
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lab = document.createElement('details');
  lab.className = 'motion-lab';
  lab.setAttribute('aria-label', 'Варианты анимации страницы');
  const buttons = (kind, options) => options.map(([value, label]) =>
    `<button type="button" data-motion-choice="${kind}" data-value="${value}" aria-pressed="false">${label}</button>`
  ).join('');
  

  photos.forEach(photo => { photo.dataset.motionPhoto = ''; });
  texts.forEach((element, index) => {
    element.dataset.motionText = '';
    element.style.setProperty('--motion-delay', `${(index % 3) * 75}ms`);
  });

  const state = { photo: 'rise', text: 'cascade' };
  const syncButtons = () => lab.querySelectorAll('[data-motion-choice]').forEach(button => {
    button.setAttribute('aria-pressed', String(state[button.dataset.motionChoice] === button.dataset.value));
  });
  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      entry.target.classList.remove('motion-pending');
      entry.target.classList.add('motion-in');
    }), { threshold: .08, rootMargin: '0px 0px -4% 0px' })
    : null;
  const restart = kind => {
    const elements = kind === 'photo' ? photos : texts;
    elements.forEach(element => {
      observer?.unobserve(element);
      element.classList.remove('motion-in', 'motion-pending');
    });
    if (reduced.matches || !observer) {
      elements.forEach(element => element.classList.add('motion-in'));
      return;
    }
    elements.forEach(element => element.classList.add('motion-pending'));
    requestAnimationFrame(() => requestAnimationFrame(() => elements.forEach(element => observer.observe(element))));
  };

  lab.addEventListener('click', event => {
    const choice = event.target.closest('[data-motion-choice]');
    if (choice) {
      const kind = choice.dataset.motionChoice;
      state[kind] = choice.dataset.value;
      document.body.dataset[kind === 'photo' ? 'photoEffect' : 'textEffect'] = state[kind];
      syncButtons();
      restart(kind);
    } else if (event.target.closest('.motion-lab__replay')) {
      restart('photo');
      restart('text');
    }
  });
  reduced.addEventListener('change', () => {
    restart('photo');
    restart('text');
    const hint = lab.querySelector('.motion-lab__hint');
    if (hint) hint.textContent = reduced.matches
      ? 'В настройках системы отключены анимации. Изображения и текст остаются видимыми.'
      : 'Варианты появления фотографий и текста можно менять в любой точке страницы.';
  });

  document.body.dataset.photoEffect = state.photo;
  document.body.dataset.textEffect = state.text;
  syncButtons();
  restart('photo');
  restart('text');
})();
