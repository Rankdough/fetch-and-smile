// Authority & keywords tab. SAMPLE LAYOUT ONLY: every number below is a placeholder, not Ahrefs data.
(function(){
 const S={
  cards:[['Domain Rating','00','+0','rank'],['Referring domains','0,000','+00','globe'],['Backlinks','00,000','+000','compare'],['Organic keywords','0,000','+000','clicks'],['Keywords in top 3','000','+00','spark'],['Keywords in top 10','000','+00','rank']],
  trend:[42,43,43,44,46,45,47,48,48,50,51,53],
  buckets:[['1 to 3',12],['4 to 10',28],['11 to 20',34],['21 to 50',58],['51 to 100',41]],
  keywords:Array.from({length:8},(_,i)=>['sample keyword '+(i+1),'00','+0','0,000','/sample-page-'+(i+1)+'/']),
  domains:Array.from({length:6},(_,i)=>['sample-domain-'+(i+1)+'.com','00','000','0 Xxx 2026']),
  rivals:[['beststudenthalls.com','00','0,000','0,000'],['competitor-one.com','00','0,000','0,000'],['competitor-two.com','00','0,000','0,000'],['competitor-three.com','00','0,000','0,000']]
 };
 const table=(cols,rows)=>`<div class="autable"><table><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 function line(v){
  const w=600,h=170,lo=Math.min(...v)-2,hi=Math.max(...v)+2,x=i=>10+(w-20)*i/(v.length-1),y=n=>h-14-(h-28)*(n-lo)/(hi-lo);
  const d=v.map((n,i)=>(i?'L':'M')+x(i)+' '+y(n)).join('');
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L${x(v.length-1)} ${h}H${x(0)}Z" fill="#05997418"/><path d="${d}" fill="none" stroke="#078365" stroke-width="2.2" stroke-dasharray="6 5" vector-effect="non-scaling-stroke"/></svg>`;
 }
 function render(){
  const max=Math.max(...S.buckets.map(b=>b[1]));
  $('viewAuthority').innerHTML=`
<div class="intro"><div><h1>Authority &amp; keywords</h1><p>Backlink strength and keyword positions from Ahrefs.</p></div></div>
<div class="sample" role="note"><b>Sample layout.</b> Ahrefs is not connected to this report yet. Every number, keyword and domain on this tab is a placeholder.</div>
<div class="aucards">${S.cards.map(([t,v,c,ic])=>`<div class="box aucard"><span class="iconlabel">${icon(ic)}${t}</span><strong>${v}</strong><span class="base">${c} vs comparison</span></div>`).join('')}</div>
<div class="pair">
<section class="box aubox"><h2>Authority over time</h2><p class="sub">Domain Rating and referring domains by month</p><div class="auchart">${line(S.trend)}</div></section>
<section class="box aubox"><h2>Keyword positions</h2><p class="sub">Organic keywords by ranking position</p>${S.buckets.map(([n,v])=>`<div class="aubar"><span>${n}</span><i><b style="width:${100*v/max}%"></b></i><em>000</em></div>`).join('')}</section>
</div>
<section class="box aubox"><div class="flex"><h2>Keyword rankings</h2><div class="segments" aria-hidden="true"><button aria-pressed="true" tabindex="-1">All</button><button tabindex="-1">Improved</button><button tabindex="-1">Declined</button></div></div><p class="sub">Tracked keywords with position, change, monthly search volume and ranking page</p>${table(['Keyword','Position','Change','Volume','Ranking page'],S.keywords)}</section>
<div class="pair">
<section class="box aubox"><h2>Top referring domains</h2><p class="sub">Sites that link to Best Student Halls</p>${table(['Domain','DR','Links','First seen'],S.domains)}</section>
<section class="box aubox"><h2>Against competitors</h2><p class="sub">Authority and keyword footprint side by side</p>${table(['Site','DR','Ref. domains','Keywords'],S.rivals)}</section>
</div>`;
 }
 function show(tab){
  const au=tab==='authority';
  $('viewTraffic').hidden=au;$('viewAuthority').hidden=!au;
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));
  if(au&&!$('viewAuthority').innerHTML)render();
  if(!au&&typeof drawGraph==='function')drawGraph();
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)show(b.dataset.tab)});
})();
