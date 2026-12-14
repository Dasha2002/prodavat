(() => {
  const section = document.querySelector('#people[data-view]');
  if (!section) return;

  const views = section.querySelector('.founders__views');
  const portraits = section.querySelectorAll('.founders__portrait img');
  portraits.forEach(image => { image.dataset.cover = image.getAttribute('src'); });

  function selectView(view) {
    section.dataset.view = view;
    portraits.forEach(image => {
      const file = view === 'frame' ? image.dataset.cutout : image.dataset.cover;
      if (image.getAttribute('src') !== file) image.src = file;
    });
  }

  views.addEventListener('change', event => {
    selectView(event.target.value);
    try { localStorage.setItem('founders-view', event.target.value); } catch { /* Optional preference. */ }
  });

  try {
    const saved = localStorage.getItem('founders-view');
    const option = [...views.elements].find(input => input.value === saved);
    if (option) option.checked = true;
  } catch { /* The picker also works without storage. */ }

  selectView(views.querySelector(':checked').value);
  views.hidden = false;
})();
