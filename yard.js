// The fenced playground beside the lot on Motzkin Street. The fence, climbing tower and slides are set by eye from photographs of
// the street; the gate is at the far left corner seen from the street. The steps, bench, swings, football goal
// and hopscotch are illustrative. Shared by street.js (what is built), lobby.js (where a
// person can walk) and kids.js (who plays there). Plan cm; heights here are above the playground floor.
export const FLOOR=-257; // against the ffl of the model; the pavement in front of it is at -300
export const GATE={y0:-2652,y1:-2512,steps:[4540,4500,4460]};
// a bench inside, on the right as you come in, with its back to the fence
export const BENCH={x:4462,back:4506,y0:-2440,y1:-2270,h:45,seats:[-2398,-2312]};
export const HOP={x:4168,y:-2060,step:38,n:6}; // hopscotch, painted on the ground
export const TOWER=[3920,-1480],LADDER=[3806,-1480],PLATFORM=160;
// the red slide: along x, height of the seat
export const CHUTE=[[4010,158],[4042,154],[4120,106],[4210,52],[4256,31],[4312,25]];
export const SWING={x:3950,y0:-2675,y1:-2385,h:228,l:182,seats:[-2596,-2464]};
export const PITCH=[3612,-2330,4096,-1885],GOAL={x:3620,y0:-2215,y1:-1985,h:150,deep:85};
export const POLES=[[3480,-2640],[4080,-2660],[4125,-2130],[3505,-2090],[4090,-1710],[3560,-1690]];
const TREES=[[4434,-1588],[4385,-2162],[3863,-1583],[4230,-1350],[4260,-2380],[4250,-1950]];
// x of the fence along the pavement
export const fence=y=>4485+75*(-1200-y)/1480;
export const SIDEWALK=[5000,-250,4490,-250,4490,-1195,4565,-2690,4565,-2760,5000,-2760],YARD=[3350,-2722,4545,-2664,4478,-1212,3350,-1178];
// what stands in the way of a walker: boxes x0,y0,x1,y1 and circles x,y,radius
export const BLOCKS={boxes:[[3822,-1578,4018,-1382],[4018,-1512,4322,-1448],[3800,-2690,4100,-2370],[GOAL.x-GOAL.deep-5,GOAL.y0-6,GOAL.x+6,GOAL.y1+6],[GATE.steps[2]-28,GATE.y1-4,4562,GATE.y1+6],[BENCH.x,BENCH.y0,BENCH.back+8,BENCH.y1]],
 circles:[[3920,-1700,142],...POLES.map(p=>[...p,8]),...TREES.map(p=>[...p,17])]};
export const inYard=(x,y)=>y<-1190&&x<fence(y);
// height under a person's feet, against the ffl of the model
export const yardZ=(x,y)=>y>GATE.y0&&y<GATE.y1&&x>GATE.steps[2]?-300+(x<GATE.steps[0]?14.4:0)+(x<GATE.steps[1]?14.4:0):FLOOR;
