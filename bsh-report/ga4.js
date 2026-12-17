// GA4 daily session charts. Data comes from window.GA4_SAVED (see ga4data.js).
const Ga4=(()=>{
 const G=window.GA4_SAVED||{end:'',ai:{start:'2026-06-11',v:'0'},srcStart:'2026-09-06',src:{},chStart:'2025-06-08',ch:{}};
 const nums=t=>String(t||'0').split(',').map(Number);
 const AI={start:G.ai.start,v:nums(G.ai.v),colour:'#7a59b5'};
 const SRC={start:G.srcStart,rows:{}};for(const k in G.src)SRC.rows[k]=nums(G.src[k]);
 const COL={'Organic search':'#108369','Direct':'#5578bd','Paid search':'#c98a2b','Other channels':'#7f9397'};
 const CH={'AI assistants':AI};for(const k in G.ch)CH[k]={start:G.chStart,colour:COL[k]||'#7f9397',v:nums(G.ch[k])};
 const LIVE=!!G.live;
 const day=(s,i)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+i);return d};
 const fmt=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const short=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const n=v=>v.toLocaleString('en-GB');
 let span='all';
 function mount(el){
  const name=el.dataset.ch||'AI assistants',S=CH[name]||AI,isAI=S===AI,col=S.colour;
  const all=S.v.map((v,i)=>({d:day(S.start,i),v})),rows=span==='all'?all:all.slice(-span),w=Math.max(320,el.clientWidth||680),h=230;
  const max=Math.max(...rows.map(r=>r.v)),step=[10,20,25,50,100,150,200,250,500,750,1000,1250,1500,2000,2500].find(s=>s*4>=max)||Math.ceil(max/4),top=step*4;
  const x0=40,x1=w-8,gap=12,y0=10,y1=h-26,x=i=>x0+gap+(x1-x0-2*gap)*i/(rows.length-1),y=v=>y0+(y1-y0)*(top-v)/top;
  let g='';for(let i=0;i<=4;i++){const ty=y(i*step);g+=`<path d="M${x0} ${ty}H${x1}" stroke="#e6ebeb" stroke-dasharray="3 3"/><text x="${x0-8}" y="${ty+4}" text-anchor="end">${i*step>=1000?+(i*step/1000).toFixed(1)+'k':i*step}</text>`}
  const nx=w<460?4:6;for(let i=0;i<nx;i++){const ix=Math.round(i*(rows.length-1)/(nx-1));g+=`<text x="${x(ix)}" y="${h-6}" text-anchor="${!i?'start':i===nx-1?'end':'middle'}">${short(rows[ix].d)}</text>`}
  const line=rows.map((r,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(r.v).toFixed(1)).join('');
  const total=rows.reduce((s,r)=>s+r.v,0),peak=rows.reduce((a,r)=>r.v>a.v?r:a);
  const from=rows[0].d,srcStart=day(SRC.start,0),off=Math.max(0,Math.round((from-srcStart)/864e5));
  const src=Object.entries(SRC.rows).map(([k,v])=>[k,v.slice(off).reduce((s,x)=>s+x,0)]).sort((a,b)=>b[1]-a[1]),srcAll=src.reduce((s,r)=>s+r[1],0),srcFrom=from>srcStart?from:srcStart;
  el.innerHTML=`<div class="chips g4chips" role="group" aria-label="Chart range">${[[28,'28 days'],[90,'3 months'],...(isAI?[]:[[365,'12 months']]),['all','Since '+fmt(all[0].d)]].map(([k,l])=>`<button data-g4="${k}" aria-pressed="${String(span)===String(k)}">${l}</button>`).join('')}</div>
  <p class="g4read" id="g4read"><b>${n(total)}</b> sessions · ${fmt(rows[0].d)} to ${fmt(rows.at(-1).d)} · busiest day ${fmt(peak.d)} with ${n(peak.v)}</p>
  <div class="g4chart" id="g4chart"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Daily GA4 sessions, ${name}">${g}<path d="${line}L${x(rows.length-1)} ${y1}H${x(0)}Z" fill="${col}" fill-opacity=".1"/><path d="${line}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/><g id="g4cross"></g></svg></div>
  ${isAI?`  <h3>By AI assistant</h3><div class="overflow"><table><thead><tr><th>Assistant</th><th>Page sessions</th><th>Share</th></tr></thead><tbody>${src.map(([k,v])=>`<tr><td>${k}</td><td>${n(v)}</td><td>${srcAll?(100*v/srcAll).toFixed(1):'0.0'}%</td></tr>`).join('')}</tbody></table></div>
  <p class="g4note">Split covers ${fmt(srcFrom)} to ${fmt(rows.at(-1).d)}. The dashboard has no split by assistant before ${fmt(srcStart)}. It counts a session once for every landing page and assistant pair, so these add up to more than the chart. Use the shares, not the totals. ${LIVE?'Live GA4 data':'Saved GA4 data'} to ${fmt(all.at(-1).d)}.</p>`:`<p class="g4note">${name==='Other channels'?'Other channels groups Cross-network, Paid social, Referral, Unassigned, Organic social, Display, Email and the smaller GA4 channels. ':''}${LIVE?'Live GA4 data':'Saved GA4 data'} to ${fmt(all.at(-1).d)}${LIVE?'':', copied from the performance dashboard'}.</p>`}`;
  el.querySelectorAll('[data-g4]').forEach(b=>b.onclick=()=>{span=b.dataset.g4==='all'?'all':+b.dataset.g4;mount(el)});
  const box=el.querySelector('#g4chart'),cross=el.querySelector('#g4cross'),read=el.querySelector('#g4read'),base=read.innerHTML;
  box.onpointermove=box.onpointerdown=e=>{
   const i=Math.max(0,Math.min(rows.length-1,Math.round((e.clientX-box.getBoundingClientRect().left-x0-gap)*(rows.length-1)/(x1-x0-2*gap)))),r=rows[i];
   cross.innerHTML=`<path d="M${x(i)} ${y0}V${y1}" stroke="#9eb4ad" stroke-dasharray="3 3"/><circle cx="${x(i)}" cy="${y(r.v)}" r="4" fill="${col}" stroke="white" stroke-width="1.6"/>`;
   read.innerHTML=`<b>${n(r.v)}</b> sessions · ${fmt(r.d)}`;
  };
  box.onpointerleave=()=>{cross.innerHTML='';read.innerHTML=base};
 }
 return {mount,AI};
})();
