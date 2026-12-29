'use strict';
(() => {
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
if(!$('#lookup')||!$('#predictions'))return;
const {byId,search,parse,recommend,combined}=engine;
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const d=x=>Number(x).toFixed(3);
const external='target="_blank" rel="noopener noreferrer"';
const open=(x,label,cls='')=>`<a class="${cls}" href="${x.url}" ${external} title="${escape(x.title)} · ${escape(x.author)} · 在 Meshy 查看原作">${label}</a>`;
const picture=x=>`<img src="plates/${x.id}.webp" width="1080" height="1080" alt="${escape(x.name)}">`;
const tag=(list,max=3)=>list.slice(0,max).join(' · ');
function choose(group,active) {
  all(group+' button').forEach(b=>b.setAttribute('aria-pressed',String(active(b))));
}
const nth=(arr,id=11)=>arr.findIndex(x=>x.id===id)+1;
const lab=(n)=>`<em>${String(n).padStart(2,'0')}</em>`;
const linkName=x=>open(x,escape(x.name)+' <span class="go">↗</span>');
const animate=el=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const previous=(el.dataset.ids||'').split(',');
  el.querySelectorAll('.display img').forEach((im,i)=>{
    if(im.closest('.choice').dataset.id===previous[i])return;
    im.animate([{transform:'translateY(5px)'},{transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.18,.77,.33,1)'});
  });
};
function show(target,rows,mode,labels=[]){
  const el=$(target),k=rows.slice(0,3).map(x=>x.id).join(',');
  const html=rows.slice(0,3).map((x,i)=>{
    const source=mode==='rec'?x.cold?'编辑选取':x.match.length?
      '<span class="common">共同点</span>'+x.match.slice(0,2).map(escape).join('<span class="sep">·</span>'):'文本相似度':
      mode==='search'?escape(labels[i]||'匹配　'+tag(x.match,2)):escape(tag(x.tags.filter(t=>t!=='龙'),2));
    const n=mode==='compare'?labels[i]:lab(i+1);
    return `<div class="choice ${i===0&&mode!=='compare'?'best':''}" data-id="${x.id}">
      <div class="slotno">${n}</div>
      ${open(x,picture(x),'display')}
      <div class="description"><strong>${linkName(x)}</strong>
      <span class="sub">${source}</span>
      ${mode==='rec'?`<button class="add" data-add="${x.id}" aria-label="把${x.name}加入浏览记录">＋ 看这件</button>`:''}</div>
      </div>`;
  }).join('');
  if(el.lastDisplay!==html||!el.querySelector('.choice')){el.innerHTML=html;el.lastDisplay=html}
  el.dataset.count=rows.length;
  if(el.dataset.ids!==k)animate(el);
  el.dataset.ids=k;
}
function trace(kind,form) {
  const detail=kind==='search'?`查询展开　${escape(form.phrase)}<br>识别标签　${escape(form.terms.join('、')||'无')}`:`历史编号　${form.join('、')||'空'}${form.length?'（最近在前）':''}`;
  return `<div class="trace"><b>浏览器计算</b><div>${detail}</div></div>`;
}
const matrix=(headers,rows)=>`<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const qInput=$('#query'),sBase=search('龙');
const hasSimilarity=phrase=>Array.isArray(nexusData.dense[phrase]);
let activeMetal='';
function noResults(q,parsed,metal,count){
  const hits=$('#hits'),filtered=metal&&count;
  hits.dataset.ids='';hits.dataset.count='0';
  const heading=filtered?'没有作品符合这个部位要求。':q?'这 15 件作品里没有匹配项。':'想找什么样的作品？';
  const retry=filtered?`<button class="link" data-retry="${escape(q)}">取消部位限制，查看 ${count} 件候选</button>`:
    `<div class="switches" role="group" aria-label="换个主题搜索">${['龙','猫','机甲'].map(t=>`<button data-retry="${t}">${t} · ${search(t).length} 件</button>`).join('')}</div>`;
  hits.innerHTML=`<div class="empty"><strong>${heading}</strong>${retry}</div>`;
  $('#finding').textContent=filtered?`没有符合条件的作品。选择「不限」可恢复 ${count} 件候选。`:
    !q?'输入关键词，或选一个主题。':!parsed.phrase?'没有匹配结果。词表没认出搜索词，请换个主题试试。':'没有匹配结果。试试标签、英文标题词或作者全名。';
  $('#source-mode').textContent=q?'0 件入围':'';
  const reason=filtered?`原有 ${count} 件候选，没有一件标注了金属${metal==='body'?'主体':'装备'}。`:
    parsed.phrase?`「${parsed.phrase}」没有命中标签、标题词或作者全名。`:'词表没有识别出可用于召回的标签或英文词。';
  $('#numbers').textContent=q?reason:'输入搜索词后可查看候选分数。';
}
function submit(raw,metal=''){
  const q=raw.trim(),parsed=parse(q,true),canFilter=parsed.terms.includes('金属');
  if(!canFilter)metal='';
  activeMetal=metal;
  $('#filters').hidden=!canFilter;
  choose('#metal',b=>b.dataset.metal===metal);
  choose('#presets',b=>b.textContent===q);
  const pool=search(q);
  const cached=pool.filter(x=>!metal||x.metal===metal);
  if(!cached.length)return noResults(q,parsed,metal,pool.length);
  const exact=parsed.exact,normalized=q.normalize('NFKC').toLowerCase();
  const field=!exact?'':exact.author.toLowerCase()===normalized?'作者名':exact.title.toLowerCase()===normalized?'英文原名':'中文名';
  const labels=rows=>exact?rows.map(x=>x.id===exact.id?field+'精确匹配':''):[];
  function render(rows) {
    show('#hits',rows,'search',labels(rows));
    const rank=nth(rows), count=rows.length;
    const desc=metal?`<strong>${escape(rows[0].name)}</strong>排第一，沿用筛选前的 ${d(rows[0].score)} 分。`:
      rank?q==='龙'?`机械飞龙排在<strong>第 ${rank} 名</strong>。试着加上「机械」。`:`机械飞龙　<span>「龙」第 ${nth(sBase)} 名</span> <b>→</b> <strong>${q.length<=6?`「${escape(q)}」`:"现在"}第 ${rank} 名</strong>`:`排第一的是<strong>${rows[0].name}</strong>。`;
    const missing=parsed.terms.filter(t=>!rows[0].tags.includes(t));
    const position=exact?nth(rows,exact.id):0;
    const unused=parsed.omitted.join('、');
    // Keep ordinary linking words in the detailed trace, outside the headline.
    const skipped=parsed.omitted.filter(s=>!/^(?:正在|能|拿|带|有|和|与|在|是|着|可以|一个)$/.test(s)).join('、');
    const unmatched=[...new Set(parsed.extra.filter(t=>!pool.some(x=>x.match.includes(t))))].join('、');
    $('#finding').innerHTML=position
      ?`第 ${position} 名　<strong>${escape(exact.name)}</strong>　·　${escape(exact.author)}`
      :skipped
      ?`「<strong>${escape(skipped)}</strong>」未参与检索。实际查询为「${escape([...parsed.terms,...parsed.extra].join('、'))}」。`
      :unmatched
      ?`「<strong>${escape(unmatched)}</strong>」没有命中关键词。首位是${escape(rows[0].name)}。`
      :missing.length
      ?`第一名是<strong>${rows[0].name}</strong>，缺少「${missing.join('、')}」标签。`:desc;
    const hasTable=hasSimilarity(parsed.phrase),lexOnly=!hasTable;
    $('#source-mode').textContent=(hasTable?'预计算相似度':'仅关键词')+' · '+count+' 件入围';
    const filterNote=metal?`先对 ${pool.length} 件作品打分，再按金属部位筛选。保留的 ${count} 件沿用原分。`:'';
    const coverageNote=missing.length&&!parsed.exact&&!rows.some(x=>parsed.terms.every(t=>x.tags.includes(t)))
      ?`这 ${count} 件候选中，没有一件同时具备「${parsed.terms.join('、')}」标签。`:'';
    const lexical=pool.some(x=>x.bm>0)?'关键词分除以本轮最高分。':'没有命中标签或标题词，关键词分记为 0。';
    const bonus=position?`${field}精确匹配，编号 ${exact.id} 的${escape(exact.name)}加 1 分。`:'';
    const credit=position?`<div class="trace">原帖　${open(exact,escape(exact.title)+' · '+escape(exact.author)+'&nbsp;↗')}</div>`:'';
    const formula=lexOnly?'离线表未收录这个短语，不计语义分。「—」表示没有语义分数。':
      pool.length===1?'只有一件候选，语义分不参与排序。':
      '余弦相似度按本轮最小值和最大值缩放。综合分由 68% 的关键词分和 32% 的语义分组成。若所有候选的余弦相似度相同，仅使用关键词分。';
    const boundary=position?'':(unused?`中文词表未识别「${escape(unused)}」，这部分没有送入编码器。`:'')+
      (unmatched?`英文词「${escape(unmatched)}」未命中候选的标题词或作者名${lexOnly?'，本次不计分。':'，仍保留在展开的查询中。'}`:'');
    $('#numbers').innerHTML=trace('search',parsed)+credit+
      (boundary?`<p>${boundary}</p>`:'')+
      `<p>${coverageNote}${filterNote}${lexical}${formula}${bonus}</p>`+
      matrix(['作品',parsed.extra.length?'关键词':'BM25','语义','综合分'],rows.map(x=>[linkName(x),d(x.lex),lexOnly||pool.length===1?'—':d(x.sem),d(x.score)]));
  }
  render(cached);
}
$('#hits').onclick=e=>{
  const retry=e.target.closest('[data-retry]');
  if(!retry)return;
  const reset=Boolean(activeMetal);
  submit(qInput.value=retry.dataset.retry);
  const touch=e.detail>0&&matchMedia('(pointer: coarse)').matches;
  (reset?$('#metal button'):touch?$('#lookup button'):qInput).focus({preventScroll:true});
};
$('#metal').onclick=e=>{if(e.target.matches('button'))submit(qInput.value,e.target.dataset.metal)};
$('#lookup').onsubmit=e=>{e.preventDefault();submit(qInput.value,activeMetal);if(matchMedia('(pointer: coarse)').matches)qInput.blur()};
$('#presets').onclick=e=>{if(e.target.closest('button'))submit(qInput.value=e.target.textContent)};
qInput.addEventListener('search',()=>{if(!qInput.value)submit('')});
qInput.addEventListener('input',()=>{if(!qInput.value)submit('')});
const resume=$('#resume');
function replaySearch(origin,q,label,metal=''){
  submit(qInput.value=q,metal);
  resume.textContent='返回'+label+' ↓';
  resume.hidden=false;
  resume.onclick=()=>{
    // The evaluation table is rebuilt when the tie rule changes.
    const from=origin.isConnected?origin:all('[data-replay]').find(b=>b.dataset.replay===q);
    resume.hidden=true;
    if(!from)return;
    for(let el=from.parentElement;el;el=el.parentElement)if(el.matches('details'))el.open=true;
    from.focus({preventScroll:true});
    const context=from.closest('#judged details, #repair');
    const fits=context&&context.offsetHeight<innerHeight-$('header').offsetHeight-40;
    (fits?context:from).scrollIntoView({block:'center'});
  };
  $('#search details').open=true;
  const summary=$('#search summary');
  const target=origin.id==='wrong'?$('#metal [aria-pressed=true]'):summary;
  target.focus({preventScroll:true});
  // Keep the active control above the fold even on short screens.
  const top=$('header').offsetHeight+20;
  const start=$('#search').getBoundingClientRect().top-top;
  const end=summary.getBoundingClientRect().bottom-innerHeight+60;
  window.scrollBy(0,Math.min(target.getBoundingClientRect().top-top,Math.max(start,end)));
}
all('[data-query]').forEach(b=>b.onclick=()=>replaySearch(b,b.dataset.query,
  b.closest('#bibliography')?'作品图录':b.closest('.annotation')?'搜索反例':'排序过程'));
const aside=$('[data-work]'),note=byId(+aside.dataset.work);
aside.href=note.url;aside.target='_blank';aside.rel='noopener noreferrer';aside.innerHTML=picture(note)+'<span>Meshy 原作 ↗</span>';
submit(qInput.value);
const paths={metal:[14,6,8],kitten:[13,7],wing:[5,3],cold:[]};
const excludePrior=$('#exclude-prior');
const predictions=$('#predictions');
function explainScore(row,model){
  const f=n=>n.toFixed(4),{links}=row;
  const sumW=+links.reduce((s,l)=>s+l.w,0).toFixed(4);
  const sum=links.reduce((s,l)=>s+l.v*l.w,0);
  const terms=links.map(({id,match,v,w})=>{
    const ref=byId(id);
    return `<div class="overlap"><span>${linkName(ref)}</span><span>${escape(match.join(' · ')||'没有共同标签')}</span>
      <span>${match.length} ÷ √(${row.tags.length} × ${ref.tags.length}) × ${+w.toFixed(4)} ≈ ${f(v*w)}</span></div>`;
  }).join('');
  const blend=model?`标签贡献 ${f(.6*row.tag)} ＋ 模型贡献 ${f(.4*row.ml)} ≈ ${d(row.score)}`:
    `只用标签，推荐分为 ${d(row.score)}。模型不参与排序。`;
  return `<div class="explain-score">
    <div class="score-title"><strong>${escape(row.name)}的共同标签</strong><span>${model?'标签 60% · 模型 40%':'标签 100%'}</span></div>
    <div class="score-note">${links.length===1?'只有一次浏览，权重为 1。':'最近一次权重为 1，每往前一次乘 0.55。'}</div>
    ${terms}<div class="score-sum">标签分　${f(sum)} ÷ ${sumW} ≈ ${f(row.tag)}</div>
    <div class="score-blend">${blend}</div><div class="score-note">标签分按完整精度计算，显示时取近似值。</div></div>`;
}
function scoreRows(rows,model){
  const button=x=>`<button class="score-toggle" data-score="${x.id}" aria-expanded="false" aria-label="${escape(x.name)}推荐分 ${d(x.score)}，查看计算过程">${d(x.score)}</button>`;
  return '<div class="score-help">点推荐分，查看每次浏览匹配了哪些标签。</div>'+
    matrix(['作品','标签','模型','推荐分'],rows.map(x=>[linkName(x),d(x.tag),model?d(x.ml):'关闭',button(x)]));
}
let route='metal',path=paths.metal.slice(),step=path.length,stack=[];
const keep=()=>stack.push({route,path:[...path],step,excluded:excludePrior.checked});
function updateFeed(focus=false){
  const ids=path.slice(0,step).reverse(),model=$('#learn').checked;
  const ranked=recommend(ids,model);
  const prev=stack.at(-1);
  const prior=prev?.step===3&&step===3&&!ids.includes(prev.path[0])?byId(prev.path[0]):null;
  if(!prior)excludePrior.checked=false;
  choose('#paths',b=>b.dataset.path===route);
  $('#learn').disabled=!ids.length;
  $('#undo').disabled=!step&&!stack.length;
  const seq=$('#history');
  seq.innerHTML=path.length?path.map((id,i)=>{
    const x=byId(id);
    return `<button data-step="${i+1}" aria-pressed="${step===i+1}" class="${i<step?'read':''}">${picture(x)}<span><small>${i+1} · ${i<step?'看过':'未看'}</small>${escape(x.name)}</span></button>`;
  }).join('<i aria-hidden="true">→</i>'):'<span class="nohistory">还没看过作品，先展示编辑挑选的三件。点「＋ 看这件」开始。</span>';
  if(typeof focus==='number')seq.querySelector(`[data-step="${focus}"]`)?.focus({preventScroll:true});
  $('#prior').hidden=!prior||!nth(ranked,prior.id);
  if(prior)$('#prior span').textContent='再排除'+prior.name;
  excludePrior.onchange=draw;
  draw();
  if(focus===true)$('#feed button')?.focus({preventScroll:true});
  function draw() {
    // Isolate the cost of filtering one more read item. Never re-score the others.
    const pos=prior?nth(ranked,prior.id):0;
    const filtered=pos&&excludePrior.checked;
    const rows=filtered?ranked.filter(x=>x.id!==prior.id):ranked;
    show('#feed',rows,'rec');
    let report='',policy='';
    const rank=nth(rows);
    if(!ids.length)report='没有浏览记录，暂不推断偏好。';
    else if(route==='metal'){
      const steps=ids.map((_,i)=>nth(recommend(path.slice(0,i+1).reverse(),model)));
      report=`机械飞龙　<strong>${steps.map(n=>'第 '+n+' 名').join(' <b>→</b> ')}</strong>`;
    }else if(pos){
      const name=escape(prior.name);
      report=!filtered?`<strong>${name}</strong>重回候选，排第 ${pos} 名。`:
        pos===1?`<strong>${escape(rows[0].name)}</strong>从第 2 升到第 1。`:
        pos<=3?`<strong>${escape(rows[2].name)}</strong>从第 4 升到第 3。`:
        `排除第 ${pos} 名，前三名不变。`;
      policy=`<p>本轮只按最近三件打分，排除它们后剩 ${ranked.length} 件。${name}刚移出最近三件，得分 ${d(ranked[pos-1].score)}，排第 ${pos} 名。`+
        (filtered?`浏览器再排除它，保留其余 ${rows.length} 件的原分。`:'')+'</p>';
    }else if(route==='custom')report=`最近看了${byId(ids[0]).name}，接着推荐<strong>${rows[0].name}</strong>。`;
    else report=`首位是<strong>${rows[0].name}</strong>，机械飞龙第 ${rank} 名。`;
    $('#why').innerHTML=report+`<small>浏览器计算 · ${ids.length?model?'标签与模型':'只用标签':'编辑选取'}</small>`;
    const sources=ids.length?'浏览顺序　'+[...ids].reverse().map(h=>linkName(byId(h))).join(' → '):'没有浏览记录时，前面三件由编辑选取。';
    // Preserve open calculations for the same history when comparing model and filter settings.
    const history=ids.join(',');
    const opened=predictions.dataset.ids===history?all('#predictions [aria-expanded=true]').map(b=>b.dataset.score):[];
    predictions.dataset.ids=history;
    predictions.innerHTML=trace('recommend',ids)+`<p>${sources}</p>`+policy+(ids.length?scoreRows(rows,model):'');
    for(const btn of predictions.querySelectorAll('[data-score]')){
      const tr=btn.closest('tr'),id=+btn.dataset.score;
      btn.onclick=()=>{
        const open=btn.getAttribute('aria-expanded')==='true';
        if(open)tr.nextElementSibling.remove();
        else{
          const detail=explainScore(rows.find(x=>x.id===id),model);
          tr.insertAdjacentHTML('afterend',`<tr class="score-detail"><td colspan="4">${detail}</td></tr>`);
        }
        btn.setAttribute('aria-expanded',String(!open));
      };
      if(opened.includes(btn.dataset.score))btn.onclick();
    }
  }
}
$('#paths').onclick=e=>{
  if(!e.target.dataset.path)return;
  route=e.target.dataset.path;path=paths[route].slice();step=path.length;stack=[];updateFeed();
};
$('#history').onclick=e=>{
  const b=e.target.closest('button'); if(!b||+b.dataset.step===step)return;
  step=+b.dataset.step;stack=[];updateFeed(step);
};
$('#feed').onclick=e=>{
  const button=e.target.closest('[data-add]');
  if(!button||path.slice(0,step).includes(+button.dataset.add))return;
  keep();
  excludePrior.checked=false;
  route='custom';path=[...path.slice(0,step),+button.dataset.add].slice(-3);
  step=path.length;updateFeed(true);
};
$('#learn').onchange=()=>updateFeed();
$('#undo').onclick=()=>{
  if(stack.length)({route,path,step,excluded:excludePrior.checked}=stack.pop());
  else if(step>0)step--;
  updateFeed();
};
updateFeed();
const slider=$('#mix');let keyword='龙';
const readers=['新读者','机械迷','爱猫人'];
const histories=[paths.cold,paths.metal,paths.kitten].map(ids=>[...ids].reverse());
const breakdown=$('#breakdown');
function scoreTable(ranks){
  const fmt=x=>x.toFixed(4);
  $('#equation').textContent=`「${keyword}」有记录时　查询 × ${100-slider.value}% + 推荐 × ${slider.value}%`;
  $('#mix-scores').innerHTML=matrix(['读者','名次与作品','查询','推荐','总分'],
    ranks.flatMap((list,i)=>list.slice(0,2).map((x,j)=>[
      readers[i],`${j+1}　${linkName(x)}`,fmt(x.a),histories[i].length?fmt(x.b):'—',fmt(x.score)
    ])));
  choose('#replay-mix',b=>keyword==='幼龙'&&b.dataset.weight===slider.value);
}
function runCompare(){
  const weight=+slider.value/100;
  $('#rate').value=slider.value+'%';
  slider.setAttribute('aria-valuetext',`偏好 ${slider.value}%，查询 ${100-slider.value}%`);
  choose('#counter',b=>b.textContent===keyword);
  const ranks=histories.map(ids=>combined(keyword,ids,weight));
  const rows=ranks.map(list=>list[0]);
  show('#parallel',rows,'compare',readers);
  const total=new Set(rows.map(x=>x.id)).size;
  const modifier=parse(keyword).terms.find(t=>t!=='龙');
  const misses=modifier?readers.filter((_,i)=>!rows[i].tags.includes(modifier)):[];
  const note=misses.length?`<strong>${misses.join('、')}</strong>看到的第一名缺少「${modifier}」标签。`:
    `同样搜「${keyword}」，${total>1?`出现了 <strong>${total} 个不同的第一名</strong>。`:`三个人先看到的都是<strong>${rows[0].name}</strong>。`}`;
  if($('#lesson').innerHTML!==note)$('#lesson').innerHTML=note;
  $('#blend').textContent=`有浏览记录时　查询 ${100-slider.value}% ＋ 偏好 ${slider.value}%`;
  if(breakdown.open)scoreTable(ranks);
}
breakdown.ontoggle=()=>{if(breakdown.open)runCompare()};
$('#replay-mix').onclick=e=>{if(e.target.dataset.weight){keyword='幼龙';slider.value=e.target.dataset.weight;runCompare()}};
$('#counter').onclick=e=>{if(e.target.matches('button')){keyword=e.target.textContent;runCompare()}};
slider.oninput=runCompare;
$('#normal').onclick=()=>{slider.value=36;keyword='龙';runCompare()};
runCompare();
const points=(id,j)=>j.good.includes(id)?3:j.fair.includes(id)?1:0;
const dcg=(ids,j)=>ids.slice(0,3).reduce((s,x,i)=>s+points(x,j)/Math.log2(i+2),0);
const cases=judgments.map(j=>({j,pool:search(j.q)}));
function evaluateQuery({j,pool},tie){
  const ideal=dcg([...j.good,...j.fair],j);
  const tests=['lex','score'].map(key=>{
    const rows=pool.slice().sort((a,b)=>b[key]-a[key]||tie*(a.id-b.id)).slice(0,3);
    return {rows,hit:+j.good.includes(rows[0]?.id),ndcg:dcg(rows.map(x=>x.id),j)/ideal};
  });
  return {j,tests,change:Math.sign(tests[1].ndcg-tests[0].ndcg)};
}
function judgeDetail({j,tests,change},isOpen){
  const outcome=['均未命中','仅混合命中','仅关键词命中','均命中'][2*tests[0].hit+tests[1].hit];
  const direction=['下降','持平','提高'][1+change];
  const cell=x=>x?linkName(x)+`<small>${points(x.id,j)} 分</small>`:'—';
  const rows=[0,1,2].map(i=>['第 '+(i+1)+' 名',...tests.map(t=>cell(t.rows[i]))]);
  rows.push(['nDCG@3',...tests.map(t=>d(t.ndcg))]);
  return `<details${isOpen?' open':''}><summary>${escape(j.q)} <span class="${change?'changed':''}">${outcome} · ${direction}</span></summary>
    <p>${escape(j.why)}</p>${matrix(['名次','仅关键词','关键词 + 语义'],rows)}
    <p>高度相关　${j.good.map(id=>linkName(byId(id))).join('、')}<br>部分相关　${j.fair.map(id=>linkName(byId(id))).join('、')||'无'}</p>
    <button class="link" data-replay="${escape(j.q)}">在图一重试混合排序 ↑</button></details>`;
}
function renderEvaluation(tie){
  choose('#ties',b=>+b.dataset.tie===tie);
  const results=cases.map(c=>evaluateQuery(c,tie));
  const totals=[0,1].map(i=>[i?'关键词 + 语义':'仅关键词',
    results.reduce((s,t)=>s+t.tests[i].hit,0)+' / '+results.length,
    d(results.reduce((s,t)=>s+t.tests[i].ndcg,0)/results.length)]);
  $('#quality').innerHTML=matrix(['排序方法','首位命中','nDCG@3'],totals);
  const count=value=>results.filter(t=>t.change===value).length;
  $('#eval-diff').textContent=`nDCG@3 变化　${count(1)} 条提高 · ${count(0)} 条持平 · ${count(-1)} 条下降`;
  const expanded=all('#judged details').map(el=>el.open);
  $('#judged').innerHTML=results.map((r,i)=>judgeDetail(r,expanded[i])).join('');
}
$('#ties').onclick=e=>{if(e.target.dataset.tie)renderEvaluation(+e.target.dataset.tie)};
all('[data-judge]').forEach(b=>b.onclick=()=>{
  const entry=all('#judged details')[cases.findIndex(c=>c.j.q===b.dataset.judge)];
  if(!entry)return;
  $('#evaluation > details').open=entry.open=true;
  entry.querySelector('summary').focus({preventScroll:true});
  entry.scrollIntoView();
});
$('#judged').onclick=e=>{
  if(!e.target.dataset.replay)return;
  replaySearch(e.target,e.target.dataset.replay,'检索评测');
};
renderEvaluation(1);
let caseMetal='';
function materialTest(metal=''){
  caseMetal=metal;
  const q='银色金属猫',original=search(q);
  choose('#case-options',b=>b.dataset.metal===metal);
  const rows=original.filter(x=>!metal||x.metal===metal);
  $('#cats').innerHTML=original.slice(0,2).map((x,i)=>`<div class="specimen ${rows[0]?.id===x.id?'winner':''}">
    <div>${open(x,picture(x))}<span class="pointer">${x.metal==='body'?'金属躯干':'金属肩甲'}</span></div>
    <strong>${linkName(x)}</strong>
    <span>原第 ${i+1} 名　${d(x.score)}　<em>${nth(rows,x.id)?'现第 '+nth(rows,x.id)+' 名':'已过滤'}</em></span>
    </div>`).join('');
  $('#cat-note').innerHTML=`首位是<strong>${byId(rows[0].id).name}</strong>。<small>浏览器计算 · ${rows.length} 件入围</small>`;
}
$('#case-options').onclick=e=>{if(e.target.matches('button'))materialTest(e.target.dataset.metal)};
$('#wrong').onclick=e=>replaySearch(e.currentTarget,'银色金属猫','材质对照',caseMetal);
materialTest();
const scenarios={
 s:{q:'机械龙',caption:'龙类标签召回'},
 tail:{q:'可爱蓝龙',caption:'龙类标签召回'},
 r:{ids:[8,6,14],caption:'过滤已读'},
 new:{ids:[],caption:'编辑选取'}
};
let selected='s';
const includeScore=$('#include-score');
function loadTrace(){
  const t=scenarios[selected],isSearch=!!t.q;
  const phrase=isSearch?parse(t.q).phrase:'';
  const available=isSearch?hasSimilarity(phrase):t.ids.length>0;
  const enhanced=available&&includeScore.checked;
  const rows=isSearch?search(t.q,enhanced?undefined:[]):recommend(t.ids,enhanced);
  const first=rows[0];
  choose('#tasks',b=>b.dataset.case===selected);
  $('#endpoint').textContent=isSearch?'查询展开　'+phrase:'历史编号（最近在前）　'+(t.ids.join('、')||'空');
  $('#toggle-method').hidden=!available;
  $('#toggle-method span').textContent=isSearch?'加入语义分':'加入学习模型';
  $('#trace-mode').textContent='浏览器计算';
  const ranking=isSearch?(enhanced?'关键词与语义':'仅关键词'):(available?(enhanced?'标签与模型':'仅标签'):'编辑选取');
  const explanation=isSearch?(!available?'相似度表未收录这个短语，按关键词排序。':
    enhanced?'关键词分占 68%，语义分占 32%。关闭语义分，比较前三名有什么变化。':'现在只用关键词分。打开语义分，可比较前三名的顺序。'):
    !available?'没有浏览记录，直接展示编辑挑选的三件作品。':
    enhanced?'排除看过的三件作品，按标签分 60% 和模型分 40% 排序。':'排除看过的三件作品，只按标签分排序。';
  const scoreList=rows.slice(0,3).map((x,i)=>[i+1,linkName(x),x.cold?'—':d(x.score)]);
  $('#trace-data').innerHTML=`<div class="transit">
     <div><small>作品库</small><strong>${catalog.length}</strong></div><i>→</i>
     <div><small>${t.caption}</small><strong>${rows.length}</strong></div><i>→</i>
     <div><small>${isSearch?'图一':'图二'}展示</small><strong>${scoreList.length}</strong></div></div>
     <div class="trace-results"><div>${matrix(['名次','作品',ranking],scoreList)}</div>
     <div class="trace-output">${open(first,picture(first))}<span>首位　${linkName(first)}</span></div></div>`;
  const missing=isSearch?parse(t.q).terms.filter(tag=>!first.tags.includes(tag)):[];
  $('#parity').textContent=explanation+(missing.length?'第一名缺少「'+missing.join('、')+'」标签。':'');
  const scores=rows.map((x,i)=>({
    rank:i+1,id:x.id,name:x.name,
    ...(isSearch?{keyword:x.lex,semantic:enhanced?x.sem:null}:x.cold?{}:{tags:x.tag,model:enhanced?x.ml:null}),
    score:x.cold?null:x.score
  }));
  $('#raw').textContent=JSON.stringify({input:isSearch?{query:t.q,phrase}:{history:t.ids},ranking,rows:scores},null,2);
}
$('#tasks').onclick=e=>{
  if(!e.target.dataset.case)return;
  selected=e.target.dataset.case;includeScore.checked=true;loadTrace();
};
includeScore.onchange=loadTrace;
loadTrace();

const replays=experiments.replay;
$('#rpc-tabs').innerHTML=replays.map((g,i)=>`<button data-p="${i}">${escape(g.label)}</button>`).join('');
function displayReplay(index) {
  const data=replays[index];
  choose('#rpc-tabs',b=>+b.dataset.p===index);
  const count=name=>data.channels.find(c=>c.name===name)?.count||0;
  const cards=data.runs.find(r=>r.lambda===1).ids.map(id=>data.items[id]);
  const channelNames={DSSM_Faiss:'双塔召回',SASRec_Seq:'序列召回','RQVAE_&_ColdExplore':'探索召回'};
  const labels={...channelNames,RQVAE_ColdStart:'新商品探索',RQVAE_Semantic:'语义探索',ColdExplore_TopRated:'高分探索'};
  const stages=[['去重后',data.distinct],['粗排保留',data.candidateCount],['进入重排',data.poolCount],['展示',cards.length]];
  $('#rpc').innerHTML=`<div class="flow">${stages.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('<i>→</i>')}</div>
  <div class="channels">${Object.entries(channelNames).map(([key,name])=>`<div>${name}　<strong>${count(key)}</strong></div>`).join('')}</div>
  <p class="meta">${data.historyCount?'根据最近 '+data.historyCount+' 件商品召回，同一件商品可能由多路找到。':'没有历史，序列通道没有返回候选。'}</p>
  <div class="product"><em>01</em>${escape(cards[0].title)}</div>
  <details class="math"><summary>查看六件商品和召回来源</summary><div>${cards.map((x,i)=>`<p>${i+1}. ${escape(x.title)}<br><small>${x.channels.map(c=>labels[c]||escape(c)).join(' · ')}　粗排第 ${x.recallRank} 名</small></p>`).join('')}</div></details>`;
  $('#rpc-note').textContent=data.label+' · 粗排第 '+cards[0].recallRank+' 名的商品最终排在第一位。';
}
$('#rpc-tabs').onclick=e=>{if(e.target.matches('button[data-p]'))displayReplay(+e.target.dataset.p)};
displayReplay(0);
$('#works').innerHTML=catalog.map(x=>open(x,picture(x)+`<span>${escape(x.title)}&nbsp;↗<small class="work-byline"><span>编号 ${x.id}</span><span>${escape(x.name)}</span><span>${escape(x.author)}</span></small><small class="work-tags">${x.tags.join(' · ')}</small></span>`)).join('');
const menu=$('#menu');
document.addEventListener('click',e=>{
  if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false;
  if(e.target.closest('a[href^="#"]'))resume.hidden=true;
});
document.addEventListener('focusin',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
const nav=all('nav a'),anchors=nav.map(a=>$(a.hash).closest('section'));
let ticking=false;
function scrollState(){
  ticking=false;
  const max=document.documentElement.scrollHeight-innerHeight;
  $('#progress').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/max))+')';
  const i=anchors.findLastIndex(a=>a.getBoundingClientRect().top<innerHeight*.4);
  nav.forEach((a,n)=>{if(n===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  $('header').classList.toggle('scrolled',scrollY>20);
}
function queue(){if(!ticking){requestAnimationFrame(scrollState);ticking=true}}
window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
new ResizeObserver(queue).observe(document.body);
const arc=$('#arc'),runner=$('.traveller');
runner.style.offsetPath='path("'+arc.getAttribute('d')+'")';
scrollState();
})();
