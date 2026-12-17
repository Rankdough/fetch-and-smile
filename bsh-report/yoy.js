// Blog vs rest of the site: clicks against the same weekday a year earlier (364 days back).
var Yoy=(function(){
 let mode='daily',points=[],asked=0,off=364;
 const yoy=()=>off===364,before=()=>yoy()?'Last year':'Before';
 const BLOG='#2f9e82',REST='#123f36';
 const iso=d=>d.toISOString().slice(0,10);
 const back=(s,days)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-days);return iso(d)};
 const pct=(a,b)=>b>0?100*(a-b)/b:null;
 const show=v=>v==null?'N/A':(v>0?'+':v<0?'−':'')+Math.round(Math.abs(v))+'%';
 const short=s=>new Date(s+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit',timeZone:'UTC'});
 function build(all,blog){
  const A=new Map(all.map(r=>[r[0],r[1]])),B=new Map(blog.map(r=>[r[0],r[1]||0]));
  const days=[];
  for(const [date,c] of A){
   const then=back(date,off);
   if(!A.has(then))continue;
   const b=B.get(date)||0,b0=B.get(then)||0;
   days.push({date,blog:b,blog0:b0,rest:c-b,rest0:A.get(then)-b0});
  }
  if(mode==='daily')return days.map(d=>({label:short(d.date),tip:datestr(d.date)+' vs '+datestr(back(d.date,off)),...d}));
  const groups=new Map();
  for(const d of days){
   const dt=new Date(d.date+'T00:00:00Z');
   let key;
   if(mode==='weekly'){const m=new Date(dt);m.setUTCDate(m.getUTCDate()-((m.getUTCDay()+6)%7));key=iso(m)}
   else key=d.date.slice(0,7);
   const g=groups.get(key)||{key,n:0,first:d.date,last:d.date,blog:0,blog0:0,rest:0,rest0:0};
   g.n++;g.last=d.date;for(const k of ['blog','blog0','rest','rest0'])g[k]+=d[k];
   groups.set(key,g);
  }
  return [...groups.values()].filter(g=>mode!=='weekly'||g.n===7).map(g=>{
   const part=mode==='monthly'&&g.n<new Date(Date.UTC(+g.key.slice(0,4),+g.key.slice(5,7),0)).getUTCDate();
   const name=mode==='weekly'?'Week of '+short(g.first):new Date(g.first+'T00:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'})+(part?' (part)':'');
   return {label:mode==='weekly'?short(g.first):name,tip:name+' · '+datestr(g.first)+' to '+datestr(g.last),date:g.first,...g};
  });
 }
 function draw(){
  const el=$('yoygraph');if(!el||!points.length)return;
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
  const pts=points.map(p=>({...p,b:pct(p.blog,p.blog0),r:pct(p.rest,p.rest0)}));
  const vals=pts.flatMap(p=>[p.b,p.r]).filter(v=>v!=null);
  const span=Math.max(...vals,10)-Math.min(...vals,-10),mag=10**Math.floor(Math.log10(span/7)),step=[1,2.5,5,10].map(m=>m*mag).find(s=>span/s<=7);
  const lo=Math.floor(Math.min(...vals,-10)/step)*step,hi=Math.ceil(Math.max(...vals,10)/step)*step;
  const x0=52,x1=w-12,y0=10,y1=h-30;
  const x=i=>pts.length<2?(x0+x1)/2:x0+(x1-x0)*i/(pts.length-1),y=v=>y1-(y1-y0)*(v-lo)/(hi-lo);
  let g='';
  for(let v=lo;v<=hi;v+=step)g+=`<path d="M${x0} ${y(v)}H${x1}" stroke="${v===0?'#123f36':'#e4eae8'}" stroke-width="${v===0?1.6:1}"/><text x="${x0-9}" y="${y(v)+4}" text-anchor="end">${show(v)==='0%'?'0%':show(v)}</text>`;
  const nx=Math.min(pts.length,w<560?4:7);
  for(let i=0;i<nx;i++){const ix=nx<2?0:Math.round(i*(pts.length-1)/(nx-1));g+=`<text x="${x(ix)}" y="${h-6}" text-anchor="${!i&&nx>1?'start':i===nx-1&&nx>1?'end':'middle'}">${esc(pts[ix].label)}</text>`}
  const dots=pts.length<=150;
  const line=(k,col)=>{
   let d='',pen=false,c='';
   pts.forEach((p,i)=>{if(p[k]==null){pen=false;return}d+=(pen?'L':'M')+x(i)+' '+y(p[k]);pen=true;if(dots)c+=`<circle cx="${x(i)}" cy="${y(p[k])}" r="${pts.length>60?2.6:3.6}" fill="${col}"/>`});
   return `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>${c}`;
  };
  el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${g}${line('b',BLOG)}${line('r',REST)}<g id="yoycross"></g></svg><div class="tip" id="yoytip" hidden></div>`;
  const pick=i=>{
   i=Math.max(0,Math.min(pts.length-1,i));const p=pts[i],xx=x(i),tip=$('yoytip');
   $('yoycross').innerHTML=`<path d="M${xx} ${y0}V${y1}" stroke="#9eb4ad" stroke-dasharray="3 3"/>`;
   tip.hidden=false;
   tip.innerHTML=`<div>${esc(p.tip)}</div><div><span><i class="dot" style="background:${BLOG}"></i>Blog</span><b>${show(p.b)}</b></div><div class="yoysmall">${count(p.blog)} vs ${count(p.blog0)} clicks</div><div><span><i class="dot" style="background:#9fd8c8"></i>Rest of the site</span><b>${show(p.r)}</b></div><div class="yoysmall">${count(p.rest)} vs ${count(p.rest0)} clicks</div>`;
   tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,xx>w*.5?xx-tip.offsetWidth-12:xx+12))+'px';tip.style.top='8px';
   el.dataset.i=i;
  };
  const hide=()=>{$('yoycross').innerHTML='';$('yoytip').hidden=true};
  el.onpointermove=el.onpointerdown=e=>pick(Math.round((e.clientX-el.getBoundingClientRect().left-x0)*(pts.length-1)/((x1-x0)||1)));
  el.onpointerleave=el.onblur=hide;
  el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();pick(+(el.dataset.i??pts.length-1)+(e.key==='ArrowRight'?1:-1))}else if(e.key==='Escape')hide()};
  const last=pts.at(-1),unit={daily:'latest day',weekly:'latest week',monthly:'latest month'}[mode];
  $('yoylegend').innerHTML=`<span><i class="dot" style="background:${BLOG}"></i><b>Blog</b>, ${unit} ${show(last.b)}</span><span><i class="dot" style="background:${REST}"></i><b>Rest of the site</b>, ${unit} ${show(last.r)}</span>`;
  $('yoynumbers').innerHTML=`<summary>Show the numbers</summary><div class="yoytable"><table><thead><tr><th>${{daily:'Day',weekly:'Week',monthly:'Month'}[mode]}</th><th>Blog</th><th>${before()}</th><th>Change</th><th>Rest of the site</th><th>${before()}</th><th>Change</th></tr></thead><tbody>${pts.slice().reverse().map(p=>`<tr><td>${esc(p.label)}</td><td>${count(p.blog)}</td><td>${count(p.blog0)}</td><td>${show(p.b)}</td><td>${count(p.rest)}</td><td>${count(p.rest0)}</td><td>${show(p.r)}</td></tr>`).join('')}</tbody></table></div>`;
 }
 function render(){
  const box=$('yoy');if(!box)return;
  document.querySelectorAll('[data-yoy]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.yoy===mode)));
  const empty=text=>{points=[];$('yoygraph').innerHTML=`<p class="yoyempty">${text}</p>`;$('yoylegend').innerHTML='';$('yoynumbers').innerHTML='';$('yoynote').textContent=''};
  if(!Live.on){empty(Live.ready&&Live.wanted?'Loading…':'This chart needs live Search Console data.');return}
  const all=Live.long('16','all'),blog=Live.long('16','blog');
  if(!all||!blog){
   empty('Loading 16 months of daily clicks…');
   const id=++asked;
   Promise.all([Live.loadLong('16','all'),Live.loadLong('16','blog')]).then(ok=>{if(id===asked){if(ok[0]&&ok[1])render();else empty('Search Console didn’t return the daily clicks. Use Refresh data to try again.')}});
   return;
  }
  off=state.cmp==='yoy'?364:state.n;
  $('yoytitle').textContent=yoy()?'Clicks against last year, blog vs rest of the site':'Clicks against the previous '+state.n+' days, blog vs rest of the site';
  $('yoysub').textContent=(yoy()?'Each point is clicks against the same weekdays a year earlier, 364 days back, so a Monday is compared with a Monday.':'Each point is clicks against the same weekdays '+state.n+' days earlier, so a Monday is compared with a Monday.')+' Single days jump around, so read the direction, not one point. Below the dark line means fewer clicks than '+(yoy()?'last year':'before')+'.';
  points=build(all,blog);
  if(!points.length){empty('Not enough history yet for this comparison.');return}
  $('yoynote').textContent=`All countries, web search. Search Console keeps 16 months and this data starts on ${datestr(all[0][0])}, so the first day here is ${datestr(back(all[0][0],-off))}. It follows the date range and comparison picked at the top, not the page filters.`+(mode==='weekly'?' Weeks run Monday to Sunday. Part weeks are left out.':mode==='monthly'?' A part month compares only the days that have a match '+(yoy()?'last year':'before')+'.':'');
  draw();
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-yoy]');if(b){mode=b.dataset.yoy;render()}});
 if(window.ResizeObserver)addEventListener('DOMContentLoaded',()=>{const el=$('yoygraph');if(el)new ResizeObserver(draw).observe(el)});
 return {render};
})();
