/* Problems lead the closed panels; expanded panels emphasize the outcome. */
(() => {
 const section=document.querySelector('.situation-lab');
 if(!section)return;
 const source=section.querySelector('[data-situation-source]');
 const clean=node=>node.textContent.replace(/\s+/g,' ').trim();
 const outcomes=['Понятная воронка продаж','Понятные роли в команде','Делегирование с контролем'];
 const cases=[...source.querySelectorAll('details')].map((item,i)=>({
  problem:clean(item.querySelector('h3')),outcome:outcomes[i],category:clean(item.querySelector('.inner-scenario__tag')),
  steps:[...item.querySelectorAll('.inner-case-flow article')].map(article=>clean(article.lastElementChild)),
  note:clean(item.querySelector('.inner-scenario__note')),href:item.querySelector('.button').getAttribute('href')
 }));
 if(cases.length!==3)return;
 const escape=value=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const host=document.createElement('div');host.className='situation-preview';
 const status=document.createElement('p');status.className='situation-sr';status.setAttribute('role','status');
 source.before(host,status);
 let selected=-1;
 function render(){
  host.innerHTML=`<div class="situation-panorama">${cases.map((item,i)=>{
   const active=i===selected;
   return `<article class="situation-fold ${active?'is-active':''}">
    <button type="button" class="situation-fold-trigger" data-situation-case="${i}" aria-expanded="${active}" aria-controls="situation-detail-${i}" aria-labelledby="situation-problem-${i}">
     <span class="situation-category">${escape(item.category)}</span>
     <span class="situation-problem-label">Сейчас</span>
     <span class="situation-problem-title" id="situation-problem-${i}">${escape(item.problem)}</span>
     <span class="situation-fold-action">${active?'Разбор ситуации':'Посмотреть разбор'}<span aria-hidden="true">${active?'−':'+'}</span></span>
    </button>
    <div class="situation-content-reveal" id="situation-detail-${i}" aria-hidden="${!active}" ${active?'':'inert'}>
     <div class="situation-fold-content"><div class="situation-fold-content-inner">
     <div class="situation-after"><h3>Результат</h3><p class="situation-result-title">${escape(item.outcome)}</p><p>${escape(item.steps[2])}</p></div>
     <div class="situation-before"><h3>Контекст</h3><p>${escape(item.steps[0])}</p></div>
     <div class="situation-method"><h3>Что делаем</h3><p>${escape(item.steps[1])}</p></div>
     <a class="button situation-contact" href="${escape(item.href)}">Обсудить задачу</a>
     </div></div>
    </div>
   </article>`;
  }).join('')}</div>`;
 }
 host.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-situation-case]');
  if(!trigger)return;
  selected=Number(trigger.dataset.situationCase)===selected?-1:Number(trigger.dataset.situationCase);
  host.querySelectorAll('.situation-fold').forEach((panel,index)=>{
   const active=index===selected;
   panel.classList.toggle('is-active',active);
   panel.querySelector('.situation-fold-trigger').setAttribute('aria-expanded',String(active));
   const content=panel.querySelector('.situation-content-reveal');
   content.inert=!active;
   content.setAttribute('aria-hidden',String(!active));
   const action=panel.querySelector('.situation-fold-action');
   action.firstChild.nodeValue=active?'Разбор ситуации':'Посмотреть разбор';
   action.querySelector('span').textContent=active?'−':'+';
  });
  status.textContent=selected<0?'Разбор закрыт. Выберите ситуацию.':`${cases[selected].outcome}. Открыт разбор ситуации.`;
 });
 render();source.hidden=true;
})();
