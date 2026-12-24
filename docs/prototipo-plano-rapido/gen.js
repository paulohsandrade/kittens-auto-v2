// tables.txt -> data.h
const fs=require('fs');const L=fs.readFileSync('tables.txt','utf8').split('\n');let sec='';const T={BLD:[],TECH:[],POL:[],UPG:[],CRAFT:[],REL:[]};
for(const l of L){const m=l.match(/^## (\w+)/);if(m){sec=m[1];continue;}if(T[sec]&&l)T[sec].push(l.split(' | '));}
const RES='catnip wood minerals coal iron titanium gold oil uranium manpower science culture faith furs ivory spice starchart unicorns beam slab plate steel concrate gear alloy scaffold ship parchment manuscript compedium blueprint megalith plastic'.split(' ');
const pr=s=>s?s.split(',').map(x=>{const[a,b]=x.split(':');return[a,+b];}):[];
const items=[];const add=(k,n,p,r)=>{if(p.every(x=>RES.includes(x[0])))items.push({k,n,p,r,pre:[]});};
for(const b of T.BLD){const r=b.find(x=>/^r[\d.]/.test(x));add('b',b[0],pr(b[2]),+r.slice(1));}
for(const t of T.TECH)add('t',t[0],pr(t[1]),1);
for(const t of T.POL)add('p',t[0],pr(t[1]),1);
for(const t of T.UPG)add('u',t[0],pr(t[1]),1);
for(const t of T.REL)add('r',t[0],pr(t[1]),+((t[3]||'').slice(1))||1);
items.push({k:'x',n:'ship',p:[['starchart',25],['plate',150],['scaffold',100]],r:1.0001,pre:[]});items.push({k:'x',n:'compedium',p:[['science',9000],['manuscript',55]],r:1.0001,pre:[]});items.push({k:'x',n:'manuscript',p:[['culture',400],['parchment',25]],r:1.0001,pre:[]});const ix={};items.forEach((x,i)=>ix[x.k+':'+x.n]=i);
const ex=(row,me)=>{const u=row.find(x=>/^U\{/.test(x))||'';for(const m of u.slice(2,-1).matchAll(/(\w+)\[([^\]]*)\]/g)){const k={buildings:'b',tech:'t',policies:'p',upgrades:'u'}[m[1]];if(k)for(const n of m[2].split(','))if(ix[k+':'+n]!==undefined&&ix[me]!==undefined)items[ix[k+':'+n]].pre.push(ix[me]);}};
for(const b of T.BLD)ex(b,'b:'+b[0]);for(const b of T.TECH)ex(b,'t:'+b[0]);for(const b of T.POL)ex(b,'p:'+b[0]);for(const b of T.UPG)ex(b,'u:'+b[0]);
for(const [a,b] of [['x:ship','t:navigation'],['x:compedium','t:philosophy'],['x:manuscript','t:construction']])items[ix[a]].pre.push(ix[b]);
const start=new Set(['b:field','b:hut','b:library','b:workshop','t:calendar']);
for(const b of T.UPG)if(b.includes('START'))start.add('u:'+b[0]);
for(const b of T.REL)start.add('r:'+b[0]);
let h='enum Res{'+RES.map(r=>'R_'+r).join(',')+',NR};\nstatic const char*RN[]={'+RES.map(r=>'"'+r+'"').join(',')+'};\n';
h+='enum Item{'+items.map(x=>'I_'+x.k+'_'+x.n).join(',')+',NI};\nstruct ID{const char*name;double ratio;int np;int pr[5];double pv[5];int npre;int pre[8];bool start;};\nstatic const ID IT[]={\n';
for(const x of items){const p=x.p.concat(Array(5).fill(['catnip',0])).slice(0,5);const key=x.k+':'+x.n;
 h+=`{"${key}",${x.r},${x.p.length},{${p.map(q=>'R_'+q[0])}},{${p.map(q=>q[1])}},${x.pre.length},{${x.pre.concat(Array(8).fill(0)).slice(0,8)}},${start.has(key)}},\n`;}
h+='};\n';/*BLOCK*/const bl=[];for(const t of T.POL){const b=(t.find(x=>/^B\[/.test(x))||'').slice(2).replace(/\].*/,'');for(const n of b.split(','))if(n&&ix['p:'+n]!==undefined&&ix['p:'+t[0]]!==undefined)bl.push([ix['p:'+t[0]],ix['p:'+n]]);}h+='static const int BL[][2]={'+bl.map(x=>'{'+x+'}').join(',')+'};\nstatic const int NBL='+bl.length+';\n';h+='static const double RELW[]={'+T.REL.filter(t=>ix['r:'+t[0]]!==undefined).map(t=>t[2].slice(5)).join(',')+'};\n';fs.writeFileSync('data.h',h);console.log(items.length,'items; no prereq & not start:',items.filter(x=>!x.pre.length&&!start.has(x.k+':'+x.n)).map(x=>x.n).join(' '));
