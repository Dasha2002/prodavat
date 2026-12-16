// Enhance the shared catalogue on the homepage only. Keep the original text and links.
document.addEventListener('sections:loaded', () => {
  const section = document.querySelector('body[data-page="home"] #services');
  if (!section) return;

  const header = section.querySelector('.section-heading');
  const grid = section.querySelector('.services__grid');
  header.className = 'formats__header';
  header.querySelector('.eyebrow').remove();
  header.querySelector('br').before(' ');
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

    const summary = document.createElement('div');
    summary.className = 'format__summary';
    summary.append(label, heading, article.querySelector('p'));
    const panel = document.createElement('div');
    panel.className = 'format__panel';
    const art = document.createElement('div');
    art.className = 'format__art';
    art.setAttribute('aria-hidden', 'true');
    const details = document.createElement('div');
    details.className = 'format__details';
    details.append(article.querySelector('ul'), link);
    panel.append(art, details);
    article.append(summary, panel);
  });

  section.dataset.formatView = 'drawing';
});
