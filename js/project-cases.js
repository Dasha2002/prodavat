function initProjectCases() {
 const section=document.querySelector('.practice-catalog');
 if(!section||section.dataset.casesInitialized)return;
 section.dataset.casesInitialized='true';
 const grid=section.querySelector('.case-grid');
 const cards=[...grid.querySelectorAll('.case-tile')];
 const filters=[...section.querySelectorAll('[data-case-filter]')];
 const count=section.querySelector('.practice-catalog__count');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const plural=n=>n%10===1&&n%100!==11?'проект':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'проекта':'проектов';
 const tablet=matchMedia("(max-width:1100px)");
 const arrangeCards=()=>{
  let index=0;
  cards.forEach(card=>{
   const period=tablet.matches?3:4;
   card.classList.toggle('case-tile--wide',!card.hidden&&index%period===0);
   card.classList.toggle('case-tile--reverse',!card.hidden&&index%period===0&&Math.floor(index/period)%2===1);
   if(!card.hidden)index++;
  });
 };
 filters.forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.caseFilter;
  filters.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  let visible=0;
  cards.forEach(card=>{card.hidden=filter!=='all'&&card.dataset.caseDirection!==filter;if(!card.hidden)visible++;});
  count.textContent=`${visible} ${plural(visible)}`;
  arrangeCards();
 }));
 arrangeCards();
 section.querySelector('.practice-catalog__tools').hidden=false;
 tablet.addEventListener("change",arrangeCards);
 if(!reduced.matches){
  const entrance=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    entrance.unobserve(entry.target);
    if(reduced.matches)return;
    entry.target.animate([{opacity:.25,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:600,easing:'cubic-bezier(.22,1,.36,1)'});
   });
  },{threshold:.05});
  cards.forEach(card=>entrance.observe(card));
 }
}
document.addEventListener('sections:loaded',initProjectCases);
document.addEventListener('DOMContentLoaded',initProjectCases);
if(document.readyState!=='loading')initProjectCases();
