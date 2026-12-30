import {$,esc,icon,art,draw,bar,highlight,celebrate} from './ui.js'
import {courseBy,byId,record} from './core.js'
import {tasks,shuffle,resource,nextLesson,badges,gems} from './learn.js'
import {buddy,syncBuddy,react} from './companion.js'

export function readingLink(c,i,j){
 const [site,url]=resource(c.id,i,j)
 return `<a class="link" href="${url}" target="_blank" rel="noopener noreferrer">Read more on ${site}${icon('external-link',16)}</a>`
}
const btn=(id,text)=>`<button id="${id}" class="primary">${text} ${icon('arrow-right',17)}</button>`
const route=(id,text)=>`<button class="secondary" data-action="go:${id}">${text}</button>`
const solved=s=>badges(s).filter(([, ,n,m])=>n>=m).map(a=>a[1])
function show(root,html){
 root.innerHTML=`<div class="study-wrap">${html}</div>`
 draw();syncBuddy();window.scrollTo(0,0)
}
export function mountStudy(root,{s,save,go,audio,header,round},l){
 const c=courseBy(l.course),review=s.done.includes(l.id)
 const d=round?{step:1}:(s.drafts[l.id]||{step:0,missed:false})
 const set=tasks(l)
 const nav=()=>`<div class="row study-nav"><button class="square" data-action="go:${round?'practice':'learn'}" aria-label="Leave session">${icon('x')}</button>${bar(round?round.at:Math.max(0,d.step-1),round?round.ids.length:10,'linear-gradient(90deg,#26c9a5,#78df72)')}<strong>${round?round.at+1+' / '+round.ids.length:d.step?d.step+' / 10':'Intro'}</strong></div>`
 const chat=msg=>`<div class="chat">${buddy(s)}<div class="speech" id="say" aria-live="polite">${esc(msg)}</div></div>`
 function intro(){
  show(root,nav()+`<section class="panel study"><small>${c.name.toUpperCase()} &nbsp; / &nbsp; UNIT ${l.unit+1} &nbsp; / &nbsp; LESSON ${l.i+1}</small><h1>${esc(l.name)}</h1>
  ${chat(l.concept)}
  <div class="snippet"><div class="row">${icon('code-xml')} ${c.name} example</div><pre>${highlight(l.code)}</pre></div>
  ${readingLink(c,l.unit,l.i)}
  <footer><span>${art('bolt')}10 practices · ${review?'Review':'+20 XP'}</span>${btn('begin','Let’s practice')}</footer></section>`)
  $('#begin').onclick=()=>{d.step=1;s.drafts[l.id]=d;save();ask()}
 }
 function ask(){
  const t=round?shuffle(set.filter((a,i)=>a.options&&i!==0))[0]:set[d.step-1]
  const opts=t.options?shuffle(t.options):null
  const pieces=t.parts?shuffle([0,1,2]):null
  let selected=null,order=[],finished=false,tries=0
  const prompt=t.label==='Connect'?l.concept:round&&t.label==='Fill the gap'?l.concept+' '+t.prompt:t.prompt
  const snippet=t.bad?highlight(t.before)+'<mark>'+esc(t.bad)+'</mark>'+highlight(t.after):t.code?highlight(t.code):''
  show(root,nav()+`<section class="panel study challenge"><div class="row"><small>${c.name.toUpperCase()} · ${round?'PRACTICE':'LESSON '+(l.i+1)}</small><span class="pill">${t.label}</span></div>
   ${chat(prompt)}
   ${t.label==='Connect'?'<h2>'+t.prompt+'</h2>':''}
   ${snippet?'<pre>'+snippet+'</pre>':''}
   ${opts?`<div class="options">${opts.map((a,i)=>`<button data-pick="${i}" aria-pressed="false"><b>${i+1}</b>${esc(a)}</button>`).join('')}</div>`:
   pieces?`<pre id="assembled" aria-live="polite">Your code will appear here</pre><div class="options tokens">${pieces.map(i=>`<button data-piece="${i}">${esc(t.parts[i])}</button>`).join('')}</div><button class="link" id="undo">${icon('undo',16)}Undo</button>`:
   `<label>${t.bad?'Correct fragment':'Missing fragment'}<input class="typed" id="typed" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off" maxlength="200" placeholder="Type your answer"></label>`}
   <div class="feedback" role="status"></div>
   <details class="assist"><summary>Show hint</summary>${t.parts||!opts?`<pre>${highlight(t.help)}</pre>`:`<p>${esc(t.label==='Connect'?'Look for the main idea behind the example.':set.indexOf(t)>3?t.help:l.concept)}</p>`}</details>
   <footer><span id="result-text">${round?'Quick review':'Step '+d.step+' of 10'}</span>${btn('check','Check')}</footer></section>`)
  const check=$('#check'),feedback=$('.feedback'),typed=$('#typed')
  check.disabled=true
  function reset(){
   feedback.className='feedback';feedback.textContent='';check.disabled=selected===null||selected.trim()===''
   root.querySelectorAll('.incorrect').forEach(b=>b.classList.remove('incorrect'))
  }
  root.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
   if(finished)return
   selected=opts[+b.dataset.pick];reset()
   root.querySelectorAll('[data-pick]').forEach(a=>{a.classList.toggle('picked',a===b);a.setAttribute('aria-pressed',String(a===b))})
  })
  function assemble(){
   const value=order.map(i=>t.parts[i]).join('')
   $('#assembled').textContent=value||'Your code will appear here'
   selected=order.length===3?value:null
   root.querySelectorAll('[data-piece]').forEach(b=>b.disabled=order.includes(+b.dataset.piece))
   $('#undo').disabled=!order.length;reset()
  }
  if(pieces){
   root.querySelectorAll('[data-piece]').forEach(b=>b.onclick=()=>{if(!finished){order.push(+b.dataset.piece);assemble()}})
   $('#undo').onclick=()=>{if(!finished){order.pop();assemble()}}
   assemble()
  }
  if(typed){typed.oninput=()=>{selected=typed.value.trim();reset()};typed.onkeydown=e=>{if(e.key==='Enter')check.click()}}
  check.onclick=()=>{
   if(finished){advance();return}
   if(selected===null)return
   const ok=selected===t.answer
   tries++
   if(!ok){
    d.missed=true
    if(!s.review.includes(l.id))s.review.push(l.id)
    save()
   }
   audio(ok);react(ok?'happy':'sad')
   feedback.className='feedback '+(ok?'yes':'no')
   const clue=ok?t.parts||!opts?'You rebuilt the example.':t.help:round||tries>1?'Answer → '+t.answer+(opts?'\n'+t.help:''):pieces?'Look at how the first piece starts. Undo a step or open the hint.':!opts?'Check punctuation, spaces and capitalization. The hint shows the example.':l.concept
   feedback.textContent=(ok?'Correct! ':round?'Keep practicing. ':'Try again. ')+clue
   $('.picked')?.classList.add(ok?'correct':'incorrect')
   if(ok||round){
    finished=true
    root.querySelectorAll('.options button,input,#undo').forEach(b=>b.disabled=true)
    if(round){
     if(ok){round.score++;round.xp+=record(s,'reviews',l.id)}
    }else{
     s.practice[l.id]=Math.max(s.practice[l.id]||0,d.step)
     if(d.step<10)d.step++
     else{finish();return}
    }
    save();header();draw()
    check.textContent='Continue'
    $('.study-nav .track b').style.width=(round?(round.at+1)/round.ids.length:(d.step-1)/10)*100+'%'
    $('#result-text').textContent=ok?'Nice work!':'Added to review'
    check.focus({preventScroll:true})
   }else check.disabled=true
   check.scrollIntoView({block:'nearest'})
  }
  function advance(){
   if(!round){ask();return}
   if(++round.at<round.ids.length){go('drill/'+round.ids[round.at]);return}
   show(root,`<section class="panel result">${buddy(s)}<h1>Practice complete</h1><p>${round.score} of ${round.ids.length} correct · +${round.xp} XP</p><footer>${route('practice','More practice')}${route('learn','Back to path')}</footer></section>`)
   if(round.score){celebrate();react('party')}
  }
 }
 function finish(){
  const before=solved(s),balance=gems(s)
  const xp=record(s,'lessons',l.id)
  if(d.missed&&!s.review.includes(l.id))s.review.push(l.id)
  const earned=solved(s).filter(b=>!before.includes(b))
  const next=nextLesson(s,c)
  s.course=l.course;s.units[s.course]=l.unit;save();header()
  show(root,`<section class="panel result">
  ${buddy(s)}<h1>${review?'Review complete!':'Congratulations, '+esc(s.name)+'!'}</h1>
  <p>${esc(l.name)} · All 10 practices complete</p>
  <div class="reward">${art('bolt',32)}+${xp} XP ${art('gem',32)}+${gems(s)-balance}</div>
  ${earned.length?`<p>New badges · ${earned.join(' · ')}</p>`:''}
  ${[1,3,6].includes(s.done.length)&&xp?'<button class="link" data-action="go:rewards">Meet your new companion</button>':''}
  ${l.i===5?'<p>Claim your unit chest on the path and try the guided project.</p>':d.missed?'<p>This topic is ready in Retry mistakes.</p>':''}
  <footer>${route('learn','Back to path')}${btn('next',l.i===5?'Open project':next?'Next lesson':'More courses')}</footer></section>`)
  $('#next').onclick=()=>{if(l.i===5)go('project/'+l.id);else go(next?'lesson/'+next.id:'courses')}
  react('party');celebrate()
 }
 if(!d.step)intro();else ask()
}
