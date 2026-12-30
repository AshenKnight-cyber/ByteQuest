import {esc,icon,draw,note,celebrate} from './ui.js'
import {face} from './companion.js'
export let account=null
let saving,pending,problem='',retry,failed=false
export async function api(route,data,keepalive=false){
 const res=await fetch('/api/'+route,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json','X-BQ-CSRF':account?.csrf||''}:{},body:data?JSON.stringify(data):undefined,keepalive})
 const body=await res.json()
 if(!res.ok)throw Object.assign(Error(body.error||'Request failed.'),{status:res.status})
 return body
}
export async function connect(){
 const session=await api('me')
 account=session.user?session:null
 return account
}
export function saveLabel(){
 return problem||((pending||saving)?'Saving progress…':'Progress saved to account')
}
function status(){
 const el=document.querySelector('#sync-state')
 if(el)el.textContent=saveLabel()
}
async function flush(){
 if(!account||saving||failed)return saving
 clearTimeout(retry)
 saving=(async()=>{
  while(pending){
   const data=pending
   pending=null
   try{
    const result=await api('progress',{state:data,revision:account.revision},JSON.stringify(data).length<40000)
    account.revision=result.revision;problem=''
   }catch(e){
    pending=pending||data
    problem=e.status?e.message:'Connection lost. Retrying save…'
    failed=!!e.status&&e.status<500&&e.status!==429
    if(!failed)retry=setTimeout(flush,e.status===429?30000:5000)
    note(problem)
    break
   }
  }
 })()
 status()
 await saving
 saving=null;status()
 if(pending&&!problem)flush()
}
export function saveAccount(state){pending=structuredClone(state);flush()}
window.addEventListener('online',()=>{if(pending)flush()})
window.addEventListener('beforeunload',e=>{if(pending&&!failed){e.preventDefault();e.returnValue=true}})
export async function logout(){
 if(saving)await saving
 if(pending&&!failed){await flush();if(pending){note('Wait for your progress to save before signing out.');return}}
 if(failed&&!confirm('This tab has unsaved changes. Sign out and discard those changes?'))return
 await api('logout',{})
 location.replace('/#welcome');location.reload()
}
export function auth(modal,signup,guest){
 const importable=guest.started||guest.done.length||guest.xp
 modal(signup?'Create an account':'Log in',`<form id="auth" method="post">
 <p>${signup?'Your username will be public on the leaderboard.':'Pick up where you left off on this server.'}</p>
 <label>Username<input name="username" minlength="3" maxlength="24" pattern="[A-Za-z0-9_]{3,24}" autocomplete="username" required autofocus placeholder="3–24 letters, numbers or _"></label>
 <label>Password<input type="password" name="password" minlength="12" maxlength="128" autocomplete="${signup?'new-password':'current-password'}" required placeholder="At least 12 characters"></label>
 ${signup&&importable?`<label class="row">Copy ${esc(guest.name)}’s guest progress (${guest.xp} XP)<input name="copy" type="checkbox"></label>`:''}
 <div class="auth-error" role="alert"></div><button class="primary">${signup?'Sign up':'Log in'}</button>
 </form><button class="link" data-action="auth:${signup?'login':'signup'}">${signup?'Already registered? Log in':'New to ByteQuest? Sign up'}</button>`)
 const form=document.querySelector('#auth')
 form.onsubmit=async e=>{
  e.preventDefault()
  const fd=new FormData(form),button=form.querySelector('button')
  button.disabled=true
  try{
   const result=await api(signup?'signup':'login',{username:fd.get('username'),password:fd.get('password'),state:signup&&fd.has('copy')?guest:undefined})
   const dest=['#arena','#leaderboard'].includes(location.hash)?location.hash:result.state.started?'#learn':'#start'
   history.replaceState(null,'',dest);location.reload()
  }catch(e){form.querySelector('[role=alert]').textContent=e.message;button.disabled=false}
 }
}

function live(event,refresh,root){
 let stream=new EventSource('/api/events')
 const label=online=>{
  const badge=root.querySelector('.live-indicator')
  if(badge){badge.textContent=online?'Live':'Reconnecting';badge.classList.toggle('down',!online)}
 }
 stream.addEventListener('ready',()=>{label(true);refresh()})
 stream.addEventListener(event,refresh)
 stream.onerror=()=>label(false)
 const fallback=setInterval(()=>{if(stream.readyState!==1)refresh()},5000)
 return ()=>{stream.close();clearInterval(fallback)}
}
const signin=`<div class="duel-actions"><button class="primary" data-action="auth:signup">Sign up</button><button class="secondary" data-action="auth:login">Log in</button></div>`
export function board(root){
 let period='all',closed=false,seq=0
 root.innerHTML=`<div class="page-title"><small>${icon('trophy',32)} GLOBAL LEADERBOARD <span class="live-indicator">Live</span></small><h1>Arena rankings</h1><p>Ranked by points from multiplayer matches on this server. Weekly scores reset Monday at 00:00 UTC.</p></div>
 <div class="home"><section class="panel"><div class="tabs"><button data-period="all" aria-pressed="true">All time</button><button data-period="week" aria-pressed="false">This week</button></div>
 <div id="ranking" aria-live="polite">Loading scores…</div></section>
 <aside><section class="panel"><h2>How scoring works</h2><p>Earn 3 points per test passed in your best submission and 10 more for a win with at least one pass. Conceding earns zero. Practice XP is separate.</p><button class="primary" data-action="go:arena">Code Arena ${icon('swords')}</button></section>
 ${!account?`<section class="panel"><h2>Join the rankings</h2><p>Play under your own username.</p>${signin}</section>`:''}</aside></div>`
 draw()
 const table=root.querySelector('#ranking')
 async function refresh(){
  const id=++seq
  try{
   const {rows}=await api('board?period='+period)
   if(closed||seq!==id)return
   table.innerHTML=rows.length?`<div class="row board-summary"><small>TOP 100 + YOUR RANK</small><small>WINS / GAMES</small></div>`+rows.map(r=>`<div class="rank ${r.me?'self':''}"><b>${r.place}</b>${face(['byte','miso','pip','nova'][r.username.charCodeAt(0)%4],39)}<span>${esc(r.username)}${r.me?' (you)':''}</span><strong>${r.points} pts<small>${r.wins} / ${r.games}</small></strong></div>`).join(''):'<p>Be the first to join the league.</p>'
  }catch(e){if(!closed)table.textContent=e.message}
 }
 root.querySelectorAll('[data-period]').forEach(btn=>btn.onclick=()=>{
  period=btn.dataset.period
  root.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)))
  refresh()
 })
 const stop=live('board',refresh,root)
 refresh()
 return ()=>{closed=true;stop()}
}

export function arena(root,{audio}){
 let catalog=[],history=[],match=null,selected=null,closed=false,screen='',deadline=0,now=0,seq=0,timer,stop=()=>{},busy=false
 const $=q=>root.querySelector(q)
 const lobby=()=>`<div class="page-title"><small>${icon('swords',29)} CODE ARENA <span class="live-indicator">Live</span></small><h1>Race to solve it</h1><p>Two players. One JavaScript challenge. Three minutes to pass six tests.</p></div>
 <div class="duel-grid"><section class="panel versus">
 <div class="opponents">${face('byte',85)}<b>VS</b>${face('miso',85)}</div><h2>Multiplayer duel</h2>
 <p>First to pass all six wins. At time’s up, the highest number of passed tests wins. Equal scores draw.</p>
 ${account?`<div class="duel-actions"><button class="primary" id="quick">${icon('zap')} Quick match</button><button class="secondary" id="private">Create room</button></div>
 <form class="join"><input name="code" aria-label="Private room code" placeholder="Room code" required maxlength="8" pattern="[A-Fa-f0-9]{8}" autocomplete="off"><button class="secondary">Join</button></form>`:`<p>Sign in to compete or run JavaScript.</p>${signin}`}
 <div class="auth-error" role="alert"></div></section>
 <div class="stack"><section class="panel"><small>${icon('terminal')} JAVASCRIPT</small><h2>Code practice</h2><p>Try a problem at your pace. Run your solution against two examples.</p>
 ${account?'<button class="secondary" id="practice-code">Open editor</button>':'<button class="secondary" data-action="auth:login">Log in to code</button>'}</section>
 <section class="panel"><small>${icon('timer')} SOLO</small><h2>Quick quiz</h2><p>Eight questions across seven courses. Play with or without a timer.</p><button class="secondary" data-action="go:quiz">Play quiz</button></section></div></div>`
 function paint(html){root.innerHTML=html;draw()}
 function showLobby(){
  selected=null;screen='lobby';paint(lobby())
  if(!account)return
  if(history.length){
    root.insertAdjacentHTML('beforeend',`<section class="panel recent duel-log"><div class="row"><h2>Recent duels</h2><button class="link" data-action="go:leaderboard">View rankings</button></div>
    ${history.map(row=>`<div class="row"><div><small>${esc(row.title)}</small><h3>vs ${esc(row.opponent)}</h3></div><div><b>${row.result} · ${row.mine} – ${row.theirs}</b><p>+${row.points} pts</p></div></div>`).join('')}</section>`)
  }
  $('#quick').onclick=()=>enter('quick')
  $('#private').onclick=()=>enter('private')
  $('.join').onsubmit=e=>{e.preventDefault();enter('join',new FormData(e.target).get('code').toUpperCase())}
  $('#practice-code').onclick=()=>{selected=catalog[0];editor(selected,null)}
 }
 function tick(){
  const clock=$('#duel-time')
  if(!clock)return
  const n=Math.max(0,Math.ceil((deadline-(performance.now()-now))/1000))
  clock.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
  clock.classList.toggle('urgent',n<=30)
  if(!n)refresh()
 }
 async function enter(kind,code){
  if(busy)return
  busy=true
  try{const r=await api('enter',{kind,code});if(!closed)update(r.match)}
  catch(e){if($('[role=alert]'))$('[role=alert]').textContent=e.message;else note(e.message)}
  finally{busy=false}
 }
 async function leave(){
  if(match.status==='playing'&&!confirm('Concede the duel? You will earn zero points.'))return
  try{const r=await api('leave',{game:match.id});if(!closed)update(r.match)}
  catch(e){note(e.message)}
 }
 function update(m){
  if(closed)return
  const old=match
  if(old&&m&&m.id===old.id&&old.status==='done'&&m.status!=='done')return
  match=m
  if(!m){if(!screen||screen==='waiting')showLobby();return}
  deadline=m.until-m.now;now=performance.now()
  if(m.status==='done'&&['lobby','practice'].includes(screen)&&m.id===old?.id)return
  if(m.status==='waiting'){
   if(screen!=='waiting'||m.id!==old?.id){
    screen='waiting'
    paint(`<section class="panel result study-wrap waiting"><div class="opponents">${face('byte',82)}${icon('radio',32)}${face('pip',82)}</div><h1>Waiting for a player</h1>
    ${m.code?`<p>Share this private code with a player on this server.</p><strong class="invite">${m.code}</strong>`:'<p>Looking for another player in Quick match…</p>'}
    <p>Queue expires in <b id="duel-time"></b></p><footer><button class="secondary" id="leave">Cancel</button></footer></section>`)
    $('#leave').onclick=leave
   }
  }else if(m.status==='playing'){
   if(screen!=='playing'||m.id!==old?.id)editor(m.task,m)
   $('#mine').textContent=m.mine+' / 6';$('#opponent').textContent=m.theirs+' / 6'
  }else if(m.status==='done'&&(screen!=='done'||m.id!==old?.id)){
   const justFinished=old?.status==='playing'&&old.id===m.id
   screen='done'
   paint(`<section class="panel result study-wrap"><div class="opponents">${face('byte',84)}<b>${m.mine} – ${m.theirs}</b>${face('miso',84)}</div><h1>${m.result}</h1>
   <p>${esc(m.task.title)} against ${esc(m.opponent)} · ${esc(m.reason)}</p><div class="reward">${icon('trophy',28)}+${m.points} Arena points</div>
   <footer><button class="secondary" data-action="go:leaderboard">Leaderboard</button><button class="primary" id="lobby">Back to Arena</button></footer></section>`)
   $('#lobby').onclick=async()=>{try{const fresh=await api('arena');history=fresh.history}catch{}if(!closed)showLobby()}
   if(justFinished){audio(m.result==='Victory');if(m.result==='Victory')celebrate()}
   try{sessionStorage.removeItem('duel:'+account.user+':'+m.id)}catch{}
  }
  tick()
 }
 function editor(task,game){
  screen=game?'playing':'practice'
  const key='duel:'+account.user+':'+(game?.id||'solo:'+task.id)
  paint(`<div class="row match-header">${game?`<span>You <b id="mine"></b></span><strong id="duel-time"></strong><span>${esc(game.opponent)} <b id="opponent"></b></span>`:
  `<select id="problem" aria-label="Choose a problem">${catalog.map(q=>`<option value="${q.id}" ${task.id===q.id?'selected':''}>${esc(q.title)}</option>`).join('')}</select>`}
  <button class="link" id="leave">${game?'Concede':'Back to Arena'}</button></div>
  <div class="duel-grid editor-layout"><section class="panel task"><small>${game?'RANKED DUEL':'PRACTICE'} · JAVASCRIPT</small><h2>${esc(task.title)}</h2><p>${esc(task.description)}</p><h3>Examples</h3>
  ${task.examples.map(({args,expected})=>`<pre>solve(${esc(args.map(v=>JSON.stringify(v)).join(', '))})\n→ ${esc(JSON.stringify(expected))}</pre>`).join('')}
  <p>Return a number or string. Run checks two examples. ${game?'Submit adds four hidden tests and saves your best score.':''}</p></section>
  <section class="panel ide"><div class="row"><small>solution.js</small><button class="link" id="reset-code">Reset</button></div>
  <textarea id="source" aria-label="JavaScript editor" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" maxlength="8192"></textarea>
  <div class="duel-actions"><button class="secondary" id="run-code">${icon('play',17)} Run code</button>${game?'<button class="primary" id="submit-code">Submit</button>':''}</div>
  <div class="terminal" role="status">Output will appear here.</div></section></div>`)
  const input=$('#source'),out=$('.terminal')
  input.value=task.starter
  try{input.value=sessionStorage.getItem(key)??task.starter}catch{}
  input.oninput=()=>{try{sessionStorage.setItem(key,input.value)}catch{}}
  $('#reset-code').onclick=()=>{if(confirm('Replace your code with the starter?')){input.value=task.starter;input.oninput()}}
  $('#leave').onclick=game?leave:showLobby
  if(!game)$('#problem').onchange=e=>{selected=catalog.find(q=>q.id===e.target.value);editor(selected,null)}
  async function run(submit){
   if(busy)return
   busy=true
   const controls=[...root.querySelectorAll('.ide button')]
   controls.forEach(b=>b.disabled=true)
   out.textContent='Running tests…'
   try{
    const {tests:t,match:m}=await api('run',{game:game?.id,id:task.id,source:input.value,submit})
    if(!out.isConnected||closed)return
    out.textContent=t.passed+' / '+t.total+' passed'+t.examples.map((r,i)=>'\n'+(r.ok?'PASS':'FAIL')+' '+(i+1)+'  '+(r.error||JSON.stringify(r.value))+(r.log?'\n  '+r.log:'')).join('')+(submit?'\nHidden cases passed: '+(t.passed-t.examples.filter(r=>r.ok).length)+' / 4':'')
    if(m&&submit)update(m)
    out.scrollIntoView({block:'nearest'})
   }catch(e){out.textContent=e.message}
   finally{busy=false;controls.forEach(b=>b.disabled=false)}
  }
  $('#run-code').onclick=()=>run(false)
  if(game)$('#submit-code').onclick=()=>run(true)
 }
 async function refresh(){
  const n=++seq
  try{
   const r=await api('arena')
   if(!closed&&seq===n){catalog=r.catalog;history=r.history;update(r.match)}
  }catch(e){if(!closed){if(!screen)root.textContent=e.message;else note(e.message)}}
 }
 if(!account)showLobby()
 else{
  paint('<p>Connecting to the Arena…</p>')
  stop=live('duel',refresh,root)
  timer=setInterval(tick,1000);refresh()
 }
 return ()=>{closed=true;stop();clearInterval(timer)}
}