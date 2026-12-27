/** Switching screens, and the title screen. */
import { musicLabel } from '../audio/audio';
import { $ } from '../core/dom';
import { locale, tr } from '../core/i18n';
import { store } from '../core/store';
import { DIF } from '../data/difficulty';
import { LV } from '../data/levels';
import { UI } from '../data/texts';
import { cv } from '../render/canvas';
import { poster } from '../render/poster';
import { ui } from './state';

export function setScreen(s){ui.screen=s;$('title').hidden=s!=='title';$('hud').hidden=s!=='game';if(s==='title')drawTitle();ui.hudKey=''}
const best=b=>{const by=b.by||{1:b.m},k=Math.max(...Object.keys(by).map(Number));return[k,by[k]]};
export const prog=()=>store.get('prog',{});
export function drawTitle(){const au=store.get('auto',null);$('cont').hidden=!au?.G||!LV[au.G.lvl];if(!$('cont').hidden)$('cont').textContent=tr(['Continue: ','Continuar: '])+tr(LV[au.G.lvl].n);musicLabel();document.documentElement.lang=locale.lang==='es'?'es-UY':'en';cv.setAttribute('aria-label',tr(['Game map','Mapa del juego']));$('tag').textContent=tr(UI.tag);$('note').textContent=tr(UI.note);$('lang').textContent=locale.lang==='es'?'English':'Español';const p=prog();
 $('cards').innerHTML=LV.map((l,i)=>{const open=!i||p[i-1],b=p[i];return`<button data-l="${i}" ${open?'':'disabled'}><small>${tr(l.d)}</small><h2>${tr(l.n)}</h2><p>${tr(l.s)}</p><b>${!open?tr(UI.locked):b?tr(['Completed on ','Completada en '])+tr(DIF[best(b)[0]].n).toLowerCase()+', '+best(b)[1]+tr([' of 4 honours',' de 4 honores']):tr(UI.start)}</b></button>`}).join('');poster()}
