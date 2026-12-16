(() => {
  const section = document.querySelector('#people.founders');
  if (!section) return;

  const stage = section.querySelector('.founders__profiles');
  const accordions = [...stage.children].map(profile => {
    const body = profile.querySelector('.founders__body');
    const [intro, details] = body.children;
    const accordion = document.createElement('div');
    accordion.className = 'founders__accordion';
    const items = [intro, ...details.children].map((source, index) => {
      const content = index === 0 ? intro : source.lastElementChild;
      const title = document.createElement('h4');
      const button = document.createElement('button');
      const panel = document.createElement('div');
      button.type = 'button';
      button.className = 'founders__trigger';
      button.textContent = index === 0 ? 'Об эксперте' : source.firstElementChild.textContent;
      button.insertAdjacentHTML('beforeend', '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m5 9 7 7 7-7"/></svg>');
      panel.id = `${profile.id}-panel-${index}`;
      panel.className = 'founders__panel';
      button.setAttribute('aria-controls', panel.id);
      title.append(button);
      accordion.append(title, panel);
      panel.append(content);
      return { button, panel };
    });
    body.replaceChildren(accordion);
    expandItem(items, items[0].button);
    return { accordion, items };
  });

  function expandItem(items, selected) {
    for (const { button, panel } of items) {
      const open = button === selected;
      button.setAttribute('aria-expanded', String(open));
      panel.inert = !open;
    }
  }

  stage.addEventListener('click', event => {
    const button = event.target.closest('.founders__trigger');
    if (!button) return;
    const opening = button.getAttribute('aria-expanded') !== 'true';
    for (const { accordion, items } of accordions) {
      if (!accordion.contains(button)) continue;
      expandItem(items, opening ? button : null);
    }
  });

})();
