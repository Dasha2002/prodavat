(() => {
const instances = new WeakMap();
window.initWindowHero = (hero = document.querySelector('.hero-window')) => {
 if (!hero || instances.has(hero)) return instances.get(hero);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const images = [...hero.querySelectorAll('img')];
 let cancelled = false;
 const play = () => { if (!cancelled) hero.classList.add('is-open'); };
 // Decode before revealing: the opening frame never flashes an empty photo.
 if (reduced.matches) play(); else Promise.race([Promise.all(images.map(image=>image.decode().catch(()=>{}))),new Promise(resolve=>setTimeout(resolve,2000))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(play)));
 const cleanup = () => { cancelled = true; instances.delete(hero); };
 instances.set(hero,cleanup); return cleanup;
};
document.addEventListener('sections:loaded',()=>{ if(!document.querySelector('.proto-picker')) window.initWindowHero(); });
addEventListener('pageshow',event=>{ if(event.persisted){const hero=document.querySelector('.hero-window');if(hero){hero.classList.remove('is-open');requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.add('is-open')));}} });
})();
