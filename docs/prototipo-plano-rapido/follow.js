// Throwaway follower: plays the REAL core through the game's own buttons, following an ordered purchase plan.
// node follow.js SEED PLAN MAXYEARS WINDOW
const fs=require('fs');const CORE='D:/claude-projects/kittens-auto-v2/tools/core/';
const seed=+process.argv[2],planF=process.argv[3],maxY=+(process.argv[4]||60),WIN=+(process.argv[5]||12);
const write=s=>fs.writeSync(1,s);console.log=console.info=console.warn=()=>{};const errs={};console.error=(...a)=>{const k=String(a[0]).slice(0,120);errs[k]=(errs[k]||0)+1;};
process.env.KG_FAST_CORE='1';
(async()=>{
const {boot}=require(CORE+'l2'),cap=require(CORE+'l5cap');
const {game,load}=boot();Math.random=cap.rng(seed);load('-');cap.settleLoad(game);cap.installDom(game);game.checkEldermass();game.save=()=>{};
const integ=require(CORE+'integrate').createIntegrator(game);const N=com.nuclearunicorn.game.ui,bld=game.bld,ws=game.workshop,sci=game.science,vil=game.village,E=n=>game.getEffect(n);
const R=n=>game.resPool.get(n);const plan=fs.readFileSync(planF,'utf8').split('\n').filter(Boolean).map(l=>{const [a,n]=l.split(' ');return{k:a[0],n:a.slice(2),c:+n};});
const ldr=(e,l)=>game.getLimitedDR(e,l);
const buyWith=(C,m)=>{const c=new C(game);const model=c.fetchModel(m);return !!c.buyItem(model,m.name==='pol'?{boughtByQueue:true}:{}).itemBought;};
const T={};for(const t of sci.techs)T[t.name]=t;const P={};for(const t of sci.policies)P[t.name]=t;const U={};for(const t of ws.upgrades)U[t.name]=t;const RU={};for(const t of game.religion.religionUpgrades)RU[t.name]=t;
const cr=n=>1+game.getResCraftRatio(n);
const done=x=>x.k==='t'?T[x.n].researched:x.k==='p'?P[x.n].researched:x.k==='u'?U[x.n].researched:x.k==='r'?RU[x.n].val>0:false;
const open=x=>{switch(x.k){case'b':{const m=bld.get(x.n);return m.unlocked||(m.unlockable===true||m.defaultUnlockable===true)&&true;}case't':return T[x.n].unlocked&&!T[x.n].researched;case'u':return U[x.n].unlocked&&!U[x.n].researched;case'p':return P[x.n].unlocked&&!P[x.n].blocked&&!P[x.n].researched;case'r':return game.religion.faith>=RU[x.n].faith&&!RU[x.n].val;case'x':return ws.getCraft(x.n).unlocked;}};
const religCtl=new N.ReligionBtnController(game);
const prices=x=>{switch(x.k){case'b':return bld.getPrices(x.n);case't':return T[x.n].prices;case'u':return U[x.n].prices;case'p':return P[x.n].prices;case'r':return RU[x.n].prices;case'x':return ws.getCraftPrice(ws.getCraft(x.n));}};
const buy=x=>{switch(x.k){case'b':{const meta=bld.get(x.n);const C=meta.stages?classes.ui.btn.StagingBldBtnController:classes.ui.btn.BuildingBtnModernController;return buyWith(C,{key:x.n,name:meta.label||x.n,building:x.n});}
 case't':return buyWith(N.TechButtonController,{id:x.n});case'u':return buyWith(N.UpgradeButtonController,{id:x.n});case'p':{const c=new classes.ui.PolicyBtnController(game);return !!c.buyItem(c.fetchModel({id:x.n}),{boughtByQueue:true}).itemBought;}
 case'r':return buyWith(N.ReligionBtnController,{id:x.n});case'x':{const b=R(x.n).value;ws.craft(x.n,1);const g=R(x.n).value-b;if(g>0)credit[x.n]=(credit[x.n]||0)+g-1;return g>0;}}};
const CRAFTS=new Set(['beam','slab','plate','steel','concrate','gear','alloy','scaffold','ship','parchment','manuscript','compedium','blueprint','megalith','plastic']);
const lim=n=>{const r=R(n);return r.maxValue>0?r.maxValue:Infinity;};
// test rule (env RELAX=factor): a waiting entry only holds what would not be produced again before it can be bought
const RELAX=+(process.env.RELAX??.5);
function relax(stk,s2,n2){let wait=0;for(const z in n2){const r=game.getResourcePerTick(z,true);if(!(r>0))return;wait=Math.max(wait,n2[z]/r);}
 for(const z in s2){if(z==='catnip'||CRAFTS.has(z))continue;const used=(stk[z]===undefined?R(z).value:stk[z])-s2[z];const r=game.getResourcePerTick(z,true);if(used>0&&r>0)s2[z]+=Math.min(used,RELAX*r*wait);}}
function expand(q,amt,stk,need){const have=stk[q]===undefined?R(q).value:stk[q];const u=Math.min(have,amt);stk[q]=have-u;amt-=u;if(amt<=1e-9)return true;
 if(!CRAFTS.has(q)){need[q]=(need[q]||0)+amt;return true;}const c=ws.getCraft(q);if(!c.unlocked)return q==='blueprint'?(need[q]=(need[q]||0)+amt,true):false;const n=Math.ceil(amt/cr(q)-1e-9);let ok=true;for(const p of ws.getCraftPrice(c)){if(lim(p.name)<p.val)ok=false;ok=expand(p.name,p.val*n,stk,need)&&ok;}return ok;}
function craftFor(q,amt){const h=R(q).value;if(h>=amt||!CRAFTS.has(q))return;const c=ws.getCraft(q);if(!c.unlocked)return;const n=Math.ceil((amt-h)/cr(q)-1e-9);const pr=ws.getCraftPrice(c);for(const p of pr)craftFor(p.name,p.val*n);let m=n;for(const p of pr)m=Math.min(m,Math.floor(R(p.name).value/p.val+1e-9));if(m>0)ws.craft(q,m);}
const credit={};let head=0,t=0,lastJobs=0,lastHouse=0;const log=[];let trades=0,ironStart=0;const stat={hunts:0,late:0};
function food(){const k=vil.getKittens();const f0=vil.getJob('farmer');const s=game.calendar.season,w=game.calendar.weather;const seas=[1.5,1,1,.25];const wm=w==='warm'?.15:w==='cold'?-.15:0;
 const cr_=(1+E('catnipRatio'));const base=E('catnipPerTickBase')*cr_*(1+E('catnipGlobalRatio')||1);const perF=(vil.happiness)*(1+E('catnipJobRatio'))*cr_*1;const now=game.getResourcePerTick('catnip',true);
 const cons=Math.max(0,base*(seas[s]+wm)+perF*f0.value-now);return{k,base,perF,cons,s,wm,seas,left:(100-game.calendar.day)*10,f:f0.value};}
function farmers(F,k,consk){const C=R('catnip').maxValue;const st=R('catnip').value;for(let f=0;f<=k;f++){let x=st,ok=true;let s=F.s;for(let i=0;i<6;i++){const m=i===0?F.seas[s]+F.wm:F.seas[s]-(game.calendar.year>2?.15:0);const len=i===0?F.left:1000;x=Math.min(C,x+(F.base*m+F.perF*f-consk)*len);if(x<Math.min(C*.03,300)+consk*20){ok=false;break;}s=(s+1)%4;}if(ok)return f;}return k+1;}
let dbgWin=null;const perK=F=>F.k?Math.max(F.cons/F.k,.8*(1+E('catnipDemandRatio'))):.85;
function reserve(F,kk){const c=perK(F)*kk;const f=vil.getJob('farmer').unlocked?Math.ceil(kk*.35):0;let cum=0,worst=0,s=F.s;for(let i=0;i<4;i++){const m=i===0?F.seas[s]+F.wm:F.seas[s]-(game.calendar.year>2?.15:0);cum+=(F.base*m+F.perF*f-c)*(i===0?F.left:1000);worst=Math.min(worst,cum);s=(s+1)%4;}return -worst+c*40+(kk?100:0);}
function cycle(){
 if(game.calendar.observeRemainingTime>0)game.calendar.observeHandler();
 const k=vil.getKittens(),mk=vil.maxKittens;const cat=R('catnip');
 if(!k&&!mk&&cat.value<cat.maxValue){const g=new classes.game.ui.GatherCatnipButtonController(game);for(let i=0;i<10;i++)g.buyItem(null,{});}
 const F=food();let bought=0;let need,target,win;const foodRes=mk?Math.min(cat.maxValue*.95,reserve(F,mk)):0;
 for(let guard=0;guard<200;guard++){let again=false;need={};const stk={};stk.catnip=Math.max(0,cat.value-foodRes);target=null;win=[];
  while(head<plan.length&&(plan[head].c<=0||done(plan[head])))head++;
  for(let p=head;p<plan.length&&win.length<WIN;p++){const x=plan[p];if(x.k==='x'&&x.c>0&&credit[x.n]>=1){credit[x.n]--;x.c--;}if(x.c<=0||done(x)||!open(x))continue;if(x.k!=='b'&&win.filter(y=>y.k===x.k&&y.n===x.n).length>=(x.k==='x'?2:1))continue;const pr=prices(x);if(pr.some(q=>q.val>lim(q.name)))continue;
   const house=x.n==='hut'||x.n==='logHouse'||x.n==='mansion';
   if(house){const add=x.n==='hut'?2:1;const kk=Math.max(mk,k)+add;const per=k?Math.max(F.cons/k,.85*(1+E('catnipDemandRatio'))*Math.max(1,vil.happiness)):.85;const f=farmers(F,kk,per*kk);if(f>(vil.getJob('farmer').unlocked?Math.max(1,kk*.4):0)){win.push(x);continue;}}
   const s2=Object.assign({},stk),n2={};let ok=true;for(const q of pr)ok=expand(q.name,q.val,s2,n2)&&ok;if(!ok)continue;
   if(n2.titanium&&R('ship').value<1&&ws.getCraft('ship').unlocked&&x.n!=='ship'){ok=expand('ship',1,s2,n2);}
   win.push(x);if(!Object.keys(n2).length){for(const q of pr)craftFor(q.name,q.val);if(buy(x)){x.c--;log.push([t,x.k+':'+x.n]);bought++;again=true;break;}continue;}
   if(RELAX)relax(stk,s2,n2);Object.assign(stk,s2);const w=target?.25:1;for(const z in n2)need[z]=(need[z]||0)+n2[z]*w;if(!target)target=x;}
  if(!again)break;}
 dbgWin=()=>'target '+(target&&target.n)+' need '+JSON.stringify(need)+' win '+win.map(x=>x.n).join(',')+' foodRes '+foodRes;
 if(target)for(const q of prices(target)){craftFor(q.name,q.val);if(need.titanium&&R('ship').value<1)craftFor('ship',1);}
 for(const x of win){if(x===target)continue;for(const q of prices(x)){if(!CRAFTS.has(q.name)||R(q.name).value>=q.val)continue;const c=ws.getCraft(q.name);if(!c.unlocked)continue;
   const full=n=>R(n).value>=.97*lim(n);const chain=n=>CRAFTS.has(n)?(ws.getCraft(n).unlocked&&ws.getCraftPrice(ws.getCraft(n)).some(p=>chain(p.name))):full(n);let go=chain(q.name);if(q.name==='compedium'&&full('culture'))go=true;if(q.name==='ship'&&(full('wood')||full('iron')))go=true;if(go)craftFor(q.name,q.val);}}
 // recompute what is still missing after crafting
 need={};{const stk={catnip:Math.max(0,cat.value-foodRes)};let first=true;for(const x of win){const n2={};for(const q of prices(x))expand(q.name,q.val,stk,n2);if(n2.titanium&&R('ship').value<1&&ws.getCraft('ship').unlocked)expand('ship',1,stk,n2);if(Object.keys(n2).length){for(const z in n2)need[z]=(need[z]||0)+n2[z]*(first?1:.25);first=false;}}}
 for(const z of['catnip','wood','minerals','science','coal','iron','gold','titanium'])if(need[z]&&R(z).value>=lim(z)*.9999)need[z]=0;
 // refine
 if(need.wood>0&&(k<12||cat.value>.97*cat.maxValue)){const keep=Math.max(foodRes,k?.55*cat.maxValue:0);const pr=U.advancedRefinement.researched?50:100;const n=Math.min(Math.ceil(need.wood/cr('wood')),Math.floor((cat.value-keep)/pr),1000);if(n>0&&(k>0||cat.value>600||true)){const C=new classes.game.ui.RefineCatnipButtonController(game);for(let i=0;i<Math.min(n,60);i++)if(!C.buyItem(C.fetchModel({name:'refine',prices:[{name:'catnip',val:pr}],handler:()=>bld.refineCatnip()}),{}).itemBought)break;}}
 // religion
 const fa=R('faith');if(fa.maxValue&&T.theology.researched&&fa.value>=.98*fa.maxValue&&!win.some(x=>x.k==='r'))game.religion.praise();
 // trade and hunt
 const man=R('manpower');let holdMan=false;const zeb=game.diplomacy.get('zebras');
 const hr=E('hunterRatio'),furU=40+32.5*hr,ivU=(.45+.02*hr)*(25+20*hr);const catCost=50-E('tradeCatpowerDiscount'),goldCost=15-E('tradeGoldDiscount');
 if(game.calendar.year>=20&&man.maxValue>=1000&&T.currency.researched&&!zeb.unlocked&&(R('ship').value>=1||!game.diplomacy.get('lizards').unlocked)){holdMan=true;if(man.value>=1000){const c=new classes.trade.ui.SendExplorersButtonController(game);c.buyItem(c.fetchModel({name:'explore',prices:[{name:'manpower',val:1000}]}),{});}}
 let tradesWanted=0;if(zeb.unlocked&&(need.titanium>0||need.spice>0)){const sh=R('ship').value;const ch=Math.min(1,.15+.0035*sh);const per=ch*(1.5+.03*sh);tradesWanted=need.titanium>0?need.titanium/per:need.spice/17.5;need.gold=(need.gold||0)+Math.max(0,tradesWanted*goldCost-R('gold').value);
  let n=Math.min(Math.ceil(tradesWanted),Math.floor(man.value/catCost),Math.floor(R('gold').value/goldCost));if(n>0){craftFor('slab',50*n);n=Math.min(n,Math.floor(R('slab').value/50));if(n>0&&game.diplomacy.hasMultipleResources(zeb,n)){game.diplomacy.tradeMultiple(zeb,n);trades+=n;}}
  if(man.value<man.maxValue*.9)holdMan=true;}
 let manNeed=(need.manpower||0)+tradesWanted*catCost;let huntNeed=0;if(need.furs>0)huntNeed=need.furs/furU*100;if(need.ivory>0)huntNeed=Math.max(huntNeed,need.ivory/ivU*100);manNeed+=huntNeed;need.minerals=(need.minerals||0)+Math.max(0,tradesWanted*50-R('slab').value)*250/cr('slab');if(R('minerals').value>=lim('minerals')*.9999)need.minerals=0;
 if(T.archery.researched&&!holdMan&&!(need.manpower>0)&&man.value>=100&&(man.value>=.95*man.maxValue||huntNeed>0&&man.value>=Math.min(huntNeed,600)||huntNeed>0&&man.value>=.5*man.maxValue)){vil.huntAll();stat.hunts++;}
 // smelters
 const sm=bld.get('smelter');if(sm.val){const minersOK=R('minerals').value>200&&R('wood').value>100;const want=(need.iron>0||need.coal>0||need.gold>0||R('iron').value<.5*lim('iron'))&&minersOK;const C=new classes.ui.btn.BuildingBtnModernController(game);const m=C.fetchModel({building:'smelter'});
  const wj=.018*vil.happiness*(1+E('woodJobRatio'))*(1+E('woodRatio')),mj=.05*vil.happiness*(1+E('mineralsRatio'));const mx=Math.floor(Math.min(sm.val,.35*wj*k/.05,.35*mj*k/.1));const tgt=want?mx:0;if(sm.on<tgt)C.on(m,tgt-sm.on);else if(sm.on>tgt)C.off(m,sm.on-tgt);}
 // jobs
 if(k>0){const J={farmer:0,woodcutter:0,scholar:0,hunter:0,miner:0,priest:0,geologist:0};const un=n=>vil.getJob(n).unlocked;let av=k;
  if(un('farmer')){J.farmer=Math.min(av,farmers(F,k,F.cons*Math.max(1,Math.min(mk,k+2)/k)));av-=J.farmer;}
  const hap=vil.happiness,red=1+E('luxuryDemandRatio');const mh=.06*hap*(1+E('manpowerJobRatio'))*1.05;let lux=0;
  if(un('hunter')&&k>14){const d=Math.max(.01*k*red/furU,.007*k*red/ivU)*100;lux=d*1.05/mh;if(lux<av*.12){J.hunter=Math.ceil(lux);av-=J.hunter;}else lux=0;}
  if(un('priest')&&T.theology.researched&&k>40){J.priest=1;av--;}
  const cj=n=>vil.getJob(n).value;const mult={farmer:F.perF,woodcutter:.018*hap*(1+E('woodJobRatio'))*(1+E('woodRatio')),miner:.05*hap*(1+E('mineralsRatio')),scholar:.035*hap*(1+E('scienceRatio')),hunter:mh,geologist:.015*hap};
  const resOf={farmer:'catnip',woodcutter:'wood',miner:'minerals',scholar:'science',hunter:'manpower',geologist:'coal'};const dem={farmer:need.catnip||0,woodcutter:need.wood||0,miner:need.minerals||0,scholar:need.science||0,hunter:Math.max(0,manNeed-(huntNeed||tradesWanted?man.value:0)),geologist:need.coal||0};
  const ls=Object.keys(mult).filter(un).map(j=>({j,d:dem[j],p:mult[j]*1.05,b:j==='hunter'?0:j==='farmer'?Math.max(0,F.base*.85-F.cons):game.getResourcePerTick(resOf[j],true)-cj(j)*mult[j]*1.05}));
  const lab=T0=>{let n=0;for(const l of ls)n+=Math.max(0,(l.d/T0-l.b)/l.p);return n;};let lo=1,hi=1e8;for(let i=0;i<26;i++){const m=Math.sqrt(lo*hi);if(lab(m)>av)lo=m;else hi=m;}
  const fr=[];let used=0;for(const l of ls){const x=l.d>0||l.b<0?Math.max(0,(l.d/hi-l.b)/l.p):0;const fl=Math.min(av-used,Math.floor(x));J[l.j]+=fl;used+=fl;fr.push([x-fl,l.j]);}
  // a needed resource with no passive income gets at least one worker, or a tiny shortfall stalls the plan forever
  for(const l of ls)if(l.d>0&&l.b<=0&&!J[l.j]&&used<av){J[l.j]=1;used++;}
  fr.sort((a,b)=>b[0]-a[0]);let left=av-used;for(const [x,j] of fr){if(left<=0||x<.3)break;J[j]++;left--;}
  if(left>0&&need.catnip>0&&un('farmer')){const n=Math.ceil(left*.5);J.farmer+=n;left-=n;}if(left>0){const a=un('miner')&&R('minerals').value<lim('minerals')*.999,s=un('scholar')&&R('science').value<lim('science')*.999;const ns=s?Math.floor(left*.3):0;const nm=a?Math.floor(left*.4):0;if(ns)J.scholar+=ns;if(nm)J.miner+=nm;J.woodcutter+=left-ns-nm;}
  const urgent=J.farmer>cj('farmer');const free=vil.getFreeKittens();let diff=0;for(const j in J)if(un(j))diff+=Math.abs(J[j]-cj(j));
  if(free>0||urgent||(diff>=2&&t-lastJobs>=100)){lastJobs=t;for(const j in J)if(un(j)&&cj(j)>J[j])vil.sim.removeJob(j,cj(j)-J[j]);for(const j in J)if(un(j)&&cj(j)<J[j]){const n=Math.min(vil.getFreeKittens(),J[j]-cj(j));if(n>0)vil.assignJob(vil.getJob(j),n);}}
 }
 if(vil.sim.kittens.length&&!vil.leader&&T.civil.researched)vil.makeLeader(vil.sim.kittens[0]);
}
if(process.env.D){const oc=cycle;cycle=function(){oc();if(t<4400&&t%200===0){const F=food();write('  t'+t+' s'+F.s+' cat'+Math.round(R('catnip').value)+' k'+F.k+'/'+vil.maxKittens+' base'+F.base.toFixed(2)+' cons'+F.cons.toFixed(2)+' net'+game.getResourcePerTick('catnip',true).toFixed(2)+' res'+Math.round(reserve(F,vil.maxKittens))+' f'+F.f+' fields'+bld.get('field').val+'\n');}};}
let nextY=25,dd=0,dn=0;const t0=Date.now();while(t<maxY*4000){integ.run(20);t+=20;try{cycle();}catch(e){console.error(e&&e.stack||e);}
 const k=vil.getKittens();if((game.deadKittens||0)>dd){dd=game.deadKittens;if(dn++<6)write('  death t'+t+' y'+(t/4000).toFixed(2)+' k'+k+' dead'+dd+' catnip '+Math.round(R('catnip').value)+' farmers '+vil.getJob('farmer').value+'\n');}if(t/4000>=nextY){const c={};for(const b of bld.buildingsData)if(b.val)c[b.name]=b.val;write('y'+nextY+' k'+k+'/'+vil.maxKittens+' dead'+(game.deadKittens||0)+' hap'+vil.happiness.toFixed(2)+' ship'+Math.floor(R('ship').value)+' tr'+trades+' head'+head+' buys'+log.length+(process.env.V?' '+JSON.stringify(c)+' jobs '+vil.jobs.filter(j=>j.value).map(j=>j.name+j.value).join(','):'')+'\n');nextY+=25;}
 if(k>=130)break;}
write('END seed '+seed+' year '+(t/4000).toFixed(1)+' k '+vil.getKittens()+' dead '+(game.deadKittens||0)+' sec '+((Date.now()-t0)/1000).toFixed(0)+'\n');
if(process.env.V){const w=[];for(let p=head;p<plan.length&&w.length<14;p++)if(plan[p].c>0&&!done(plan[p]))w.push(plan[p].k+':'+plan[p].n+(open(plan[p])?'':'(closed)'));write(dbgWin()+'\n');write('next '+w.join(' ')+'\n'+game.resPool.resources.filter(r=>r.value).map(r=>r.name+' '+Math.round(r.value)+'/'+Math.round(r.maxValue||0)).join(' ')+'\n');}
for(const e in errs)write('ERR '+errs[e]+'x '+e.replace(/\n/g,' ')+'\n');fs.writeFileSync(planF+'.real'+seed+'.log',log.map(x=>x.join(' ')).join('\n'));process.exit(0);
})();
