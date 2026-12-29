'use strict';
(() => {
 const $=s=>document.querySelector(s);
 const plates=id=>window.plates?.[id]||`plates/${id}.webp`;
 const profiles=[[],[8,6,14],[7,13]];
 const names=['没有浏览记录','喜欢机械风','最近在看猫'];
 function options(selector,initial,render) {
   const buttons=Array.from($(selector).querySelectorAll('button'));
   function pick(i){
    buttons.forEach((btn,k)=>btn.setAttribute('aria-pressed',k===i));
    render(i,buttons[i]);
   }
   buttons.forEach((btn,i)=>btn.addEventListener('click',()=>pick(i)));
   pick(initial);
 }
 const content=$('#contents');
 content.addEventListener('click',e=>{if(e.target.closest('a'))content.open=false});
 document.addEventListener('click',e=>{if(!content.contains(e.target))content.open=false});
 document.addEventListener('keydown',e=>{if(content.open&&e.key==='Escape'){content.open=false;content.querySelector('summary').focus()}});
 content.addEventListener('focusout',e=>{if(e.relatedTarget&&!content.contains(e.relatedTarget))content.open=false});
 const progress=()=>$('#meter').style.transform=`scaleX(${Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))})`;
 addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);
 options('#queries',0,(i,b)=>{
    const term=i?'幼龙':'龙',attr=engine.parse(term).terms.find(t=>t!=='龙');
    const first=profiles.map(history=>{
     const rows=engine.combined(term,history,.67);
     return i===2?rows.find(row=>row.tags.includes(attr)):rows[0];
    });
    $('#lineup').innerHTML=first.map((a,k)=>`<a href="${a.url}" target="_blank" rel="noopener noreferrer"><small>${names[k]}</small><img src="${plates(a.id)}" alt="" width="160" height="145"><span>${a.name}</span></a>`).join('');
    $('#claim').textContent=['只搜「龙」，三个人看到了三个不同的第一名。','年龄只参与打分，十条龙都能入围。机械迷看到的还是机械飞龙。','先按年龄筛选，十条龙只剩一条。红色幼龙排到了三个人的第一位。'][i];
 });
 options('#seen',0,i=>{
   const ids=i?[11,8,6,14]:[8,6,14];
   const list=engine.recommend(ids).slice(0,3);
   $('#proposals').innerHTML=list.map(x=>`<a href="${x.url}" target="_blank" rel="noopener noreferrer"><img alt="" width="160" height="146" src="${plates(x.id)}">${x.name}</a>`).join('');
   $('#moved').textContent=i?'机械飞龙已看过，首位换成暗翼黑龙。入选的三件作品都有飞翼。':'从早到晚看过钢铁小猫、橙色重机甲和银甲猫骑士。机械飞龙排在第一。';
 });
 const products={1099:'Switch 主机',1396:'替换按键',2019:'替换锁扣',8986:'YAEYE 手柄',8535:'无线 Pro 手柄',8530:'Switch 手柄',11467:'Deepdawn 手柄',8951:'薄荷绿手柄',11203:'Pro 游戏手柄',628:'摇杆维修套件',11286:'Switch 充电器',11202:'王国之泪',11223:'星之卡比摇杆帽',11370:'硅胶摇杆帽',693:'分体式手柄',481:'防滑摇杆帽'};
 const captions=['同一个玩家搜「Switch 手柄」，前六件都是手柄。','首页推荐，Switch 主机从第 14 名升到第 1 名。','MMR 相关性权重降到 0.55，《王国之泪》从第五升到第四。'];
 function audit(i,g,ids){
   const top=g.items[ids[0]],terms=g.queryInfo?.terms||[],n=g.channels.map(a=>a.count);
   const fields=[
    ['索引','12,000 件商品。BM25F 查询倒排索引，FAISS 查询向量索引。'],
    ['理解意图',i?'不输入搜索词，使用同一位玩家最近的 '+g.historyCount+' 条评分记录。':'把「手柄」扩展为 '+terms.slice(0,3).join('、')+' 等词。'],
    ['召回',i?'双塔 '+n[0]+' 件，SASRec '+n[1]+' 件，语义探索 '+n[2]+' 件。':'关键词 '+n[0]+' 件，语义 '+n[1]+' 件，双塔 '+n[2]+' 件，新品扩展 '+n[3]+' 件。'],
    ['粗排','各路有重叠，按商品合并计分后取前 '+g.candidateCount+' 件。'+products[top.id]+' 此时排第 '+top.recallRank+'。'],
    ['精排',i?'Switch 主机的 DIN+ 校准分为 '+top.pctr.toFixed(4)+'，召回分为 '+top.recall.toFixed(4)+'，综合分为 '+top.utility.toFixed(4)+'。':'首件手柄的关键词分为 '+top.bm25.toFixed(4)+'，向量相似度为 '+top.dense.toFixed(4)+'。精排不使用个人偏好。'],
    ['MMR 重排','从前 '+g.poolCount+' 件中选出 '+ids.length+' 件。相关性权重 '+['0.82','1.00','0.55'][i]+(i===1?'，此时只按精排分排列。':'，选下一件时会考虑它和已有商品有多像。')]
   ];
   const full=window.runData;
   if(full){
     const group=i?full.rec:full.search;
     $('#rankRows tbody').innerHTML=ids.map((id,k)=>{
        const r=group.find(a=>a.id===id);
        return '<tr><td>'+products[id]+'</td><td>'+r.rank+'</td><td>'+r.final+'</td><td class="'+(k+1<r.final?'up':'')+'">'+(k+1)+'</td></tr>'
     }).join('');
     $('#equation').textContent=i===2?'每次选择最大边际相关性（MMR）最高的商品。这里用 0.55 × 归一化综合分 − 0.45 × 与已选商品的最大余弦相似度。第一件不扣分。':i?'主机没有新品或搜索加分。0.78 × 0.4074 ＋ 0.22 × 0.0523 ≈ 0.3293。':'这只手柄的类目分为 0。向量相似度超过 0.55 的部分按剩余区间归一化。0.42 × 0.9622 ＋ 0.48 × (0.7882 − 0.55) ÷ 0.45 ＋ 0.10 × 0 ≈ 0.6582。';
   }
   const list=$('#stages');list.replaceChildren();
   for(const [k,v] of fields){
     const a=document.createElement('dt'),b=document.createElement('dd');
     a.textContent=k;b.textContent=v;list.append(a,b);
   }
 }

 options('#scenes',0,i=>{
    const ref=i?experiments.replay[0]:experiments.search[0],lambda=i===2 ? .55 : 1;
    const ids=i?ref.runs.find(r=>r.lambda===lambda).ids:ref.ids;
    const wrap=$('#products'),origin=$('#origin');
    function show(items){
      const nodes=ids.map((id,k)=>{
       const d=items[id],li=document.createElement('li'),a=document.createElement('a');
       a.href='https://www.amazon.com/dp/'+encodeURIComponent(d.asin);a.target='_blank';a.rel='noopener noreferrer';
       a.title=d.title;
       if(i===0&&k===0||i===1&&id===1099||i===2&&id===11202)li.className='target';
       a.innerHTML=window.sketch(d)+`<span>${products[id]}</span><small>${d.recallRank} → ${k+1}</small>`;
       li.append(a);return li;
      });
      wrap.replaceChildren(...nodes);
      $('#case').textContent=captions[i];
      audit(i,ref,ids);
    }
    show(ref.items);
    origin.textContent='模型结果回放 · 数字代表粗排名次 → 展示名次。点击插图可查看商品。';
 });
 $('#openFeed').addEventListener('click',()=>document.querySelectorAll('#scenes button')[1].click());
 $('#rerun').addEventListener('click',()=>document.querySelectorAll('#scenes button')[2].click());
 progress();
})();
