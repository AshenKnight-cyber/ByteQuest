import * as T from './vendor/three.js'
import {RoundedBoxGeometry} from './vendor/rounded.js'
import {skins} from './learn.js'

export function face(id='byte',width=46){
 const color=skins.find(([key])=>key===id)?.[3]||skins[0][3]
 return `<svg class="face" aria-hidden="true" width="${width}" viewBox="0 0 64 64">
 <g fill="${color}"><path d="M30 4h4v15h-4z"/><rect x="1" y="26" width="62" height="18" rx="8"/><rect x="6" y="12" width="52" height="47" rx="19"/>
 ${id==='miso'?'<path d="M6 30V3L29 17H36L58 3V30Z"/>':id==='pip'?'<ellipse cx="23" cy="6" rx="11" ry="6"/><ellipse cx="41" cy="6" rx="11" ry="6"/>':'<circle fill="#ffbf36" cx="32" cy="6" r="5"/>'}
 </g><rect x="11" y="20" width="42" height="32" rx="13" fill="#10213e"/><path d="M22 31v7m20-7v7" stroke="#95fffb" stroke-width="5.5" stroke-linecap="round"/><path d="M28 40q4 5 8 0" stroke="#95fffb" fill="none" stroke-width="2.8" stroke-linecap="round"/></svg>`
}
export function buddy(s,kind=''){
 return `<button class="buddy ${kind}" data-buddy="${s.skin}" data-action="greet" aria-label="Say hello to ${skins.find(k=>k[0]===s.skin)[1]}">${face(s.skin,112)}</button>`
}
let renderer,scene,camera,host,actors=[],frame,started=0,mood='wave',last=0,signature='',unavailable=false
let px=0,py=0
const reduced=()=>document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches
window.addEventListener('pointermove',e=>{
 if(!host?.isConnected)return
 const r=host.getBoundingClientRect()
 px=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/300))
 py=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/240))
},{passive:true})
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function mesh(parent,geo,color,x,y,z,glow=false){
 const m=new T.Mesh(geo,glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.32,metalness:.05}))
 parent.add(m);m.position.set(x,y,z);return m
}
const box=(p,c,x,y,z,w,h,d,r,g)=>mesh(p,new RoundedBoxGeometry(w,h,d,5,r),c,x,y,z,g)
function ball(p,c,x,y,z,a,b=a,d=a,glow=false){
 const v=mesh(p,new T.SphereGeometry(1,24,18),c,x,y,z,glow);v.scale.set(a,b,d);return v
}
function robot(id,x,y,size,angle){
 const color=skins.find(k=>k[0]===id)[3],white='#eef9ff',navy='#14244b',aqua='#89fffa'
 const root=group(scene,x,y,0);root.scale.setScalar(size);root.rotation.y=angle
 const figure=group(root),head=group(figure,0,.45,0),arms=[],eyes=[]
 box(figure,navy,0,-.58,-.41,1.55,.98,.58,.26)
 box(figure,white,0,-.65,0,1.36,1.1,1,.45)
 box(figure,color,0,-.61,.43,.64,.56,.2,.1)
 const bolt=new T.Shape()
 bolt.moveTo(.02,.2);for(const [u,v] of [[-.15,-.03],[-.03,-.03],[-.07,-.21],[.15,.04],[.04,.04],[.1,.2]])bolt.lineTo(u,v)
 mesh(figure,new T.ShapeGeometry(bolt),'#ffdf51',0,-.62,.541,true)
 box(head,color,0,0,0,2.44,1.82,1.57,.66)
 box(head,'#07365d',0,-.045,.472,2.16,1.41,.8,.4)
 box(head,'#0b1935',0,-.045,.55,2.07,1.32,.714,.36)
 const smile=mesh(head,new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.159,0,0),new T.Vector3(0,-.236,0),new T.Vector3(.159,0,0)),14,.035,8,false),aqua,0,-.16,.934,true)
 for(const i of [-1,1]){
  ball(head,white,i*1.19,-.04,-.025,.218,.37,.35)
  ball(head,color,i*1.32,-.04,-.025,.11,.235,.22)
  const eye=group(head,i*.448,.034,.913)
  box(eye,aqua,0,0,0,.206,.43,.135,.067,true);eyes.push(eye)
  ball(head,'#ff91a5',i*.665,-.231,.91,.119,.044,.029,true)
  if(id==='miso'||id==='nova'){
   mesh(head,new T.ConeGeometry(.42,.95,id==='miso'?4:12),color,i*.82,.98,-.08).rotation.z=-i*.29
   if(id==='miso')mesh(head,new T.ConeGeometry(.22,.5,4),'#ffddb7',i*.85,1,.113).rotation.z=-i*.29
  }
  if(id==='pip')ball(head,'#85ec38',i*.22,1.2,0,.194,.38,.119).rotation.z=-i*.84
  const arm=group(figure,i*.706,-.44,0)
  box(arm,navy,0,-.15,0,.35,.48,.36,.17)
  ball(arm,white,0,-.49,.02,.29,.36,.30)
  ball(arm,color,-i*.205,-.38,.156,.109,.15,.121)
  arms.push(arm)
  const foot=group(figure,i*.418,-1.21,.05)
  foot.rotation.z=i*.17
  box(foot,color,0,-.08,.089,.636,.5,.82,.238)
  box(foot,navy,0,-.217,.095,.594,.245,.763,.12)
 }
 if(id==='byte'||id==='pip'){
  box(head,navy,0,1.02,0,.093,.42,.1,.04)
  if(id==='byte')ball(head,'#ffb31c',0,1.295,0,.197)
 }
 actors.push({root,figure,head,arms,eyes,smile,y})
}
function build(id,trio){
 if(scene)scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
 scene=new T.Scene();actors=[]
 scene.add(new T.HemisphereLight(0xffffff,0x8ea5ff,1.76))
 for(const [x,y,z,c,i] of [[-3,5,4,0xfff5e8,2.32],[4,2,-3,0x84eaff,3.5],[2,-1,4,0xb1eaff,.52]]){
  const light=new T.DirectionalLight(c,i);light.position.set(x,y,z);scene.add(light)
 }
 if(trio){
  const others=skins.filter(k=>k[0]!==id&&k[0]!=='nova')
  robot(others[0][0],-2.05,1.08,.54,.46)
  robot(others[1][0],2.04,-.89,.55,-.44)
 }
 robot(id,0,0,1,-.12)
}
function paint(t){
 if(!host?.isConnected){frame=null;return}
 const motion=!reduced()
 frame=motion?requestAnimationFrame(paint):null
 const h=host.clientHeight,w=host.clientWidth
 if(!h||!w||motion&&t-last<32)return
 last=t
 if(renderer.domElement.width!==Math.round(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.round(h*renderer.getPixelRatio())){
  renderer.setSize(w,h,false)
  const v=Math.max(2.03,(actors.length>1?3.06:1.94)*h/w)
  camera.top=v;camera.bottom=-v;camera.left=-v*w/h;camera.right=v*w/h;camera.updateProjectionMatrix()
 }
 const t0=(t-started)/1100,active=t0<1,amp=motion&&active?Math.sin(Math.PI*t0):0
 const sad=active&&mood==='sad',cheer=active&&['happy','party'].includes(mood)
 actors.forEach(({figure,head,arms,eyes,smile},i)=>{
  const time=motion?t/1000+i*2:0
  figure.position.y=.086*Math.sin(time*2.6)+amp*(cheer?.29:sad?-.13:.05)
  figure.rotation.z=.073*Math.cos(time*2.1)+amp*(sad?-.16:.07)
  figure.rotation.y=mood==='party'&&motion&&active?Math.PI*2*(1-(1-t0)**3):0
  head.rotation.set(sad?.27:motion?.16*py:0,motion?.29*px:0,.052*Math.sin(time*2)-.025)
  eyes.forEach(e=>e.scale.y=sad?.54:cheer?.65:time%4>3.85?.07:1)
  smile.scale.y=sad?-1:cheer?1.4:1;smile.position.y=sad?-.29:-.16
  arms[0].rotation.z=-.54-.14*Math.sin(time*3)-amp*(cheer?1.97:0)
  arms[1].rotation.z=sad?.34:1.95+.24*Math.sin(time*4.5)+amp*.46*Math.sin(time*16)
 })
 renderer.render(scene,camera)
}
const observer=new ResizeObserver(()=>{if(!frame)paint(performance.now())})
export function react(m='wave'){
 mood=m;started=performance.now();last=-100
 if(host?.isConnected&&!frame)paint(started)
}
export function syncBuddy(){
 const target=document.querySelector('[data-buddy]')
 if(!target||unavailable)return
 if(target===host&&renderer?.domElement.isConnected){if(!frame)paint(performance.now());return}
 try{
  if(!renderer){
   const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{alpha:true,antialias:true})
   if(!context){unavailable=true;return}
   renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
   renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
   camera=new T.OrthographicCamera(-2,2,2,-2,.1,40);camera.position.set(0,0,9)
  }
  const trio=target.classList.contains('trio'),key=target.dataset.buddy+trio
  if(signature!==key){build(target.dataset.buddy,trio);signature=key}
  observer.disconnect();host=target;host.replaceChildren(renderer.domElement);observer.observe(host)
  react()
 }catch(err){unavailable=true;console.warn('Using the vector guide.',err)}
}
