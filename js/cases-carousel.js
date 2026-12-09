(() => {
 function init() {
  const section=document.querySelector('.cases--carousel');
  if(!section || section.dataset.carouselReady)return;
  section.dataset.carouselReady='true';
  const stage=section.querySelector('.cases-carousel__stage');
  const track=section.querySelector('.cases-carousel__track');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let travel=0, distance=0, top=0, pinned=false, frame=0, visible=false, previous=-1;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function update(){
   frame=0;
   if(!visible || document.hidden || !pinned)return;
   const progress=clamp((top-section.getBoundingClientRect().top)/distance);
   if(Math.abs(progress-previous)>.0001){track.scrollLeft=progress*travel;previous=progress;}
   frame=requestAnimationFrame(update);
  }
  function measure(){
   cancelAnimationFrame(frame);
   section.classList.remove('cases--pinned');section.style.removeProperty('height');
   top=document.querySelector('.header')?.getBoundingClientRect().height||82;
   travel=Math.max(0,track.scrollWidth-track.clientWidth);
   distance=travel*.75;
   pinned=!reduced.matches && travel>0 && stage.offsetHeight+top+12<innerHeight;
   if(pinned){section.style.height=`${stage.offsetHeight+distance}px`;section.style.setProperty('--cases-top',`${top}px`);section.classList.add('cases--pinned');}
   previous=-1;if(visible)update();
  }
  // Keyboard focus must bring the whole destination card into view.
  track.addEventListener('focusin',event=>{
   if(!pinned)return;
   const card=event.target.closest('.home-case,.cases-carousel__all');
   if(!card)return;
   const next=Math.min(travel,card.offsetLeft-track.firstElementChild.offsetLeft);
   window.scrollTo({top:scrollY+section.getBoundingClientRect().top-top+(next/travel)*distance,behavior:'instant'});
  });
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;cancelAnimationFrame(frame);if(visible)update();},{rootMargin:'100px'}).observe(section);
  addEventListener('resize',measure,{passive:true});
  reduced.addEventListener('change',measure);
  document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);if(!document.hidden)update();});
  document.fonts.ready.then(measure);measure();
 }
 document.addEventListener('sections:loaded',init);
 if(document.readyState!=='loading')init();
})();
