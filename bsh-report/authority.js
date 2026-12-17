// Authority & keywords tab. Live Ahrefs data: Site Explorer for authority, Rank Tracker (desktop) for keyword rankings.
(function(){
 const SERVER='Ahrefs',TARGET='beststudenthalls.com',PROJECT=10497840,COUNTRY='gb';
 const iso=d=>d.toISOString().slice(0,10);
 const back=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-n);return iso(d)};
 const today=back(iso(new Date()),1),yearAgo=back(today,365).slice(0,8)+'01';
 const mon=s=>new Date(s).toLocaleDateString('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'});
 const view=()=>$('viewAuthority');
 let mcpP=null,since=0,started=false;
 const st={cmp:30,tag:'',move:'all',q:'',sort:'traffic',dir:-1,more:false,rows:null,err:null,hist:null,f:{pos:'',loc:'',vol:'',kd:'',feat:'',type:''}};

 const getMcp=()=>mcpP||(mcpP=(window.claude&&window.claude.use?window.claude.use('mcp'):Promise.resolve(null)).catch(()=>null));
 async function call(tool,input,free,keep){
  const mcp=await getMcp();if(!mcp)throw {code:'no_mcp'};
  const opts={cache:{staleTime:since?Math.max(0,Date.now()-since):keep?12096e5:free?864e5:2592e5,gcTime:12096e5}};
  let res;
  try{res=await mcp.callTool(SERVER,tool,input,opts)}
  catch(e){if(!e||!e.retryable)throw e;await new Promise(r=>setTimeout(r,Math.min(e.retryAfterMs||0,30000)+1200));res=await mcp.callTool(SERVER,tool,input,opts)}
  let p=res&&res.payload;
  if(typeof p==='string'){try{p=JSON.parse(p)}catch{p=null}}
  if((!p||typeof p!=='object')&&res&&Array.isArray(res.content))for(const c of res.content){try{const j=JSON.parse(c.text);if(j&&typeof j==='object'&&!j.apiUsageCosts){p=j;break}}catch{}}
  if(!p||typeof p!=='object')throw {code:'tool_error',message:'Unexpected answer from Ahrefs'};
  return p;
 }
 const why=e=>!e?'':e.code==='no_mcp'?'Open this report inside Claude with the Ahrefs connector switched on.':e.code==='approval_required'||e.code==='denied'?'Ahrefs access was not approved for this report.':e.code==='server_not_connected'?'The Ahrefs connector is not connected in Claude.':e.code==='needs_reauth'?'Ahrefs needs you to sign in again in Claude.':'Ahrefs did not answer'+(e.message?': '+e.message:'.');
 const fail=e=>`<p class="aumsg">${esc(why(e))}</p>`;
 const wait='<p class="aumsg">Loading from Ahrefs…</p>';
 const num=n=>n==null?'N/A':count(n);
 const chg=(a,b,unit)=>a==null||b==null?'<span class="badge">N/A</span>':a===b?'<span class="badge">No change</span>':`<span class="badge ${tone(a-b)}">${svg(tone(a-b))}${count(Math.abs(a-b))}${unit||''}</span>`;

 // ---------- authority cards ----------
 async function cards(){
  const el=$('aucards'),then=back(today,30);
  const one=async d=>{
   const [dr,bl,m]=await Promise.all([call('site-explorer-domain-rating',{target:TARGET,date:d}),call('site-explorer-backlinks-stats',{target:TARGET,date:d,mode:'subdomains'}),call('site-explorer-metrics',{target:TARGET,date:d,mode:'subdomains'})]);
   const a=dr.domain_rating||{},b=bl.metrics||{},c=m.metrics||{};
   return [a.domain_rating,b.live_refdomains,b.live,c.org_keywords,c.org_keywords_1_3,c.org_traffic];
  };
  try{
   const [now,old]=await Promise.all([one(today),one(then)]);
   const defs=[['Domain Rating','rank'],['Referring domains','globe'],['Backlinks','compare'],['Organic keywords','clicks'],['Keywords in top 3','spark'],['Est. organic traffic','up']];
   el.innerHTML=defs.map(([t,ic],i)=>`<div class="box aucard"><span class="iconlabel">${icon(ic)}${t}</span><strong>${num(now[i])}</strong><span class="base">${chg(now[i],old[i])} vs ${datestr(then,false)}</span></div>`).join('');
   $('audate').textContent='Ahrefs data for '+datestr(today)+', compared with '+datestr(then)+'.';
  }catch(e){el.innerHTML=`<div class="box aubox aufull">${fail(e)}</div>`}
 }

 // ---------- history charts ----------
 function line(pts,colour){
  const v=pts.map(p=>p[1]),w=600,h=150,lo=Math.min(...v),hi=Math.max(...v),pad=(hi-lo||1)*.12,a=lo-pad,b=hi+pad;
  const x=i=>8+(w-16)*i/Math.max(1,v.length-1),y=n=>h-10-(h-20)*(n-a)/(b-a);
  const d=v.map((n,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(n).toFixed(1)).join('');
  return `<div class="auline"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Line chart"><path d="${d}L${x(v.length-1)} ${h}H${x(0)}Z" fill="${colour}18"/><path d="${d}" fill="none" stroke="${colour}" stroke-width="2.2" vector-effect="non-scaling-stroke"/>${v.map((n,i)=>`<rect x="${x(i)-w/v.length/2}" y="0" width="${w/v.length}" height="${h}" fill="transparent"><title>${esc(mon(pts[i][0]))}: ${count(n)}</title></rect>`).join('')}</svg><div class="auaxis"><span>${esc(mon(pts[0][0]))}</span><span>${esc(mon(pts[Math.floor(pts.length/2)][0]))}</span><span>${esc(mon(pts[pts.length-1][0]))}</span></div></div>`;
 }
 async function history(){
  const el=$('auhistory');
  try{
   const [a,b]=await Promise.all([call('site-explorer-domain-rating-history',{target:TARGET,date_from:yearAgo,date_to:today,history_grouping:'monthly'}),call('site-explorer-refdomains-history',{target:TARGET,date_from:yearAgo,date_to:today,history_grouping:'monthly',mode:'subdomains'})]);
   const dr=(a.domain_ratings||[]).map(r=>[r.date,r.domain_rating]),rd=(b.refdomains||[]).map(r=>[r.date,r.refdomains]);
   const block=(t,p,c)=>p.length<2?'':`<div class="auhalf"><div class="auhead"><b>${t}</b><span>${count(p[0][1])} to ${count(p[p.length-1][1])}</span></div>${line(p,c)}</div>`;
   el.innerHTML=block('Domain Rating',dr,'#078365')+block('Referring domains',rd,'#2f6fd0')||fail({message:'no history returned'});
  }catch(e){el.innerHTML=fail(e)}
 }
 async function buckets(){
  const el=$('aubuckets');
  try{
   const p=await call('site-explorer-keywords-history',{target:TARGET,date_from:yearAgo,date_to:today,history_grouping:'monthly',mode:'subdomains',select:['date','top3','top4_10','top11_20','top21_50','top51_plus']});
   const k=p.keywords||[];if(!k.length)throw {message:'no history returned'};
   const now=k[k.length-1],old=k[0],defs=[['1 to 3','top3'],['4 to 10','top4_10'],['11 to 20','top11_20'],['21 to 50','top21_50'],['51 and lower','top51_plus']];
   const max=Math.max(1,...defs.map(d=>Math.max(now[d[1]]||0,old[d[1]]||0)));
   el.innerHTML=defs.map(([n,f])=>`<div class="aubar"><span>${n}</span><i><b style="width:${100*(now[f]||0)/max}%"></b></i><em>${count(now[f]||0)}</em><small>was ${count(old[f]||0)}</small></div>`).join('')+`<p class="aunote">${esc(mon(now.date))} against ${esc(mon(old.date))}. All organic keywords Ahrefs finds, not only the tracked ones.</p>`;
  }catch(e){el.innerHTML=fail(e)}
 }

 // ---------- tables ----------
 const table=(cols,rows)=>`<div class="autable"><table><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 async function domains(){
  const el=$('audomains');
  try{
   const p=await call('site-explorer-referring-domains',{target:TARGET,mode:'subdomains',history:'live',limit:15,order_by:['domain_rating:desc'],select:['domain','domain_rating','links_to_target','first_seen']});
   const r=p.refdomains||[];
   el.innerHTML=r.length?table(['Domain','DR','Links','First seen'],r.map(d=>[esc(d.domain),num(d.domain_rating),num(d.links_to_target),d.first_seen?esc(datestr(String(d.first_seen).slice(0,10))):'N/A'])):fail({message:'no domains returned'});
  }catch(e){el.innerHTML=fail(e)}
 }
 async function rivals(){
  const el=$('aurivals');
  try{
   const p=await call('site-explorer-organic-competitors',{target:TARGET,date:today,country:COUNTRY,mode:'subdomains',limit:8,order_by:['keywords_common:desc'],select:['competitor_domain','domain_rating','keywords_common','keywords_competitor','share']});
   const r=p.competitors||[];
   el.innerHTML=r.length?table(['Site','DR','Shared keywords','Keywords only they have','Overlap'],r.map(d=>[esc(d.competitor_domain||''),num(d.domain_rating),num(d.keywords_common),num(d.keywords_competitor),d.share==null?'N/A':dec(d.share)+'%'])):fail({message:'no competitors returned'});
  }catch(e){el.innerHTML=fail(e)}
 }

 // ---------- Rank Tracker ----------
 const FEAT={ai_overview:'AI Overview',ai_overview_sitelink:'AI Overview',snippet:'Featured snippet',local_pack:'Local pack',question:'People also ask',sitelink:'Sitelinks',image:'Image pack',image_th:'Thumbnail',video:'Videos',video_th:'Video preview',discussion:'Discussions',paid_top:'Ads top',paid_bottom:'Ads bottom',paid_sitelink:'Ad sitelinks',knowledge_panel:'Knowledge panel',knowledge_card:'Knowledge card',shopping:'Shopping',news:'Top stories',article:'Top stories',review:'Reviews',tweet:'X posts',organic_shopping:'Shopping'};
 const SHORT={'AI Overview':'AI','Featured snippet':'FS','Local pack':'Map','People also ask':'PAA','Sitelinks':'SL','Image pack':'Img','Thumbnail':'Th','Videos':'Vid','Video preview':'Vp','Discussions':'Dis','Ads top':'Ad','Ads bottom':'Ad','Ad sitelinks':'Ad'};
 const path=u=>{try{const x=new URL(u);return x.pathname+(x.search||'')}catch{return ''}};
 const safe=u=>/^https:\/\//.test(u||'')?u:'';
 // move: positive means the keyword climbed
 const move=k=>k.position!=null&&k.position_prev!=null?k.position_prev-k.position:null;
 const state=k=>k.position!=null&&k.position_prev==null?'new':k.position==null&&k.position_prev!=null?'lost':move(k)>0?'up':move(k)<0?'down':'same';
 async function tracker(){
  st.rows=null;st.err=null;drawTracker();
  try{
   const p=await call('rank-tracker-overview',{project_id:PROJECT,device:'desktop',date:today,date_compared:back(today,st.cmp),limit:1000,order_by:['traffic:desc'],select:['keyword','location','country','tags','position','position_prev','volume','keyword_difficulty','traffic','traffic_diff','url','serp_features','serp_updated']},true);
   st.rows=p.overviews||[];
  }catch(e){st.err=e}
  drawTracker();
  if(st.rows&&!st.hist)trend();
 }
 // Rank Tracker has no history call, so read the tracked positions once a week, going back 12 weeks.
 async function trend(){
  const dates=Array.from({length:13},(_,i)=>back(today,7*i)),out=[];let next=0;
  const one=async d=>{try{const p=await call('rank-tracker-overview',{project_id:PROJECT,device:'desktop',date:d,limit:1000,select:['keyword','position']},true,d!==today);return {date:d,pos:new Map((p.overviews||[]).map(k=>[k.keyword,k.position]))}}catch{return null}};
  await Promise.all(Array.from({length:3},async()=>{while(next<dates.length){const i=next++;out[i]=await one(dates[i])}}));
  st.hist=out.filter(Boolean).sort((a,b)=>a.date<b.date?-1:1);drawTracker();
 }
 function trendChart(scoped){
  if(!st.hist)return '<p class="aumsg">Loading the weekly trend…</p>';
  const names=new Set(scoped.map(k=>k.keyword));
  const pts=st.hist.map(h=>{const v=[...h.pos].filter(([k,p])=>names.has(k)&&p!=null).map(x=>x[1]);return v.length?{d:h.date,avg:sum(v)/v.length,n:v.length}:null}).filter(Boolean);
  if(pts.length<2)return '<p class="aumsg">Not enough tracking history yet for a trend.</p>';
  const w=1000,h=190,l=34,r=12,t=12,b=24,lo=Math.max(1,Math.floor(Math.min(...pts.map(p=>p.avg))-1)),hi=Math.ceil(Math.max(...pts.map(p=>p.avg))+1);
  const x=i=>l+(w-l-r)*i/(pts.length-1),y=v=>t+(h-t-b)*(v-lo)/(hi-lo||1);
  const step=Math.max(1,Math.ceil((hi-lo)/4)),ticks=[];for(let v=lo;v<=hi;v+=step)ticks.push(v);
  const d=pts.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(p.avg).toFixed(1)).join('');
  const every=Math.ceil(pts.length/7);
  return `<div class="rtchart"><div class="rtcharthead"><b>Average position</b><span>Weekly, ${esc(datestr(pts[0].d,false))} to ${esc(datestr(pts[pts.length-1].d,false))} · ${dec(pts[0].avg)} to ${dec(pts[pts.length-1].avg)} · lower is better</span></div><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Average position of tracked keywords by week">${ticks.map(v=>`<line x1="${l}" x2="${w-r}" y1="${y(v)}" y2="${y(v)}" stroke="#e6ecea"/><text x="${l-8}" y="${y(v)+4}" text-anchor="end" class="rtax">${v}</text>`).join('')}<path d="${d}" fill="none" stroke="#f28c28" stroke-width="2.4" stroke-linejoin="round"/>${pts.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.avg)}" r="4" fill="#fff" stroke="#f28c28" stroke-width="2"><title>${esc(datestr(p.d))}: average position ${dec(p.avg)}, ${p.n} keywords in the top 100</title></circle>${i%every===0||i===pts.length-1?`<text x="${x(i)}" y="${h-6}" text-anchor="${i===0?'start':i===pts.length-1?'end':'middle'}" class="rtax">${esc(datestr(p.d,false))}</text>`:''}`).join('')}</svg></div>`;
 }
 const kd=n=>n==null?'<span class="rtkd">N/A</span>':`<span class="rtkd" data-l="${n>70?4:n>30?3:n>10?2:1}">${n}</span>`;
 function drawTracker(){
  const el=$('autracker');if(!el)return;
  if(st.err){el.innerHTML=fail(st.err);return}
  if(!st.rows){el.innerHTML=wait;return}
  const all=st.rows,tags=[...new Set(all.flatMap(k=>k.tags||[]))].sort();
  const scoped=all.filter(k=>!st.tag||(st.tag==='__none'?!(k.tags||[]).length:(k.tags||[]).includes(st.tag)));
  const ranked=scoped.filter(k=>k.position!=null),n=scoped.length;
  const avg=ranked.length?sum(ranked.map(k=>k.position))/ranked.length:null;
  const traffic=sum(scoped.map(k=>k.traffic||0)),tdiff=sum(scoped.map(k=>k.traffic_diff||0));
  const cnt={up:0,down:0,new:0,lost:0,same:0};scoped.forEach(k=>cnt[state(k)]++);
  const groups=[['1 to 3',k=>k.position!=null&&k.position<=3,'#078365'],['4 to 10',k=>k.position>3&&k.position<=10,'#4fb596'],['11 to 20',k=>k.position>10&&k.position<=20,'#f0b84a'],['21 to 50',k=>k.position>20&&k.position<=50,'#ef8a4c'],['51 to 100',k=>k.position>50,'#d9605b'],['Not in top 100',k=>k.position==null,'#cdd6d4']].map(([t,f,c])=>[t,scoped.filter(f).length,c]);
  const feats={};scoped.forEach(k=>[...new Set((k.serp_features||[]).map(f=>FEAT[f]).filter(Boolean))].forEach(f=>feats[f]=(feats[f]||0)+1));
  const topFeat=Object.entries(feats).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const q=st.q.trim().toLowerCase();
  const F=st.f,feat=k=>[...new Set((k.serp_features||[]).map(x=>FEAT[x]).filter(Boolean))],ptype=k=>{const p=path(safe(k.url));return p?Live.classify(p):''};
  const TEST={
   pos:{top3:k=>k.position!=null&&k.position<=3,top10:k=>k.position!=null&&k.position<=10,p4:k=>k.position>3&&k.position<=10,p11:k=>k.position>10&&k.position<=20,p21:k=>k.position>20&&k.position<=50,p51:k=>k.position>50,none:k=>k.position==null},
   vol:{v1000:k=>(k.volume||0)>=1000,v100:k=>(k.volume||0)>=100&&k.volume<1000,v0:k=>(k.volume||0)<100},
   kd:{easy:k=>k.keyword_difficulty!=null&&k.keyword_difficulty<=10,med:k=>k.keyword_difficulty>10&&k.keyword_difficulty<=30,hard:k=>k.keyword_difficulty>30&&k.keyword_difficulty<=70,super:k=>k.keyword_difficulty>70}};
  const pass=k=>(!F.pos||TEST.pos[F.pos](k))&&(!F.vol||TEST.vol[F.vol](k))&&(!F.kd||TEST.kd[F.kd](k))&&(!F.loc||k.country===F.loc)&&(!F.feat||feat(k).includes(F.feat))&&(!F.type||ptype(k)===F.type);
  const locs=[...new Set(scoped.map(k=>k.country).filter(Boolean))].sort(),featList=Object.keys(feats).sort((a,b)=>feats[b]-feats[a]),types=[...new Set(scoped.map(ptype).filter(Boolean))].sort();
  const TN={Blog:'Blog',City:'City pages',University:'University pages',Property:'Property pages',Area:'Area pages',Homepage:'Homepage',Country:'Country pages',Other:'Other pages'};
  const sel=(id,label,opts)=>`<label class="rtsel">${label}<select data-rtf="${id}"><option value="">All</option>${opts.map(([v,t])=>`<option value="${esc(v)}"${F[id]===v?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
  const active=Object.values(F).filter(Boolean).length;
  let rows=scoped.filter(k=>pass(k)&&(!q||String(k.keyword).toLowerCase().includes(q))&&(st.move==='all'||(st.move==='up'?['up','new'].includes(state(k)):st.move==='down'?['down','lost'].includes(state(k)):state(k)===st.move)));
  const key={keyword:k=>String(k.keyword).toLowerCase(),position:k=>k.position==null?999:k.position,change:k=>{const s=state(k);return s==='new'?500:s==='lost'?-500:move(k)||0},volume:k=>k.volume||0,kd:k=>k.keyword_difficulty==null?-1:k.keyword_difficulty,traffic:k=>k.traffic||0,tdiff:k=>k.traffic_diff||0,updated:k=>k.serp_updated||''}[st.sort];
  rows=rows.slice().sort((a,b)=>{const x=key(a),y=key(b);return (x<y?-1:x>y?1:0)*st.dir});
  const shown=st.more?rows:rows.slice(0,25);
  const th=(k,t,cls)=>`<th scope="col"${cls?` class="${cls}"`:''} aria-sort="${st.sort===k?(st.dir>0?'ascending':'descending'):'none'}"><button data-rtsort="${k}">${t}${st.sort===k?(st.dir>0?' ↑':' ↓'):''}</button></th>`;
  const change=k=>{const s=state(k),m=move(k);return s==='new'?'<span class="badge up">New</span>':s==='lost'?'<span class="badge loss">Lost</span>':s==='same'?(k.position==null?'':'<span class="rtflat">0</span>'):`<span class="rtmove ${s==='up'?'up':'loss'}">${s==='up'?'▲':'▼'} ${Math.abs(m)}</span>`};
  const tchange=k=>{const d=k.traffic_diff||0;return d?`<span class="rtmove ${d>0?'up':'loss'}">${signed(d)}</span>`:''};
  const updated=all.map(k=>k.serp_updated||'').sort().pop();
  el.innerHTML=`
<div class="rtbar">
 <label class="rtsel">Compare with<select id="rtcmp">${[[7,'7 days ago'],[30,'30 days ago'],[90,'3 months ago']].map(([v,t])=>`<option value="${v}"${st.cmp===v?' selected':''}>${t}</option>`).join('')}</select></label>
 <label class="rtsel">Tag<select id="rttag"><option value="">All tags</option>${tags.map(t=>`<option value="${esc(t)}"${st.tag===t?' selected':''}>${esc(t)}</option>`).join('')}<option value="__none"${st.tag==='__none'?' selected':''}>No tag</option></select></label>
 <input id="rtq" type="search" placeholder="Search keywords" aria-label="Search keywords" value="${esc(st.q)}">
 <span class="rtmeta">Desktop · ${count(n)} keywords${updated?' · checked '+esc(datestr(String(updated).slice(0,10),false)):''}</span>
</div>
<div class="rttiles">
 <div class="rttile"><span>Average position</span><strong>${avg==null?'N/A':dec(avg)}</strong><small>${count(ranked.length)} of ${count(n)} keywords rank in the top 100</small></div>
 <div class="rttile"><span>Traffic</span><strong>${count(traffic)}</strong><small>${tdiff?`<b class="${tdiff>0?'up':'loss'}">${signed(tdiff)}</b> `:''}est. visits a month from these keywords</small></div>
 <div class="rttile"><span>Positions</span><div class="rtstack">${groups.map(([t,c,col])=>c?`<i style="flex:${c};background:${col}" title="${t}: ${c}"></i>`:'').join('')}</div><div class="rtlegend">${groups.map(([t,c,col])=>`<span><i style="background:${col}"></i>${t} <b>${c}</b></span>`).join('')}</div></div>
 <div class="rttile"><span>Movement</span><div class="rtmoves"><b class="up">▲ ${cnt.up+cnt.new}</b><b class="loss">▼ ${cnt.down+cnt.lost}</b></div><small>${cnt.new} new in the top 100, ${cnt.lost} dropped out</small>${topFeat.length?`<small>On these results pages: ${topFeat.map(([f,c])=>esc(f)+' '+c).join(', ')}</small>`:''}</div>
</div>
${trendChart(scoped)}
<div class="rtfilter"><div class="segments">${[['all','All'],['up','Improved'],['down','Declined'],['new','New'],['lost','Lost']].map(([v,t])=>`<button data-rtmove="${v}" aria-pressed="${st.move===v}">${t}</button>`).join('')}</div><span>${count(rows.length)} of ${count(n)} keywords</span></div>
<div class="rtbar rtfilters">${sel('pos','Position',[['top3','Top 3'],['top10','Top 10'],['p4','4 to 10'],['p11','11 to 20'],['p21','21 to 50'],['p51','51 to 100'],['none','Not in top 100']])}${sel('vol','Volume',[['v1000','1,000 and over'],['v100','100 to 999'],['v0','Under 100']])}${sel('kd','KD',[['easy','0 to 10, easy'],['med','11 to 30, medium'],['hard','31 to 70, hard'],['super','71 and over, very hard']])}${sel('feat','SERP feature',featList.map(f=>[f,f]))}${sel('type','Ranking page',types.map(t=>[t,TN[t]||t]))}${locs.length>1?sel('loc','Location',locs.map(l=>[l,l])):''}${active?`<button class="textlink" id="rtclear">Clear ${active} filter${active>1?'s':''}</button>`:''}</div>
<div class="autable rttable"><table><thead><tr>${th('keyword','Keyword')}<th scope="col">Location</th><th scope="col">SERP features</th>${th('position','Position')}${th('change','Change')}${th('volume','Volume')}${th('kd','KD')}${th('traffic','Traffic')}${th('tdiff','Change')}<th scope="col" class="rturl">URL</th>${th('updated','Updated')}</tr></thead><tbody>${shown.map(k=>{
   const f=[...new Set((k.serp_features||[]).map(x=>FEAT[x]).filter(Boolean))],u=safe(k.url);
   return `<tr><td><span class="rtkw">${esc(k.keyword)}</span>${(k.tags||[]).map(t=>`<span class="rttag">${esc(t)}</span>`).join('')}</td><td>${esc(k.country||'')}</td><td class="rtfeat">${f.slice(0,5).map(x=>`<abbr title="${esc(x)}"${x==='AI Overview'?' class="ai"':''}>${esc(SHORT[x]||x.slice(0,3))}</abbr>`).join('')}</td><td><b>${k.position==null?'<span class="rtnone">Not in top 100</span>':k.position}</b></td><td>${change(k)}</td><td>${num(k.volume)}</td><td>${kd(k.keyword_difficulty)}</td><td>${k.traffic?count(k.traffic):'0'}</td><td>${tchange(k)}</td><td class="rturl">${u?`<a href="${esc(u)}" target="_blank" rel="noopener" title="${esc(u)}">${esc(path(u))}</a>`:''}</td><td>${k.serp_updated?esc(datestr(String(k.serp_updated).slice(0,10),false)):''}</td></tr>`}).join('')||'<tr><td colspan="11">No keywords match.</td></tr>'}</tbody></table></div>
${rows.length>25?`<button class="textlink rtmore" id="rtmore">${st.more?'Show top 25':'Show all '+count(rows.length)}</button>`:''}`;
 }

 function render(){
  view().innerHTML=`
<div class="intro"><div><h1>Authority &amp; keywords</h1><p id="audate">Backlink strength and keyword positions from Ahrefs.</p></div><div class="controls"><button class="quiet" id="aurefresh">Refresh Ahrefs data</button></div></div>
<div class="aucards" id="aucards"><div class="box aubox aufull">${wait}</div></div>
<section class="box aubox"><div class="flex rthead"><h2>Keyword rankings</h2><span class="sub">Ahrefs Rank Tracker, project Beststudenthalls</span></div><div id="autracker">${wait}</div></section>
<div class="pair">
<section class="box aubox"><h2>Authority over time</h2><p class="sub">Domain Rating and referring domains by month, last 12 months</p><div id="auhistory" class="auhist">${wait}</div></section>
<section class="box aubox"><h2>Keyword positions</h2><p class="sub">Organic keywords by ranking position</p><div id="aubuckets">${wait}</div></section>
</div>
<div class="pair">
<section class="box aubox"><h2>Top referring domains</h2><p class="sub">Live linking sites with the highest Domain Rating</p><div id="audomains">${wait}</div></section>
<section class="box aubox"><h2>Against competitors</h2><p class="sub">Sites that rank for the same keywords in the UK</p><div id="aurivals">${wait}</div></section>
</div>`;
  cards();tracker();history();buckets();domains();rivals();
 }
 function show(tab){
  const au=tab==='authority';
  $('viewTraffic').hidden=au;view().hidden=!au;
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));
  if(au&&!started){started=true;render()}
  if(!au&&typeof drawGraph==='function')drawGraph();
 }
 document.addEventListener('click',e=>{
  const t=e.target.closest('[data-tab]');if(t)return show(t.dataset.tab);
  if(e.target.closest('#aurefresh')){since=Date.now();st.hist=null;return render()}
  const s=e.target.closest('[data-rtsort]');if(s){const k=s.dataset.rtsort;if(st.sort===k)st.dir=-st.dir;else{st.sort=k;st.dir=k==='keyword'||k==='position'?1:-1}return drawTracker()}
  const m=e.target.closest('[data-rtmove]');if(m){st.move=m.dataset.rtmove;st.more=false;return drawTracker()}
  if(e.target.closest('#rtmore')){st.more=!st.more;drawTracker()}
  if(e.target.closest('#rtclear')){for(const k in st.f)st.f[k]='';st.more=false;drawTracker()}
 });
 document.addEventListener('change',e=>{
  if(e.target.id==='rtcmp'){st.cmp=+e.target.value;tracker()}
  if(e.target.id==='rttag'){st.tag=e.target.value;st.more=false;drawTracker()}
  if(e.target.dataset&&e.target.dataset.rtf){st.f[e.target.dataset.rtf]=e.target.value;st.more=false;drawTracker()}
 });
 document.addEventListener('input',e=>{
  if(e.target.id!=='rtq')return;
  st.q=e.target.value;const pos=e.target.selectionStart;drawTracker();
  const i=$('rtq');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch{}}
 });
})();
