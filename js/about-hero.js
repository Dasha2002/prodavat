document.querySelectorAll('.about-hero__bio[data-bio-source]').forEach(bio => {
  const expert = document.getElementById(bio.dataset.bioSource);
  const source = expert?.querySelector('.experts__bio');
  if (!source) return;

  bio.textContent = source.textContent.trim();
  bio.hidden = false;
});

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
