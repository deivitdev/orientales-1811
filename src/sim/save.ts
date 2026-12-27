/** Compatibility with saves made by older versions. */
import { HIST } from '../data/history';
import { LV } from '../data/levels';

// fill in fields that a save made by an older version lacks
export function mend(g: any){if(!g)return;g.loot??=[];g.routes??=0;g.haz??=[];g.bld??=[];g.bossTied??=0;g.dif??=1;g.prints??=[];g.pn??=0;g.dogs??=[];delete g.npcs;g.objs??={};for(const o of LV[g.lvl]?.objs??[])g.objs[o.id]??={done:0,p:0};{const roles=LV[g.lvl]?.roles;for(const k in roles){const f=g.foes[+k];if(f&&f.id==='f'+k)f.role??=roles[+k]}}for(const f of g.foes)if(f.named&&!(f.named in HIST))delete f.named;for(const u of g.units){u.inv??={};u.fast??=0;u.disg??=0}for(const f of g.foes){f.loot??=[];f.wary??=0;f.dtm??=0;f.deep??=3;f.at??=0}}
