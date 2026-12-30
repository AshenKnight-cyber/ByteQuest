import {levels,start,step} from './levels.js'
import {icon,art,draw} from './ui.js'
import {createWorld} from './world.js'
const commands={move:['Move','arrow-up'],left:['Left','corner-up-left'],right:['Right','corner-up-right']}
export function mount(root,s,idx,select,award,audio){
 let index=Math.min(idx,levels.length-1),world,blocks,playing,state,at,level,generation=0
 const get=id=>root.querySelector('#'+id)
 function dispose(){generation++;world?.dispose()}
 function open(n){
  dispose();index=n;select(n);level=levels[index];blocks=[];at=0;playing=false;state=start(level)
  root.innerHTML=`<div class="lab-title row"><div><small>3D LAB · LEVEL ${n+1} OF 6</small><h1>Robot Run</h1></div><div class="levels">${levels.map((l,i)=>`<button class="square ${n===i?'chosen':''}" aria-label="Level ${i+1} · ${l.name}" data-level="${i}">${i+1}${s.wins.includes(i)?icon('check',12):''}</button>`).join('')}</div></div>
  <div class="lab-grid"><section class="panel lab-board"><div class="row"><h2>${level.name}</h2><b class="pill">${art('gem',22)}<span id="counter"></span></b></div>
  <p>${level.goal}</p>
  <div class="scene"><div id="world" aria-label="Game board"></div><div class="orbit"><button id="ccw" class="square" title="Rotate view left" aria-label="Rotate view left">${icon('rotate-ccw')}</button><button id="cw" class="square" aria-label="Rotate view right" title="Rotate view right">${icon('rotate-cw')}</button></div></div>
  <div class="legend">${art('gem',19)} Collect all crystals ${icon('flag',17)} Reach the red flag</div>
  <div id="status" role="status"></div></section>
  <section class="panel program"><div class="row"><h2>Your program</h2><button id="clue" class="link">${icon('lightbulb',18)} Hint</button></div>
  <p>Tap a command to add it. Byte turns in place. Use × to repeat a command.</p>
  <div id="clueText" class="hint" hidden>${level.hint}</div>
  <div class="cmds">${Object.entries(commands).map(([key,[title,i]])=>`<button data-cmd="${key}">${icon(i)}${title}</button>`).join('')}</div>
  <div class="row"><small>COMMANDS <span id="length"></span></small><button class="link" id="clear">Clear all</button></div>
  <div id="blocks"></div>
  <div class="controls"><button id="reset" class="square" title="Reset position" aria-label="Reset position">${icon('rotate-ccw')}</button><button id="step" class="secondary">Step</button><button id="run" class="primary">${icon('play',16)} Run</button></div>
  <details><summary>View as pseudocode</summary><pre id="pseudo"></pre></details></section></div>`
  world=createWorld(get('world'),level,!s.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)
  if(world.flat)root.querySelector('.orbit').hidden=true
  get('ccw').onclick=()=>world.turn(-1);get('cw').onclick=()=>world.turn(1)
  get('clue').onclick=()=>get('clueText').hidden=!get('clueText').hidden
  root.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>open(+b.dataset.level))
  root.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{if(!playing&&blocks.length<24){blocks.push({cmd:b.dataset.cmd,n:1});reset();get('blocks').scrollTop=get('blocks').scrollHeight}})
  get('clear').onclick=()=>{blocks=[];reset()}
  get('reset').onclick=reset;get('run').onclick=()=>run(false);get('step').onclick=()=>run(true)
  reset()
 }
 function sync(){
  get('counter').textContent=state.gems.length+' / '+(level.map.join('').split('*').length-1)
  const active=sequence()[at]?.i
  root.querySelectorAll('[data-line]').forEach(b=>b.classList.toggle('running',+b.dataset.line===active&&(playing||at>0&&!state.won)))
  if(playing){
   const row=root.querySelector('.running'),box=get('blocks')
   if(row)box.scrollTop+=row.getBoundingClientRect().top-box.getBoundingClientRect().top-10
  }
  for(const b of root.querySelectorAll('.program button:not(#clue)'))b.disabled=playing||(!blocks.length&&['step','run','clear'].includes(b.id))||(b.dataset.cmd&&blocks.length>=24)
 }
 function reset(){
  if(playing)return
  at=0;state=start(level);world.sync(state)
  get('status').textContent=world.flat?'Compact board · WebGL unavailable. The arrow marks Byte.':'Ready. Byte starts facing the yellow arrow.'
  get('status').className=''
  get('length').textContent=blocks.length+'/24'
  get('blocks').innerHTML=blocks.map(({cmd,n},i)=>`<div class="line" data-line="${i}"><small>${i+1}</small>${icon(commands[cmd][1],17)}${commands[cmd][0]}<button class="times" data-repeat="${i}" aria-label="Repeat command ${i+1}, currently ${n} times">×${n}</button><button data-remove="${i}" aria-label="Delete command ${i+1}">${icon('x',17)}</button></div>`).join('')||'<div class="empty-program">Add your first move above.</div>'
  root.querySelectorAll('[data-repeat]').forEach(b=>b.onclick=()=>{const a=blocks[+b.dataset.repeat];a.n=a.n%5+1;reset()})
  root.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{blocks.splice(+b.dataset.remove,1);reset()})
  get('pseudo').textContent=blocks.map(({cmd,n})=>(n>1?'repeat '+n+' times:\n    ':'')+(cmd==='move'?'move':'turn_'+cmd)+'()').join('\n')||'# Add a command'
  draw();sync()
 }
 function sequence(){return blocks.flatMap(({cmd,n},i)=>Array.from({length:n},()=>({cmd,i})))}
 async function run(one){
  if(playing||!blocks.length)return
  const token=generation,seq=sequence()
  if(state.won||at>=seq.length)reset()
  playing=true;get('status').className=''
  if(innerWidth<=900){
   const top=root.querySelector('.scene').getBoundingClientRect().top
   if(top<0||top>innerHeight*.3)window.scrollBy(0,top-8)
  }
  do{
   const {cmd,i}=seq[at];sync()
   const to=step(level,state,cmd)
   get('status').textContent='Step '+(at+1)+' of '+seq.length+' · '+commands[cmd][0]
   if(to.error){
    get('status').textContent='Command '+(i+1)+' · '+to.error+' Edit the sequence and try again.'
    get('status').className='bad';audio(false);playing=false;at=0;sync();state=start(level);return
   }
   if(at===0)world.sync(state)
   await world.move(state,to)
   if(generation!==token)return
   if(to.gems.length>state.gems.length)audio(true)
   state=to;at++;sync()
  }while(!one&&at<seq.length&&!state.won)
  playing=false;sync()
  if(state.won){
   const xp=award(index)
   get('status').className='won'
   get('status').innerHTML=`<b>Level complete! ${xp?'+'+xp+' XP':''}</b> <button id="nextLevel" class="primary">${index===levels.length-1?'See progress':'Next level'}</button>`
   get('nextLevel').onclick=()=>{if(index===levels.length-1)location.hash='progress';else open(index+1)}
  }else if(at===seq.length)get('status').textContent=level.map[state.z][state.x]==='F'?'You reached the flag. Collect all crystals first.':'Program ended. Add commands to reach the flag.'
 }
 open(index)
 return dispose
}