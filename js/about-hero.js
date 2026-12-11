document.querySelectorAll('.about-hero__bio[data-bio-source]').forEach(bio => {
  const expert = document.getElementById(bio.dataset.bioSource);
  const source = expert?.querySelector('.experts__bio');
  if (!source) return;

  bio.textContent = source.textContent.trim();
  bio.hidden = false;
});
