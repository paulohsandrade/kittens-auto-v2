#include "sim.h"
// Read-only views of sim.h for tools/harness/fase1_snap.py. Output lines: "S year key value".
//   snap_model PLAN WINDOW Y1,Y2,..   the model's own trajectory at those years
//   snap_model --state FILE           sim.h formulas applied to real game states (same buildings and jobs)
static const int RES[]={R_wood,R_minerals,R_coal,R_iron,R_titanium,R_gold,R_science,R_manpower,R_culture,R_faith,R_oil,R_catnip};
static void out(int y,const string&k,double v){printf("S %d %s %.9g\n",y,k.c_str(),v);}
static void common(int y,const Sim&s){
 out(y,"k",floor(s.k));out(y,"maxk",s.mk);out(y,"hap",s.hap);
 for(int z:RES){out(y,string("cap.")+RN[z],s.cap[z]);}
 out(y,"ti_trade",s.tiT);out(y,"catcost",s.tmp_);double fi=0,fp=0;for(int q=0;q<4;q++){fi+=s.ironT(q)/4;fp+=s.plateT(q)/4;}out(y,"iron_trade",fi);out(y,"plate_trade",fp);}
// ---- trajectory
static vector<int>YS;static size_t yi=0;static double cumTr=0,gProd=0,gWaste=0,gTrade=0;
static void hook(const Sim&s,double dt,double tr){
 while(yi<YS.size()&&s.t/4000>=YS[yi]){int y=YS[yi++];common(y,s);
  out(y,"trades",cumTr);out(y,"gold_prod",gProd);out(y,"gold_waste",gWaste);out(y,"gold_trade",gTrade);
  for(int z:RES){out(y,string("res.")+RN[z],s.r[z]);out(y,string("rate.")+RN[z],s.rate[z]);}
  out(y,"res.ship",s.r[R_ship]);out(y,"res.slab",s.r[R_slab]);
  const char*J[]={"woodcutter","farmer","scholar","hunter","miner","priest","geologist"};for(int j=0;j<NJ;j++)out(y,string("job.")+J[j],s.job[j]);
  for(int i=0;i<NI;i++)if(s.c[i])out(y,string("c.")+IT[i].name,s.c[i]);}
 cumTr+=tr*dt;double g=s.rate[R_gold]+tr*15;gProd+=g*dt;gTrade+=tr*15*dt;if(s.r[R_gold]>=s.cap[R_gold]*.999&&g>0)gWaste+=g*dt;}
// ---- same-state formulas. FILE blocks: "Y year ticks season worship smelterOnFraction k" then "c name n", "r res value", "j job n", ending "E".
static void state(const char*f){FILE*fp=fopen(f,"r");char a[32],b[128];
 while(fscanf(fp,"%31s",a)==1){if(strcmp(a,"Y"))continue;int y,season;double t,w,smF,k;if(fscanf(fp,"%d %lf %d %lf %lf %lf",&y,&t,&season,&w,&smF,&k)!=6)break;
  Sim s;Opt o;double jf=0,jw=0,js=0,jh=0,jm=0,jp=0,jg=0;s.t=t;s.worship=w;s.k=k;s.keep=true;double v;
  while(fscanf(fp,"%31s",a)==1&&strcmp(a,"E")){if(fscanf(fp,"%127s %lf",b,&v)!=2)break;string n=b;
   if(*a=='c'){int i=findItem(n);if(i>=0)s.c[i]=(short)v;else out(y,"unknown."+n,v);}
   else if(*a=='r'){for(int z=0;z<NR;z++)if(n==RN[z])s.r[z]=v;}
   else{if(n=="farmer")jf=v;else if(n=="woodcutter")jw=v;else if(n=="scholar")js=v;else if(n=="hunter")jh=v;else if(n=="miner")jm=v;else if(n=="priest")jp=v;else if(n=="geologist")jg=v;}}
  s.derive(o);common(y,s);
  double pg=s.h(I_t_archeology)?.015*s.hap*1.1:0;
  out(y,"rate.wood",jw*s.mulW-s.smWood*smF);out(y,"rate.minerals",(s.h(I_b_mine)?jm*s.mulM:0)-s.smMin*smF);
  out(y,"rate.coal",s.bcoal+jg*pg);out(y,"rate.iron",s.biron*smF);out(y,"rate.gold",s.bgold*smF+(s.h(I_u_geodesy)?jg*.0008*s.goldMul:0));
  out(y,"rate.titanium",0);out(y,"rate.science",s.h(I_b_library)?js*s.mulS:0);out(y,"rate.manpower",jh*s.mulH);
  out(y,"rate.culture",s.bcul);out(y,"rate.faith",s.bfaith+jp*.0015*s.hap*s.faithMul);out(y,"rate.oil",.02*s.c[I_b_oilWell]*(s.h(I_u_pumpjack)?1.45:1));
  out(y,"rate.catnip",s.basecat*Sim::seasonMul(season)+jf*s.catFarm-s.cons);}
 fclose(fp);}
int main(int c,char**v){
 if(c>2&&!strcmp(v[1],"--state")){state(v[2]);return 0;}
 auto g=loadPlan(v[1]);Opt o;o.window=atoi(v[2]);for(char*p=strtok(v[3],",");p;p=strtok(nullptr,","))YS.push_back(atoi(p));
 o.hook=hook;auto r=run(g,o);printf("END %.1f %.0f\n",r.T<1e8?r.T:-1,r.k);}
