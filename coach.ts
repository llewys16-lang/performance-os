export type Run={id:string;d:string;km:number;min:number;hr:number;cad:number;stride:number;rpe:number;notes:string}
export type Gym={id:string;d:string;focus:string;energy:number;notes:string}
export type Profile={goal:string;block:string;bottleneck:string;solved:string[];annual:string;quarter:string;month:string;injuries:string;strength:string}
export const DEFAULT:Profile={goal:'Sub 1:30 half marathon',block:'Base build',bottleneck:'Hip strength',solved:[],annual:'',quarter:'',month:'',injuries:'IT band, calf',strength:''}
export type Insight={tone:'good'|'warn'|'bad';title:string;action:string}
const D=864e5,now=()=>Date.now()
const win=(i:number)=>[now()-D*(7*i+7),i==0?now()+D:now()-D*7*i]
const inW=(d:string,i:number)=>{const t=+new Date(d),[a,b]=win(i);return t>=a&&t<b}
const avg=(x:number[],f=0)=>x.length?x.reduce((a,b)=>a+b,0)/x.length:f
const cl=(n:number)=>Math.max(0,Math.min(100,Math.round(n)))
export function wk(runs:Run[],gyms:Gym[],i:number){
 const r=runs.filter(x=>inW(x.d,i)),g=gyms.filter(x=>inW(x.d,i)),km=r.reduce((a,b)=>a+b.km,0),min=r.reduce((a,b)=>a+b.min,0)
 return{km,n:r.length,gym:g.length,rpe:avg(r.map(x=>x.rpe)),cad:avg(r.filter(x=>x.cad).map(x=>x.cad)),hr:avg(r.filter(x=>x.hr).map(x=>x.hr)),pace:km?min/km:0,energy:avg(g.map(x=>x.energy),6)}}
export function analyse(runs:Run[],gyms:Gym[]){
 const W=[0,1,2,3].map(i=>wk(runs,gyms,i)),w=W[0],prev=avg([W[1].km,W[2].km,W[3].km]),ramp=prev>0?w.km/prev:1
 const rpe=w.rpe||5,recovery=cl(w.energy*6+(10-rpe)*4)
 const execution=cl((w.n/3+w.gym/4)/2*100),cons=cl(W.filter(x=>x.n+x.gym>=4).length/4*100)
 const progression=cl(100-Math.abs(ramp-1.05)*200)
 const risk=cl((ramp>1.1?(ramp-1)*200:0)+(rpe>7?25:0)+(100-recovery)*.3+(W[1].cad&&w.cad&&w.cad<W[1].cad-3?15:0))
 const score=cl(.25*cons+.2*recovery+.25*execution+.15*progression+.15*(100-risk))
 const ins:Insight[]=[]
 if(ramp>1.3)ins.push({tone:'bad',title:`Mileage up ${Math.round((ramp-1)*100)}% vs 3-week average`,action:'Cut remaining volume by 20% and keep every run easy.'})
 else if(ramp>1.1)ins.push({tone:'warn',title:'Mileage ramping faster than 10%',action:'Hold volume flat next week before adding more.'})
 else if(ramp>=.9&&w.km>0)ins.push({tone:'good',title:'Load progression is controlled',action:'Add ~5% next week if recovery stays above 65.'})
 if(recovery<55)ins.push({tone:'bad',title:`Recovery low (${recovery})`,action:'Swap the next quality session for easy running and protect 8h sleep.'})
 if(W[1].cad&&w.cad&&w.cad<W[1].cad-3)ins.push({tone:'warn',title:'Cadence dropping: fatigue or form drift',action:'Add 4x20s strides and drills; check calf and hip strength work.'})
 if(W[1].pace&&w.pace&&w.pace<W[1].pace*.98)ins.push({tone:'good',title:'Average pace improving',action:'Bank it: keep 80/20 intensity rather than pushing more.'})
 if(w.hr&&W[1].hr&&w.hr>W[1].hr+4&&Math.abs(w.pace-W[1].pace)<.1)ins.push({tone:'warn',title:'Heart rate up at same pace',action:'Early fatigue sign. Take an easy day and review sleep and fuelling.'})
 if(w.gym<3)ins.push({tone:'warn',title:`Only ${w.gym} gym sessions this week`,action:'Strength is injury insurance. Book the missed session, hips and calves first.'})
 if(w.n<3)ins.push({tone:'warn',title:'Run frequency below 3',action:'Frequency beats single big runs. Add one short easy run.'})
 if(cons>=75)ins.push({tone:'good',title:'Consistency is a strength',action:'Protect the routine; add no new variables.'})
 if(!ins.length)ins.push({tone:'warn',title:'Not enough data yet',action:'Log 2 weeks of runs and gym sessions to unlock pattern detection.'})
 return{W,w,ramp,rolling4:avg(W.map(x=>x.km)),recovery,execution,risk,score,cons,progression,ins}}
