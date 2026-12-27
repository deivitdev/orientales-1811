/** Soundtrack: original themes, synthesised live.
 Each song is a loop of bars. spb = steps per bar, step = seconds per step.
 chords: one per bar, first note is the bass. arp / bass: chord-tone index per step, '.' rests.
 mel: 'note:steps' tokens. Layers list the passes (0-3) of the loop in which they play. */
const CH={Am:'A2 E3 A3 C4 E4',G:'G2 D3 G3 B3 D4',F:'F2 C3 A3 C4 F4',E7:'E2 B2 G#3 D4 E4',Dm:'D3 A3 D4 F4 A4',Em:'E2 B2 G3 B3 E4',C:'C3 G3 C4 E4 G4',D:'D3 A3 D4 F#4 A4',B7:'B2 F#3 A3 D#4 F#4',Bm:'B2 F#3 B3 D4 F#4',Bb:'A#2 F3 A#3 D4 F4',Gm:'G2 D3 G3 A#3 D4',A7:'A2 E3 G3 C#4 E4'};
export const SONGS={
 title:{spb:8,step:.2,vol:1,chords:'Am Am E7 E7 E7 E7 Am Am Dm Dm Am Am F E7 Am Am',arp:'0.21.32.',bass:'0..1..0.',
  mel:'E5:3 D5:1 C5:2 B4:2 A4:6 R:2 G#4:3 A4:1 B4:2 D5:2 C5:3 B4:5 B4:3 C5:1 D5:2 F5:2 E5:3 D5:1 B4:4 C5:3 B4:1 A4:2 E4:2 A4:6 R:2 F5:3 E5:1 D5:2 A4:2 D5:3 F5:5 E5:3 D5:1 C5:2 A4:2 C5:3 E5:5 A5:3 G5:1 F5:2 C5:2 E5:3 D5:1 B4:2 G#4:2 A4:3 B4:1 C5:2 E5:2 A4:8',
  on:{gtr:[0,2],flute:[1,3],pad:[1,2,3],drum:[2,3]},drum:{bombo:'x..x..x.',rim:'..x..x.x'}},
 brief:{spb:8,step:.25,vol:1.2,chords:'Am G F E7 Am Dm E7 Am',arp:'0.2.3.4.',bass:'0.......',
  mel:'R:4 E5:2 D5:2 B4:6 R:2 R:4 C5:2 A4:2 G#4:6 R:2 R:4 C5:2 E5:2 F5:4 D5:4 B4:4 G#4:4 A4:8',on:{gtr:[1,3],pad:[0,1,2,3],flute:[],drum:[]}},
 m0:{spb:6,step:.27,vol:1.15,chords:'G Em C D G Em Am D C G Am Em C D G G',arp:'0.23.4',bass:'0.....',
  mel:'D5:3 E5:1 D5:2 B4:5 R:1 C5:3 D5:1 C5:2 A4:5 R:1 B4:3 C5:1 D5:2 G5:5 R:1 E5:3 D5:1 C5:2 D5:5 R:1 E5:4 G5:2 D5:5 R:1 C5:3 B4:1 A4:2 B4:5 R:1 C5:3 E5:1 G5:2 F#5:3 E5:1 D5:2 G5:6 R:6',
  on:{flute:[1],gtr:[3],pad:[1,2,3],drum:[2,3]},drum:{bombo:'x.....',rim:'...x.x'}},
 m1:{spb:16,step:.155,vol:.9,chords:'Dm Dm Bb Bb Gm Gm A7 A7',arp:'0.......3...2...',bass:'0..0......1.....',
  mel:'R:8 A4:2 A#4:2 A4:4 F4:12 R:4 R:8 D5:2 C5:2 A#4:4 D4:12 R:4 R:8 G4:2 A4:2 A#4:4 D5:6 C5:2 A#4:8 A4:4 C#5:4 E5:8 C#5:4 A4:12',
  on:{gtr:[1,3],flute:[2],pad:[0,1,2,3],drum:[0,1,2,3]},drum:{piano:'x..x......x.x...',chico:'.xxx.xxx.xxx.xxx',rim:'x..x..x...x.x...'}},
 m2:{spb:6,step:.28,vol:.85,chords:'Em C G D Em C Am B7 G D Em Bm C D Em Em',arp:'0.2.34',bass:'0..1..',
  mel:'E5:4 F#5:2 G5:4 E5:2 D5:4 B4:2 A4:6 B4:4 E5:2 G5:4 F#5:2 E5:4 C5:2 D#5:6 B5:4 A5:2 F#5:4 D5:2 G5:4 F#5:2 D5:6 E5:4 G5:2 F#5:4 A5:2 E5:6 R:6',
  on:{flute:[1,3],gtr:[2],pad:[0,1,2,3],drum:[0,1,2,3]},drum:{bombo:'x..x.x',rim:'..x...'}},
 m3:{spb:6,step:.31,vol:1,chords:'Am Am Dm Am F C E7 Am Dm Am F G Am E7 Am Am',arp:'0.2.3.',bass:'0...1.',
  mel:'E4:4 A4:2 C5:5 R:1 D5:4 C5:2 A4:6 F4:3 A4:1 C5:2 E5:5 R:1 D5:3 B4:1 G#4:2 A4:6 F5:4 E5:2 C5:4 A4:2 A4:3 C5:1 F5:2 D5:5 R:1 E5:4 C5:2 B4:3 D5:1 G#4:2 A4:6 R:6',
  on:{flute:[1,3],gtr:[2],pad:[0,1,2,3],drum:[2,3]},drum:{bombo:'x..x..',chico:'..x..x'}},
 m4:{spb:8,step:.21,vol:.95,chords:'D G A7 D Bm Em A7 D G D Em Bm G A7 D D',arp:'0.2.3.2.',bass:'0..1..0.',
  mel:'F#5:3 E5:1 D5:4 B4:2 D5:2 G5:4 E5:3 C#5:1 E5:4 D5:6 R:2 F#5:3 D5:1 B4:4 E5:2 G5:2 B4:4 A4:2 C#5:2 G5:2 E5:2 F#5:6 R:2 G5:3 B5:1 G5:4 F#5:4 A4:2 D5:2 E5:3 G5:1 E5:4 D5:2 B4:6 G4:2 B4:2 D5:4 C#5:2 E5:2 A4:4 D5:8 R:8',
  on:{gtr:[0,2,3],flute:[1,3],pad:[1,2,3],drum:[1,2,3]},drum:{bombo:'x..x..x.',rim:'..x..x.x'}},
 m5:{spb:16,step:.15,vol:.9,chords:'Em Em C C Am Am B7 B7 Em Em',arp:'0...2...3...2...',bass:'0.....0...1.....',
  mel:'R:8 B4:4 E5:4 G5:8 F#5:4 E5:4 R:4 E5:4 C5:8 G4:12 R:4 R:8 A4:4 C5:4 E5:8 D5:4 C5:4 B4:8 D#5:4 F#5:4 B4:12 R:4 E5:16 R:16',
  on:{gtr:[1,3],flute:[2,3],pad:[0,1,2,3],drum:[0,1,2,3]},drum:{piano:'x.....x...x.....',chico:'.xx..xx..xx..xx.',rim:'x...x..x....x...'}},
 win:{spb:6,step:.17,vol:1,chords:'D A7 A7 D G D A7 D',arp:'0.2323',bass:'0.1.1.',
  mel:'F#5:2 A5:2 F#5:2 E5:2 G5:2 E5:2 C#5:2 E5:2 G5:2 F#5:4 D5:2 B5:2 A5:2 G5:2 F#5:2 A5:2 D5:2 E5:2 C#5:2 A4:2 D5:6',on:{gtr:[0,1,2,3],flute:[1,3],pad:[2,3],drum:[0,1,2,3]},drum:{bombo:'x...x.',rim:'..x.xx'}},
 lose:{spb:6,step:.36,vol:1.05,chords:'Am Dm E7 Am',arp:'0.2.3.',bass:'0.....',mel:'E5:6 D5:4 C5:2 B4:6 A4:6',on:{flute:[0,2],gtr:[1],pad:[0,1,2,3],drum:[]}}
};
export const midi=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]?1:0)+12*(+m[3]+1)},hz=m=>440*2**((m-69)/12);
export function parseSong(o){if(o.bars)return o;o.bars=o.chords.split(' ').map(c=>CH[c].split(' ').map(midi));o.len=o.bars.length*o.spb;o.notes=new Map();let at=0;for(const t of o.mel.split(' ')){const[n,l]=t.split(':');if(n!=='R')o.notes.set(at,[midi(n),+l]);at+=+l}o.melLen=at;return o}
