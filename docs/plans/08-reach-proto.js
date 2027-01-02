const PASS=['PerTickBase','PerTickProd','PerTickAutoprod','PerTickCon'];
const INF=Infinity,GROW=Math.log(1.5);
function compile(W){
  const names=Object.keys(W.res),R=Object.fromEntries(names.map((n,i)=>[n,i]));
  const list=Object.values(W.acts),A=Object.fromEntries(list.map((a,i)=>[a.id,i]));
  const res=names.map(n=>{const r=W.res[n],y=r.year||r;return{n,stock:r.stock,cap:r.cap,base:y.base,w:r.job&&y.perWorker>0?y.perWorker:0,ways:[],raisers:[],med:[]}});
  const acts=list.map((a,i)=>({i,id:a.id,a,done:a.done,open:a.open&&!a.done,rep:a.repeat,have:a.done||(a.kind!=='x'&&a.have>0),
    price:a.prices.filter(p=>p.val>0).map(p=>({r:R[p.name],v:p.val,g:p.grow})),
    needs:(a.needs||[]).map(c=>!c?null:c.any?{any:c.any.map(x=>A[x]).filter(x=>x!==undefined)}:c.res?{r:R[c.res],q:c.min}:{cap:R[c.cap],q:c.over*(1+1e-9)+1e-6}),
    gain:[],mult:[],cheap:a.lifts?Object.entries(a.lifts.prices).map(([id,f])=>[A[id],f]):[]}));
  for(const c of acts){const a=c.a;if(!c.price.every(p=>p.r!==undefined)){c.bad=true;continue}
    if(!c.done){const real=(a.lifts&&a.lifts.gains)||{};
      for(const [k,v] of Object.entries(a.effects)){ if(k.endsWith('Max')){const n=k.slice(0,-3);const r=R[n];if(r!==undefined){const g=n in real?real[n]:(a.lifts&&a.lifts.caps[n]?0:v);if(g>0)c.gain.push([r,g])}}
        for(const t of PASS)if(v>0&&k.endsWith(t)){const r=R[k.slice(0,-t.length)];if(r!==undefined)res[r].ways.push({a:c.i,kind:'eff',v})}}
      if(a.lifts)for(const [n,f] of Object.entries(a.lifts.caps))c.mult.push([R[n],f]);
      for(const [r] of c.gain)res[r].raisers.push(c.i);
      for(const [r] of c.mult)if(!c.gain.some(g=>g[0]===r))res[r].raisers.push(c.i);
      for(const [n,g] of Object.entries(a.gives||{}))if(R[n]!==undefined&&g.perWorker>0)res[R[n]].ways.push({a:c.i,kind:'job',v:g.perWorker});
      for(const p of c.price)res[p.r].med.push(p.v);
    }
    for(const [n,q] of Object.entries(a.makes||{}))if(q>0&&R[n]!==undefined)res[R[n]].ways.push({a:c.i,kind:'make',v:q});
  }
  for(const r of res){r.med.sort((a,b)=>a-b);r.q=Math.max(1,r.med[r.med.length>>1]||1)}
  return{res,acts,free:W.free,R,A};
}
// phase A
function values(C){
  const {res,acts,free}=C,nr=res.length,na=acts.length;
  const tau=new Float64Array(nr).fill(INF),setup=new Float64Array(nr).fill(INF),way=new Array(nr).fill(null),kap=new Float64Array(nr).fill(INF);
  const O=new Float64Array(na).fill(INF),D=new Float64Array(na).fill(INF);
  res.forEach((r,i)=>{const p=Math.max(0,r.base)+free*r.w;if(p>0){tau[i]=1/p;setup[i]=0;}if(r.cap===INF)kap[i]=0});
  acts.forEach((a,i)=>{if(a.open)O[i]=0;if(a.done)O[i]=D[i]=0});
  const get=(r,q)=>{const s=Math.max(0,q-res[r].stock);return s>0?setup[r]+s*tau[r]:0};
  const room=(r,v)=>v>res[r].cap?(v-res[r].cap)*kap[r]:0;
  let round=0,ch=true;
  for(;ch&&round<60;round++){ch=false;
    for(const a of acts){if(a.done||a.bad)continue;const i=a.i;
      if(!a.open&&a.needs.length){let o=0;for(const c of a.needs){if(!c){o=INF;break}
        if(c.any){let m=INF;for(const x of c.any){const v=acts[x].have?0:D[x];if(v<m)m=v}o+=m}
        else if(c.cap!==undefined)o+=room(c.cap,c.q);else o+=get(c.r,c.q);if(o===INF)break}
        if(o<O[i]*0.99){O[i]=o;ch=true}}
      if(O[i]===INF)continue;
      let d=O[i];for(const p of a.price)d+=get(p.r,p.v)+room(p.r,p.v);
      if(d<D[i]*0.99){D[i]=d;ch=true}
      if(d<INF){let pay=d;
        for(const [r,g] of a.gain){const k=pay/g;if(k<kap[r]*0.99){kap[r]=k;ch=true}}
        for(const [r,f] of a.mult){const k=pay/(res[r].cap*(f-1));if(k<kap[r]*0.99){kap[r]=k;ch=true}}}
    }
    for(let r=0;r<nr;r++)for(const w of res[r].ways){const a=acts[w.a];let t,s;
      if(w.kind==='make'){if(O[w.a]===INF)continue;t=0;s=O[w.a];for(const p of a.price){t+=p.v*tau[p.r]/w.v;s+=setup[p.r]+room(p.r,p.v)}}
      else{s=D[w.a];t=w.kind==='job'?1/(Math.max(0,res[r].base)+free*w.v):1/Math.max(1e-300,(Math.max(0,res[r].base)+free*res[r].w+w.v));if(w.kind==='eff'&&res[r].base+w.v<=0&&!res[r].w)continue}
      if(!(s+t<INF))continue;const q=res[r].q;
      if(s+t*q<(setup[r]+tau[r]*q)*0.99){tau[r]=t;setup[r]=s;way[r]=w;ch=true}}
  }
  return{tau,setup,way,kap,O,D,round};
}
function plan(C,V,goal,pre){
  const {res,acts,free}=C,{tau,setup,way,kap,O,D}=V;
  let st={left:Float64Array.from(res,r=>r.stock),caps:Float64Array.from(res,r=>r.cap),units:new Uint16Array(acts.length),opened:Uint8Array.from(acts,a=>a.open||a.done?1:0),
    cv:new Float64Array(acts.length).fill(1),cg:new Float64Array(acts.length).fill(1),ready:new Uint8Array(res.length),base:Float64Array.from(res,r=>r.base),w:Float64Array.from(res,r=>r.w),t:0,n:0};
  const steps=[];const hot=new Uint8Array(res.length),busy=new Uint8Array(acts.length);let work=0;const stat={fail:0,buys:0};
  const save=()=>({left:st.left.slice(),caps:st.caps.slice(),units:st.units.slice(),opened:st.opened.slice(),cv:st.cv.slice(),cg:st.cg.slice(),ready:st.ready.slice(),base:st.base.slice(),w:st.w.slice(),t:st.t,n:steps.length});
  const attempt=f=>{const s=save();if(f())return true;stat.fail++;st=s;steps.length=s.n;return false};
  function price(a,n,out){const u=st.units[a.i],v=st.cv[a.i],c=st.cg[a.i];for(const p of a.price){const g=p.g===1?1:p.g*c,f=p.v*v*(u?Math.pow(g,u):1);out.push(p.r,g===1?f*n:f*(Math.pow(g,n)-1)/(g-1),n>1?f*Math.pow(g,n-1):f)}return out}
  const chunk=(a,max)=>{if(!a.rep)return 1;let g=1;for(const p of a.price)if(p.g>g)g=p.g;g*=st.cg[a.i];return Math.max(1,Math.min(Math.ceil(max),g>1.0001?Math.floor(GROW/Math.log(g)):1e9))};
  function est(a,n,lvl=2){let t=st.opened[a.i]?0:O[a.i];const b=price(a,n,[]);for(let k=0;k<b.length;k+=3){const r=b[k];const s=Math.max(0,b[k+1]-st.left[r]);if(s>0)t+=(st.ready[r]?0:setup[r])+s*tau[r];if(b[k+2]>st.caps[r]){if(hot[r])return INF;t+=climbCost(r,b[k+2],lvl)}if(t===INF)return INF}return t}
  // whole cost of taking a cap from here to v with one kind of raiser, growth included
  function climbCost(r,v,lvl){if(!lvl)return (v-st.caps[r])*kap[r];hot[r]=1;let m=INF;const miss=v-st.caps[r];
    for(const i of res[r].raisers){const a=acts[i];if(a.bad||busy[i]||O[i]===INF||(!a.rep&&st.units[i]))continue;let g=0,f=0;for(const x of a.gain)if(x[0]===r)g=x[1];for(const x of a.mult)if(x[0]===r)f=st.caps[r]*(x[1]-1);
      g=g||f;if(!(g>0))continue;const n=a.rep?Math.ceil(miss/g):1;const c=est(a,Math.min(n,400),lvl-1)*Math.max(1,a.rep?1:miss/g);if(c<m)m=c}
    hot[r]=0;return m}
  function open(i){const a=acts[i];if(st.opened[i])return true;if(busy[i]||O[i]===INF)return false;busy[i]=1;let ok=true;
    for(const c of a.needs){if(c.any){if(c.any.some(x=>acts[x].have||st.units[x]))continue;
        const o=c.any.filter(x=>D[x]<INF&&!busy[x]).sort((x,y)=>D[x]-D[y]);ok=o.some(x=>attempt(()=>buy(acts[x],1)))}
      else if(c.cap!==undefined)ok=rise(c.cap,c.q);
      else if(res[c.r].stock<c.q)ok=pay([c.r,c.q-0,0],null,1);
      if(!ok)break}
    busy[i]=0;if(ok)st.opened[i]=1;return ok}
  function rise(r,v){if(st.caps[r]>=v)return true;if(hot[r])return false;hot[r]=1;let ok=true;const dead=new Set();
    while(st.caps[r]<v){if(++work>4000){ok=false;break}
      let best=null,bs=INF,bn=0;
      for(const i of res[r].raisers){const a=acts[i];if(dead.has(i)||busy[i]||a.bad||(!a.rep&&st.units[i])||O[i]===INF)continue;
        let g=0;for(const x of a.gain)if(x[0]===r)g=x[1]*(st.mul?1:1);for(const x of a.mult)if(x[0]===r)g=st.caps[r]*(x[1]-1);if(!(g>0))continue;
        const n=chunk(a,(v-st.caps[r])/g),s=est(a,n)/(Math.min(n*g,v-st.caps[r]));if(s<bs){bs=s;best=a;bn=n}}
      if(!best){ok=false;break}
      if(!attempt(()=>buy(best,bn))&&!(bn>1&&attempt(()=>buy(best,1))))dead.add(best.i)}
    hot[r]=0;return ok}
  function ticks(d){let lo=0;const q=[];for(const [r,x] of d){const b=st.base[r],w=st.w[r];if(w>0)q.push([x,b,w]);else if(b>0)lo=Math.max(lo,x/b);else return INF}
    // kittens needed(t) is decreasing convex: drop who is covered by base
    let act=q,t=0;for(;;){let a=0,b=free;for(const [x,bb,w] of act){a+=x/w;b+=bb/w}t=act.length?(b>0?a/b:INF):0;if(t===INF)return INF;const nx=act.filter(([x,bb])=>x/Math.max(t,lo)>bb);if(nx.length===act.length)break;act=nx}
    return Math.max(t,lo)}
  function ready(r){if(st.ready[r])return true;const w=way[r];if(w){const a=acts[w.a];if(busy[w.a]&&!st.units[w.a])return false;
      if(w.kind==='make'){if(!open(w.a))return false;for(const p of a.price)if(p.v>st.caps[p.r]&&!rise(p.r,p.v))return false}
      else{if(!st.units[w.a]&&!buy(a,1))return false;if(w.kind==='job')st.w[r]=w.v;else st.base[r]+=w.v}}
    else if(tau[r]===INF)return false;st.ready[r]=1;return true}
  function need(r,q,d,use,depth){const take=Math.min(st.left[r],q);st.left[r]-=take;q-=take;if(q<=1e-9)return true;if(depth>12||!ready(r))return false;
    const w=way[r];if(w&&w.kind==='make'){const a=acts[w.a],n=q/w.v;for(const p of a.price)if(!need(p.r,p.v*n,d,use,depth+1))return false;use.add(w.a);return true}
    d.set(r,(d.get(r)||0)+q);return true}
  function pay(b,a,n){const d=new Map(),use=new Set();for(let k=0;k<b.length;k+=3)if(!need(b[k],b[k+1],d,use,0))return false;
    const t=ticks(d);if(t===INF)return false;for(const u of use)steps.push([u,1,0,1]);
    st.t+=t;if(a){steps.push([a.i,n,t])}return true}
  function buy(a,n){stat.buys++;if(busy[a.i])return false;if(!open(a.i))return false;if(!a.rep&&st.units[a.i])return true;busy[a.i]=1;
    const u=st.units[a.i],b=price(a,n,[]);let ok=true;
    for(let k=0;k<b.length&&ok;k+=3)ok=rise(b[k],b[k+2]);
    ok=ok&&pay(b,a,n);busy[a.i]=0;if(!ok)return false;
    st.units[a.i]=u+n;
    for(const [r,g] of a.gain)st.caps[r]+=g*n*(st.caps.m?1:1);for(const [r,f] of a.mult)st.caps[r]*=f;
    for(const [x,f] of a.cheap){st.cv[x]*=f.val;st.cg[x]*=f.grow}return true}
  for(const i of pre)if(!buy(acts[i],1))return null;
  let have=goal.have;const dead=new Set();
  while(have<goal.value){let best=null,bs=INF,bn=1;if(++work>4000)return null;
    for(const m of goal.makers){const a=acts[m.i];if(dead.has(m.i)||(!a.rep&&st.units[m.i])||O[m.i]===INF)continue;const n=chunk(a,(goal.value-have)/m.g),s=est(a,n)/(n*m.g);if(s<bs){bs=s;best=m;bn=n}}
    if(!best)return null;
    if(attempt(()=>buy(acts[best.i],bn)))have+=best.g*bn;else if(bn>1&&attempt(()=>buy(acts[best.i],1)))have+=best.g;else dead.add(best.i)}
  return{t:st.t,steps,stat,work};
}
function reach(W,g){const C=compile(W),V=values(C);
  const makers=C.acts.filter(a=>!a.done&&a.a.effects[g.effect]>0).map(a=>({i:a.i,g:a.a.effects[g.effect]}));
  const goal={have:W[g.effect]||0,value:g.value,makers};let best=plan(C,V,goal,[]),runs=1;
  let cur=[];
  for(const a of C.acts)if(!a.done&&V.D[a.i]<INF&&a.cheap.some(c=>makers.some(m=>m.i===c[0]))){runs++;const p=plan(C,V,goal,cur.concat(a.i));if(p&&(!best||p.t<best.t)){best=p;cur=cur.concat(a.i)}}
  return{best,runs,V,C,cur}}
module.exports={reach,compile,values,plan};
if(require.main===module){const fs=require('fs');const load=f=>JSON.parse(fs.readFileSync(__dirname+'/w/'+f),(k,v)=>v==='INF'?INF:v);
const G={g00:130,r1:130,r2:170,r3:220};let sum=0,k=0;
for(const f of fs.readdirSync(__dirname+'/w')){const W=load(f),g={effect:'maxKittens',value:G[f.split('_')[0]]};
  const T=()=>Number(process.hrtime.bigint())/1e6;const c=T();let r=reach(W,g);const cold=T()-c;let t=T();for(let i=0;i<5;i++)r=reach(W,g);const ms=(T()-t)/5;sum+=ms;k++;
  t=T();for(let i=0;i<5;i++)values(compile(W));const pa=(T()-t)/5;
  const b=r.best;console.log(f,b?(b.t/4000).toFixed(1)+'y '+b.steps.length+' steps buys '+b.stat.buys+' fails '+b.stat.fail+' work '+b.work:'NONE','runs',r.runs,'pre',r.cur.map(i=>r.C.acts[i].id).join(),'ms',ms.toFixed(1),'cold',cold.toFixed(1),'phaseA',pa.toFixed(2),'rounds',r.V.round);
  if(process.argv[2]===f&&b){console.log(b.steps.map(s=>(s[3]?'~':'')+r.C.acts[s[0]].id+(s[1]>1?'*'+s[1]:'')+(s[2]?'('+(s[2]/4000).toFixed(2)+')':'')).join(' '))}}
console.log('mean',sum/k)}
