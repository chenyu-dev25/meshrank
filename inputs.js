/* Article figures use the current request only. All positions refer to a 600 × 456 logical canvas. */
(() => {
  'use strict';
  const ink='#25231e', muted='#726d62', paper='#fffef9', line='#dbd4c5', light='#e6efe8';
  const rust='#b24323', sea='#146461', sea2='#75a499', gold='#ad7635';
  const ui='"PingFang SC","Microsoft YaHei",system-ui,sans-serif';
  const serif='Georgia,"Songti SC",STSong,"Noto Serif CJK SC",serif';
  const clamp=x=>Math.min(1,Math.max(0,x));
  const codeOf=x=>(String(x?.code||'').match(/\d+/g)||[]).slice(0,3);
  const cache=new Map();
  function shorten(ctx,txt,w){
    const str=String(txt).replace(/\s+/g,' ').trim();
    const key=[ctx.font,w,str].join('\n');
    if(cache.has(key))return cache.get(key);
    const chars=Array.from(str);
    let value=str;
    if(ctx.measureText(str).width>w){
      let a=0,b=chars.length;
      while(a+1<b){
        const n=(a+b)>>1;
        if(ctx.measureText(chars.slice(0,n).join('')+'…').width<=w)a=n;
        else b=n;
      }
      value=chars.slice(0,a).join('').trim()+'…';
    }
    if(cache.size>400)cache.clear();
    cache.set(key,value);
    return value;
  }

  window.inputFigure=function inputFigure(c,name,t,mini,run,kit){
    const s=run.search,r=run.rec,h=run.history;
    const q=run.input.query;
    const first=v=>v?.map.get(v.final[0]);
    const speed=(a=0,b=1)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
    function layer(alpha,draw){
      if(alpha<=0)return;
      c.save();c.globalAlpha*=alpha;draw();c.restore();
    }
    function txt(str,x,y,size,color=ink,weight=500,width=550,font=ui){
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
      c.font=weight+' '+size+'px '+font;
      c.fillText(shorten(c,str,width),x,y);
    }
    function dot(x,y,rad,color){
      if(rad<=0)return;
      c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.fillStyle=color;c.fill();
    }
    function stroke(x,y,X,Y,color=line,w=2){
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
    function block(x,y,w,H,fill,radius=7){
      c.beginPath();c.roundRect(x-w/2,y-H/2,w,H,radius);c.fillStyle=fill;c.fill();
    }
    function fork(y,Y,colors){
      [155,445].forEach((X,i)=>{
        const x=300,dy=Y-y,dc=X-x;
        const a=speed(.04,.54);
        const at=f=>[x+dc*f*f*(3-2*f),y+dy*(f**3+1.65*f*(1-f))];
        c.beginPath();c.moveTo(x,y);
        for(let k=1;k<=42;k++)c.lineTo(...at(k/42));
        c.strokeStyle=line;c.lineWidth=mini?3:2;c.stroke();
        c.beginPath();c.moveTo(x,y);
        for(let k=1;k<=42;k++)c.lineTo(...at(a*k/42));
        c.strokeStyle=colors[i];c.lineWidth=mini?5:2.6;c.stroke();
        dot(...at(a),mini?7:5,colors[i]);
      });
    }
    function indexing(){
      const item=first(s);
      if(!item)return;
      kit.pic(item.id,300,75,166);
      txt(kit.short(item),300,155,mini?40:29,ink,600,545,serif);
      fork(190,245,[rust,sea]);
      ['倒排索引','向量索引'].forEach((v,i)=>{
        const x=i?445:155,col=i?sea:rust,value=i?item.dense:item.bm25;
        const f=speed(.32+i*.08,.87+i*.09);
        txt(v,x,283,mini?39:28,col,650,257);
        txt(i?'语义相似度':'BM25F 匹配分',x,331,mini?31:22,muted,480,265);
        const end=x-105+210*clamp(value)*f;
        stroke(x-105,367,x+105,367,line,mini?7:5);
        stroke(x-105,367,end,367,col,mini?7:5);
        dot(end,367,mini?9:7,col);
        layer(.32+.68*f,()=>txt(value.toFixed(4),x,414,mini?51:37,col,600,252,serif));
      });
    }
    function vectors(){
      const item=first(r);
      if(!item)return;
      const nums=codeOf(item),vec=r.dssmVector;
      const same=r.items.find(v=>v.id!==item.id && nums.length===3 && codeOf(v).slice(0,2).join()===nums.slice(0,2).join());
      kit.pic(item.id,130,77,157);
      txt(kit.short(item),130,165,mini?35:24,ink,600,237,serif);
      const v=speed(0,.28);
      stroke(214,80,214+62*v,80,sea,3);
      layer(v,()=>{stroke(266,72,276,80,sea,3);stroke(266,88,276,80,sea,3)});
      const raw=vec?.length===64;
      const norm=raw?Math.max(1e-9,...vec.map(Math.abs)):1;
      if(raw)stroke(299,80,570,80,line,1.6);
      for(let i=0;i<64;i++){
        const p=speed(.05+i*.005,.36+i*.005);
        if(raw){
          const x=301+4.22*i,y=80-55*p*vec[i]/norm;
          stroke(x,80,x,y,vec[i]>=0?sea:sea2,2.85);
        }else{
          dot(310+16*(i%16),44+24*Math.floor(i/16),5,p>.8?sea:line);
        }
      }
      txt('64 维商品向量',431,165,mini?34:24,sea,600,282);
      stroke(24,206,576,206);
      txt('RQ-VAE 语义编码',300,247,mini?36:25,ink,600);
      if(nums.length!==3){txt('未返回编码',300,340,mini?38:27,muted);return}
      const rows=same?[item,same]:[item];
      rows.forEach((v,i)=>{
        const y=rows.length===1?353:320+i*82;
        const caption=(mini?'':i?'同组 ':'首件 ')+'#'+v.id;
        txt(caption,113,y,mini?41:26,ink,500,202,serif);
        codeOf(v).forEach((n,j)=>{
          const f=speed(.22+.1*j+.13*i,.62+.1*j+.13*i),x=264+120*j;
          block(x,y,94,64,j===2?'#efeade':light);
          layer(.18+.82*f,()=>txt(n,x,y+(1-f)*9,mini?47:35,j===2?muted:sea,600,88,serif));
        });
      });
    }
    function query(){
      if(!s)return;
      txt(q,300,56,mini?52:39,ink,650,556,serif);
      fork(104,162,[gold,rust]);
      const raw=s.tokens,expanded=s.terms;
      [raw,expanded].forEach((values,i)=>{
        const x=i?445:155,col=i?rust:gold;
        txt(i?'扩展词':'分词结果',x,206,mini?39:26,col,650,250);
        const rows=values.length>4?[...values.slice(0,3),'另 '+(values.length-3)+' 个词']:values;
        if(!rows.length){txt(i?'未扩展':'未识别',x,319,mini?36:25,muted,450,252);return}
        rows.forEach((value,j)=>{
          const f=speed(.28+j*.06+.09*i,.63+j*.06+.09*i);
          layer(.22+.78*f,()=>txt(value,x,270+48*j+8*(1-f),mini?39:29,values.length>4&&j===3?muted:ink,550,263,serif));
        });
      });
    }
    function history(){
      const active=q&&run.input.bridge;
      const n=h.length;
      if(n===0){
        txt('无历史记录',300,56,mini?46:35,ink,650,552,serif);
        fork(105,168,[sea,gold]);
        ['DSSM_Faiss','RQVAE_&_ColdExplore'].forEach((key,i)=>{
          const x=i?445:155,cnt=r.sources.find(s=>s.name===key)?.count;
          txt(i?'高分探索':'双塔检索',x,220,mini?42:30,i?gold:sea,600,252);
          layer(.2+.8*speed(.36,.94),()=>txt(cnt==null?'—':cnt+' 件',x,298,mini?56:44,ink,600,250,serif));
        });
        txt(active?'联动搜索 · '+q:'没有序列，跳过 SASRec',300,395,mini?37:25,muted,500,550);
        return;
      }
      txt(n+' 次行为 · '+new Set(h.map(v=>v.category)).size+' 个类目',300,37,mini?40:30,ink,600,552,serif);
      const cols=n>5?5:n,rows=Math.ceil(n/cols),cell=336/rows;
      for(let row=0;row<rows;row++){
        const y=cell*(row+.5)+69,dx=525/cols,start=300-dx*(cols-1)/2;
        const size=Math.min(5,n-5*row);
        const w=Math.min(dx*.96,cell*.85,175),axis=y+w*.28;
        if(size>1){
          const x2=start+dx*(size-1);
          stroke(start,axis,x2,axis,line,mini?5:2);
          stroke(start,axis,start+(x2-start)*speed(.54*row/rows,.39+.58*(row+1)/rows),axis,sea,mini?4:2.2);
        }
        for(let j=0;j<size;j++){
          const i=row*5+j,x=start+dx*j,u=speed(.55*i/n,.38+.58*i/n);
          const newest=i===n-1;
          layer(.28+.72*u,()=>{
            if(newest)dot(x,axis-w*.48,w*.51,light);
            kit.pic(h[i].id,x,axis-w*.49+(1-u)*6,w);
            dot(x,axis,mini?7:5,newest?rust:sea);
            if(rows<=2)txt((mini?'':'#')+h[i].id,x,axis+29,mini?33:23,newest?rust:muted,500,dx-4,serif);
          });
        }
      }
      txt(active?'联动搜索 · '+q:'最近一次 · '+kit.short(h[n-1]),300,425,mini?34:24,sea,560,555);
    }
    c.save();
    c.lineCap='round';
    if(name==='indexing'||name==='index')indexing();
    if(name==='vectors')vectors();
    if(name==='query')query();
    if(name==='history')history();
    c.restore();
  };
})();
