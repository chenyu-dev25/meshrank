// All decisions depend on the current query or current example history. No network in this module.
(function () {
  const words={
    龙:'dragon|dragons|wyvern|龍|飞龙|飛龍|巨龙',
    机械:'mechanical|robotic|机器|機械|机动|机械风|赛博|赛博朋克',
    中国:'chinese|中国风|中國|国风|中式|东方|中华|传统',
    猫:'cat|cats|kitten|kitty|猫咪|小猫|貓|喵星人|虎斑猫',
    骑士:'knight|knights|騎士', 剑:'sword|持剑|劍',盔甲:'armor|铠甲|披风',
    金色:'gold|golden|黄金|金',银色:'silver|银白|银',金属:'metal|steel|metallic|钢铁|钢|铁|金属感',
    机甲:'mecha|mech|robot|robots|机器人|機甲', 重型:'heavy|重装|重',做旧:'weathered|破旧|复古',
    飞翼:'flying|winged|wings|wing|飞行|双翼|翅膀|飞翔|展翅|飞|翼|有翅膀',
    可爱:'cute|萌系|萌|可愛|治愈',卡通:'cartoon|chibi|卡通风|q版',幼崽:'baby|幼年|幼|宝宝|小|宝贝',
    黑色:'black|dark|暗黑|暗|黑',蓝色:'blue|azure|蓝|蔚蓝|藍色|藍',紫色:'purple|紫',红色:'red|赤红|赤|红',
    橙色:'orange|橙|橘色|橘',棕色:'brown|棕',冰:'ice|icy|冰霜|寒冰|冰雪',火焰:'fire|fiery|火|焰|烈焰',
    科幻:'sci-fi|scifi|未来',奇幻:'fantasy|魔幻|西方|西式',打印:'3d printing|print|printable|printed|3d打印|一体打印',
    关节:'articulated|jointed|joints|活动|可动|分节|可摆动|能动|關節',手办:'figurine|雕像',
    星空:'starry|cosmic|stars|星星|星云',盘绕:'coiled|盘|盘旋',石雕:'stone|石头|石',浮雕:'relief',
    睡眠:'sleeping|nap|睡觉|睡|打盹',云:'cloud|clouds|云朵|云上',水晶:'crystal|晶体|晶'
  };
  const aliases=new Map();
  Object.entries(words).forEach(([t,v])=>[t,...v.split('|')].forEach(k=>aliases.set(k,t)));
  aliases.set('飞龙','飞翼 龙');aliases.set('飛龍','飞翼 龙');
  const lex=[...aliases.keys()].sort((a,b)=>b.length-a.length);
  const english=t=>words[t]?.split('|')[0] || t;
  const byId=id=>catalog.find(x=>x.id===id);
  function parse(raw,explain=false){
    const original=raw.normalize('NFKC').toLowerCase().trim();
    // Expose discarded Chinese text only to the UI. Keep the service comparison unchanged.
    const omitted=[];
    const str=original.replace(/恐龙|猫头鹰|熊猫|小狗|小鸟|小兔|小鱼|小马|小孩|小熊|小猪|小狐狸/g,word=>{
      if(explain)omitted.push(word);
      return ' ';
    }).replaceAll('q版','卡通').replaceAll('sci-fi','scifi').replace(/[.!,?@#&/_-]/g,' ');
    const tokens=[], extra=[];
    let len=0,skipped='';
    while(len<str.length) {
      const tail=str.slice(len);
      const key=lex.find(k=>tail.startsWith(k)&&!(/[a-z]$/.test(k)&&/^[a-z]/.test(tail.slice(k.length))));
      if(key) {
        if(explain)skipped+=' ';
        tokens.push(...aliases.get(key).split(' '));
        len+=key.length;
      } else {
        const w=tail.match(/^[a-z0-9._-]+/i)?.[0];
        if(explain)skipped+=/\p{Script=Han}/u.test(tail[0])?tail[0]:' ';
        if(w && !['3d','a','the','with','and','on','an','of','model','models','in'].includes(w))extra.push(w);
        len+=w?.length||1;
      }
    }
    const exact=catalog.find(x=>[x.title,x.name,x.author].some(s=>s.toLowerCase()===original));
    
    const terms=[...new Set(tokens)];
    const phrase=[...terms.map(english),...extra].join(' ').trim() || exact?.title || '';
    const parsed={terms,extra,phrase,exact};
    if(explain){
      const gaps=skipped.split(/\s+/).map(s=>s.replace(/^的+|的+$/g,'')).filter(Boolean);
      parsed.omitted=exact?[]:[...new Set([...omitted,...gaps])];
    }
    return parsed;
  }
  const coverage=t=>catalog.filter(x=>x.tags.includes(t)).length;
  const idf=t=>Math.log((catalog.length+1)/(coverage(t)+.5));
  const average=catalog.reduce((n,x)=>n+x.tags.length,0)/catalog.length;
  const normalize=(rows,f)=>{const peak=Math.max(0,...rows.map(f));return x=>peak?f(x)/peak:0};
  const sort=rows=>rows.sort((a,b)=>b.score-a.score||a.id-b.id);
  function search(raw, supplied) {
    const {terms,extra,phrase,exact}=parse(raw);
    const scores=supplied||nexusData.dense[phrase];
    let pool=catalog.map((x,i)=>{
      const match=terms.filter(t=>x.tags.includes(t));
      const prefix=x.title.toLowerCase().split(/[^a-z0-9]+/);
      const more=extra.filter(t=>prefix.includes(t)||x.author.toLowerCase()===t);
      const bm=match.reduce((s,t)=>s+idf(t),0)*2.2/(1+1.2*(.25+.75*x.tags.length/average))+more.length;
      return {...x,match:[...match,...more],bm,cos:scores?.[i]??0};
    }).filter(x=>x.match.length||x.id===exact?.id);
    const noun=terms.filter(t=>t==='龙'||t==='猫');
    if(noun.length)pool=pool.filter(x=>noun.some(t=>x.match.includes(t)));
    const lexical=normalize(pool,x=>x.bm);
    const floor=Math.min(...pool.map(x=>x.cos)),range=Math.max(...pool.map(x=>x.cos))-floor;
    pool.forEach(x=>{
      x.lex=lexical(x);
      x.sem=range?(x.cos-floor)/range:0;
      x.score=(range?.68*x.lex+.32*x.sem:x.lex)+(x.id===exact?.id ? 1 : 0);
    });
    return sort(pool);
  }
  const start=[1,13,6];
  const similarity=(id,h)=>nexusData.sim[catalog.indexOf(byId(id))][catalog.indexOf(byId(h))];
  const clean=ids=>[...new Set(ids.map(Number))].filter(byId).slice(0,6);
  function recommend(ids,model=true){
    const history=clean(ids);
    if(!history.length)return start.map((id,i)=>({...byId(id),score:1-i/catalog.length,match:[],ml:0,tag:0,cold:true}));
    const pool=catalog.filter(x=>!history.includes(x.id)).map(x=>{
      const links=history.map((id,i)=>{
        const other=byId(id);
        const match=x.tags.filter(t=>other.tags.includes(t));
        const v=match.length/Math.sqrt(other.tags.length*x.tags.length);
        return {id,match,v,w:.55**i};
      });
      const tag=links.reduce((sum,a)=>sum+a.v*a.w,0)/links.reduce((sum,a)=>sum+a.w,0);
      const ml=modelScore(x.id,history);
      const match=[...new Set(links.flatMap(a=>a.match))];
      return {...x,tag,ml,match,links,score:model?.6*tag+.4*ml:tag};
    });
    return sort(pool);
  }
  function combined(raw,ids,personal=.36) {
    ids=clean(ids);
    const rows=search(raw),rec=recommend(ids);
    if(parse(raw).exact)return rows;
    const norm=normalize(rows,x=>x.score);
    return sort(rows.map(x=>{
      const rs=rec.find(y=>y.id===x.id);
      const a=norm(x), b=rs?.score||0;
      return {...x,a,b,score:ids.length?a*(1-personal)+b*personal:a};
    }));
  }
  window.engine={parse,search,recommend,combined,words,byId,english,coverage,idf,similarity};
})();
