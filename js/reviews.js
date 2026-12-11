document.addEventListener('sections:loaded', () => {
  const cards = [...document.querySelectorAll('.review-card-slot')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const quoteAnimations = new WeakMap();
  const measureCards = () => cards.forEach(slot => {
    if (slot.classList.contains('is-expanded') || quoteAnimations.has(slot)) return;
    const text = slot.querySelector('.review-card__text');
    slot.querySelector('.review-card__toggle').hidden = text.scrollHeight <= text.clientHeight + 1;
  });
  const setExpanded = (slot, expanded) => {
    const text = slot.querySelector('.review-card__text');
    const startHeight = text.getBoundingClientRect().height;
    quoteAnimations.get(slot)?.cancel();
    quoteAnimations.delete(slot);
    slot.classList.remove('is-animating');
    slot.classList.toggle('is-expanded', expanded);
    const button = slot.querySelector('.review-card__toggle');
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Свернуть' : 'Читать полностью';
    const endHeight = text.getBoundingClientRect().height;
    if (reducedMotion.matches || Math.abs(endHeight - startHeight) < 1) {
      measureCards();
      return;
    }

    // Let the grid follow the quote height while the extra lines slide into view.
    slot.classList.add('is-animating');
    const animation = text.animate(
      [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
      { duration: 380, easing: 'cubic-bezier(.25,.8,.25,1)' }
    );
    quoteAnimations.set(slot, animation);
    animation.onfinish = () => {
      if (quoteAnimations.get(slot) !== animation) return;
      quoteAnimations.delete(slot);
      slot.classList.remove('is-animating');
      measureCards();
    };
  };
  cards.forEach(slot => {
    slot.querySelector('.review-card__toggle').addEventListener('click', () => {
      setExpanded(slot, !slot.classList.contains('is-expanded'));
    });
    slot.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !slot.classList.contains('is-expanded')) return;
      setExpanded(slot, false);
      slot.querySelector('.review-card__toggle').focus({ preventScroll: true });
      event.stopPropagation();
    });
  });
  const grid = document.querySelector('.reviews__cards');
  if (grid) new ResizeObserver(measureCards).observe(grid);
  document.fonts.ready.then(measureCards);
  measureCards();
  const modal = document.querySelector('.review-modal');
  if (!modal) return;
  document.body.append(modal);
  const form = modal.querySelector('[data-review-form]');
  const options = [...form.querySelectorAll('.review-rating__option')];
  const ratingHint = form.querySelector('[data-rating-hint]');
  let opener;
  let savedScroll = 0;
  const selectedRating = () => Number(form.querySelector('[name="rating"]:checked')?.value || 0);
  const paintRating = value => options.forEach((option, index) => option.classList.toggle('is-active', index < value));
  options.forEach(option => {
    option.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') paintRating(Number(option.querySelector('input').value));
    });
    option.querySelector('input').addEventListener('change', () => {
      paintRating(selectedRating());
      ratingHint.textContent = `Ваша оценка: ${selectedRating()} из 5`;
      form.querySelector('[role="status"]').textContent = '';
    });
  });
  form.querySelector('.review-rating__options').addEventListener('pointerleave', () => paintRating(selectedRating()));
  document.querySelectorAll('[data-open-review]').forEach(button => button.addEventListener('click', () => {
    opener = button;
    savedScroll = window.scrollY;
    document.documentElement.classList.add('has-review');
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScroll}px`;
    document.body.style.width = '100%';
    modal.showModal();
    modal.scrollTop = 0;
  }));
  modal.querySelector('[data-close-review]').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
  modal.addEventListener('close', () => {
    document.documentElement.classList.remove('has-review');
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    const html = document.documentElement;
    const previousBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, savedScroll);
    html.style.scrollBehavior = previousBehavior;
    opener?.focus({ preventScroll: true });
  });
  form.addEventListener('input', () => { form.querySelector('[role="status"]').textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    form.querySelector('[role="status"]').textContent = `Отзыв с оценкой ${selectedRating()} из 5 подготовлен.`;
  });
});
