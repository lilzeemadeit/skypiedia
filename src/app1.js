/* Skypiedia — core, data, search */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CARDS=DATA.cards.map(r=>({id:r[0],name:r[1],cat:r[2],col:r[3],cost:r[4],power:r[5],counter:r[6],block:r[7],text:r[8],trig:r[9],types:r[10],attrs:r[11],has:r[12],alias:r[13],ver:r[14]}));
const BY={};CARDS.forEach(c=>{c.n=norm(c.name);c.an=c.alias.map(norm);c.tl=(c.text+' '+c.trig).toLowerCase();BY[c.id]=c});
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}
const STILL=new Set(DATA.still),BANNED=new Set(DATA.banned);
const PAIRS=[['EB05-001','OP13-001'],['EB05-001','OP01-002'],['OP07-115','EB04-058'],['OP11-040','OP11-067'],['OP11-040','OP08-069']];
const legal=c=>!BANNED.has(c.id)&&(c.block==null||c.block>=2||STILL.has(c.id));
const HEX={R:'#D92D20',Y:'#E8B400',G:'#2E9E5B',B:'#2F6FD6',P:'#8A4FC7',K:'#1D1D1F'};
const CNAME={R:'Red',B:'Blue',G:'Green',P:'Purple',Y:'Yellow',K:'Black'};
// Bandai blocks pictures shown inside other sites, so art goes through the Bounty Board card-img relay (same one the other builders use).
const IMG_BASE='https://ebsgqefxokkgihfjrvvh.supabase.co/functions/v1/card-img?id=';
const img=v=>IMG_BASE+encodeURIComponent(String(v).split('@')[0]);
const tcg=c=>'https://www.tcgplayer.com/search/one-piece-card-game/product?q='+encodeURIComponent(c.name+' '+c.id)+'&view=grid';
const colorNames=c=>c.col.split('').map(x=>CNAME[x]).join(' · ');
/* catalog for suggestions */
const TYPES=[...new Set(CARDS.flatMap(c=>c.types))].sort();
const ATTRS=[...new Set(CARDS.flatMap(c=>c.attrs))].sort();
const HAS=['Trigger','Rush','Blocker','Banish','Double Attack','Unblockable','On Play','When Attacking','On K.O.','Activate: Main','Main','Counter','End of Your Turn',"On Your Opponent's Attack"];
const CTYPES=['Character','Event','Stage','Leader'];
/* state */
let ST=null;try{ST=JSON.parse(localStorage.getItem('skypiedia.v1')||'null')}catch(e){}
ST=ST||{name:'',lists:[],tags:{},owned:{}};
let onSaved=null;
const save=()=>{try{localStorage.setItem('skypiedia.v1',JSON.stringify(ST))}catch(e){}if(onSaved)onSaved()};
const uid=()=>Math.random().toString(36).slice(2,9);
const today=()=>new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'});
/* search state */
const newS=()=>({colors:[],cost:[0,10],power:null,counter:'any',legal:true,versions:true,groups:[{terms:[],mode:'and'}],q:'',nameQ:'',addTo:null,tab:'all'});
let S=newS();
const termLabel=t=>({name:'Name',type:'Type',has:'Has',text:'Text includes',mention:'Text mentions',attr:'Attribute',ctype:'Card type',nameinc:'Name includes'}[t.k]);
const termVal=t=>(t.k==='text'||t.k==='nameinc')?'“'+t.v+'”':t.k==='mention'?'['+t.v+']':t.v;
function termTest(t,c){
  const v=t.v,q=norm(v);
  switch(t.k){
    case 'type':return c.types.includes(v);
    case 'has':return c.has.includes(v);
    case 'attr':return c.attrs.includes(v);
    case 'ctype':return c.cat===v;
    case 'mention':return c.text.includes('['+v+']')||c.trig.includes('['+v+']');
    case 'text':return c.tl.includes(v.toLowerCase());
    case 'nameinc':return c.n.includes(q)||c.an.some(a=>a.includes(q));
    case 'neg':return !termTest(t.of,c);
  }return false}
function baseFilter(c,s){
  if(s.colors.length&&!c.col.split('').some(x=>s.colors.includes(x)))return false;
  if(s.legal&&!legal(c))return false;
  if(s.cost[0]>0||s.cost[1]<10){if(c.cost==null||c.cost<s.cost[0]||c.cost>s.cost[1])return false}
  if(s.power){if(c.power==null||c.power<s.power[0]||c.power>s.power[1])return false}
  if(s.counter!=='any'){if(s.counter===0?(c.counter||0)!==0:c.counter!==s.counter)return false}
  if(s.nameQ){const q=norm(s.nameQ);if(!(c.n.includes(q)||c.an.some(a=>a.includes(q))))return false}
  if(s.addTo){const L=ST.lists.find(l=>l.id===s.addTo);if(L&&L.type==='deck'&&c.cat==='Leader')return false}
  return true}
function groupTest(g,c){
  if(!g.terms.length)return true;
  return g.mode==='or'?g.terms.some(t=>termTest(t,c)):g.terms.every(t=>termTest(t,c))}
const CORD={R:0,Y:1,G:2,B:3,P:4,K:5};
const SORTS=[['cost','Cost'],['colorcost','Color'],['powerup','Power, low to high'],['powerdn','Power, high to low']];
function sortCards(list){
  const mode=(ST&&ST.sort)||'cost';
  const ck=c=>[...c.col].map(x=>CORD[x]??9);
  const cc=(a,b)=>{const x=ck(a),y=ck(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]??-1)-(y[i]??-1);if(d)return d}return 0};
  const co=(a,b)=>(a.cost??-1)-(b.cost??-1);
  const pw=dir=>(a,b)=>{const x=a.power,y=b.power;if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return dir*(x-y)};
  const nm=(a,b)=>a.name<b.name?-1:a.name>b.name?1:0;
  const cmp={colorcost:[cc,co],cost:[co,cc],powerup:[pw(1),cc,co],powerdn:[pw(-1),cc,co]}[mode]||[cc,co];
  return list.slice().sort((a,b)=>{for(const f of cmp){const d=f(a,b);if(d)return d}return nm(a,b)})}
function runSearch(s){
  const used=s.groups.filter(g=>g.terms.length);
  const out=[];
  for(const c of CARDS){
    if(!baseFilter(c,s))continue;
    if(used.length&&!used.some(g=>groupTest(g,c)))continue;
    out.push(c)}
  return sortCards(out)}
function expand(list,s){
  if(!s.versions)return list.map(c=>({c,v:c.ver[0][0],vl:''}));
  const o=[];list.forEach(c=>c.ver.forEach((v,i)=>o.push({c,v:v[0],vl:i?(v[1]+' · '+v[2]):''})));return o}
function readsAs(s){
  const parts=[];
  if(s.colors.length)parts.push(s.colors.map(x=>CNAME[x]).join(' or '));
  parts.push(s.legal?'Legal cards':'All cards');
  if(s.cost[0]>0||s.cost[1]<10)parts.push('cost '+(s.cost[0]===s.cost[1]?s.cost[0]:s.cost[0]+'–'+s.cost[1]));
  if(s.power)parts.push('power '+(s.power[0]===s.power[1]?s.power[0]:s.power[0]+'–'+s.power[1]));
  if(s.counter!=='any')parts.push('counter '+(s.counter||'none'));
  const g=s.groups.filter(g=>g.terms.length).map(g=>g.terms.map(t=>termLabel(t)+': '+termVal(t)).join(' '+g.mode+' '));
  let r=parts.join(', ');
  if(g.length)r+=' that are '+g.join(', or else ');
  return r}
/* suggestions */
function suggest(q){
  const w=q.toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return[];
  const nq=norm(q);
  const m=(l,nl)=>{const lw=l.toLowerCase().split(/[\s:.]+/);if(w.every(x=>lw.some(y=>y.startsWith(x))))return true;
    nl=nl||norm(l);return nq.length>=3?nl.includes(nq):nl.startsWith(nq)};
  const out=[];
  const add=(k,list,h)=>{const it=list.filter(x=>m(x)).slice(0,3);if(it.length)out.push({h,items:it.map(v=>({k,v}))})};
  /* card names first: a name hit should outrank a type/ability hit */
  const seen=new Set(),names=[];
  for(const c of CARDS){if(names.length>=3)break;if(m(c.name,c.n)&&!seen.has(c.name)){seen.add(c.name);names.push(c.name)}}
  if(names.length)out.push({h:'Card name',items:[{k:'nameinc',v:q},...names.filter(n=>n.toLowerCase()!==q.trim().toLowerCase()).slice(0,2).map(v=>({k:'nameinc',v}))]});
  add('type',TYPES,'Type');add('has',HAS,'Has');add('attr',ATTRS,'Attribute');add('ctype',CTYPES,'Card type');
  add('mention',HAS,'Text mentions');
  if(nq.length>=3){const strong=g=>g.items.some(i=>norm(i.v).includes(nq));['Has','Type','Attribute'].forEach(h=>{const i=out.findIndex(g=>g.h===h);if(i>0&&strong(out[i])){const[g]=out.splice(i,1);out.unshift(g)}})}
  out.push({h:names.length?'Search the card text':'Search the card text or name',items:names.length?[{k:'text',v:q}]:[{k:'text',v:q},{k:'nameinc',v:q}]});
  return out}
/* nav */
const stack=[];
function go(name,p={},replace){
  if(replace)stack.pop();
  stack.push({name,p});render()}
function back(){if(stack.length>1){stack.pop();render()}}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1600)}
