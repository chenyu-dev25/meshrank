(()=>{
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const short={1099:'Switch 主机',1396:'替换按键',2019:'替换锁扣',8986:'YAEYE 手柄',8535:'无线 Pro 手柄',8530:'Switch 手柄',11467:'Deepdawn 手柄',8951:'薄荷绿手柄',11203:'Pro 游戏手柄',628:'摇杆维修套件',11286:'Switch 充电器',11202:'王国之泪',11223:'星之卡比摇杆帽',11370:'硅胶摇杆帽',693:'分体式手柄',481:'防滑摇杆帽',1939:'Joy-Con 替换摇杆',12:'Switch Pro 手柄',935:'Starlink',4258:'薄荷绿外壳',7573:'透明紫外壳'};
const src={BM25F_Lexical:'BM25F 关键词',Arctic_Dense_Search:'Arctic 语义',DSSM_Personal:'双塔兴趣',DSSM_Faiss:'DSSM 双塔',SASRec_Seq:'SASRec 序列',RQVAE_ColdStart:'RQ-VAE 新品',RQVAE_Semantic:'RQ-VAE 近邻',ColdExplore_TopRated:'高分探索',SearchIntent_Bridge:'搜索意图'};
const display=x=>short[x.id]||x.title;
const title=x=>esc(display(x));
const label=k=>k==='search'?'搜索':'推荐';
const stages=['特征','召回','融合','粗排','精排','重排'];
const lanes=['search','rec'];
const fmt=x=>Number(x).toFixed(4);
let cfg,now,prev,input,draft=[],found=[],stage=5,nearCut=true,version=0,pending,timer,catalogTimer,lookVersion=0;
const productCache=new Map();
let pages={},filters={},undoStack=[],composing=false;
const clone=x=>JSON.parse(JSON.stringify(x));
const seed=()=>cfg.profiles[input.profile].history;
const base=()=>({query:'Switch 手柄',profile:0,history:cfg.profiles[0].history.map(x=>x.id),cap:60,searchWeight:.82,recWeight:.55,personal:false,bridge:false});
// Each visible chart and score belongs to a single response, live or replayed.
let online=false, endpoint, linking=false, activeSample='', resumeRequest, sampleEpoch=0;
const samples=['example','headset','keyboard'];
const hint=()=>qsel('#linkNote');
const kind=s=>s instanceof Error?s.message:'';
const rootURL=new URL('./',location.href);
async function getJSON(url,options={},session=null,limit=9000){
 const abort=new AbortController();
 const cancel=()=>abort.abort();
 const timer=setTimeout(cancel,limit);
 const parent=options.signal;
 parent?.addEventListener('abort',cancel,{once:true});
 try {
  const r=await fetch(url,{cache:session?'no-store':'default',...options,
    redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal});
  if(!r.ok||!r.headers.get('Content-Type')?.includes('application/json')||
      (session&&r.headers.get('X-MeshRank-Session')!==session)){
   throw Error(r.status===429?'服务繁忙':'连接中断');
  }
  return await r.json();
 }finally{
  clearTimeout(timer);parent?.removeEventListener('abort',cancel);
 }
}
async function api(path,opts={},dest=endpoint){
 if(!dest)throw Error('演示服务未连接');
 return getJSON(dest.url+'/api/'+path,opts,dest.session,path==='health'?5200:12500);
}
const runOptions=request=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request)});
function status(text,flag){
 $('status').textContent=text;
 qsel('.stageStatus').textContent=flag==='busy'?'正在重新计算…':'';
 $('status').className='status '+flag;
}
function syncControls(){
 $('profile').value=input.profile;
 $('query').value=input.query;
 $('bridge').checked=input.bridge;
 $('personal').checked=input.personal;
}
function syncMode(){
 qsel('nav > a[href="#experiment"]').firstChild.nodeValue=online?'改词与历史 ':'切换案例 ';
 qsel('#contents a[href="#experiment"]').textContent=online?'修改搜索词和行为历史':'切换演示案例';
 document.body.dataset.mode=online?'live':'offline';
 $('modeHeading').textContent=online?'动手试一试':'案例回放';
 for(const btn of many('#samples [data-sample]'))btn.setAttribute('aria-pressed',btn.dataset.sample===activeSample);
 const locked=!online;
 for(const el of many('#quota input,#quota [data-cap],.weightPair input'))el.disabled=locked||(el.id==='searchWeight'&&!now.search);
 $('query').disabled=locked;
 for(const id of ['edit','removeLast','restore','undo','reset','profile','bridge','personal']){
  if(locked)$(id).disabled=true;
  else if(!['removeLast','restore','undo'].includes(id))$(id).disabled=false;
 }
 if(!online){
  const h=now.history,n=h.length;
  $('sampleIntro').textContent=(activeSample?'':'上次结果 · ')+(now.input.query?'「'+crop(now.input.query,26)+'」':'无搜索词')+
   ' · '+cfg.profiles[now.input.profile].name+' · '+n+' 条历史'+(n?'，最近一次是 '+brief(h.at(-1)):'')+'。';
  status('离线演示','offline');
  $('debug').textContent='此处展示保存的模型输出，当前不发起推理。';
 }
}
function disconnect(err){
 if(!online)return;
 online=false;endpoint=null;
 if($('drawer').open)$('drawer').close();
 resumeRequest=clone(input);
 activeSample='';
 input=clone(now.input);
 syncControls();syncMode();
 hint().textContent=(kind(err)==='服务繁忙'?'服务繁忙。':'实时连接中断。')+'保留上次结果，连接恢复后会重试。也可改看其他案例。';
 $('workspace').setAttribute('aria-busy','false');
 document.body.dataset.state='ready';
}
function getSample(name){
 return getJSON(new URL('samples/'+name+'.json',rootURL),{},null,14000);
}
async function sample(name){
 if(!samples.includes(name)||online)return;
 const epoch=++sampleEpoch;
 $('workspace').setAttribute('aria-busy','true');
 try{
  const data=await getSample(name);
  if(epoch!==sampleEpoch||online)return;
  activeSample=name;
  resumeRequest=null;
  input=clone(data.input);syncControls();
  undoStack=[];
  hint().textContent='这里保留了模型算出的分数和名次。连接恢复后，可自由改词和历史。';
  accept(data,true);
 }catch{
  if(epoch===sampleEpoch&&!online)hint().textContent='该案例暂时无法加载，请切换案例或重试。';
 }finally{if(epoch===sampleEpoch)$('workspace').setAttribute('aria-busy','false')}
}
async function discover(){
 const meta=await getJSON(new URL('endpoint.json?t='+Math.floor(Date.now()/30000),rootURL),{cache:'no-store'},null,6000);
 if(!/^https:\/\/[a-z0-9][a-z0-9-]{1,61}[a-z0-9]\.trycloudflare\.com$/.test(meta.url)||
     !/^[a-f0-9]{32}$/.test(meta.session))throw Error('地址不可用');
 let check;
 try{check=await api('health',{},meta)}
 catch(err){
  if(!(err instanceof TypeError))throw err;
  check=await api('health',{},meta);
 }
 if(check.app!=='meshrank'||check.session!==meta.session)throw Error('演示服务已变更');
 return meta;
}
async function link(){
 if(linking||online||!cfg)return;
 linking=true;
 $('connect').disabled=true;$('connect').textContent='连接中…';
 if(activeSample)status('正在连接','busy');
 let epoch=sampleEpoch;
 try{
  const dest=await discover();
  const request=clone(resumeRequest||input||base());
  const data=await api('run',runOptions(request),dest);
  if(epoch!==sampleEpoch)return;
  if(!data?.rec?.final?.length||!data.run)throw Error('响应无效');
  ++sampleEpoch;
  endpoint=dest;online=true;activeSample='';resumeRequest=null;
  input=clone(data.input);syncControls();
  $('problem').hidden=true;
  accept(data,true);
 }catch{
  if(!now){
   $('problem').hidden=false;
   $('problem').querySelector('b').textContent='案例暂未加载，请重试。';
  }else if(activeSample)hint().textContent='实时服务暂不可用。可切换案例，逐轮查看模型结果。';
 }finally{
  linking=false;
  $('connect').disabled=false;$('connect').textContent='重新连接';
  if(!online&&now)status('离线演示','offline');
  $('workspace').setAttribute('aria-busy','false');
  if(!online&&epoch!==sampleEpoch)setTimeout(link,450);
 }
}
async function initialize(){
 $('problem').hidden=true;
 try{
  cfg=await getSample('config');
  for(const p of cfg.profiles)for(const x of p.history)productCache.set(x.id,x);
  $('size').textContent=cfg.size.toLocaleString('en-US');
  $('profile').innerHTML=cfg.profiles.map((p,i)=>`<option value="${i}">${esc(p.name)}</option>`).join('');
  input=base();
  await sample('example');
  $('workspace').setAttribute('aria-busy','false');
  await link();
 }catch{
  $('workspace').setAttribute('aria-busy','false');
  $('problem').hidden=false;
  $('problem').querySelector('b').textContent='正在等待网络恢复，请重试。';
  status('加载失败','failed');
 }
}
$('samples').onclick=e=>{const btn=e.target.closest('[data-sample]');if(btn)sample(btn.dataset.sample)};
$('connect').onclick=()=>cfg?link():initialize();
let checking=false;
async function monitor(){
 if(document.hidden||checking||linking||!cfg||pending||$('drawer').open)return;
 if(!online){await link();return}
 checking=true;
 const stamp=version;
 try{
  const health=await api('health');
  if(health.session!==endpoint?.session||health.app!=='meshrank')throw Error();
 }catch(err){
  if(stamp===version&&online&&!pending&&!$('drawer').open)disconnect(err);
 }finally{checking=false}
}
setInterval(monitor,45000);
window.addEventListener('online',monitor);
document.addEventListener('visibilitychange',monitor);


function accept(data,undo=false){
     if($('trace').open)$('trace').close();
     if(now&&JSON.stringify(now.input)!==JSON.stringify(data.input)){
        if(!undo&&online){undoStack.push(now.input);if(undoStack.length>40)undoStack.shift()}
        prev=now;
     }else prev=null;
     now=data;
     for(const k of lanes)if(data[k]){
       const v=data[k];v.map=new Map(v.items.map(x=>[x.id,x]));
       v.ids=v.items.map(x=>x.id);
       for(const x of v.items)productCache.set(x.id,x);
       v.total=v.sources.reduce((n,a)=>n+a.count,0);
     }
     if(online)status('实时推理 · '+now.ms+' ms','ok');
     $('workspace').hidden=false;
     pages={};filters={};
     updateSummary();render();document.body.dataset.state='ready';

     syncMode();
}
function updateSummary(){
 const h=now.history,last=h.at(-1);
 $('edit').disabled=false;
 $('last').innerHTML=h.slice(-3).map(x=>sketch(x)).join('');
 $('count').textContent=h.length;
 $('recent').textContent=last?'最近看过 '+display(last):'当前没有商品记录';
 $('recent').title=last?.title||'';
 $('removeLast').disabled=!last;
 $('restore').disabled=h.map(x=>x.id).join()===seed().map(x=>x.id).join();
 $('undo').disabled=!undoStack.length;
}
function schedule(wait=0,undo=false){
 if(!cfg||!online)return;
 clearTimeout(timer);
 pending?.abort();
 const key=++version,request=clone(input);
 status('正在推理','busy');
 document.body.dataset.state='pending';
 $('workspace').setAttribute('aria-busy','true');
 $('problem').hidden=true;
 timer=setTimeout(async()=>{
   const ctl=new AbortController();pending=ctl;
   const timeout=setTimeout(()=>ctl.abort(),18000);
   try{
     const data=await api('run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:ctl.signal});
     if(key!==version)return;
     accept(data,undo);
   }catch(e){
     if(key===version)disconnect(e);
   }finally{
     clearTimeout(timeout);
     if(key===version){$('workspace').setAttribute('aria-busy','false');pending=null}
   }
 },wait);
}
function setQuery(q,delay=0){
 if(!cfg||!online)return;
 input.query=q;
 if($('query').value!==q)$('query').value=q;
 schedule(delay);
}
$('query').oncompositionstart=()=>composing=true;
$('query').oncompositionend=e=>{composing=false;setQuery(e.target.value,260)};
$('query').oninput=e=>{if(!composing&&!e.isComposing)setQuery(e.target.value,290)};
$('searchform').onsubmit=e=>{e.preventDefault();setQuery($('query').value)};
$('suggest').onclick=e=>{if(e.target.tagName==='BUTTON')setQuery(e.target.textContent)};
$('profile').onchange=e=>{
 input.profile=+e.target.value;
 input.history=seed().map(x=>x.id);
 schedule();
};
$('undo').onclick=()=>{if(undoStack.length){input=clone(undoStack.pop());syncControls();schedule(0,true)}};
$('reset').onclick=()=>{if(cfg){input=base();syncControls();stage=5;nearCut=true;filters={};$('nearCut').checked=true;schedule()}};
$('retry').onclick=()=>now?link():initialize();
for(const key of ['personal','bridge'])$(key).onchange=e=>{if(input){input[key]=e.target.checked;schedule()}};
$('removeLast').onclick=()=>{if(input?.history.length){input.history.pop();schedule()}};
$('restore').onclick=()=>{if(input){input.history=seed().map(x=>x.id);schedule()}};
function historyView(focus){
 $('nHistory').textContent=draft.length+' / '+cfg.maxHistory+' 条';
 $('clear').disabled=!draft.length;
 $('reverse').disabled=draft.length<2;
 $('editorHistory').innerHTML=draft.map((x,i)=>`<li>
 <small>${i+1}</small>${sketch(x)}<span title="${esc(x.title)}"><b>${title(x)}</b><small>${i===draft.length-1?'最近一次 · ':''}#${x.id}</small></span>
 <button data-up="${i}" aria-label="第 ${i+1} 条提前" ${!i?'disabled':''}>↑</button>
 <button data-down="${i}" aria-label="第 ${i+1} 条延后" ${i===draft.length-1?'disabled':''}>↓</button>
 <button data-remove="${i}" aria-label="删除第 ${i+1} 条">×</button></li>`).join('')||'<li class="none">历史为空。保留当前用户身份，停用 SASRec 序列召回。</li>';
 if(focus)$('editorHistory').querySelector(focus)?.focus();
}
function clearLookup(){
 lookVersion++;clearTimeout(catalogTimer);$('lookup').value='';$('matches').hidden=true;
}
$('edit').onclick=()=>{
 if(!now)return;
 draft=input.history.map(id=>productCache.get(id)); clearLookup(); historyView();
 $('drawer').showModal();$('editorHistory').scrollTop=0;
};
$('editorHistory').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(a.remove!==undefined){draft.splice(+a.remove,1);historyView('[data-remove="'+Math.min(+a.remove,draft.length-1)+'"]');return}
 const i=+(a.up??a.down),j=i+(a.up!==undefined?-1:1);
 if(j<0||j>=draft.length)return;
 [draft[i],draft[j]]=[draft[j],draft[i]];
 historyView('[data-'+(a.up!==undefined?'up':'down')+'="'+j+'"]:not(:disabled)');
};
$('clear').onclick=()=>{draft=[];historyView()};
$('reverse').onclick=()=>{draft.reverse();historyView()};
$('reseed').onclick=()=>{draft=seed().slice();historyView()};
$('apply').onclick=()=>{
 input.history=draft.map(x=>x.id);$('drawer').close();schedule();
};
$('lookup').onkeydown=e=>{
 if(e.key==='Escape'&&!$('matches').hidden){e.preventDefault();e.stopPropagation();clearLookup()}
 if(e.key==='Enter'&&!e.isComposing&&!$('matches').hidden){e.preventDefault();$('matches').querySelector('button')?.click()}
};
$('lookup').oninput=e=>{
 const q=e.target.value.trim(),key=++lookVersion;
 clearTimeout(catalogTimer);$('matches').hidden=!q;
 if(!q)return;
 $('matches').textContent='检索商品库…';
 catalogTimer=setTimeout(async()=>{
  try{
   const rows=await api('catalog?q='+encodeURIComponent(q));
   if(key!==lookVersion)return;
   found=rows;
   for(const x of found)productCache.set(x.id,x);
   $('matches').innerHTML=found.map((x,i)=>`<button data-match="${i}">${sketch(x)}<span>${title(x)} <small>#${x.id}</small></span><em>＋</em></button>`).join('')||'没有匹配的商品，试试品牌名或商品编号。';
  }catch{if(key===lookVersion)$('matches').textContent='未连接商品库，请稍后再试。'}
 },160);
};
$('matches').onclick=e=>{
 const b=e.target.closest('[data-match]');if(!b)return;
 draft=[...draft,found[+b.dataset.match]].slice(-cfg.maxHistory);
 clearLookup();historyView();$('editorHistory').scrollTop=$('editorHistory').scrollHeight;$('lookup').focus();
};
for(const d of document.querySelectorAll('dialog')){
 d.onclick=e=>{
  if(e.target.closest('[data-close]'))d.close();
  if(e.target===d){
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }
 };
}
document.addEventListener('click',e=>{
 if(!e.target.closest('.addbox')&&!$('matches').hidden)clearLookup();
 const b=e.target.closest('[data-add]');
 if(!b||!now||!online)return;
 input.history=input.history.concat(Number(b.dataset.add)).slice(-cfg.maxHistory);
 $('trace').close();schedule();
});

function compareGroup(k){
 const lane=now[k],old=prev?.[k];
 if(!lane||!old)return '';
 const a=idsFor(lane),b=idsFor(old);
 const add=a.filter(i=>!b.includes(i)).length;
 const moved=a.filter((i,j)=>b.includes(i)&&b[j]!==i).length;
 const lost=b.filter(i=>!a.includes(i)).length;
 return add||moved||lost?[add&&'新进 '+add,lost&&'退出 '+lost,moved&&'换位 '+moved].filter(Boolean).join(' · '):'名单与顺序不变';
}
function sourceLabel(code,run=now){
 return code==='RQVAE_&_ColdExplore'?(run.history.length?'RQ-VAE 近邻':'高分探索'):src[code]||code;
}
function routeChange(c,old){
 if(!old)return '';
 const n=old.sources.find(x=>x.name===c.name)?.count||0;
 return n===c.count?'':'<small>'+n+' → </small>';
}
function sourceMatch(x,c){
 return !c||x.channels.some(t=>t===c||c==='RQVAE_&_ColdExplore'&&/^(RQVAE|ColdExplore)_/.test(t));
}
function idsFor(lane){
 return [[],lane.ids,lane.ids,lane.ids.slice(0,lane.kept),lane.fine,lane.final][stage];
}
function dl(facts){
 return `<dl>${facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
}
function features(k,v){
 return dl(k==='search'?[
 ['原始输入',v.query],['分词',v.tokens.join(' · ')||'无匹配词'],['英文扩展',v.terms.join(' · ')||'无扩展词'],['预测类目',v.category||'未命中'],['向量编码','Arctic Embed XS · 384 维'],
 ['个性化精排',now.input.personal&&now.history.length?'已开启':'未启用']
 ]:[
 ['样例用户',cfg.profiles[now.input.profile].name],['行为历史',now.history.length+' 条记录，'+new Set(now.input.history).size+' 件商品'],['最近一次',now.history.length?display(now.history.at(-1)):'没有历史'],['序列召回',now.history.length?'SASRec · 按时间读取':'无历史，跳过 SASRec'],['已看商品','从推荐候选中排除'],['搜索意图',now.input.bridge&&now.input.query||'未传入搜索词']
 ]);
}
function pos(ids,id){return ids.indexOf(id)+1||'—'}
function progression(v,x){
 return `<span class="path">${x.rank} <i>→</i> ${pos(v.fine,x.id)} <i>→</i> <strong>${pos(v.final,x.id)}</strong></span>`;
}
function renderLane(k){
 const v=now[k],old=prev?.[k];
 const search=k==='search';
 let html=`<div class="lanehead"><h2>${label(k)}<small>${stages[stage]}${stage===5?'前六':''}</small></h2>`;
 if(!v)return html+'</div><p class="empty">输入搜索词，查看左边的结果。推荐仍然可以单独实验。</p>';
 html+='</div>';
 if(search){
   const best=Math.max(0,...v.items.map(x=>x.relevance||0));
   if(!best)html+='<p class="warn">精排池内的查询相关性都为 0。下方是模型返回的候选，未找到有效匹配。</p>';
   else if(!v.sources.find(x=>x.name==='BM25F_Lexical')?.count)html+='<p class="warn">没有关键词命中，向量近邻可能与查询无关。</p>';
 }
 if(stage===0)return html+features(k,v);
 const rows=idsFor(v),oldRows=old?idsFor(old):[],cmp=compareGroup(k);
 const topline=stage===1?v.total+' 次提名，'+v.items.length+' 件商品':stage===2?v.total+' 次提名合并为 '+rows.length+' 件':stage===3?`${v.items.length} 件留 ${v.kept} 件`:stage===4?(search?now.input.personal&&now.history.length?'相关性 + 个性化':'查询相关性':'DIN+ 与召回分等'):'融合 → 精排 → 重排';
 html+=`<div class="meta"><span>${topline}</span><span>${cmp|| (stage===5?'列表多样性 '+v.diversity.toFixed(3):'')}</span></div>`;
 if(stage===1){
  html+=`<div class="sources">${v.sources.map(c=>`<button data-source="${c.name}" aria-pressed="${filters[k]===c.name}" ${!c.count?'disabled':''}>${sourceLabel(c.name)} <b>${routeChange(c,old)}${c.count}</b></button>`).join('')}</div>`;
 }
 const cut=stage===3&&nearCut,all=cut?v.ids:stage===1?rows.filter(id=>sourceMatch(v.map.get(id),filters[k])):rows;
 const start=cut?Math.max(0,Math.min(v.kept-3,all.length-6)):(pages[stage+k]||0)*6;
 html+='<ol class="items">'+all.slice(start,start+6).map((id,i)=>{
   const x=v.map.get(id),r=(stage===1?i+start+1:stage===3?x.rank:rows.indexOf(id)+1);
   const before=oldRows.indexOf(id),d=before+1-r;
   const excluded=stage===3&&x.rank>v.kept;
   const delta=old&&stage>1&&!excluded?(before===-1?'新':d>0?'↑'+d:d<0?'↓'+Math.abs(d):''):'';
   const origin=x.channels.map(c=>sourceLabel(c)).join(' · ');
   const stat=stage===5?progression(v,x):stage===1?`${x.channels.length} 路`:stage===3?(excluded?'落选':'入围'):fmt(stage===2?x.recall:x.utility);
   const sub=stage===5?(short[id]?esc(x.title):esc(x.category)):stage===4?'融合第 '+x.rank+' 名 · '+(search?'相关性 '+fmt(x.relevance):'DIN+ '+fmt(x.pctr)):stage===3?'融合分 '+fmt(x.recall):esc(origin);
   return `<li class="${excluded?'excluded':''} ${delta?'changed':''}" data-id="${id}"><button class="product" data-trace="${id}" title="${esc(x.title)}">
     <span class="num">${r}<small class="${d<0&&before!==-1?'fell':''}">${delta}</small></span>${sketch(x)}
     <span class="productName"><b>${title(x)}</b><small>${sub}</small></span>
     <span class="stat">${stat}</span>
   </button><button class="add" aria-label="加入历史 ${title(x)}" title="加入浏览历史" data-add="${id}">＋</button></li>`
 }).join('')+'</ol>';
 if(!cut&&all.length>6)html+=`<div class="pager"><button data-page="-1" ${!start?'disabled':''}>← 上一页</button><span>${start+1}–${Math.min(start+6,all.length)} / ${all.length}</span><button data-page="1" ${start+6>=all.length?'disabled':''}>下一页 →</button></div>`;
 if(stage===1)html+='<p class="hint">按融合顺序显示，序号为筛选后的位置。通道计数的箭头对比上次请求。</p>';
 return html;
}

function changes(){
 const a=prev.input,b=now.input,changes=[];
 const brief=x=>display(x).length<=20?display(x):display(x).slice(0,18)+'…';
 if(a.profile!==b.profile)changes.push('切换为'+cfg.profiles[b.profile].name);
 else if(a.history.join()!==b.history.join()){
  if(!b.history.length)changes.push('清空历史');
  else if(a.history.slice(0,-1).join()===b.history.join())changes.push('删去 '+brief(prev.history.at(-1)));
  else if(a.history.concat(b.history.at(-1)).slice(-cfg.maxHistory).join()===b.history.join())changes.push('加入 '+brief(now.history.at(-1)));
  else if(a.history.slice().reverse().join()===b.history.join())changes.push('历史倒序');
  else changes.push('编辑历史 · '+a.history.length+' → '+b.history.length+' 条');
 }
 if(a.query!==b.query)changes.push(b.query?'搜索「'+b.query+'」':'清空搜索词');
 if(a.cap!==b.cap)changes.push('粗排 '+a.cap+' → '+b.cap+' 件');
 for(const [key,lab] of [['personal','个性化精排'],['bridge','搜索联动']]){
  if(a[key]!==b[key])changes.push((b[key]?'开启':'关闭')+lab);
 }
 for(const k of lanes){
  const w=k+'Weight';
  if(a[w]!==b[w])changes.push(label(k)+' λ '+a[w]+' → '+b[w]);
 }
 return changes.join('、');
}
function contrast(){
 const box=$('impact');
 box.hidden=!prev;
 if(!prev)return;
 const text=k=>{
  const a=prev[k],b=now[k];
  if(!b)return '未输入搜索词';
  const best=v=>brief(v.map.get(v.final[0]),18);
  if(!a)return '首位 '+best(b);
  if(a.final.join()===b.final.join())return '前六不变';
  if(a.final[0]!==b.final[0])return '首位 '+best(a)+' → '+best(b);
  const moved=b.final.filter((id,i)=>id!==a.final[i]).length;
  return '首位不变，'+moved+' 个位置变化';
 };
 box.innerHTML='<span title="'+esc(changes())+'">'+esc(changes())+'</span>'+lanes.map(k=>
  '<a class="'+k+'" href="#'+k+'List"><b>'+label(k)+'</b><span title="'+esc(text(k))+'">'+esc(text(k))+'</span></a>').join('');
}


function openTrace(k,id){
 const lane=now[k],x=lane.map.get(id),search=k==='search',old=prev?.[k],prior=old?.map.get(id);
 const slots=(v,row)=>[[row.rank,'融合'],[row.rank<=v.kept?'入围':'淘汰','粗排'],[pos(v.fine,id),'精排'],[pos(v.final,id),'重排']];
 const track=(v,row)=>slots(v,row).map(([num,txt])=>`<div><small>${txt}</small><b>${num}</b></div>`).join('');
 const factors=[['召回来源',x.channels.map(c=>sourceLabel(c)).join(' · ')],['融合分',fmt(x.recall)]];
 if(x.utility!=null){
   if(search){
    factors.push(['关键词分',fmt(x.bm25)],['语义相似度',fmt(x.dense)],['类目匹配',x.categoryMatch?'是':'否'],['查询相关性',fmt(x.relevance)]);
    if(now.input.personal&&now.history.length)factors.push(['DIN+ 原始分',fmt(x.raw)],['双塔相似度',fmt(x.dssm)]);
   }else{
    factors.push(['DIN+ 校准分',fmt(x.pctr)],['冷启动加分',x.cold?'+0.015':'无']);
    if(x.channels.includes('SearchIntent_Bridge'))factors.push(['搜索意图加分',fmt(.42*Math.max(x.intent-.72,0))]);
   }
   factors.push(['精排综合分',fmt(x.utility)]);
 }
 if(x.mmr)factors.push(['MMR 得分',fmt(x.mmr.score)]);
 const why=x.rank>lane.kept?'粗排只留下前 '+lane.kept+' 件，它在这一步落选。':x.utility==null?'它通过了粗排，但没有进入精排前 40。':lane.final.includes(id)?'MMR 在第 '+pos(lane.final,id)+' 个位置选中它。':'它进入了精排候选池，未入选 MMR 前六。';
 const att=(!search||now.input.personal)&&x.attention?.length?'<h3>DIN+ 最关注的历史</h3>'+x.attention.map(h=>`<div class="hit"><span>${title(now.history.find(i=>i.id===h.id))}</span><b>${(h.weight*100).toFixed(1)}%</b></div>`).join(''):'';
 $('trace').className=k;
 $('detail').innerHTML=`<div class="line title"><h2 id="traceName">${label(k)} · 商品轨迹</h2><button data-close aria-label="关闭商品轨迹">×</button></div>
 <div class="identity">${sketch(x)}<div><small>${esc(x.category)} · #${x.id}</small><b>${esc(x.title)}</b></div></div>
 <div class="track">${track(lane,x)}</div>
 ${prior?`<div class="track prior">${track(old,prior)}</div><p>灰色一行为上一次请求的结果。</p>`:old?'<p>上一次请求没有召回这件商品。</p>':''}
 <p>${why}</p>
 ${dl(factors)}${att}
 <div class="action line">${/^[A-Z0-9]{10}$/.test(x.asin)?`<a href="https://www.amazon.com/dp/${x.asin}" target="_blank" rel="noreferrer">Amazon 商品页 ↗</a>`:'<span></span>'}<button class="primary" data-add="${x.id}">加入浏览历史 ＋</button></div>`;
 $('trace').showModal();
}


// One immutable response feeds the prose, item explorer and every animated figure.
const qsel=s=>document.querySelector(s);
const many=s=>Array.from(document.querySelectorAll(s));
const first=v=>v?.map.get(v.final[0]);
const crop=(s,n=21)=>Array.from(s).length<=n?s:Array.from(s).slice(0,n-1).join('').trim()+'…';
const brief=(x,n)=>crop(display(x),n);
const write=(selector,text)=>{qsel(selector).textContent=text};
const count=(v,key)=>v.sources.find(x=>x.name===key)?.count||0;
const audience=()=>cfg.profiles[now.input.profile].name;
const joined=arr=>arr.length>1?arr.slice(0,-1).join('、')+'和'+arr.at(-1):arr[0]||'';
const channels=x=>joined(x.channels.map(c=>sourceLabel(c)));
const stageRoot=n=>n===5?$('lists'):$('audit'+n).querySelector('.auditGrid');
function laneText(id,k,heading,p,caption){
 const el=$(id).querySelector(k==='search'?'.side0':'.side1');
 el.querySelector('h4').textContent=heading;
 el.querySelector('p').textContent=p;
 el.querySelector('.outcome').textContent=caption;
}
function unfilled(id){
 laneText(id,'search','尚未输入搜索词','','搜索未运行');
}
function openAudit(n,k){
 stage=n;
 const root=stageRoot(n);
 for(const key of lanes){
  if(k&&key!==k)continue;
  let node=root.querySelector('[data-lane="'+key+'"]');
  if(!node){
   node=document.createElement('section');node.className=key;node.dataset.lane=key;
   if(n===5)node.id=key+'List';
   root.append(node);
  }
  const rects=new Map(Array.from(node.querySelectorAll('li'),e=>[e.dataset.id,e.getBoundingClientRect().top]));
  node.innerHTML=renderLane(key);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   for(const el of node.querySelectorAll('li')){
    const old=rects.get(el.dataset.id);
    const offset=old==null?5:old-el.getBoundingClientRect().top;
    if(offset&&Math.abs(offset)<370)el.animate([{opacity:.35,transform:'translateY('+offset+'px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
   }
  }
 }
}
$('nearCut').oninput=e=>{nearCut=e.target.checked;pages={};openAudit(3)};
qsel('.stageStatus').onclick=()=>document.getElementById('experiment').scrollIntoView();
$('workspace').addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||!now)return;
 const k=b.closest('[data-lane]')?.dataset.lane;
 if(b.dataset.trace){openTrace(k,+b.dataset.trace);return}
 if(b.dataset.cap){input.cap=+b.dataset.cap;$('cap').value=input.cap;$('capValue').value=input.cap;schedule();return}
 if(!k)return;
 const n=Number(b.closest('[data-stage]')?.dataset.stage);
 if(b.dataset.source){filters[k]=filters[k]===b.dataset.source?'':b.dataset.source;pages[n+k]=0;openAudit(n,k)}
 if(b.dataset.page){pages[n+k]=(pages[n+k]||0)+Number(b.dataset.page);openAudit(n,k)}
});
for(const id of ['cap','searchWeight','recWeight'])$(id).oninput=e=>{
 if(!now)return;
 const cap=id==='cap';
 input[id]=+e.target.value;
 qsel('output[for="'+id+'"]').value=cap?input.cap:input[id].toFixed(2);
 schedule(125);
};
function firstPage(k){
 const v=now[k],col=k==='search'?'s':'r',name=col==='s'?now.input.query||'尚未输入':audience();
 $(col+'Label').textContent=name;
 $(col+'Label').title=name;
 $(col+'Lambda').textContent=v?'λ '+now.input[k+'Weight'].toFixed(2):'';
 const list=$(k+'Six');
 list.dataset.lane=k;
 list.innerHTML=v?v.final.map((id,i)=>{
  const x=v.map.get(id);
  return `<li data-id="${id}"><button class="inspect" data-trace="${id}" title="${esc(x.title)}" aria-label="第 ${i+1} 名，${esc(x.title)}，查看轨迹">${sketch(x)}<span>${title(x)}</span></button><button class="plus" data-add="${id}" aria-label="加入历史 ${title(x)}" title="加入历史">＋</button></li>`
 }).join(''):'<li class="noQuery">输入一个商品名，即可启动搜索。</li>';
 const w=$('watch'+col.toUpperCase());
 w.textContent=v?brief(first(v),24):'输入搜索词';
 w.title=v?first(v).title+' · 返回输入区':'返回输入区';
}
function describeInputs(){
 const {search:s,rec:r,input:b,history:h}=now,l=first(s),a=first(r);
 const linked=b.bridge&&!!s, personal=b.personal&&h.length>0;
 const linkNote=linked?'你打开了搜索联动，推荐也会用到这个词。':'这时推荐看不到搜索词。';
 const active=personal?'搜索精排也会参考这段历史。':h.length?'搜索在召回时参考历史，精排只看查询相关性。':'没有历史，搜索精排只比较查询相关性。';
 const warn=$('matchWarning');
 warn.textContent=!s?'':!s.items.some(x=>x.relevance>0)?'精排池里所有商品的查询相关性都为 0。左侧只展示模型返回的候选，未找到有效匹配。':!count(s,'BM25F_Lexical')?'没有关键词命中，向量近邻可能与搜索词无关。':'';
 warn.hidden=!warn.textContent;
 $('leadIn').textContent=s?'搜索把「'+brief(l)+'」排在了第一位，'+(l.id===a.id?'推荐也选中了它。两条线是怎样走到一起的？':'推荐选中了「'+brief(a)+'」。同一批商品，两个第一名各凭什么胜出？'):'先跟着推荐首位「'+brief(a)+'」走一遍，看看没有搜索词的时候，系统依据什么做选择。';
 if(s){
  laneText('indexing','search','按词找，也按意思找','把商品的标题、类目和品牌拆成词，建立倒排表。再用 Arctic Embed XS 把商品文本编码成向量。图中是第一件商品对当前查询的两种匹配分。','BM25F '+fmt(l.bm25)+' · 语义相似度 '+fmt(l.dense));
  laneText('history','search','从原词到检索词','「'+crop(b.query,30)+'」拆出 '+s.tokens.length+' 个词。'+(s.terms.length?'扩展词里有 '+s.terms.slice(0,3).join('、')+'，可以和英文标题匹配。':'这次没有扩出新的同义词，保留原查询做检索。'),s.category?'预测类目 · '+s.category:'没有预测出类目');
 }else for(const id of ['indexing','history'])unfilled(id);
 const code=(a.code||'').match(/\d+/g);
 laneText('indexing','rec','同一件商品，两种表示','双塔的商品塔给每件商品算出 64 维向量，用来匹配用户兴趣。RQ-VAE 把内容压成三段编码，前两段相同的商品放进同一组。',code?'语义编码 · '+code.join(' / '):'按 64 维商品向量寻找近邻');
 laneText('history','rec',h.length?'按发生顺序读取历史':'如果没有看过任何商品',h.length?'从最早的「'+brief(h[0],14)+'」'+(h.length>1?'到最近的「'+brief(h.at(-1),14)+'」':'开始')+'，共 '+h.length+' 条记录。模型会读入商品 ID、类目和先后顺序，推荐会排除看过的商品。':'当前用户保留了身份信息。没有可供 SASRec 读取的序列，双塔仍会计算兴趣向量，探索通道从各类目补充高评分商品。',h.length?h.length+' 条行为 · '+new Set(b.history).size+' 件商品':'0 条行为 · 序列召回停用');
 write('#history .bottomline',s?active+linkNote:'当前只运行推荐。清空历史会拿掉行为线索，切换用户还会改变双塔看到的用户身份。');
}
function fusionCard(k,v,x){
 const slot=$(k==='search'?'billS':'billR');
 if(!v){slot.replaceChildren();return ''}
 const parts=x.contributions||[];
 const terms=parts.map(z=>`<div class="term"><span>${esc(sourceLabel(z.name))}<small>${z.rank?'第 '+z.rank+' 名':'固定贡献'}</small></span><samp>${z.score.toFixed(5)}</samp></div>`);
 const sum=parts.reduce((a,z)=>a+z.score,0);
 slot.innerHTML=`<button data-lane="${k}" data-trace="${x.id}" class="portrait" title="${esc(x.title)}">${sketch(x)}<span>${title(x)}</span></button>
 <div class="ledger">${terms.join('')||'<small>本次只返回合计分</small>'}
 <div class="measure">${parts.map((z,i)=>`<i style="width:${100*z.score/sum}%;opacity:${1-i*.18}"></i>`).join('')}</div>
 <div class="combined"><span>第 <b>${x.rank}</b> 名</span><samp>${fmt(x.recall)}</samp></div></div>`;
 const eq=parts.map(z=>{
  const r=z.rank;
  const expr={
   BM25F_Lexical:'1.25 ÷ (22 + '+r+') + 0.08 × '+fmt(x.bm25),
   Arctic_Dense_Search:(v.crossLingual?'1.45':'1.25')+' ÷ (22 + '+r+') + 0.25 × '+fmt(Math.max(x.dense-.70,0)),
   DSSM_Personal:(x.channels.some(c=>['BM25F_Lexical','Arctic_Dense_Search'].includes(c))?'0.35':'0.30')+' ÷ (25 + '+r+')',
   DSSM_Faiss:'1.05 ÷ (20 + '+r+')',SASRec_Seq:'1.20 ÷ (20 + '+r+')',SearchIntent_Bridge:'1.30 ÷ (18 + '+r+')'
  }[z.name];
  return `<p>${esc(sourceLabel(z.name))}　<samp>${expr?expr+' ≈ ':''}${z.score.toFixed(5)}</samp></p>`;
 });
 return `<h4>${label(k)} · ${esc(brief(x))}</h4>${eq.join('')}<p>合计 ${fmt(x.recall)}，在 ${v.items.length} 件商品里排第 ${x.rank}。</p>`;
}
function recallStory(){
 const {search:s,rec:r}=now;
 const allEq=[],take=[];
 for(const k of lanes){
  const v=now[k],x=first(v),q=k==='search';
  allEq.push(fusionCard(k,v,x));
  if(!v){unfilled('search-recall');continue}
  const receipts=v.sources.map(z=>sourceLabel(z.name)+' '+z.count+' 件');
  laneText('search-recall',k,q?'关键词、向量和兴趣':now.history.length?'长期兴趣与下一步行为':'双塔和高分探索',receipts.join('，')+'。'+(q?'关键词负责字面匹配，向量还会找措辞不同的商品。':now.history.length?'双塔看整体兴趣，SASRec 看行为顺序，语义近邻从最近五件出发。':'没有行为序列时，按类目补充高评分商品。'),v.total+' 次提名 → '+v.items.length+' 件商品');
  take.push(label(k)+'首位获得 '+x.channels.length+' 路提名，融合后排第 '+x.rank+' 名');
 }
 const overlap=r.items.filter(x=>x.channels.length>1);
 const example=overlap.find(x=>x.id===r.final[0])||overlap[0];
 write('#search-recall .bottomline',example?'推荐里有 '+overlap.length+' 件商品被多路找到。比如「'+brief(example)+'」，'+channels(example)+'都提名了它。合并时只保留一件，每一路的贡献都会算进去。':'推荐的各路提名这次没有重叠。名单仍然要合并，才能比较来自不同通道的商品。');
 qsel('#formula .underhood').innerHTML=allEq.join('')+'<p class="codepath">向量相似度只有超过 0.70 的部分参与加分。计算使用原始精度，展示值有四舍五入。</p>';
 write('#fusion .bottomline',take.join('。')+'。把分数放回整张候选名单比较，才能知道总名次。');
}
function cutoffStory(){
 const b=now.input;
 $('cap').value=b.cap;$('capValue').value=b.cap;
 many('[data-cap]').forEach(a=>a.setAttribute('aria-pressed',Number(a.dataset.cap)===b.cap));
 for(const k of lanes){
  const v=now[k];
  if(!v){unfilled('cut');continue}
  const x=first(v),lim=v.items[v.kept-1],tie=v.items.filter(y=>y.recall===lim.recall);
  const tieNote=tie.length>1?'第 '+tie[0].rank+' 至 '+tie.at(-1).rank+' 名的显示分同为 '+fmt(lim.recall)+'。':'最后一件入围商品的融合分是 '+fmt(lim.recall)+'。';
  laneText('cut',k,v.items.length+' 件中留下 '+v.kept+' 件','「'+brief(x,16)+'」排第 '+x.rank+'，通过了初筛。'+tieNote,v.items.length===v.kept?'所有候选都进入精排':'有 '+(v.items.length-v.kept)+' 件在这里落选');
 }
 const v=now.rec,before=prev?.rec;
 const newcomer=before&&v.fine.slice(0,6).map(i=>v.map.get(i)).find(x=>before.map.get(x.id)?.rank>before.kept);
 const near=v.items.find(x=>x.rank===63&&b.cap>=60&&b.cap<=63)||v.items[v.kept];
 $('capNote').textContent=near?'推荐里的「'+brief(near)+'」排第 '+near.rank+'。'+(near.rank>v.kept?'还差 '+(near.rank-v.kept)+' 个名额才能入围。':v.fine.includes(near.id)?'入围后，精排第 '+pos(v.fine,near.id)+'。':'入围后没进精排前 40。'):'推荐端已保留全部候选。';
 write('#cut .bottomline',newcomer?'上次落选的「'+brief(newcomer)+'」，这次进入精排第 '+pos(v.fine,newcomer.id)+'。初筛只决定谁能继续参加，下一轮才会重新计算分数。':'入围只意味着有机会被重新打分。看看下一轮，谁能从靠后的位置一路升到第一？');
}
function formulas(k,v,x){
 const q=k==='search',more=now.input.personal&&now.history.length;
 const line=q?'0.42 × '+fmt(x.bm25)+' + 0.48 × '+fmt(Math.max(0,x.dense-.55)/.45)+' + 0.10 × '+x.categoryMatch+' ≈ '+fmt(x.relevance):
 '0.78 × '+fmt(x.pctr)+' + 0.22 × '+fmt(x.recall)+(x.cold?' + 0.015':'')+(x.channels.includes('SearchIntent_Bridge')?' + '+fmt(Math.max(0,x.intent-.72)*.42):'')+' ≈ '+fmt(x.utility);
 return `<h4>${label(k)} · ${esc(brief(x))}</h4><p>${line}</p>`+(q&&more?' <p>个性化精排再计算 0.62 × '+fmt(x.relevance)+' + 0.38 × (0.65 × '+fmt(x.raw)+' + 0.35 × '+fmt(Math.max(0,x.dssm))+') ≈ '+fmt(x.utility)+'</p>':'');
}
function rankingStory(){
 const eq=[],mmr=[],reasons=[];
 for(const k of lanes){
  const v=now[k],q=k==='search',x=first(v),id=k+'Weight',w=now.input[id];
  $(id).value=w;$(id).disabled=!v;qsel('output[for="'+id+'"]').value=w.toFixed(2);
  if(!v){for(const anchor of ['rise','interest','mmr'])unfilled(anchor);continue}
  const personal=q&&now.input.personal&&now.history.length;
  const why=q?personal?'查询相关性占 62%，个性化信号占 38%。这个信号还会参考 DIN+ 和双塔的输出。':'这一轮按查询相关性排序，历史对召回的影响仍然保留。':'DIN+ 为每件候选打分，再结合召回分、新品加分和可能的搜索意图加分。';
  laneText('rise',k,q?personal?'个性化搜索':'查询相关性':'DIN+ 推荐精排',v.kept+' 件逐一打分，留下 '+v.fine.length+' 件。'+why,brief(x,16)+'　'+x.rank+' → 1');
  const hits=x.attention||[];
  const historyName=h=>brief(now.history.find(z=>z.id===h.id),14);
  const note=q?'关键词分 '+fmt(x.bm25)+'，语义相似度 '+fmt(x.dense)+'，预测类目'+(x.categoryMatch?'匹配':'未匹配')+'。语义分只取超过 0.55 的部分，再除以 0.45。':
     hits.length?'给「'+brief(x,14)+'」打分时，模型最关注「'+historyName(hits[0])+'」，注意力权重为 '+(100*hits[0].weight).toFixed(1)+'%。换件商品，这个权重也会变。':now.history.length?'服务没有返回超过 5% 的历史注意力项。分数仍由模型根据候选和上下文计算。':'没有历史可分配注意力。用户身份、候选商品和召回分仍然参与判断。';
  laneText('interest',k,q?'关键词、语义和类目':hits.length?'哪些历史更有用？':'从模型分到综合分',note,'精排综合分 '+fmt(x.utility));
  eq.push(formulas(k,v,x));
  const top=v.fine.slice(0,6);
  const swapped=v.final.filter((id,i)=>id!==top[i]).length;
  const fresh=v.final.filter(id=>!top.includes(id)).length;
  const diff=v.final.find((id,j)=>id!==top[j]);
  const line=diff?'「'+brief(v.map.get(diff),16)+'」从精排第 '+pos(v.fine,diff)+' 来到第 '+pos(v.final,diff)+'。':'这一次，前六名的顺序没有改变。';
  laneText('mmr',k,label(k)+' · λ = '+w.toFixed(2),line+(w>=.995?'相关性权重为 1，服务跳过相似度惩罚。':'已经选过的商品，会影响下一件的得分。'),swapped+' 个位置改变 · 新进 '+fresh+' 件');
  mmr.push(`<h4>${label(k)} · λ = ${w.toFixed(2)}</h4>`+v.final.map((id,j)=>{
   const z=v.map.get(id),m=z.mmr;
   if(!m)return '';
   return `<div class="mrow"><span>${j+1}　${esc(brief(z,18))}</span><samp>${w.toFixed(2)} × ${fmt(m.normalized)} − ${(1-w).toFixed(2)} × ${fmt(m.similarity)} ≈ ${fmt(m.score)}</samp></div>`
  }).join(''));
  reasons.push(label(k)+'的列表多样性为 '+v.diversity.toFixed(3));
 }
 qsel('#math .underhood').innerHTML=eq.join('')+'<p class="codepath">搜索按关键词、语义和类目三项计算相关性。推荐依次加入校准分、融合分，以及命中的加分项。展示值经过四舍五入。</p>';
 qsel('#mmrDetails .underhood').innerHTML='<p>每行依次是相关性权重 × 归一化综合分，减去多样性权重 × 与已选商品的最大语义相似度。第一件没有惩罚。</p>'+mmr.join('');
 write('#rise .bottomline','精排比较的是每件商品和当前请求。把商品排成一组以后，我们还要看它们之间是否太相似。');
 write('#interest .bottomline','注意力权重表示模型这一次怎样利用历史。它不是用户会购买这件商品的概率，也不能单凭一次排序判断模型好坏。');
 write('#mmr .bottomline',reasons.join('，')+'。这个值是 1 减去六件商品两两之间的平均语义相似度。更分散，不一定更有用。');
 const r=now.rec;
 const seen=r.final.filter(id=>now.input.history.includes(id)).length;
 const inBoth=now.search?.final.filter(id=>r.final.includes(id)).length;
 write('#check .reason',(now.search?(inBoth?'两边的前六有 '+inBoth+' 件相同。':'两边的前六没有重合。'):'')+(now.history.length?'推荐的前六中'+(seen?'有 '+seen+' 件在历史里出现过。':'没有重复展示看过的商品。'):'当前没有历史，推荐端无需排除已看商品。')+'能不能用，还要核对具体机型和配件。');
 const baseline=now.input.profile===0&&now.input.history.join()===cfg.profiles[0].history.map(x=>x.id).join()&&!now.input.bridge;
 write('#check .bottomline',baseline&&!r.map.has(2826)?'这位玩家接下来评价的商品是《牧场物语 重聚矿石镇》。在当前 '+r.items.length+' 件推荐候选里没找到它。这个例子要先查召回，即使换掉精排也没法把它排回来。':'对你现在这组输入，我们能核对候选、分数和位置，但没有对应的下一次真实选择。尤其是搜索，不能只凭商品名字相似就断定机型兼容。');
}
function render(){
 const firstLoad=!$('workspace').dataset.run;
 const previousAnchor=document.activeElement?.closest('#quota,.weightPair,details.audit');
 $('rounds').toggleAttribute('data-single',!now.search);
 $('outcomes').toggleAttribute('data-single',!now.search);
 const y=previousAnchor?.getBoundingClientRect().top;
 contrast();firstPage('search');firstPage('rec');
 describeInputs();recallStory();cutoffStory();rankingStory();
 for(const d of many('details.audit'))openAudit(+d.dataset.stage);
 openAudit(5);
 $('debug').textContent=!online?'离线演示 · 展示已算好的结果，不会重新调用服务。':'模型 v1 · 服务端共 '+now.ms+' ms。'+lanes.filter(k=>now[k]).map(k=>label(k)+'召回、精排、含重排分别耗时 '+now[k].timing.join(' / ')+' ms。').join('');
 $('workspace').dataset.run=now.run;
 window.refreshDraw(now,{short:brief,source:sourceLabel});
 if(firstLoad&&location.hash){
   const anchor=document.getElementById(location.hash.slice(1));
   if(anchor?.tagName==='DETAILS')anchor.open=true;
   if(anchor&&!['cover','flow','process','map','amazon','experiment'].includes(anchor.id)){
     requestAnimationFrame(()=>anchor.scrollIntoView({block:'start',behavior:'instant'}));
   }
 }
 for(const el of many('.round'))el.dataset.run=now.run;
 if(previousAnchor&&prev)scrollBy({top:previousAnchor.getBoundingClientRect().top-y,behavior:'instant'});
}


window.addEventListener('hashchange',()=>{
 const el=document.getElementById(location.hash.slice(1));
 if(el?.tagName==='DETAILS')el.open=true;
});
initialize();
})();
