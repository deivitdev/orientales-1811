/** Element lookup and media queries. */

export const $=(id: string): any=>document.getElementById(id);
export const touchy=matchMedia('(pointer:coarse)'),small=()=>innerWidth<=700||innerHeight<=500;
export const still=matchMedia('(prefers-reduced-motion:reduce)');
