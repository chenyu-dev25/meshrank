// Feed-forward inference. History contains most recent item first.
// The weights were fitted only to Amazon review sequences, not to Meshy clicks.
(() => {
  'use strict';
  const model = {"input":["recent","maximum","mean","decayed_mean","attention","std"],"mean":[0.6550560593605042,0.681754469871521,0.6543813943862915,0.6545581221580505,0.6653479337692261,0.02287205308675766],"std":[0.05997327342629433,0.05803968384861946,0.049945518374443054,0.050852857530117035,0.05384885519742966,0.021270478144288063],"w":[[-0.25685498118400574,0.22036541998386383,0.3128097951412201,0.3537760376930237,-0.19053322076797485,-0.2947680354118347],[-0.16696834564208984,0.35394784808158875,0.1840280294418335,0.19487769901752472,0.024057503789663315,0.11454516649246216],[-0.247060626745224,0.14742839336395264,0.20046555995941162,-0.2887919545173645,-0.37382370233535767,0.15020811557769775],[-0.2864498198032379,0.15862400829792023,-0.3129928708076477,0.07957389205694199,-0.3424431085586548,0.8873290419578552],[0.31021255254745483,0.31410425901412964,0.24138346314430237,-0.23345108330249786,-0.24537600576877594,0.04713720828294754],[0.10877808183431625,0.42952948808670044,0.038321081548929214,-0.007815316319465637,-0.11031994223594666,0.4255206882953644],[-0.22426103055477142,0.03917345032095909,0.21764250099658966,0.36528706550598145,0.10851453244686127,0.1350274384021759],[0.20218120515346527,0.014819145202636719,0.0008354311576113105,-0.46969810128211975,-0.08007050305604935,0.08828283846378326],[-0.35384055972099304,-0.2474159598350525,0.34176987409591675,0.0497567243874073,-0.36029675602912903,-0.035686470568180084],[-0.10441228747367859,-0.17862193286418915,-0.2464081197977066,-0.13985729217529297,-0.038757987320423126,-0.370362251996994],[-0.08702908456325531,0.0226097721606493,0.0003135395818389952,-0.23015403747558594,-0.2070934921503067,-0.29868918657302856],[0.2906462252140045,-0.1405913084745407,-0.4094753563404083,0.5093531608581543,0.07014915347099304,0.14678658545017242]],"b":[-0.5791000127792358,-1.2420318126678467,0.6264169216156006,0.7440916895866394,-0.1467311531305313,-0.6667095422744751,-1.118851661682129,0.7105477452278137,1.3277496099472046,-0.605059802532196,1.0718451738357544,-0.4409477710723877],"v":[0.1503436267375946,0.6974425315856934,-0.2479659914970398,-0.1444287747144699,0.2227729707956314,0.37641412019729614,0.3390127718448639,-0.07625207304954529,-0.6358286142349243,0.13044463098049164,-0.22762008011341095,0.2449788749217987],"origin":-2.38216233253479};
  const sigmoid = x=>1/(1+Math.exp(-x));
  function rawFromSims(sims) {
    if (!sims.length) return null;
    const max = Math.max(...sims);
    const mean = sims.reduce((a,x)=>a+x,0)/sims.length;
    const weighted = weights=>sims.reduce((a,x,i)=>a+x*weights[i],0)/weights.reduce((a,v)=>a+v,0);
    const decay = weighted(sims.map((_,i)=>.65**i));
    const attention = weighted(sims.map(x=>Math.exp((x-max)/.08)));
    const std = Math.sqrt(sims.reduce((a,x)=>a+(x-mean)**2,0)/sims.length);
    const z = [sims[0],max,mean,decay,attention,std].map((x,i)=>(x-model.mean[i])/model.std[i]);
    const raw = model.w.reduce((a,w,i)=>a+model.v[i]*Math.tanh(w.reduce((s,v,j)=>s+v*z[j],model.b[i])),0);
    return raw;
  }

  // Similarity baselines differ between catalogs. For each request, preserve
  // the trained ranking but center scores within the local candidate catalog.
  // The score is relative to this history only, never a click probability.
  let cachedCatalog, cachedSim, index, cache;
  window.modelScore = (itemId,historyIds=[])=>{
    const {catalog,nexusData} = window;
    if (!catalog || !nexusData?.sim || !Array.isArray(historyIds)) return .5;
    const sim = nexusData.sim;
    if (cachedCatalog !== catalog || cachedSim !== sim) {
      index = new Map(catalog.map((c,i)=>[c.id,i]));
      cachedCatalog = catalog;
      cachedSim = sim;
      cache = new Map();
    }
    const id = Number(itemId);
    if (!index.has(id)) return .5;
    const history = [...new Set(historyIds.map(Number))].filter(h=>index.has(h)).slice(0,7);
    if (!history.length) return .5;
    const key = history.join(',');
    if (!cache.has(key)) {
      const logits = catalog.map((item,i)=>{
        const comparisons = history.filter(h=>h!==item.id).slice(0,6).map(h=>sim[i][index.get(h)]);
        return rawFromSims(comparisons);
      });
      const active = logits.filter(Number.isFinite);
      if (!active.length) return .5;
      const center = active.reduce((a,x)=>a+x,0)/active.length;
      const scale = Math.max(1e-6,Math.sqrt(active.reduce((a,x)=>a+(x-center)**2,0)/active.length));
      const scores = logits.map(x=>x===null ? .5 : sigmoid((x-center)/scale));
      if (cache.size>=64) cache.delete(cache.keys().next().value);
      cache.set(key,scores);
    }
    return cache.get(key)[index.get(id)];
  };
})();
