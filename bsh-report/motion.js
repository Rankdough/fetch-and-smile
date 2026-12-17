// Small motion helpers: first-load entrance and number tweens on the cards.
(()=>{
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.body.classList.add('boot');
 setTimeout(()=>document.body.classList.remove('boot'),1200);
 const cards=document.getElementById('cards');if(!cards||calm)return;
 const seen={};
 const parse=t=>{const m=t.match(/^([^\d]*)([\d,]+(?:\.(\d+))?)(.*)$/);return m?{pre:m[1],n:+m[2].replace(/,/g,''),dec:(m[3]||'').length,post:m[4]}:null};
 const run=()=>cards.querySelectorAll('.kpi').forEach(c=>{
  const el=c.querySelector('.val strong');if(!el)return;
  const id=c.dataset.kpi+'|'+c.dataset.key,text=el.textContent,was=seen[id];seen[id]=text;
  const a=was&&parse(was),b=parse(text);
  if(!a||!b||was===text||a.post!==b.post||a.pre!==b.pre)return;
  const t0=performance.now(),ms=450;
  const step=now=>{
   if(!el.isConnected)return;
   const p=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-p,4),v=a.n+(b.n-a.n)*e;
   el.textContent=p<1?b.pre+v.toLocaleString('en-GB',{minimumFractionDigits:b.dec,maximumFractionDigits:b.dec})+b.post:text;
   if(p<1)requestAnimationFrame(step);
  };requestAnimationFrame(step);
 });
 let busy=false;
 new MutationObserver(()=>{if(busy)return;busy=true;run();queueMicrotask(()=>busy=false)}).observe(cards,{childList:true});
})();
