(() => {
  const section = document.querySelector('#people.founders');
  if (!section) return;

  const track = section.querySelector('.founders__track');
  const stage = section.querySelector('.founders__profiles');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const accordionMedia = matchMedia('(max-width: 1050px)');
  const mobileBand = matchMedia('(max-width: 900px)');
  const profiles = [...stage.children].map(profile => {
    const copyWindow = profile.querySelector('.founders__copy-window');
    const heading = profile.querySelector('.founders__heading');
    return { profile, heading, copyWindow, copy: copyWindow.firstElementChild };
  });
  const [entering, leaving] = profiles;
  const selector = section.querySelector('.partners__header select');

  // Use the same paragraphs and lists for the desktop grid and mobile accordion.
  const accordions = profiles.map(({ profile, copy }) => {
    const body = copy.querySelector('.founders__body');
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
      return { button, panel, content, source };
    });
    return { body, intro, details, accordion, items };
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

  function layoutProfiles() {
    const chess = selector.value === 'chess';
    section.dataset.view = selector.value;
    const first = chess ? entering : leaving;
    if (stage.firstElementChild !== first.profile) stage.prepend(first.profile);
    const useAccordion = chess || accordionMedia.matches;
    for (const { profile, copyWindow, copy, heading } of profiles) {
      if (useAccordion && !chess) copyWindow.before(heading);
      else copy.prepend(heading);
      profile.inert = false;
    }
    for (const { body, intro, details, accordion, items } of accordions) {
      if (useAccordion) {
        items.forEach(({ panel, content }) => panel.append(content));
        body.replaceChildren(accordion);
        expandItem(items, items[0].button);
      } else {
        items.slice(1).forEach(({ source, content }) => source.append(content));
        body.replaceChildren(intro, details);
      }
    }
    setBandMotion();
  }

  const clamp = (value, limit = 1) => Math.min(limit, Math.max(0, value));
  const ease = value => {
    const progress = clamp(value);
    return progress * progress * (3 - 2 * progress);
  };
  let timing;
  let frame = 0;
  let lastScroll;

  function drawProfile({ profile }, { offset, opacity, art, artShift, scale }) {
    if (accordionMedia.matches) profile.inert = opacity <= .5;
    profile.style.setProperty('--copy-y', `${offset}px`);
    profile.style.setProperty('--copy-opacity', opacity);
    profile.style.setProperty('--portrait-opacity', art);
    profile.style.setProperty('--portrait-y', `${artShift}px`);
    profile.style.setProperty('--portrait-blur', `${9 * (1 - art)}px`);
    profile.style.setProperty('--portrait-scale', scale);
    profile.style.setProperty('--band-pointer', opacity > .5 ? 'auto' : 'none');
  }

  function renderBand() {
    frame = 0;
    if (!timing) return;
    const { top, lead, changeLength, travel, distance } = timing;
    const scroll = clamp(top - track.getBoundingClientRect().top, distance);
    if (scroll === lastScroll) return;
    lastScroll = scroll;
    const change = clamp((scroll - lead) / changeLength);
    const fadeOut = ease(change / .53);
    const fadeIn = ease((change - .47) / .53);
    const portraitOut = ease(change * 2);
    const portraitIn = ease(change * 2 - 1);

    drawProfile(leaving, {
      offset: -travel * fadeOut,
      opacity: 1 - fadeOut,
      art: 1 - portraitOut,
      artShift: -24 * portraitOut,
      scale: 1 + .035 * portraitOut
    });
    drawProfile(entering, {
      offset: mobileBand.matches ? travel * (1 - fadeIn) : 0,
      opacity: fadeIn,
      art: portraitIn,
      artShift: 42 * (1 - portraitIn),
      scale: .98 + .02 * portraitIn
    });
  }

  function scheduleBand() {
    if (timing && !frame) frame = requestAnimationFrame(renderBand);
  }

  function measureBand() {
    if (!section.hasAttribute('data-band-motion')) return;
    const height = stage.clientHeight;
    if (accordionMedia.matches) {
      // Let the page reach the last answer before pinning the first portrait.
      section.style.setProperty('--band-height', `${height}px`);
    } else {
      const header = document.querySelector('.header')?.offsetHeight ?? 82;
      const bottomInset = parseFloat(getComputedStyle(leaving.copy.querySelector('.founders__body')).paddingBottom);
      const availableSpace = innerHeight - header - height;
      const pinTop = availableSpace > 0
        ? header + availableSpace * .68
        : clamp(innerHeight - height + bottomInset, header);
      stage.style.setProperty('--band-pin-top', `${pinTop}px`);
    }
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const hold = Math.max(64, Math.min(140, height * .16));
    const lead = mobileBand.matches ? 16 : hold;
    const changeLength = Math.max(380, Math.min(700, height * .86));
    const travel = Math.min(165, height * .24);
    const distance = lead + changeLength + hold;
    timing = { top, lead, changeLength, travel, distance };
    lastScroll = undefined;
    section.style.setProperty('--band-scroll', `${distance}px`);
    scheduleBand();
  }

  function setBandMotion() {
    const animate = section.dataset.view === 'band' && !reduced.matches;
    section.toggleAttribute('data-band-motion', animate);
    if (animate) {
      measureBand();
      return;
    }
    timing = undefined;
    profiles.forEach(({ profile }) => { profile.inert = false; });
  }

  function followExpertLink(focus = false) {
    if (!timing) return;
    const target = profiles.find(({ profile }) => `#${profile.id}` === location.hash);
    if (!target) return;
    const offset = target === leaving ? 0 : timing.lead + timing.changeLength;
    window.scrollTo({ top: scrollY + track.getBoundingClientRect().top - timing.top + offset, behavior: 'instant' });
    if (focus) {
      renderBand();
      target.profile.focus({ preventScroll: true });
    }
  }

  layoutProfiles();
  selector.addEventListener('change', layoutProfiles);

  addEventListener('scroll', scheduleBand, { passive: true });
  addEventListener('resize', measureBand);
  accordionMedia.addEventListener('change', () => {
    if (section.dataset.view === 'band') layoutProfiles();
  });
  reduced.addEventListener('change', setBandMotion);
  const visibility = new IntersectionObserver(([entry]) => {
    section.toggleAttribute('data-on-screen', entry.isIntersecting);
  });
  visibility.observe(stage);
  const resize = new ResizeObserver(() => {
    // Keep the scroll timeline stable while the second accordion is in view.
    if (accordionMedia.matches && timing && leaving.profile.inert) return;
    measureBand();
  });
  resize.observe(stage);
  document.addEventListener('sections:loaded', () => {
    measureBand();
    requestAnimationFrame(() => followExpertLink());
  });
  addEventListener('hashchange', () => requestAnimationFrame(() => followExpertLink()));
  document.querySelector('.about-hero')?.addEventListener('click', event => {
    if (!timing || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a.about-hero__subject');
    if (!link) return;
    const hash = link.getAttribute('href');
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    followExpertLink(true);
  });
})();
