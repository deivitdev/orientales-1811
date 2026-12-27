/** Starts a mission and advances it. The step is fixed at 1/30 s by the loop. */
import type { HeroId } from '../data/skills';
import type { Game, Hazard, House, Unit } from './types';
import { PI } from '../core/math';
import { DIF } from '../data/difficulty';
import { HIST } from '../data/history';
import { LV } from '../data/levels';
import { AB } from '../data/skills';
import { rollCall } from './alert';
import { updDog } from './dogs';
import { updFoe } from './foes';
import { end } from './harm';
import { fuses } from './fuse';
import { hazards } from './hazards';
import { host, say } from './host';
import { deadEnd, goals, regroup } from './goals';
import { itemLeft } from './inventory';
import { setMap } from './map';
import { findPath } from './path';
import { facing } from './projection';
import { fx, inExit, unit } from './rules';
import { smokes } from './smoke';
import { songs } from './song';
import { mkFoe } from './spawn';
import { sim } from './state';
import { tracks } from './tracks';
import { explode, updUnit } from './units';

export function newGame(i: number){facing.turn=0;sim.L=LV[i];setMap(i);
 const mk=(k: string,x: number,y: number)=>({id:k,k,x,y,ang:-.8,hp:DIF[sim.dif].hp,low:0,run:0,path:[],ord:null,act:null,ph:0,ammo:{},cd:0,blown:0,carry:null,step:0,inv:{...(({g:{charque:1},n:{coin:2},s:{coin:1,mate:1},j:{charque:1},z:{coin:2,mate:1}} as Record<string,Unit['inv']>)[k]||{})},fast:0,disg:0}) as unknown as Unit;
 sim.G={lvl:i,dif:sim.dif,t:0,units:Object.entries(sim.L.team).map(([k,p])=>{const u=mk(k,...p);for(const a of AB[k as HeroId])if(a in sim.L.ammo)u.ammo[a]=sim.L.ammo[a];return u}),
  foes:sim.L.foes.map((f,q)=>mkFoe('f'+q,f[0],f[1])),objs:Object.fromEntries(sim.L.objs.map(o=>[o.id,{done:0,p:0}])),kegs:[],alarm:0,alarms:0,waves:0,kills:0,tied:0,over:null,boom:[],loot:[],routes:0,lines:null} as unknown as Game;
 for(const[q,l]of sim.L.loot.entries()){const s=l[4]?[l[1],l[2]]:Object.values(sim.L.team)[0]!,p=l[4]?[]:findPath(s[0],s[1],l[1],l[2]),e=p[p.length-1]||s;sim.G.loot.push({id:'b'+q,ty:l[0],x:e[0],y:e[1],items:[...l[3]]})}
 sim.G.bossTied=0;for(const k in sim.L.named){const f=sim.G.foes[+k];f.named=sim.L.named[+k];f.loot=[...HIST[f.named].loot];if(f.named===sim.L.boss)for(let q=0;q<(sim.L.escort&&Math.max(1,sim.L.escort+DIF[sim.dif].esc));q++){const e=mkFoe('e'+q,'s',[[f.x-.9,f.y+(q?-.9:.9),3]]);e.esc=f.id;e.slot=q?-1:1;sim.G.foes.push(e)}}
 sim.G.prints=[];sim.G.pn=0;sim.G.dogs=(sim.L.dogs||[]).map((q,i)=>{const h=sim.G.foes[q];return{id:'k'+i,h:h.id,x:h.x+.8,y:h.y+.6,hx:h.x,hy:h.y,ang:0,path:[],st:'heel',met:0,t:0,cd:0,ph:i*3,rp:0,tgt:null}});
 sim.G.haz=sim.L.haz.map((h,q)=>({id:'h'+q,ty:h[0],x:h[1],y:h[2],x0:h[1],y0:h[2],tx:h[3],ty2:h[4],done:0,roll:0,v:0,burn:0,hit:[]}) as Hazard);sim.G.swarm=null;
 sim.G.bld=sim.M.st.filter(s=>s.k==='ranch'||s.k==='chapel').map(s=>{const I=sim.L.inside[s.x0+','+s.y0]||[0,[]],wide=s.k==='chapel'||s.x1-s.x0>=s.y1-s.y0;return{id:'d'+s.x0+'_'+s.y0,k:s.k,x0:s.x0,y0:s.y0,x1:s.x1,y1:s.y1,hh:s.hh,x:wide?(s.x0+s.x1)/2:s.x1+.55,y:wide?s.y1+.55:(s.y0+s.y1)/2,guard:I[0],items:[...I[1]],known:0} as House})
 for(const[q,c]of(sim.L.carts||[]).entries())sim.G.units.push({...mk('c'+q,...c),k:'cart',npc:1,hp:6,ang:PI});
 if(sim.L.scout)sim.G.units.push({...mk('scout',...sim.L.scout),npc:1,hp:1,inv:{}});for(const k in sim.L.roles)sim.G.foes[+k]!.role=sim.L.roles[+k];if(sim.L.bonus?.k==='silence')sim.G.shots=0;
 sim.events=[];host.missionReset()}
export function update(dt: number){if(sim.G.over)return;sim.G.t+=dt;if(sim.G.alarm>0){sim.G.alarm-=dt}
 for(const u of sim.G.units)updUnit(u,dt);for(const f of sim.G.foes)updFoe(f,dt);rollCall(dt);hazards(dt);smokes(dt);songs(dt);fuses(dt);tracks(dt);for(const d of sim.G.dogs)updDog(d,dt);sim.G.routes=Math.max(0,sim.G.routes-dt);
 for(const k of sim.G.kegs){k.t-=dt}const ex=sim.G.kegs.filter(k=>k.t<=0);sim.G.kegs=sim.G.kegs.filter(k=>k.t>0);ex.forEach(explode);
 const c=sim.G.objs.carts;if(c&&c.go&&!c.done&&sim.G.units.every(u=>!u.npc||u.gone)){const o=sim.L.objs.find(o=>o.id==='carts');c.done=1;fx('ok');regroup(o);say(o?.ok||['The families are aboard. Join them!','Las familias están a bordo. ¡Sumate!'])}
 goals();
 const main=sim.L.objs.filter(o=>!o.exit).every(o=>sim.G.objs[o.id].done);
 if(main&&!(sim.L.herd?.wait&&sim.G.t-(sim.G.herd??sim.G.t)<sim.L.herd.wait)&&sim.G.units.every(u=>u.npc||inExit(u))){sim.G.objs.exit.done=1;end(true)}
 const j=unit('j');if(j&&!sim.G.over&&j.ammo.keg!<=0&&!itemLeft('powder')&&!sim.G.bld.some(b=>b.items.includes('powder'))&&!sim.G.kegs.length&&sim.L.objs.some(o=>o.blow&&!sim.G.objs[o.id].done))end(false,['No powder left to finish the job.','No queda pólvora para terminar el trabajo.']);
 if(!sim.G.over){const why=deadEnd();if(why)end(false,why)}
}
