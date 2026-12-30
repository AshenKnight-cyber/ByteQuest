import {courses,courseBy,lessons} from './core.js'
import {tasks,shuffle,arenaRecord} from './learn.js'
import {art,icon,highlight,esc,bar,draw,celebrate} from './ui.js'
import {buddy,syncBuddy,react} from './companion.js'
export function mountArena(root,{s,save,header,audio,go}){
 let interval,scope=s.course,timed=false,deck,index,score,answers,deadline,ended
 const el=q=>root.querySelector(q)
 function paint(contents){
  root.innerHTML=`<div class="study-wrap arena">${contents}</div>`;draw();syncBuddy();window.scrollTo(0,0)
 }
 function lobby(){
  paint(`<section class="panel study"><div class="arena-head">${icon('swords',44)}<h1>Code Arena</h1><p>Eight questions. One attempt each. Earn 2 XP per correct answer in your first three rounds each day.</p></div>
   <div class="chat">${buddy(s)}<div class="speech">Choose one course or mix all seven. I’ll save missed topics for review.</div></div>
   <label>Question pool<select id="scope">${[...courses,{id:'all',name:'All courses'}].map(c=>`<option value="${c.id}" ${scope===c.id?'selected':''}>${c.name}</option>`).join('')}</select></label>
   <label class="row">90-second sprint<input type="checkbox" id="timed" ${timed?'checked':''}></label>
   <footer><span>Best · ${s.arena.reduce((n,a)=>Math.max(n,a.score),0)} / 8</span><button class="primary" id="start-round">Start round ${icon('play',17)}</button></footer></section>
   ${s.arena.length?`<section class="panel recent"><h2>Recent rounds</h2>${s.arena.slice(-5).reverse().map(a=>`<div class="row"><span>${esc(a.day)} · ${courseBy(a.scope)?.name||'Mixed'} ${a.timed?'· Sprint':''}</span><b>${a.score} / 8</b></div>`).join('')}</section>`:''}`)
  el('#start-round').onclick=()=>{
   scope=el('#scope').value;timed=el('#timed').checked
   const pool=shuffle(lessons.filter(l=>scope==='all'||l.course===scope))
   deck=pool.slice(0,8).map(l=>({l,q:shuffle(tasks(l).filter((t,i)=>i>0&&t.options))[0]}))
   ended=false;index=0;score=0;answers=[]
   deadline=performance.now()+90000
   question()
   if(timed)interval=setInterval(tick,150)
  }
 }
 function tick(){
  if(!timed||ended)return
  const remaining=Math.max(0,Math.ceil((deadline-performance.now())/1000))
  el('#time').textContent=remaining+'s'
  if(!remaining)finish()
 }
 function question(){
  const {l,q}=deck[index],opts=shuffle(q.options)
  paint(`<div class="row study-nav"><button class="square" id="quit" aria-label="Quit round">${icon('x')}</button>${bar(index,8,'#af7aff')}${index+1} / 8 <b id="time">${timed?'90s':'Untimed'}</b></div>
   <section class="study panel"><div class="row"><small>${courseBy(l.course).name.toUpperCase()} · ${q.label}</small><span class="pill">${score} correct</span></div>
   <div class="chat">${buddy(s)}<h2 class="speech">${esc(q.label==='Fill the gap'?l.concept+' '+q.prompt:q.prompt)}</h2></div>
   <pre>${highlight(q.code)}</pre>
   <div class="options">${opts.map((a,i)=>`<button data-answer="${i}"><b>${i+1}</b>${esc(a)}</button>`).join('')}</div>
   <div role="status" class="feedback"></div>
   <footer><span>${art('bolt')} ${timed?'Sprint':'Free play'}</span><button class="primary" id="advance" disabled>${index===7?'See results':'Next question'}</button></footer></section>`)
  tick()
  if(ended)return
  el('#quit').onclick=()=>{clearInterval(interval);lobby()}
  el('#advance').onclick=()=>{if(++index===8)finish();else question()}
  root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
   tick();if(ended||answers.length!==index)return
   const ok=opts[+b.dataset.answer]===q.answer
   answers.push(ok)
   if(ok)score++;else if(!s.review.includes(l.id)){s.review.push(l.id);save()}
   audio(ok);react(ok?'happy':'sad')
   root.querySelectorAll('[data-answer]').forEach(a=>{a.disabled=true;if(opts[+a.dataset.answer]===q.answer)a.classList.add('correct')})
   if(!ok)b.classList.add('incorrect')
   const f=el('.feedback');f.className='feedback '+(ok?'yes':'no')
   f.textContent=ok?'Correct! '+q.help:'Answer → '+q.answer+'. '+q.help
   el('#advance').disabled=false;el('#advance').scrollIntoView({block:'nearest'})
   if(index===7)clearInterval(interval)
  })
 }
 function finish(){
  if(ended)return
  ended=true;clearInterval(interval)
  const xp=arenaRecord(s,score,scope,timed)
  save();header()
  paint(`<section class="panel result">${buddy(s)}<h1>${score===8?'Perfect round!':answers.length<8?'Time’s up!':'Round complete!'}</h1>
   <p>${score} of 8 correct · ${answers.length} answered · +${xp} XP</p>
   ${deck.map(({q,l},i)=>`<details class="assist"><summary>${i+1}. ${answers[i]?'Correct':i>=answers.length?'Skipped':'Review'} · ${esc(l.name)}</summary><pre>${highlight(q.code)}</pre><p>${esc(q.label==='Fill the gap'?l.concept+' '+q.prompt:q.prompt)}<br>Answer → ${esc(q.answer)}</p></details>`).join('')}
   <footer><button class="secondary" data-action="go:leaderboard">Leaderboard</button><button class="primary" id="again">Play again</button></footer></section>`)
  if(score){celebrate();react('party')}
  el('#again').onclick=lobby
 }
 lobby()
 return ()=>clearInterval(interval)
}
