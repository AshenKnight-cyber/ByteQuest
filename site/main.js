import {connect,account,saveAccount,saveLabel,auth,logout,arena,board} from './online.js'
import {$,esc,icon,art,draw,logo,bar,tone,note,celebrate} from './ui.js'
import {courses,courseBy,byId,dateKey,streak,fresh,load,record,remaining} from './core.js'
import {mountProject} from './projects.js'
import {mountStudy,readingLink} from './study.js'
import {mountArena} from './arena.js'
import {buddy,face,react,syncBuddy} from './companion.js'
import {unlocked,nextLesson,skins,badges,gems} from './learn.js'

const base='bytequest.v1'
let key=base,s=fresh()
function profiles(){
 try{return [base,...Object.keys(localStorage).filter(k=>/^bytequest\.v1\.p[a-z0-9-]+$/.test(k))].map(k=>({k,user:key===k?s:load(localStorage.getItem(k))}))}
 catch{return [{k:key,user:s}]}
}
try{
 const id=localStorage.getItem(base+'.active')
 if(id&&profiles().some(p=>p.k===id))key=id
 s=load(localStorage.getItem(key))
}catch{note('Storage unavailable. Progress is temporary.')}
try{if(await connect())s=load(JSON.stringify(account.state))}catch{note('Server unavailable. Working as a guest.')}
const nav=[['learn','map','Learn','#48dbaa'],['courses','book-open','Courses','#5ab6fc'],['practice','dumbbell','Practice','#fa9478'],['arena','swords','Code Arena','#b891ff'],['lab','box','3D Lab','#5adbe6'],['leaderboard','trophy','Leaderboard','#ffbf36'],['rewards','award','Rewards','#ff86ae'],['progress','chart-no-axes-column','Dashboard','#76aeff']]
const popup=$('#popup'), main=$('#workspace')
let dispose=()=>{},view,labIndex=null,revision=0
function save(){
 s.bestStreak=Math.max(s.bestStreak,streak(s.history))
 if(account){saveAccount(s);return}
 try{localStorage.setItem(key,JSON.stringify(s))}catch{note('Could not save to this browser.')}
}
function apply(){
 document.documentElement.dataset.theme=s.theme
 document.documentElement.dataset.motion=s.motion?'on':'off'
}
const course=()=>courseBy(s.course)
const unitNo=()=>s.units[s.course]||0
const unit=()=>course().units[unitNo()]
const count=u=>u.lessons.filter(l=>s.done.includes(l.id)).length
const today=()=>s.history[dateKey()]||{xp:0,lessons:0,games:0,reviews:0}
const audio=win=>{if(s.sound)tone(win)}
const cta=(label,action,kind='primary',ico='arrow-right')=>`<button class="${kind}" data-action="${action}">${label}${ico?icon(ico,19):''}</button>`
function brand(){
 return `<button data-action="go:${s.started?'learn':'welcome'}" class="brand" aria-label="ByteQuest home">${face('byte')}<strong>Byte<span>Quest</span></strong></button>`
}
function stats(){
 return `<div class="stats"><button data-action="go:progress" title="Day streak">${art('fire')}${streak(s.history)}</button>
 <button data-action="go:progress" title="Experience">${art('bolt')}${s.xp} XP</button>
 <button data-action="go:rewards" title="Gems">${art('gem')}${gems(s)}</button>
 <button data-action="themes" aria-label="Choose theme" class="theme-btn">${icon(s.theme==='dusk'?'sun':'moon')}</button>
 <button data-action="profile" aria-label="Profile and settings" title="${account?esc(account.user):'Log in or sign up'}">${face(s.skin,39)}</button></div>`
}
function header(){
 const welcome=['welcome','start','setup'].includes(view)
 document.body.dataset.view=view
 document.body.classList.toggle('onboard',welcome)
 $('#header').innerHTML=welcome?`<div class="row start-head">${brand()}<div class="row"><button class="link" data-action="themes">${icon('palette')} Themes</button>${!account&&view==='welcome'?'<button class="secondary" data-action="auth:signup">Sign up</button>':'<button class="secondary" data-action="go:learn">My path</button>'}</div></div>`:`<div class="rail">${brand()}<nav aria-label="Main">${nav.map(([id,ico,label,color])=>`<button style="--nc:${color}" data-action="go:${id}" ${(view==='lesson'?(round?'practice':'learn'):view==='project'?'practice':view==='quiz'?'arena':view)===id?'aria-current="page"':''} title="${label}"><span class="nav-art">${icon(ico,24)}</span><span>${label}</span></button>`).join('')}<button data-action="more" class="more">${icon('menu',22)}More</button></nav>
 <button class="user" data-action="profile" aria-label="Profile and settings">${face(s.skin,40)}<span>${esc(s.name)}<small>${account?'@'+esc(account.user):'LOG IN / SIGN UP'}</small></span>${icon('settings',20)}</button></div>${stats()}`
}
function welcome(){
 return `<section class="hero">
 <div class="stage"><i></i><i></i><i></i>${buddy(s,'trio')}<span class="tag1">&lt;/&gt;</span><span class="tag2">{ }</span>${icon('sparkles',40)}${icon('star',32)}</div>
 <div><h1>Learn to code.<br><span>One quest at a time.</span></h1><p>Join Byte and friends for bite-sized lessons, coding challenges and 3D adventures.</p>
 ${cta('Get started','go:start')}${account?'<button class="secondary" data-action="go:learn">My learning path</button>':'<button class="secondary" data-action="auth:login">Log in</button><button class="link guest-profiles" data-action="profiles">Local learners</button>'}</div>
 </section><div class="language-row">${courses.map(c=>`<button data-action="start:${c.id}">${logo(c)}${c.name}</button>`).join('')}</div>`
}
function start(){
 return `<section class="picker"><button class="link" data-action="go:welcome">${icon('arrow-left')}Back</button><h1>What would you like to learn?</h1><p>You can switch courses at any time.</p><div>${courses.map(c=>`<button class="panel" data-action="start:${c.id}">${logo(c)}<h2>${c.name}</h2><p>${c.id==='nextdotjs'?'After JavaScript':'Beginner'} · 18 lessons</p></button>`).join('')}</div></section>`
}
function setup(){
 return `<section class="study-wrap setup"><div class="row study-nav"><button class="square" data-action="go:start" aria-label="Back">${icon('arrow-left')}</button>${bar(2,3,'#23c7a0')}${logo(course())}</div>
 <div class="chat">${buddy(s)}<div class="speech" id="say">Hi, I’m Byte! Let’s plan your ${course().name} adventure.</div></div>
 <form id="goals"><label>What should I call you?<input name="name" maxlength="24" value="${s.name==='Explorer'?'':esc(s.name)}" placeholder="Explorer" autocomplete="off"></label>
 <fieldset><legend>Where do you want to start?</legend>${[['new','I’m a beginner','Learn step by step'],['review','I know the basics','Start with a quick quiz']].map(([id,a,b])=>`<label><input type="radio" name="level" value="${id}" ${s.level===id?'checked':''}><strong>${a}</strong><p>${b}</p></label>`).join('')}</fieldset>
 <fieldset><legend>Pick your daily goal</legend>${[20,40,60].map(n=>`<label><input type="radio" name="goal" value="${n}" ${s.goal===n?'checked':''}>${art('bolt',22)} ${n} XP</label>`).join('')}</fieldset>
 <button class="primary">Start learning ${icon('arrow-right')}</button></form></section>`
}
function week(){
 const offset=(new Date().getDay()+6)%7
 return `<section class="panel streak"><div class="row"><h2>Weekly streak</h2><span class="pill hot">${art('fire',20)} ${streak(s.history)} day${streak(s.history)===1?'':'s'}</span></div>
 <div class="week">${['M','T','W','T','F','S','S'].map((v,i)=>{
 const date=dateKey(i-offset),active=s.history[date]
 return `<span class="${i===offset?'today':''}" title="${date} · ${active?active.xp+' XP':'No activity'}">${v}<b class="${active?'active':''}">${active?icon('check',16):i===offset?'<i></i>':''}</b></span>`
 }).join('')}</div></section>`
}
function quests(){
 const d=today()
 const rows=[['bolt','Earn '+s.goal+' XP',d.xp,s.goal,'#ffbc1a','go:learn'],['book','Complete a lesson',d.lessons,1,'#3b88ff','go:learn'],['target','Play Code Arena',d.arena||0,1,'#ab7bff','go:arena']]
 return `<section class="panel quests"><div class="row"><h2>Daily quests</h2><span class="timer" title="Time until local midnight">${icon('clock-3',16)}<span id="timer"></span></span></div>
 ${rows.map(([a,title,value,max,col,action])=>`<button class="quest" data-action="${action}">${art(a,38)}<div><div class="row"><strong>${title}</strong><span>${value>=max?icon('circle-check',19):Math.min(value,max)+' / '+max}</span></div>${bar(value,max,col)}</div></button>`).join('')}</section>`
}
function clock(){
 if(!$('#timer'))return
 const d=new Date(),minutes=1439-d.getHours()*60-d.getMinutes()
 $('#timer').textContent=Math.floor(minutes/60)+'h '+minutes%60+'m'
}
let day=dateKey()
setInterval(()=>{clock();if(day!==dateKey()){day=dateKey();if(['progress','learn'].includes(view)&&!popup.open)render()}},15000)
function promo(){
 return `<article class="promo"><div class="crest">${icon('shield',100)}${icon('swords',57)}${icon('sparkles',26)}</div><div><small>MULTIPLAYER</small><h2>Code Arena</h2><p>Live coding duels<br>and solo quizzes.</p>${cta('Play now','go:arena','purple','play')}</div></article>`
}
function path(){
 const u=unit(),current=nextLesson(s,course()),n=count(u)
 const pts=[48,32,25,38,58,67,54]
 const edge=i=>`M${pts[i]} 0 C${pts[i]} 45 ${pts[i+1]} 55 ${pts[i+1]} 100`
 const nodes=u.lessons.map((l,i)=>{
  const done=s.done.includes(l.id),active=l===current
  const status=done?'Review':active?s.drafts[l.id]?.step?'Resume':'Start':'Locked'
  const steps=done?10:s.practice[l.id]||0
  return `<div class="stop ${done?'passed':active?'current':'future'}" style="--x:${pts[i]}%;--p:${steps*10}%">
   <svg class="wire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${edge(i)}" vector-effect="non-scaling-stroke"/></svg>
   <button class="orb" aria-label="${status} ${esc(l.name)}" data-action="lesson:${l.id}"><span>${icon(done?'check':active?'star':i===5?'flag':i%2?'lock-keyhole':'code-xml',30)}</span>
   ${active?`<b class="float-label">${status}</b>`:''}</button>
   <button class="caption" data-action="lesson:${l.id}"><b>${esc(l.name)}</b><small>${done?'COMPLETE':active?steps+' / 10 PRACTICES':i===5?'CHALLENGE':'LESSON '+(i+1)}</small></button>
   </div>`
 }).join('')
 const id=u.lessons[5].id,claimed=s.claimed.includes(id)
 const list=u.lessons.map(l=>`<button class="lesson-row" data-action="lesson:${l.id}"><span class="tile ${s.done.includes(l.id)?'good':''}">${icon(s.done.includes(l.id)?'check':l===current?'play':'lock-keyhole')}</span><div><small>LESSON ${l.i+1} · ${s.done.includes(l.id)?10:s.practice[l.id]||0} / 10</small><h3>${esc(l.name)}</h3></div>${icon('chevron-right')}</button>`).join('')
 return `<div class="home"><section class="path"><div class="row tools">
 <button class="course-pick" data-action="switch">${logo(course())}${course().name}${icon('chevron-down',18)}</button>
 <div class="view-mode">${['map','list'].map(m=>`<button data-action="mode:${m}" aria-label="${m} view" aria-pressed="${s.mode===m}">${icon(m,19)}</button>`).join('')}</div></div>
 <div class="unit-hero row"><button data-action="units"><small>UNIT ${unitNo()+1} OF 3 ${icon('chevron-down',17)}</small><h1>${esc(u.title)}</h1></button><button class="guidebook" aria-label="Unit guidebook" data-action="guide">${icon('book-open')}<span>Guidebook</span></button>
 <div class="segments" aria-label="${n} of 6 lessons complete">${u.lessons.map(l=>`<i><b style="width:${s.done.includes(l.id)?100:(s.practice[l.id]||0)*10}%"></b></i>`).join('')}</div></div>
 ${s.mode==='map'?`<div class="trail">${nodes}<div class="trail-guide"><div class="speech" id="say">${n===6?claimed?'Unit complete!':'Your chest is ready!':n?'You’ve got this!':'Let’s code!'}</div>${buddy(s)}${icon('sparkles',25)}</div>
 <span class="decor">${icon('terminal',32)}</span><span class="decor second">${icon('braces',42)}</span>
 <button class="treasure" data-action="chest">${art('chest',67)}<span>${claimed?'Claimed':n===6?'Open chest':'+15 gems'}</span></button></div>`:`<section class="panel list">${list}<button class="lesson-row" data-action="chest">${art('chest',47)}${claimed?'Chest claimed':'Unit chest · +15 gems'}</button></section>`}
 ${n===6||current?.unit!==unitNo()?`<div class="row path-footer">${n===6?cta('Project','go:project/'+id,'secondary','blocks'):'<b>Complete earlier units first</b>'}${current?cta(n===6?'Next unit':'Go to current unit','unit:'+current.unit):cta('More courses','go:courses')}</div>`:''}
 </section>
 <aside>${quests()}${promo()}${week()}<section class="panel league-card"><div class="row"><h2>Global league</h2>${icon('trophy',24)}</div><p>Compete in live coding duels.</p><button class="link" data-action="go:leaderboard">View leaderboard ${icon('arrow-right',18)}</button></section></aside></div>`
}
function coursesView(){
 return `<div class="page-title"><small>COURSE LIBRARY</small><h1>Choose your next adventure</h1><p>7 courses · 21 units · 126 lessons · 1,260 practices</p></div>
 <div class="course-grid">${courses.map(c=>`<article class="panel course-card" style="--accent:${c.color}"><div class="row">${logo(c)}<span class="pill">${c.id==='nextdotjs'?'After JavaScript':'Beginner'}</span></div><h2>${c.name}</h2><p>${c.description}</p>
 <div class="course-total">${18-remaining(c,s).length} / 18 lessons</div>${bar(18-remaining(c,s).length,18,c.color)}
 ${c.units.map((u,i)=>`<button class="unit-option" data-action="choose:${c.id}:${i}"><b>0${i+1}</b>${esc(u.title)}${icon(count(u)===6?'circle-check':'chevron-right',17)}</button>`).join('')}
 ${cta(s.course===c.id?'Back to path':remaining(c,s).length===18?'Start course':'Open course','choose:'+c.id,s.course===c.id?'primary':'secondary')}</article>`).join('')}</div>`
}
function practice(){
 const bank=course().units.flatMap(u=>u.lessons)
 return `<div class="page-title"><small>PRACTICE</small><h1>Sharpen your skills</h1><p>Answer a quick question or try a challenge again. Your first ten correct reviews each day earn 5 XP each.</p></div>
 <div class="practice-top">${[['shuffle','Quick five','Five mixed questions in '+course().name+'.','mix','Start round'],['rotate-ccw','Retry mistakes',s.review.length?s.review.length+' topics to revisit across courses.':'Missed questions will appear here.','retry',s.review.length?'Review mistakes':'No mistakes yet']].map(([ico,h,p,type,b])=>`<article class="panel"><div class="badge-icon">${icon(ico,25)}</div><h2>${h}</h2><p>${p}</p><button class="primary" data-action="round:${type}" ${type==='retry'&&!s.review.length?'disabled':''}>${b} ${icon('arrow-right')}</button></article>`).join('')}${promo()}</div>
 <div class="row browse"><h2>Guided projects</h2><button class="course-pick" data-action="switch">${logo(course())}${course().name}${icon('chevron-down')}</button></div>
 <div class="topics">${bank.filter(l=>l.i===5).map(l=>`<button class="panel row" data-action="go:project/${l.id}"><div><small>UNIT ${l.unit+1} · ${s.projects.includes(l.id)?'COMPLETE':'+30 XP'}</small><h3>${esc(l.name.split('· ')[1])}</h3></div>${icon(s.projects.includes(l.id)?'circle-check':'blocks',23)}</button>`).join('')}</div>
 <div class="row browse"><h2>Practice by topic</h2></div>
 <div class="topics">${bank.map(l=>`<button class="panel row" data-action="drill:${l.id}"><div><small>UNIT ${l.unit+1} · LESSON ${l.i+1}</small><h3>${esc(l.name)}</h3></div>${icon('play',19)}</button>`).join('')}</div>`
}
function progress(){
 return `<div class="page-title"><small>LEARNING DASHBOARD</small><h1>${esc(s.name)}’s journey</h1><p>${s.done.length} of 126 lessons complete · ${s.projects.length} of 21 projects · ${s.wins.length} of 6 lab levels won · ${s.xp} XP earned</p></div>
 <div class="home"><div class="stack"><section class="panel"><h2>Course progress</h2>${courses.map(c=>{const n=18-remaining(c,s).length;return `<button class="course-progress" data-action="choose:${c.id}">${logo(c)}<div><div class="row"><strong>${c.name}</strong><span>${n} / 18</span></div>${bar(n,18,c.color)}</div>${icon('chevron-right')}</button>`}).join('')}</section>
<section class="panel"><div class="row"><h2>Milestones</h2><button class="link" data-action="go:rewards">All rewards</button></div><p>${gems(s)} gems · ${s.arena.length} Arena rounds · ${s.bestStreak} day best streak</p>${medals(3)}</section></div><aside>${week()}${quests()}${promo()}</aside></div>`
}
function medals(n=12){
 return `<div class="achievements">${badges(s).slice(0,n).map(([ico,label,a,b,why])=>`<div class="${a>=b?'earned':''}">${icon(ico,32)}<h3>${label}</h3><p>${Math.min(a,b)} / ${b} ${why}</p>${bar(a,b,a>=b?'#24c894':'#938af7')}</div>`).join('')}</div>`
}
function rewards(){
 return `<div class="page-title"><small>REWARDS</small><h1>Meet your crew</h1><p>Earn 5 gems for each new lesson or badge, 10 per project or lab level, and 15 per unit chest.</p></div>
 <section class="crew">${skins.map(([id,name,n])=>`<button class="panel" data-action="skin:${id}" aria-pressed="${s.skin===id}" ${s.done.length<n?'disabled':''}>${face(id,74)}<h2>${name}</h2><p>${s.done.length<n?'Finish '+n+' lesson'+(n===1?'':'s'):s.skin===id?'Your guide':'Choose guide'}</p></button>`).join('')}</section>
 <section class="panel recent"><div class="row"><h2>Your badges</h2><span class="pill">${art('gem')}${gems(s)} gems</span></div>${medals()}</section>
 <section class="panel recent"><div class="row"><h2>Aurora theme</h2><span class="pill">${Math.min(50,gems(s))} / 50</span></div>${bar(gems(s),50,'linear-gradient(90deg,#7372ff,#fa6cb1)')}<p>${gems(s)>=50?'Aurora is available in your theme picker.':'Collect 50 gems to unlock a new theme.'}</p>${gems(s)>=50?cta('Choose theme','themes','secondary','palette'):''}</section>
 <section class="panel recent"><h2>Unit chests</h2><p>Complete six lessons in a unit and open its chest on the path.</p>${courses.flatMap(c=>c.units.map((u,i)=>count(u)===6?`<button class="lesson-row" data-action="choose:${c.id}:${i}">${art('chest',43)} ${c.name} · Unit ${i+1} · ${s.claimed.includes(u.lessons[5].id)?'Claimed':'Ready to open'}</button>`:'')).join('')}</section>`
}
function learners(){
 modal('Local learners',profiles().map(({k,user})=>`<button class="course-progress" data-action="select:${k}">${face(user.skin,38)}<b>${esc(user.name)}</b>${user.xp} XP ${k===key?icon('check'):''}</button>`).join('')+`<form id="add-user"><label>New learner<input required name="name" maxlength="24" placeholder="Name" autocomplete="off"></label><button class="primary">Add learner</button></form>`)
 $('#add-user').onsubmit=e=>{
  e.preventDefault();const name=new FormData(e.target).get('name').trim()
  if(!name)return
  save()
  const k=base+'.p'+crypto.randomUUID()
  try{localStorage.setItem(k,JSON.stringify({...fresh(),name}));switchTo(k)}catch{note('Storage unavailable.')}
 }
}
function switchTo(k){
 const p=profiles().find(p=>p.k===k)
 if(!p)return
 try{localStorage.setItem(base+'.active',k)}catch{return}
 key=k;s=p.user;labIndex=null;apply();go(s.started?'learn':'start')
}
function modal(title,body){
 popup.innerHTML=`<div class="row"><h2 id="dialog-title">${esc(title)}</h2><button class="square" data-action="close" aria-label="Close">${icon('x')}</button></div>${body}`
 draw();popup.showModal()
}
function profile(){
 modal('Your profile',`${account?'<p>Signed in as <b>@'+esc(account.user)+'</b></p><button class="link" data-action="logout">Sign out</button>':'<div class="duel-actions"><button class="primary" data-action="auth:signup">Sign up</button><button class="secondary" data-action="auth:login">Log in</button></div>'}<form id="settings"><label>Display name<input name="name" required maxlength="24" value="${esc(s.name)}" autocomplete="off"></label>
 <label class="row">Sound effects<input type="checkbox" name="sound" ${s.sound?'checked':''}></label>
 <label class="row">Animations<input type="checkbox" name="motion" ${s.motion?'checked':''}></label>
 <label class="row">Daily XP goal<select name="goal">${[20,40,60].map(n=>`<option ${n===s.goal?'selected':''}>${n}</option>`).join('')}</select></label><p id="sync-state">${account?esc(saveLabel()):'Guest progress is saved only in this browser.'}</p><button class="primary">Save changes</button></form><button class="link" data-action="themes">Change theme</button>${account?'':'<button class="link" data-action="profiles">Manage local learners</button>'}<button class="link" data-action="go:welcome">Welcome tour</button>`)
 $('#settings').onsubmit=e=>{
 e.preventDefault();const fd=new FormData(e.target);s.name=fd.get('name').trim()||'Explorer';s.goal=+fd.get("goal");s.sound=fd.has('sound');s.motion=fd.has('motion');apply();save();popup.close();if(['progress','learn','leaderboard'].includes(view))render();else{header();draw();syncBuddy()};note(account?'Profile updated': 'Profile saved')
 }
}
function render(){
 dispose();dispose=()=>{};revision++
 view=location.hash.slice(1)||(s.started?'learn':'welcome')
 if(!['welcome','start','setup','quiz'].includes(view)&&!nav.some(([id])=>view===id)&&!view.match(/^(lesson|project|drill)\//))view='learn'
 const [kind,param]=view.split('/')
 if(kind==='drill'&&(!round||round.ids[round.at]!==param)){round=null;view='practice'}
 else if(kind==='project'&&byId(param)?.i!==5||kind==='lesson'&&(!byId(param)||!unlocked(s,byId(param))))view='learn'
 else view=kind==='drill'?'lesson':kind
 if(kind!=='drill')round=null
 if(!s.started&&!['welcome','start','setup'].includes(view)){s.started=true;save()}
 if(view==='lesson'&&!round){const l=byId(param);s.course=l.course;s.units[l.course]=l.unit;save()}
 header()
 if(view==='leaderboard'){
  dispose=board(main)
 }else if(view==='arena'){
  dispose=arena(main,{audio})
 }else if(view==='quiz'){
  dispose=mountArena(main,{s,save,go,header,audio})
 }else if(view==='lab'){
 const seq=revision
 main.innerHTML='<div class="page-title"><h1>Loading Robot Run…</h1></div>'
 import('./lab.js').then(({mount})=>{
 if(seq!==revision)return
 dispose=mount(main,s,labIndex??s.wins.length,idx=>{labIndex=idx},idx=>{const xp=record(s,'games',idx);save();header();draw();audio(true);celebrate();return xp},audio)
 }).catch(err=>{console.error(err);if(seq===revision)main.innerHTML='<p>Lab failed to load. Reload the local app to retry.</p>'})
 }else if(view==='project'){
 mountProject(main,s,byId(param),save,header,audio,go)
 }else if(view==='lesson'){
 mountStudy(main,{s,save,go,audio,header,round:round?.ids[round.at]===param?round:null},byId(param))
 }else main.innerHTML=({learn:path,courses:coursesView,practice,progress,welcome,start,setup,rewards})[view]()
 if(view==='setup')$('#goals').onsubmit=e=>{
  e.preventDefault();const form=new FormData(e.target)
  s.name=form.get('name').trim()||'Explorer';s.goal=+form.get('goal');s.level=form.get('level')
  s.started=true;save()
  if(s.level==='review'){
   const ids=course().units[0].lessons.slice(0,5).map(l=>l.id);drill(ids)
  }else go('learn')
 }
 draw();clock();syncBuddy()
}
let round=null
function go(route){
 popup.close()
 if(!route.startsWith('drill/'))round=null
 if(location.hash==='#'+route){render();window.scrollTo(0,0)}
 else location.hash=route
}
function drill(ids){
 if(!ids.length)return
 round={ids,at:0,score:0,xp:0};go('drill/'+ids[0])
}
function act(e){
 const el=e.target.closest('[data-action]')
 if(!el)return
 const [action,id,index]=el.dataset.action.split(':')
 switch(action){
 case 'more':modal('More',nav.slice(4).map(([id,ico,label])=>`<button class="lesson-row" data-action="go:${id}">${icon(ico)}${label}</button>`).join('')+'<button class="lesson-row" data-action="profile">Profile and settings</button>');break
 case 'auth':auth(modal,id==='signup',s);break
 case 'logout':logout().catch(e=>note(e.message));break
 case 'profiles':if(!account)learners();break
 case 'select':if(!account)switchTo(id);break
 case 'start':s.course=id;save();go('setup');break
 case 'greet':{
  const name=skins.find(a=>a[0]===s.skin)[1]
  react('happy');audio(true)
  const tips=['Tap a lesson to begin.','Try the unit guide!','You can do this!','Small steps count.']
  if(view==='learn')$('#say').textContent=tips[Math.floor(Math.random()*tips.length)]
  else if(view==='lesson'&&$('.challenge .assist')){
   const help=$('.challenge .assist');help.open=true;help.scrollIntoView({block:'center'});note(name+' opened a hint.')
  }else if(view==='lesson'&&$('.study .snippet'))note('Read the example, then try the ten practices.')
  else if(view==='quiz'&&$('#advance'))note('Trace each line before you choose an answer.')
  else note(name+' is cheering for you!')
  break}
 case 'skin':{
  const skin=skins.find(k=>k[0]===id)
  if(skin&&s.done.length>=skin[2]){s.skin=id;save();render();celebrate();note(skin[1]+' is your guide!')}
  break}
 case 'chest':{
  const u=unit(),chest=u.lessons[5].id
  if(count(u)!==6)note('Complete all six lessons to open this chest.')
  else if(s.claimed.includes(chest))note('You already collected these gems.')
  else{s.claimed.push(chest);save();render();celebrate();audio(true);note('Chest opened · +15 gems')}
  break}
 case 'close':popup.close();break
 case 'go':go(id);break
 case 'profile':profile();break
 case 'themes':
 modal('Choose a theme',`<div class="theme-select">${[['day','Daylight','sun'],['dusk','Midnight','moon'],['forest','Mint garden','leaf'],['aurora',gems(s)>=50?'Aurora':'Aurora · 50 gems','sparkles']].map(([key,title,ico])=>`<button class="row" data-action="theme:${key}" data-swatch="${key}" ${key==='aurora'&&gems(s)<50?'disabled':''}>${icon(ico)}${title}${key===s.theme?icon('check'):''}</button>`).join('')}</div>`);break
 case 'theme':if(id==='aurora'&&gems(s)<50)break;s.theme=id;apply();save();popup.close();header();draw();break
 case 'switch':modal('Choose a course',courses.map(c=>`<button class="course-progress" data-action="choose:${c.id}">${logo(c)}<b>${c.name}</b><span>${18-remaining(c,s).length} / 18</span>${icon(s.course===c.id?'check':'chevron-right',18)}</button>`).join(''));break
 case 'choose':s.course=id;s.units[id]=index!==undefined?+index:nextLesson(s,course())?.unit??s.units[id]??0;save();go(view==='practice'?'practice':'learn');break
 case 'units':modal(course().name+' units',course().units.map((u,i)=>`<button class="lesson-row" data-action="unit:${i}"><span class="tile">${i+1}</span><div><h3>${esc(u.title)}</h3><p>${count(u)} of 6 lessons</p></div>${icon(i===unitNo()?'check':'chevron-right')}</button>`).join(''));break
 case 'unit':s.units[s.course]=+id;save();go('learn');break
 case 'guide':modal(unit().title,`<p>${esc(unit().description)}</p><ol class="guide-list">${unit().lessons.map(l=>`<li><b>${esc(l.name)}</b><p>${esc(l.concept)}</p>${readingLink(course(),l.unit,l.i)}</li>`).join('')}</ol><button class="primary" data-action="close">Got it</button>`);break
 case 'mode':s.mode=id;save();render();break
 case 'lesson':{
 const l=byId(id),current=nextLesson(s,courseBy(l.course))
 if(!unlocked(s,l)&&current)modal(l.name,`<p>${esc(l.concept)}</p><p>Finish the earlier lessons to unlock unit ${l.unit+1}, lesson ${l.i+1}.</p>${cta('Go to '+esc(current.name),'lesson:'+current.id)}`)
 else{round=null;go('lesson/'+id)}
 break}
 case 'drill':drill([id]);break
 case 'round':{
 const bank=id==='mix'?course().units.flatMap(u=>u.lessons.map(l=>l.id)):s.review.slice()
 for(let i=bank.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bank[i],bank[j]]=[bank[j],bank[i]]}
 drill(bank.slice(0,5));break}
 }
}
document.addEventListener('click',act)
popup.addEventListener('click',e=>{if(e.target===popup){const b=popup.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()}})
window.addEventListener('hashchange',()=>{popup.close();render();main.focus({preventScroll:true});window.scrollTo(0,0)})
apply();render()

