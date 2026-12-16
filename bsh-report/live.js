'use strict';
// Live Google Search Console data, read through the viewer's GSC connector.
// The page starts on the saved snapshot in data.js and swaps to live data once it loads.
var Live=(function(){
 const SERVER='GSC',TOOL='search_analytics',SITE='sc-domain:beststudenthalls.com';
 const HOST='https://www.beststudenthalls.com';
 const H='^https://www\\.beststudenthalls\\.com(/(ja|tr))?';
 const RX={
  home:H+'/?(\\?.*)?$',
  blog:H+'/blog/',
  uni:H+'/property/',
  city:H+'(/[a-z]{2}/[^/]+/student-accommodation/|/student-accommodation/[^/?]+)',
  blogUni:H+'/(blog|property)/',
  country:H+'/[a-z]{2}/?(\\?.*)?$',
  deep:H+'/[a-z]{2}/[^/?]+/[^/?]+',
  notProp:H+'(/blog/|/property/|/[a-z]{2}/[^/]+/student-accommodation/|/student-accommodation/[^/?]+)',
  area:H+'/('+AREAS.rx+')/?(\\?.*)?$',
  known:H+'(/blog/|/property/|/[a-z]{2}/[^/?]+/[^/?]+|/student-accommodation/[^/?]+|/[a-z]{2}/?(\\?.*)?$|/?(\\?.*)?$)'
 };
 const inc=e=>({dimension:'page',operator:'includingRegex',expression:e});
 const exc=e=>({dimension:'page',operator:'excludingRegex',expression:e});
 const TYPES={
  Blog:[inc(RX.blog)],
  City:[inc(RX.city),exc(RX.blogUni)],
  University:[inc(RX.uni)],
  Property:[inc(RX.deep),exc(RX.notProp),exc(RX.area)],
  Area:[inc(RX.area)],
  Homepage:[inc(RX.home)],
  Country:[inc(RX.country),exc(RX.home)],
  Other:[exc(RX.known)]
 };
 const LANG={ja:inc('^https://www\\.beststudenthalls\\.com/ja(/|$)'),tr:inc('^https://www\\.beststudenthalls\\.com/tr(/|$)')};
 const P='^(?:/(?:ja|tr))?';
 const CL=[['Homepage',new RegExp(P+'/?(\\?.*)?$')],['Blog',new RegExp(P+'/blog/')],['University',new RegExp(P+'/property/')],
  ['City',new RegExp(P+'(/[a-z]{2}/[^/]+/student-accommodation/|/student-accommodation/[^/?]+)')],
  ['Country',new RegExp(P+'/[a-z]{2}/?(\\?.*)?$')],['Area',new RegExp(P+'/('+AREAS.rx+')/?(\\?.*)?$')],['Property',new RegExp(P+'/[a-z]{2}/[^/?]+/[^/?]+')]];
 function classify(key){
  if(!key.startsWith('/'))return 'Other';
  for(const [t,r] of CL)if(r.test(key))return t;
  return 'Other';
 }
 const TRACK=/^(utm_[a-z_]+|gclid|gbraid|wbraid|gad_source|gad_campaignid|fbclid|msclkid|srsltid|mc_cid|mc_eid|_ga|_gl|ref)$/i;
 function pageKey(url){
  if(typeof url!=='string'||!url.startsWith('https://'))return null;
  let u=url;const h=u.indexOf('#');if(h>=0)u=u.slice(0,h);
  const q=u.indexOf('?');
  if(q>=0){const keep=u.slice(q+1).split('&').filter(p=>p&&!TRACK.test(p.split('=')[0]));u=u.slice(0,q)+(keep.length?'?'+keep.join('&'):'')}
  if(u===HOST)return '/';
  return u.startsWith(HOST+'/')?u.slice(HOST.length):u;
 }
 const A3='abw:AW,afg:AF,ago:AO,aia:AI,ala:AX,alb:AL,and:AD,are:AE,arg:AR,arm:AM,asm:AS,ata:AQ,atg:AG,aus:AU,aut:AT,aze:AZ,bdi:BI,bel:BE,ben:BJ,bes:BQ,bfa:BF,bgd:BD,bgr:BG,bhr:BH,bhs:BS,bih:BA,blm:BL,blr:BY,blz:BZ,bmu:BM,bol:BO,bra:BR,brb:BB,brn:BN,btn:BT,bwa:BW,caf:CF,can:CA,che:CH,chl:CL,chn:CN,civ:CI,cmr:CM,cod:CD,cog:CG,cok:CK,col:CO,com:KM,cpv:CV,cri:CR,cub:CU,cuw:CW,cym:KY,cyp:CY,cze:CZ,deu:DE,dji:DJ,dma:DM,dnk:DK,dom:DO,dza:DZ,ecu:EC,egy:EG,eri:ER,esh:EH,esp:ES,est:EE,eth:ET,fin:FI,fji:FJ,flk:FK,fra:FR,fro:FO,fsm:FM,gab:GA,gbr:GB,geo:GE,ggy:GG,gha:GH,gib:GI,gin:GN,glp:GP,gmb:GM,gnb:GW,gnq:GQ,grc:GR,grd:GD,grl:GL,gtm:GT,guf:GF,gum:GU,guy:GY,hkg:HK,hnd:HN,hrv:HR,hti:HT,hun:HU,idn:ID,imn:IM,ind:IN,irl:IE,irn:IR,irq:IQ,isl:IS,isr:IL,ita:IT,jam:JM,jey:JE,jor:JO,jpn:JP,kaz:KZ,ken:KE,kgz:KG,khm:KH,kir:KI,kna:KN,kor:KR,kwt:KW,lao:LA,lbn:LB,lbr:LR,lby:LY,lca:LC,lie:LI,lka:LK,lso:LS,ltu:LT,lux:LU,lva:LV,mac:MO,maf:MF,mar:MA,mco:MC,mda:MD,mdg:MG,mdv:MV,mex:MX,mhl:MH,mkd:MK,mli:ML,mlt:MT,mmr:MM,mne:ME,mng:MN,mnp:MP,moz:MZ,mrt:MR,msr:MS,mtq:MQ,mus:MU,mwi:MW,mys:MY,myt:YT,nam:NA,ncl:NC,ner:NE,nga:NG,nic:NI,nld:NL,nor:NO,npl:NP,nru:NR,nzl:NZ,omn:OM,pak:PK,pan:PA,per:PE,phl:PH,plw:PW,png:PG,pol:PL,pri:PR,prk:KP,prt:PT,pry:PY,pse:PS,pyf:PF,qat:QA,reu:RE,rou:RO,rus:RU,rwa:RW,sau:SA,sdn:SD,sen:SN,sgp:SG,slb:SB,sle:SL,slv:SV,smr:SM,som:SO,spm:PM,srb:RS,ssd:SS,stp:ST,sur:SR,svk:SK,svn:SI,swe:SE,swz:SZ,sxm:SX,syc:SC,syr:SY,tca:TC,tcd:TD,tgo:TG,tha:TH,tjk:TJ,tkm:TM,tls:TL,ton:TO,tto:TT,tun:TN,tur:TR,tuv:TV,twn:TW,tza:TZ,uga:UG,ukr:UA,ury:UY,usa:US,uzb:UZ,vat:VA,vct:VC,ven:VE,vgb:VG,vir:VI,vnm:VN,vut:VU,wlf:WF,wsm:WS,xkk:XK,yem:YE,zaf:ZA,zmb:ZM,zwe:ZW';
 const A2=Object.fromEntries(A3.split(',').map(p=>p.split(':')));
 const FIX={GB:'United Kingdom',US:'United States',TR:'Turkey',HK:'Hong Kong',MO:'Macau',CZ:'Czech Republic',KR:'South Korea',XK:'Kosovo',MM:'Myanmar',PS:'Palestine'};
 let names=null;try{names=new Intl.DisplayNames(['en-GB'],{type:'region'})}catch{}
 function country(code){
  const c=String(code||'').toLowerCase(),a=A2[c];
  if(!a)return /^[a-z]{3}$/.test(c)&&c!=='zzz'?c.toUpperCase():'Unknown';
  if(FIX[a])return FIX[a];
  try{return names?names.of(a):a}catch{return a}
 }

 const iso=d=>d.toISOString().slice(0,10);
 const day=s=>new Date(s+'T00:00:00Z');
 const shift=(s,n)=>{const d=day(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)};
 const lastYear=s=>{const d=day(s);d.setUTCFullYear(d.getUTCFullYear()-1);return iso(d)};
 function span(n,which,end){
  const start=shift(end,1-n);
  if(which==='curr')return {start,end};
  if(which==='yoy')return {start:lastYear(start),end:lastYear(end)};
  return {start:shift(start,-n),end:shift(start,-1)};
 }
 const r3=x=>x==null?null:Math.round(x*1000)/1000;
 const triple=r=>r?[r.clicks||0,r.impressions||0,r.impressions?r3(r.position):null]:[0,0,null];

 let mcp=null,end=null,on=false,wanted=true,busy=null,listener=()=>{};
 const data={},jobs={};let since=0;
 const status={state:'snapshot',text:'',action:null};
 function set(state,text,action){status.state=state;status.text=text;status.action=action||null;listener()}

 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function call(input,fresh){
  const opts={cache:{staleTime:since?Math.max(0,Date.now()-since):fresh?108e5:6048e5,gcTime:12096e5}};
  let res;
  try{res=await mcp.callTool(SERVER,TOOL,input,opts)}
  catch(e){
   if(!e||!e.retryable)throw e;
   await wait(Math.min(e.retryAfterMs||0,60000)+800+Math.random()*1500);
   res=await mcp.callTool(SERVER,TOOL,input,opts);
  }
  let p=res&&res.payload;
  if(typeof p==='string'){try{p=JSON.parse(p)}catch{p=null}}
  if(!p||typeof p!=='object')throw {code:'tool_error',message:'Unexpected answer from Search Console'};
  return Array.isArray(p.rows)?p.rows:[];
 }
 const q=(r,extra)=>call(Object.assign({siteUrl:SITE,startDate:r.start,endDate:r.end,dataState:'final',type:'web',aggregationType:'byPage'},extra));
 async function paged(r,dimension,limit,maxPages,stopAtZero){
  let out=[];
  for(let i=0;i<maxPages;i++){
   const rows=await q(r,{dimensions:[dimension],rowLimit:limit,startRow:i*limit});
   out=out.concat(rows);
   if(rows.length<limit||(stopAtZero&&!(rows[rows.length-1].clicks>0)))break;
  }
  return out;
 }
 async function pool(tasks,size){
  const out=new Array(tasks.length);let next=0,failed=null;
  await Promise.all(Array.from({length:size},async()=>{
   while(next<tasks.length&&!failed){const i=next++;try{out[i]=await tasks[i]()}catch(e){failed=failed||e}}
  }));
  if(failed)throw failed;
  return out;
 }
 function series(r,rows){
  const by=new Map(rows.map(x=>[x.keys&&x.keys[0],x])),out=[];
  for(let d=r.start;d<=r.end;d=shift(d,1)){const x=by.get(d);out.push(x?[d,x.clicks||0,x.impressions||0,x.position||0]:[d,0,0,0])}
  return out;
 }
 async function loadPeriod(r){
  const typeNames=Object.keys(TYPES);
  const tasks=[
   ()=>q(r,{dimensions:['date'],rowLimit:400}),
   ()=>q(r,{dimensions:['date'],rowLimit:400,filters:[inc(RX.blog)]}),
   ()=>q(r,{dimensions:['date'],rowLimit:400,filters:[exc(RX.blog)]}),
   ()=>q(r,{dimensions:['country'],rowLimit:400}),
   ()=>paged(r,'page',1000,6,true),
   ()=>paged(r,'query',750,2,false),
   ...typeNames.map(t=>()=>q(r,{filters:TYPES[t]}))
  ];
  const [all,blog,noBlog,countries,pages,queries,...types]=await pool(tasks,4);
  const out={start:r.start,end:r.end,types:{},aiTypes:{},countries:{},aiCountries:{},
   days:{all:series(r,all),blog:series(r,blog),noBlog:series(r,noBlog),aiAll:[],aiBlog:[],aiNoBlog:[]},pages:new Map(),queries:new Map()};
  typeNames.forEach((t,i)=>{out.types[t]=triple(types[i][0])});
  for(const x of countries){
   const name=country(x.keys&&x.keys[0]),v=triple(x),old=out.countries[name];
   if(old){const imp=old[1]+v[1];v[2]=imp?r3(((old[2]||0)*old[1]+(v[2]||0)*v[1])/imp):null;v[0]+=old[0];v[1]=imp}
   out.countries[name]=v;
  }
  for(const k in out.countries)if(!out.countries[k][0]&&out.countries[k][1]<=25)delete out.countries[k];
  for(const x of pages){
   const k=pageKey(x.keys&&x.keys[0]);if(!k)continue;
   const m=out.pages.get(k)||{c:0,i:0,w:0};
   m.c+=x.clicks||0;m.i+=x.impressions||0;m.w+=(x.position||0)*(x.impressions||0);out.pages.set(k,m);
  }
  for(const x of queries){const k=x.keys&&x.keys[0];if(typeof k==='string')out.queries.set(k,triple(x))}
  return out;
 }
 function compare(a,b,n){
  const cell=m=>m?[m.c,m.i,m.i?Math.round(100*m.w/m.i)/100:null]:[0,0,null];
  const rows=[];
  for(const k of new Set([...a.pages.keys(),...b.pages.keys()])){
   const x=cell(a.pages.get(k)),y=cell(b.pages.get(k));
   if(x[0]!==y[0])rows.push([k,classify(k),x,y]);
  }
  const size=r=>Math.abs(r[2][0]-r[3][0]),picked=[];
  for(const t of [...Object.keys(TYPES)])for(const dir of [1,-1])
   picked.push(...rows.filter(r=>r[1]===t&&(r[2][0]-r[3][0])*dir>0).sort((p,s)=>size(s)-size(p)).slice(0,40));
  picked.sort((p,s)=>size(s)-size(p)||s[2][1]-p[2][1]);
  const terms=[];
  for(const [k,x] of a.queries){const y=b.queries.get(k);if(y&&x[1]>=n&&y[1]>=n)terms.push([k,'Query',x,y])}
  terms.sort((p,s)=>s[2][1]-p[2][1]);
  const top={},rank=(p,s)=>s[2][0]-p[2][0]||s[2][1]-p[2][1];
  const allRows=[...a.pages.keys()].map(k=>[k,classify(k),cell(a.pages.get(k)),cell(b.pages.get(k))]).sort(rank);
  top.all=allRows.slice(0,10);
  for(const t of Object.keys(TYPES))top[t]=allRows.filter(r=>r[1]===t).slice(0,10);
  return Object.assign({},b,{movers:picked,queries:terms.slice(0,120),aiMovers:[],top});
 }
 const raw={};
 function period(n,which){
  const key=n+which;
  return raw[key]||(raw[key]=loadPeriod(span(n,which,end)).catch(e=>{delete raw[key];throw e}));
 }
 const has=(n,cmp)=>!!(data[n]&&data[n].curr&&data[n][cmp]);
 // A scope is 'all', 'blog', 'noBlog', or a picked set written as 'x:Type,Type;lang,lang'.
 // Picks in one group add up. A page type and a language together mean pages that are both.
 function parts(scope){
  if(scope==='all')return [{key:'all',filters:null}];
  if(scope==='blog')return [{key:'blog',filters:[inc(RX.blog)]}];
  if(scope==='noBlog')return [{key:'noBlog',filters:[exc(RX.blog)]}];
  if(typeof scope!=='string'||!scope.startsWith('x:'))return null;
  const [t,l]=scope.slice(2).split(';'),types=t?t.split(','):[],langs=l?l.split(','):[];
  if(types.some(x=>!TYPES[x])||langs.some(x=>!LANG[x])||!(types.length||langs.length))return null;
  const out=[];
  for(const a of types.length?types:[null])for(const b of langs.length?langs:[null])
   out.push({key:(a||'')+'&'+(b||''),filters:[...(a?TYPES[a]:[]),...(b?[LANG[b]]:[])]});
  return out;
 }
 function combine(list){
  if(list.length===1)return list[0];
  return list[0].map((row,i)=>{
   let c=0,m=0,w=0;for(const s of list){c+=s[i][1];m+=s[i][2];w+=s[i][2]*s[i][3]}
   return [row[0],c,m,m?w/m:0];
  });
 }
 async function partDays(store,r,part){
  if(!store[part.key]){const extra={dimensions:['date'],rowLimit:1000};if(part.filters)extra.filters=part.filters;store[part.key]=series(r,await q(r,extra))}
  return store[part.key];
 }
 const hasScope=(n,cmp,s)=>has(n,cmp)&&!!(data[n].curr.days[s]&&data[n][cmp].days[s]);
 async function scopeDays(n,which,s){
  const p=await period(n,which);
  if(!p.parts)p.parts={};
  if(!p.days[s])p.days[s]=combine(await Promise.all(parts(s).map(x=>partDays(p.parts,p,x))));
 }
 const longRows={},longParts={};
 const long=(m,s)=>longRows[m+'|'+s]||null;
 function loadLong(m,s){
  if(!mcp||!wanted||!end||!parts(s))return Promise.resolve(false);
  const key='long'+m+'|'+s;
  if(longRows[m+'|'+s])return Promise.resolve(true);
  if(jobs[key])return jobs[key];
  return jobs[key]=(async()=>{
   try{
    const d=day(end);d.setUTCMonth(d.getUTCMonth()-m);
    const r={start:shift(iso(d),1),end},store=longParts[m]||(longParts[m]={});
    const rows=combine(await Promise.all(parts(s).map(x=>partDays(store,r,x)))).slice();
    while(rows.length>1&&!rows[0][2])rows.shift();
    longRows[m+'|'+s]=rows;
    return true;
   }catch(e){
    const [text,action]=explain(e);
    set('error',text,action);
    return false;
   }finally{delete jobs[key]}
  })();
 }
 function loadScope(n,cmp,s){
  if(!mcp||!wanted||!parts(s)||!has(n,cmp))return Promise.resolve(false);
  const key=n+cmp+'|'+s;
  if(jobs[key])return jobs[key];
  const before=[status.state,status.text,status.action];
  set('loading','Loading chart data…');busy=key;
  return jobs[key]=(async()=>{
   try{
    await Promise.all([scopeDays(n,'curr',s),scopeDays(n,cmp,s)]);
    if(busy===key)set(before[0]==='live'?'live':status.state,before[1],before[2]);
    return true;
   }catch(e){
    const [text,action]=explain(e);
    if(busy===key)set('error',text,action);
    return false;
   }finally{delete jobs[key]}
  })();
 }
 const NOLANG=exc('^https://www\\.beststudenthalls\\.com/(ja|tr)(/|$)');
 const BRAND='best ?student ?halls?|beststudenthall|\\bbsh\\b';
 function groupFilters(g){
  if(g==='all')return [];
  if(g==='brand')return [{dimension:'query',operator:'includingRegex',expression:BRAND}];
  if(g==='nonbrand')return [{dimension:'query',operator:'excludingRegex',expression:BRAND}];
  if(LANG[g])return [LANG[g]];
  if(TYPES[g])return TYPES[g];
  return null;
 }
 const side={};
 function once(key,fn){return side[key]||(side[key]=fn().catch(e=>{delete side[key];throw e}))}
 // Branded click totals for both periods.
 function brand(n,cmp){
  if(!mcp||!end)return Promise.resolve(null);
  const f=groupFilters('brand');
  return once('brand'+n+cmp,async()=>{
   const [a,b]=await Promise.all([span(n,'curr',end),span(n,cmp,end)].map(r=>q(r,{filters:f})));
   return {curr:triple(a[0]),old:triple(b[0])};
  }).catch(()=>null);
 }
 // Exact totals and top searches for one row of the page type table, both periods.
 function why(n,cmp,g){
  const f=groupFilters(g);
  if(!mcp||!end||!f)return Promise.resolve(null);
  return once('why'+n+cmp+g,async()=>{
   const rs=[span(n,'curr',end),span(n,cmp,end)],x=f.length?{filters:f}:{};
   const [ta,tb,qa,qb]=await pool([
    ()=>q(rs[0],x),()=>q(rs[1],x),
    ()=>q(rs[0],Object.assign({dimensions:['query'],rowLimit:500},x)),()=>q(rs[1],Object.assign({dimensions:['query'],rowLimit:500},x))],4);
   const map=rows=>new Map(rows.filter(r=>r.keys&&typeof r.keys[0]==='string').map(r=>[r.keys[0],triple(r)]));
   return {curr:triple(ta[0]),old:triple(tb[0]),qcurr:map(qa),qold:map(qb)};
  }).catch(()=>null);
 }
 async function latest(){
  const today=iso(new Date());
  const rows=await call({siteUrl:SITE,startDate:shift(today,-10),endDate:today,dimensions:['date'],dataState:'final',type:'web',rowLimit:20},true);
  const dates=rows.map(x=>x.keys&&x.keys[0]).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d||'')).sort();
  if(!dates.length)throw {code:'tool_error',message:'Search Console returned no recent days'};
  return dates[dates.length-1];
 }
 function explain(e){
  const code=e&&e.code||'upstream_error';
  if(code==='needs_reauth')return ['Reconnect the GSC connector in Claude Settings, Connectors.','Try again'];
  if(code==='server_not_connected'||code==='selection_required'||code==='server_not_found')return ['The GSC connector isn’t connected. Check Claude Settings, Connectors.','Try again'];
  if(code==='not_in_manifest'||code==='approval_required'||code==='consent_required'||code==='not_granted')return ['Live data needs your approval for the GSC connector.','Load live data'];
  if(code==='blocked_by_policy'||code==='capability_disabled'||code==='capability_removed')return ['The GSC connector isn’t available in this view.',null];
  if(code==='held_export')return [e.message||'Connectors can’t run on this page.',null];
  if(code==='response_too_large')return ['Search Console sent more data than the page can take.','Try again'];
  if(code==='tool_error')return ['Search Console error: '+String(e.message||'unknown').slice(0,140),'Try again'];
  if(code==='user_changed')return ['',null];
  return ['Search Console didn’t answer.','Try again'];
 }
 function load(n,cmp){
  if(!mcp||!wanted)return Promise.resolve(false);
  const key=n+cmp;
  if(jobs[key])return jobs[key];
  set('loading','Loading live Search Console data…');
  busy=key;
  const job=(async()=>{
   try{
    if(!end)end=await latest();
    const [a,b]=await Promise.all([period(n,'curr'),period(n,cmp)]);
    const curr=Object.assign({},a),other=compare(curr,Object.assign({},b),n);
    data[n]=data[n]||{};data[n].curr=curr;data[n][cmp]=other;
    if(wanted){on=true;if(busy===key)set('live','Live · Search Console to '+day(end).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}),'View snapshot')}
    return true;
   }catch(e){
    const [text,action]=explain(e);
    on=false;if(busy===key)set('error',text,action);
    return false;
   }finally{delete jobs[key]}
  })();
  jobs[key]=job;
  return job;
 }
 async function start(){
  for(let i=0;i<20&&!(window.claude&&typeof window.claude.use==='function');i++)await wait(250);
  if(!(window.claude&&typeof window.claude.use==='function')){set('snapshot','Saved snapshot · live data loads inside Claude');return false}
  set('loading','Connecting to Search Console…');
  try{mcp=await window.claude.use('mcp')}catch{mcp=null}
  if(!mcp){set('snapshot','Saved snapshot · live data isn’t available in this view');return false}
  return true;
 }
 return {
  data,status,has,load,classify,brand,why,start,hasScope,loadScope,long,loadLong,
  get on(){return on},
  get ready(){return !!mcp},
  get wanted(){return wanted},
  get end(){return end},
  onStatus(fn){listener=fn},
  useSnapshot(){wanted=false;on=false;busy=null;set('snapshot','Saved snapshot · 12 Dec 2026',mcp?'View live':null)},
  useLive(){wanted=true},
  reload(){
   if(!mcp||Object.keys(jobs).length)return false;
   since=Date.now();end=null;on=false;wanted=true;
   set('loading','Refreshing Search Console data…');
   for(const o of [data,raw,longRows,longParts,side])for(const k in o)delete o[k];
   return true;
  }
 };
})();
