#include "sim.h"
// args: plan trace.pop(file of "year k") ; compares the population curve
int main(int c,char**v){auto g=loadPlan(v[1]);Opt o;if(c>3)o.window=atoi(v[3]);if(c>4)o.cal=atof(v[4]);if(c>5)o.luxShare=atof(v[5]);Sim s;vector<pair<double,int>>lg;auto r=run(g,o,&s,&lg);
 FILE*f=fopen(v[2],"r");double y,k;vector<pair<double,double>>tr;while(fscanf(f,"%lf %lf",&y,&k)==2)tr.push_back({y,k});
 printf("T %.1f k %.0f end %.1f left %d steps %d\n",r.T,r.k,r.t,r.left,r.steps);
 size_t li=0;int cnt[NI]={0};printf("year real/model(housing): ");for(auto&p:tr)if(fmod(p.first,25)==0){while(li<lg.size()&&lg[li].first/4000<=p.first)cnt[lg[li++].second]++;printf("%.0f:%.0f/%d ",p.first,p.second,2*cnt[I_b_hut]+cnt[I_b_logHouse]+cnt[I_b_mansion]);}puts("");}
