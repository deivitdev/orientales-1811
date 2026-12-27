/** What is under the pointer. */
import { hull, hyp, inside } from '../core/math';
import { PROP } from '../data/texts';
import { toScr } from '../render/camera';
import { view } from '../render/state';
import { P } from '../sim/projection';
import { sim } from '../sim/state';

// the dog under the pointer, unless a person is closer to it
export function dogAt(px,py,r){const d=near(sim.G.dogs,px,py,9,r);if(!d)return null;const D=(e,z)=>{const[x,y]=toScr(e.x,e.y,z);return hyp(x-px,(y-py)*.8)},me=D(d,9);return[...sim.G.foes.filter(f=>!f.carried),...sim.G.units.filter(u=>!u.npc&&!u.gone)].some(e=>D(e,'down' in e&&e.down?5:20)<me)?null:d}
export function near(list,px,py,z,r){let b=null,bd=r;for(const e of list){const[x,y]=toScr(e.x,e.y,e.down?5:z),d=hyp(x-px,(y-py)*.8);if(d<bd){bd=d;b=e}}return b}
// roof, walls and door all count as the building
export const bldAt=(px,py)=>{const X=(px-view.vw/2)/view.cam.z+view.cam.x,Y=(py-view.vh/2)/view.cam.z+view.cam.y;return sim.G.bld.filter(b=>{const q=[[b.x0,b.y0],[b.x1,b.y0],[b.x1,b.y1],[b.x0,b.y1]],z=PROP[b.k][2];return inside(hull([...q.map(v=>P(...v)),...q.map(v=>P(...v,z))]),X,Y)}).pop()};
export const hazAt=(px,py)=>sim.G.haz.find(h=>{if(h.done||h.roll)return false;const p=toScr(h.x,h.y,h.ty==='wasps'?38:h.ty==='cart'?18:8);return hyp(p[0]-px,p[1]-py)<(h.ty==='cart'?28:19)*Math.max(.8,view.cam.z)});
export const canHit=u=>u.inv.coin||u.k==='n'&&u.ammo.arrow>0||u.k==='g'&&u.ammo.bolas>0;
export const boxAt=(x,y)=>sim.G.loot.find(b=>b.items.length&&hyp(b.x-x-.25,b.y-y-.25)<.85);
