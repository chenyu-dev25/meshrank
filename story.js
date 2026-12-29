'use strict';
(()=>{
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
let c;
const trace=window.runData, history=trace.history;
const S=experiments.search[0], R=experiments.replay[0], winner=trace.rec.find(r=>r.final===1), accessory={id:628,rank:trace.stats.rec.kitRank,recall:trace.stats.rec.kitScore,code:trace.stats.code628}, searchTop=S.items[8986];
const red='#b64321', teal='#146461', ink='#25231e', faded='#736e63', quiet='#b9b1a2', sand='#e6dfd0', white='#fffefa', gold='#ad7635';
const ui='"PingFang SC","Microsoft YaHei",system-ui,sans-serif', song='Georgia,"Songti SC",STSong,serif';
const min=Math.min,max=Math.max,mix=(x,y,v)=>x+(y-x)*v,clamp=n=>min(1,max(0,n)),ease=t=>t*t*(3-2*t);
const ramp=(v,a=0,b=1)=>ease(clamp((v-a)/(b-a))), sn=i=>('0'+i).slice(-2), between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
const media=matchMedia('(prefers-reduced-motion: reduce)'), images={};
let handle=0,override=null,cutAt=60;
function schedule(){if(!handle)handle=requestAnimationFrame(paint)}
function isolate(draw){c.save();draw();c.restore()}
function fade(a,draw){if(a<=0)return;isolate(()=>{c.globalAlpha*=clamp(a);draw()})}
function text(str,x,y,size=20,color=ink,bold=450,font=ui,align='center'){
 c.fillStyle=color;c.font=bold+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function big(str,x,y,size=38,color=ink){text(str,x,y,size,color,700,song)}
function dot(x,y,r,col){if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function stroke(path,col,width=1.5,dash=[]){
 c.beginPath();c.moveTo(path[0],path[1]);
 if(path.length===4)c.lineTo(path[2],path[3]);else c.bezierCurveTo(...path.slice(2));
 c.lineCap='round';c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([])
}
function line(x,y,x2,y2,col=sand,w=1.6){stroke([x,y,x2,y2],col,w)}
function box(x,y,w,h,r=5,fill=white,border=''){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
 if(border){c.strokeStyle=border;c.lineWidth=1.4;c.stroke()}
}
function circle(x,y,r,col,w=1.6){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function curve(x,y,X,Y,vertical=false){
 return vertical?[x,y,x,mix(y,Y,.54),X,mix(y,Y,.46),X,Y]:[x,y,mix(x,X,.48),y,mix(x,X,.52),Y,X,Y]
}
function point(p,u){const v=1-u;return [0,1].map(i=>v*v*v*p[i]+3*v*v*u*p[2+i]+3*v*u*u*p[4+i]+u*u*u*p[6+i])}
function thread(p,u,col=red,w=2){
 stroke(p,'#d8d0c0',1.2);
 if(!u)return;
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let k=1;k<=44;k++)c.lineTo(...point(p,k*u/44));
 c.lineWidth=w;c.strokeStyle=col;c.stroke();dot(...point(p,u),4.6,col)
}
function arrow(x,y,X,Y,color=quiet){
 const ang=Math.atan2(Y-y,X-x);line(x,y,X,Y,color,1.7);
 for(let a of [-.66,.66])line(X,Y,X-9*Math.cos(ang+a),Y-9*Math.sin(ang+a),color,1.7)
}
function pic(id,x,y,w,v=1,angle=0){
 const im=images[id];if(!im?.naturalWidth)return;
 fade(v,()=>{c.translate(x,y);c.rotate(angle);c.drawImage(im,-w/2,-w*.4,w,w*.8)})
}
function label(t,x,y,col=red,size=20){text(t,x,y,size,col,580)}
function loadArt(){
 for(const item of [...history,trace.target,accessory,...[...S.ids,...new Set(R.runs.flatMap(r=>r.ids))].map(id=>S.items[id]||R.items[id])]){
   const im=images[item.id]=new Image();im.onload=schedule;
   im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.sketch(item).replace('<svg ','<svg width="560" height="448" '));
 }
}
function artwork(id,x,y,w){
 if([59,8478,10413,2942].includes(id)){
  isolate(()=>{c.translate(x,y);c.scale(w/100,w/100);c.rotate(-.17);
   if(id===2942){box(-26,-32,52,64,6,'#f3e8d9',ink);box(-16,-25,15,4,1,red);for(let j=0;j<3;j++)dot(7+j*4,-23,1,ink);stroke([-5,-6,-12,9,1,0,-5,16],red,3)}
   else if(id===10413){for(let i of [-1,1]){box(i*18-10,-29,20,58,8,'#f3d5c3',ink);circle(i*18,-13,6,ink);circle(i*18,13,4,ink)}}
   else{box(-41,-19,82,46,14,'#ddc9af',ink);box(-41,-25,82,46,14,id===59?'#e6d9c9':'#f0c1a5',ink);circle(0,-2,8,red);line(-10,-25,-10,-32,ink);line(-10,-32,10,-32,ink);line(10,-32,10,-25,ink)}
  })
 }else pic(id,x,y,w)
}
const names=['收纳包','Pro 手柄','奇诺比奥','旅行包','美妙世界','移动电源','替换外壳','旧套件','特拉维斯','星链'];
function indexing(t){
 const v=ramp(t,.05,.62),b=ramp(t,.22,.96);
 pic(8986,300,73,165,1,-.04);
 text('YAEYE  ·  Switch Pro Gamepad',300,155,25,ink,600,song);
 for(let side=0;side<2;side++){
  const x=side?451:149,color=side?teal:red;
  thread(curve(300,180,x,241,true),v,color);
  label(side?'向量索引':'倒排索引',x,270,color,23);
 }
 for(let i=0;i<2;i++){
   const y=334+i*61;
   text(['Switch','Gamepad'][i],70,y,23,ink,500,song);
   arrow(126,y,156,y);
   for(let j=0;j<5;j++){const z=ramp(b,.04*(i+j),.5+.07*j);dot(175+j*23,y,z*(j===1?8:5.5),j===1?red:'#baada0')}
 }
 for(let i=0;i<144;i++){
   const ang=i*2.4,dist=Math.sqrt(i/143),u=ramp(b,dist*.32,.56+.44*dist);
   const x=452+Math.cos(ang)*dist*103,y=365+Math.sin(ang)*dist*61;
   dot(mix(452,x,u),mix(365,y,u),u*(dist<.32?4.7:3.5),dist<.32?red:dist<.7?teal:'#91b5a8')
 }
 if(b>.3)circle(452,365,26*b,red,1.4)
}
function feature(t){
 big('Nintendo Switch',300,47,37);
 const active=ramp(t,.2,.9);
 for(let row=0;row<2;row++){
  const y=188+row*161;
  line(58,y,544,y);
  line(58,y,58+486*ramp(t,.32*row,.65+.32*row),y,teal,2)
 }
 
 history.forEach(({id},i)=>{
  const x=58+121*(i%5), y=i<5?188:349, u=ramp(t,i*.045,.47+i*.05), hi=i===7||i===1;
  fade(.28+.72*u,()=>{
    if(hi)fade(active,()=>dot(x,y-58,47,'#f4e7da'));
    artwork(id,x,y-54+14*(1-u),100);
    dot(x,y,hi?15:14,hi?red:teal);text(sn(i+1),x,y+1,16,white,500,song);
    text(names[i],x,y+42,20,hi?red:ink,hi?600:430)
  })
 })
}
function stream(t,rec){
 const g=rec?trace.stats.rec:trace.stats.search, fields=Object.values(g.counts);
 const labels=rec?['双塔 DSSM','时序 SASRec','语义 RQ-VAE']:['关键词 BM25F','向量检索','双塔补充','相似新品'];
 const colors=rec?[teal,'#598d87',red]:[red,'#bd7434',teal,'#639388'];
 if(rec){
  for(let j=0;j<10;j++)artwork(history[j].id,52+55*j,42,58);
  label('最近十条评分记录',300,91,teal,20)
 }else{
  big('Switch 手柄',300,42,35);
  text('controller   ·   gamepad   ·   joystick   ·   dualsense',300,92,23,red,500,song)
 }
 line(22,124,578,124);
 fields.forEach((n,i)=>{
   const y=rec?179+i*100:166+i*75, col=colors[i], u=ramp(t,i*.06,.69+i*.06);
   const path=curve(221,y,452,278);
   text(labels[i],14,y,20,ink,500,ui,'left');text(n,192,y,29,col,600,song);
   stroke(path,sand,2);
   for(let j=0;j<n;j++){
    let f=(j+.5)/n, k=mix(f*.095,f*.98,u), [x,Y]=point(path,k);
    const spread=(Math.sin((j*13+2)*4.17)*.6+Math.sin(j*1.82)*.4)*(10+12*Math.sin(Math.PI*k));
    dot(x,Y+spread,2.3+1.8*(j%4===0),col)
   }
 });
 const b=ramp(t,.49,.94);
 dot(512,278,67,'#eee8da');circle(512,278,67,quiet);
 fade(.4+.6*b,()=>{big(g.distinct,512,268,43,rec?teal:red);text('件商品',512,305,18,faded)});
}
function attention(t){
 const a=ramp(t,0,.69),b=ramp(t,.26,.9);
 history.forEach(({id},i)=>{
  const x=52+i*55, on=[1,7].includes(i);
  fade(on?1:1-.65*a,()=>{artwork(id,x,46,60);dot(x,82,4,on?red:quiet)});
  const p=curve(x,91,300,216,true);
  if(!on)stroke(p,sand,1.4)
 });
 [1,7].forEach((i,k)=>{
  const x=52+i*55, u=ramp(t,.1*k,.57+.12*k);
  thread(curve(x,91,300,216,true),u,red,3+k);
  const base=k?496:104;
  fade(u,()=>{text(names[i],base,207,21,ink,550);big((trace.attention[1-k].w*100).toFixed(1)+'%',base,248,35,red)})
 });
 pic(winner.id,300,257,182);
 line(30,341,570,341);text('DIN+ 原始分',140,373,20,faded);big(winner.raw.toFixed(4),140,416,36);
 arrow(234,404,366,404,teal);text('保序校准',300,380,18,teal,500);
 fade(.22+.78*b,()=>{text('校准后',460,373,20,faded);big(winner.pctr.toFixed(4),460,416,36,teal)})
}
const words={1099:'Switch 主机',1396:'替换按键',2019:'替换锁扣',628:'维修套件',11286:'充电器',11202:'王国之泪',11223:'卡比摇杆帽',11370:'硅胶摇杆帽',693:'分体手柄',481:'防滑摇杆帽'};
const weights=R.runs.map(x=>x.lambda);
function compare(rec,ids){
 const initial=rec?R.runs[0].ids:trace.stats.search.at1;
 const moved=ids.filter((x,i)=>initial[i]!==x&&initial.includes(x)).length;
 const changed=ids.filter(x=>!initial.includes(x)).length;
 const target=$(rec?'#mmr .side1 .outcome':'#mmr .side0 .outcome');
 const message=changed?changed+' 件商品被替换。':moved?'6 件商品都保留，'+moved+' 件换位。':'与精排前六顺序一致。';
 if(target.textContent!==message)target.textContent=message
}
function shelf(t){
 // Interpolate the motion between discrete recorded requests, keeping identifiers fixed.
 // Space the two pairwise swaps across the scroll.
 const steps=R.runs.slice(0,weights.indexOf(.55)+1);
 const durations=steps.slice(1).map((run,i)=>steps[i].ids.join()===run.ids.join() ? .22 : 2.3);
 const total=durations.reduce((a,b)=>a+b,0);
 const beats=[[0,1]];
 durations.forEach((v,i)=>beats.push([beats[i][0]+.98*v/total,weights[i+1]]));
 let index=override;
 if(index===null){
  index=0;
  for(let k=1;k<beats.length;k++){
   const [lo,w]=beats[k-1],[hi,next]=beats[k];
   index+=clamp((t-lo)/(hi-lo))*(weights.indexOf(next)-weights.indexOf(w));
  }
 }
 index=clamp(index/(weights.length-1))*(weights.length-1);
 const lower=Math.floor(index),upper=Math.ceil(index),m=ease(index-lower);
 const a=R.runs[lower],b=R.runs[upper],view=R.runs[Math.round(index)];
 const knob=$('#knob'), output=$('#lambda');
 if(override===null)knob.value=weights.length-1-Math.round(index);
 output.value=view.lambda.toFixed(2);compare(true,view.ids);
 knob.setAttribute('aria-valuetext',output.value);
 text('六个推荐位',20,39,24,ink,650,ui,'left');text('平均距离',373,39,20,faded);big(view.ild.toFixed(4),517,39,32,teal);
 line(12,75,588,75);
 const pos=j=>[106+194*(j%3),154+182*Math.floor(j/3)];
 for(let j=0;j<6;j++){const [x,y]=pos(j);text(sn(j+1),x-73,y-36,19,faded,500,song)}
 for(const id of new Set([...a.ids,...b.ids])){
   const l=a.ids.indexOf(id),r=b.ids.indexOf(id),hot=id===11202;
   const swap=l!==r&&l>=0&&r>=0,enter=l<0,leave=r<0;
   if((enter&&m<.5)||(leave&&m>=.5))continue;
   const opacity=(enter||leave)?1-.32*Math.sin(Math.PI*m):1;
   const [x,y]=swap?between(pos(l),pos(r),m):pos(enter?r:l);
   const swing=swap?Math.sin(Math.PI*m):0;
   const lift=swing*(l<r?-43:43);
   fade(opacity,()=>{
    const scale=1-.29*swing-.16*(1-opacity);
    if(hot)dot(x,y+lift,61*scale,'#f7e6d6');
    pic(id,x,y+lift,144*scale);
    fade(1-ramp(swing,.05,.52),()=>text(words[id],x,y+73,21,hot?red:ink,hot?620:500))
   })
 }
}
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
$('#scenes').addEventListener('click',()=>show($('#products')));

function cutoff(n){
 cutAt=n;
 all('#boundary button').forEach(el=>el.setAttribute('aria-pressed',+el.textContent===n));
 $('#boundary output').value=n>=accessory.rank?'手柄、套件均入围':'手柄入围，套件落选';
 $('#boundary output').style.color=n>=accessory.rank?teal:red;
 $('#cut .side1 .outcome').textContent=n>=accessory.rank?'维修套件刚好入围，精排升到第 4。':'维修套件排第 63，差三个名额。';
 schedule();
}
all('#boundary button').forEach(el=>el.onclick=()=>cutoff(+el.textContent));
function vectors(t){
 pic(628,128,85,170);text('维修套件',128,164,22,ink,550);
 arrow(202,81,292,81,teal);text('商品塔',250,56,19,faded);
 for(let j=0;j<64;j++){
  const x=308+j*4,y=81+Math.sin(j*26.82)*40;
  const u=ramp(t,0,.48);
  line(x,81,x,mix(81,y,u),j%5?teal:'#82aa99',2.9)
 }
 text('64 维向量示意',428,160,24,teal,600)
 line(14,197,586,197)
 text('RQ-VAE 语义编码',300,242,23,ink,600)
 for(let j=0;j<2;j++){
   const y=312+j*79;pic(j?628:1939,75,y,90);
   text(j?'新套件':'旧套件',170,y,22,ink,500)
   const a=j?accessory:history[7];
   a.code.match(/\d+/g).forEach((v,i)=>{
     const x=283+i*110;box(x-38,y-28,76,56,6,i===2?'#efeade':'#d4e8df');
     fade(.32+.68*ramp(t,.19+.13*i,.7+.14*i),()=>big(v,x,y,30,i===2?faded:teal))
   })
 }
}
function query(t){
 big('Switch 手柄',300,54,39);
 thread(curve(300,92,133,154,true),ramp(t,0,.35),gold)
 thread(curve(300,92,430,154,true),ramp(t,0,.35),red)
 text('平台',133,189,23,faded);text('商品类型',430,189,23,faded);
 big('Switch',133,241,36);big('手柄',430,241,32);
 line(28,289,572,289);
 text('倒排表中的商品数',300,329,22,ink,550)
 ;['手柄','controller','gamepad'].forEach((v,i)=>{
   const x=100+196*i;
   text(v,x,374,24,ink,500,song)
   fade(.3+.7*ramp(t,.2+i*.14,.6+i*.18),()=>big(['0','2,599','377'][i],x,422,34,red))
 })
}
function limit(t,rec){
 const group=rec?'rec':'search',n=trace.stats[group].distinct;
 const item=rec?accessory:trace.search[3],color=rec?teal:red,threshold=cutAt;
 const u=ramp(t,0,.91);
 pic(item.id,106,75,152);
 big('第 '+item.rank+' 名',321,61,38,color);
 text((rec?'维修套件':'手柄')+'  ·  '+item.recall.toFixed(4),321,115,24,ink,550)
 line(42,168,560,168)
 for(let i=0;i<n;i++){
  const x=53+(i%20)*26,y=202+Math.floor(i/20)*23;
  const stay=i<threshold,selected=i===item.rank-1;
  dot(x,y,selected?8.5:5.7,selected?(stay?color:red):stay?color:u>.45?sand:'#b9b5a8');
  if(selected)circle(x,y,11,ink,1.9)
 }
 fade(.36+.64*u,()=>{text(n+' 件',94,419,24,ink,520);arrow(179,419,250,419);text('保留 '+threshold+' 件',379,419,25,color,600);text(item.rank>threshold?'落选':'入围',534,419,23,item.rank>threshold?red:color,600)})
}
function score(t){
 const a=searchTop;
 pic(a.id,300,92,217);
 const rows=[['关键词',a.bm25],['归一化语义',(a.dense-.55)/.45],['类目',a.categoryMatch]];
 rows.forEach(([s,n],i)=>{
   const y=209+i*64;
   text(s,96,y,23,ink,520);
   line(200,y,448,y,sand,12);
   if(n>0)line(200,y,200+n*248*ramp(t,.1*i,.58+i*.16),y,red,12);
   text(n.toFixed(4),529,y,26,ink,500,song)
 });
 line(24,382,576,382);big('综合分   '+a.utility.toFixed(4),300,424,31,red)
}
function rank(t,rec){
 const list=rec?trace.rec:trace.search,chosen=rec?winner:list[3],color=rec?teal:red;
 const u=ramp(t,.02,.96);
 const route=a=>curve(90,138+4.8*(a.rank-1),510,138+7.25*((a.final||40)-1));
 pic(chosen.id,293,54,138);
 label('粗排 60 件',88,69,ink,23);label('精排前 40',507,69,ink,23)
 for(const a of list){
   const p=route(a);
   dot(90,p[1],2,a.final?color:quiet);if(a===chosen||!a.final)continue;
   fade(.5,()=>stroke(p,rec?'#80a69a':'#c59a7f',1.2));
   dot(...point(p,u),2.1,color);dot(510,p[7],2.2,color)
 }
 const p=route(chosen);
 dot(90,p[1],8,color);dot(510,p[7],8,color);
 thread(p,u,white,9);thread(p,u,color,5);dot(...point(p,u),8,color);circle(...point(p,u),14,color,2)
 big(chosen.rank,43,p[1],34,color);big(1,554,p[7],34,color)
}
let smmr=null;
function searchList(t){
 const u=smmr===null?ramp(t,.12,.86):smmr;
 const g=trace.stats.search;
 compare(false,u>=.5?g.shown:g.at1);
 all('#sortSearch button').forEach((el,i)=>el.setAttribute('aria-pressed',i===+(u>=.5)));
 text('六个搜索位',20,39,24,ink,650,ui,'left');text('平均距离',373,39,20,faded);big(g.ildShown.toFixed(4),517,39,32,red);
 line(12,75,588,75)
 const pos=j=>[106+194*(j%3),154+182*Math.floor(j/3)];
 for(let j=0;j<6;j++){const [x,y]=pos(j);text(sn(j+1),x-73,y-36,19,faded,500,song)}
 g.at1.forEach((id,i)=>{
  const k=g.shown.indexOf(id),[x,y]=between(pos(i),pos(k),u),v=k===i?0:Math.sin(Math.PI*u);
  const lift=v*(k>i?44:-44);
  pic(id,x,y+lift,145-48*v);
  fade(1-ramp(v,.11,.61),()=>text(['YAEYE','Switch','无线 Pro','Pro 游戏','薄荷绿','Deepdawn'][i],x,y+73,21,id===11203?red:ink,530))
 })
}
function smallFrame(name,t){
 const rec=['vectors','history','rrecall','rcut','rrank','attention','rlist'].includes(name);
 const color=rec?teal:red;
 if(['rrank','srank'].includes(name)){
  const start=rec?winner.rank:4, rows=rec?trace.rec:trace.search;
  const route=a=>curve(125,118+(a.rank-1)*4.9,475,118+(a.final-1)*7.4);
  for(const a of rows)if(a.final)stroke(route(a),rec?'#a2bfb6':'#d5b3a2',1.8);
  const path=route(rows[start-1]);thread(path,ramp(t,.03,.84),color,11);
  dot(125,path[1],13,color);dot(475,118,13,color);
  big(start,63,path[1],58,color);big('1',540,118,58,color);
  text('粗排',133,47,44,ink);text('精排',464,47,44,ink);return
 }
 if(['rlist','slist'].includes(name)){
  isolate(()=>{c.translate(900,0);(rec?shelf:searchList)(t)});
  const g=trace.stats.search,ids=rec?R.runs.find(a=>a.lambda===+$('#lambda').value).ids:(smmr??ramp(t,.12,.86))>=.5?g.shown:g.at1;
  const prev=rec?R.runs[0].ids:g.at1;
  const labels={8986:'YAEYE',8535:'无线 Pro',8530:'Switch',11467:'Deepdawn',8951:'薄荷绿',11203:'Pro 游戏'};
  ids.forEach((id,i)=>{
   const y=44+74*i,k=prev.indexOf(id),on=k!==i;
   text(i+1,33,y,47,faded,500,song);
   text((rec?words:labels)[id],108,y,46,on?color:ink,540,ui,'left');
   text(k<0?'新':on?(k>i?'↑':'↓')+Math.abs(k-i):'—',541,y,44,on?color:quiet,550)
  });return
 }
 if(['rrecall','srecall'].includes(name)){
   const info=rec?trace.stats.rec:trace.stats.search,vals=Object.values(info.counts);
   vals.forEach((v,i)=>{
    const x=(i+.5)*600/vals.length;
    big(v,x,78,50,color)
    const p=curve(x,141,300,320,true);
    thread(p,ramp(t,0,.9),color,3)
   });
   big(info.distinct+' 件',300,398,61,color);
   return
 }
 if(['scut','rcut'].includes(name)){
  const rank=rec?accessory.rank:4,n=rec?trace.stats.rec.distinct:trace.stats.search.distinct;
  big('第 '+rank+' 名',300,55,55,color);
  for(let i=0;i<n;i++){
    const x=35+i%20*28,y=128+Math.floor(i/20)*26,selected=i===rank-1;
    dot(x,y,selected?11:8,i<cutAt?color:sand);if(selected)circle(x,y,15,ink,4)
  }
  big(rank>cutAt?'落选':'入围',300,416,50,rank>cutAt?red:color);return
 }
 if(name==='history'){
  history.forEach((a,i)=>artwork(a.id,60+120*(i%5),101+140*(i>=5),130));
  big('10 条评分',300,392,51,teal);return
 }
 if(name==='vectors'){pic(628,300,121,302);big('15 · 9 · 3',300,291,55,teal);big('15 · 9 · 8',300,378,55,teal);return}
 if(name==='query'){big('手柄',300,70,63);thread(curve(300,137,300,234,true),ramp(t),red,4);big('controller',300,301,51,red);big('gamepad',300,386,51,red);return}
 if(name==='attention'){
   pic(12,146,132,220);pic(1939,450,132,224);
   big('17.0%',146,292,55,teal);big('19.3%',450,292,55,teal);
   big('校准分  0.4074',300,393,47,ink);return
 }
 pic(8986,300,166,387,1,-.08*(1-t));big(name==='index'?'384 维向量':'相关性  0.6582',300,378,52,red)
}
const drawings={index:indexing,vectors,history:feature,query,srecall:t=>stream(t,false),rrecall:t=>stream(t,true),scut:t=>limit(t,false),rcut:t=>limit(t,true),srank:t=>rank(t,false),rrank:t=>rank(t,true),score,attention,slist:searchList,rlist:shelf}
const plots=all('.painting'),rows=all('.round'),opened=$('#zoom');
function render(el,t,mini,ctx){
 c=ctx;const name=el.dataset.picture;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);
 c.scale(c.canvas.width/600,c.canvas.height/456);
 if(mini)smallFrame(name,t);else drawings[name](t)
}
function showZoom(el){
 const copy=document.createElement('canvas');copy.width=1800;copy.height=1368;
 if(el.dataset.picture==='rlist'||el.dataset.picture==='slist')render(el,Number(el.dataset.progress??1),false,copy.getContext('2d'));
 else render(el,1,false,copy.getContext('2d'));
 $('#enlarged').replaceChildren(copy);opened.showModal()
}
plots.forEach(el=>el.addEventListener('click',()=>showZoom(el)));
opened.addEventListener('click',e=>{if(e.target===opened)opened.close()});
$('#knob').addEventListener('input',e=>{override=weights.length-1-Number(e.target.value);schedule()});
all('#sortSearch button').forEach((el,i)=>el.onclick=()=>{smmr=i;schedule()});
function paint(){
 handle=0;
 const h=innerHeight,anchor=h*.53;
 const nav=all('.chapters a');
 let active=nav.filter(a=>$(a.hash).getBoundingClientRect().top<h*.34).at(-1);
 nav.forEach(a=>{if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 const r=$('.tracks').getBoundingClientRect(),links=all('.tracks a'),step=r.height/links.length;
 const n=(anchor-r.top-step/2)/step,prog=media.matches?1:clamp(n/(links.length-1));
 $('.tracks').style.setProperty('--progress',100*prog+'%');
 links.forEach((a,i)=>{a.classList.toggle('passed',media.matches||i<=n);a.classList.toggle('focus',!media.matches&&i===Math.floor(n))});
 const box=$('.dual-body').getBoundingClientRect();
 $('.dual-body').style.setProperty('--pct',100*(media.matches?1:clamp((h*.55-box.top)/box.height))+'%');
 rows.forEach(el=>el.classList.toggle('lit',media.matches||el.getBoundingClientRect().top+40<h*.55));
 plots.forEach(el=>{
   const rect=el.getBoundingClientRect();if(rect.top>h+100||rect.bottom<-100)return;
   const p=media.matches?1:ramp((h-rect.top)/(.41*h+.34*rect.height),0,.98);
   el.dataset.progress=p.toFixed(4);
   render(el,p,rect.width<307,el.querySelector('canvas').getContext('2d'));
 });
 syncArt.forEach(f=>f())
}
function front(){
 const labels={1099:'Switch 主机',1396:'替换按键',2019:'替换锁扣',8986:'YAEYE 手柄',8535:'无线 Pro 手柄',8530:'Switch 手柄',11467:'Deepdawn 手柄',8951:'薄荷绿手柄',11203:'Pro 游戏手柄',628:'摇杆维修套件',11286:'充电器',11202:'王国之泪',11223:'卡比摇杆帽',11370:'硅胶摇杆帽',481:'防滑摇杆帽',693:'分体式手柄'};
 for(const [key,g,ids] of [['#searchSix',S,S.ids],['#recSix',R,R.runs.find(x=>x.lambda===.55).ids]]){
   const list=$(key);
   for(const id of ids){
    const a=document.createElement('a'),li=document.createElement('li'),d=g.items[id];
    a.href='https://www.amazon.com/dp/'+d.asin;a.target='_blank';a.rel='noopener noreferrer';a.title=d.title;
    a.innerHTML=window.sketch(d)+'<span>'+labels[id]+'</span>';li.append(a);list.append(li)
   }
 }
}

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

front();loadArt();paint();
window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,{passive:true});
media.addEventListener('change',schedule);
new ResizeObserver(schedule).observe($('.dual-body'));
})();
