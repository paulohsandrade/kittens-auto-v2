#include "sim.h"
// args: plan window ; prints "T k endyear" and then one "tick item" line per model purchase (same format as follow.js logs)
int main(int c,char**v){auto g=loadPlan(v[1]);Opt o;if(c>2)o.window=atoi(v[2]);Sim s;vector<pair<double,int>>lg;auto r=run(g,o,&s,&lg);
 printf("%.1f %.0f %.1f\n",r.T<1e8?r.T:-1,r.k,r.t);for(auto&e:lg)printf("%.0f %s\n",e.first,IT[e.second].name);}
