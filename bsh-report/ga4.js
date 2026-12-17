// Saved GA4 daily sessions for AI assistants, copied from the Rank Dough performance dashboard on 17 Dec 2026.
const Ga4=(()=>{
 const AI={start:'2026-06-11',v:'8,5,8,17,14,24,20,12,20,9,12,17,18,20,55,14,10,8,35,11,15,21,8,14,14,11,22,17,31,44,24,75,28,21,22,22,54,51,44,26,21,24,19,15,19,17,41,29,21,19,10,18,14,26,22,23,20,18,24,23,28,24,28,46,45,32,45,52,55,39,46,33,32,37,65,52,44,36,51,33,34,25,42,50,37,31,87,23,38,31,65,39,24,24,24,29,49,21,31,19,19,15,17,14,12,11,12,7,12,11,11,14,8,25,16,8,12,6,14,4,14,13,9,5,3,1,15,5,22,4,12,8,9,35,34,5,3,3,7,5,147,125,5,7,17,9,161,129,6,6,35,13,13,42,36,40,76,27,124,31,31,31,28,29,17,46,38,42,117,43,12,40,235,178,39,507,45,56,64,79,91,94,298,28,63,55,238'.split(',').map(Number)};
 const SRC={start:'2026-09-06',rows:{
  'ChatGPT':'24,37,17,76,32,23,22,30,22,35,21,39,23,14,16,14,9,9,9,9,7,12,9,10,11,5,26,15,8,10,2,10,2,13,13,4,3,1,1,7,5,21,3,10,6,8,4,27,1,1,0,6,2,10,10,5,4,23,7,13,21,6,10,35,15,13,39,25,27,40,30,145,35,38,34,57,33,19,45,38,34,251,52,13,28,225,154,38,170,63,64,78,90,88,89,141,26,63,20,99',
  'Gemini':'5,3,9,2,5,1,5,2,6,20,3,3,0,5,2,2,3,0,2,0,0,0,0,0,0,1,0,0,1,1,6,3,0,7,0,4,2,2,0,10,0,1,1,3,2,1,33,9,4,2,3,2,3,0,5,0,3,0,2,0,8,0,0,1,0,2,4,11,15,37,1,3,1,1,1,0,2,0,2,3,8,2,1,1,13,27,196,3,1947,17,0,0,8,7,1,82,1,2,72,95',
  'Claude':'0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,330,216,0,0,2,0,255,156,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0',
  'Perplexity':'1,0,4,0,2,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,32,0,2,1,12,2,13,137,2,1,1,0'}};
 for(const k in SRC.rows)SRC.rows[k]=SRC.rows[k].split(',').map(Number);
 const day=(s,i)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+i);return d};
 const fmt=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const short=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const n=v=>v.toLocaleString('en-GB');
 let span='all';
 function mount(el){
  const all=AI.v.map((v,i)=>({d:day(AI.start,i),v})),rows=span==='all'?all:all.slice(-span),w=Math.max(320,el.clientWidth||680),h=230;
  const max=Math.max(...rows.map(r=>r.v)),step=[10,20,25,50,100,150,200,250,500].find(s=>s*4>=max)||Math.ceil(max/4),top=step*4;
  const x0=36,x1=w-8,gap=12,y0=10,y1=h-26,x=i=>x0+gap+(x1-x0-2*gap)*i/(rows.length-1),y=v=>y0+(y1-y0)*(top-v)/top;
  let g='';for(let i=0;i<=4;i++){const ty=y(i*step);g+=`<path d="M${x0} ${ty}H${x1}" stroke="#e6ebeb" stroke-dasharray="3 3"/><text x="${x0-8}" y="${ty+4}" text-anchor="end">${i*step}</text>`}
  const nx=w<460?4:6;for(let i=0;i<nx;i++){const ix=Math.round(i*(rows.length-1)/(nx-1));g+=`<text x="${x(ix)}" y="${h-6}" text-anchor="${!i?'start':i===nx-1?'end':'middle'}">${short(rows[ix].d)}</text>`}
  const line=rows.map((r,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(r.v).toFixed(1)).join('');
  const total=rows.reduce((s,r)=>s+r.v,0),peak=rows.reduce((a,r)=>r.v>a.v?r:a);
  const from=rows[0].d,srcStart=day(SRC.start,0),off=Math.max(0,Math.round((from-srcStart)/864e5));
  const src=Object.entries(SRC.rows).map(([k,v])=>[k,v.slice(off).reduce((s,x)=>s+x,0)]).sort((a,b)=>b[1]-a[1]),srcAll=src.reduce((s,r)=>s+r[1],0),srcFrom=from>srcStart?from:srcStart;
  el.innerHTML=`<div class="chips g4chips" role="group" aria-label="Chart range">${[[28,'28 days'],[90,'3 months'],['all','Since 11 Jun 2026']].map(([k,l])=>`<button data-g4="${k}" aria-pressed="${String(span)===String(k)}">${l}</button>`).join('')}</div>
  <p class="g4read" id="g4read"><b>${n(total)}</b> sessions · ${fmt(rows[0].d)} to ${fmt(rows.at(-1).d)} · busiest day ${fmt(peak.d)} with ${n(peak.v)}</p>
  <div class="g4chart" id="g4chart"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Daily GA4 sessions from AI assistants">${g}<path d="${line}L${x(rows.length-1)} ${y1}H${x(0)}Z" fill="#9876ce" fill-opacity=".1"/><path d="${line}" fill="none" stroke="#7a59b5" stroke-width="2" stroke-linejoin="round"/><g id="g4cross"></g></svg></div>
  <h3>By AI assistant</h3><div class="overflow"><table><thead><tr><th>Assistant</th><th>Page sessions</th><th>Share</th></tr></thead><tbody>${src.map(([k,v])=>`<tr><td>${k}</td><td>${n(v)}</td><td>${srcAll?(100*v/srcAll).toFixed(1):'0.0'}%</td></tr>`).join('')}</tbody></table></div>
  <p class="g4note">Split covers ${fmt(srcFrom)} to ${fmt(rows.at(-1).d)}. The dashboard has no split by assistant before 6 Sep 2026. It counts a session once for every landing page and assistant pair, so these add up to more than the chart. Use the shares, not the totals. Saved GA4 data to 14 Dec 2026.</p>`;
  el.querySelectorAll('[data-g4]').forEach(b=>b.onclick=()=>{span=b.dataset.g4==='all'?'all':+b.dataset.g4;mount(el)});
  const box=el.querySelector('#g4chart'),cross=el.querySelector('#g4cross'),read=el.querySelector('#g4read'),base=read.innerHTML;
  box.onpointermove=box.onpointerdown=e=>{
   const i=Math.max(0,Math.min(rows.length-1,Math.round((e.clientX-box.getBoundingClientRect().left-x0-gap)*(rows.length-1)/(x1-x0-2*gap)))),r=rows[i];
   cross.innerHTML=`<path d="M${x(i)} ${y0}V${y1}" stroke="#9eb4ad" stroke-dasharray="3 3"/><circle cx="${x(i)}" cy="${y(r.v)}" r="4" fill="#7a59b5" stroke="white" stroke-width="1.6"/>`;
   read.innerHTML=`<b>${n(r.v)}</b> sessions · ${fmt(r.d)}`;
  };
  box.onpointerleave=()=>{cross.innerHTML='';read.innerHTML=base};
 }
 return {mount,AI};
})();
