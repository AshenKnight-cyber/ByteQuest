import py from './data/python.js'
import html from './data/html.js'
import css from './data/css.js'
import js from './data/javascript.js'
import next from './data/next.js'
import c from './data/c.js'
import cpp from './data/cpp.js'

function parseUnit([title,description,text],unit,course){
 const lessons=text.trim().split('\n').map((row,i)=>{
  const [name,concept,source,other,third,question,solution,b,c,reason]=row.split('|')
  const template=source.replaceAll('~','\n')
  const [,answer]=template.match(/\[\[(.+?)\]\]/)
  const code=template.replace('[['+answer+']]',answer)
  return {name,concept,template,code,question,reason,answers:[[answer,other,third],[solution,b,c]],id:course+'-'+unit+'-'+i,i,unit,course}
 })
 return {title,description,lessons}
}
export const courses=[
 ['python','Python','Build programs with readable code, loops and functions.',py,'#3474ad'],
 ['html5','HTML','Structure a profile, a page and a sign-up form.',html,'#e35827'],
 ['css3','CSS','Style a web page and adapt it to different screens.',css,'#1670cf'],
 ['javascript','JavaScript','Make buttons, forms and counters respond to people.',js,'#d9a212'],
 ['nextdotjs','Next.js','Start with React, then create pages and interactive components.',next,'#33384f'],
 ['c','C','Learn how types, arrays and memory work.',c,'#596fbd'],
 ['cplusplus','C++','Create programs using vectors, functions and objects.',cpp,'#1761a8']
].map(([id,name,description,data,color])=>({id,name,description,color,units:data.map((unit,i)=>parseUnit(unit,i,id))}))
export const courseBy=id=>courses.find(c=>c.id===id)
export const lessons=courses.flatMap(c=>c.units.flatMap(u=>u.lessons))
export const byId=id=>lessons.find(l=>l.id===id)
export function dateKey(offset=0, d=new Date()){
 const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()+offset,12)
 return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')
}
export function streak(history){
 let n=0, i=history[dateKey()]?0:-1
 while(history[dateKey(i-n)])n++
 return n
}
export function fresh(){return {course:'python',units:{},theme:'dusk',goal:20,arena:[],claimed:[],skin:'byte',bestStreak:0,started:false,practice:{},level:'new',name:'Explorer',mode:'map',motion:true,sound:true,done:[],projects:[],history:{},review:[],wins:[],drafts:{},seen:[],xp:0}}
export function load(raw){
 try{
 const input=JSON.parse(raw),s=fresh()
 if(!input?.course)return s
 const x={...fresh(),started:true,...input}
 if(!courseBy(x.course))return s
 s.course=x.course
 s.skin=['byte','pip','miso','nova'].includes(x.skin)?x.skin:'byte'
 s.goal=[20,40,60].includes(x.goal)?x.goal:20
 s.level=x.level==='review'?'review':'new'
 s.started=x.started!==false
 s.bestStreak=Number(x.bestStreak)||0
 s.arena=Array.isArray(x.arena)?x.arena.filter(a=>Number.isInteger(a?.score)&&a.score>=0&&a.score<=8):[]
 s.claimed=[...new Set((x.claimed||[]).filter(id=>byId(id)?.i===5))]
 for(const l of lessons)if(Number.isInteger(x.practice?.[l.id]))s.practice[l.id]=Math.max(0,Math.min(10,x.practice[l.id]))
 s.theme=['day','dusk','forest','aurora'].includes(x.theme)?x.theme:'dusk'
 s.name=String(x.name||s.name).slice(0,24)
 s.mode=x.mode==='list'?'list':'map'
 for(const key of ['motion','sound']) s[key]=x[key]!==false
 for(const key of ['done','review','seen'])s[key]=[...new Set(x[key].filter(id=>byId(id)))]
 s.projects=[...new Set((x.projects||[]).filter(id=>byId(id)?.i===5))]
 s.wins=[...new Set(x.wins.filter(n=>Number.isInteger(n)&&n>=0&&n<6))]
 for(const c of courses)s.units[c.id]=[0,1,2].includes(x.units[c.id])?x.units[c.id]:0
 for(const l of lessons)if(x.drafts[l.id])s.drafts[l.id]={step:Number.isInteger(x.drafts[l.id].step)?Math.max(0,Math.min(10,x.drafts[l.id].step)):0,missed:!!x.drafts[l.id].missed}
 for(const [k,v] of Object.entries(x.history))if(/^\d{4}-\d{2}-\d{2}$/.test(k)){
  s.history[k]=Object.fromEntries(['lessons','xp','games','reviews','projects','arena'].map(key=>[key,Math.max(0,Math.floor(+v[key]||0))]))
 }
 s.xp=Object.values(s.history).reduce((sum,d)=>sum+d.xp,0)
 return s
 }catch{return fresh()}
}
export function record(s,type,id,day=dateKey()){
 const d=s.history[day]??={lessons:0,xp:0,games:0,reviews:0,projects:0}
 let xp=0
 if(type==='lessons'&&!s.done.includes(id)){s.done.push(id);xp=20}
 if(type==='projects'&&!s.projects.includes(id)){s.projects.push(id);xp=30}
 if(type==='games'&&!s.wins.includes(id)){s.wins.push(id);xp=30}
 if(type==='reviews'&&d.reviews<10)xp=5
 if(type==='lessons')delete s.drafts[id]
 if(type==='lessons'||type==='reviews')s.review=s.review.filter(key=>key!==id)
 d[type]++;d.xp+=xp;s.xp+=xp
 return xp
}
export function choices(lesson,stage){
 const result=lesson.answers[stage].slice()
 const seed=[...lesson.id].reduce((n,c)=>n*7%997+c.charCodeAt(0),0)+stage*2
 return result.slice(seed%3).concat(result.slice(0,seed%3))
}
export function remaining(c,s){return c.units.flatMap(u=>u.lessons).filter(l=>!s.done.includes(l.id))}
