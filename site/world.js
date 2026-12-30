import * as T from './vendor/three.js'
import {RoundedBoxGeometry} from './vendor/rounded.js'

const tau=Math.PI*2
export function createWorld(host,level,reduced){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!context)return board2D(host,level)
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 host.replaceChildren(canvas)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100)
 const materials=new Map(),geo=new Map()
 function shape(group,type,color,x,y,z,...dims){
  const key=type+':'+dims.join(',')
  if(!geo.has(key))geo.set(key,type==='box'?new RoundedBoxGeometry(...dims.slice(0,3),2,dims[3]||.06):type==='ball'?new T.SphereGeometry(dims[0],20,14):type==='cone'?new T.ConeGeometry(...dims,9):type==='gem'?new T.OctahedronGeometry(dims[0]):new T.CylinderGeometry(...dims,16))
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.56,metalness:.03}))
  const m=new T.Mesh(geo.get(key),materials.get(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m
 }
 const map=level.map,w=map[0].length,h=map.length
 const group=new T.Group();scene.add(group);group.position.set((1-w)/2,0,(1-h)/2)
 const sun=new T.DirectionalLight(0xfff4db,2.15)
 sun.position.set(4,9,4);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:24})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018
 scene.add(sun,new T.HemisphereLight(0xfffaff,0xbac7ff,2))
 const gems=new Map()
 map.forEach((row,z)=>[...row].forEach((ch,x)=>{
  const wet=ch==='~'
  shape(group,'box',wet?0x1274d3:0x8b5b47,x,-.39,z,.998,.52,.998,.07)
  shape(group,'box',wet?0x3bc7ff:ch==='F'?0xffcc30:(x+z)%2?0x86d946:0x9ee754,x,wet?-.18:-.105,z,.99,.26,.99,.075)
  if(wet){shape(group,'box',0xb2f9ff,x,-.04,z,.48,.02,.064);return}
  if(ch==='#'){
   shape(group,'cyl',0x8e572f,x,.19,z,.1,.12,.37)
   shape(group,'cone',0x008965,x,.49,z,.42,.68)
   shape(group,'cone',0x13b877,x,.78,z,.33,.65)
   shape(group,'cone',0x38ce79,x,1.01,z,.23,.5)
  }else if(ch==='F'){
   shape(group,'cyl',0x4c359b,x-.19,.62,z,.033,.04,1.2)
   shape(group,'ball',0xffd648,x-.19,1.25,z,.07)
   shape(group,'box',0xff445c,x+.08,1.02,z,.55,.34,.056,.026)
   shape(group,'box',0xfff7ef,x+.07,1.02,z,.095,.36,.066,.018)
  }else if(ch==='*'){
   const crystal=shape(group,'gem',0x733aff,x,.42,z,.25)
   crystal.scale.y=1.35;gems.set(x+','+z,crystal)
   shape(group,'cyl',0xfaf4ff,x,.045,z,.23,.25,.05)
  }else if((x+z)%3===1){
   for(let k=0;k<3;k++)shape(group,'ball',k?0xe8ffb0:0xffcd27,x-.29+k*.08,.04,z+.23+k%2*.06,.045)
  }
 }))
 const bot=new T.Group();group.add(bot)
 const B=0x2656ff,W=0xf1fbff,D=0x122959
 for(const a of [-1,1]){
  shape(bot,'box',B,a*.145,.13,.03,.23,.18,.32)
  shape(bot,'ball',W,a*.275,.37,.015,.112)
  shape(bot,'box',B,a*.31,.73,0,.11,.2,.19)
 }
 shape(bot,'box',W,0,.38,0,.4,.39,.32,.1)
 shape(bot,'box',0xff9e13,0,.44,-.19,.37,.37,.17)
 shape(bot,'box',B,0,.755,0,.61,.5,.52,.14)
 shape(bot,'box',D,0,.755,.214,.49,.35,.14,.068)
 for(const a of [-1,1])shape(bot,'box',0x56ffff,a*.105,.79,.292,.064,.12,.025,.02)
 shape(bot,'box',0x56ffff,0,.69,.291,.096,.028,.025)
 shape(bot,'cyl',B,0,1.06,0,.023,.023,.24)
 shape(bot,'ball',0xffb300,0,1.18,0,.077)
 const arrow=new T.Group();group.add(arrow)
 const point=shape(arrow,'cone',0xff9d00,0,.14,.51,.16,.31);point.rotation.x=Math.PI/2
 const shaft=shape(arrow,'box',0xffa901,0,.14,.32,.14,.09,.26)
 let angle=.49,raf=0,closed=false,moving=null
 function size(){
  const width=host.clientWidth,height=host.clientHeight
  if(!height||!width)return
  const ratio=width/height,sin=Math.abs(Math.sin(angle)),cos=Math.abs(Math.cos(angle))
  const span=Math.max((w*cos+h*sin+.6)/ratio,(w*sin+h*cos)*.72+1.85)
  Object.assign(camera,{top:span/2,bottom:-span/2,left:-span*ratio/2,right:span*ratio/2})
  camera.position.set(Math.sin(angle)*10,10.5,Math.cos(angle)*10)
  camera.lookAt(0,.26,0);camera.updateProjectionMatrix();renderer.setSize(width,height,false)
  paint()
 }
 const observer=new ResizeObserver(size);observer.observe(host)
 function paint(){if(!closed)renderer.render(scene,camera)}
 function tick(t){
  if(closed)return
  if(!reduced)for(const gem of gems.values()){gem.rotation.y=t*.002;gem.position.y=.45+.07*Math.sin(t*.003+gem.position.x)}
  if(moving){
   const {from,to,start,resolve}=moving
   const a=Math.max(0,Math.min(1,(t-start)/405)),p=a*a*(3-2*a)
   const d=((to.d-from.d+6)%4)-2
   bot.position.set(from.x+(to.x-from.x)*p,Math.sin(Math.PI*p)*.14,from.z+(to.z-from.z)*p)
   bot.rotation.y=(1-from.d-d*p)*tau/4
   arrow.visible=false
   if(a>=1){moving=null;sync(to);resolve()}
  }
  if(!document.hidden)paint()
  if(!reduced||moving)raf=requestAnimationFrame(tick)
 }
 function sync(state){
  bot.position.set(state.x,0,state.z);bot.rotation.y=(1-state.d)*tau/4
  arrow.position.copy(bot.position);arrow.rotation.y=bot.rotation.y;arrow.visible=!state.won
  for(const [key,m] of gems)m.visible=!state.gems.includes(key)
  paint()
 }
 size()
 if(!reduced)raf=requestAnimationFrame(tick)
 return {sync,turn(n){angle+=n*Math.PI/2;size()},move(from,to){
  if(reduced){sync(to);return new Promise(r=>setTimeout(r,210))}
  return new Promise(resolve=>{moving={from,to,start:performance.now(),resolve}})
 },dispose(){
  closed=true;cancelAnimationFrame(raf);moving?.resolve();observer.disconnect()
  for(const x of [...geo.values(),...materials.values()])x.dispose()
  sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
 }}
}

function board2D(host,level){
 const board=document.createElement('div');board.className='flat';host.replaceChildren(board)
 function sync(s){
  board.innerHTML=level.map.map((r,z)=>'<div>'+[...r].map((t,x)=>'<b class="'+(t==='~'?'sea':'')+'">'+(x===s.x&&z===s.z?'<span>'+['→','↓','←','↑'][s.d]+'</span>':t==='*'&&!s.gems.includes(x+','+z)?'◆':t==='#'?'▲':t==='F'?'⚑':'')+'</b>').join('')+'</div>').join('')
 }
 return {sync,turn(){},async move(from,to){sync(to);await new Promise(r=>setTimeout(r,260))},dispose(){},flat:true}
}