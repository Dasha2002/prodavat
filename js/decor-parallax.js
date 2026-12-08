// Photographic section backgrounds zoom independently of their text and controls.
document.addEventListener('sections:loaded',()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const records=[];const visible=new Set();let frame=0;
 const capture=record=>{
  const {element,layer,original}=record;
  if(original)element.style.backgroundImage=original;else element.style.removeProperty('background-image');
  const style=getComputedStyle(element);
  const photographic=style.backgroundImage.includes('/img/team/');
  layer.hidden=!photographic;
  element.classList.toggle('has-photo-zoom',photographic);
  if(photographic){
   layer.style.backgroundImage=style.backgroundImage;
   layer.style.backgroundSize=style.backgroundSize;
   layer.style.backgroundPosition=style.backgroundPosition;
   layer.style.backgroundRepeat=style.backgroundRepeat;
   element.style.backgroundImage='none';
  }
 };
 document.querySelectorAll('main section').forEach(element=>{
  if(element.matches('.request'))return;
  if(!getComputedStyle(element).backgroundImage.includes('/img/team/')&&!element.matches('.outcomes,.process,.request,.inner-photo-section'))return;
  const layer=document.createElement('div');layer.className='section-photo-motion';layer.setAttribute('aria-hidden','true');
  const record={element,layer,original:element.style.backgroundImage};
  element.prepend(layer);records.push(record);capture(record);
 });
 if(!records.length)return;
 const measure=()=>{
  records.forEach(record=>{
   const element=record.element,position=element.style.position;
   // Read its position in document flow. A pinned presentation panel stops
   // moving visually, but its background must continue zooming on scroll.
   element.style.position='relative';
   const rect=element.getBoundingClientRect();record.top=rect.top+scrollY;record.height=rect.height;
   if(position)element.style.position=position;else element.style.removeProperty('position');
  });
  schedule();
 };
 const update=()=>{
  frame=0;
  if(document.hidden)return;
  const amplitude=innerWidth<=600?.09:.2;
  const positions=[...visible].map(record=>{
   const sectionAmplitude=record.element.matches('.outcomes,.process')?(innerWidth<=600?.16:.4):amplitude;
   const p=Math.max(0,Math.min(1,(scrollY+innerHeight-record.top)/(innerHeight+record.height)));
   return [record,reduced.matches?1:1+sectionAmplitude*(1-p)];
  });
  positions.forEach(([{layer},scale])=>layer.style.setProperty('--photo-scale',scale.toFixed(4)));
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{const record=records.find(r=>r.element===entry.target);if(entry.isIntersecting)visible.add(record);else visible.delete(record);});schedule();
 },{rootMargin:'80px'});
 records.forEach(record=>observer.observe(record.element));
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',()=>{records.forEach(capture);measure();});
 reduced.addEventListener('change',()=>{records.forEach(({layer})=>layer.style.setProperty('--photo-scale','1'));schedule();});
 document.addEventListener('visibilitychange',schedule);
 const layout=new ResizeObserver(measure);layout.observe(document.querySelector('main'));
 document.addEventListener('motion:ready',measure);document.fonts.ready.then(measure);measure();
});

document.addEventListener('sections:loaded', () => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '.experts,.faq,.inner-dark,.inner-choice,.inner-next-decoration,.inner-cta';
  const elements = [...document.querySelectorAll(selector)].filter(element => {
    const decor = getComputedStyle(element, '::after');
    return decor.display !== 'none' && decor.backgroundImage.includes('brand-mark');
  });
  if (!elements.length) return;
  const root=document.body.dataset.root || '';
  elements.forEach(element=>{
    const logo=document.createElement('img');
    logo.className='decor-wordmark';logo.alt='';logo.setAttribute('aria-hidden','true');
    logo.src=`${root}img/brand/wordmark-burgundy.svg`;logo.width=845;logo.height=121;
    if(element.matches('.inner-dark,.inner-cta'))logo.src=`${root}img/brand/wordmark-hero-light.svg`;
    element.append(logo);
  });
  const visible = new Set();
  let frame = 0;
  const measure=()=>elements.forEach(element=>{
    const decor=getComputedStyle(element,'::after');
    const width=parseFloat(decor.width)||0,height=parseFloat(decor.height)||0;
    const left=decor.left==='auto'?element.clientWidth-(parseFloat(decor.right)||0)-width:parseFloat(decor.left);
    const top=decor.top==='auto'?element.clientHeight-(parseFloat(decor.bottom)||0)-height:parseFloat(decor.top);
    const logo=element.querySelector('.decor-wordmark');
    element.style.setProperty('--decor-morph-x',`${logo.offsetLeft+logo.offsetWidth*.35-left-width*.85}px`);
    element.style.setProperty('--decor-morph-y',`${logo.offsetTop+logo.offsetHeight*.5-top-height*.85}px`);
  });
  const update = () => {
    frame = 0;
    if (document.hidden) return;
    const limit = innerWidth <= 600 ? 24 : 44;
    const changes = [...visible].map(element => {
      const bounds = element.getBoundingClientRect();
      const offset = (innerHeight / 2 - bounds.top - bounds.height / 2) * .065;
      const header=document.querySelector('.header')?.offsetHeight || 82;
      const available=innerHeight-header;
      // Short sections enter completely before playing. For tall sections,
      // wait for the lower area containing the decor and logo to enter fully.
      const ready=bounds.height<=available+24
        ? bounds.top>=header-24 && bounds.bottom<=innerHeight+12
        : bounds.top<=header+24 && bounds.bottom<=innerHeight+24 && bounds.bottom>=header+available*.6;
      return [element, Math.max(-limit, Math.min(limit, offset)),ready];
    });
    changes.forEach(([element, offset,ready]) => {
      element.style.setProperty('--decor-shift', reduced.matches?'0px':`${offset.toFixed(2)}px`);
      if(reduced.matches || ready)element.classList.add('decor-is-logo');
    });
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
      entry.target.classList.toggle('decor-parallax-visible', entry.isIntersecting && !reduced.matches);
    });
    schedule();
  }, {rootMargin:'80px'});
  elements.forEach(element => { element.classList.add('decor-parallax'); observer.observe(element); });
  measure();
  const sizes=new ResizeObserver(()=>{measure();schedule();});
  elements.forEach(element=>sizes.observe(element));
  elements.forEach(element=>element.querySelector('.decor-wordmark').addEventListener('load',measure,{once:true}));
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('resize', measure, {passive:true});
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => {
    elements.forEach(element => {
      element.classList.toggle('decor-parallax-visible', !reduced.matches && visible.has(element));
      if (reduced.matches) element.style.removeProperty('--decor-shift');
    });
    schedule();
  });
});

// Subtle portrait movement: text and card positions remain stable.
document.addEventListener('sections:loaded',()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches)return;
 const animations=new Set();
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  const photo=entry.target;observer.unobserve(photo);
  const rect=photo.getBoundingClientRect();
  const isElena=photo.closest('.experts__card')===photo.closest('.experts__grid').children[1];
  const x=isElena?innerWidth-rect.left+24:-rect.right-24;
  const animation=photo.animate([{transform:`translateX(${x}px)`,opacity:.15},{transform:'translateX(0)',opacity:1}],{duration:1400,easing:'cubic-bezier(.22,1,.36,1)'});
  animations.add(animation);animation.finished.finally(()=>animations.delete(animation)).catch(()=>{});
 }),{threshold:.16});
 document.querySelectorAll('[data-expert-portrait]').forEach(photo=>observer.observe(photo));
 reduced.addEventListener('change',()=>{if(reduced.matches){observer.disconnect();animations.forEach(a=>a.cancel());}});
});

document.addEventListener('sections:loaded', () => {
 if (document.body.dataset.page === 'about') return;
 const photos = [...document.querySelectorAll('[data-expert-portrait]')];
 if (!photos.length) return;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const visible = new Set();
 let frame = 0;
 const update = () => {
  frame = 0;
  photos.forEach(photo => photo.classList.toggle('is-portrait-parallax', !reduced.matches && innerWidth > 700));
  if (reduced.matches || innerWidth <= 700 || document.hidden) return;
  visible.forEach(photo => {
   const rect = photo.getBoundingClientRect();
   const shift = Math.max(-12,Math.min(12,(innerHeight / 2 - rect.top - rect.height / 2) * .035));
   photo.style.setProperty('--portrait-shift', `${shift.toFixed(2)}px`);
  });
 };
 const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
 const observer = new IntersectionObserver(entries => { entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)); schedule(); });
 photos.forEach(photo => observer.observe(photo));
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',schedule);
 update();
});
