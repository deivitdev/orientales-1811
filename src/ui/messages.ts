/** The one-line message over the action bar. */
import type { Text } from '../core/i18n';
import { $ } from '../core/dom';
import { tr } from '../core/i18n';
import { ui } from './state';

export function showMessage(s: Text,bad?: boolean){const m=$('msg');m.textContent=tr(s);m.className='on'+(bad?' bad':'');ui.msgT=3.2}
