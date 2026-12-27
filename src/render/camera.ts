/** Canvas size, conversions between screen and map, and moving or turning the view. */
import { $, still } from '../core/dom';
import { cv, mkc } from './canvas';
import { poster } from './poster';
import { view } from './state';
import { P, TH, TW, facing, orderStatics, unP, viewH, viewW } from '../sim/projection';
import { unit } from '../sim/rules';
import { session, sim } from '../sim/state';
import { ui } from '../ui/state';

// forgets everything that was drawn for another map or another view
export function resetLayers(){view.ground=null;view.mini0=null;view.parts=[];view.flocks=[];view.bakedFor=null}
function applyView(){orderStatics();resetLayers()}
export function size(){view.dpr=Math.max(Math.min(1,devicePixelRatio||1),Math.min(2,devicePixelRatio||1)*view.res);view.vw=cv.clientWidth||innerWidth;view.vh=cv.clientHeight||innerHeight;cv.width=view.vw*view.dpr;cv.height=view.vh*view.dpr;view.lightC=mkc(Math.ceil(view.vw/4),Math.ceil(view.vh/4));view.shC=mkc(Math.ceil(view.vw/2),Math.ceil(view.vh/2));poster()}
export const toWorld=(px,py)=>unP((px-view.vw/2)/view.cam.z+view.cam.x,(py-view.vh/2)/view.cam.z+view.cam.y);
export const toScr=(x,y,z=0)=>{const p=P(x,y,z);return[(p[0]-view.cam.x)*view.cam.z+view.vw/2,(p[1]-view.cam.y)*view.cam.z+view.vh/2]};
export function clampCam(){const R=viewW()*TW,Lx=-viewH()*TW,B=(sim.M.w+sim.M.h)*TH;view.cam.x=Math.max(Lx+100,Math.min(R-100,view.cam.x));view.cam.y=Math.max(60,Math.min(B+view.vh*.12/view.cam.z,view.cam.y))}
export const snap=mkc(1,1);
export function turnView(d){if(ui.screen!=='game'||!sim.G||!$('dlg').hidden)return;const u=unit(session.sel[0]),s=u&&toScr(u.x,u.y),near=s&&s[0]>0&&s[0]<view.vw&&s[1]>0&&s[1]<view.vh,[wx,wy]=toWorld(view.vw/2,view.vh/2);
 if(!still.matches){snap.width=cv.width;snap.height=cv.height;snap.getContext('2d').drawImage(cv,0,0);view.spin={t:.32,d}}
 facing.turn=(facing.turn+d+4)%4;applyView();ui.camV=null;if(near)center(u);else{[view.cam.x,view.cam.y]=P(wx,wy);clampCam()}ui.hoverKey='';ui.hudKey=''}
export function center(u){[view.cam.x,view.cam.y]=P(u.x,u.y,18);view.cam.y+=($('bar').offsetHeight-($('top').offsetHeight>view.vh*.4?44:0))/2/view.cam.z;clampCam()}
