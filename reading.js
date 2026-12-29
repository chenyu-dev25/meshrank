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
 progress();
})();