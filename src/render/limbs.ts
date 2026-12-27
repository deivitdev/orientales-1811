/** Two-bone limbs and strides, shared by people and animals. */
import { PI, ease, hyp } from '../core/math';
import { line } from './canvas';

// two-bone limb solved from shoulder/hip to hand/foot
export function limb(c,A,B,l1,l2,bend,w,c1,c2,X){let dx=B[0]-A[0],dy=B[1]-A[1],d=hyp(dx,dy)||.01;const m=l1+l2-.05;if(d>m){dx*=m/d;dy*=m/d;d=m}const q=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),g=Math.atan2(dy,dx)+bend*q,mx=A[0]+dx*l1/m,my=A[1]+dy*l1/m,f=Math.max(.2,X),kx=mx+(A[0]+Math.cos(g)*l1-mx)*f,ky=my+(A[1]+Math.sin(g)*l1-my)*f,ex=A[0]+dx,ey=A[1]+dy;line(c,A[0],A[1],kx,ky,w,c1);line(c,kx,ky,ex,ey,w*.88,c2);return[ex,ey]}
// foot along the stride: planted while it travels back, lifted while it swings forward
export function stride(p,R,st,lift){p=((p%1)+1)%1;if(p<st)return[R*(1-2*p/st),0];const u=(p-st)/(1-st);return[R*(-1+2*ease(u)),Math.sin(u*PI)*lift]}
