// E faces the right edge of the board. * is a crystal and F is the flag.
export const levels=[
 ['First steps','Move forward three tiles. The yellow arrow shows which way Byte faces.',['.....','.E*.F','.....'],'Add Move three times, or set one Move block to ×3.'],
 ['Take a turn','Turn left after the crystal. Turning changes direction without moving.',['...F.','.....','.....','.E.*.'],'Move twice, turn left, then move three times.'],
 ['Down the bend','A right turn points Byte toward the lower edge. Avoid trees.',['E.*..','##.##','..*.F','..#..'],'Move twice, turn right, move twice, turn left, move twice.'],
 ['Across the river','Water tiles block your route. Cross at the grassy bridge.',['..~.F','..~..','.*..*','..~.#','E*~..'],'Reach the first crystal. Turn left, go two, turn right and cross three tiles. Turn left and go two.'],
 ['Switchbacks','Use the × control to repeat moves along each straight section.',['*...F','.####','*...*','####.','E...*'],'Move four tiles at a time on each long row. Turn left twice with two moves between, then do the same with right turns.'],
 ['Crystal cove','Collect every crystal before finishing at the flag. You can step on a tile more than once.',['~.*.F','.#.#.','*.E.*','~#.#~','..*..'],'From the start go east twice, turn around, travel four west. Go back to the center, visit the south crystal, then head north four times and east twice.']
].map(([name,goal,map,hint])=>({name,goal,map,hint}))
export const directions=[[1,0],[0,1],[-1,0],[0,-1]]
export function start(level){
 const z=level.map.findIndex(r=>r.includes('E'))
 return {x:level.map[z].indexOf('E'),z,d:0,gems:[],won:false}
}
export function step(level,state,cmd){
 const next={...state}
 if(state.won)return next
 if(cmd==='left'||cmd==='right'){next.d=(next.d+(cmd==='left'?3:1))%4;return next}
 const [dx,dz]=directions[state.d],x=state.x+dx,z=state.z+dz
 const tile=level.map[z]?.[x]
 if(!tile||tile==='#'||tile==='~')return {...state,error:!tile?'The next move goes off the board.':tile==='#'?'A tree blocks this tile.':'Byte needs dry land.'}
 next.x=x;next.z=z
 if(tile==='*'&&!state.gems.includes(x+','+z))next.gems=[...state.gems,x+','+z]
 next.won=tile==='F'&&next.gems.length===level.map.join('').split('*').length-1
 return next
}