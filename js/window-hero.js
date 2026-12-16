(() => {
const instances = new WeakMap();
window.initWindowHero = (hero = document.querySelector('.hero-window')) => {
 if (!hero || instances.has(hero)) return instances.get(hero);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const images = [...hero.querySelectorAll('img')];
 const foreground = hero.querySelector('.hero-window__foreground');
 const photo = hero.querySelector('.hero-window__frame > picture img');
 const marquee = hero.querySelector('.hero-window__marquee');
 const track = hero.querySelector('.hero-window__marquee-track');
 const mobile = matchMedia('(max-width:800px)');
 const root = document.body.dataset.root || '';
 let cancelled = false;
 let animation = null, generation = 0, maskGeneration = 0, sizeKey = '', visible = true;
 const syncMotion = () => {
  if (!animation) return;
  if (document.hidden || !visible || reduced.matches) animation.pause(); else animation.play();
 };
 const alignForeground = () => {
  if (!foreground || !photo?.naturalWidth) return;
  const frame = photo.parentElement.getBoundingClientRect();
  const scale = Math.max(frame.width / photo.naturalWidth, frame.height / photo.naturalHeight);
  const size = `${photo.naturalWidth * scale}px ${photo.naturalHeight * scale}px`;
  const position = getComputedStyle(photo).objectPosition;
  foreground.style.maskSize = foreground.style.webkitMaskSize = size;
  foreground.style.maskPosition = foreground.style.webkitMaskPosition = position;
 };
 const prepareForeground = async () => {
  if (!foreground) return;
  const token = ++maskGeneration;
  hero.classList.remove('is-layered');
  // Some layouts put the ribbon above the photo and omit the masked layer.
  if (getComputedStyle(foreground).display === 'none') {
   hero.classList.add('is-layered');
   return;
  }
  const mask = new Image();
  const customMask = mobile.matches ? foreground.dataset.mobileMask : foreground.dataset.desktopMask;
  mask.src = customMask || `${root}img/team/hero-window-${mobile.matches ? 'mobile' : 'desktop'}-mask.png`;
  if (customMask) foreground.style.maskImage = `url("${mask.src}")`;
  else foreground.style.removeProperty('mask-image');
  try { await mask.decode(); } catch { return; }
  if (cancelled || token !== maskGeneration) return;
  alignForeground();
  hero.classList.add('is-layered');
 };
 const buildRibbon = async () => {
  if (!marquee || !track) return;
  const token = ++generation;
  animation?.cancel(); animation = null;
  const group = document.createElement('div'); group.className = 'hero-window__marquee-group';
  const height = marquee.clientHeight;
  if (!height || !hero.clientWidth) { track.replaceChildren(); return; }
  const count = Math.max(2, Math.ceil(hero.clientWidth / (height * 6.168)) + 1);
  for (let i = 0; i < count; i++) {
   const logo = new Image(1000,162);
   logo.src = `${root}img/brand/wordmark-hero-light.svg`; logo.alt = ''; logo.draggable = false;
   group.append(logo);
  }
  track.replaceChildren(group,group.cloneNode(true));
  await Promise.allSettled([...track.querySelectorAll('img')].map(img=>img.decode()));
  if (cancelled || token !== generation || reduced.matches) return;
  const distance = group.getBoundingClientRect().width;
  animation = track.animate([{transform:'translateX(0)'},{transform:`translateX(-${distance}px)`}],{duration:distance / 45 * 1000,iterations:Infinity,easing:'linear'});
  syncMotion();
 };
 const resize = () => {
  alignForeground();
  const next = `${hero.clientWidth}:${marquee?.clientHeight}`;
  if (next !== sizeKey) { sizeKey = next; buildRibbon(); }
 };
 const sizes = new ResizeObserver(resize); sizes.observe(hero);
 const visibility = new IntersectionObserver(entries=>{ visible=entries[0].isIntersecting; syncMotion(); }); visibility.observe(hero);
 photo?.addEventListener('load',alignForeground);
 document.addEventListener('visibilitychange',syncMotion);
 mobile.addEventListener('change',prepareForeground);
 reduced.addEventListener('change',buildRibbon);
 prepareForeground(); resize();
 const play = () => { if (!cancelled) hero.classList.add('is-open'); };
 // Decode before revealing: the opening frame never flashes an empty photo.
 if (reduced.matches) play(); else Promise.race([Promise.all(images.map(image=>image.decode().catch(()=>{}))),new Promise(resolve=>setTimeout(resolve,2000))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(play)));
 const cleanup = () => {
  cancelled = true; generation++; maskGeneration++; animation?.cancel(); sizes.disconnect(); visibility.disconnect();
  photo?.removeEventListener('load',alignForeground);
  document.removeEventListener('visibilitychange',syncMotion);
  mobile.removeEventListener('change',prepareForeground); reduced.removeEventListener('change',buildRibbon);
  instances.delete(hero);
 };
 instances.set(hero,cleanup); return cleanup;
};
document.addEventListener('sections:loaded',()=>{ if(!document.querySelector('.proto-picker')) window.initWindowHero(); });
addEventListener('pageshow',event=>{ if(event.persisted){const hero=document.querySelector('.hero-window');if(hero){hero.classList.remove('is-open');requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.add('is-open')));}} });
})();
