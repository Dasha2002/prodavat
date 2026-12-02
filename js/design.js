// Смена концепции доступна в превью, URL сохраняется при переходах.
const design = new URLSearchParams(location.search).get('design');
document.documentElement.dataset.design = design === 'contrast' ? 'contrast' : 'light';

// Restore only reloads. New visits and links to other pages keep native navigation.
(() => {
  const key = `prodavat:scroll:${location.pathname}`;
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
  const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  let restoring = reload && Number.isFinite(saved?.y);
  let touched = false, frame = 0;
  if (restoring) history.scrollRestoration = 'manual';
  const save = () => {
    frame = 0;
    if (restoring || document.body?.style.position === 'fixed') return;
    try { sessionStorage.setItem(key, JSON.stringify({y:scrollY})); } catch {}
  };
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(save); }, {passive:true});
  addEventListener('pagehide', save);
  const restore = () => {
    if (!reload || touched || !saved) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (touched) return;
      window.scrollTo({top:saved.y, behavior:'instant'});
      restoring = false;
      history.scrollRestoration = 'auto';
    }));
  };
  ['wheel','touchstart','pointerdown','keydown'].forEach(type => addEventListener(type, () => {
    touched = true; restoring = false; history.scrollRestoration = 'auto';
  }, {passive:true, once:true}));
  document.addEventListener('motion:ready', restore);
  document.addEventListener('hero:mounted', restore);
  addEventListener('load', () => document.fonts.ready.then(restore), {once:true});
})();
