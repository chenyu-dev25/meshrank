/* Scrolling interpolates paths, never the underlying retrieval or ranking. */
(()=>{
'use strict';
const all=s=>Array.from(document.querySelectorAll(s)),one=s=>document.querySelector(s);
const plots=all('.painting'),rows=all('.round'),dialogs=one('#zoom');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const ink='#26251f',faded='#726d61',sand='#e0dbce',paper='#faf9f4',red='#ad4324',sea='#156561';
const clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t;
const face='"PingFang SC","Microsoft YaHei",system-ui,sans-serif',number='Georgia,"Songti SC",serif';
let run,kit,c,mini,color,frame=0,revision=0,zoomed;
const art=new Map();
function refresh(){
 if(!frame)frame=requestAnimationFrame(paint);
}
function text(str,x,y,px=25,col=ink,bold=480,width=550,align='center',font=face){
 c.fillStyle=col;c.textBaseline='middle';c.textAlign=align;
 c.font=bold+' '+px+'px '+font;
 let txt=String(str);
 if(c.measureText(txt).width>width){
   const chars=Array.from(txt);
   while(chars.length>1&&c.measureText(chars.join('')+'…').width>width)chars.pop();
   txt=chars.join('')+'…';
 }
 c.fillText(txt,x,y,width)
}
function digit(n,x,y,px=38,col=color,width=225){
 text(n,x,y,px,col,600,width,'center',number)
}
function dot(x,y,r,fill){
 c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
}
function stroke(a,b,d,e,col,w=2){
 c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function pic(id,x,y,w){
 const im=art.get(id);
 if(im?.complete&&im.naturalWidth)c.drawImage(im,x-w/2,y-.4*w,w,w*.8)
}
function ribbon(x,y,X,Y,t,stroke,width,alpha=1){
 c.save();c.globalAlpha=alpha;c.strokeStyle=stroke;c.lineWidth=width;
 c.beginPath();c.moveTo(x,y);const m=mix(x,X,.53);
 c.bezierCurveTo(m,y,m,Y,X,Y);
 if(t<1){c.save();const curve=new Path2D();curve.rect(0,0,mix(x,X,t),456);c.clip(curve);c.stroke();c.restore()}
 else c.stroke();
 c.restore()
}
function stream(v,t){
 const n=v.sources.length;
 const y=i=>n>1?64+i*320/(n-1):225;
 const max=Math.max(1,...v.sources.map(s=>s.count));
 v.sources.forEach((z,i)=>{
   const y0=y(i),thick=3+z.count/max*22;
   const a=ease((t-i*.06)/.73);
   const name=kit.source(z.name);
   text(mini?name.split(' ')[0]:name,14,y0-16,mini?35:26,ink,540,mini?215:197,'left');
   digit(z.count,60,y0+23,mini?39:31,color,100);
   ribbon(199,y0,424,226+(i-(n-1)/2)*10,1,sand,2);
   if(z.count)ribbon(199,y0,424,226+(i-(n-1)/2)*10,a,color,thick,.28+.58*a);
   dot(199,y0,5,color)
 });
 const f=ease((t-.35)/.65);
 dot(496,228,78,paper);
 c.beginPath();c.arc(496,228,78,-Math.PI/2,-Math.PI/2+Math.PI*2*f);c.strokeStyle=color;c.lineWidth=3;c.stroke();
 digit(v.items.length,496,222,mini?61:54,color,144);
 text('去重后',496,271,mini?30:22,faded);
}
function cut(v,t){
 const cols=v.items.length>200?20:16;
 const nrows=Math.ceil(v.items.length/cols);
 const step=Math.min(35,287/nrows),s=515/(cols-1),center=230-step*(nrows-1)/2;
 const head=v.map.get(v.final[0]);
 text('融合 '+v.items.length,35,36,mini?35:26,ink,560,240,'left');
 text('保留 '+v.kept,565,36,mini?35:26,color,600,240,'right');
 for(let i=0;i<v.items.length;i++){
  const x=42+i%cols*s,y=center+Math.floor(i/cols)*step;
  const r=Math.min(9,.32*step);
  const active=i<v.kept,fill=ease((t*1.24-i/v.kept)*4);
  dot(x,y,r,sand);
  if(active&&fill)dot(x,y,r*fill,color);
  if(head.rank===i+1){c.strokeStyle=ink;c.lineWidth=2.5;c.beginPath();c.arc(x,y,r+4,0,2*Math.PI);c.stroke()}
  if(i+1===v.kept&&i+1<v.items.length){
    const cutX=x+s*.5;stroke(cutX,y-r-5,cutX,y+r+5,ink,3);
  }
 }
 text('圈出首件 · 融合第 '+head.rank+' 名',300,418,mini?33:25,color,580);
}
function rank(v,t){
 const x0=93,x1=503,top=93,bottom=393;
 const y=(i,n)=>mix(top,bottom,(i-1)/Math.max(1,n-1));
 const head=v.map.get(v.final[0]);
 text('入围 '+v.kept,91,36,mini?34:26,ink,550,175);
 text('精排 '+v.fine.length,503,36,mini?34:26,ink,550,177);
 stroke(x0,top,x0,bottom,sand);stroke(x1,top,x1,bottom,sand);
 for(let j=v.fine.length-1;j>=0;j--){
   const item=v.map.get(v.fine[j]),selected=item.id===head.id;
   const a=y(item.rank,v.kept),b=y(j+1,v.fine.length);
   dot(x0,a,selected?7:3.3,selected?color:'#b6aca0');
   const p=ease(t*1.4-j/v.fine.length*.38);
   ribbon(x0,a,x1,b,p,selected?color:'#b4aa97',selected?6:1.65,selected?1:.63);
   if(p>.96)dot(x1,b,selected?7:3.3,selected?color:'#b6aca0');
   if(selected){
    digit(item.rank,42,a,mini?43:35,color,77);
    digit(j+1,552,b,mini?43:35,color,70);
   }
 }
 const r=v.fine.indexOf(head.id)+1;
 text('第 '+head.rank+' 名  →  第 '+r+' 名',300,430,mini?35:25,color,600);
}
function score(v,t){
 const x=v.map.get(v.final[0]);
 const terms=[['关键词',x.bm25,.42],['语义',Math.max(x.dense-.55,0)/.45,.48],['类目',x.categoryMatch,.10]];
 terms.forEach(([word,value,w],i)=>{
   const y=56+i*93,amount=ease(t*1.5-i*.23);
   text(word+' × '+w.toFixed(2),24,y,mini?34:25,ink,510,248,'left');
   digit((value*w).toFixed(4),484,y,mini?42:34,color,204);
   stroke(25,y+32,573,y+32,sand,10);stroke(25,y+32,25+548*value*w/.48*amount,y+32,color,10);
 });
 text('查询相关性',34,365,mini?36:27,faded,500,230,'left');
 digit(x.relevance.toFixed(4),437,367,mini?62:54,color,252);
}
function attention(v,t){
 const x=v.map.get(v.final[0]),hits=x.attention;
 if(!hits?.length){
  pic(x.id,300,128,222);
  text(run.history.length?'无超过 5% 的历史项':'没有历史注意力',300,270,mini?40:32,ink,540);
  digit(x.pctr.toFixed(4),300,353,55);text('DIN+ 校准分',300,417,mini?32:23,faded);
  return;
 }
 pic(x.id,300,74,156);
 text(kit.short(x),300,152,mini?34:24,ink,550,515);
 hits.forEach((z,j)=>{
  const h=run.history.find(a=>a.id===z.id),d=hits.length===1?300:155+290*j;
  const a=ease(t*1.3-j*.28);
  c.save();c.lineWidth=3+z.weight*26;c.strokeStyle=color;c.globalAlpha=.25+.75*a;
  c.beginPath();c.moveTo(d,270);c.bezierCurveTo(d,222,300,236,300,183);c.stroke();c.restore();
  pic(h.id,d,310,115);dot(d,263,5,color);
  text(kit.short(h),d,376,mini?34:22,ink,530,265);
  digit((z.weight*100).toFixed(1)+'%',d,422,mini?45:36,color,204)
 })
}
function shelf(v,t){
 const a=ease((t-.13)/.78);
 text('精排',76,33,mini?33:24,ink,540,148);text('重排',525,33,mini?33:24,color,540,148);
 const y=j=>88+62*j;
 v.final.forEach((id,i)=>{
   const from=v.fine.indexOf(id),b=y(i),start=from<6?y(from):439;
   const changed=i!==from;
   ribbon(101,start,489,b,1,changed?color:sand,changed?3:2,.55);
   if(from<6)digit(from+1,76,start,mini?40:33,ink,90);
   digit(i+1,525,b,mini?40:33,color,90);
 });
 v.final.forEach((id,i)=>{
   const from=v.fine.indexOf(id),b=y(i),start=from<6?y(from):439;
   const x=mix(128,452,a),cy=mix(start,b,a*a*(3-2*a));
   dot(x,cy,29,paper);pic(id,x,cy,70);
   if(from>=6&&a>.73)text('原第 '+(from+1),337,b-14,mini?30:21,color,580,143);
 })
}
const renderers={srecall:stream,rrecall:stream,scut:cut,rcut:cut,srank:rank,rrank:rank,score,attention,slist:shelf,rlist:shelf};
function draw(plot,canvas,t,mobile){
 const id=plot.dataset.picture;
 const rec=['vectors','history','rrecall','rcut','rrank','attention','rlist'].includes(id);
 const v=rec?run.rec:run.search;
 c=canvas.getContext('2d');mini=mobile;color=rec?sea:red;
 c.save();c.setTransform(canvas.width/600,0,0,canvas.height/456,0,0);c.clearRect(0,0,600,456);
 if(!v)text('等待搜索词',300,220,mini?42:34,faded,500);
 else if(renderers[id])renderers[id](v,t);
 else window.inputFigure(c,id,t,mini,run,{...kit,pic});
 c.restore();
 canvas.dataset.run=run.run;
 canvas.dataset.subject=v?.final[0]||'';
 canvas.dataset.progress=t.toFixed(3);
}
function paint(){
 frame=0;
 const h=innerHeight;
 const nav=all('.chapters a');
 const active=nav.filter(a=>one(a.hash)?.getBoundingClientRect().top<h*.34).at(-1);
 for(const a of nav)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 const track=one('.tracks'),r=track.getBoundingClientRect(),links=all('.tracks a'),step=r.height/links.length;
 const n=(h*.53-r.top-step/2)/step;
 track.style.setProperty('--progress',100*(media.matches?1:clamp(n/(links.length-1)))+'%');
 links.forEach((a,i)=>{a.classList.toggle('passed',media.matches||i<=n);a.classList.toggle('focus',!media.matches&&i===Math.floor(n))});
 window.advanceArt();
 if(!run)return;
 const body=one('.dual-body'),box=body.getBoundingClientRect();
 body.style.setProperty('--pct',100*(media.matches?1:clamp((h*.55-box.top)/box.height))+'%');
 rows.forEach(el=>el.classList.toggle('lit',media.matches||el.getBoundingClientRect().top+40<h*.55));
 for(const plot of plots){
  const rect=plot.getBoundingClientRect(),canvas=plot.firstElementChild;
  const onscreen=rect.bottom>=-90&&rect.top<=h+90;
  const rev=revision+'-'+(rect.width<307);
  if(!onscreen&&canvas.dataset.rev===rev){
    if(rect.bottom<0&&canvas.dataset.progress!=='1.000')draw(plot,canvas,1,rect.width<307);
    continue
  }
  const t=media.matches?1:ease((h-rect.top)/(.33*h+.29*rect.height));
  if(canvas.dataset.progress===t.toFixed(3)&&canvas.dataset.rev===rev)continue;
  draw(plot,canvas,t,rect.width<307);canvas.dataset.rev=rev;
 }
 if(zoomed&&dialogs.open)draw(zoomed,one('#enlarged canvas'),1,false)
}
for(const plot of plots)plot.onclick=()=>{
 if(!run)return;
 zoomed=plot;
 const enlarged=document.createElement('canvas');enlarged.width=1800;enlarged.height=1368;
 one('#enlarged').replaceChildren(enlarged);draw(plot,enlarged,1,false);dialogs.showModal()
};
dialogs.onclose=()=>{zoomed=null};
window.refreshDraw=(response,helpers)=>{
 run=response;kit=helpers;revision++;
 const items=[...run.history,...[run.search,run.rec].filter(Boolean).flatMap(v=>v.final.map(i=>v.map.get(i)))];
 const ids=new Set(items.map(x=>x.id));
 for(const id of art.keys())if(!ids.has(id))art.delete(id);
 for(const x of items)if(!art.has(x.id)){
  const im=new Image();art.set(x.id,im);
  im.onload=()=>{revision++;refresh()};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.sketch(x).replace('<svg ','<svg width="560" height="448" '));
 }
 if(frame)cancelAnimationFrame(frame);paint();
};
window.addEventListener('scroll',refresh,{passive:true});
window.addEventListener('resize',refresh);
media.addEventListener('change',refresh);
new ResizeObserver(refresh).observe(one('.dual-body'));
refresh();
})();
