// Page type health: which page types are up or down against the comparison, and why.
var Health=(function(){
 const NAMES={Blog:'Blog pages',City:'City pages',University:'University pages',Property:'Property pages',Area:'Area pages',Homepage:'Homepage',Country:'Country pages',Other:'Other pages',tr:'Turkish subfolder',ja:'Japanese subfolder'};
 const ORDER=['City','University','Property','Area','Homepage','Country','Other'];
 let rows=[],asked=0,open=false;
 const then=()=>state.cmp==='yoy'?'last year':'the previous period';
 const group=path=>Live.classify(path);
 const inGroup=(path,key)=>key==='tr'||key==='ja'?inLang(path,key):group(path)===key;
 const pc=(a,b)=>b?100*(a-b)/b:null;
 const pctText=(a,b)=>b?signed(pc(a,b),v=>dec(v,Math.abs(pc(a,b))<10?1:0)+'%'):a?'new':'0%';
 const change=(a,b)=>`<span class="${tone(a-b)}">${signed(a-b)}${b?' ('+pctText(a,b)+')':a?', new':''}</span>`;
 function sums(pages){
  const out={};
  for(const [k,m] of pages){const g=group(k),o=out[g]||(out[g]={c:0,i:0,w:0,n:0});o.c+=m.c;o.i+=m.i;o.w+=m.w;if(m.c)o.n++}
  return out;
 }
 function build(brand){
  const A=sums(now.pages),B=sums(old.pages),c=(S,k)=>(S[k]||{c:0}).c;
  const all=[Object.values(A).reduce((s,o)=>s+o.c,0),Object.values(B).reduce((s,o)=>s+o.c,0)];
  const r=[];
  const row=(key,name,a,b,o={})=>r.push(Object.assign({key,name,a,b},o));
  row('Blog',NAMES.Blog,c(A,'Blog'),c(B,'Blog'),{why:true,head:true});
  const rest=ORDER.filter(k=>c(A,k)||c(B,k)),old0=rest.filter(k=>c(B,k)>0),fresh=rest.filter(k=>!c(B,k));
  for(const k of old0)row(k,NAMES[k],c(A,k),c(B,k),{why:true,sub:true});
  if(fresh.length){
   row('est','Pages that had clicks '+then(),old0.reduce((s,k)=>s+c(A,k),0),old0.reduce((s,k)=>s+c(B,k),0),{sub:true,total:true});
   for(const k of fresh)row(k,NAMES[k]+', no clicks '+then(),c(A,k),0,{why:true,sub:true,fresh:true});
  }
  row('rest','Rest of the site, everything that is not the blog',all[0]-c(A,'Blog'),all[1]-c(B,'Blog'),{total:true,head:true});
  row('all','All pages',all[0],all[1],{why:true,total:true,head:true});
  for(const l of ['tr','ja']){const s=P=>{let t=0;for(const [k,m] of P)if(inLang(k,l))t+=m.c;return t},x=s(now.pages),y=s(old.pages);if(x||y)row(l,'Of which '+NAMES[l]+', all page types',x,y,{why:true,sub:true,cut:true})}
  if(brand){
   row('brand','Of which branded searches, with Best Student Halls in them',brand.curr[0],brand.old[0],{why:true,sub:true,cut:true});
   row('nonbrand','Of which non branded searches, hidden searches included',all[0]-brand.curr[0],all[1]-brand.old[0],{why:true,sub:true,cut:true});
  }
  r.all=all;r.fresh=fresh;r.old0=old0;
  return r;
 }
 function story(){
  const get=k=>rows.find(r=>r.key===k),rest=get('rest'),blog=get('Blog'),est=get('est'),all=rows.all;
  const dir=(a,b)=>!b?'new':a===b?'flat':(a>b?'up ':'down ')+pctText(a,b).replace(/^[+−]/,'');
  let t=`The blog is ${dir(blog.a,blog.b)} against ${then()} (${count(blog.b)} to ${count(blog.a)} clicks). The rest of the site is ${dir(rest.a,rest.b)} (${count(rest.b)} to ${count(rest.a)}).`;
  if(est){
   const add=rows.filter(r=>r.fresh);
   t+=` That figure includes ${count(add.reduce((s,r)=>s+r.a,0))} clicks from groups with none ${then()}: ${add.map(r=>NAMES[r.key]+' '+count(r.a)).join(', ')}. Leave those out and the pages that had clicks ${then()} are ${dir(est.a,est.b)} (${count(est.b)} to ${count(est.a)}).`;
  }
  const movers=rows.filter(r=>r.sub&&r.why&&!r.fresh&&!r.cut&&r.b).sort((p,s)=>Math.abs(s.a-s.b)-Math.abs(p.a-p.b)).slice(0,2);
  if(movers.length)t+=' '+movers.map(r=>NAMES[r.key]+': '+dir(r.a,r.b)).join('. ')+'.';
  const br=get('brand');
  if(br)t+=` Branded searches bring ${dec(100*br.a/all[0])}% of clicks (${count(br.b)} to ${count(br.a)}). Non branded is everything else, so it includes the searches Google hides.`;
  return t;
 }
 function draw(){
  const all=rows.all;
  $('healthtable').innerHTML=`<div class="htable"><table><thead><tr><th scope="col">Page type</th><th scope="col">This period</th><th scope="col">${state.cmp==='yoy'?'Same days last year':'Previous period'}</th><th scope="col">Change in clicks</th><th scope="col">Share of all clicks</th></tr></thead><tbody>${rows.filter(r=>open||r.head).map(r=>`<tr class="${r.total?'htotal ':''}${r.head?'hhead':''}"><td class="${r.sub?'hsub':''}">${esc(r.name)}</td><td>${count(r.a)}</td><td>${count(r.b)}</td><td>${change(r.a,r.b)}${r.why?` <button class="whybtn" data-why="${esc(r.key)}" aria-label="Why did ${esc(r.name)} change?">Why?</button>`:'<span class="whygap"></span>'}</td><td>${all[0]?Math.round(100*r.a/all[0])+'%':'N/A'}</td></tr>`).join('')}</tbody></table></div>
<div class="hfoot"><button class="topbtn" id="healthtoggle" aria-expanded="${open}">${open?'Hide detail':'Show every page type'}${icon('down')}</button>${open?'':`<span>${rows.length-rows.filter(r=>r.head).length} more rows: each page type, new groups, branded and non branded</span>`}</div>${open?`<div class="hread"><b>How to read it.</b> ${esc(story())}</div>`:''}`;
  $('healthnote').hidden=!open;
  $('healthnote').textContent=`Clicks, ${period(now)} against ${period(old)}. Every figure uses Google's page by page count, so the page types add up to All pages and All pages matches the Google clicks card. The rows under All pages are other ways to cut the same total: Turkish and Japanese pages are already inside their page type rows. Area pages are the ${AREAS.count} listed in the sitemap on ${AREAS.date}.`;
 }
 document.addEventListener('click',e=>{if(e.target.closest('#healthtoggle')){open=!open;draw()}});
 function render(){
  if(!$('health'))return;
  const empty=t=>{rows=[];$('healthtable').innerHTML=`<p class="sub hempty">${t}</p>`;$('healthnote').textContent=''};
  $('healthsub').textContent='Google clicks · '+reportPeriod;
  if(!live||!now.pages||!old.pages){empty(Live.ready&&Live.wanted&&Live.status.state!=='error'?'Loading…':'This table needs live Search Console data.');return}
  rows=build(null);draw();
  const id=++asked,n=state.n,cmp=state.cmp;
  Live.brand(n,cmp).then(b=>{if(b&&id===asked&&live&&state.n===n&&state.cmp===cmp){rows=build(b);draw()}});
 }

 // ---- Why? ----
 const ctr=t=>t[1]?100*t[0]/t[1]:null;
 function reasons(key,t0,t1,pagesNow,pagesOld,row){
  const out=[],dC=t1[0]-t0[0];
  if(!t0[0]&&t1[0]){out.push(['fact',`These pages had no clicks ${then()}. All ${count(t1[0])} clicks are new.`]);return out}
  const dI=pc(t1[1],t0[1]),c0=ctr(t0),c1=ctr(t1),dP=null;
  // Split the click change into "shown less or more" and "clicked less or more".
  const fromImp=(t1[1]-t0[1])*(c0||0)/100,fromCtr=dC-fromImp;
  out.push(['fact',`Clicks went from ${count(t0[0])} to ${count(t1[0])} (${pctText(t1[0],t0[0])}). Impressions ${pctText(t1[1],t0[1])}, CTR ${c0==null?'N/A':dec(c0,2)+'%'} to ${c1==null?'N/A':dec(c1,2)+'%'}.`]);
  if(Math.abs(dC)>=5)out.push(['fact',`Of the ${signed(dC)} clicks, about ${signed(Math.round(fromImp))} come from being shown ${fromImp<0?'less':'more'} often and about ${signed(Math.round(fromCtr))} from people clicking ${fromCtr<0?'less':'more'} when shown.`]);
  if(dP!=null&&dP>=1.5&&dC<0)out.push(['inf',`Rankings slipped by ${dec(dP)} places on average. Lower positions get fewer clicks, so this is the first thing to fix.`]);
  if(dP!=null&&dP>=1.5&&dI>15)out.push(['inf',`Impressions rose while average position fell. That usually means the pages now show for many new searches at low positions, which pulls the average down without hurting the old rankings. Check the search terms below before treating this as a ranking loss.`]);
  if(dI!=null&&dI<=-10&&(dP==null||Math.abs(dP)<1.5))out.push(['inf','The pages were shown less. That points to lower search demand, or pages dropping out of the index. Check Search Console, Pages, "Crawled, currently not indexed".']);
  if(c0&&c1&&c1<c0*.85&&(dP==null||dP<1.5)&&(dI==null||dI>-10))out.push(['inf','The pages are shown about as often, but fewer people click. AI Overviews, new search features above the result, or a weaker title and snippet are the usual causes.']);
  if(dC>0&&dI>10&&fromImp>fromCtr)out.push(['inf','The gain comes mostly from being shown for more searches.']);
  if(dC>0&&fromCtr>fromImp&&dP!=null&&dP<=-1)out.push(['inf',`Rankings improved by ${dec(-dP)} places on average and more people click.`]);
  // Concentration: is it one page or the whole group?
  if(pagesNow){
   const moves=[];
   for(const k of new Set([...pagesNow.keys(),...pagesOld.keys()])){const d=(pagesNow.get(k)||{c:0}).c-(pagesOld.get(k)||{c:0}).c;if(d&&Math.sign(d)===Math.sign(dC))moves.push([k,d])}
   moves.sort((p,s)=>Math.abs(s[1])-Math.abs(p[1]));
   const same=moves.reduce((s,m)=>s+m[1],0);
   if(moves.length&&Math.abs(dC)>=10){
    const top=moves[0],share=Math.round(100*top[1]/same);
    if(share>=40)out.push(['fact',`One page drives it: ${top[0]} moved ${signed(top[1])} clicks, ${share}% of all ${dC<0?'losses':'gains'} in this group.`]);
    else out.push(['fact',`The change is spread out: ${count(moves.length)} pages ${dC<0?'lost':'gained'} clicks and the biggest one is only ${share}% of it. That points to a group wide cause, not one page.`]);
   }
  }
  return out;
 }
 function moversTable(title,list,head){
  if(!list.length)return '';
  return `<h3>${title}</h3><div class="htable"><table><thead><tr><th>${head}</th><th>Now</th><th>Before</th><th>Change</th></tr></thead><tbody>${list.map(([k,x,y,isPage])=>`<tr><td>${isPage?link(k):esc(k)}</td><td>${count(x[0])}</td><td>${count(y[0])}</td><td class="${tone(x[0]-y[0])}">${signed(x[0]-y[0])}</td></tr>`).join('')}</tbody></table></div>`;
 }
 function diff(a,b,isPage){
  const cell=m=>!m?[0,0,null]:Array.isArray(m)?m:[m.c,m.i,m.i?m.w/m.i:null],list=[];
  for(const k of new Set([...a.keys(),...b.keys()])){const x=cell(a.get(k)),y=cell(b.get(k));if(x[0]!==y[0])list.push([k,x,y,isPage])}
  list.sort((p,s)=>Math.abs(s[1][0]-s[2][0])-Math.abs(p[1][0]-p[2][0]));
  return {down:list.filter(r=>r[1][0]<r[2][0]).slice(0,5),up:list.filter(r=>r[1][0]>r[2][0]).slice(0,5)};
 }
 async function why(key){
  const row=rows.find(r=>r.key===key);if(!row)return;
  const pick=pages=>key==='all'?pages:key==='brand'||key==='nonbrand'?null:new Map([...pages].filter(([k])=>inGroup(k,key)));
  const pn=pick(now.pages),po=pick(old.pages);
  $('modalHeading').textContent='Why: '+row.name;
  $('body').innerHTML=`<p>${count(row.b)} to ${count(row.a)} clicks, ${esc(period(now))} against ${esc(period(old))}.</p><p class="sub">Checking Search Console for this group…</p>`;
  if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;
  const n=state.n,cmp=state.cmp,w=await Live.why(n,cmp,key);
  if(!$('modal').open||$('modalHeading').textContent!=='Why: '+row.name)return;
  const t1=w?w.curr:[row.a,0,null],t0=w?w.old:[row.b,0,null];
  // Search filters drop the searches Google hides, so non branded keeps the table's own click counts.
  if(key==='nonbrand'){t1[0]=row.a;t0[0]=row.b}
  const rs=w&&key!=='nonbrand'?reasons(key,t0,t1,pn,po,row):[['fact',`Clicks went from ${count(row.b)} to ${count(row.a)} (${pctText(row.a,row.b)}).`]];
  let body=`<h3>What the data says</h3><ul class="hwhy">${rs.map(([k,t])=>`<li>${k==='inf'?'<span class="hinf">Inference</span> ':''}${esc(t)}</li>`).join('')}</ul>`;
  if(!w)body+='<p class="sub">Search Console didn’t return the detail for this group. Use Refresh data and try again.</p>';
  if(pn){const d=diff(pn,po,true);body+=moversTable(row.a<row.b?'Pages that lost the most clicks':'Pages that gained the most clicks',row.a<row.b?d.down:d.up,'Page')+moversTable(row.a<row.b?'Pages that gained':'Pages that lost',row.a<row.b?d.up:d.down,'Page')}
  if(w){const d=diff(w.qcurr,w.qold,false);body+=moversTable('Searches that lost the most clicks',d.down,'Search')+moversTable('Searches that gained the most clicks',d.up,'Search')+'<p class="sub">Search rows cover the top 500 searches per period. Google hides rare searches, so they add up to less than the total.</p>'}
  const next=row.a<row.b?['Open the top losing page and compare its title and content with the pages now ranking above it.','Check the losing searches in Google and note what sits above the result: AI Overview, map, video or a competitor.','In Search Console, Pages, check the losing URLs are still indexed.']:['Note what the top gaining pages have in common and repeat it on similar pages.','Check the gaining searches still point to the right page.'];
  body+=`<h3>What to check next</h3><ol class="hnext">${next.map(t=>`<li>${t}</li>`).join('')}</ol>`;
  $('body').innerHTML=body;
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-why]');if(b)why(b.dataset.why)});
 return {render};
})();
