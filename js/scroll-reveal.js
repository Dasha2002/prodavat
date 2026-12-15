document.addEventListener('sections:loaded', () => {
  if (document.body.dataset.page === 'home') return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  const selector = [
    '.section-heading', '.tasks__rows article', '.work-path__steps li', '.outcomes__list article',
    '.experts__card', '.cases__visual', '.cases__chapters li',
    '.inner-story>div>h2', '.inner-aside__photo', '.inner-choice__collage',
    '.inner-duet__photo', '.inner-principles article', '.inner-lines article', '.inner-next>div',
    '.knowledge-topics__photo', '.inner-inset-photo', '.team-experience__grid article', '.inner-facts article'
  ].join(',');
  const excluded = '.hero,.inner-hero,.reviews,.faq,.request,dialog,[data-sticky-copy],.inner-scenario,.inner-engagement';
  const anchor = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const running = new Map();
  const sectionOrder = new Map();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      observer.unobserve(element);
      if (element.closest('.experts--story,.presentation-panel')) return;
      if (reducedMotion.matches) return;
      const photo = element.matches('figure,.cases__visual,.inner-choice__collage');
      const portraitCard = element.matches('.experts__card');
      const order = Number(element.dataset.revealOrder) || 0;
      const frames = photo
        ? [{opacity:.55,transform:'translate3d(0,22px,0)',clipPath:'inset(0 0 4% 0)'}, {opacity:1,transform:'translate3d(0,0,0)',clipPath:'inset(0 0 0% 0)'}]
        : [{opacity:.2,transform:'translate3d(0,18px,0)'}, {opacity:1,transform:'translate3d(0,0,0)'}];
      const animation = element.animate(frames, {
        duration:photo || portraitCard ? 800 : 620,
        delay:Math.min(order * 55,110),
        easing:'cubic-bezier(.22,1,.36,1)',
        fill:'backwards'
      });
      running.set(element, animation);
      animation.finished.then(() => running.delete(element)).catch(() => running.delete(element));
    });
  }, {threshold:.06, rootMargin:'0px 0px 40px 0px'});
  // Above-the-fold content and anchor destinations are always immediately readable.
  document.querySelectorAll(`main ${selector.split(',').join(', main ')}`).forEach(element => {
    if (element.closest(excluded)) return;
    if (anchor && element.closest('section') === anchor.closest('section')) return;
    if (element.getBoundingClientRect().top < window.innerHeight + 30) return;
    if (element.parentElement.closest(selector)) return;
    const section = element.closest('section');
    const order = sectionOrder.get(section) || 0;
    sectionOrder.set(section, order + 1);
    element.dataset.revealOrder = String(order);
    observer.observe(element);
  });
  document.addEventListener('focusin', event => running.forEach((animation, element) => {
    if (element.contains(event.target)) animation.cancel();
  }));
  reducedMotion.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    running.forEach(animation => animation.cancel());
    running.clear();
  });
});


