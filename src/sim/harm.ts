/** Damage, knock-outs and the end of the mission. */
import type { HeroId } from '../data/skills';
import type { Down, Foe, Unit } from './types';
import type { Text } from '../core/i18n';
import { named } from '../data/history';
import { HERO } from '../data/skills';
import { say } from './host';
import { fx, isBoss } from './rules';
import { endSong } from './song';
import { sim } from './state';

export function end(win: boolean,why?: Text){if(sim.G.over)return;sim.G.over={win,why}}
export function hurt(u: Unit,n: number){if(u.hp<=0||u.gone)return;u.hp-=n;fx('hit',{x:u.x,y:u.y});endSong(u);if(u.hp<=0){u.hp=0;end(false,u.k==='scout'?['The wounded scout has died, and Rivera\'s men have lost their guide.','Murió el baqueano herido, y la gente de Rivera se quedó sin guía.']:u.npc?['A cart was lost, and a family with it.','Se perdió una carreta, y con ella una familia.']:u.k==='m'?['The messenger has fallen, and the letters with him.','Cayó el chasque, y con él las cartas.']:[HERO[u.k as HeroId].n+' has fallen.',HERO[u.k as HeroId].n+' cayó.'])}}
export function knock(f: Foe,how: Down,t=0){if((f.named||f.role)&&how==='dead'){how='out';t=90}if(isBoss(f)&&how==='bolas')t=9;if(how==='tied'&&f.named&&f.named===sim.L.boss){sim.G.bossTied=1;say([named(f.named,0)+' is tied up',named(f.named,1)+' quedó atado'])}f.down=how;f.dt=t;f.path=[];f.talk=null;if(f.tune)delete f.tune;f.st='patrol';f.met=0;f.shout=0;f.found=0;f.hold=0;f.srch=null;f.help=null;f.seen=0;f.dtm=0;f.missed=0;f.flee=0;if(how==='dead')sim.G.kills++;if(how==='tied')sim.G.tied++}
// accidents: nobody suspects an attack, so no alarm; people are knocked out, not killed
export const knockOut=(f: Foe)=>{if(f.down)return;knock(f,'out',90);fx('hit',{x:f.x,y:f.y})};
