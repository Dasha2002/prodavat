document.addEventListener('sections:loaded',()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const order=document.querySelector('.order-section');
 if(order && !reduced.matches){
  let played=false,frame=0;const items=[...order.querySelectorAll('li')];
  const play=()=>{frame=0;if(played)return;const rect=order.getBoundingClientRect();const header=document.querySelector('.header')?.offsetHeight||0;
   if(rect.top>header+48 || rect.bottom<innerHeight*.65)return;
   played=true;order.dataset.motion='played';removeEventListener('scroll',schedule);removeEventListener('resize',schedule);
   items.forEach((el,i)=>el.animate([{opacity:.25,transform:`translate(${(i%3-1)*80}px,${i%2?40:-40}px) rotate(${i%2?8:-8}deg)`},{opacity:1,transform:'none'}],{duration:1200,delay:i*55,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(play);};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();
 }
 const photos=[...document.querySelectorAll('.cases__main-photo img,.inner-hero__photo img,.outcomes__photo img')];
 const visible=new Set();let frame=0;
 const update=()=>{frame=0;if(reduced.matches||innerWidth<800)return;visible.forEach(img=>{const r=img.parentElement.getBoundingClientRect();const y=Math.max(-12,Math.min(12,(innerHeight/2-r.top-r.height/2)*.035));img.style.transform=`translateY(${y}px) scale(1.05)`;});};
 const io=new IntersectionObserver(entries=>{entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));update();});photos.forEach(img=>io.observe(img));
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update);},{passive:true});
 const reset=()=>{photos.forEach(img=>img.style.removeProperty('transform'));update();};addEventListener('resize',reset);reduced.addEventListener('change',reset);
});

// Presentation panels and the founder transition follow scroll position in both
// directions. Native scrolling stays intact; long panels remain fully readable.
document.addEventListener('sections:loaded', () => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const clamp = value => Math.max(0, Math.min(1, value));
 const stories = [];
 document.querySelectorAll('.experts').forEach(section => {
  const grid = section.querySelector('.experts__grid');
  const unity = section.querySelector('.team-unity');
  if (!grid || !unity) return;
  const track = document.createElement('div'); track.className = 'experts-story';
  const stage = document.createElement('div'); stage.className = 'experts-story__stage';
  grid.before(track); track.append(stage); stage.append(grid, unity);
  section.classList.add('experts--story');
  stories.push({section, track, stage, grid, unity});
 });
 const decks = [];
 const makeDeck = panels => {
  if (panels.length < 2) return;
  const deck = document.createElement('div'); deck.className = 'presentation-deck';
  panels[0].before(deck);
  panels.forEach((panel, i) => {deck.append(panel); panel.classList.add('presentation-panel'); panel.style.setProperty('--slide-index', i + 1);});
  decks.push(...panels);
 };
 if (document.body.dataset.page === 'home') {
  makeDeck([...document.querySelectorAll('main > .tasks, main > .outcomes, main > .services')]);
 } else if (['formats','about','practice'].includes(document.body.dataset.page)) {
  // Keep accordions, testimonials and forms in the normal flow.
  const main = document.querySelector('main');
  const candidates = [...main.children].filter(el=>el.matches('section.section:not(.experts):not(.request):not(.inner-scenario):not(.inner-engagement):not(#compare)'));
  const pair = candidates.find((el,i)=>candidates[i+1] && el.nextElementSibling===candidates[i+1]);
  if (pair) makeDeck([pair,pair.nextElementSibling]);
 }
 let frame = 0;
 const measure = () => {
  const header = document.querySelector('.header')?.offsetHeight || 82;
  stories.forEach(({track,grid}) => {
   track.style.setProperty('--team-viewport', `${document.documentElement.clientWidth}px`);
   // Reserve a visible quiet area below the profiles before pinning/fading.
   // A timing delay alone leaves the last line stuck at the viewport bottom.
   const bottomSpace=Math.max(48,Math.min(88,innerHeight*.1));
   const height = Math.max(grid.offsetHeight+bottomSpace, innerHeight-header-20);
   track.style.setProperty('--story-height', `${height}px`);
   track.style.setProperty('--story-top', `${Math.min(header,innerHeight-height)}px`);
   const delay=Math.max(90,Math.min(160,innerHeight*.16));
   track.style.setProperty('--story-delay', `${delay}px`);
   track.style.setProperty('--story-run', `${Math.max(800,innerHeight*1.45)+delay}px`);
  });
  decks.forEach(panel => panel.style.setProperty('--slide-top', `${Math.min(header,innerHeight-panel.offsetHeight)}px`));
  schedule();
 };
 const update = () => {
  frame=0;
  let settling=false;
  const positions = stories.map(story => {
   const rect = story.track.getBoundingClientRect();
   const top = parseFloat(getComputedStyle(story.track).getPropertyValue('--story-top')) || 0;
   const delay=parseFloat(getComputedStyle(story.track).getPropertyValue('--story-delay'))||0;
   const target=reduced.matches?0:clamp((top-rect.top-delay)/Math.max(1,rect.height-story.stage.offsetHeight-delay));
   const previous=story.progress??target;
   const progress=Math.abs(target-previous)<.0008?target:previous+(target-previous)*.16;
   story.progress=progress;if(Math.abs(target-progress)>.0008)settling=true;
   return [story,progress];
  });
  positions.forEach(([{section,track,grid,unity},p]) => {
   const smooth=value=>{const x=clamp(value);return x*x*(3-2*x);};
   track.style.setProperty('--merge', p.toFixed(4));
   track.style.setProperty('--portraits-opacity', (1-smooth((p-.08)/.55)).toFixed(4));
   track.style.setProperty('--team-opacity', smooth((p-.2)/.52).toFixed(4));
   track.style.setProperty('--team-progress', p.toFixed(4));
   section.style.setProperty('--decor-presence', (1-clamp((p-.2)/.4)).toFixed(4));
   grid.inert = !reduced.matches && p > .65;
   unity.inert = !reduced.matches && p < .25;
  });
  if(settling)schedule();
 };
 const schedule = () => {if (!frame) frame=requestAnimationFrame(update);};
 const toggle = () => {document.documentElement.classList.toggle('has-scroll-scenes', !reduced.matches); measure();};
 addEventListener('scroll', schedule, {passive:true});
 addEventListener('resize', measure);
 const observer = new ResizeObserver(measure);
 stories.forEach(({grid})=>observer.observe(grid)); decks.forEach(panel=>observer.observe(panel));
 reduced.addEventListener('change',toggle);
 // Keyboard users can move through the complete original profiles without a
 // visually hidden focus target during the crossfade.
 stories.forEach(({track})=>track.addEventListener('focusin',()=>track.classList.add('is-reading')));
 stories.forEach(({track})=>track.addEventListener('focusout',event=>{if(!track.contains(event.relatedTarget))track.classList.remove('is-reading');}));
 toggle();
 document.fonts.ready.then(measure);
 document.dispatchEvent(new CustomEvent('motion:ready'));
});

// A small shared motion vocabulary: slide entrances, staged forms and the team conclusion.
document.addEventListener('sections:loaded',()=>{
 const section=document.querySelector('#compare');
 const content=section?.querySelector(':scope > .container');
 if(!content)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const track=document.createElement('div');track.className='comparison-scroll';
 const stage=document.createElement('div');stage.className='comparison-scroll__stage';
 content.before(track);track.append(stage);stage.append(content);
 const rows=[...content.querySelectorAll('tr')];
 let frame=0;
 const smooth=value=>{const x=Math.max(0,Math.min(1,value));return x*x*(3-2*x);};
 const update=()=>{
  frame=0;
  const top=parseFloat(getComputedStyle(track).getPropertyValue('--comparison-top'))||0;
  const rect=track.getBoundingClientRect();
  const p=reduced.matches||innerWidth<=800?1:Math.max(0,Math.min(1,1.15*(top-rect.top)/Math.max(1,rect.height-stage.offsetHeight)));
  rows.forEach((row,i)=>{
   row.style.setProperty('--column-one',smooth((p-i*.035)/.3).toFixed(4));
   row.style.setProperty('--column-two',smooth((p-.48-i*.035)/.3).toFixed(4));
  });
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
 const measure=()=>{
  const header=document.querySelector('.header')?.offsetHeight||82;
  track.style.setProperty('--comparison-height',`${stage.offsetHeight}px`);
  track.style.setProperty('--comparison-top',`${Math.min(header,innerHeight-stage.offsetHeight-20)}px`);
  content.querySelectorAll('tr').forEach(row=>[1,2].forEach(index=>{
   const cell=row.children[index];if(!cell)return;
   // Each cell starts outside the viewport, rather than at its column gutter.
   const left=cell.offsetLeft+(cell.offsetParent?.getBoundingClientRect().left||0);
   cell.style.setProperty('--cell-entry',`${Math.max(cell.offsetWidth,innerWidth-left+24)}px`);
  }));
  schedule();
 };
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measure);
 const observer=new ResizeObserver(measure);observer.observe(content);
 reduced.addEventListener('change',measure);document.fonts.ready.then(measure);measure();
});

document.addEventListener('sections:loaded',()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const active=new Set();const observers=[];
 const animate=(el,frames,options)=>{
  if(reduced.matches)return;
  const animation=el.animate(frames,{duration:800,easing:'cubic-bezier(.22,1,.36,1)',...options});
  active.add(animation);animation.finished.finally(()=>active.delete(animation)).catch(()=>{});
 };
 const reveal=(elements,callback,threshold=.16)=>{
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;observer.unobserve(entry.target);callback(entry.target);}),{threshold});
  elements.forEach(el=>observer.observe(el));observers.push(observer);
 };
 if(!reduced.matches){
  reveal([...document.querySelectorAll('main .request__form')].filter(el=>!el.closest('dialog')),form=>{
   [...form.children].filter(el=>el.matches('label,.button,.request__caption')).forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{delay:i*85,duration:650,fill:'backwards'}));
  },.18);
 }
 reduced.addEventListener('change',()=>{if(reduced.matches){observers.forEach(o=>o.disconnect());active.forEach(a=>a.cancel());}});
 document.addEventListener('focusin',event=>{if(event.target.closest('form'))active.forEach(a=>{if(a.effect?.target?.contains(event.target))a.cancel();});});
});

document.addEventListener('sections:loaded',()=>{
 const desktop=matchMedia('(min-width:801px)');
 document.querySelectorAll('.experts').forEach(section=>{
  const grid=section.querySelector('.experts__grid');if(!grid)return;
  const cards=[...grid.querySelectorAll('.experts__card')];if(cards.length!==2)return;
  const photos=cards.map(card=>card.querySelector('.experts__photo'));
  const copies=cards.map(card=>card.querySelector('.experts__body'));
  const measure=()=>{
   section.classList.toggle('experts--compact',desktop.matches);
   if(!desktop.matches){grid.style.removeProperty('height');return;}
   grid.style.setProperty('--nastya-copy-height',`${copies[0].offsetHeight}px`);
   grid.style.setProperty('--nastya-photo-height',`${photos[0].offsetHeight}px`);
   const followSpace=Math.max(28,Math.min(44,innerWidth*.03));
   grid.style.setProperty('--expert-follow-space',`${followSpace}px`);
   grid.style.height=`${Math.max(photos[0].offsetHeight+copies[1].offsetHeight,copies[0].offsetHeight+photos[1].offsetHeight)+followSpace}px`;
  };
  const observer=new ResizeObserver(measure);[...photos,...copies].forEach(el=>observer.observe(el));
  desktop.addEventListener('change',measure);addEventListener('resize',measure);
  document.fonts.ready.then(measure);measure();
 });
});

// A single clock owns the headline and photographs of each inner hero.
// Explicit HTML modes prevent photographic motion from leaking to other pages.
document.addEventListener('sections:loaded',()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.body.dataset.root||'';
 const alternatives={
  about:['Два эксперта — одна команда','Вместе работаем над вашими продажами'],
  practice:['Разбираем задачи отдела продаж','От разбора ситуации к изменениям'],
  reviews:['Опыт сотрудничества с proДАВАТЬ','Что ценят в совместной работе'],
  knowledge:['Продажи: вопросы и решения','Практика управления отделом'],
  contacts:['Обсудим вашу задачу','Начнём со знакомства'],
  formats:location.pathname.includes('audit-prodazh')?['Найдём причины потерь в продажах','Определим приоритеты для роста']:location.pathname.includes('otdel-prodazh')?['Соберём команду и процессы','Поможем внедрить изменения']:['Найдём ограничения роста','Выстроим работу отдела продаж']
 };
 document.querySelectorAll('.page-hero').forEach(hero=>{
  if(hero.dataset.heroMotionReady)return;
  hero.dataset.heroMotionReady='true';
  const heading=hero.querySelector('h1'),photo=hero.querySelector('.page-hero__photo');
  if(!heading||!photo)return;
  const useSlides=hero.dataset.heroPhotos==='slides';
  const images=[photo.querySelector('img')].filter(Boolean);
  if(useSlides){
   photo.classList.add('format-slideshow');
   ['DSC_6687.jpg','DSC_6537.jpg'].forEach(file=>{
    const img=document.createElement('img');img.src=`${root}img/team/${file}`;
    img.width=1669;img.height=2500;img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';
    photo.append(img);images.push(img);
   });
   images[0]?.classList.add('is-current');
  }else{
   photo.classList.remove('format-slideshow');
  }
  const original=heading.innerHTML;
  const semantic=document.createElement('span');semantic.className='hero-title__accessible';semantic.innerHTML=original;
  const titles=[original,...(alternatives[document.body.dataset.page]||[])].map((text,i)=>{
   const span=document.createElement('span');span.className='hero-title__frame';span.setAttribute('aria-hidden','true');
   if(i===0)span.innerHTML=text;else span.textContent=text;
   return span;
  });
  heading.replaceChildren(semantic,...titles);heading.classList.add('hero-title-rotation');titles[0].classList.add('is-current');
  const measure=()=>{
   photo.style.setProperty('--hero-viewport',`${document.documentElement.clientWidth}px`);
   let height=0;titles.forEach(el=>{el.style.position='relative';height=Math.max(height,el.offsetHeight);el.style.removeProperty('position');});
   heading.style.height=`${height}px`;
  };
  measure();document.fonts.ready.then(measure);addEventListener('resize',measure);
  let index=0,turn=0,timer=0,visible=false,busy=false,generation=0,started=false;
  let running=[];
  const vectors=[[100,0],[0,-100],[0,100],[-100,0]];
  const schedule=()=>{
   clearTimeout(timer);
   if(visible&&!document.hidden&&!reduced.matches&&!busy)timer=setTimeout(advance,started?3400:1800);
  };
  const stop=()=>{
   generation++;clearTimeout(timer);running.forEach(a=>a.cancel());running=[];busy=false;
   titles.forEach((el,i)=>el.classList.toggle('is-current',i===index%titles.length));
   if(useSlides)images.forEach((el,i)=>{el.classList.remove('is-entering');el.classList.toggle('is-current',i===index%images.length);});
  };
  const advance=async()=>{
   if(busy||!visible||document.hidden||reduced.matches)return;
   busy=true;const token=generation,next=index+1;
   const outgoing=images[index%images.length],incoming=images[next%images.length];
   if(useSlides)await incoming.decode().catch(()=>{});
   if(token!==generation||!visible||document.hidden||reduced.matches)return;
   const from=titles[index%titles.length],to=titles[next%titles.length];
   to.classList.add('is-current');
   running=[
    from.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-18px)'}],{duration:450,fill:'both',easing:'ease-in-out'}),
    to.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],{duration:850,delay:350,fill:'both',easing:'cubic-bezier(.22,1,.36,1)'})
   ];
   if(useSlides){
    const [x,y]=vectors[turn++%vectors.length];incoming.classList.add('is-entering');
    const timing={duration:2200,easing:'cubic-bezier(.45,0,.2,1)',fill:'both'};
    running.push(
     incoming.animate([{transform:`translate(${x}%,${y}%)`},{transform:'translate(0,0)'}],timing),
     outgoing.animate([{transform:'translate(0,0)'},{transform:`translate(${-x*.22}%,${-y*.22}%)`}],timing)
    );
   }
   await Promise.allSettled(running.map(a=>a.finished));
   if(token!==generation)return;
   index=next;started=true;hero.dataset.heroCycle=String(index);
   stop();schedule();
  };
  // Observe the whole hero, so mobile text and photo do not start conflicting
  // timers as one of them leaves the viewport.
  const observer=new IntersectionObserver(entries=>{
   const next=entries[0].isIntersecting;if(next===visible)return;
   visible=next;if(visible)schedule();else stop();
  },{threshold:.05});observer.observe(hero);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule();});
  reduced.addEventListener('change',()=>{stop();schedule();});
  if(!reduced.matches)titles[0].animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:1000,easing:'cubic-bezier(.22,1,.36,1)'});
 });
});
