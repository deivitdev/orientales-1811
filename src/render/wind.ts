/** Wind, shared by plants, cloth, smoke and flags. Visual only. */
import { still } from '../core/dom';
import { view } from './state';

export const wind=(x,y)=>still.matches?0:.35+Math.sin(view.clock*1.7-(x+y)*.34)*.6+Math.sin(view.clock*.63-x*.21+y*.1)*.5;
