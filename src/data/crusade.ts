/** The second campaign, 1825. Its missions need a technique of every hero in them. Built like those in levels.ts. */
import type { Level } from '../sim/types';
import { PI, hyp } from '../core/math';

const E=0,SO=PI/2,WE=PI,NO=-PI/2;
const ORIENTALS=['Wikipedia, Thirty-Three Orientals','en.wikipedia.org/wiki/Thirty-Three_Orientals'];
export const CRUSADE: Level[]=[
{n:['La Agraciada','La Agraciada'],d:['19 April 1825, before dawn','19 de abril de 1825, antes del alba'],s:['Horses and a fire for those who are crossing','Caballos y un fuego para los que cruzan'],
 side:'brazil',song:'m3',night:1,dawn:[206,176,184],mist:[4,12,.12],
 story:['Lavalleja\'s men are crossing the Uruguay in two boats, hiding from the Brazilian flotilla. Tomás Gómez was to wait with horses and light a fire once the ships had passed, but he was found out and had to flee. Two old companions take his place. Ñandú swims to the islet and knows the bird call agreed as countersign. Cimarrón handles horses, and can take a man alive without the shot that would warn the ships.','La gente de Lavalleja cruza el Uruguay en dos lanchones, a escondidas de la flotilla brasileña. Tomás Gómez iba a esperarlos con caballos y a prender un fuego cuando pasaran los barcos, pero lo descubrieron y tuvo que huir. Dos viejos compañeros toman su lugar. Ñandú llega a nado al islote y conoce el canto de ave que sirve de contraseña. Cimarrón entiende de caballos, y sabe agarrar a un hombre vivo sin el tiro que pondría en guardia a los barcos.'],
 tip:['The sergeant never leaves his men, but he will go and look at a strange bird. Call from the creek, about six steps from him, with Cimarrón already hidden in the tall grass.','El sargento no se aparta de su gente, pero va a mirar un ave rara. Cantá desde la cañada, a unos seis pasos de él, con Cimarrón ya escondido en el pajonal.'],
 hint:['Ñandú\'s bird call brings one man out to look. Have Cimarrón waiting, hidden, before you call.','El canto de Ñandú hace salir a un hombre a mirar. Que Cimarrón ya lo espere escondido antes de cantar.'],
 news:['No commander to outwit here: the flotilla itself lands men at every alarm. The sergeant has to be tied up and carried alive to the old oven.','Acá no hay jefe a quien burlar: con cada alarma la propia flotilla desembarca gente. Al sargento hay que atarlo y llevarlo vivo hasta el horno viejo.'],
 fin:['The fire burns on the beach, and two boats answer from the dark. There are horses for everyone. That morning, on the sand of La Agraciada, the crusade begins.','El fuego arde en la playa y dos lanchones contestan desde lo oscuro. Hay caballos para todos. Esa mañana, en la arena de la Agraciada, empieza la cruzada.'],
 src:[ORIENTALS,['LR21, Desembarco de los Treinta y Tres','www.lr21.com.uy/comunidad/1365593-desembarco-treinta-tres-orientales']],
 amb:[92,104,152],sun:[-.7,.38],sha:.52,sky:'#232c4c',ground:'#66804f',R:6.3,par:600,flags:[[27.4,22.4]],dogs:[6],ships:[.9,1.9],boats:{after:'fire',to:[[9.3,29.4],[8.9,32]]},signal:'fire',
 team:{n:[15.6,33.4],g:[19,33.5]},ammo:{bolas:3,arrow:3,smoke:2},barr:[13.5,33.5],exit:[10.5,28,5,5],
 haz:[['wood',30.6,18.4],['wasps',27.5,9.4],['cart',22.4,24.2,33.4,23.6]],named:{},escort:0,roles:{0:'sergeant'},
 help:{until:'fire',come:['Alarm! The flotilla is landing men','¡Alarma! La flotilla desembarca gente'],cut:['Alarm! But the flotilla is far away by now','¡Alarma! Pero la flotilla ya está lejos']},
 bonus:{k:'silence',n:['Silence: the flotilla heard no shot','Silencio: la flotilla no oyó ni un tiro'],opt:['Optional: not one shot over the river','Opcional: que no suene ni un tiro']},
 inside:{'20,8':[1,['bolas','coin']],'34,14':[0,['uniform','charque']]},loot:[['sack',24.6,31.4,['charque','coin']],['crate',30.4,21.8,['arrows']],['sack',4.6,9.6,['arrows','straw'],1],['chest',37.5,11.5,['uniform','mate']]],size:[40,36,52],
 foes:[
  ['s',[[25.5,18.2,0,.6]]],
  ['s',[[28.4,20.6,0,-2.4]]],
  ['s',[[29.5,17.8,3,WE],[25.5,23.5,3,WE]]],
  ['s',[[11.5,18.5,2,WE],[11.5,25.5,4,WE]]],
  ['s',[[12.5,11.8,3,WE],[20.5,12.4,3,E]]],
  ['s',[[12.5,5.5,4,WE],[12.5,9.5,3,WE]]],
  ['s',[[32.5,13.4,3,SO],[27.5,6.5,5,WE]]],
  ['s',[[37.3,8.5,3,SO],[32.5,3.5,3,NO]]],
  ['s',[[30.5,28.5,4,WE],[23.5,28.5,3,WE]]],
  ['s',[[35,20.5,3,WE],[34.5,24.5,3,WE]]],
  ['o',[[24.5,11.6,4,WE],[29.5,14.5,3,E]]]],
 objs:[
  {id:'sign',x:4.5,y:8.5,t:1.2,who:['n'],by:{k:'call'},n:['Ñandú: give the countersign from the islet','Ñandú: hacé el canto desde el islote'],why:['Only the bird call will do','Tiene que ser con el canto de ave'],ok:['Another bird answers from the dark: they are on their way','Otra ave contesta desde lo oscuro: ya vienen']},
  {id:'sarge',x:14.4,y:19.6,t:.4,who:['g'],by:{k:'bring',foe:0,r:1.7},n:['Cimarrón: take the sergeant alive to the old oven','Cimarrón: llevá vivo al sargento al horno viejo'],why:['Tie the sergeant up and carry him here','Atá al sargento y traelo cargado hasta acá'],ok:['The sergeant talks: the horses are in the pen to the north-east','El sargento habla: los caballos están en el corral del noreste']},
  {id:'horses',x:32.5,y:11.6,t:2,who:['g'],need:['sarge'],later:['Find out where Gómez\'s horses are','Averiguá dónde están los caballos de Gómez'],n:['Cimarrón: open the pen to the north-east','Cimarrón: abrí el corral del noreste']},
  {id:'fire',x:12.5,y:27.3,t:2.5,need:['sign','sarge','horses'],n:['Light the fire on the beach','Prendé el fuego en la playa'],ok:['The fire is lit. Two boats come out of the dark','El fuego está prendido. Dos lanchones salen de lo oscuro']},
  {id:'exit',exit:1,n:['Both to the landing place','Los dos al desembarco']}],
 herd:{n:6,at:[32.6,7.6],way:[[32.5,10.5],[32.3,15],[29,23.6],[20,24.4],[16.8,25.8]],after:['horses'],v:3.4,stay:1,name:['Gómez\'s horses','Los caballos de Gómez'],say:['The horses know Cimarrón. They trot off to the beach','Los caballos conocen a Cimarrón. Salen al trote para la playa']},
 build(m){for(let j=0;j<m.h;j++){const c=9.4+Math.sin(j*.3)*1.1;for(let i=0;i<c;i++)m.set(i,j,hyp((i+.5-4.5)/2.2,(j+.5-8.5)/2.7)<1?'.':'~')}
  for(let i=8;i<24;i++){const y=14.6+Math.sin(i*.45)*.8;for(let j=0;j<m.h;j++)if(Math.abs(j+.5-y)<1.1)m.set(i,j,i>14&&i<18?'=':'~')}
  for(let j=22;j<34;j++)for(let i=8;i<15;i++)if(m.at(i,j)==='.')m.set(i,j,',');
  m.road([[32.3,16],[29,23.6],[20,24.4],[14,26]]);m.road([[14,29],[28,29],[35,24]]);m.road([[17,14],[17,8],[13,6]]);
  m.add('ranch',20,8,4,3,'B',{hh:50});m.add('ranch',34,14,4,3,'B',{hh:50});m.fence(29,5,8,6,[[32,10]]);m.add('oven',14,20,1,1,'o');m.add('beacon',12,26,1,1,'o');m.fire(26,19);m.add('tent',29,20,2,2,'B');m.add('post',25,16,1,1,'o');m.add('ombu',21,27,1,1,'T');
  m.grass([4.5,8.5,2.6],[22.6,17.2,1.9],[19.6,18.6,1.9],[16.4,20,2],[17,33,2.4],[22,32,2],[16.4,23,1.4],[22.6,21.4,1.5],[27.6,26.4,2],[32.6,27,2],[38,27,1.9],[33.6,19.6,1.5],[24.8,13.6,1.4],[28.6,13.8,1.5],[35.4,12.2,1.3],[26,4.4,2],[18.6,5,1.8],[11,17.4,1.4],[17,10.6,1.6],[38,17,1.6],[29.6,32.6,2.2]);
  m.scatter(26,15,31,25,5);m.scatter(18,34,17,6,18);m.scatter(18,14,0,26,4);m.scatter(10,18,19,4,3)}},
{n:['The gates of Haedo','Los Portones de Haedo'],d:['Dawn of 24 September 1825','Alba del 24 de setiembre de 1825'],s:['Eight thousand horses behind one gate','Ocho mil caballos detrás de una sola puerta'],
 side:'brazil',song:'m4',yields:['Rivera\'s men come out of the woods, and the guard lays down its arms','La gente de Rivera sale del monte y la guardia entrega las armas'],mist:[0,42,.12],
 story:['Two rivers close the Rincón de Haedo, where the imperial army keeps some eight thousand horses. The only way out by land is a ditch with gates. Rivera crossed the Río Negro with about 250 men and waits for dawn. Soledad goes in with her basket: no soldier looks twice at a woman who sells remedies, and Rivera\'s scout is lying wounded in the reeds. Joaquín goes for the powder, which only he handles, and for something else. This month the assembly at Florida banned bringing in enslaved people, and declared free the children born to enslaved women. A freedman for years now, he fights for the freedom of others.','Dos ríos encierran el Rincón de Haedo, donde el ejército imperial guarda unos ocho mil caballos. Por tierra solo se sale por una zanja con portones. Rivera cruzó el Río Negro con unos 250 hombres y espera el alba. Soledad entra con su canasta: ningún soldado mira dos veces a una mujer que vende remedios, y el baqueano de Rivera está herido entre los pajonales. Joaquín va por la pólvora, que solo él sabe manejar, y por algo más. Este mes la asamblea de la Florida prohibió traer personas esclavizadas y declaró libres a los hijos que nazcan de mujeres esclavizadas. Él es liberto desde hace años y pelea por la libertad de los demás.'],
 tip:['Joaquín can only work on the gate behind the sentry\'s back: let Soledad stand on the far side and talk. A collapse in the north of the ditch lets one person through, but not a herd.','Joaquín solo puede trabajar en el portón a espaldas del centinela: que Soledad se pare del otro lado y le dé charla. Al norte, un derrumbe de la zanja deja pasar a una persona, pero no a una tropilla.'],
 hint:['While Soledad talks to a soldier, he looks only at her. That is Joaquín\'s moment to work behind his back.','Mientras Soledad le habla, un soldado la mira solo a ella. Ese es el momento de Joaquín para trabajar a sus espaldas.'],
 news:['Nobody here can tie a guard up or hide him: caña wears off after forty seconds. Talk, wait for your moment and leave in time.','Acá nadie sabe atar ni esconder a un guardia: la caña se pasa a los cuarenta segundos. Dales charla, esperá el momento y andate a tiempo.'],
 fin:['The herd pours out through the gates, and Jardim\'s tired column arrives late. Rivera beats it that same day and drives the horses away.','La caballada sale en tropel por los portones y la columna de Jardim, cansada, llega tarde. Rivera la vence ese mismo día y se lleva los caballos.'],
 src:[['MEC, Leyes de libertad de vientres y contra el tráfico','www.gub.uy/ministerio-educacion-cultura/comunicacion/noticias/rememorando-leyes-libertad-vientres-prohibicion-del-trafico-esclavos']],
 amb:[226,204,198],sun:[-1.1,.36],sha:.42,sky:'#e2b6a4',ground:'#84955a',R:6.6,par:480,flags:[[23.4,14.4],[40.4,16.6]],dogs:[4],
 team:{s:[5.6,18],j:[5.6,19.6]},ammo:{drug:3,heal:2,keg:2},barr:[39.5,18.5],exit:[27.5,23,5.5,8],
 haz:[['cart',10.6,15.6,21.4,16.6],['wood',17.6,13.6],['wasps',17.5,6.4],['torch',30.4,11.6,30,10]],named:{11:'jar'},boss:'jar',escort:2,roles:{0:'gate',1:'corporal'},
 help:{until:'bridge',come:['Alarm! Jardim\'s men are coming over the bridge','¡Alarma! La gente de Jardim viene por el puente'],cut:['Alarm! But the bridge is down: nobody can come to help','¡Alarma! Pero el puente cayó: nadie puede venir a ayudar']},
 bonus:{k:'alone',n:['Alone: no help reached the guard','Sin auxilio: la guardia no recibió refuerzos'],opt:['Optional: no reinforcements get across','Opcional: que no cruce ningún refuerzo']},
 inside:{'18,10':[1,['orders','cana']],'8,22':[0,['uniform','charque']]},loot:[['sack',10.6,27.6,['mate','coin']],['crate',29.4,14.4,['powder']],['sack',21.6,27.4,['coin','coin','charque']],['chest',16.4,3.6,['uniform','cana']]],size:[42,34,61],
 foes:[
  ['s',[[22.6,18.7,0,WE]]],
  ['s',[[10.6,20.2,5,NO],[11.4,27.8,4,NO]]],
  ['s',[[17.6,14.8,3,E],[17.6,19.4,3,WE]]],
  ['s',[[38.6,28.6,4,WE],[38.8,23.4,4,NO]]],
  ['s',[[14.5,16.5,4,WE],[11.5,11.5,3,NO]]],
  ['s',[[22.5,9.5,3,NO],[22.5,5.5,4,WE]]],
  ['s',[[15.5,8.5,3,SO],[12.5,4.5,3,WE]]],
  ['s',[[31.5,15.5,3,E],[31.5,8.5,4,E]]],
  ['s',[[31.5,20.5,3,SO],[29.5,29.5,3,NO]]],
  ['o',[[22.6,13.2,4,NO],[16.5,13.6,4,NO]]],
  ['s',[[39.4,15.4,4,NO],[39.4,20.4,4,SO]]],
  ['o',[[40.5,10.5,6,NO],[40.5,24.5,6,SO]]]],
 objs:[
  {id:'scout',who:['s'],by:{k:'heal'},n:['Soledad: heal the wounded scout','Soledad: curá al baqueano herido'],why:['He needs Soledad\'s herbs','Necesita los yuyos de Soledad'],ok:['The scout can speak: the corporal at the pen keeps the key to the gates','El baqueano ya puede hablar: la llave de los portones la tiene el cabo del corral']},
  {id:'key',who:['s'],by:{k:'drug',foe:1},need:['scout'],later:['Find out how the gates open','Averiguá cómo se abren los portones'],n:['Soledad: put the corporal to sleep and take the key','Soledad: dormí al cabo y sacale la llave'],why:['Soledad has to put him to sleep with caña','Soledad tiene que dormirlo con caña'],ok:['She has the key. Get away before he wakes up','Ya tiene la llave. Que se aleje antes de que despierte']},
  {id:'gate',x:25.4,y:17,t:6,who:['j'],by:{k:'sabotage',of:['the bar of the gates','la tranca de los portones']},hold:0,need:['key'],n:['Joaquín: unbar the gates while Soledad talks to the sentry','Joaquín: destrancá los portones mientras Soledad le habla al centinela'],why:['The bar creaks: Soledad has to keep the sentry talking','La tranca cruje: Soledad tiene que darle charla al centinela'],ok:['The gates are open','Los portones están abiertos']},
  {id:'bridge',x:35.4,y:17.9,blow:2.8,n:['Joaquín: blow up the bridge over the stream','Joaquín: volá el puente del arroyo'],ok:['The bridge is down: Jardim will be late','El puente cayó: Jardim va a llegar tarde']},
  {id:'exit',exit:1,n:['Both out through the gates, to the woods','Los dos al monte, del otro lado de los portones']}],
 works:[{k:'alarm',x:32.5,y:10.5},{k:'arms',x:23.5,y:9.5}],
 scout:[8.4,8.6],
 passages:[{obj:'gate',at:[25,16,1,2],k:'gate',then:','},{obj:'bridge',at:[34,17,4,2],k:'bridge',then:'~'}],
 herd:{n:9,at:[14.5,24],way:[[18.4,22.9],[22,17.6],[24,17],[28,17],[31.5,13],[31.5,-3]],after:['gate','bridge'],v:5,wait:7,name:['Horses of the imperial army','Caballada del ejército imperial'],say:['The herd breaks out! Keep clear of its way','¡Sale la caballada! Córranse del camino']},
 build(m){for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)if(i<3.2+Math.sin(j*.4)*.9||j>31.4+Math.sin(i*.35)*.8)m.set(i,j,'~');
  for(let j=0;j<m.h;j++){const d=25+(j<11?Math.round((11-j)*.3):j>22?-Math.round((j-22)*.3):0);for(const i of[d,d+1])if(m.at(i,j)!=='~'&&!(j>3&&j<6))m.set(i,j,'z')}
  for(let j=0;j<m.h;j++){const c=36+Math.sin(j*.35+.6)*.7;for(let i=0;i<m.w;i++)if(Math.abs(i+.5-c)<1.6)m.set(i,j,j>27&&j<30?'=':'~')}
  m.rect(26,16,1,2,'b');
  m.road([[6,16],[15,16],[24,17]]);m.road([[27,17],[34,18]]);m.road([[38,18],[42,18]]);m.road([[18.4,23],[22,18]]);
  m.fence(24,12,1,4);m.fence(24,18,1,4);m.add('ranch',18,10,4,3,'B',{hh:50});m.add('ranch',8,22,3,4,'B',{hh:48});m.fence(12,21,7,6,[[18,22],[18,23]]);m.add('tent',29,9,2,2,'B');m.add('tent',40,20,2,2,'B');m.fire(21,17);m.fire(40,12);m.add('ombu',12,13,1,1,'T');m.add('post',20,24,1,1,'o');m.add('tar',32,10,1,1,'o');m.add('arms',23,9,1,1,'o');
  m.grass([8.4,8.4,2.3],[5.4,12,2],[6,20.6,1.4],[8.8,14.6,1.5],[13.8,18.8,1.6],[17.6,17,1.3],[18.6,20.2,1.5],[23,23.8,1.4],[16.6,28.6,1.9],[10.8,29.8,1.4],[5,24.6,1.6],[12.4,8,1.8],[19.6,7.4,1.6],[19,3.6,1.8],[23.4,2.6,1.7],[28.4,4.4,2],[28.2,12.6,1.6],[32.4,15.4,1.3],[33.2,19.8,1.5],[29.8,24.4,2.4],[33,26.6,1.5],[39.6,27,2],[33.4,9,1.6]);
  m.scatter(16,5,0,18,4);m.scatter(12,27,26,6,5);m.scatter(10,38,24,4,9);m.scatter(8,38,0,4,9);m.scatter(9,28,0,5,8)}},
{n:['Santa Teresa','Santa Teresa'],d:['Night of 30 to 31 December 1825','Noche del 30 al 31 de diciembre de 1825'],s:['A fortress that opens from the inside','Una fortaleza que se abre desde adentro'],
 side:'brazil',song:'m5',yields:['Without commander, bell or powder, the garrison lays down its arms','Sin comandante, sin campana y sin pólvora, la guarnición entrega las armas'],night:1,dawn:[176,160,186],mist:[0,42,.1],
 story:['Leonardo Olivera crossed woods and marshes from Maldonado with a small division of militia to deceive the Brazilians. The fortress is too strong to storm with so few: it has to be opened from inside, and that takes all of them together at last. Ñandú, because only he can cross the marsh and silence the bell from there. Soledad, because the main gate lets her through. Cimarrón, because the commander has to be taken alive. Joaquín, because without the magazine the guns will not speak. And Zorzal, whom they had not seen since the Redota and who turned up singing at Olivera\'s fire, because it is the last night of the year but one, and no garrison turns a song away.','Leonardo Olivera cruzó montes y bañados desde Maldonado con una pequeña división de milicias, para engañar a los brasileños. La fortaleza es demasiado fuerte para asaltarla con tan pocos: hay que abrirla desde adentro, y para eso hacen falta todos, juntos por fin. Ñandú, porque solo él cruza el bañado y puede callar la campana desde ahí. Soledad, porque el portón principal la deja pasar. Cimarrón, porque al comandante hay que agarrarlo vivo. Joaquín, porque sin el polvorín los cañones no hablan. Y Zorzal, al que no veían desde la Redota y que apareció cantando en el fogón de Olivera, porque se termina el año y no hay guarnición que le diga que no a una payada.'],
 tip:['Cut the bell rope before anything makes noise: without the bell, no alarm wakes the barracks. Leave the powder for last: with no commander and no powder, the garrison will not fight on.','Cortá la soga de la campana antes de hacer ruido: sin campana, ninguna alarma despierta al cuartel. Dejá la pólvora para el final: sin comandante y sin pólvora, la guarnición no va a pelear más.'],
 hint:['Each of the five holds one key to this fortress. Start with the bell: without it, no alarm wakes the barracks.','Cada uno de los cinco tiene una llave de esta fortaleza. Empezá por la campana: sin ella, ninguna alarma despierta al cuartel.'],
 news:['The relief door, on the south side, opens with one hero on each side of the wall: Soledad talks to the sentry inside while Cimarrón slides the bolt with his knife from outside.','La puerta de socorro, al sur, se abre con uno de cada lado de la muralla: Soledad le da charla al centinela de adentro mientras Cimarrón corre el cerrojo con el facón desde afuera.'],
 fin:['The year ends with the fortress in the hands of Olivera\'s militia, with many arms and many prisoners. Over the parade ground goes up the flag of the Thirty-Three: Libertad o Muerte.','El año termina con la fortaleza en manos de las milicias de Olivera, con muchas armas y muchos prisioneros. Sobre la plaza de armas sube la bandera de los Treinta y Tres: Libertad o Muerte.'],
 amb:[88,100,150],sun:[-.6,.38],sha:.55,sky:'#1d2542',ground:'#6a8052',R:6.2,par:720,flags:[[23.6,20.6]],raise:[23.6,20.6],dogs:[4],
 team:{g:[5.5,34.6],n:[4.2,33.4],s:[6.8,36],j:[4.4,36.4],z:[7.4,34.4]},ammo:{bolas:3,arrow:4,drug:2,heal:2,keg:2,smoke:2},barr:[18.5,18.5],exit:[21,19,5,5],
 haz:[['cart',17.6,20,28,20.4],['wood',27.6,26.4],['wasps',10.5,28.4],['torch',22,14.4,21,13]],named:{8:'com'},boss:'com',escort:0,roles:{7:'door'},
 help:{until:'bell',come:['Alarm! The bell wakes the barracks','¡Alarma! La campana despierta al cuartel'],cut:['Alarm! But the bell is silent and the barracks sleep on','¡Alarma! Pero la campana está muda y el cuartel sigue durmiendo']},
 bonus:{k:'prisoners',v:6,n:['Prisoners: at least six guards tied up','Prisioneros: seis guardias atados o más'],opt:['Optional: tie up six guards','Opcional: atá a seis guardias']},
 names:{chapel:['Former chapel','Antigua capilla'],store:['Powder magazine','Polvorín'],wall:['Fortress wall','Muralla'],gate:['Relief door','Puerta de socorro']},
 inside:{'16,14':[1,['bolas','coin']],'17,24':[0,['charque','charque']],'30,17':[1,['orders','cana']],'25,12':[0,['mate']]},loot:[['crate',32.4,25.4,['powder']],['sack',10.6,33.4,['coin','coin']],['chest',20.4,17.6,['uniform','bolas']],['sack',20.5,2.5,['arrows','coin'],1],['sack',34.6,34.6,['charque','coin']]],size:[42,40,73],
 foes:[
  ['s',[[11.5,18.6,0,WE]]],
  ['s',[[11.5,23.4,0,WE]]],
  ['s',[[9.5,26.5,3,WE],[11.5,31.5,3,SO]]],
  ['s',[[33,32.8,5,E],[25.5,33.4,2,E]]],
  ['s',[[14.5,8.6,3,NO],[20.5,8.4,3,NO]]],
  ['s',[[38.5,15.5,3,E],[37.5,27.5,3,E]]],
  ['s',[[19.5,20.8,3,WE],[19.5,18.4,2,E]]],
  ['s',[[24.5,27.3,0,NO]]],
  ['o',[[28.4,21.6,5,NO],[25.5,18.4,3,NO],[29.8,26,7,NO]]],
  ['s',[[22.5,20.8,3,NO],[27.4,20.8,3,NO]]],
  ['s',[[22.5,10.6,0,NO]]],
  ['s',[[16.5,22.6,3,E],[15.8,26.4,3,NO]]],
  ['o',[[19.5,22.4,4,NO],[22.5,16.4,4,NO]]]],
 objs:[
  {id:'bell',x:24.5,y:5.9,t:1,prop:'bell',who:['n'],by:{k:'arrow'},n:['Ñandú: cut the bell rope with an arrow, from the marsh','Ñandú: cortá la soga de la campana de un flechazo, desde el bañado'],why:['Only an arrow reaches the rope','A la soga solo llega una flecha'],ok:['The rope falls. The bell will not wake anyone tonight','Cayó la soga. Esta noche la campana no despierta a nadie']},
  {id:'door',x:24.5,y:30.4,t:5,who:['g'],hold:7,n:['Soledad and Cimarrón: open the relief door together','Soledad y Cimarrón: abran juntos la puerta de socorro'],why:['The bolt grates: inside, Soledad has to keep the sentry talking','El cerrojo chilla: adentro, Soledad tiene que darle charla al centinela'],ok:['The relief door is open','La puerta de socorro está abierta']},
  {id:'chief',x:19,y:27.5,t:.4,who:['g'],by:{k:'bring',foe:8,r:1.7},n:['Cimarrón: take the commander alive to the guardroom','Cimarrón: llevá vivo al comandante al cuerpo de guardia'],why:['Tie the commander up and carry him to the guardroom','Atá al comandante y llevalo cargado al cuerpo de guardia'],ok:['The commander is locked in the guardroom','El comandante quedó encerrado en el cuerpo de guardia']},
  {id:'arms',x:20.5,y:15.5,t:5,who:['j'],by:{k:'sabotage',of:['the muskets','los fusiles']},ruins:'arms',tune:{at:[21.5,21.5],r:4,foes:[6,12]},n:['Joaquín: wet the muskets while Zorzal sings on the parade ground','Joaquín: mojá los fusiles mientras Zorzal canta en la plaza de armas'],why:['The rack is in full view: Zorzal has to sing on the parade ground, with the sentry and the officer listening','El armero está a la vista de todos: Zorzal tiene que cantar en la plaza, con el centinela y el oficial escuchando'],ok:['The muskets are wet: half of their shots will fail','Los fusiles quedaron mojados: la mitad de los tiros va a fallar']},
  {id:'magazine',x:31.4,y:24.4,blow:2.6,burns:1,n:['Joaquín: blow the magazine so that the guns stay silent','Joaquín: volá el polvorín para que callen los cañones'],ok:['The guns have no powder left','Los cañones se quedaron sin pólvora']},
  {id:'exit',exit:1,n:['All five to the flagpole','Los cinco al mástil de la plaza']}],
 passages:[{obj:'door',at:[24,29,1,1],k:'gate',then:','}],
 build(m){for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){const a=i-(j<27?7.6:3)-Math.sin(j*.5)*.9,b=j-5-Math.sin(i*.4)*.9;if((a<0&&j<31||b<0)&&hyp((i+.5-20.5)/2,(j+.5-2.5)/1.3)>1&&hyp((i+.5-4)/1.4,(j+.5-15)/1.8)>1)m.set(i,j,'~')}
  m.add('bell',24,6,1,1,'#');
  const P5: [number,number][]=[[13.5,13.5],[24.5,9.5],[35.5,15.5],[32.5,29.5],[14.5,29.5]];for(const[x,y]of P5)m.bastion(x,y,2.2);m.bastion(24.5,7.6,1.6);m.rampart(P5,[[24,29],[13,20],[13,21],[14,20],[14,21],[13,22],[14,22]]);
  m.road([[6,37],[9,31],[10,21],[16,21],[23,21]]);m.road([[24,31],[24,24]]);m.rect(20,18,8,6,',');
  m.add('ranch',16,14,4,3,'B',{hh:50});m.add('chapel',25,12,3,5,'B',{hh:64});m.add('ranch',30,17,3,3,'B',{hh:50});m.add('store',30,22,3,2,'B',{hh:50});m.add('ranch',17,24,4,3,'B',{hh:50});m.add('tent',20,12,2,2,'B');m.add('keg',32,24,1,1,'o');m.add('arms',20,15,1,1,'o');
  m.add('gun',16,18,1,1,'o');m.add('gun',33,21,1,1,'o');m.add('gun',28,28,1,1,'o');m.fire(10,20);m.fire(26,18);m.fire(22,26);m.fire(33,26);
  m.grass([5,34.6,2.6],[9.4,35.6,2],[13,36,2.2],[19.6,35,2.2],[25,35,2],[30,36,2.4],[36.6,33.4,2.2],[8.8,29.4,1.5],[20.4,31,1.2],[28.4,31,1.2],[20.5,2.5,2.2],[4,15,2],[12,9.6,1.9],[34,8.4,2],[39,21,2],[38.6,30,1.8],[18.6,17.6,1.1],[23.4,14.6,1.2],[29,19,1.2],[26.6,23,1.3],[21.6,27.4,1.3],[22,24.3,1.3],[15.9,24.6,1.2],[28.6,27.4,1.3],[33.4,19.6,1.2]);
  m.scatter(22,8,33,33,7);m.scatter(12,37,6,5,30);m.scatter(6,28,6,9,3)}}
];
