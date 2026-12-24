// Throwaway surrogate: expected-value, event-jumping model of the first run. NOT the real game.
#include <cmath>
#include <cstring>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <string>
#include <algorithm>
#include <chrono>
using namespace std;
#include "data.h"
static inline double ldr(double e,double lim){double a=fabs(e),m=.75*lim;if(a<=m)return e;double d=a-m,q=.25*lim;double r=m+(1-q/(d+q))*q;return e<0?-r:r;}
struct Craft{int out;int n;int in[3];double v[3];};
static const Craft CR[]={{R_beam,1,{R_wood},{175}},{R_slab,1,{R_minerals},{250}},{R_plate,1,{R_iron},{125}},{R_steel,2,{R_coal,R_iron},{100,100}},
{R_concrate,2,{R_slab,R_steel},{2500,25}},{R_gear,1,{R_steel},{15}},{R_alloy,2,{R_titanium,R_steel},{10,75}},{R_scaffold,1,{R_beam},{50}},
{R_ship,3,{R_starchart,R_plate,R_scaffold},{25,150,100}},{R_parchment,1,{R_furs},{175}},{R_manuscript,2,{R_culture,R_parchment},{400,25}},
{R_compedium,2,{R_science,R_manuscript},{9000,55}},{R_blueprint,2,{R_science,R_compedium},{25000,25}},{R_megalith,3,{R_beam,R_slab,R_plate},{25,50,5}},{R_plastic,1,{R_oil},{1000}}};
static int cidx[NR];static bool cinit=[]{for(int i=0;i<NR;i++)cidx[i]=-1;for(int i=0;i<(int)(sizeof(CR)/sizeof(CR[0]));i++)cidx[CR[i].out]=i;return true;}();
enum{J_wood,J_farm,J_sci,J_hunt,J_mine,J_priest,J_geo,NJ};
struct Sim;
struct Opt{void(*hook)(const Sim&,double dt,double trades)=nullptr;int window=12;double hap0=10;bool verbose=false;int shipGoal=0;double tmax=1000*4000.;double lux=1;double luxShare=.12;double skillCap=.14;double cal=1;};
struct Gene{short item;short n;};
struct Sim{
 double r[NR],cap[NR],rate[NR];short c[NI];double t=0,k=0,worship=0;double mk=0;int steps=0;double winterDef=0;double job[NJ];double hap=1;bool stuck=false;
 // derived
 double cr,prodW,mulW,mulM,mulS,mulH,basecat,catMul,catFarm,cons,sciR,starRate;double hutR;
 double bcoal,biron,bgold,bcul,bfaith,smWood,smMin;double furU,ivU;bool keep=false;
 bool h(int i)const{return c[i]>0;}
 Sim(){memset(r,0,sizeof r);memset(c,0,sizeof c);memset(rate,0,sizeof rate);memset(job,0,sizeof job);}
 double price(int i,int j)const{const ID&d=IT[i];double q=d.pv[j];if(i>=I_x_ship)return q/(1+cr);
  if(i==I_b_hut)q*=pow(hutR,c[i]);else if(d.ratio>1)q*=pow(d.ratio,c[i]);
  if(i==I_b_logHouse&&h(I_p_fascism))q*=.5;
  return q;}
 void derive(const Opt&o){
  double barnR=(h(I_u_stoneBarns)?.75:0)+(h(I_u_reinforcedBarns)?.8:0)+(h(I_u_titaniumBarns)?1:0)+(h(I_u_alloyBarns)?1:0)+(h(I_u_concreteBarns)?.75:0)+(h(I_u_strenghtenBuild)?.05:0);
  double whR=1+(h(I_u_reinforcedWarehouses)?.25:0)+(h(I_u_titaniumWarehouses)?.5:0)+(h(I_u_alloyWarehouses)?.45:0)+(h(I_u_concreteWarehouses)?.35:0)+(h(I_u_strenghtenBuild)?.05:0);
  double sh=h(I_u_cargoShips)?1+ldr(.01*r[R_ship],2.25):1;double B=c[I_b_barn],W=c[I_b_warehouse],H=c[I_b_harbor]*sh;
  for(int i=0;i<NR;i++)cap[i]=1e18;
  bool si=h(I_u_silos);
  cap[R_catnip]=(5000+(5000*B+2500*H+(si?750*W:0))*(si?1+barnR*.25:1))*(h(I_u_refrigeration)?1.75:1);
  cap[R_wood]=200+(200*B+150*W+700*H)*(1+barnR)*whR;cap[R_minerals]=250+(250*B+200*W+950*H)*(1+barnR)*whR;
  cap[R_iron]=50+(50*B+25*W+150*H)*(1+barnR)*whR;cap[R_coal]=60+(60*B+30*W+100*H*(h(I_u_barges)?1.5:1))*whR;
  cap[R_titanium]=2+(2*B+10*W+50*H)*whR;cap[R_gold]=10+(10*B+5*W+25*H+100*c[I_b_mint])*whR;cap[R_oil]=1500+1500*c[I_b_oilWell];cap[R_uranium]=250;
  cap[R_manpower]=100+75*c[I_b_hut]+50*c[I_b_logHouse]+50*c[I_b_mansion];
  double obs=c[I_b_observatory],sch=c[I_r_scholasticism];
  double sm=250+c[I_b_library]*250*(1+(h(I_u_titaniumMirrors)?.02*obs:0))+500*c[I_b_academy]+obs*(h(I_u_astrolabe)?1500:1000)+1500*c[I_b_biolab]+(sch?c[I_b_temple]*(400+100*sch):0);
  cap[R_science]=sm+min(sm,10*r[R_compedium]);
  double cm=100+10*c[I_b_library]+25*c[I_b_academy]+50*c[I_b_amphitheatre]+200*c[I_b_chapel]+(c[I_r_basilica]?c[I_b_temple]*(75+50*c[I_r_basilica]):0);
  cap[R_culture]=(cm+sqrt(200*max(0.,r[R_manuscript]))*(h(I_p_tradition)?2:1))*(1+.08*c[I_b_ziggurat]);
  cap[R_faith]=100+100*c[I_b_temple];
  mk=2*c[I_b_hut]+c[I_b_logHouse]+c[I_b_mansion];
  double hr=-(h(I_u_ironwood)?.5:0)-(h(I_u_concreteHuts)?.3:0);hutR=2.5+ldr(hr,1.5);
  cr=.06*c[I_b_workshop];
  double yrs=t/4000;double skill=min(o.skillCap,yrs*.0012+(yrs>3?.0125:0));
  // happiness
  double unh=1-ldr(.048*c[I_b_amphitheatre],1);if(h(I_p_fascism))unh=0;
  double kk=floor(k);double lux=(keep&&r[R_furs]>0)+(keep&&r[R_ivory]>0)+(r[R_spice]>0)+(r[R_unicorns]>=1);
  hap=100+o.hap0-(kk>5?2*(kk-5)*unh:0)+10*lux+(h(I_p_environmentalism)?3:0)+(c[I_r_sunAltar]?c[I_b_temple]*(.4+.1*c[I_r_sunAltar]):0);
  if(h(I_p_clearCutting))hap-=2;if(h(I_p_stripMining))hap-=2;hap=max(25.,hap)/100;
  double hm=hap+(h(I_p_liberty)?(hap-1)*.1:0);double wm=hm*(1+skill)*o.cal;
  double solar=h(I_r_solarRevolution)?1+ldr((sqrt(1+8*worship/1000)-1)/200,10):1;
  double wj=1+(h(I_u_mineralAxes)?.7:0)+(h(I_u_ironAxes)?.5:0)+(h(I_u_steelAxe)?.5:0)+(h(I_u_titaniumAxe)?.5:0)+(h(I_u_alloyAxe)?.5:0);
  double lm=1+(h(I_u_reinforcedSaw)?.2:0)+(h(I_u_steelSaw)?.2:0)+(h(I_u_titaniumSaw)?.15:0)+(h(I_u_alloySaw)?.15:0);
  mulW=.018*wm*wj*(1+.1*lm*c[I_b_lumberMill])*(1+(h(I_p_clearCutting)?.3:0)+(h(I_p_openWoodlands)?.125:0))*solar;
  mulM=.05*wm*(1+.2*c[I_b_mine]+.35*c[I_b_quarry])*(1+(h(I_p_stripMining)?.3:0)+(h(I_p_openWoodlands)?.125:0))*solar;
  sciR=.1*c[I_b_library]+.2*c[I_b_academy]+.25*obs+.35*c[I_b_biolab];mulS=.035*wm*(1+sciR)*(1+(h(I_p_knowledgeSharing)?.05:0)+(h(I_p_rationality)?.05:0))*solar;
  mulH=.06*wm*(1+(h(I_u_compositeBow)?.5:0)+(h(I_u_crossbow)?.25:0))*solar;
  catMul=(1+.03*c[I_b_aqueduct])*solar;basecat=.125*c[I_b_field]*catMul;catFarm=wm*(1+(h(I_u_mineralHoes)?.5:0)+(h(I_u_ironHoes)?.3:0))*catMul;
  double dem=.85*(1-ldr(.005*c[I_b_pasture]+.0015*c[I_b_unicornPasture],1));cons=dem*kk*(hap>1?hap:1);
  double hun=(h(I_u_bolas)?1:0)+(h(I_u_huntingArmor)?2:0)+(h(I_u_steelArmor)?.5:0)+(h(I_u_alloyArmor)?.5:0);
  furU=40+32.5*hun;ivU=(.45+.02*hun)*(25+20*hun);
  starRate=h(I_t_calendar)?(.0025+.002*obs)/10:0;
  double sm_=c[I_b_smelter];smWood=.05*sm_;smMin=.1*sm_;
  biron=.02*sm_*(h(I_u_electrolyticSmelting)?1.95:1)*solar;bgold=(h(I_u_goldOre)?.001*sm_:0);bcoal=((h(I_u_deepMining)?.003*c[I_b_mine]:0)+.015*c[I_b_quarry]+(h(I_u_coalFurnace)?.005*sm_:0))*(1+(h(I_u_pyrolysis)?.2:0));
  double comm=h(I_p_communism)?.25:0,myst=h(I_p_mysticism)?.05:0;biron*=1+comm+(h(I_p_rationality)?.05:0);bcoal*=1+comm;
  goldMul=solar*(1-(h(I_p_monarchy)?.1:0)-(h(I_p_zebraRelationsAppeasement)?.05:0));bgold*=goldMul;
  faithMul=solar*(1+(c[I_r_solarchant]?.1:0))*(1+myst+(h(I_p_theocracy)?.2:0));
  bcul=.005*c[I_b_amphitheatre]+.05*c[I_b_chapel]+c[I_b_temple]*(.1+(c[I_r_basilica]?.2:0));bcul*=solar*(1+myst+(h(I_p_culturalExchange)?.05:0));bfaith=(h(I_t_theology)?.0015*c[I_b_temple]:0)+.005*c[I_b_chapel];bfaith*=faithMul;
  double shp=r[R_ship];double ch=min(1.,.15+.0035*shp);double ph=(h(I_p_zebraRelationsAppeasement)?15:0)-(h(I_p_zebraRelationsBellicosity)?10:0);double tp_=c[I_b_tradepost]+ph;
  trOk=1-max(0.,.3-(h(I_u_caravanserai)?.0035*tp_:0));trRatio=1+.015*tp_;spiceT=trOk*.35*(25+25*trRatio);
  tiT=shp>=1&&yrs>20&&h(I_t_currency)?trOk*ch*(1.5+.03*shp)*(1+.015*ph):0;tmp_=h(I_p_diplomacy)?45:50;
 }
 double tiT=0,tmp_=50,trOk=.7,trRatio=1,spiceT=12,goldMul=1,faithMul=1;
 // expected zebra yield per trade by season (spring..winter multipliers from the game)
 double ironT(int s)const{static const double m[4]={0,.15,-.1,-.2};return 300*trOk*trRatio*(1+m[s]);}
 double plateT(int s)const{static const double m[4]={.05,-.15,.05,.25};return 2*.65*trOk*trRatio*(1+m[s]);}
 bool open(int i)const{const ID&d=IT[i];if(d.ratio<=1&&c[i])return false;if(i>=I_r_solarchant&&i<I_x_ship){if(c[i]||worship<RELW[i-I_r_solarchant])return false;return true;}if(i>=I_p_liberty&&i<I_u_mineralHoes)for(int b=0;b<NBL;b++)if(BL[b][0]==i&&c[BL[b][1]])return false;
  if(i==I_p_fascism)return h(I_b_factory)&&(h(I_p_monarchy)||h(I_p_authocracy));
  if(d.start)return true;for(int j=0;j<d.npre;j++)if(c[d.pre[j]])return true;return false;}
 // expand a need of `amt` of resource q into raw needs, using a working stock
 void expand(int q,double amt,double*stk,double*need,bool&ok)const{
  double use=min(stk[q],amt);stk[q]-=use;amt-=use;if(amt<=1e-9)return;
  int ci=cidx[q];if(ci<0){need[q]+=amt;return;}
  const Craft&C=CR[ci];double n=amt/(1+cr);double pd=1;
  for(int j=0;j<C.n;j++){double v=C.v[j]*pd;if(q==R_manuscript&&h(I_p_tradition))v-=(C.in[j]==R_culture?100:5);if(cap[C.in[j]]<v)ok=false;expand(C.in[j],v*n,stk,need,ok);}
 }
 bool feasible(int i)const{for(int j=0;j<IT[i].np;j++)if(price(i,j)>cap[IT[i].pr[j]])return false;return true;}
 // craft everything possible for a need; returns amount still missing
 void craftFor(int q,double amt){if(r[q]>=amt)return;int ci=cidx[q];if(ci<0)return;const Craft&C=CR[ci];double n=(amt-r[q])/(1+cr);
  double v[3];for(int j=0;j<C.n;j++){v[j]=C.v[j];if(q==R_manuscript&&h(I_p_tradition))v[j]-=(C.in[j]==R_culture?100:5);}
  for(int j=0;j<C.n;j++)craftFor(C.in[j],v[j]*n);double m=n;for(int j=0;j<C.n;j++)m=min(m,r[C.in[j]]/v[j]);if(m<=0)return;
  for(int j=0;j<C.n;j++)r[C.in[j]]-=v[j]*m;r[q]+=m*(1+cr);}
 bool buyShip(){double stk[NR],nd[NR]={0};memcpy(stk,r,sizeof r);bool ok=true;expand(R_ship,1,stk,nd,ok);if(!ok)return false;for(int q=0;q<NR;q++)if(nd[q]>1e-6)return false;memcpy(r,stk,sizeof r);r[R_ship]+=1;return true;}
 bool buy(int i){double stk[NR],need[NR]={0};memcpy(stk,r,sizeof r);bool ok=true;for(int j=0;j<IT[i].np;j++)expand(IT[i].pr[j],price(i,j),stk,need,ok);
  if(!ok)return false;for(int q=0;q<NR;q++)if(need[q]>1e-6)return false;memcpy(r,stk,sizeof r);
  return true;}
 static double seasonMul(int s){return s==0?1.5:s==3?.25:1;}
 // worst winter food check for a village of kk kittens
 bool foodOK(double kk)const{double cn=cons/max(1.,floor(k))*kk;if(k<1)cn=.85*kk;double maxF=kk*.45;double win=(basecat*.10+catFarm*maxF-cn)*1000;double yr=basecat*.8+catFarm*maxF-cn;return yr>0&&cap[R_catnip]*.9+win>0;}
};
struct Result{double T;double k;double t;int steps;int left;};
static Result run(const vector<Gene>&g,const Opt&o,Sim*outS=nullptr,vector<pair<double,int>>*log=nullptr,double kGoal=130){
 Sim s;s.r[R_catnip]=20;static thread_local vector<Gene> q;q.assign(g.begin(),g.end());size_t head=0;s.derive(o);
 double T=1e9;int guard=0;
 while(s.t<o.tmax){
  if(++guard>60000)break;s.steps++;
  if(s.k>=kGoal){T=s.t/4000;break;}
  // purchases
  bool again=true;double need[NR];double stk[NR];int target=-1;int wl[64],nw=0;int bought=0;
  while(again){again=false;memset(need,0,sizeof need);memcpy(stk,s.r,sizeof stk);target=-1;int seen=0;nw=0;
   for(size_t p=head;p<q.size()&&seen<o.window;p++){if(q[p].n<=0)continue;int i=q[p].item;
    if(!s.open(i)){if(s.c[i]&&IT[i].ratio<=1)q[p].n=0;continue;}
    if(!s.feasible(i))continue;
    seen++;bool house=(i==I_b_hut||i==I_b_logHouse||i==I_b_mansion);if(house&&!s.foodOK(floor(s.mk)+(i==I_b_hut?2:1)))continue;
    double n2[NR]={0},st2[NR];memcpy(st2,stk,sizeof stk);bool ok=true;for(int j=0;j<IT[i].np;j++)s.expand(IT[i].pr[j],s.price(i,j),st2,n2,ok);if(!ok)continue;if(n2[R_titanium]>0&&s.r[R_ship]<1&&s.h(I_t_navigation)&&i!=I_x_ship){double sn[NR];memcpy(sn,s.r,sizeof sn);bool k3=true;if(s.r[R_starchart]>=25&&s.buyShip()){again=true;s.derive(o);break;}s.expand(R_ship,1,st2,n2,k3);(void)sn;}
    if(nw<64)wl[nw++]=i;bool can=true;for(int z=0;z<NR;z++)if(n2[z]>1e-6){can=false;break;}
    if(can){ // affordable with stock left over by earlier window items
     // pay from the real stock
     double real[NR];memcpy(real,s.r,sizeof real);bool k2=true;double dn[NR]={0};for(int j=0;j<IT[i].np;j++)s.expand(IT[i].pr[j],s.price(i,j),s.r,dn,k2);
     s.c[i]++;if(i==I_x_ship)s.r[R_ship]++;else if(i==I_x_compedium)s.r[R_compedium]++;else if(i==I_x_manuscript)s.r[R_manuscript]++;q[p].n--;s.derive(o);if(log)log->push_back({s.t,i});again=true;bought++;break;}
    // reserve
    memcpy(stk,st2,sizeof stk);double w=target<0?1:.25;for(int z=0;z<NR;z++)need[z]+=n2[z]*w;if(target<0)target=i;
   }
   while(head<q.size()&&q[head].n<=0)head++;
   if(bought>400)break;
  }
  if(target<0&&head>=q.size()&&s.k>=s.mk-1e-9){break;}
  // eager crafting for the target keeps capped raws flowing
  if(target>=0)for(int j=0;j<IT[target].np;j++)if(cidx[IT[target].pr[j]]>=0)s.craftFor(IT[target].pr[j],s.price(target,j));
  for(int w=0;w<nw;w++){int i=wl[w];if(i==target)continue;for(int j=0;j<IT[i].np;j++){int z=IT[i].pr[j];if(cidx[z]<0||s.r[z]>=s.price(i,j))continue;const Craft&C=CR[cidx[z]];bool full=false;for(int a=0;a<C.n;a++)if(s.r[C.in[a]]>=.97*s.cap[C.in[a]])full=true;if(z==R_compedium&&s.r[R_culture]>=.97*s.cap[R_culture])full=true;if(z==R_ship&&(s.r[R_wood]>=.97*s.cap[R_wood]||s.r[R_iron]>=.97*s.cap[R_iron]))full=true;if(full)s.craftFor(z,s.price(i,j));}}
  s.derive(o);
  int season=(int)fmod(s.t/1000,4);double kk=floor(s.k);
  // jobs
  double avail=kk;for(int j=0;j<NJ;j++)s.job[j]=0;
  bool agr=s.h(I_t_agriculture);
  if(agr&&kk>0){double yr=s.basecat*.85-s.cons*1.02;double need_=yr<0?-yr/s.catFarm:0;
    double tw=season==3?1000*(1-fmod(s.t,1000)/1000):0;if(season==3&&s.r[R_catnip]+(s.basecat*.1-s.cons)*tw<0)need_=max(need_,(s.cons-s.basecat*.1-s.r[R_catnip]/max(1.,tw))/s.catFarm);
    s.job[J_farm]=min(avail,ceil(need_));avail-=s.job[J_farm];}
  double luxH=0;s.keep=false;if(s.h(I_t_archery)&&kk>14&&o.lux>0){double red=s.h(I_p_stoicism)?.5:1;double tp=1-min(.9,.04*s.c[I_b_tradepost]);double d=max(.01*kk*red*tp/s.furU,.007*kk*red*tp/s.ivU)*100;luxH=d*1.05/s.mulH;if(luxH<avail*o.luxShare){s.keep=true;s.job[J_hunt]=luxH;avail-=luxH;}else luxH=0;}
  if(s.h(I_t_theology)&&kk>40){s.job[J_priest]=1;avail-=1;}
  // demand per raw -> labour. titanium/gold/furs/spice converted to catpower etc.
  double p[NR]={0},b[NR]={0};
  double dem[NR];memcpy(dem,need,sizeof dem);
  for(int z:{R_wood,R_minerals,R_science,R_coal,R_iron,R_gold,R_titanium})if(s.r[z]>=s.cap[z]*.99999)dem[z]=0;
  double manNeed=0;
  bool hunt=s.h(I_t_archery);
  if(dem[R_furs]>0){manNeed+=dem[R_furs]/s.furU*100;}
  if(dem[R_ivory]>0){manNeed+=dem[R_ivory]/s.ivU*100;}
  double trades=0;if(dem[R_titanium]>0&&s.tiT>0)trades=dem[R_titanium]/s.tiT;
  if(dem[R_spice]>0&&s.h(I_t_currency)&&s.t>80000)trades=max(trades,dem[R_spice]/s.spiceT);
  double goldNeed=dem[R_gold]+trades*15;
  manNeed+=trades*s.tmp_;dem[R_minerals]+=trades*50*250/(1+s.cr);
  manNeed=max(0.,manNeed-s.r[R_manpower]*(manNeed>0));
  double smF=1;double wavail=s.mulW*avail,mavail=s.mulM*avail;if(s.smWood>.35*wavail)smF=min(smF,.35*wavail/s.smWood);if(s.smMin>.35*mavail)smF=min(smF,.35*mavail/max(1e-9,s.smMin));
  if(!(dem[R_iron]>0||dem[R_coal]>0||goldNeed>0||s.r[R_iron]<s.cap[R_iron]*.5))smF=0;
  b[R_wood]=-s.smWood*smF;b[R_minerals]=-s.smMin*smF;b[R_iron]=s.biron*smF;b[R_gold]=s.bgold*smF;b[R_coal]=s.bcoal;b[R_culture]=s.bcul;b[R_faith]=s.bfaith;
  b[R_science]=s.starRate*25*1.2*(1+s.sciR);b[R_starchart]=s.h(I_t_astronomy)?s.starRate:0;b[R_oil]=.02*s.c[I_b_oilWell]*(s.h(I_u_pumpjack)?1.45:1);
  double pw=s.mulW,pm=s.h(I_b_mine)?s.mulM:0,ps=s.h(I_b_library)?s.mulS:0,ph=hunt?s.mulH:0,pg=s.h(I_t_archeology)?.015*s.hap*1.1:0;
  dem[R_manpower]+=manNeed;
  struct L{int j;double d,p,b;}ls[5]={{J_wood,dem[R_wood],pw,b[R_wood]},{J_mine,dem[R_minerals],pm,b[R_minerals]},{J_sci,dem[R_science],ps,b[R_science]},{J_hunt,dem[R_manpower],ph,0},{J_geo,dem[R_coal],pg,b[R_coal]}};
  if(avail>0){double lo=1,hi=1e8;auto labour=[&](double T0){double n=0;for(auto&l:ls){if(l.p<=0)continue;double x=(l.d/T0-l.b)/l.p;if(x>0)n+=x;}return n;};
   for(int it=0;it<26;it++){double m=sqrt(lo*hi);if(labour(m)>avail)lo=m;else hi=m;}
   double used=0;for(auto&l:ls){if(l.p<=0)continue;double x=max(0.,(l.d/hi-l.b)/l.p);s.job[l.j]+=x;used+=x;}
   double left=avail-used;if(left>0){ // spare hands: wood/minerals/science
     double sci=ps>0&&s.r[R_science]<s.cap[R_science]?.3:0;double mm=pm>0?.4:0;s.job[J_sci]+=left*sci;s.job[J_mine]+=left*mm;s.job[J_wood]+=left*(1-sci-mm);}
  }
  // rates
  double*R=s.rate;memset(R,0,sizeof s.rate);
  R[R_catnip]=s.basecat*Sim::seasonMul(season)+s.job[J_farm]*s.catFarm-s.cons;
  R[R_wood]=s.job[J_wood]*pw+b[R_wood];R[R_minerals]=s.job[J_mine]*pm+b[R_minerals];R[R_science]=s.job[J_sci]*ps+b[R_science];R[R_iron]=b[R_iron];R[R_gold]=b[R_gold]+s.job[J_geo]*(s.h(I_u_geodesy)?.0008*s.goldMul:0);
  R[R_coal]=b[R_coal]+s.job[J_geo]*pg;R[R_culture]=b[R_culture];R[R_faith]=b[R_faith]+s.job[J_priest]*.0015*s.hap*s.faithMul;R[R_starchart]=b[R_starchart];R[R_oil]=b[R_oil];
  R[R_unicorns]=.001*s.c[I_b_unicornPasture];
  double mpr=s.job[J_hunt]*ph;double red=s.h(I_p_stoicism)?.5:1;double tp=1-min(.9,.04*s.c[I_b_tradepost]);
  // split catpower: trades first when titanium/spice wanted, rest hunts (as flows)
  double tr=0;if(trades>0){double mpT=max(0.,mpr-luxH*ph)+s.r[R_manpower]/1000;tr=min(mpT/s.tmp_,(R[R_gold]+s.r[R_gold]/1000)/15);double ms=(R[R_minerals]+s.r[R_minerals]/1000)*(1+s.cr)/250/50;tr=min(tr,max(0.,ms+s.r[R_slab]/50/1000));if(tr<0)tr=0;}
  double hu=hunt&&s.t>0?max(0.,mpr-tr*s.tmp_)/100:0;if(dem[R_manpower]-manNeed>0)hu=min(hu,luxH*ph/100);
  R[R_manpower]=mpr-tr*s.tmp_-hu*100;R[R_gold]-=tr*15;{double sl=tr*50;double fromStock=min(sl,s.r[R_slab]/1000);R[R_slab]-=fromStock;R[R_minerals]-=(sl-fromStock)*250/(1+s.cr);}
  R[R_titanium]+=tr*s.tiT;R[R_spice]+=tr*s.spiceT-.001*kk*red*tp;R[R_iron]+=tr*s.ironT(season);R[R_plate]+=tr*s.plateT(season);R[R_blueprint]+=tr*.1*s.trOk;
  R[R_furs]+=hu*s.furU-(s.keep?.01*kk*red*tp:0);R[R_ivory]+=hu*s.ivU-(s.keep?.007*kk*red*tp:0);R[R_unicorns]+=hu*.05;
  // step length
  double dt=1000-fmod(s.t,1000);if(dt<1)dt=1000;
  if(target>=0){double tt=0;bool never=false;double st[NR],n1[NR]={0};memcpy(st,s.r,sizeof st);bool ok=true;for(int j=0;j<IT[target].np;j++)s.expand(IT[target].pr[j],s.price(target,j),st,n1,ok);
   for(int z=0;z<NR;z++)if(n1[z]>1e-6){double lim=s.cap[z]-s.r[z];double w=min(n1[z],max(lim,s.cap[z]*.02));if(R[z]>1e-9)tt=max(tt,w/R[z]);else never=true;}
   if(!never&&tt>0)dt=min(dt,max(20.,ceil(tt/20)*20));}
  if(s.k<s.mk)dt=min(dt,max(20.,min(200.,(floor(s.k)+1-s.k)*100)));
  if(s.k<1&&s.c[I_b_field]<30)dt=min(dt,100.);
  if(R[R_catnip]<0)dt=min(dt,max(20.,s.r[R_catnip]/-R[R_catnip]));
  if(R[R_faith]>0){double sp=s.r[R_faith]+R[R_faith]*dt-s.cap[R_faith];if(sp>0)s.worship+=sp*(s.h(I_r_solarchant)?1.1:1);}
  for(int z=0;z<NR;z++)if(R[z]){s.r[z]=min(max(s.r[z],s.cap[z]*0+min(s.r[z],s.cap[z])),s.cap[z]);s.r[z]=max(0.,min(s.cap[z],s.r[z]+R[z]*dt));}
  if(s.k<s.mk&&s.r[R_catnip]>0)s.k=min(s.mk,s.k+.01*dt);
  if(s.t<2000)s.r[R_catnip]=min(s.cap[R_catnip],s.r[R_catnip]+dt*.5); // hand gathering in the first half year
  // refine surplus early
  if(kk<12&&need[R_wood]>0&&s.r[R_catnip]>(kk>0?.55*s.cap[R_catnip]:600)){double u=min(s.r[R_catnip]-(kk>0?.55*s.cap[R_catnip]:600),need[R_wood]*100);s.r[R_catnip]-=u;s.r[R_wood]=min(s.cap[R_wood],s.r[R_wood]+u/100);}
  if(o.hook)o.hook(s,dt,tr); // read-only observer (snap_model.cpp)
  s.t+=dt;
  if(s.steps%64==0)s.derive(o);
 }
 if(outS)*outS=s;int left=0;for(size_t p=head;p<q.size();p++)left+=q[p].n;
 return{T,s.k,s.t/4000,s.steps,left};
}
static int findItem(const string&n){for(int i=0;i<NI;i++)if(n==IT[i].name)return i;return -1;}
static vector<Gene> loadPlan(const char*f){vector<Gene>g;FILE*fp=fopen(f,"r");char b[128];int n;while(fscanf(fp,"%127s %d",b,&n)==2){int i=findItem(b);if(i>=0)g.push_back({(short)i,(short)n});}fclose(fp);return g;}
