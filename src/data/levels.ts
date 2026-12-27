/** The missions: texts, map, guards and objectives. Those of 1811 are here, those of 1825 in crusade.ts. */
import type { Level } from '../sim/types';
import { PI, hyp } from '../core/math';
import { CRUSADE } from './crusade';
import { FUSE, word } from './tuning';

// guard: [type, [[x,y,wait,facing],...]]   type s = soldier, o = officer
const E=0,SO=PI/2,WE=PI,NO=-PI/2;
export const LV: Level[]=[
{side:'royal',song:'m0',tutorial:1,mist:[7.5,9,.2],fin:['The letters ride on to Artigas, and so do the horses.','Las cartas siguen viaje hacia Artigas, y los caballos también.'],
 n:['The King\'s horses','La caballada del Rey'],d:['April 1811, near San José','Abril de 1811, cerca de San José'],s:['Dawn rescue at an estancia','Rescate al alba en una estancia'],
 story:['Since the cry of Asencio the countryside has risen against Montevideo. At an occupied estancia, royalists hold a messenger who carries letters for Artigas, and a herd the rebels badly need.','Desde el grito de Asencio la campaña se alzó contra Montevideo. En una estancia ocupada, los realistas retienen a un chasque con cartas para Artigas y una caballada que los rebeldes necesitan.'],
 tip:['The creek can be waded only at the two fords, but Ñandú can swim anywhere. The horses fear smoke: once Cimarrón has opened the corral, one smoke arrow from Ñandú behind them sends them out, and every nearby guard after them.','El arroyo solo se cruza por los dos pasos, pero Ñandú nada por cualquier parte. Los caballos le temen al humo: cuando Cimarrón abra el corral, una flecha de humo de Ñandú detrás de ellos los hace salir, y todos los guardias cercanos van a ir atrás.'],
 amb:[222,200,192],sun:[-1,.36],sha:.42,flags:[[20.4,13.6]],sky:'#e9b9a0',ground:'#7f9150',R:7,par:420,team:{g:[3.5,30.5],n:[4.8,31.6]},ammo:{bolas:3,arrow:3,smoke:2},barr:[23.5,14.5],
 exit:[2,3,5,5],haz:[['cart',17.3,12.6,17.1,26.4],['wood',27.7,22.3],['wasps',26.5,15.2]],named:{7:'gay'},boss:'gay',escort:1,inside:{'21,10':[1,['charque','uniform']],'32,19':[0,['coin','coin','arrows']]},loot:[['sack',8.5,20.5,['coin','straw']],['crate',27.6,9.4,['charque','arrows']],['chest',31.4,22.6,['uniform']],['sack',19.5,8.4,['mate','coin']]],size:[36,35,11],
 foes:[
  ['s',[[16.5,27.5,5,WE],[16.5,23.5,2,WE]]],
  ['s',[[16.5,6.5,4,WE],[16.5,11.5,3,WE]]],
  ['s',[[19.5,18.5,3,NO],[26.5,18.5,3,SO]]],
  ['s',[[26.5,27.5,3,WE],[26.5,21.5,2,E],[19.5,28.5,3,SO]]],
  ['s',[[29.5,9.5,0,SO]]],
  ['s',[[21.5,8.5,4,NO],[29.5,7.5,3,E]]],
  ['s',[[31.5,18.4,3,E],[31.5,24.5,3,SO]]],
  ['o',[[23.5,15.5,5,WE],[29.5,13.8,3,NO],[18.5,14.5,3,WE]]]],
 objs:[
  {id:'free',x:30.5,y:11.5,t:2,n:['Free the messenger','Liberá al chasque']},
  {id:'corral',x:22.5,y:19.6,t:1.5,who:['g'],lasts:45,n:['Cimarrón: open the corral','Cimarrón: abrí el corral'],ok:['The corral is open, but the horses stay at the back. Smoke will move them, before the gate swings shut','El corral está abierto, pero los caballos se quedan al fondo. Con humo van a salir, antes de que se cierre la tranquera'],shut:['The gate swung shut. Cimarrón has to open the corral again','Se cerró la tranquera. Cimarrón tiene que abrir el corral de nuevo']},
  {id:'drive',x:22.5,y:24.6,t:.6,who:['n'],by:{k:'smoke'},need:['corral'],n:['Ñandú: drive the herd out with smoke behind it','Ñandú: hacé salir la caballada con humo por detrás'],why:['A smoke arrow at the back of the corral will do it','Hace falta una flecha de humo al fondo del corral']},
  {id:'exit',exit:1,n:['Everyone to the northern woods','Todos al monte del norte']}],
 herd:{n:5,at:[22.5,23],way:[[22.5,20.5],[22.5,18],[38,18]],after:['drive'],v:4.5,loud:11,name:['The King\'s horses','Caballada del Rey'],say:['The herd is loose! Guards are running to the corral','¡La caballada está suelta! Los guardias corren al corral']},
 build(m){for(let j=0;j<m.h;j++){const c=12+Math.sin(j*.33)*1.1;for(let i=0;i<m.w;i++)if(Math.abs(i+.5-c)<1.7)m.set(i,j,(j>=6&&j<=7)||(j>=26&&j<=28)?'=':'~')}
  m.road([[0,28],[11,27],[17,27],[17,17],[34,17]]);m.road([[17,17],[17,7],[4,6]]);m.road([[23,17],[23,14]]);
  m.add('ranch',21,10,6,3,'B',{hh:52});m.add('ranch',32,19,3,4,'B',{hh:48});m.add('post',30,12,1,1,'o');
  m.fence(19,20,7,6,[[22,20]]);m.add('ombu',26,14,1,1,'T');m.add('ombu',7,17,1,1,'T');m.fire(24,15);
  m.grass([6,29,2.6],[9,24,2],[17.6,21,1.7],[18.6,31,2.4],[14.6,30,1.6],[28,30,2.6],[29.5,20.5,1.9],[20,6,1.9],[25,7,1.6],[33,12,1.9],[33,8,1.6],[15.5,15,1.6],[8,9,2.4],[5,5,2]);
  m.scatter(26,0,0,10,24);m.scatter(20,14,0,22,6);m.scatter(20,14,28,22,7);m.scatter(10,30,2,6,14)}},
{side:'royal',song:'m1',night:1,mist:[0,40,.07],fin:['On 18 May 1811 Artigas defeats Posadas at Las Piedras, and Montevideo comes under siege.','El 18 de mayo de 1811 Artigas vence a Posadas en Las Piedras, y Montevideo queda sitiada.'],
 n:['Eve of Las Piedras','Víspera de Las Piedras'],d:['Night of 17 May 1811','Noche del 17 de mayo de 1811'],s:['Night sabotage in the royalist camp','Sabotaje nocturno en el campo realista'],
 story:['Posadas has dug in beside the chapel of San Isidro. Artigas will attack tomorrow. In his report he counted two howitzers and two light cannons on the other side: tonight, make sure fewer of them speak.','Posadas se atrincheró junto a la capilla de San Isidro. Artigas atacará mañana. En su parte contó dos obuses y dos cañones ligeros del otro lado: esta noche, hacé que hablen menos.'],
 tip:['Soldiers let Soledad walk by, but officers (gold cone) recognise her. Under Ñandú\'s smoke not even they see her. Joaquín spikes the howitzers without a sound, and chooses between a fuse of '+word(FUSE.short)[0]+' seconds and one of '+word(FUSE.long)[0]+'.','Los soldados dejan pasar a Soledad, pero los oficiales (cono dorado) la reconocen. Bajo el humo de Ñandú, ni ellos la ven. Joaquín clava los obuses sin hacer ruido y elige entre una mecha de '+word(FUSE.short)[1]+' segundos y una de '+word(FUSE.long)[1]+'.'],
 hint:['Officers watch the map table: have Soledad beside it, and Ñandú ready with his smoke. And Rosales has to reach the southern thicket alive.','Los oficiales vigilan la mesa de campaña: poné a Soledad al lado y a Ñandú listo con el humo. Y Rosales tiene que llegar vivo al pajonal del sur.'],
 amb:[84,98,150],sun:[-.6,.38],sha:.58,flags:[[20.6,20.6],[30.6,8.4],[9.5,24.4]],dogs:[3],news:['Tracks give you away: guards who find your footprints on the dirt roads follow them, even if you crawl. There is also a guard dog, and it smells you in the tall grass. Throw it charque to keep it busy.','Las huellas te delatan: si un guardia las encuentra en los caminos de tierra, las sigue, aunque hayas ido agachado. También hay un perro de guardia que te huele en el pajonal. Tirale charque para entretenerlo.'],sky:'#1b2440',ground:'#5f7a4e',R:6.3,par:600,team:{g:[4.5,35.5],n:[3.5,34.2],s:[6,36.6],j:[4.8,37.2]},ammo:{bolas:3,arrow:3,drug:2,heal:2,keg:2,smoke:2},barr:[30.5,12.5],
 exit:[2,2,6,5],haz:[['cart',22.4,10.8,22.6,21.6],['wood',23.6,31.9],['wasps',13.5,27.2],['torch',31,13.4,32,15]],named:{11:'pos',12:'ros'},boss:'pos',escort:1,inside:{'16,13':[0,['charque','charque']],'25,24':[1,['orders']],'15,26':[0,['mate','coin']],'26,16':[1,['powder']]},loot:[['crate',28.5,6.8,['powder']],['chest',26.6,27.6,['uniform']],['sack',19.6,28.4,['coin','coin','charque']],['crate',20.6,15.2,['cana','arrows']],['sack',8.4,31.6,['straw','coin']]],size:[40,40,23],
 foes:[
  ['s',[[9.5,28.5,3,SO],[17.5,30.5,3,SO]]],
  ['s',[[14.5,24.5,4,WE],[14.5,18.5,3,WE]]],
  ['s',[[9.8,20.5,0,WE]]],
  ['s',[[22.5,30.5,3,SO],[31.5,33.5,3,SO]]],
  ['s',[[31.8,29.5,0,WE]]],
  ['s',[[37.5,33.5,3,NO],[37.5,25.5,3,NO]]],
  ['s',[[23.5,20.5,3,NO],[23.5,27.5,3,SO]]],
  ['s',[[32.5,21.5,4,WE],[36.5,17.5,3,E]]],
  ['s',[[24.5,12.5,3,E],[34.5,12.5,3,SO]]],
  ['s',[[15.5,8.5,3,WE],[23.5,8.5,3,SO]]],
  ['s',[[10.5,11.5,4,SO],[8.5,5.5,3,NO]]],
  ['o',[[26.5,28.5,4,SO],[31.5,24.5,3,E],[24.5,20.5,3,WE]]],
  ['o',[[29.5,10.5,5,SO],[22.5,16.5,2,WE],[20.5,29.8,3,SO]]],
  ['o',[[32.6,27.4,0,WE]]]],
 works:[{k:'alarm',x:25.5,y:20.5},{k:'arms',x:33.5,y:9.5}],
 objs:[
  {id:'plan',x:29.6,y:27.6,t:4,who:['s'],veil:1,n:['Soledad: copy Posadas\' plans under Ñandú\'s smoke','Soledad: copiá los planes de Posadas bajo el humo de Ñandú'],why:['An officer never takes his eyes off the table: Ñandú has to cover it with smoke','Un oficial no le saca los ojos a la mesa: Ñandú tiene que taparla con humo'],ok:['She has the plans. Get her away before the smoke clears','Ya tiene los planes. Que se aleje antes de que se vaya el humo']},
  {id:'guns',x:10.5,y:22.6,t:3,who:['j'],by:{k:'sabotage',of:['the howitzers','los obuses']},n:['Joaquín: spike the howitzers','Joaquín: clavá los obuses'],why:['Joaquín can spike them without a sound','Joaquín los puede clavar sin hacer ruido'],ok:['The howitzers will not speak tomorrow','Mañana los obuses no van a hablar']},
  {id:'aide',x:17,y:34,t:.4,who:['g'],by:{k:'bring',foe:12,r:1.8},n:['Cimarrón: take Rosales alive to the southern thicket','Cimarrón: llevá vivo a Rosales al pajonal del sur'],why:['Tie Rosales up and carry him here','Atá a Rosales y traelo cargado hasta acá'],ok:['Rosales tells you the rounds of the guards, and who is in each house','Rosales cuenta los recorridos de los guardias y quién hay en cada casa']},
  {id:'powder',x:35,y:29.5,blow:3,n:['Joaquín: blow up the powder store','Joaquín: volá el polvorín']},
  {id:'exit',exit:1,n:['Everyone to the northern hollow','Todos a la cañada del norte']}],
 build(m){m.road([[0,33],[12,31],[22,31],[22,18],[22,9],[36,9]]);m.road([[22,31],[38,34]]);m.road([[22,22],[34,22]]);m.road([[22,17],[11,16],[6,8]]);m.rect(22,17,3,4,',');
  m.add('chapel',16,13,4,7,'B',{hh:78});m.add('ranch',25,24,5,3,'B',{hh:52});m.add('table',29,28,1,1,'o');m.add('ranch',15,26,4,3,'B',{hh:50});m.add('ranch',26,16,4,3,'B',{hh:50});
  m.add('store',34,27,3,2,'B',{hh:50});m.add('keg',33,28,1,1,'o');m.add('tar',25,20,1,1,'o');m.add('arms',33,9,1,1,'o');
  m.add('gun',9,23,1,1,'o');m.add('gun',11,23,1,1,'o');m.wall(7,19,7,7,[[13,21],[13,22],[10,19],[8,25],[9,25]]);
  for(const[x,y]of[[26,5],[29,5],[32,5],[27,13],[31,14],[35,14]])m.add('tent',x,y,2,2,'B');
  m.fire(29,9);m.fire(21,22);m.fire(12,21);m.fire(33,24);m.fire(18,31);m.add('tree',13,26,1,1,'T',{v:1});
  m.grass([5,35,3.4],[11,34,2.2],[6,28,2.2],[5,22,2],[15.4,22,1.6],[17,34,2],[26,34,2.8],[31,30.6,1.5],[36,37,2.4],[33,18.6,1.6],[20.6,25,1.4],[23,14,1.5],[24,6.2,1.6],[12,9,2],[18,10.5,1.5],[13,13,1.6],[5,14,2.2],[4,7,2],[38,20,1.6]);
  m.scatter(20,0,8,7,22);m.scatter(18,8,0,16,7);m.scatter(20,8,32,30,8);m.scatter(10,24,0,16,4);m.scatter(8,37,8,3,28)}},
{side:'portugal',song:'m2',wave:'#ffc59a',fin:['The families cross the Uruguay and camp on the far bank, by the Ayuí. The people called this march the Redota.','Las familias cruzan el Uruguay y acampan en la otra orilla, junto al Ayuí. Los paisanos llamaron a esta marcha la Redota.'],
 n:['The Redota','La Redota'],d:['December 1811, Salto crossing','Diciembre de 1811, paso del Salto'],s:['Escort the ox carts to the river','Escoltá las carretas hasta el río'],
 story:['After the armistice a whole people follows Artigas north. In December the families begin to cross the Uruguay at Salto. In this mission a Portuguese detachment has seized the landing: open the way. Soledad has gone ahead to nurse the sick. Beside the last cart walks Zorzal, a payador who sang for the families all along the road; this evening he will sing for the guards.','Tras el armisticio, un pueblo entero sigue a Artigas hacia el norte. En diciembre las familias empiezan a cruzar el Uruguay en el Salto. En esta misión, un destacamento portugués ocupó el embarcadero: abrí el paso. Soledad se adelantó para atender a los enfermos. Al lado de la última carreta viene Zorzal, un payador que les cantó a las familias todo el camino; esta tarde les va a cantar a los guardias.'],
 tip:['The carts are slow and can be seen from afar. Clear the road before you give the signal. When Zorzal sings, soldiers and officers come to listen, though not their commander: let him play by the landing while Ñandú unties the raft.','Las carretas son lentas y se ven de lejos. Despejá el camino antes de dar la señal. Cuando Zorzal canta, los soldados y los oficiales se acercan a escuchar, aunque no el jefe: que toque cerca del embarcadero mientras Ñandú suelta la balsa.'],
 hint:['Zorzal sings while he stands still, and the guards nearby come to watch him. They still notice anybody else very close. Sing by the landing before Ñandú touches the raft.','Zorzal canta mientras está quieto, y los guardias cercanos vienen a mirarlo. Igual notan a otro que les pase muy cerca. Que cante junto al embarcadero antes de que Ñandú toque la balsa.'],
 amb:[250,196,164],sun:[-1.25,.34],sha:.42,flags:[[16.4,29.2],[23.4,21.6],[14.6,17.3]],dogs:[2],news:['There are footprints and a guard dog here too. The river helps: for a few seconds after you leave the water the dog cannot smell you, but your wet feet leave tracks.','Acá también hay huellas y un perro de guardia. El río ayuda: al salir del agua, el perro no te huele por unos segundos, pero los pies mojados dejan huellas.'],sky:'#e48a5a',ground:'#8f9150',R:7,par:720,team:{g:[36.5,34.5],n:[38,33.4],j:[35.6,36],z:[37.8,35.6]},ammo:{bolas:3,arrow:4,keg:2,smoke:3},barr:[21.5,27],
 exit:[11,17,4,4],haz:[['cart',29.8,20,18.4,19.1],['wood',16.5,27.4],['wasps',19.5,16.2],['torch',26.4,24.6,25,24]],named:{10:'man'},boss:'man',escort:2,inside:{'35,18':[0,['charque','coin']],'17,11':[1,['uniform','arrows']]},loot:[['crate',23.4,24.6,['charque','powder']],['chest',36.6,21.6,['uniform']],['sack',18.6,14.6,['arrows','coin']],['sack',33.6,35.2,['coin','coin','mate']],['chest',4.2,19.4,['orders','charque'],1]],size:[42,40,37],carts:[[39.2,31.2],[40.2,29.4]],dock:[13,19],trail:[[32.5,30.5],[31.5,20.5],[29.5,19.5]],
 foes:[
  ['s',[[32.5,26.5,3,SO],[32.5,20.5,3,NO]]],
  ['s',[[27.5,22.5,5,SO],[24.5,20.6,4,NO]]],
  ['s',[[29.5,28.5,3,E],[24.5,28.5,3,WE]]],
  ['s',[[22.5,18.5,4,E],[16.5,20.5,3,WE]]],
  ['s',[[15.8,28.5,0,WE]]],
  ['s',[[17.5,28.2,3,WE],[17.5,22.5,3,NO]]],
  ['s',[[14.8,14.5,3,NO],[14.8,21.5,3,WE]]],
  ['s',[[25.5,9.5,3,SO],[21.5,7.5,3,WE]]],
  ['s',[[30.5,13.5,3,E],[22.5,13.5,3,WE]]],
  ['s',[[36.5,15.5,3,SO],[36.5,9.5,3,NO]]],
  ['o',[[28.5,18.5,4,E],[22.5,22.5,3,WE]]],
  ['o',[[17.5,16.5,4,SO],[20.5,24.5,3,SO]]],
  ['s',[[25.6,7.6,0,SO]]]],
 works:[{k:'alarm',x:29.5,y:22.5},{k:'arms',x:26.5,y:17.5}],
 objs:[
  {id:'beacon',x:24.5,y:6.6,t:.6,prop:'beacon',who:['n'],by:{k:'smoke',foe:12,to:[33.5,9.5]},n:['Ñandú: smoke the lookout away from the signal beacon','Ñandú: sacá al vigía del fogón de señales con humo'],why:['One smoke arrow at the beacon, and he will not be able to stay there','Con una flecha de humo en el fogón, ahí no se puede quedar'],ok:['Nobody can keep watch in that smoke: the lookout moves off to the east','Con ese humo no hay quien vigile: el vigía se corre para el este']},
  {id:'battery',x:14.5,y:30.5,blow:2.8,n:['Joaquín: blow up the river battery','Joaquín: volá la batería del río'],regroup:{1:[17.5,26.5],2:[19.5,28.6],5:[16.5,27.2],10:[19,31],11:[18.4,30]},ok:['The battery is gone. The commander takes his men there, and leaves the road','Voló la batería. El jefe se lleva a su gente para allá y deja libre el camino']},
  {id:'raft',x:4.5,y:17.5,t:4,who:['n'],tune:{at:[16,20],r:5,foes:[3,6]},n:['Ñandú: untie the raft on the island while Zorzal sings to the guards of the landing','Ñandú: soltá la balsa de la isla mientras Zorzal les canta a los guardias del embarcadero'],why:['The chain rattles: Zorzal has to sing by the landing, with its two guards listening','La cadena hace ruido: Zorzal tiene que cantar junto al embarcadero, con los dos guardias escuchando'],ok:['The raft is free','La balsa está suelta']},
  {id:'carts',x:38.4,y:31.6,t:1,who:['g'],need:['beacon','battery','raft'],why:['First the lookout, the battery and the raft','Primero el vigía, la batería y la balsa'],n:['Cimarrón: start the oxen, and protect the carts','Cimarrón: arreá los bueyes y protegé las carretas'],ok:['The families are aboard, and the guards leave the landing. Join them!','Las familias están a bordo y los guardias dejan el embarcadero. ¡Sumate!'],regroup:{3:[23.5,10.5],6:[21.5,7.5],8:[33.5,10.5]}},
  {id:'exit',exit:1,n:['Everyone to the landing','Todos al embarcadero']}],
 build(m){m.palm=true;for(let j=0;j<m.h;j++){const c=10.5+Math.sin(j*.21+1)*1.3;for(let i=0;i<c;i++)m.set(i,j,hyp((i+.5-4.5)/2.1,(j+.5-17.5)/3.4)<1?'.':'~')}
  m.rect(10,18,2,3,',');m.road([[41,31],[33,31],[31,25],[31,20],[22,19],[11,19]],1.3);m.road([[31,20],[31,12],[24,8]]);m.road([[21,20],[17,30]]);
  m.add('beacon',24,5,1,1,'o');m.fires.push([24.5,5.5]);m.add('gun',13,30,1,1,'o');m.add('gun',14,31,1,1,'o');m.add('keg',15,31,1,1,'o');m.wall(12,28,6,6,[[17,30],[17,31],[14,28],[15,28],[12,29],[12,30],[12,31],[12,32]]);
  for(const[x,y]of[[24,23],[27,23],[25,14],[28,15]])m.add('tent',x,y,2,2,'B');m.add('ranch',35,18,4,3,'B',{hh:50});m.add('ranch',17,11,4,3,'B',{hh:50});m.fire(26,21);m.fire(19,17);m.add('tar',29,22,1,1,'o');m.add('arms',26,17,1,1,'o');m.add('tree',19,15,1,1,'T',{v:3});
  m.grass([36,36,2.8],[30,37,2.6],[24,35.6,2.6],[31,28.6,1.4],[25,30.4,1.7],[20,34,2],[29,26.6,1.5],[22,25.6,1.5],[34.6,24.8,1.4],[34,13,2],[28.6,11,1.7],[22,10.6,1.6],[21,4.8,1.8],[27.6,6,1.8],[19.6,21.7,1.3],[14.6,25,2.2],[15,10,2],[14.8,13,1.6],[18,15.4,1.5],[17,6,2],[39,22,2],[38.6,12,1.8]);
  m.scatter(24,14,33,28,7);m.scatter(22,13,0,28,5);m.scatter(12,37,5,5,20);m.scatter(12,12,3,8,8);m.scatter(10,33,4,8,9)}},
...CRUSADE];
