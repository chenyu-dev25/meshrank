'use strict';
(()=>{
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
if(!$('#entry')||!$('#talkbar')||!$('#choices'))return;
const byId=engine.byId;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const imageFor=id=>window.plates?.[id]||`plates/${id}.webp`;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function enter(n,delta=4){
  if(!reduced.matches&&n.animate){
    n.getAnimations().forEach(a=>a.cancel());
    n.animate([{translate:'0 '+delta+'px',opacity:.74},{translate:'0 0',opacity:1}],{duration:230,easing:'ease-out'});
  }
}
function select(s,idx){
  all(s+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===idx));
}
function group(s,action){
  $(s).addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if(btn)action(all(s+' button').indexOf(btn),btn);
  });
}
const users=['新读者','机械迷','爱猫人','飞龙迷'],hist=[[],[8,6,14],[7,13],[3,5]];
let mode=0,persona=2,searchTerm='机械龙';
const endItem=byId(11);
$('#endlink').href=endItem.url;$('#endlink img').src=imageFor(11);
function hero(){
  select('#entry .mode',mode);
  $('#htool').hidden=!mode;$('#qtool').hidden=!!mode;
  $('#question').textContent=mode?'推荐看最近的行为。他刚看过这几件。':'搜索看这次输入。你想找什么？';
  let results;
  if(mode){
    select('#people',persona-1);
    const h=[...hist[persona]].reverse().map(byId);
    $('#recent').innerHTML=h.map(x=>`<a href="${x.url}" target="_blank" rel="noopener noreferrer" aria-label="在 Meshy 查看${x.name}"><img src="${imageFor(x.id)}" alt="">${x.name}</a>`).join('<i>→</i>');
    results=engine.recommend(hist[persona]);
  }else{
    $('#q').value=searchTerm;
    select('#terms',all('#terms button').findIndex(b=>b.textContent===searchTerm));
    results=engine.search(searchTerm);
  }
  const vocab=nexusData.dense[engine.parse(searchTerm).phrase];
  const note=mode?'浏览器计算':results.length>1&&Array.isArray(vocab)?'关键词 + 语义':'关键词';
  const x=results[0];
  $('#none').hidden=!!x;$('#openArt').hidden=!x;
  $('#place').hidden=$('#reason').hidden=!x;
  $('#openArt').removeAttribute('href');$('#artlink').removeAttribute('href');
  if(!x){
    $('#artname').textContent='0 件入围';
    $('#artlink').textContent='没有匹配的标签、标题词或作者';
    return;
  }
  const img=$('#heroimg');
  if(img.dataset.id!==String(x.id)){img.dataset.id=x.id;img.src=imageFor(x.id);enter(img,7)}
  img.alt=x.name;
  $('#artlink').href=$('#openArt').href=x.url;
  $('#openArt').setAttribute('aria-label','在 Meshy 打开'+x.name+'原作');
  $('#artname').textContent=x.name;
  $('#place').textContent=(mode?'推荐':'搜索')+' · 第 1 名';
  $('#reason').textContent=results.length+' 件候选 · '+note;
  $('#artlink').innerHTML=`<em>${esc(x.title)}</em>　·　${esc(x.author)}　·　Meshy ↗`;
}
group('#entry .mode',i=>{mode=i;hero()});
group('#people',i=>{persona=i+1;hero()});
group('#terms',(_,b)=>{searchTerm=b.textContent;hero()});
$('#find').onsubmit=e=>{e.preventDefault();searchTerm=$('#q').value.trim();hero()};
$('#q').oninput=()=>select('#terms',-1);
$('#restore').onclick=()=>{searchTerm='机械龙';hero();$('#q').focus({preventScroll:true})};
hero();

// Diagram marks counts from the default service replay. The paths illustrate the
// processing sequence, not per-item attribution.
const stages=[
 ['索引','先让商品能被找到','把 12,000 件商品的标题和属性整理成关键词索引，再把商品描述编码成向量。一个找字面匹配，一个找意思相近。'],
 ['理解用户','有搜索词和没搜索词，分别看什么？','搜「Switch 手柄」，关键词给出了要求。打开首页时没有搜索词，就从这位玩家最近的 10 件商品里推测兴趣。'],
 ['召回','先把可能感兴趣的找出来','双塔找兴趣相近的商品，SASRec 看行为顺序，还有一路按语义编码探索。三路分别找到 76、65、43 件，去重后剩 159 件，粗排保留 60 件。'],
 ['排序','这 60 件，谁更合适？','DIN+ 逐件对照玩家历史，为不同商品挑出更相关的行为。灰色 Switch 主机从粗排第 14 升到第 1，精排前 40 件进入重排。'],
 ['MMR 重排','最后六个位置，别放满相似款','MMR 每次选一件，同时考虑它的分数和它与已选商品有多像。这次把相关性权重从 1 调到 0.55，四件商品换了位置，入选的仍是同样六件。']
];
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
let step=0;
function stepLabels(){ $('#steps').innerHTML=seq(5,i=>`<button><b>0${i+1}</b>${innerWidth<660&&i===1?'意图':innerWidth<660&&i===4?'重排':stages[i][0]}</button>`);select('#steps',step)}
stepLabels();
matchMedia('(max-width:659px)').addEventListener('change',stepLabels);
function drawFlow(){
  const spots=[100,300,500,700,900],copper='#ae4524',teal='#326565',dark='#4f493e';
  const paths=seq(18,i=>{
    const y=86+i*6.6,z=72+(i%3)*68+(i%5-2)*6;
    const route=i%2?`M332 ${122+i*2}C404 ${122+i*2} 410 ${z} 480 ${z}`:
     `M152 ${y} C183 ${y} 198 ${i<9?42+i*2:226-(i-10)*2} 284 ${i<9?42+i*2:226-(i-10)*2} S417 ${z} 480 ${z}`;
    return `<path d="${route} M533 ${z} C584 ${z} 611 ${87+i*6} 661 ${87+i*6} M${651+92-Math.round(i/2)*6} ${81+Math.round(i/2)*13} C795 ${81+Math.round(i/2)*13} 795 ${105+(i%6)*14} 847 ${105+(i%6)*14}"/>`
  });
  const fills=[seq(11,i=>seq(11,j=>`<circle cx="${42+11.5*i}" cy="${82+11.5*j}" r="3.7" fill="${(i*9+j*7)%8===0?copper:'currentColor'}"/>`)),
    `<circle cx="300" cy="140" r="65" fill="#faf8f2" stroke="currentColor" stroke-dasharray="2 5"/>${seq(10,i=>`<circle cx="300" cy="75" r="5" transform="rotate(${36*i} 300 140)" fill="${i<4?copper:teal}"/>`)}<circle cx="300" cy="140" r="44" fill="#f1e7d9"/><g stroke="currentColor" stroke-width="3" fill="none"><circle cx="300" cy="129" r="11"/><path d="M277 163a23 20 0 0 1 46 0"/></g>`,
    seq(3,i=>`<g transform="translate(500 ${72+i*68})"><rect x="-49" y="-19" width="98" height="38" rx="19" fill="#faf8f2" stroke="currentColor"/><text text-anchor="middle" y="6" font-size="17" fill="currentColor">${['双塔','序列','探索'][i]}</text></g>`),
    seq(10,i=>`<rect x="653" y="${77+i*13}" width="${91-i*6}" height="8" rx="1" fill="${i<3?copper:'currentColor'}"/>`),
    seq(6,i=>`<rect x="${840+i%3*43}" y="${99+Math.floor(i/3)*45}" width="35" height="37" rx="4" fill="#faf8f2" stroke="currentColor" stroke-width="1.6"/><circle cx="${857.5+i%3*43}" cy="${117+Math.floor(i/3)*45}" r="8" fill="${[copper,teal,'#c78c46',teal,copper,'#c78c46'][i]}"/>`)];
  const small=innerWidth<660;
  $('#river').innerHTML=`<svg viewBox="0 25 1000 ${small?258:247}" role="img" aria-label="任天堂玩家推荐示意。全库一万二千件，十件历史商品，去重后一百五十九件，粗排留下六十件候选，四十件进入重排，展示六件。">
  <g fill="none" stroke="#b3a389" stroke-width="1.1" opacity=".43">${paths}</g>
  ${seq(5,i=>`<g class="draw" style="color:${step===i?copper:dark}">${fills[i]}<text x="${spots[i]}" y="255" font-size="${small?33:21}" font-weight="500" font-family="Georgia,serif" fill="currentColor" text-anchor="middle">${small?['12,000','历史 10','159→60','40','6'][i]:['全库 12,000 件','历史 10 件','159 → 60 件','前 40 件','展示 6 件'][i]}</text></g>`)}</svg>`
}
function phase(i){
  step=i;
  select('#steps',i);drawFlow();
  $('#stepTitle').textContent=stages[i][1];$('#stepBody').textContent=stages[i][2];
  $('#stepNext').textContent=i===4?'↓':'→';$('#stepNext').setAttribute('aria-label',i===4?'进入商品实验':'下一步，'+stages[i+1][0]);
  enter($('#stepTitle').parentElement);enter(all('.draw')[i]);
}
group('#steps',phase);
$('#river').onclick=e=>{const rect=$('#river svg').getBoundingClientRect();phase(Math.max(0,Math.min(4,Math.floor((e.clientX-rect.left)*5/rect.width))))};
$('#stepNext').onclick=()=>{if(step<4)phase(step+1);else if(talking)go(2);else location.hash='amazon'};
phase(0);

const labels={
  1099:'灰色 Switch 主机',1396:'变色替换按键',2019:'Joy-Con 替换锁扣',11286:'Switch 充电器',11202:'王国之泪',11223:'卡比摇杆帽',
  9762:'Alien Town',10856:'Ominous Shores',5768:'The Ghost Ship',3436:'House of 1000 Doors',4192:'Gardenscapes',8404:'Twisted Lands',4180:'The Lost Tomb',9736:'Haunted Houdini',
  11618:'Hybrid Theory 黑胶',93:'3DS 电源',1342:'虚幻竞技场 III',7342:'Xbox 360 手柄',6315:'PS3 遥控器',1025:'FF XIV 60 天卡',440:'Stream Deck Mini',
  8986:'YAEYE 手柄',8535:'无线 Pro 手柄',8530:'Switch 手柄',11467:'Deepdawn 手柄',8951:'薄荷绿手柄',11203:'Pro 游戏手柄',11235:'六合一充电座',9429:'手柄充电座',9944:'便携充电底座',7204:'OIVO 充电座',6459:'主机充电底座',5643:'多功能充电站',6709:'K1 键鼠套装',5793:'背光游戏键盘',7520:'彩虹背光键盘',9851:'有线游戏键盘',7275:'无线键鼠套装',7805:'单手游戏键盘',1692:'森海塞尔耳机',10933:'铁三角游戏耳机',7293:'FEIYING 耳机',8476:'拜雅 MMX 300',772:'罗技 G533',2948:'RGB 耳机架'};
const cn={DSSM_Faiss:'双塔',DSSM_Personal:'个性化双塔',SASRec_Seq:'序列',RQVAE_Semantic:'语义探索',RQVAE_ColdStart:'新商品探索',ColdExplore_TopRated:'高分探索',BM25F_Lexical:'关键词',Arctic_Dense_Search:'向量', 'RQVAE_&_ColdExplore':'探索'};
let rec=true,ac=0,aq=0,weight=0,scene,visible;
const shortName=x=>labels[x.id]||x.title;
function chooseScenes(){
  select('#amode',rec?1:0);
  $('#choices').innerHTML=(rec?experiments.replay:experiments.search).map(g=>`<button>${esc(g.query||g.label)}</button>`).join('');
  renderAmazon();
}
function photo(x,large=false){
  return `<span class="${large?'detail-img':'image'}">${window.sketch(x)}</span>`;
}
function renderAmazon(){
  scene=rec?experiments.replay[ac]:experiments.search[aq];
  const g=scene,run=rec?g.runs[weight]:g,base=rec?g.runs[0].ids:run.ids;
  if(document.body.classList.contains('talk')){
    let title=rec?'首页推荐，换一段历史再看':('搜「'+g.query+'」');
    if(!rec&&g.query==='Switch 手柄')title='搜索给出了六件手柄';
    if(rec&&ac===0){
      if(run.lambda===1)title='灰色 Switch 主机从第 14 升到第 1';
      else if(run.lambda===.55)title='四件商品换位，前六件没变';
      else title='重排后，谁留在首页？';
    }
    $('#amazon h2').textContent=title;
  }
  select('#choices',rec?ac:aq);
  $('#amwhy').innerHTML=rec?(g.historyCount?`根据最近 <b>${g.historyCount}</b> 件商品，序列召回找到 <b>${g.channels.find(x=>x.name==='SASRec_Seq')?.count||0}</b> 件。三路去重后剩 <b>${g.distinct}</b> 件，粗排保留 ${g.candidateCount} 件，精排前 ${g.poolCount} 件中选出 ${run.ids.length} 件。`:'新客没有历史，<b>序列召回没有返回候选</b>。双塔和探索通道仍然能填满这六个位置。'):`「${esc(g.query)}」${g.queryInfo.terms.length?'扩展为 <b>'+esc(g.queryInfo.terms.slice(0,3).join(' · '))+'</b> 等检索词，粗排保留 ':'粗排保留 '}${g.candidateCount} 件候选，展示 ${run.ids.length} 件。`;
  $('#mmr').hidden=!rec;$('#snote').hidden=rec;
  $('#snote').textContent=aq===3?'第六件是耳机架。它命中了耳机相关的词，却不一定是用户想找的商品。':'固定任天堂玩家的历史，关闭精排个性化。试试换一个搜索词。';
  const box=$('#products'),old=new Map(Array.from(box.children).map(b=>[+b.dataset.id,b]));
  visible=run.ids;
  const oldOrder=Array.from(old.keys());
  for(const [id,n] of old)if(!visible.includes(id))n.remove();
  visible.forEach((id,i)=>{
    const x=g.items[id],initial=base.indexOf(id),diff=initial-i;
    const b=old.get(id)||document.createElement('button');
    if(!old.has(id)){
      b.className='good';b.dataset.id=id;
      b.innerHTML=`<span class="rank"></span>${photo(x)}<strong>${esc(shortName(x))}</strong><small></small>`;
    }
    b.setAttribute('aria-label',`第${i+1}名，${esc(shortName(x))}，查看详情`);
    b.querySelector('.rank').innerHTML=`0${i+1}<i class="${diff<0?'fall':''}">${initial<0?'新入选':diff>0?'↑ '+diff:diff<0?'↓ '+(-diff):''}</i>`;
    b.querySelector('small').textContent=(document.body.classList.contains('talk')?'粗排第 '+x.recallRank+' ↗':(cn[x.channels[0]]||'召回')+(x.channels.length>1?' +'+(x.channels.length-1):'')+' ↗');
    if(box.children[i]!==b)box.insertBefore(b,box.children[i]||null);
  });
  Array.from(box.children).forEach((b,i)=>{
    const before=oldOrder.indexOf(+b.dataset.id);
    if(before!==i)enter(b,before<0?5:before>i?4:-4);
  });
  if(rec){
    $('#lambda').max=g.runs.length-1;$('#lambda').value=weight;
    $('#weight').textContent='λ '+run.lambda.toFixed(2);
    $('#lambda').setAttribute('aria-valuetext','相关性权重 '+Math.round(run.lambda*100)+'%');
    const added=visible.filter(id=>!base.includes(id)),change=visible.filter((id,k)=>base[k]!==id).length;
    $('#difference').innerHTML=weight?(change?`与只看相关性相比，<b>${change} 个位置</b>有变化。${added.length?'新入选 '+added.map(id=>esc(shortName(g.items[id]))).join('、')+'。':'入选的仍是这六件，平均余弦距离不变。'}`:'这档权重下，前六名没有变化。'):'向右拖动，让 MMR 更重视商品之间的差异。箭头表示相对原始名次的变化。';
  }
  const counts=g.channels.map(ch=>`${cn[ch.name]||esc(ch.name)} ${ch.count} 件`).join('、');
  const dedup=g.distinct?'去重后剩 '+g.distinct+' 件，':'';
  const ranking=rec?(g.historyCount?'DIN+ 用候选商品对照玩家历史，结合召回分和新商品奖励排序。':'新客没有可供序列召回的历史，候选来自双塔和探索通道。'):'固定同一位任天堂玩家，召回保留双塔，精排只看查询相关性。';
  $('#sources').innerHTML=`<p>${counts}。各路可能重复，${dedup}粗排保留 ${g.candidateCount} 件，精排取前 ${g.poolCount} 件做 MMR，展示 ${run.ids.length} 件。</p>
  <p>${ranking}MMR 相关性权重 ${(rec?run.lambda:.82).toFixed(2)}，前六件平均余弦距离 ${run.ild.toFixed(4)}。距离越大，商品描述差异越大。</p>
  <p>本页回放离线实验，商品和评价序列来自 <a href="https://amazon-reviews-2023.github.io/" target="_blank" rel="noopener noreferrer">Amazon Reviews 2023 ↗</a>。商品名为简写，插图表示品类。点任一件可查原名和入选依据。</p>`;
}
group('#amode',i=>{rec=!!i;chooseScenes()});
group('#choices',i=>{if(rec)ac=i;else aq=i;renderAmazon()});
$('#lambda').oninput=e=>{weight=+e.target.value;renderAmazon()};
$('#only').onclick=()=>{weight=0;renderAmazon()};
$('#mix').onclick=()=>{weight=experiments.replay[ac].runs.findIndex(r=>r.lambda===.55);renderAmazon()};
$('#products').onclick=e=>{
  const b=e.target.closest('.good');if(!b)return;
  const id=+b.dataset.id,x=scene.items[id],rank=visible.indexOf(id)+1;
  $('#single').innerHTML=`${photo(x,true)}<h3>${esc(shortName(x))}</h3><p>${esc(x.title)}</p>
  <p>由${x.channels.map(c=>cn[c]||esc(c)).join('、')}召回，粗排第 ${x.recallRank}。<br>${rec?'DIN+ 校准分 '+x.pctr.toFixed(4)+'，重排前综合分 '+x.utility.toFixed(4):'关键词分 '+x.bm25.toFixed(4)+'，向量分 '+x.dense.toFixed(4)}。最终排第 ${rank}。</p><a target="_blank" rel="noopener noreferrer" href="https://www.amazon.com/dp/${encodeURIComponent(x.asin)}">在 Amazon 查看商品 ↗</a>`;
  $('#product').showModal();
};
$('#product').addEventListener('click',e=>{if(e.target===$('#product')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
chooseScenes();

let kw='龙',bias=36;
function mesh(){
  $('#bias').value=bias;$('#rate').textContent=bias+'%';
  select('#mterms',['龙','机械龙','幼龙'].indexOf(kw));
  const guard=$('#guard').checked,attr=engine.parse(kw).terms.find(t=>t!=='龙');
  const lists=hist.slice(0,3).map(h=>{
    const rows=engine.combined(kw,h,bias/100);
    if(attr&&guard)rows.sort((a,b)=>Number(b.tags.includes(attr))-Number(a.tags.includes(attr)));
    return rows;
  });
  const heads=lists.map(r=>r[0]);
  $('#meshy h2').textContent=`同样搜「${kw}」，谁排第一？`;
  $('#guard').parentElement.hidden=!attr;
  $('#guard+span').textContent='优先满足「'+kw+'」';
  lists.forEach(([x],i)=>{
    let card=$('#parallel').children[i];
    if(!card){card=document.createElement('div');card.className='winner';$('#parallel').appendChild(card)}
    if(card.dataset.id===String(x.id))return;
    card.dataset.id=x.id;
    card.innerHTML=`<label>${users[i]}</label><a class="winner-art" target="_blank" rel="noopener noreferrer" href="${x.url}" aria-label="在 Meshy 查看${x.name}"><img src="${imageFor(x.id)}" alt=""><strong>${x.name} <span>↗</span></strong></a><small>${i?hist[i].slice().reverse().map(k=>'<span>'+byId(k).name+'</span>').join('<i> · </i>'):'没有浏览记录'}</small>`;
    enter(card.querySelector('a'));
  });
  const wrong=attr?heads.flatMap((x,i)=>x.tags.includes(attr)?[]:[users[i]]):[];
  $('#lesson').innerHTML=wrong.length?`${wrong.join('、')}的第一名是<b>${heads[users.indexOf(wrong[0])].name}</b>，却没有「${attr}」标签。`:
    guard&&attr?`已把带「<b>${attr}</b>」标签的龙排在前面，再在组内按偏好排序。`:
    new Set(heads.map(x=>x.id)).size===1?`三个人都先看到<b>${heads[0].name}</b>。${bias===0?'偏好为零，只按查询排序。':kw==='龙'?'当前权重下，偏好还没改变第一名。':'这次的要求足够具体。'}`:
    `同样搜「${kw}」，三个人看到了 <b>${new Set(heads.map(x=>x.id)).size} 个不同的第一名</b>。${kw==='龙'?'再试试「机械龙」。':''}`;
  const fmt=n=>n.toFixed(4);
  $('#scores>div').innerHTML=`<table><thead><tr><th>读者</th><th>作品</th><th>查询</th><th>推荐</th><th>总分</th></tr></thead><tbody>${lists.map((list,i)=>list.slice(0,2).map((x,j)=>`<tr><td>${j?'':users[i]}</td><td>${x.name}</td><td>${fmt(x.a)}</td><td>${i?fmt(x.b):'—'}</td><td>${fmt(x.score)}</td></tr>`).join('')).join('')}</tbody></table>
  <p>有历史时，查询分占 ${100-bias}%，推荐分占 ${bias}%。新读者只看查询。${guard&&attr?'已优先展示明确匹配项，组间顺序不由总分决定。':''}</p><p>推荐用标签和在 Amazon 评价上训练的小网络。此处是独立的 15 件作品实验，与上面的商品推荐实验分别计算。<a class="deep" href="notes.html#together" target="_blank" rel="noopener noreferrer">查看计算方法 ↗</a></p>`;
  $('#counter').textContent=kw==='幼龙'&&bias===67?'把偏好降到 66% ↗':'试试 67% 偏好下搜「幼龙」 ↗';
}
group('#mterms',(_,b)=>{kw=b.textContent;if(kw==='龙')$('#guard').checked=false;mesh()});
$('#bias').oninput=e=>{bias=+e.target.value;mesh()};
$('#guard').onchange=mesh;
$('#counter').onclick=()=>{bias=kw==='幼龙'&&bias===67?66:67;kw='幼龙';$('#guard').checked=false;mesh()};
$('#reset').onclick=()=>{kw='龙';bias=36;$('#guard').checked=false;mesh()};
mesh();

const header=$('header'),menu=$('#menu'),nav=$('nav');
function fold(){header.classList.remove('opened');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','打开目录')}
menu.onclick=()=>{
  if(header.classList.contains('opened'))fold();
  else {header.classList.add('opened');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','关闭目录');nav.querySelector('a').focus({preventScroll:true})}
};
document.addEventListener('click',e=>{if(!menu.contains(e.target))fold()});
header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))fold()});
let talking=false,current=0;
const pages=[
 ['overview','共同流程',()=>{}],
 ['flow','商品与历史',()=>phase(1)],
 ['amazon','搜索手柄',()=>{rec=false;aq=0;chooseScenes()}],
 ['amazon','首页推荐',()=>{rec=true;ac=0;weight=0;chooseScenes()}],
 ['amazon','MMR 重排',()=>{rec=true;ac=0;weight=experiments.replay[ac].runs.findIndex(r=>r.lambda===.55);chooseScenes()}],
 ['answer','留出验证',()=>{}],
 ['cover','资产搜索',()=>{mode=0;searchTerm='幼龙';hero()}],
 ['cover','资产推荐',()=>{mode=1;persona=1;hero()}],
 ['meshy','同词对照',()=>{kw='龙';bias=67;$('#guard').checked=false;mesh()}],
 ['meshy','偏好冲突',()=>{kw='幼龙';bias=67;$('#guard').checked=false;mesh()}],
 ['meshy','属性优先',()=>{kw='幼龙';bias=67;$('#guard').checked=true;mesh()}],
 ['meshy','应用到 Meshy',()=>{}]
];
function go(n){
  if(n<0)return;
  if(n>=pages.length)return end();
  current=n;const [id,name,render]=pages[n];document.body.classList.toggle('finale',n===pages.length-1);
  all('main>section').forEach(s=>s.hidden=s.id!==id);
  all('main details').forEach(d=>d.open=false);
  render();$('#prev').disabled=n===0;

  $('#page').textContent=`${n+1} / ${pages.length}　${name}`;
  $('#next').textContent=n===pages.length-1?'✓':'→';
  $('#next').setAttribute('aria-label',n===pages.length-1?'结束演示':'下一步');
  window.scrollTo({top:0,behavior:'instant'});scrollState();
}
function start(){
  fold();talking=true;document.body.classList.add('talk');
  $('#talkbar').hidden=false;go(0);$('#next').focus({preventScroll:true,focusVisible:false});
}
function end(home=false){
  if(!talking)return;
  if(location.hash==='#present')history.replaceState(null,'',location.pathname+location.search);
  talking=false;$('#amazon h2').textContent='换个词，或者换个人。';document.body.classList.remove('talk','finale');$('#talkbar').hidden=true;
  all('main>section').forEach(s=>s.hidden=['overview','answer'].includes(s.id));
  $('#present').focus({preventScroll:true});
  if(pages[current][0]==='amazon')renderAmazon();
  $(home?'#cover':current===pages.length-1?'#apply':current===0?'#flow':current===5?'#amazon':'#'+pages[current][0]).scrollIntoView({behavior:'instant'});scrollState();
}
function followHash(){
  if(location.hash==='#present'&&!talking){
    start();
    requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));
  }
}
addEventListener('hashchange',followHash);
followHash();
$('#present').onclick=start;$('#exit').onclick=()=>end();
$('#prev').onclick=()=>go(current-1);$('#next').onclick=()=>go(current+1);
$('.brand').onclick=()=>{end(true);fold()};
document.addEventListener('keydown',e=>{
  if($('#product').open)return;
  if(e.key==='Escape'){
    if(header.classList.contains('opened')){fold();menu.focus()}
    else if(talking)end();
  }
  if(!talking||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();go(current+(e.key==='ArrowLeft'?-1:1));
  }
});
function scrollState(){
  const ratio=talking?(current+1)/pages.length:scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
  $('#progress').style.transform='scaleX('+Math.max(0,Math.min(1,ratio))+')';
  header.classList.toggle('stuck',scrollY>5);
  const dest=all('main>section').filter(x=>!x.hidden&&x.getBoundingClientRect().top<innerHeight*.42).pop();
  all('nav a[href^="#"]').forEach(a=>{if(a.hash==='#'+dest?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
let ticking=false;
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{ticking=false;scrollState()})}},{passive:true});
addEventListener('resize',()=>{drawFlow();scrollState()});
scrollState();
})();
