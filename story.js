'use strict';
(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const media=matchMedia('(prefers-reduced-motion: reduce)'),trace={"hits": {"Popularity_Baseline": {"recall20": 63, "recall50": 126}, "ItemCF_CoOccur": {"recall20": 172, "recall50": 254}, "TwoTower_DSSM": {"recall20": 53, "recall50": 110}, "SASRec_Transformer": {"recall20": 228, "recall50": 362}, "MultiChannel_Fusion": {"recall20": 235, "recall50": 346}}, "queries": [[0.0493, 0.5865, 0.6218], [0.7402, 0.7911, 0.7456]]};
function show(el,dir=1){
 if(media.matches||!el.animate)return;
 el.getAnimations().forEach(a=>a.cancel());
 el.animate([{opacity:.68,transform:'translateY('+(dir*11)+'px)'},{opacity:1,transform:'none'}],{duration:235,easing:'cubic-bezier(.18,.58,.3,1)'});
}
const controlled=new Set();
function linkScroll(selector,targets,offsets){
 const wrap=$(selector),buttons=all(targets);
 wrap.addEventListener('click',e=>{if(e.target.closest('button')&&e.isTrusted)controlled.add(selector)});
 const art=wrap.querySelector('#lineup,#proposals');
 const observer=new MutationObserver(()=>show(art));observer.observe(art,{childList:true});
 return ()=>{
  if(media.matches||controlled.has(selector))return;
  const r=wrap.getBoundingClientRect();
  if(r.top>innerHeight||r.bottom<0)return;
  const pos=(r.top+Math.min(innerHeight*.57,r.height)/2)/innerHeight;
  const i=offsets.filter(o=>pos<o).length;
  if(buttons[i].getAttribute('aria-pressed')!=='true')buttons[i].click()
 }
}
const syncArt=[linkScroll('#choice','#queries button',[.60,.375]),linkScroll('#next','#seen button',[.54])];
function chart(id,values,names,notes,rec){
 const wrap=$(id),bars=wrap.querySelector('.bars'),buttons=[...wrap.querySelectorAll('button')];
 const rows=names.map(name=>{
   const row=document.createElement('div');
   row.innerHTML='<div>'+name+'</div><span><i></i></span><b></b>';bars.append(row);
   return [row.querySelector('i'),row.querySelector('b')]
 });
 function choose(j){
  buttons.forEach((el,k)=>el.setAttribute('aria-pressed',j===k));
  rows.forEach(([bar,n],i)=>{
   const v=values[j][i];bar.style.transform='scaleX('+(rec?v/375:v)+')';
   n.textContent=rec?(v+'  ('+(v/15).toFixed(2)+'%)'):v.toFixed(4)
  });
  wrap.querySelector('.verdict').textContent=notes[j]
 }
 buttons.forEach((el,j)=>el.addEventListener('click',()=>choose(j)));choose(0)
}
chart('#bench',[20,50].map(k=>Object.values(trace.hits).map(a=>a['recall'+k])),
 ['按热度','ItemCF','双塔 DSSM','SASRec','多路融合'],['看前 20 名，融合多命中 7 人。','看前 50 名，SASRec 多命中 16 人。'],true);
chart('#queryBench',trace.queries,['不扩词','双语扩词','扩词＋向量'],['中文组里，扩词后再融合向量的分数最高。','放到全部查询里，双语扩词单独使用的分数更高。'],false);


window.advanceArt=()=>syncArt.forEach(f=>f());
})();