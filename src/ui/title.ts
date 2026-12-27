/** Switching screens, and the title screen. */
import { musicLabel } from '../audio/audio';
import { $ } from '../core/dom';
import type { Text } from '../core/i18n';
import { locale, tr } from '../core/i18n';
import { store } from '../core/store';
import type { Campaign } from '../data/campaigns';
import { CAMPAIGNS, isOpen } from '../data/campaigns';
import { DIF } from '../data/difficulty';
import { LV } from '../data/levels';
import { UI } from '../data/texts';
import { cv } from '../render/canvas';
import { poster } from '../render/poster';
import { prog } from './results';
import { keptGame } from './session';
import { ui } from './state';

export function setScreen(s){ui.screen=s;$('title').hidden=s!=='title';$('hud').hidden=s!=='game';if(s==='title')drawTitle();ui.hudKey=''}
const best=b=>{const by=b.by||{1:b.m},k=Math.max(...Object.keys(by).map(Number));return[k,by[k]]};
/** The introduction and the epilogue of a campaign, to read again. */
function tales(c: Campaign,p: Record<number,unknown>){const i=CAMPAIGNS.indexOf(c),t: [string,Text][]=[];if(c.intro&&(store.get('read',{})[c.from]||LV.some((_,q)=>q>=c.from&&q<=c.to&&p[q])))t.push(['intro',UI.intro]);if(c.end&&p[c.to])t.push(['end',UI.epilogue]);
 return t.length?`<div class="tales">${t.map(([k,n])=>`<button data-tale="${k}" data-c="${i}">${tr(n)}</button>`).join('')}</div>`:''}
export function drawTitle(){const au=keptGame()?.d,name=LV[au?.G.lvl]?.n;$('cont').hidden=!au;$('cont').textContent=name?tr(['Continue: ','Continuar: '])+tr(name):tr(UI.cont);musicLabel();document.documentElement.lang=locale.lang==='es'?'es-UY':'en';cv.setAttribute('aria-label',tr(['Game map','Mapa del juego']));$('tag').textContent=tr(UI.tag);$('note').textContent=tr(UI.note);$('lang').textContent=locale.lang==='es'?'English':'Español';const p=prog();
 const card=(i: number)=>{const l=LV[i],open=isOpen(i,p),b=p[i];return`<button data-l="${i}" ${open?'':'disabled'}><small>${tr(l.d)}</small><h3>${tr(l.n)}</h3><p>${tr(l.s)}</p><b>${!open?tr(UI.locked):b?tr(['Completed on ','Completada en '])+tr(DIF[best(b)[0]].n).toLowerCase()+', '+best(b)[1]+tr([' of 4 honours',' de 4 honores']):tr(UI.start)}</b></button>`};
 $('cards').innerHTML=CAMPAIGNS.map(c=>`<section><header><h2>${tr(c.n)}</h2><p>${tr(c.s)}</p>${tales(c,p)}</header><div class="trio">${LV.slice(c.from,c.to+1).map((_,q)=>card(c.from+q)).join('')}</div></section>`).join('');poster()}
