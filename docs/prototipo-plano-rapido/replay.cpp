#include "sim.h"
int main(int c,char**v){auto g=loadPlan(v[1]);Opt o;if(c>2)o.window=atoi(v[2]);if(c>3)o.cal=atof(v[3]);Sim s;vector<pair<double,int>>lg;auto r=run(g,o,&s,&lg);
 printf("genes %zu T %.1f k %.0f endyear %.1f steps %d left %d\n",g.size(),r.T,r.k,r.t,r.steps,r.left);
 double nx=0;int cnt[NI]={0};double hk=0;for(auto&e:lg){cnt[e.second]++;double k=2*cnt[I_b_hut]+cnt[I_b_logHouse]+cnt[I_b_mansion];(void)hk;while(e.first/4000>=nx){printf("y%.0f housing %.0f\n",nx,k);nx+=50;}}
 for(int i=0;i<NI;i++)if(IT[i].ratio>1&&s.c[i])printf("%s %d  ",IT[i].name,s.c[i]);puts("");
 for(int i=0;i<18;i++)printf("%s %.0f/%.0f ",RN[i],s.r[i],s.cap[i]);puts("");
 auto t0=chrono::steady_clock::now();int N=300;double z=0;for(int i=0;i<N;i++)z+=run(g,o).steps;double d=chrono::duration<double>(chrono::steady_clock::now()-t0).count();printf("ms/game %.3f => %.0f games/h/thread (%.0f)\n",d/N*1e3,3600*N/d,z);}
