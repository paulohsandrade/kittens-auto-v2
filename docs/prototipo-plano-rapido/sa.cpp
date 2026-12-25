#include "sim.h"
#include <thread>
#include <mutex>
#include <random>
#include <atomic>
// args: plan[,plan2,...] out minutes threads window seed luxShare
// writes <out> = overall best and <out>.0 .. <out>.9 = best of each island (distinct purchase sequences, best first).
// Even islands share the global best; odd ones only ever return to their own best, to stay diverse.
static double score(const vector<Gene>&g,Opt o,double lim){o.tmax=min(1000.,lim)*4000;auto r=run(g,o);return r.T<1e8?r.T:lim+ (130-r.k)*3+20;}
int main(int c,char**v){vector<vector<Gene>>inits;{string a=v[1];for(size_t i=0;i<=a.size();){size_t j=a.find(',',i);if(j==string::npos)j=a.size();inits.push_back(loadPlan(a.substr(i,j-i).c_str()));i=j+1;}}double mins=atof(v[3]);int nt=atoi(v[4]);Opt o;o.window=atoi(v[5]);int seed=atoi(v[6]);if(c>7)o.luxShare=atof(v[7]);
 vector<vector<Gene>>xs;for(auto&g0:inits){vector<Gene>e;for(auto&g:g0)for(int i=0;i<g.n;i++)e.push_back({g.item,1});xs.push_back(e);}
 const char*extra[]={"b:quarry","b:chapel","b:temple","b:amphitheatre","b:barn","b:warehouse","b:harbor","b:mine","b:lumberMill","b:smelter","b:hut","b:logHouse","b:mansion","b:factory","p:fascism","p:monarchy","p:authocracy","p:liberty","p:tradition","p:stoicism","p:diplomacy","p:clearCutting","p:stripMining","p:environmentalism","u:ironwood","u:concreteHuts","u:deepMining","u:coalFurnace","u:barges","u:pyrolysis","u:reinforcedWarehouses","u:titaniumBarns","u:titaniumWarehouses","u:concreteBarns","u:concreteWarehouses","u:alloyBarns","u:alloyWarehouses","u:alloyAxe","u:alloySaw","u:steelArmor","u:huntingArmor","u:compositeBow","u:crossbow","u:bolas","u:silos","u:strenghtenBuild","u:cargoShips","u:goldOre","u:titaniumMirrors","u:astrolabe","t:chemistry","t:mechanization","t:industrialization","t:electricity","t:physics","t:metalurgy","t:navigation","t:architecture","t:geodesy","t:archeology","t:acoustics","t:drama","x:ship","x:compedium","x:manuscript","b:tradepost","b:unicornPasture","b:observatory"};
 vector<short> pool;for(auto e:extra){int i=findItem(e);if(i>=0)pool.push_back(i);}for(auto&g0:inits)for(auto&g:g0)if(find(pool.begin(),pool.end(),g.item)==pool.end())pool.push_back(g.item);
 vector<double>s0s;for(auto&e:xs)s0s.push_back(score(e,o,1000));
 int st=min_element(s0s.begin(),s0s.end())-s0s.begin();auto x=xs[st];double s0=s0s[st];printf("genes %zu pool %zu start %.1f\n",x.size(),pool.size(),s0);fflush(stdout);
 vector<vector<Gene>>ib(nt);vector<double>ibs(nt,1e18);
 mutex mu;auto best=x;double bs=s0;atomic<long> ev{0};auto T0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-T0).count()/60/mins;};
 vector<thread> th;for(int t=0;t<nt;t++)th.emplace_back([&,t]{mt19937 rg(seed*1000+t);auto cur=xs[t%xs.size()];double cs=s0s[t%xs.size()];ib[t]=cur;ibs[t]=cs;long loc=0;
  auto U=[&](int n){return (int)(rg()%max(1,n));};
  while(true){double f=el();if(f>=1)break;double temp=6*pow(.03,f);
   if(++loc%400==0){if(t%2==0){lock_guard<mutex>l(mu);if(bs<cs-3*temp-.5){cur=best;cs=bs;}}else if(ibs[t]<cs-3*temp-.5){cur=ib[t];cs=ibs[t];}}
   auto n=cur;int k=1+(U(3)==0)+(U(6)==0);for(int q=0;q<k;q++){int N=n.size();int m=U(100);
    // positions biased to the part actually executed
    if(m<30){int a=U(N);Gene g=n[a];n.erase(n.begin()+a);int d=(int)(exp((rg()%1000)/1000.*log(300.)))*(U(2)?1:-1);int b=min(max(a+d,0),(int)n.size());n.insert(n.begin()+b,g);}
    else if(m<50){int a=U(N);n.erase(n.begin()+a);}
    else if(m<75){int a=U(N+1);n.insert(n.begin()+a,{pool[U(pool.size())],1});}
    else if(m<87){int a=U(N);n[a].item=pool[U(pool.size())];}
    else if(m<95){int L=2+U(12),a=U(max(1,N-L));vector<Gene>b(n.begin()+a,n.begin()+a+L);n.erase(n.begin()+a,n.begin()+a+L);int p=min(max(a+U(161)-80,0),(int)n.size());n.insert(n.begin()+p,b.begin(),b.end());}
    else {int a=U(N);short it=n[a].item;int L=1+U(4);n.insert(n.begin()+a,L,Gene{it,1});}}
   double lim=cs+5*temp+1;double s=score(n,o,lim);ev++;
   if(s<=cs||(rg()%100000)/1e5<exp((cs-s)/temp)){cur.swap(n);cs=s;if(s<ibs[t]){ibs[t]=s;ib[t]=cur;}if(s<bs){lock_guard<mutex>l(mu);if(s<bs){bs=s;best=cur;}}}}
 });
 double nx=.1;while(el()<1){this_thread::sleep_for(chrono::milliseconds(500));if(el()>nx){printf("%.0f%% best %.1f evals %ld\n",nx*100,bs,ev.load());fflush(stdout);nx+=.1;}}
 for(auto&t:th)t.join();double sec=chrono::duration<double>(chrono::steady_clock::now()-T0).count();printf("END best %.1f genes %zu evals %ld => %.0f games/h\n",bs,best.size(),ev.load(),ev*3600./sec);
 auto save=[](const string&path,const vector<Gene>&g){FILE*f=fopen(path.c_str(),"w");for(auto&e:g)fprintf(f,"%s 1\n",IT[e.item].name);fclose(f);};
 save(v[2],best);
 for(int i=0;i<10;i++)remove((string(v[2])+"."+to_string(i)).c_str());
 vector<int>ord(nt);for(int t=0;t<nt;t++)ord[t]=t;stable_sort(ord.begin(),ord.end(),[&](int a,int b){return ibs[a]<ibs[b];});
 vector<vector<int>>seen;int n=0;for(int t:ord){if(n>=10)break;Sim sm;vector<pair<double,int>>lg;Opt om=o;om.tmax=1000*4000.;auto r=run(ib[t],om,&sm,&lg);
  vector<int>seq;for(auto&e:lg)seq.push_back(e.second);if(find(seen.begin(),seen.end(),seq)!=seen.end())continue;seen.push_back(seq);
  save(string(v[2])+"."+to_string(n),ib[t]);printf("PLAN %d island %d model %.1f k %.0f\n",n,t,r.T<1e8?r.T:-1.,r.k);n++;}
}
