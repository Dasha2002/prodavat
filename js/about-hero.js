const aboutHero = document.querySelector('.about-hero');

if (aboutHero?.querySelector('.about-hero__backdrop:not([hidden])')) {
  function updateHoverSide(event) {
    if (event.pointerType === 'touch') return;

    const { left, width } = aboutHero.getBoundingClientRect();
    const side = event.clientX < left + width / 2 ? 'left' : 'right';
    if (aboutHero.dataset.hoverSide !== side) aboutHero.dataset.hoverSide = side;
  }

  aboutHero.addEventListener('pointerenter', updateHoverSide);
  aboutHero.addEventListener('pointermove', updateHoverSide);
  aboutHero.addEventListener('pointerleave', () => {
    delete aboutHero.dataset.hoverSide;
  });
}
