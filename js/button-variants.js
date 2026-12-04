(() => {
 const selector='.button,.header__cta';
 const photoContexts='.has-photo-zoom,.inner-photo-section,.outcomes,.process,.hero--editorial,.hero-window__end,.hero-atelier,.pano__stage,.plate,.win,.spot';
 const classify=button=>{
  if(button.closest('form,.request-modal,.review-modal')){button.dataset.buttonVariant='form';return;}
  if(button.closest(photoContexts)){button.dataset.buttonVariant='dark';return;}
  let node=button.parentElement;
  while(node){
   const color=getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
   if(color&&color.length>=3&&Number(color[3]??1)>.45){
    const [r,g,b]=color.map(Number);
    button.dataset.buttonVariant=(.2126*r+.7152*g+.0722*b)<135?'dark':'light';
    return;
   }
   node=node.parentElement;
  }
  button.dataset.buttonVariant='light';
 };
 const scan=root=>{
  if(root.nodeType!==1&&root!==document)return;
  if(root.matches?.(selector))classify(root);
  root.querySelectorAll(selector).forEach(classify);
 };
 const start=()=>{
  scan(document);
  const pending=new Set();let frame=0;
  // Hero variants and modal forms are inserted after the shared sections load.
  new MutationObserver(records=>{
   records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)pending.add(node);}));
   if(!frame&&pending.size)frame=requestAnimationFrame(()=>{frame=0;pending.forEach(scan);pending.clear();});
  }).observe(document.body,{childList:true,subtree:true});
 };
 document.addEventListener('sections:loaded',()=>scan(document));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
