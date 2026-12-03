function initProjectCases() {
 const section=document.querySelector('.project-cases');
 if(!section||section.dataset.casesInitialized)return;
 const slides=[...section.querySelectorAll('.project-case')];
 const viewport=section.querySelector('.project-cases__viewport');
 const select=section.querySelector('select');
 if(!slides.length||!viewport||!select)return;
 section.dataset.casesInitialized='true';
 let pagination=section.querySelector('.project-cases__pagination');
 if(!pagination){
  pagination=document.createElement('div');pagination.className='project-cases__pagination';
  pagination.setAttribute('aria-label','Перейти к кейсу');
  viewport.after(pagination);
  slides.forEach((slide,i)=>{
   const dot=document.createElement('button');dot.type='button';dot.dataset.caseIndex=String(i);
   dot.setAttribute('aria-label',`Кейс: ${slide.querySelector('.project-case__company')?.textContent||i+1}`);
   pagination.append(dot);
  });
 }
 const dots=[...pagination.querySelectorAll('[data-case-index]')];
 const counter=section.querySelector('.project-cases__counter');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Keep a native select as a fallback; enhance it with a styled, keyboard-accessible picker.
 const picker=document.createElement('div');picker.className='case-picker';
 const trigger=document.createElement('button');trigger.type='button';trigger.className='case-picker__trigger';
 trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
 trigger.setAttribute('aria-controls','case-company-options');
 const value=document.createElement('span');trigger.append(value);
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 16 16');icon.setAttribute('aria-hidden','true');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','m3 6 5 5 5-5');icon.append(path);trigger.append(icon);
 const menu=document.createElement('div');menu.id='case-company-options';menu.className='case-picker__menu';
 menu.setAttribute('role','listbox');menu.setAttribute('aria-label','Компании');menu.hidden=true;
 const options=slides.map((slide,i)=>{
  const option=document.createElement('button');option.type='button';option.className='case-picker__option';
  option.setAttribute('role','option');option.setAttribute('aria-selected',String(i===0));
  option.textContent=slide.querySelector('.project-case__company')?.textContent.trim()||select.options[i]?.textContent.replace(/^\d+\s*[—–-]\s*/,'');
  option.tabIndex=i===0?0:-1;menu.append(option);return option;
 });
 const closePicker=(restoreFocus=false)=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');if(restoreFocus)trigger.focus({preventScroll:true});};
 const openPicker=()=>{menu.hidden=false;trigger.setAttribute('aria-expanded','true');options[index].focus({preventScroll:true});options[index].scrollIntoView({block:'nearest'});};
 picker.append(trigger,menu);select.after(picker);select.hidden=true;
 value.textContent=options[0].textContent;trigger.setAttribute('aria-label',`Выбрать компанию: ${value.textContent}`);
 let index=0,transition=null,heightTransition=null,pointer=null;
 const pad=n=>String(n+1).padStart(2,'0');
 const show=next=>{
  next=(next+slides.length)%slides.length;
  if(next===index)return;
  const previousHeight=viewport.getBoundingClientRect().height;
  transition?.cancel();heightTransition?.cancel();
  const outgoing=slides[index],incoming=slides[next];
  // Keep the focus outside a slide before hiding its expanded content.
  if(outgoing.contains(document.activeElement))trigger.focus({preventScroll:true});
  outgoing.hidden=true;incoming.hidden=false;
  const direction=next>index?1:-1;
  index=next;select.value=String(index);
  if(counter)counter.textContent=`${pad(index)} / ${slides.length}`;
  value.textContent=options[index].textContent;trigger.setAttribute('aria-label',`Выбрать компанию: ${value.textContent}`);
  options.forEach((option,i)=>{option.setAttribute('aria-selected',String(i===index));option.tabIndex=i===index?0:-1;});
  dots.forEach((dot,i)=>{if(i===index)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');});
  if(!reduced.matches){
   heightTransition=viewport.animate([
    {height:`${previousHeight}px`},{height:`${incoming.offsetHeight}px`}
   ],{duration:500,easing:'cubic-bezier(.22,1,.36,1)'});
   transition=incoming.animate([
    {opacity:.25,transform:`translateX(${direction*65}px)`},
    {opacity:1,transform:'translateX(0)'}
   ],{duration:650,easing:'cubic-bezier(.22,1,.36,1)'});
  }
 };
 slides.forEach((slide,i)=>{
  slide.hidden=i!==0;
  slide.setAttribute('role','group');
  slide.setAttribute('aria-roledescription','слайд');
  slide.setAttribute('aria-label',`${i+1} из ${slides.length}`);
 });
 section.classList.add('project-cases--ready');
 const toolbar=section.querySelector('.project-cases__toolbar');if(toolbar)toolbar.hidden=false;
 pagination.hidden=false;dots[0]?.setAttribute('aria-current','true');
 select.addEventListener('change',()=>show(Number(select.value)));
 section.querySelector('[data-case-prev]')?.addEventListener('click',()=>show(index-1));
 section.querySelector('[data-case-next]')?.addEventListener('click',()=>show(index+1));
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i)));
 trigger.addEventListener('click',()=>menu.hidden?openPicker():closePicker());
 trigger.addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();openPicker();}});
 options.forEach((option,i)=>{
  option.addEventListener('click',()=>{show(i);closePicker(true);});
  option.addEventListener('keydown',event=>{
   let next=i;
   if(event.key==='ArrowDown')next=(i+1)%options.length;
   else if(event.key==='ArrowUp')next=(i-1+options.length)%options.length;
   else if(event.key==='Home')next=0;
   else if(event.key==='End')next=options.length-1;
   else if(event.key==='Escape'){event.preventDefault();closePicker(true);return;}
   else return;
   event.preventDefault();options[next].focus();
  });
 });
 document.addEventListener('click',event=>{if(!picker.contains(event.target))closePicker();});
 picker.addEventListener('focusout',event=>{if(!picker.contains(event.relatedTarget))closePicker();});
 viewport.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse'||event.target.closest('a,button,summary,select,input'))return;
  pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
 },{passive:true});
 viewport.addEventListener('pointerup',event=>{
  if(!pointer||event.pointerId!==pointer.id)return;
  const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;pointer=null;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1));
 },{passive:true});
 viewport.addEventListener('pointercancel',()=>pointer=null,{passive:true});
 section.querySelectorAll('.project-case__details').forEach(details=>{
  const summary=details.querySelector('summary'),content=details.querySelector('.project-case__details-content');
  let animation=null,expanded=details.open;
  summary.addEventListener('click',event=>{
   if(reduced.matches)return;
   event.preventDefault();
   const from=details.open?content.getBoundingClientRect().height:0;
   animation?.cancel();expanded=!expanded;details.open=true;
   const to=expanded?content.scrollHeight:0;
   animation=content.animate([{height:`${from}px`,opacity:from?1:0},{height:`${to}px`,opacity:expanded?1:0}],{duration:500,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
   animation.finished.then(()=>{details.open=expanded;animation.cancel();animation=null;}).catch(()=>{});
  });
 });
 reduced.addEventListener('change',()=>{transition?.cancel();heightTransition?.cancel();});
}
document.addEventListener('sections:loaded',initProjectCases);
document.addEventListener('DOMContentLoaded',initProjectCases);
if(document.readyState!=='loading')initProjectCases();
