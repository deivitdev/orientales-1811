/** What a guard can see. */
import type { Foe, Unit } from './types';
import { adiff, hyp } from '../core/math';
import { los, tileOf } from './path';
import { rule } from './rules';
import { veiled } from './smoke';
import { SONG } from '../data/tuning';
import { harmless } from './song';
import { sim } from './state';

export const FOV=.6,rangeOf=(f: Foe)=>sim.L.R+rule().r+(f.ty==='o'?1:0)+(sim.G.alarm>0?1:0)+(f.wary>0?.4:0)+(sim.L.boss==='pos'&&!f.named&&sim.G.foes.some(b=>b.named==='pos'&&!b.down&&hyp(b.x-f.x,b.y-f.y)<9)?.9:0);
export function sees(f: Foe,x: number,y: number,low?: boolean|number,grass?: boolean): 0|1|2{const R=rangeOf(f),d=hyp(x-f.x,y-f.y);if(d>R)return 0;if(d>.05&&Math.abs(adiff(Math.atan2(y-f.y,x-f.x),f.ang))>FOV)return 0;if(low&&d>R*.5)return 0;if(low&&grass&&d>(f.st==='srch'?1.5:1.1))return 0;if(!los(f.x,f.y,x,y)||veiled(f.x,f.y,x,y))return 0;return d<R*.5?2:1}
export function seesUnit(f: Foe,u: Unit): 0|1|2{if(u.hp<=0||u.gone||u.npc&&!u.go)return 0; // carts wait out of sight until the signal
 if(harmless(f,u)||f.tune&&hyp(u.x-f.x,u.y-f.y)>SONG.near)return 0;if(u.k==='s'&&f.ty==='s'&&u.blown<=0)return 0;if(u.disg>0&&u.blown<=0&&hyp(u.x-f.x,u.y-f.y)>(f.ty==='s'?1.1:rangeOf(f)*.45))return 0;const t=tileOf(u);return sees(f,u.x,u.y,u.low||t==='~',t==='t'||t==='~')}
