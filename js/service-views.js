// Enhance the shared catalogue on the homepage only. Keep the original text and links.
document.addEventListener('sections:loaded', () => {
  const section = document.querySelector('body[data-page="home"] #services');
  if (!section) return;

  const header = section.querySelector('.section-heading');
  const grid = section.querySelector('.services__grid');
  const views = { drawing: 'Чертежи', spread: 'Разворот' };
  const controls = document.createElement('fieldset');
  controls.className = 'formats__views';
  controls.innerHTML = '<legend class="visually-hidden">Оформление форматов работы</legend>' +
    Object.entries(views).map(([key, title]) =>
      `<label><input type="radio" name="format-view" value="${key}"><span>${title}</span></label>`
    ).join('');

  header.className = 'formats__header';
  header.querySelector('.eyebrow').remove();
  header.querySelector('br').before(' ');
  header.append(controls);
  grid.className = 'formats__layout';

  grid.querySelectorAll('article').forEach(article => {
    const label = article.querySelector('.services__top');
    const heading = article.querySelector('h3');
    const link = article.querySelector('a');
    article.className = 'format';
    label.className = 'format__label';
    label.textContent = label.textContent.trim().toLowerCase();
    heading.querySelector('br').replaceWith(' ');
    heading.textContent = heading.textContent.trim();
    link.className = 'button format__link';

    const details = document.createElement('div');
    details.className = 'format__details';
    details.append(article.querySelector('ul'), link);
    article.append(details);
    const art = document.createElement('div');
    art.className = 'format__art';
    art.setAttribute('aria-hidden', 'true');
    article.append(art);
  });

  controls.addEventListener('change', event => {
    section.dataset.formatView = event.target.value;
  });
  controls.querySelector('input').checked = true;
  section.dataset.formatView = 'drawing';
});
