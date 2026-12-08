document.addEventListener('sections:loaded',()=>{
 const order=document.querySelector('#order');
 if(!order||order.closest('.order-scroll'))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const desktop=matchMedia('(min-width:768px)');
 const fullScene=document.body.dataset.page==='about';
 const board=order.querySelector('.order-section__board');
 const content=order.querySelector('.order-section__layout');
 const items=[...order.querySelectorAll('.order-section__grid li')];
 const track=document.createElement('div');track.className='order-scroll';order.before(track);track.append(order);
 const positions=[[.08,.14,-8],[.66,.04,7],[.32,.68,-6],[.86,.52,8],[.43,.25,-7],[.12,.87,5],[.57,.72,7],[.18,.44,-5],[.76,.85,-8],[.83,.21,5],[.05,.63,6],[.49,.47,-7]];
 // Fixed, irregular positions keep reverse scrolling on the same paths.
 const scenePositions=[[.02,.02,-14],[.35,.04,12],[.73,.02,-9],[.95,.28,17],[.53,.32,-16],[.04,.98,11],[.35,.96,-10],[.72,.98,14],[.98,.83,-13],[.58,.72,9],[.81,.49,-18],[.46,.01,7]];
 const clamp=value=>Math.max(0,Math.min(1,value));
 let frame=0,visible=false,enabled=false,scatter=[],lastProgress=-1,previousTime=0;
 const render=p=>{
  if(Math.abs(p-lastProgress)<.0001)return;
  lastProgress=p;order.dataset.motionProgress=p.toFixed(3);order.style.setProperty('--order-progress',p.toFixed(4));
  items.forEach((item,i)=>{
   const t=clamp((p-i*.012)/(.84-i*.012));
   const remaining=1-t*t*(3-2*t);
   const {x=0,y=0,angle=0}=scatter[i]||{};
   item.style.transform=`translate(${x*remaining}px,${y*remaining}px) rotate(${angle*remaining}deg)`;
  });
 };
 // Only sample the visible scene. No scroll listener or work in distant sections.
 const update=now=>{
  frame=0;
  if(!enabled)return;
  const top=parseFloat(track.style.getPropertyValue('--order-top'));
  const run=parseFloat(track.style.getPropertyValue('--order-run'));
  const entry=innerHeight*.55;
  const target=clamp((entry-track.getBoundingClientRect().top)/(entry-top+run));
  const elapsed=previousTime?Math.min(64,now-previousTime):16;
  previousTime=now;
  const current=lastProgress<0?target:lastProgress;
  const progress=fullScene?current+(target-current)*(1-Math.exp(-elapsed/105)):target;
  render(Math.abs(target-progress)<.0002?target:progress);
  if(visible)frame=requestAnimationFrame(update);
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
 const measure=()=>{
  const header=document.querySelector('.header')?.offsetHeight||82;
  const viewport=Math.max(260,innerHeight-header);
  enabled=!reduced.matches&&desktop.matches&&content.offsetHeight+56<=viewport;
  track.classList.toggle('order-scroll--active',enabled);order.classList.toggle('order-section--pinned',enabled);
  track.style.setProperty('--order-top',`${header}px`);
  track.style.setProperty('--order-viewport',`${viewport}px`);
  track.style.setProperty('--order-run',`${Math.max(260,Math.min(460,innerHeight*.4))}px`);
  items.forEach(item=>item.style.transform='none');
  const bounds=(fullScene?order:board).getBoundingClientRect(),margin=fullScene?28:32;
  const copy=order.querySelector('.order-section__copy').getBoundingClientRect();
  scatter=items.map((item,i)=>{
   const rect=item.getBoundingClientRect(),[px,py,angle]=(fullScene?scenePositions:positions)[i];
   let left=bounds.left+margin+(bounds.width-margin*2-rect.width)*px;
   const top=bounds.top+margin+(bounds.height-margin*2-rect.height)*py;
   // Keep the heading and description readable throughout the scattered state.
   if(fullScene&&left<copy.right+12&&left+rect.width>copy.left-12&&top<copy.bottom+8&&top+rect.height>copy.top-8){
    left=Math.min(bounds.right-margin-rect.width,copy.right+36+(i%3)*28);
   }
   return {x:left-rect.left,y:top-rect.top,angle};
  });
  lastProgress=-1;previousTime=0;
  if(enabled)schedule();else render(1);
 };
 const visibility=new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting;
  if(!visible)previousTime=0;
  if(visible)schedule();
 },{rootMargin:'120px 0px'});
 visibility.observe(track);
 const size=new ResizeObserver(measure);size.observe(content);
 addEventListener('resize',measure);
 desktop.addEventListener('change',measure);reduced.addEventListener('change',measure);
 document.fonts.ready.then(measure);measure();
});
