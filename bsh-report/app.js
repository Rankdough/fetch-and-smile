'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7h.01',
 download:'M4 16v4h16v-4M12 3v12M7 10l5 5 5-5',down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4M17 3v4M3 10h18',
 compare:'M3 8h17l-4-4M21 16H4l4 4',close:'M5 5l14 14M19 5 5 19',pin:'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.800-7 11-7 11ZM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',expand:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
 clicks:'m8 8 13 5-5 2 5 5-1 1-5-5-2 5zM8 2v2M2 8h2M3 3l2 2M4 13l1-1M12 5l2-2',
 noBlog:'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
 blog:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h6',
 rank:'M3 20h18M6 16v-4m6 4V8m6 8V4',spark:'M10 3c-1 6-3 8-8 9 5 1 7 3 8 9 1-6 3-8 8-9-5-1-7-3-8-9ZM19 2v6m-3-3h6',
 up:'M4 19 19 4M6 4h13v13',loss:'M4 5 19 20M6 20h13V7',
 home:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',city:'M3 21V9l7-3v15M10 21V3l10 3v15M2 21h20M14 9h2m-2 4h2m-2 4h2',
 uni:'m2 8 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-3v7',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 prop:'M3 21V4h12v17M15 10h6v11H2M7 8h1m3 0h.1M7 12h1m3 0h.1M8 21v-5h3v5',
 file:'M4 3h16v18H4zM4 9h16M4 15h16M10 9v12',
 print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z'
};
const svg=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
const icon=n=>'<i>'+svg(n)+'</i>';
document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
const labels={all:'All pages',noBlog:'Without blog',blog:'Blog only'}, typeNames={Property:'Properties',Area:'Areas','Property & area':'Properties & areas',City:'Cities',Blog:'Blog',University:'Universities',Homepage:'Homepage',Country:'Countries',Other:'Other pages'};
const typeIcons={Property:'prop',Area:'pin','Property & area':'prop',City:'city',Blog:'blog',University:'uni',Homepage:'home',Country:'globe',Other:'noBlog'};
const count=n=>n==null?'N/A':Math.round(n).toLocaleString('en-GB');
const dec=(n,k=1)=>n==null?'N/A':n.toLocaleString('en-GB',{minimumFractionDigits:k,maximumFractionDigits:k});
const compact=n=>n==null?'N/A':n>=1000000?dec(n/1000000,2)+'m':n>=1000?dec(n/1000)+'k':count(n);
const sum=a=>a.reduce((s,n)=>s+n,0);
const delta=(a,b)=>a==null||b==null||!b?null:100*(a-b)/b;
const signed=(a,s=count)=>a==null?'N/A':(a>0?'+':a<0?'−':'')+s(Math.abs(a));
const tone=d=>d>0?'up':d<0?'loss':'muted';
const diffpct=(a,b)=>b?signed(delta(a,b),v=>dec(v)+'%'):a?'New':'0%';
const pct=(a,b)=>b?dec(100*a/b,2)+'%':'N/A';
const tag=(d,unit='%',k=1)=>d==null?'<span class="badge">N/A</span>':`<span class="badge ${tone(d)}">${d?svg(tone(d)):''}${dec(Math.abs(d),k)}${unit}</span>`;
const datestr=(iso,year=true)=>new Date(iso+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:year?'numeric':undefined,timeZone:'UTC'});
const period=r=>datestr(r.start,false)+' - '+datestr(r.end);
const fmt=(n,key)=>n==null?'N/A':key==='position'?dec(n):key==='ctr'?dec(n,2)+'%':count(n);
const pickTypes={City:'Cities',University:'Universities',Property:'Properties',Area:'Areas',Homepage:'Homepage',Country:'Countries',Other:'Other pages'};
for(const n in DATA)for(const k in DATA[n])for(const list of [DATA[n][k].movers,DATA[n][k].aiMovers])for(const r of list||[])if(r[1]==='Property & area')r[1]=Live.classify(r[0]);
const langs={ja:'Japanese',tr:'Turkish'};
// A picked set of page types and languages is one scope, written 'x:Type,Type;lang,lang'.
const picked=s=>{if(typeof s!=='string'||!s.startsWith('x:'))return null;const [t,l]=s.slice(2).split(';');return {types:t?t.split(','):[],langs:l?l.split(','):[]}};
const pickKey=p=>p.types.length||p.langs.length?'x:'+Object.keys(pickTypes).filter(k=>p.types.includes(k)).join(',')+';'+Object.keys(langs).filter(k=>p.langs.includes(k)).join(','):'all';
const pickName=s=>{const p=picked(s);return p?[p.types.map(k=>pickTypes[k]).join(' + '),p.langs.map(k=>langs[k]).join(' + ')].filter(Boolean).join(', '):labels[s]};
const inLang=(path,l)=>path==='/'+l||path.startsWith('/'+l+'/')||path.startsWith('/'+l+'?');
const spans=[['period','Selected period'],['3','3 months'],['6','6 months'],['16','16 months']];
const state={span:'16',n:28,cmp:'yoy',scope:'all',metric:'clicks',dir:1,type:'all',page:0};
let now,old,prior,aiNow,aiOld,graphData,gaData,reportPeriod,live=false;
function daily(r,scope){
 const d=r.days,ai=d[{all:'aiAll',blog:'aiBlog',noBlog:'aiNoBlog'}[scope]]||[];
 return d[scope].map(([date,c,i,p],ix)=>{
  const net=scope==='noBlog';
  return {date,clicks:net?d.all[ix][1]-d.blog[ix][1]:c,impressions:i,position:p,ctr:100*c/i,
    ai:!ai.length?null:net?d.aiAll[ix][1]-d.aiBlog[ix][1]:ai[ix][1],aiImpressions:ai[ix]?.[2]??null,filtered:c};
 });
}
function total(r,scope='all'){
 const a=daily(r,scope),v=key=>sum(a.map(t=>t[key])),imp=v('impressions');
 return {clicks:v('clicks'),impressions:imp,position:sum(a.map(t=>t.impressions*t.position))/imp,ctr:100*v('filtered')/imp,ai:a[0].ai==null?null:v('ai'),aiImpressions:a[0].ai==null?null:v('aiImpressions')};
}
function curve(a){
 if(a.length<2)return '';
 let s='M'+a[0].join(' ');
 for(let i=1;i<a.length;i++){
  const p=a[i-1],q=a[i],b=a[i-2]||p,e=a[i+1]||q,t=.14;
  const bound=y=>Math.max(Math.min(p[1],q[1]),Math.min(y,Math.max(p[1],q[1])));
  s+=`C${p[0]+(q[0]-b[0])*t} ${bound(p[1]+(q[1]-b[1])*t)} ${q[0]-(e[0]-p[0])*t} ${bound(q[1]-(e[1]-p[1])*t)} ${q[0]} ${q[1]}`;
 }
 return s;
}
function spark(scope,key,active,good){
 const v=daily(key==='ai'?aiNow:now,scope).map(d=>d[key]*(key==='position'?-1:1)),high=Math.max(...v),low=Math.min(...v);
 const line=curve(v.map((y,i)=>[100*i/(v.length-1),32-27*(y-low)/(high-low||1)]));
 const colour=active?'#90ebcd':good?'#109771':'#d56b60',id='spark'+scope+key;
 return `<svg aria-hidden="true" viewBox="0 0 100 40" preserveAspectRatio="none"><defs><linearGradient id="${id}" x2="0" y2="100%"><stop stop-color="${colour}" stop-opacity=".23"/><stop offset="1" stop-color="${colour}" stop-opacity=".01"/></linearGradient></defs><path d="${line}L100 40H0Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${colour}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function renderCards(){
 const shift=s=>total(now,s).clicks-total(old,s).clicks;
 const verb=x=>x<0?'lost':x>0?'gained':'held steady at';
 $('story').innerHTML=`The blog ${verb(shift('blog'))} <b>${count(Math.abs(shift('blog')))}</b> Google clicks. The rest of the site ${verb(shift('noBlog'))} <b>${count(Math.abs(shift('noBlog')))}</b>.`;
 const share=(scope,key)=>{
  if(key!=='clicks'||scope==='all')return '';
  const x=100*total(now,scope).clicks/total(now).clicks,y=100*total(old,scope).clicks/total(old).clicks;
  return `<span class="share"><b>${dec(x)}%</b> of all Google clicks${isFinite(y)?`, was ${dec(y)}%`:''}</span>`;
 };
 $('cards').innerHTML=[['all','clicks','Google clicks','clicks'],['noBlog','clicks','Without blog','noBlog'],['blog','clicks','Blog only','blog'],['all','ai','Google AI clicks','spark']].map(([scope,key,title,ic])=>{
  const ai=key==='ai',a=total(ai?aiNow:now,scope)[key],b=total(ai?aiOld:old,scope)[key],rank=false,change=delta(a,b);
  if(ai&&b==null)return `<button class="box kpi" data-kpi="${scope}" data-key="${key}" aria-pressed="${state.metric===key&&state.scope===scope}" aria-label="${title}, ${fmt(a,key)}. Show chart"><span class="iconlabel">${icon(ic)}${title}</span><span class="val"><strong>${fmt(a,key)}</strong></span><span class="base">No earlier AI data${live?' · saved to 12 Dec':''}</span></button>`;
  const on=state.metric===key&&state.scope===scope;
  return `<button class="box kpi" data-kpi="${scope}" data-key="${key}" aria-pressed="${on}" aria-label="${title}, ${fmt(a,key)}, ${change<0?'down':'up'} ${dec(Math.abs(change))} ${rank?'places':'per cent'} vs ${fmt(b,key)}. Show chart"><span class="iconlabel">${icon(ic)}${title}</span><span class="val"><strong>${fmt(a,key)}</strong></span><span class="base">${tag(change,rank?' places':'%')} <span title="${fmt(b,key)}">${state.cmp==='yoy'?'vs last year':'vs previous period'}</span>${ai&&live?' · saved to 12 Dec':''}</span>${share(scope,key)}</button>`;
 }).join('');
}
function trend(){
 const key=state.metric,isAI=key.startsWith('ai');
 if(isAI&&picked(state.scope))state.scope=state.type='all';
 const s=state.scope;
 $('metric').value=key;
 $('metric').style.width=({clicks:153,impressions:155,position:154,ctr:193,ai:180,aiImpressions:184}[key])+'px';
 document.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===s)));
 const sel=picked(s)||{types:[],langs:[]};
 document.querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-checked',String(sel.types.includes(b.dataset.pick)||sel.langs.includes(b.dataset.pick))));
 if($('ddlabel')){$('ddlabel').textContent=picked(s)?pickName(s):'All page types and languages';$('ddbtn').classList.toggle('on',!!picked(s))}
 const N=isAI?aiNow:now,O=isAI?aiOld:old,curr=daily(N,s),comp=daily(O,s),a=total(N,s),b=total(O,s),unavailable=b[key]===null;
 const aiA=picked(s)?a:total(aiNow,s),aiB=picked(s)?b:total(aiOld,s);
 $('legend').innerHTML=`<span>${period(N)}</span>`+(unavailable?'No AI data for this comparison':`<span>${period(O)}</span>`)+(key==='position'?'<small>Closer to 1 is better</small>':'')+(isAI&&live?'<small>Saved Search Console data to 12 Dec 2026</small>':'');
 graphData={key,curr,comp:unavailable?[]:comp};
 document.querySelectorAll('[data-span]').forEach(b=>{b.disabled=!live&&!isAI&&b.dataset.span!=='period';b.title=b.disabled?'Live data only':'';b.setAttribute('aria-pressed',String(b.dataset.span===(live||isAI?state.span:'period')))});
 if(isAI&&state.span!=='period'){
  const k={all:'aiAll',blog:'aiBlog',noBlog:'aiNoBlog'}[s],h=DATA[84],all=h.prev.days[k].concat(h.curr.days[k]);
  const from=new Date(h.curr.end+'T00:00:00Z');from.setUTCMonth(from.getUTCMonth()-(+state.span));
  const days=all.filter(r=>r[0]>from.toISOString().slice(0,10)).map(([date,c,i])=>({date,ai:c,aiImpressions:i}));
  graphData={key,curr:days,comp:[]};
  $('legend').innerHTML=`<span>${datestr(days[0].date)} - ${datestr(days.at(-1).date)}</span><small>Daily · saved AI data starts ${datestr(all[0][0])} · numbers below cover ${period(N)}</small>`;
 }
 if(live&&state.span!=='period'&&!isAI){
  const rows=Live.long(state.span,s);
  if(rows){
   const days=rows.filter(r=>r[2]).map(([date,c,i,p])=>({date,clicks:c,impressions:i,position:p,ctr:100*c/i}));
   if(days.length>1){
    graphData={key,curr:days,comp:[],long:state.span==='16'};
    $('legend').innerHTML=`<span>${datestr(days[0].date)} - ${datestr(days.at(-1).date)}</span><small>Daily · numbers below cover ${period(now)}</small>`;
   }
  }else Live.loadLong(state.span,s).then(ok=>{if(ok&&state.scope===s)trend()});
 }
 const keys=picked(s)&&!isAI?['clicks','impressions','ctr']:key==='clicks'?['impressions','ctr','ai']:key==='position'?['clicks','impressions','position']:key==='impressions'?['clicks','impressions','ctr']:key==='ctr'?['clicks','impressions','ctr']:['clicks','ai','aiImpressions'];
 const A0=a,B0=b;
 $('extra').innerHTML=keys.map(k=>{
  const name={clicks:'Clicks',impressions:'Impressions',ctr:'Avg. CTR',ai:'Google AI clicks',position:'Avg. position',aiImpressions:'AI impressions'}[k];
  const [a,b]=k.startsWith('ai')?[aiA,aiB]:[A0,B0];
  const d0=k==='position'?b[k]-a[k]:k==='ctr'?(b.impressions?a[k]-b[k]:null):delta(a[k],b[k]),d=d0==null||isNaN(d0)?null:d0;
  const diff=a.ai==null&&k.startsWith('ai')?'Not available':d==null&&!k.startsWith('ai')?(a[k]?'New':'No data'):d==null?dec(100*a.ai/a.clicks)+'% of clicks':signed(d,x=>dec(x,k==='ctr'?2:1))+(k==='position'?' places':k==='ctr'?' pp':'%');
  const metric=k;
  const tip=(s==='noBlog'&&k==='ctr')?'CTR uses '+count(daily(now,s).reduce((s,v)=>s+v.filtered,0))+' clicks from the direct page filter. See Data sources.':(name+' · '+fmt(a[k],k)+' vs '+fmt(b[k],k));
  return `<button data-sub="${metric}" aria-pressed="${key===metric}" title="${tip}"><span>${k==='ai'?icon('spark'):''}${name}</span><b>${k.toLowerCase().includes('impressions')?compact(a[k]):fmt(a[k],k)}</b>${d==null&&k==='aiImpressions'?'':`<small class="${tone(d)}">${diff}</small>`}</button>`;
 }).join('');
 if($('picktotal'))$('picktotal').innerHTML=picked(s)&&!isAI?`Totals for <b>${pickName(s)}</b> · ${period(now)} · ${state.cmp==='yoy'?'vs last year':'vs previous period'}`:'';
 graphFresh=true;
 drawGraph();
}
let graphFresh=false;
function drawGraph(){
 if(!graphData)return;
 const {key,curr,comp}=graphData,el=$('graph'),w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 const vals=curr.concat(comp).map(d=>d[key]),rev=key==='position',low=Math.min(...vals),high=Math.max(...vals);
 const floor=rev?Math.max(1,low-(high-low)*.13):Math.max(0,low-(high-low)*.25);
 const raw=(high-floor)/4,mag=Math.pow(10,Math.floor(Math.log10(raw||1)));
 const step=([1,1.25,1.5,2,2.5,3,4,5,6,7.5,8,10].find(v=>v*mag>=raw)||10)*mag;
 const bottom=rev?Math.max(1,Math.floor(floor/step)*step):Math.floor(floor/step)*step;
 const end=bottom+step*Math.max(3,Math.ceil((high-bottom)/step));
 const x0=key==='ctr'?49:key.toLowerCase().includes('impressions')?46:34,x1=w-8,y0=11,y1=h-29;
 const gap=w<500?8:18,xa=x0+gap,xb=x1-gap;
 const x=i=>xa+(xb-xa)*i/(curr.length-1);
 const y=v=>y0+(y1-y0)*(rev?(v-bottom):(end-v))/(end-bottom);
 const points=data=>data.map((d,i)=>[x(i),y(d[key])]);
 const path=curve(points(curr));let content='';
 for(let i=0;i<=Math.round((end-bottom)/step);i++){
  const v=bottom+i*step,ty=y(v);
  const label=key==='ctr'?dec(v,2)+'%':v>=1000?+(v/1000).toFixed(1)+'k':+v.toFixed(2);
  content+=`<path d="M${x0} ${ty}H${x1}" stroke="#e6ebeb" stroke-dasharray="3 3"/><text x="${x0-9}" y="${ty+4}" text-anchor="end">${label}</text>`;
 }
 const nx=Math.min(curr.length,w<410?4:w<500?5:7);
 for(let i=0;i<nx;i++){
  const idx=Math.round(i*(curr.length-1)/(nx-1));
  content+=`<text x="${x(idx)}" y="${h-5}" text-anchor="${!i?'start':i===nx-1?'end':'middle'}">${graphData.long?new Date(curr[idx].date+'T00:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'}):datestr(curr[idx].date,false)}</text>`;
 }
 if(graphFresh){graphFresh=false;el.classList.remove('draw');void el.offsetWidth;el.classList.add('draw')}
 el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="area" x2="0" y2="100%"><stop stop-color="#059974" stop-opacity=".17"/><stop offset="1" stop-color="#059974" stop-opacity=".015"/></linearGradient></defs>${content}<path d="${path}L${xb} ${y1}H${xa}Z" fill="url(#area)"/>${comp.length?`<path d="${curve(points(comp))}" stroke="#97a6bc" stroke-width="2.1" stroke-dasharray="5 6" stroke-linecap="round" fill="none"/>`:''}<path d="${path}" stroke="#078365" stroke-width="2.65" fill="none" stroke-linecap="round"/><circle cx="${xb}" cy="${y(curr.at(-1)[key])}" r="4" fill="#078365" stroke="white" stroke-width="1.6"/><g id="cross"></g></svg><div class="tip" id="tip" hidden aria-live="polite"></div>`;
 let idx=curr.length-1;
 function show(i){
  idx=Math.max(0,Math.min(curr.length-1,i));
  const arr=[curr[idx],comp[idx]].filter(Boolean),xx=x(idx);
  $('cross').innerHTML=`<path d="M${xx} ${y0}V${y1}" stroke="#9eb4ad" stroke-dasharray="3 3"/>`+arr.map((r,j)=>`<circle cx="${xx}" cy="${y(r[key])}" r="4.3" stroke="white" stroke-width="1.7" fill="${j?'#8296b1':'#078365'}"/>`).join('');
  const tip=$('tip');tip.hidden=false;
  tip.innerHTML=arr.map(r=>`<div>${datestr(r.date)}<b>${fmt(r[key],key)}</b></div>`).join('');
  tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,xx>w*.5?xx-tip.offsetWidth-12:xx+12))+'px';tip.style.top='8px';
 }
 const hide=()=>{$('cross').innerHTML='';$('tip').hidden=true};
 el.onpointermove=el.onpointerdown=e=>show(Math.round((e.clientX-el.getBoundingClientRect().left-xa)*(curr.length-1)/(xb-xa)));
 el.onpointerleave=el.onblur=hide;el.onfocus=()=>{if(el.matches(':focus-visible'))show(idx)};
 el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(idx+(e.key==='ArrowRight'?1:-1))}else if(e.key==='Escape')hide()};
}
const channels=['Organic Search','Direct','Paid Search','AI Assistant','Cross-network','Unassigned','Referral','Organic Social','Display','Email','Organic Video','Organic Shopping','Paid Social','Paid Other','Paid Video'];
// GA4 channel counts as displayed by the RankDough report. Values shown in thousands are rounded.
const ga={
 7:{yoyRate:[473.2,1183.1,158550,null,37925,466.2,-37.6,2260,null,null,-100,-100],prevRate:[-8.2,-49.8,1502.5,-34.8,555.6,-29.5,-75.3,-40.4,3400],curr:[13000,3300,3200,717,1500,385,108,118,175,0,0,0,0,0,0],prev:[14200,6600,198,1100,232,546,438,198,5,0,0,0,0,0,0],yoy:[2300,260,2,null,4,68,173,5,0,0,1,1,0,0,0],aiChange:-34.8},
 28:{yoyRate:[346.8,1263.7,48657.1,null,3804.3,456.9,47.6,845.2,null,-20,-100,-100],prevRate:[45.6,190.2,3455.2,145.3,1770.8,112.9,292.7,196.3,null,-45.5,-100],curr:[44400,14900,3400,2400,1800,1700,856,397,180,12,0,0,0,0,0],prev:[30500,5100,96,992,96,782,218,134,0,22,6,0,0,0,0],yoy:[9900,1100,7,null,46,299,580,42,0,15,3,5,0,0,0],aiChange:145.3},
 84:{yoyRate:[222.7,652.1,13075.4,null,-42.6,145.3,-11.1,382.6,null,-40.4,16.7,-15.4,-100,1200],prevRate:[29.9,-1,-91.1,43.6,-95.4,117,36.9,-34.6,-93.3,41.7,-56.3,-94,-100,-94.9,-100],curr:[100900,24100,7500,3700,4600,2900,1600,719,180,34,7,11,0,13,0],prev:[77700,24400,84300,2600,100800,1300,1100,1100,2700,24,16,183,47,255,19],yoy:[31300,3200,57,null,8100,1200,1700,149,0,57,6,13,113,1,0],aiChange:43.6}
};
function renderChannels(){
 gaData=ga[state.n];
 const a=gaData.curr,b=gaData[state.cmp],all=sum(a),then=sum(b);
 const vals=[...a.slice(0,4),sum(a.slice(4))],was=[...b.slice(0,4),sum(b.slice(4))],colours=['#108369','#7093d2','#e1aa54','#9876ce','#bbcacd'];
 $('channels').innerHTML=`<div class="gaheadline"><strong class="big">≈${compact(all)}</strong>${tag(delta(all,then),'%',0)}</div><span class="meta">GA4 sessions ${state.cmp==='yoy'?'vs last year':'vs previous period'}, ≈${compact(then)}${live?' · saved to 12 Dec':''} ${state.cmp==='yoy'?'<button class="verify" data-dialog="tracking" aria-label="Check tracking" title="Check tracking">'+icon('info')+'Check tracking</button>':''}</span>
 <div class="stack" aria-hidden="true">${vals.map((v,i)=>`<i style="flex:${v};background:${colours[i]}"></i>`).join('')}</div>
 ${['Organic search','Direct','Paid search','AI assistants','Other channels'].map((l,i)=>`<div class="gaitem"><i class="dot" style="background:${colours[i]}"></i>${i===3?`<button data-dialog="ai">${l}${icon('info')}</button>`:`<button data-dialog="ga:${l}" title="See the daily chart">${l}</button>`}<b>${compact(vals[i])}</b><em class="${was[i]?tone(vals[i]-was[i]):'muted'}" title="${was[i]?'≈'+compact(was[i])+(state.cmp==='yoy'?' last year':' in the previous period'):'Not reported in the comparison period'}">${was[i]?signed(delta(vals[i],was[i]),v=>count(v)+'%'):vals[i]?'New':'0%'}</em><span>${dec(100*vals[i]/all)}%</span></div>`).join('')}`;
 $('aisub').textContent=(total(now).ai==null?'Google AI clicks in snapshot only':count(total(now).ai)+' Google AI clicks')+' · '+compact(a[3])+' AI assistant sessions';
 $('querysub').textContent='Compare clicks for '+old.queries.length+' search terms';
}


function flag(name){
 const f={
 'United Kingdom':'<rect width="30" height="20" fill="#204076"/><path d="M0 0L30 20M0 20L30 0" stroke="white" stroke-width="5"/><path d="M0 0L30 20M0 20L30 0" stroke="#c82d42" stroke-width="2"/><path d="M0 10H30M15 0V20" stroke="white" stroke-width="7"/><path d="M0 10H30M15 0V20" stroke="#c82d42" stroke-width="4"/>',
 India:'<path fill="#f79537" d="M0 0H30V6.67H0z"/><path fill="#198443" d="M0 13.33H30V20H0z"/><circle cx="15" cy="10" r="2.55" stroke="#154578" fill="none"/><circle cx="15" cy="10" r="1" fill="#154578"/>',
 Japan:'<circle cx="15" cy="10" r="6" fill="#c31f43"/>',
 Turkey:'<rect width="30" height="20" fill="#de2437"/><circle cx="12" cy="10" r="5" fill="#fff"/><circle cx="13.35" cy="10" r="4" fill="#de2437"/><path d="m18 7 .8 2.2h2.5l-2 1.4.75 2.2-2-1.4-2 1.4.8-2.2-2-1.4h2.4z" fill="#fff"/>',
 'United States':'<path stroke="#b42538" stroke-width="1.55" d="M0 .8H30M0 3.85H30M0 6.92H30M0 10H30M0 13.08H30M0 16.15H30M0 19.2H30"/><rect width="13" height="10.75" fill="#324573"/><path stroke="white" stroke-dasharray="1 1.8" d="M.6 2h12M.6 5h12M.6 8h12"/>',
 Pakistan:'<path fill="#016448" d="M7 0H30V20H7Z"/><circle cx="18" cy="10" r="6" fill="white"/><circle cx="20" cy="8" r="5.4" fill="#016448"/><circle cx="21" cy="7" r="1.5" fill="white"/>',
 Australia:'<rect width="30" height="20" fill="#1e3d78"/><path stroke="white" stroke-width="2" d="M0 0l14 9M0 9L14 0M0 4H14M7 0V9"/><path stroke="#ec4052" stroke-width="1.4" d="M0 4H14M7 0V9"/><path stroke="white" stroke-width="2" d="M20 9h2M23 4h2M23 16h2M27 8h2M5 15h3"/>',
 Nigeria:'<path fill="#05835d" d="M0 0H10V20H0ZM20 0H30V20H20Z"/>'
 };
 return f[name]?`<svg class="flag" aria-hidden="true" viewBox="0 0 30 20">${f[name]}</svg>`:icon('globe');
}
const rankCell=(a,b)=>a==null?'N/A':`${dec(a)}${b==null?'':`<span class="rankdiff ${tone(b-a)}" title="Previous position ${dec(b)}">${Math.abs(b-a)<.05?'0.0':(b>a?'↑ ':'↓ ')+dec(Math.abs(b-a))}</span>`}`;
const tr=(a,b)=>`<td>${count(a)}</td><td>${count(b)}</td><td class="${tone(a-b)}">${signed(a-b)}</td>`;
const table=(cols,rows,cls='')=>`<table class="${cls}"><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
const empty=[0,0,null];
function groups(field,ref=old){
 return [...new Set([...Object.keys(now[field]),...Object.keys(ref[field])])].map(k=>[k,now[field][k]||empty,ref[field][k]||empty]).sort((a,b)=>b[1][0]-a[1][0]||b[2][0]-a[2][0]);
}
function breakdown(field){
 const nTypes=Math.max(5,groups('types').filter(r=>r[1][0]||r[2][0]).length),isType=field==='types',rows=(isType?groups(field).filter(r=>r[1][0]||r[2][0]):groups(field)).slice(0,nTypes),max=rows[0][1][0];
 $(field).innerHTML=`<div class="flex"><h2>${isType?'By page type':'By country'}</h2><button class="textlink" data-dialog="${field}" aria-label="View all ${isType?'page types':'countries'}">View all</button></div><p class="sub">Google clicks · ${isType?'All page types':'All pages by searcher location'}</p>`+
 table([isType?'Page type':'Country','Clicks','Change','% change'],rows.map(([name,a,b])=>`<tr><td><div class="rowlabel">${isType?icon(typeIcons[name]):flag(name)}${isType?`<button class="typelink" data-toptype="${esc(name)}" title="See the top ${esc(typeNames[name].toLowerCase())}">${esc(typeNames[name])}</button>`:esc(name)}<span class="mini"><i style="width:${100*a[0]/max}%"></i></span></div></td><td>${count(a[0])}</td><td class="${tone(a[0]-b[0])}" title="${count(b[0])} previously · ${diffpct(a[0],b[0])}">${signed(a[0]-b[0])}</td><td class="pctcol ${tone(a[0]-b[0])}">${b[0]?signed(delta(a[0],b[0]),v=>count(Math.round(v))+'%'):a[0]?'New':'0%'}</td></tr>`));
}
function link(path){
 const url=path.startsWith('/')?'https://www.beststudenthalls.com'+path:path;
 return `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}" title="${esc(url)}">${esc(path==='/'?'Homepage (/)':path)}</a>`;
}
function moves(){
 document.querySelectorAll('[data-dir]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.dir===state.dir)));
 const options={...labels,...Object.fromEntries(Object.entries(typeNames).filter(([k])=>k!=='Blog'&&k!=='Property & area')),...(picked(state.type)?{[state.type]:pickName(state.type)}:{})};
 $('pageType').innerHTML=Object.entries(options).map(([v,n])=>`<option value="${v}">${n}</option>`).join('');
 $('pageType').value=state.type;
 const a=old.movers.filter(r=>(state.type==='all'||(state.type==='noBlog'?r[1]!=='Blog':state.type==='blog'?r[1]==='Blog':picked(state.type)?((p=>(!p.types.length||p.types.includes(r[1]))&&(!p.langs.length||p.langs.some(l=>inLang(r[0],l))))(picked(state.type))):r[1]===state.type))&&(r[2][0]-r[3][0])*state.dir>0);
 const per=5,ix=state.page*per;
 $('periodText').textContent='Google clicks · '+reportPeriod;
 const rows=a.slice(ix,ix+per).map(([url,type,x,y])=>`<tr><td>${link(url)}</td><td class="muted">${esc(type)}</td>${tr(x[0],y[0])}<td class="${tone(x[0]-y[0])}">${diffpct(x[0],y[0])}</td></tr>`);
 $('movetable').innerHTML=!a.length?'<p class="sub">No pages match this filter. Choose another page type or direction.</p>':table(['Page','Type','Now','Before','Change','Change %'],rows,'movetable')+`<div class="pager"><span aria-live="polite">${ix+1} to ${Math.min(ix+per,a.length)} of ${a.length} shown</span><div><button data-page="-1" ${ix?'':'disabled'}>Previous</button><button data-page="1" ${ix+per<a.length?'':'disabled'}>Next</button></div></div>`;
}
function refresh(){
 if(Live.ready&&Live.wanted&&Live.status.state!=='error'&&!Live.has(state.n,state.cmp)){Live.load(state.n,state.cmp).then(()=>refresh());if(Live.on)return}
 const src=Live.on&&Live.has(state.n,state.cmp)?Live.data:DATA;live=src!==DATA;
 now=src[state.n].curr;prior=src[state.n].prev||now;old=src[state.n][state.cmp];
 if(picked(state.scope)&&!(now.days[state.scope]&&old.days[state.scope])){
  const want=state.scope;state.scope=state.type='all';
  if(live)Live.loadScope(state.n,state.cmp,want).then(ok=>{if(ok&&state.scope==='all'){state.scope=state.type=want;refresh()}});
 }
 $('spans').innerHTML='<span>Chart range</span>'+spans.map(([k,v])=>`<button data-span="${k}">${v}</button>`).join('');
 if(!$('ddbtn')){
  const item=([k,v])=>`<button role="menuitemcheckbox" data-pick="${esc(k)}"><i class="tick"></i>${v}</button>`;
  $('morescopes').innerHTML=`<span>Show</span><div class="dd"><button id="ddbtn" aria-haspopup="true" aria-expanded="false"><span id="ddlabel"></span>${svg('down')}</button><div id="ddmenu" role="menu" hidden><small>Page type</small>${Object.entries(pickTypes).map(item).join('')}<small>Language</small>${Object.entries(langs).map(item).join('')}<button id="ddclear" class="ddclear">Clear selection</button></div></div>`;
 }
 $('ddbtn').disabled=!live;$('ddbtn').title=live?'':'Live data only';if(!live)closeMenu();
 aiNow=live?DATA[state.n].curr:now;aiOld=live?DATA[state.n][state.cmp]:old;
 const noAI=total(aiNow).ai==null;
 document.querySelectorAll('#metric option[value^="ai"]').forEach(o=>o.disabled=noAI);
 if(noAI&&state.metric.startsWith('ai'))state.metric='clicks';
 $('dataTo').textContent='Data to '+datestr(now.end);reportPeriod=period(now)+' vs '+period(old);
 document.querySelector('.intro').dataset.period=reportPeriod;
 $('range').title=period(now);$('compare').title='Compared with '+period(old);
 renderCards();renderChannels();trend();breakdown('types');breakdown('countries');moves();
 if(window.Yoy)Yoy.render();
 if(window.Health)Health.render();
 topPages();
}
const topState={type:'all',more:false};
function topPages(){
 const names={all:'All pages',Blog:'Blog',City:'Cities',University:'Universities',Property:'Properties',Area:'Areas',Country:'Countries',Homepage:'Homepage',Other:'Other pages'};
 const rank=(p,s)=>s[2][0]-p[2][0]||s[2][1]-p[2][1];
 const src=old.top||(()=>{const all=old.movers.slice().sort(rank),o={all:all.slice(0,10)};for(const t of Object.keys(names))if(t!=='all')o[t]=all.filter(r=>r[1]===t).slice(0,10);return o})();
 if(!(src[topState.type]||[]).length)topState.type='all';
 $('topsub').textContent='By Google clicks · '+reportPeriod;
 $('toptabs').innerHTML=Object.entries(names).filter(([k])=>(src[k]||[]).length).map(([k,v])=>`<button data-top="${esc(k)}" aria-pressed="${k===topState.type}">${v}</button>`).join('');
 const list=src[topState.type]||[],shown=list.slice(0,topState.more?10:5);
 const rows=shown.map(([url,type,x,y],i)=>`<tr><td>${link(url)}</td>${tr(x[0],y[0])}<td class="${tone(x[0]-y[0])}">${diffpct(x[0],y[0])}</td><td>${count(x[1])}</td></tr>`);
 $('toptable').innerHTML=!list.length?'<p class="sub">No pages with clicks in this period.</p>':table(['Page','Clicks','Before','Change','Change %','Impressions'],rows,'movetable')+`<div class="pager"><span aria-live="polite">Top ${shown.length} of ${list.length}${old.top?'':' · saved data lists pages whose clicks changed'}</span><div>${list.length>5?`<button id="topmore">${topState.more?'Show top 5':'Show all '+list.length}</button>`:''}</div></div>`;
}
document.addEventListener('click',e=>{
 const jump=e.target.closest('[data-toptype]');
 if(jump){
  const k=jump.dataset.toptype;topState.type=k==='Property & area'?'Property':k;topState.more=true;
  $('topbody').hidden=false;$('toptoggle').setAttribute('aria-expanded','true');$('toplabel').textContent='Hide';
  topPages();$('toppages').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  document.querySelector('[data-top][aria-pressed=true]')?.focus({preventScroll:true});return;
 }
 const t=e.target.closest('#toptoggle');
 if(t){const open=$('topbody').hidden;$('topbody').hidden=!open;t.setAttribute('aria-expanded',String(open));$('toplabel').textContent=open?'Hide':'Show';return}
 const b=e.target.closest('[data-top]');if(b){topState.type=b.dataset.top;topState.more=false;topPages();document.querySelector('[data-top="'+CSS.escape(topState.type)+'"]')?.focus({preventScroll:true});return}
 if(e.target.closest('#topmore')){topState.more=!topState.more;topPages();$('topmore')?.focus({preventScroll:true})}
});
function showView(scope,key){
 if(picked(scope)&&!(now.days[scope]&&old.days[scope])){
  if(live)Live.loadScope(state.n,state.cmp,scope).then(ok=>{if(ok)showView(scope,key)});
  return;
 }
 state.scope=state.type=scope;state.metric=key;state.page=0;
 renderCards();trend();moves();
}
const modal=$('modal');
const wrapTable=t=>'<div class="overflow">'+t+'</div>';
function detail(name){
 const ai=total(now).ai,wasAI=total(prior).ai,comp=state.cmp==='prev';
 let title,body=`<p>${reportPeriod}</p>`;
 if(name.startsWith('ga:')){title=name.slice(3)+', daily GA4 sessions';body='<div id="ga4ai" data-ch="'+esc(name.slice(3))+'"></div>'}else if(name==='notes'){
  title='Data sources';
  body+=`<h3>Google Search Console</h3>
  <p>Finalised web search data for beststudenthalls.com through ${datestr(now.end)}. Each comparison uses the same dates last year or the same number of days immediately before the selected period.</p>
  <p>The blog includes URLs containing /blog/. We subtract its clicks from the site total. For these dates, ${count(total(now).clicks)} minus ${count(total(now,'blog').clicks)} gives ${count(total(now,'noBlog').clicks)} clicks outside the blog.</p>
  <p>Live figures use Search Console's page by page count, so the cards, the page types and the tables add up to the same total. Search Console's own overview counts by site and shows a slightly lower number: for 17 Nov to 14 Dec 2026 it shows 7,515 clicks against 7,554 page by page. The saved snapshot uses the by site count.</p>
  <h3>Rankings and locations</h3><p>Keyword rankings come from Ahrefs Rank Tracker, on the Authority &amp; keywords tab.</p>
  <p>Country means where the search took place. Page filters returned incomplete country totals, so the country table covers the whole site. The chart filter also sets the page changes filter. The overview cards and other tables keep their own labels.</p>
  <h3>All traffic and AI</h3>
  <p>GA4 sessions come from the Channels view in the <a href="https://performance.rankdough.com/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">RankDough performance report</a>. It rounds large counts, so the totals, shares and changes are approximate. Check tracking and channel definitions before attributing changes in sessions to SEO.</p>
  <p>Google AI clicks are part of Google clicks. AI assistant referrals are part of GA4 sessions. The snapshot has no comparable AI data for 2025. N/A means no comparison is available. Changes in click-through rate use percentage points (pp).</p>
  <h3>Coverage</h3><p>Page changes include up to 40 gains and 40 declines per page type, ranked by absolute click change. Tracking parameters are combined. Missing pages count as zero reported clicks. Position shows N/A where there were no impressions. Links identify the reported URL and some older pages may have moved.</p><p>${live?'Search Console figures load live through the GSC connector each time the report opens. GA4 sessions and Google AI clicks are a saved snapshot to 12 December 2026 and do not update.':'This is a saved snapshot, prepared on 15 December 2026. It does not update automatically.'}</p>`;
 }else if(name==='tracking'){
  title='Check the GA4 comparison';
  body+=`<p>GA4 reports ${compact(gaData.curr[0])} organic search sessions, ${(r=>r==null?'with no earlier figure to compare':(r<0?'down ':'up ')+dec(Math.abs(r))+'%')((state.cmp==='prev'?gaData.prevRate:gaData.yoyRate)[0])} ${state.cmp==='prev'?'on the previous period':'on last year'}. Google Search Console recorded ${count(total(now).clicks)} clicks, a change of ${diffpct(total(now).clicks,total(old).clicks)}.</p><p>These figures cover different things. GA4 counts sessions from search engines. Search Console counts clicks from Google.</p><p>Check whether tagging, consent settings or channel definitions changed between periods before attributing the session increase to SEO.</p>`;
 }else if(name==='channels'){
  title='All traffic by channel';
  const a=gaData.curr,b=gaData[state.cmp];
  body+=`<p>GA4 sessions across all landing pages. Channel changes come from GA4. Totals and shares use rounded counts. ${comp?'':'AI assistants were not reported separately last year.'}</p>`+wrapTable(table(['Channel','Now','Before','Change','Share'],[...channels.map((v,i)=>[v,a[i],b[i]]).filter(r=>r[1]||r[2]).sort((a,b)=>b[1]-a[1]),['All sessions',sum(a),sum(b)]].map(([n,x,y])=>`<tr><td>${n}</td><td>${compact(x)}</td><td>${compact(y)}</td><td class="${y==null?'muted':tone(x-y)}">${y==null?'N/A':gaData[state.cmp+'Rate'][channels.indexOf(n)]!=null?signed(gaData[state.cmp+'Rate'][channels.indexOf(n)],v=>dec(v)+'%'):diffpct(x,y)}</td><td>${dec(x*100/sum(a))}%</td></tr>`)));
 }else if(name==='ai'){
  title='AI traffic';
  if(ai==null){
   body+=`<h3>Google AI Overviews and AI Mode</h3><p>Google AI clicks don't come through the live Search Console connector. The Google AI clicks card and chart use saved data to 12 Dec 2026.</p>
  <h3>AI assistant referrals</h3><div class="big">${compact(gaData.curr[3])} sessions ${comp?tag(gaData.aiChange):''}</div><p>GA4 counts visits from AI assistants separately from organic search. ${comp?'The previous period had '+compact(gaData.prev[3])+' sessions.':'This channel was not reported separately in 2025.'}</p>
  <div id="ga4ai"></div>
`;
  }else{
  body+=`<h3>Google AI Overviews and AI Mode</h3><div class="big">${count(ai)} clicks ${comp?tag(delta(ai,wasAI)):''}</div><p>${dec(100*ai/total(now).clicks)}% of all Google clicks came from AI results, with ${count(total(now).aiImpressions)} impressions. ${comp?'The previous period had '+count(wasAI)+' clicks.':'No 2025 comparison is available.'}</p>
  <h3>AI assistant referrals</h3><div class="big">${compact(gaData.curr[3])} sessions ${comp?tag(gaData.aiChange):''}</div><p>GA4 counts visits from AI assistants separately from organic search. ${comp?'The previous period had '+compact(gaData.prev[3])+' sessions.':'This channel was not reported separately in 2025.'}</p>
  <div id="ga4ai"></div>
  <h3>Google AI clicks by page type</h3>`;
  for(const field of ['aiTypes','aiCountries']){
   if(field==='aiCountries')body+='<h3>Top countries for Google AI clicks</h3>';
   body+=wrapTable(table([field==='aiTypes'?'Page type':'Country','Clicks',...(comp?['Before','Change']:[]),'Impressions','CTR'],groups(field,prior).slice(0,10).map(([n,x,y])=>`<tr><td>${esc(typeNames[n]||n)}</td>${comp?tr(x[0],y[0]):'<td>'+count(x[0])+'</td>'}<td>${count(x[1])}</td><td>${pct(x[0],x[1])}</td></tr>`)));
  }
  if(comp)for(const d of [1,-1])body+='<h3>Google AI click '+(d===1?'gains':'declines')+'</h3>'+wrapTable(table(['Page','Now','Before','Change'],old.aiMovers.filter(r=>(r[2][0]-r[3][0])*d>0).slice(0,5).map(([url,t,x,y])=>`<tr><td>${link(url)}</td>${tr(x[0],y[0])}</tr>`)));
  }
 }else if(name==='export'){
  title='Copy report data';
  body+=`<button class="action" id="csv">${icon('file')}<span><b>Copy CSV</b><small>All report tables for these dates. Paste into Google Sheets or Excel.</small></span></button><p id="csvmsg" aria-live="polite"></p>`;
 }else{
  const term=name==='queries',types=name==='types';
  title=term?'Search terms':types?'Google clicks by page type':'Google clicks by country';
  body+=term?`<p>${old.queries.length} high-impression terms found in both top 1,500 query lists, with at least ${state.n} impressions in each period. Sorted by current impressions.</p>`:types?'<p>Each page sits in one page type, so the rows add up to the Google clicks total.</p>':'<p>All pages, grouped by searcher location. Includes countries with clicks or more than 25 impressions in either period.</p>';
  if(!types)body+=`<input type="search" id="filter" aria-label="Search ${term?'keywords':'countries'}" placeholder="Search ${term?'keywords':'countries'}">`;
  body+=`<div id="results"></div>`;
 }
 modal.classList.toggle('compact',name==='export');
 $('modalHeading').textContent=title;$('body').innerHTML=body;
 if($('results')){
  let field=name==='queries'?'Keyword':name==='types'?'Page type':'Country',isQuery=name==='queries';
  const entries=isQuery?old.queries.map(([k,t,x,y])=>[k,x,y]):groups(name);
  let sort=isQuery?4:1,order=-1;
  function showRows(){
   const q=($('filter')?.value||'').trim().toLowerCase();
   const data=entries.map(([key,x,y])=>[typeNames[key]||key,x[0],y[0],x[0]-y[0],x[1],x[2],y[2],y[2]&&x[2]?y[2]-x[2]:null]).filter(r=>r[0].toLowerCase().includes(q));
   data.sort((a,b)=>a[sort]==null?1:b[sort]==null?-1:order*(sort?a[sort]-b[sort]:a[0].localeCompare(b[0])));
   const headers=[field,'Clicks','Before','Change','Impr.'];
   $('results').innerHTML=data.length?wrapTable(table(headers.map((v,i)=>`<button data-sort="${i}">${v}${sort===i?(order>0?' ↑':' ↓'):''}</button>`),data.map(([k,cl,bl,d,imp,pos,prev,change])=>`<tr><td>${esc(k)}</td>${tr(cl,bl)}<td>${count(imp)}</td></tr>`))):'<p>No matches. Try a shorter search.</p>';
   $('results').querySelectorAll('[data-sort]').forEach(btn=>{const ix=+btn.dataset.sort;btn.parentNode.setAttribute('aria-sort',sort===ix?(order>0?'ascending':'descending'):'none');btn.onclick=()=>{order=ix===sort?-order:ix===0||ix===5?1:-1;sort=ix;showRows();document.querySelector('[data-sort="'+ix+'"]').focus({preventScroll:true})}});
  }
  showRows();if($('filter'))$('filter').oninput=showRows;
 }
 if($('csv'))$('csv').onclick=()=>copyCSV();
 modal.showModal();modal.scrollTop=0;
 if($('ga4ai')&&typeof Ga4!=='undefined')Ga4.mount($('ga4ai'));
}
function copyCSV(){
 const r=[['Best Student Halls',period(now),period(old)],['Data to '+datestr(now.end)+(live?' (GA4 saved to 12 Dec 2026)':''),'GA4 channel counts are rounded.','Blank means unavailable.'],[],['Google Search Console','Current','Comparison','Change']];
 for(let s in labels){
  const x=total(now,s),y=total(old,s);
  for(const k of ['clicks','impressions','ctr','ai','aiImpressions'])r.push([labels[s]+' / '+({ai:'Google AI clicks',ctr:'CTR (%)',position:'Avg. position (positive change = places gained)',aiImpressions:'AI impressions'}[k]||k),x[k],y[k],y[k]==null?null:k==='position'?y[k]-x[k]:x[k]-y[k]]);
 }
 r.push([],['GA4 sessions (approx.)','Current','Comparison'],['All traffic',sum(gaData.curr),sum(gaData[state.cmp])]);channels.forEach((v,i)=>r.push([v,gaData.curr[i],gaData[state.cmp][i]]));
 for(const field of ['types','countries','aiTypes','aiCountries']){
  const ai=field.startsWith('ai');
  r.push([],[field,'Clicks','Before','Change','Impressions','Before']);
  for(const [k,x,y] of groups(field,ai?prior:old)){
   const z=ai&&state.cmp==='yoy'?[null,null,null]:y;r.push([k,x[0],z[0],z[0]==null?null:x[0]-z[0],x[1],z[1]]);
  }
 }
 for(const field of ['movers','queries','aiMovers']){
  if(!old[field])continue;
  r.push([],[field,'Type','Clicks','Previous clicks','Change','Impressions','Previous impressions']);
  old[field].forEach(([k,t,a,b])=>r.push([k.startsWith('/')?'https://www.beststudenthalls.com'+k:k,t,a[0],b[0],a[0]-b[0],a[1],b[1]]));
 }
 for(const s in labels){
  r.push([],[labels[s],'Date','Clicks','Impressions','CTR (%)','Google AI clicks']);
  for(const set of [now,old])for(const v of daily(set,s))r.push([set===now?'Current':'Comparison',v.date,v.clicks,v.impressions,v.ctr,v.ai]);
 }
 const cell=v=>{if(typeof v==='number')return +v.toFixed(5);let q=String(v??'');if(/^\s*[=+@-]/.test(q))q="'"+q;return '"'+q.replace(/"/g,'""')+'"'};
 const text=r.map(row=>row.map(cell).join(',')).join('\r\n'),msg=$('csvmsg');
 const done=ok=>{if(msg)msg.textContent=ok?'Copied. Paste it into a spreadsheet.':'Copy was blocked. Select the text below and copy it.';if(!ok&&!$('csvtext')){const t=document.createElement('textarea');t.id='csvtext';t.readOnly=true;t.value=text;t.style.cssText='width:100%;height:180px;margin-top:10px;font:12px monospace';$('body').appendChild(t);t.select()}};
 try{navigator.clipboard.writeText(text).then(()=>done(true),()=>done(false))}catch{done(false)}
}
$('range').onchange=e=>{state.n=+e.target.value;state.page=0;refresh()};
$('compare').onchange=e=>{state.cmp=e.target.value;state.page=0;refresh()};
$('metric').onchange=e=>{state.metric=e.target.value;renderCards();trend()};
$('pageType').onchange=e=>{state.type=e.target.value;state.page=0;moves()};
$('notes').onclick=()=>detail('notes');$('export').onclick=()=>detail('export');
$('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;const d=el.dataset;
 if(d.kpi){showView(d.kpi,d.key);document.querySelector('[data-kpi="'+d.kpi+'"][data-key="'+d.key+'"]').focus({preventScroll:true})}
 if(d.scope)showView(d.scope,state.metric);
 if(d.sub){state.metric=d.sub;renderCards();trend();$('metric').focus({preventScroll:true})}
 if(d.dialog)detail(d.dialog);
 if(d.span){state.span=d.span;trend()}
 if(d.pick){
  const p=picked(state.scope)||{types:[],langs:[]},list=langs[d.pick]?p.langs:p.types,at=list.indexOf(d.pick);
  if(at<0)list.push(d.pick);else list.splice(at,1);
  showView(pickKey(p),state.metric);
 }
 if(d.dir){state.dir=+d.dir;state.page=0;moves()}
 if(d.page){state.page+=+d.page;moves();const b=document.querySelector('[data-page="'+d.page+'"]');(b.disabled?document.querySelector('[data-page]:enabled'):b)?.focus({preventScroll:true})}
});
function closeMenu(){const m=$('ddmenu');if(m&&!m.hidden){m.hidden=true;$('ddbtn').setAttribute('aria-expanded','false')}}
document.addEventListener('click',e=>{
 if(e.target.closest('#ddbtn')){const m=$('ddmenu');m.hidden=!m.hidden;$('ddbtn').setAttribute('aria-expanded',String(!m.hidden));return}
 if(e.target.closest('#ddclear')){closeMenu();if(picked(state.scope))showView('all',state.metric);return}
 if(!e.target.closest('#ddmenu'))closeMenu();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('ddmenu')&&!$('ddmenu').hidden){closeMenu();$('ddbtn').focus()}else if(e.key==='Escape'&&isFull())setFull(false)});
const trendBox=document.querySelector('.trend'),isFull=()=>trendBox.classList.contains('full');
function setFull(on){
 trendBox.classList.toggle('full',on);document.body.classList.toggle('nofull',on);
 $('fullbtn').innerHTML=svg(on?'close':'expand')+'<span>'+(on?'Close':'Full screen')+'</span>';
 $('fullbtn').setAttribute('aria-label',on?'Close full screen chart':'Show chart full screen');
 drawGraph();if(on)$('fullbtn').focus();
}
$('selectors').insertAdjacentHTML('afterend','<button id="fullbtn" class="fullbtn"></button>');
$('fullbtn').onclick=()=>setFull(!isFull());
let downAt=null;
$('graph').addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY]});
$('graph').addEventListener('pointerup',e=>{if(downAt&&!isFull()&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<6)setFull(true);downAt=null});
setFull(false);
function showStatus(){
 const s=Live.status,bar=$('live');
 bar.dataset.state=s.state;$('livetext').textContent=s.text;
 const b=$('liveaction');b.hidden=!s.action;b.textContent=s.action||'';
 $('liverefresh').hidden=!Live.ready||s.state==='loading';
}
Live.onStatus(showStatus);
$('liveaction').onclick=()=>{
 if(Live.status.action==='View snapshot'){Live.useSnapshot();refresh()}
 else{Live.useLive();Live.load(state.n,state.cmp).then(()=>refresh())}
};
$('liverefresh').onclick=()=>{if(Live.reload())refresh()};
refresh();showStatus();
Live.start().then(()=>refresh());
addEventListener('DOMContentLoaded',()=>{window.Yoy&&Yoy.render();window.Health&&Health.render()});
new ResizeObserver(drawGraph).observe($('graph'));
window.addEventListener('beforeprint',drawGraph);
window.addEventListener('afterprint',drawGraph);

