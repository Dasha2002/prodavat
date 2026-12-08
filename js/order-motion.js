document.addEventListener('sections:loaded',()=>{
 const order=document.querySelector('#order');
 if(!order||order.closest('.order-scroll'))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const desktop=matchMedia('(min-width:768px)');
 const board=order.querySelector('.order-section__board');
 const content=order.querySelector('.order-section__layout');
 const items=[...order.querySelectorAll('.order-section__grid li')];
 const track=document.createElement('div');track.className='order-scroll';order.before(track);track.append(order);
 const positions=[[.08,.14,-8],[.66,.04,7],[.32,.68,-6],[.86,.52,8],[.43,.25,-7],[.12,.87,5],[.57,.72,7],[.18,.44,-5],[.76,.85,-8],[.83,.21,5],[.05,.63,6],[.49,.47,-7]];
 const clamp=value=>Math.max(0,Math.min(1,value));
 let frame=0,visible=false,enabled=false,scatter=[],lastProgress=-1;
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
 const update=()=>{
  frame=0;
  if(!enabled)return;
  const top=parseFloat(track.style.getPropertyValue('--order-top'));
  const run=parseFloat(track.style.getPropertyValue('--order-run'));
  const entry=innerHeight*.55;
  render(clamp((entry-track.getBoundingClientRect().top)/(entry-top+run)));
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
  const bounds=board.getBoundingClientRect(),margin=32;
  scatter=items.map((item,i)=>{
   const rect=item.getBoundingClientRect(),[px,py,angle]=positions[i];
   return {x:margin+(bounds.width-margin*2-rect.width)*px-(rect.left-bounds.left),y:margin+(bounds.height-margin*2-rect.height)*py-(rect.top-bounds.top),angle};
  });
  lastProgress=-1;
  if(enabled)schedule();else render(1);
 };
 const visibility=new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting;
  if(visible)schedule();
 },{rootMargin:'120px 0px'});
 visibility.observe(track);
 const size=new ResizeObserver(measure);size.observe(content);
 addEventListener('resize',measure);
 desktop.addEventListener('change',measure);reduced.addEventListener('change',measure);
 document.fonts.ready.then(measure);measure();
});
