/* Screens: home, search, results, edit, advanced, popup */
const app=()=>$('#app');
/* Split skull & crossbones (same drawing as Bounty Board): left half and right half in the Leader's two colors. */
const JOLLY_BONES=(()=>{const C=20,E=14.5,k=[];
  for(const [sx,sy] of [[-1,-1],[1,1],[1,-1],[-1,1]]){const ex=C+sx*E,ey=C+sy*E,px=-sy/Math.SQRT2,py=sx/Math.SQRT2;
    for(const m of [-1,1])k.push(`<circle cx="${(ex+px*2.3*m).toFixed(2)}" cy="${(ey+py*2.3*m).toFixed(2)}" r="2.5"/>`)}
  return `<g stroke-width="3.8" stroke-linecap="round" fill="none" stroke="currentColor"><line x1="${C-E}" y1="${C-E}" x2="${C+E}" y2="${C+E}"/><line x1="${C+E}" y1="${C-E}" x2="${C-E}" y2="${C+E}"/></g><g fill="currentColor">${k.join('')}</g>`})();
const JOLLY_HEAD='<circle cx="20" cy="18.2" r="8.6"/><rect x="14.5" y="22.5" width="11" height="7.5" rx="2.6"/>';
const JOLLY_HEX={R:'#D92D20',Y:'#E8B400',G:'#2E9E5B',B:'#2F6FD6',P:'#8A4FC7',K:'#3A4047'};
const jollyCache=new Map();
function skull(cols,size=44){
  const a=JOLLY_HEX[cols[0]]||'#888',b=JOLLY_HEX[cols[1]||cols[0]]||'#888',key=a+b;
  if(!jollyCache.has(key)){
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><defs><clipPath id="l"><rect width="20" height="40"/></clipPath><clipPath id="r"><rect x="20" width="20" height="40"/></clipPath><mask id="mb"><rect width="40" height="40" fill="#fff"/><circle cx="20" cy="18.2" r="10.2" fill="#000"/><rect x="12.9" y="20.9" width="14.2" height="10.7" rx="4" fill="#000"/></mask><mask id="mh"><rect width="40" height="40" fill="#fff"/><ellipse cx="16.7" cy="18.6" rx="2.3" ry="2.6" fill="#000"/><ellipse cx="23.3" cy="18.6" rx="2.3" ry="2.6" fill="#000"/><path d="M20 21.6l-1.3 2.1h2.6z" fill="#000"/><path d="M17.7 26.4v3.1M20 26.4v3.1M22.3 26.4v3.1" stroke="#000" stroke-width="1.1" stroke-linecap="round"/></mask><g id="s"><g mask="url(#mb)">${JOLLY_BONES}</g><g mask="url(#mh)" fill="currentColor">${JOLLY_HEAD}</g></g></defs><g clip-path="url(#l)"><use href="#s" style="color:${a}"/></g><g clip-path="url(#r)"><use href="#s" style="color:${b}"/></g></svg>`;
    jollyCache.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))}
  return `<img class="jolly" alt="" aria-hidden="true" width="${size}" height="${size}" src="${jollyCache.get(key)}">`}
function render(keep){
  const t=stack[stack.length-1];const old=$('.screen',app());const sc=keep&&old?old.scrollTop:0;
  const scr=document.createElement('div');scr.className='screen';
  const f=SCREENS[t.name];scr.innerHTML=f(t.p);
  if(old)old.remove();app().appendChild(scr);if(sc)scr.scrollTop=sc;
  const after=AFTER[t.name];if(after)after(scr,t.p)}
const SCREENS={},AFTER={};
/* ---------- Home ---------- */
SCREENS.home=()=>{
  const uname=()=>ST.name||(AUTH&&AUTH.user&&AUTH.user.email?AUTH.user.email.split('@')[0]:'');
  if(!AUTH){
    return `<div class="top"><h1>Skypiedia</h1><button class="x pill" data-act="account" aria-label="Log in">Log in</button></div>
  <div class="pad mt" style="display:flex;flex-direction:column;gap:14px;margin-top:22px">
    <p class="hint" style="margin:0 2px;font-size:15px">Search every One Piece card, build decks and keep your buy and wish lists. Log in to save everything and sync it across your devices.</p>
    <button class="big p" data-act="account"><span class="ic">👤</span><span><b>Log in or sign up</b><small>Free · saves and syncs your lists</small></span></button>
    <button class="big s" data-act="search"><span class="ic">🔍</span><span><b>Search cards</b><small>Browse the whole card library</small></span></button>
    <button class="link" data-act="new" style="align-self:center;padding:8px">Or start a list on this device only</button>
  </div>`}
  const nl=ST.lists.filter(l=>!l.archived);const nd=nl.filter(l=>l.type==='deck').length,nb=nl.filter(l=>l.type==='buy').length,nw=nl.filter(l=>l.type==='wish').length;
  const sub=nl.length?`${nd} deck${nd===1?'':'s'} · ${nb} buy list${nb===1?'':'s'} · ${nw} wish list${nw===1?'':'s'}`:'Deck builds, buy lists and wish lists';
  return `<div class="top"><h1>Hi, ${esc(uname())}</h1><button class="x pill" data-act="settings" aria-label="Settings">${esc(uname())}</button></div>
  <div class="pad mt" style="display:flex;flex-direction:column;gap:14px;margin-top:22px">
    <button class="big s" data-act="lists"><span class="ic">☰</span><span><b>Your lists</b><small>${sub}</small></span></button>
    <button class="big p" data-act="new"><span class="ic">＋</span><span><b>Create new list</b><small>Deck build, buy list or wish list</small></span></button>
    <button class="big s" data-act="search"><span class="ic">🔍</span><span><b>Search cards</b><small>Browse the whole card library</small></span></button>
  </div>`};
function listRow(l){
  const n=listCount(l);const T={deck:'Deck build',buy:'Buy list',wish:'Wish list'}[l.type];
  const sub=l.type==='deck'?`${n}/50 · ${l.leader?esc(BY[l.leader].name):''}`:`${n} cards`;
  return `<div class="lrow" data-act="open" data-id="${l.id}"><span class="mid"><b style="font-size:16px">${esc(l.name)}</b><span class="hint">${sub}</span></span><span class="tag ${l.type}">${T}</span></div>`}
const listCount=l=>l.type==='buy'?Object.values(l.cards).reduce((a,x)=>a+x.need,0):Object.values(l.cards).reduce((a,x)=>a+x,0);

function addBanner(){
  if(!S.addTo)return'';const l=ST.lists.find(x=>x.id===S.addTo);if(!l)return'';
  const T={deck:'build',buy:'buy list',wish:'wish list'}[l.type];
  return `<div class="mode" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 20px 0;padding:10px 12px;border-radius:12px;background:#EAF3FF;color:#0B3F8C">Adding to ${T}: <b>${esc(l.name)}</b><button class="link" data-act="changebuild" style="padding:0;margin-left:auto">Change</button></div>`}
/* ---------- Search ---------- */
function dotsHTML(){return `<div class="dots">`+Object.keys(HEX).map(k=>`<button class="dot ${S.colors.includes(k)?'on':''}" style="--c:${HEX[k]}" data-act="color" data-k="${k}" aria-label="${CNAME[k]}">${S.colors.includes(k)?'✓':''}</button>`).join('')+`</div>`}
function ddsHTML(){
  const cl=(S.cost[0]>0||S.cost[1]<10),pw=!!S.power,ct=S.counter!=='any';
  const cs=cl?'Cost '+(S.cost[0]===S.cost[1]?S.cost[0]:S.cost[0]+'–'+S.cost[1]):'Cost';
  const ps=pw?'Power '+(S.power[0]/1000)+'k'+(S.power[0]===S.power[1]?'':'–'+S.power[1]/1000+'k'):'Power';
  const ks=ct?'Counter '+(S.counter||'none'):'Counter';
  return `<div class="dds"><button class="dd ${cl?'on':''}" data-act="panel" data-k="cost">${cs}<i>▾</i></button><button class="dd ${pw?'on':''}" data-act="panel" data-k="power">${ps}<i>▾</i></button>
  <label class="dd ${ct?'on':''}">${ks}<i>▾</i><select data-act="counter" aria-label="Counter"><option value="any">Any</option><option value="0" ${S.counter===0?'selected':''}>None</option><option value="1000" ${S.counter===1000?'selected':''}>1000</option><option value="2000" ${S.counter===2000?'selected':''}>2000</option></select></label></div>`}
function rangeSheet(k){
  const opts=k==='cost'?[...Array(11).keys()]:[...Array(14).keys()].map(i=>i*1000);
  const cur=k==='cost'?S.cost:(S.power||[0,13000]);
  const fmt=v=>k==='cost'?v:v/1000+'k';
  const sel=(id,v)=>`<select id="${id}" class="dd" style="flex:1;appearance:none">${opts.map(o=>`<option value="${o}" ${o===v?'selected':''}>${fmt(o)}</option>`).join('')}</select>`;
  sheet(k==='cost'?'Cost':'Power',`<div style="display:flex;gap:10px;align-items:center"><span class="hint">From</span>${sel('r0',cur[0])}<span class="hint">To</span>${sel('r1',cur[1])}</div>
  <p class="hint">Same number twice means exactly that.${k==='power'?' Events and Stages have no power, so they drop out.':''}</p>
  <div class="acts2 mt"><button class="btn sec" data-act="rangeclear" data-k="${k}">Clear</button><button class="btn" data-act="rangedone" data-k="${k}">Done</button></div>`)}
function termsBox(){
  return S.groups.map((g,gi)=>{
    const tm=g.terms.map((t,i)=>(i?`<button class="word" data-act="mode" data-g="${gi}">${g.mode}</button>`:'')+`<span class="term"><span>${termLabel(t)}:</span><b>${esc(termVal(t))}</b><button data-act="rm" data-g="${gi}" data-i="${i}" aria-label="Remove">×</button></span>`).join('');
    return `<div class="box"><b style="font-size:15px">${gi?'Or else search for':'Search for'}</b><div class="inp"><span>🔍</span><input data-in="q" data-g="${gi}" placeholder="Name, type, ability, card text…" autocomplete="off" autocapitalize="off" value="${gi===S.gi?esc(S.q):''}"></div><div data-sug="${gi}"></div>
    <div class="terms">${tm}</div>${g.terms.length>1?'<span class="hint">Tap “'+g.mode+'” to switch it to “'+(g.mode==='or'?'and':'or')+'”.</span>':''}</div>`}).join('')}
function sugHTML(q,gi){
  const sg=suggest(q);if(!q.trim()||!sg.length)return'';
  return `<div class="sug">`+sg.map(g=>`<div class="h">${g.h.toUpperCase()}</div>`+g.items.map(it=>{const t={k:it.k,v:it.v};return `<button data-act="addterm" data-g="${gi}" data-k="${it.k}" data-v="${esc(it.v)}"><span>${termLabel(t)}:</span> <b>${esc(termVal(t))}</b>${it.k==='nameinc'?'<small>In the card’s name</small>':it.k==='text'?'<small>Anywhere in the card text</small>':''}</button>`}).join('')).join('')+`</div>`}
function searchBody(){
  const n=runSearch(S).length;
  return `${dotsHTML()}<div class="mt">${ddsHTML()}</div><div class="seg mt"><button class="${S.legal?'':'on'}" data-act="legal" data-v="0">All cards</button><button class="${S.legal?'on':''}" data-act="legal" data-v="1">Legal cards</button></div>
  ${termsBox()}<button class="btn line mt" data-act="addgroup" style="height:46px;font-size:15px">+ Add another type of card</button>
  <div class="reads"><small>Reads as</small><b>${esc(readsAs(S))}</b></div>
  <div class="seg mt"><button class="${S.versions?'on':''}" data-act="vers" data-v="1">All versions</button><button class="${S.versions?'':'on'}" data-act="vers" data-v="0">One per card</button></div>
  <div class="hint mt" id="count">${n.toLocaleString()} cards match</div>`}
SCREENS.search=()=>`<div class="top"><button class="back" data-act="back">‹</button><h1>Search${S.addTo?' · adding':''}</h1><button class="link" data-act="adv">Advanced search ›</button></div>
  ${addBanner()}
  <div class="pad" id="sbody" style="margin-top:14px">${searchBody()}</div><div class="grow"></div>
  <div class="foot"><button class="btn" data-act="show" id="showbtn">Show ${runSearch(S).length.toLocaleString()} cards</button></div>`;
/* ---------- Results ---------- */
function tabsFor(){
  const g=S.groups.filter(g=>g.terms.length);
  if(g.length===1&&g[0].mode==='or'&&g[0].terms.length===2)return g[0].terms;return null}
function filterTab(list){
  const tt=tabsFor();if(!tt||S.tab==='all')return list;
  if(S.tab==='both')return list.filter(c=>tt.every(t=>termTest(t,c)));
  return list.filter(c=>termTest(tt[+S.tab],c))}
function whyTags(c){
  const g=S.groups.filter(g=>g.terms.length);if(!g.length||(g.length===1&&g[0].terms.length<2))return'';
  return g.flatMap(x=>x.terms).filter(t=>termTest(t,c)).map(t=>termLabel(t)+': '+termVal(t)).join(' · ')}
function rowHTML(x){
  const c=x.c,cs=c.col.split('')[0];
  const inList=S.addTo?(ST.lists.find(l=>l.id===S.addTo)||{cards:{}}).cards[c.id]:0;
  let nn=typeof inList==='object'?inList.need:inList;
  if(S.tagTo)nn=(ST.tags[S.tagTo]||[]).includes(c.id)?'✓':0;
  const w=whyTags(c);
  return `<div class="row"><span class="bar" style="background:${HEX[cs]||'#999'}"></span><img referrerpolicy="no-referrer" class="thumb" loading="lazy" src="${img(x.v)}" alt="" onerror="this.style.visibility='hidden'"><div class="mid" data-act="card" data-id="${c.id}" data-v="${x.v}"><span class="nm">${esc(c.name)}</span><span class="sub">${c.id} · ${c.cat}${c.cost!=null?' · cost '+c.cost:''}${c.power?' · '+c.power:''}${x.vl?' · '+esc(x.vl):''}</span>${w?`<span class="sub" style="color:var(--accent2)">${esc(w)}</span>`:''}</div>
  <button class="plus ${nn?'n':''}" data-act="plus" data-id="${c.id}" data-v="${x.v}" aria-label="Add">${nn||'+'}</button></div>`}

let VIEW='grid';
const bandBg=c=>{const k=c.col.split('');return k.length>1?`linear-gradient(110deg,${HEX[k[0]]} 0 50%,${HEX[k[1]]} 50% 100%)`:(HEX[k[0]]||'#999')};
function tileHTML2(x){
  const c=x.c;
  const inList=S.addTo?(ST.lists.find(l=>l.id===S.addTo)||{cards:{}}).cards[c.id]:0;
  let nn=typeof inList==='object'?inList.need:inList;
  if(S.tagTo)nn=(ST.tags[S.tagTo]||[]).includes(c.id)?'✓':0;
  const w=whyTags(c);
  return `<div class="ct" data-act="card" data-id="${c.id}" data-v="${x.v}" role="button" aria-label="${esc(c.name)}, ${c.id}">
    <div class="face"><div class="band" style="background:${bandBg(c)}"><span>${c.cost!=null?c.cost:'–'}</span><span>${c.power||''}</span></div>
    <div class="fb"><b>${esc(c.name)}</b><small>${esc(c.types.join(' / '))}</small><p>${esc((c.text||'').replace(/\s*\([^)]*\)/g,''))}</p></div><div class="fid">${c.id}</div></div>
    <img referrerpolicy="no-referrer" loading="lazy" alt="" src="${img(x.v)}" onerror="this.remove()">
    ${x.vl?`<span class="vtag">${esc(x.vl.split(' · ')[0])}</span>`:''}
    <button class="cplus ${nn?'n':''}" data-act="plus" data-id="${c.id}" data-v="${x.v}" aria-label="Add">${nn||'+'}</button>
    ${w?`<span class="why">${esc(w)}</span>`:''}</div>`}

function hiddenInfo(){
  const rel={...S,colors:[],legal:false,cost:[0,10],power:null,counter:'any',addTo:null};
  const all=runSearch(rel);const vis=new Set(runSearch(S).map(c=>c.id));
  const n={leader:0,color:0,legal:0,numbers:0};
  const deckAdd=S.addTo&&(ST.lists.find(l=>l.id===S.addTo)||{}).type==='deck';
  for(const c of all){if(vis.has(c.id))continue;
    if(deckAdd&&c.cat==='Leader')n.leader++;
    else if(S.colors.length&&!c.col.split('').some(x=>S.colors.includes(x)))n.color++;
    else if(S.legal&&!legal(c))n.legal++;
    else n.numbers++}
  const tot=n.leader+n.color+n.legal+n.numbers;if(!tot)return'';
  const row=(n,txt,act)=>n?`<div style="display:flex;align-items:center;gap:10px;justify-content:space-between;padding:6px 0"><span>${n} ${txt}</span>${act?`<button class="btn sec small" data-act="${act}" style="height:34px;padding:0 14px;font-size:14px;width:auto">Include</button>`:''}</div>`:'';
  return `<div class="pad" style="margin-top:14px"><div class="warn" style="margin:0"><b>${tot} more matching card${tot>1?'s are':' is'} hidden by your filters</b>
  ${row(n.color,'in other colors','unhidec')}${row(n.legal,'not legal in Standard','unhidel')}${row(n.numbers,'outside your cost, power or counter','unhiden')}${row(n.leader,`Leader${n.leader>1?'s':''} (can’t go in a deck)`,'')}</div></div>`}
let SHOWN=60,CUR=[];
function resultsInner(){
  const base=runSearch(S);const tt=tabsFor();
  const list=filterTab(base);CUR=expand(list,S);
  const tabs=tt?`<div class="tabs">${[['all','All',base.length],['0',termVal(tt[0]).replace(/[“”]/g,''),base.filter(c=>termTest(tt[0],c)).length],['1',termVal(tt[1]).replace(/[“”]/g,''),base.filter(c=>termTest(tt[1],c)).length],['both','Both',base.filter(c=>tt.every(t=>termTest(t,c))).length]].map(a=>`<button class="tab ${S.tab===a[0]?'on':a[0]==='both'?'new':''}" data-act="tab" data-v="${a[0]}">${esc(a[1])}<small>${a[2]}</small></button>`).join('')}</div>`:'';
  return {tabs,count:CUR.length}}
SCREENS.results=()=>{
  const r=resultsInner();
  const sum=S.groups.filter(g=>g.terms.length).map(g=>g.terms.map(t=>`<span class="term sm"><span>${termLabel(t)}:</span><b>${esc(termVal(t))}</b></span>`).join(`<span class="word" style="cursor:default">${g.mode}</span>`)).join('<span class="hint"> or else </span>');
  return `<div class="top"><button class="back" data-act="back">‹</button><h1>Results</h1><button class="btn line small" data-act="edit">Edit search ▾</button></div>
  <div class="pad" style="margin-top:10px;display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14px;color:#424245"><span>${esc(readsAs({...S,groups:[]}))}${sum?' ·':''}</span>${sum}</div>
  <div class="pad" style="text-align:right"><button class="link" data-act="adv">Advanced search ›</button></div>
  ${S.tagTo?`<div class="mode">Tagging to <b>${esc(BY[S.tagTo].name)}</b> — tap + to tag or untag.</div>`:''}${S.addTo?`<div class="mode">Adding to <b>${esc((ST.lists.find(l=>l.id===S.addTo)||{}).name||'')}</b> — tap + to add a copy.</div>`:''}
  <div class="pad" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:6px"><label class="dd" style="flex:1;max-width:210px;position:relative;margin:0;height:40px"><span style="font-size:13px;color:var(--muted)">Sort:</span> ${esc((SORTS.find(x=>x[0]===((ST.sort)||'cost'))||SORTS[0])[1])}<i>▾</i><select data-sort="1">${SORTS.map(x=>`<option value="${x[0]}" ${x[0]===((ST.sort)||'cost')?'selected':''}>${x[1]}</option>`).join('')}</select></label><div class="seg" style="width:150px"><button class="${VIEW==='grid'?'on':''}" data-act="view" data-v="grid">Cards</button><button class="${VIEW==='list'?'on':''}" data-act="view" data-v="list">List</button></div></div>
  <div class="pad" style="margin-top:8px"><div class="seg"><button class="${S.versions?'on':''}" data-act="vers" data-v="1">All versions</button><button class="${S.versions?'':'on'}" data-act="vers" data-v="0">One per card</button></div></div>
  <div id="tabs">${r.tabs}</div>
  <div class="pad" id="rows"></div><div class="more" id="more"></div><div id="hid">${hiddenInfo()}</div>`};
function paintRows(scr,keep){
  const rows=$('#rows',scr);if(!rows)return;
  const box=CUR.slice(0,SHOWN);
  rows.innerHTML=box.length?(VIEW==='grid'?`<div class="cgrid">${box.map(tileHTML2).join('')}</div>`:box.map(rowHTML).join('')):`<div class="empty">No cards match.<br>${S.groups.some(g=>g.mode==='and'&&g.terms.length>1)?'Try switching “and” to “or”.':'Try removing a filter.'}${S.legal?'<br>Legal cards only is on — try All cards.':''}</div>`;
  $('#more',scr).innerHTML=CUR.length>SHOWN?`<button class="btn sec" data-act="more">Show more (${(CUR.length-SHOWN).toLocaleString()} left)</button>`:`<div class="hint c">${CUR.length.toLocaleString()} ${S.versions?'versions':'cards'}</div>`}
AFTER.results=scr=>{SHOWN=60;paintRows(scr)};
/* ---------- Edit sheet ---------- */
function editSheet(){
  sheet('Edit search',`<div id="ebody">${searchBody().replace(/<div class="hint mt" id="count">.*?<\/div>/,'')}</div>
  <div class="c mt"><button class="link" data-act="adv">Advanced search ›</button></div>
  <div class="acts2 mt"><button class="btn sec" data-act="reset">Reset</button><button class="btn" data-act="editdone">Update results</button></div>`,'edit')}
/* ---------- Advanced ---------- */
function parseAdv(txt){
  const toks=[...txt.matchAll(/(-?)(\w+):("([^"]*)"|[^\s]+)|(-?)"([^"]+)"|(\bor\b)|(\S+)/gi)];
  const filters={},terms=[];let mode='and';let sawOr=false;
  for(const m of toks){
    if(m[7]){sawOr=true;continue}
    if(m[2]){
      const key=m[2].toLowerCase(),val=(m[4]??m[3]).trim(),neg=m[1]==='-';
      const find=(list)=>list.find(x=>norm(x)===norm(val))||list.find(x=>norm(x).startsWith(norm(val)));
      let t=null;
      if(key==='type'){const v=find(TYPES);t=v&&{k:'type',v}}
      else if(key==='has'){const v=find(HAS);t=v&&{k:'has',v}}
      else if(key==='attr'||key==='attribute'){const v=find(ATTRS);t=v&&{k:'attr',v}}
      else if(key==='card'||key==='kind'){const v=find(CTYPES);t=v&&{k:'ctype',v}}
      else if(key==='text'||key==='effect')t={k:'text',v:val};
      else if(key==='name')t={k:'nameinc',v:val};
      else if(key==='mention'){const v=find(HAS);t=v&&{k:'mention',v}}
      else if(key==='power'||key==='cost'||key==='counter'){const r=range(val);if(r)filters[key]=r}
      if(t)terms.push(neg?{k:'neg',of:t}:t);else if(!['power','cost','counter'].includes(key))terms.push({k:'bad',v:m[0]});
    } else if(m[6]){terms.push({k:'text',v:m[6]})}
    else if(m[8]){const w=m[8];const col=Object.entries(CNAME).find(([k,n])=>n.toLowerCase()===w.toLowerCase());if(col)filters.color=(filters.color||[]).concat(col[0]);else terms.push({k:'nameinc',v:w.replace(/^-/,'')})}
  }
  return {terms,filters,mode:sawOr?'or':'and'}}
function range(v){
  let m;v=v.replace(/k$/i,'000');
  if(m=v.match(/^>=?(\d+)$/))return[+m[1],99999];if(m=v.match(/^<=?(\d+)$/))return[0,+m[1]];
  if(m=v.match(/^(\d+)-(\d+)$/))return[+m[1],+m[2]];if(m=v.match(/^(\d+)$/))return[+m[1],+m[1]];return null}
SCREENS.adv=p=>`<div class="top"><button class="back" data-act="back">‹</button><h1>Advanced</h1><button class="link" data-act="simple">Simple ›</button></div>
  <div class="pad mt"><div class="inp"><span>🔍</span><input id="advq" placeholder='type:rev army or has:trigger  power:>=5000' autocomplete="off" autocapitalize="off"></div>
  <div id="advparsed"></div>
  <div class="lbl">Shortcuts</div><div class="hint" style="line-height:1.9"><b>type:</b>rev army &nbsp; <b>has:</b>trigger &nbsp; <b>text:</b>"draw 1" &nbsp; <b>name:</b>nami<br><b>power:</b>&gt;=5000 &nbsp; <b>cost:</b>1-3 &nbsp; <b>counter:</b>2000 &nbsp; <b>attr:</b>slash<br><b>-has:</b>banish (leave out) &nbsp; <b>or</b> between terms · colors by name: red yellow</div></div>
  <div class="grow"></div><div class="foot"><button class="btn" data-act="advshow">Show cards</button></div>`;
AFTER.adv=scr=>{const i=$('#advq',scr);i.focus();advUpdate(scr)};
function advUpdate(scr){
  const r=parseAdv($('#advq',scr).value);const bad=r.terms.filter(t=>t.k==='bad');
  const ok=r.terms.filter(t=>t.k!=='bad');
  const s={...newS(),legal:S.legal,colors:r.filters.color||[],groups:[{terms:ok,mode:r.mode}]};
  if(r.filters.cost)s.cost=[r.filters.cost[0],Math.min(10,r.filters.cost[1])];
  if(r.filters.power)s.power=[r.filters.power[0],Math.min(13000,r.filters.power[1])];
  if(r.filters.counter)s.counter=r.filters.counter[0];
  SCREENS._adv=s;
  const el=$('#advparsed',scr);
  el.innerHTML=`<div class="terms mt">${ok.map(t=>t.k==='neg'?`<span class="term" style="background:#FDECEA"><span style="color:#B42318">Not:</span><b>${termLabel(t.of)}: ${esc(termVal(t.of))}</b></span>`:`<span class="term" style="padding-right:10px"><span>${termLabel(t)}:</span><b>${esc(termVal(t))}</b></span>`).join('')}</div>
  ${bad.length?`<div class="warn">Didn’t understand: ${bad.map(b=>'<b>'+esc(b.v)+'</b>').join(', ')}. Check the spelling or pick from the shortcuts below.</div>`:''}
  <div class="reads"><small>Reads as</small><b>${esc(readsAs(s)||'Everything')}</b><small>${runSearch(s).length.toLocaleString()} cards</small></div>`}
