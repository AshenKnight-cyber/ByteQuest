export const $=q=>document.querySelector(q)
export const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const icon=(name,size=20)=>`<i data-lucide="${name}" width="${size}" height="${size}" aria-hidden="true"></i>`
export const draw=()=>window.lucide.createIcons({attrs:{'stroke-width':2.35}})
export const logo=c=>`<span class="lang ${c.id}" style="--lc:${c.color}" aria-hidden="true">${({python:'Py',html5:'&lt;/&gt;',css3:'#',javascript:'JS',nextdotjs:'N',c:'C',cplusplus:'C++'})[c.id]}</span>`
export const bar=(n,max,color='var(--brand)')=>`<div class="track" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuenow="${Math.min(max,n)}" aria-valuemax="${max}"><b style="width:${Math.min(100,n/max*100)}%;background:${color}"></b></div>`
const glyphs={
 fire:'<path fill="#ff6534" d="M19 1C21 12 9 12 12 23Q7 21 7 16C-4 32 7 46 21 46S47 31 34 13Q35 20 30 19Q31 7 19 1Z"/><path fill="#ffbd19" d="M22 21C22 28 13 29 14 37C15 47 29 47 31 37C32 31 27 26 22 21Z"/>',
 bolt:'<path fill="#ec9000" d="M25 4h12l-8 14h9q5 0 2 5L18 46q-5 3-4-2l5-14H9q-4 0-2-5L18 6q1-2 7-2"/> <path fill="#ffca17" d="M21 2h14q3 0 1 3l-9 12h10q4 0 1 4L17 42q-3 2-2-2l6-15H9q-4 0-1-4L18 4q1-2 3-2"/> <path fill="#fff39e" d="M21 5h9l-10 6z"/>',
 target:'<circle cx="22" cy="26" r="20" fill="#f04a54"/><circle cx="22" cy="26" r="14" fill="white"/><circle cx="22" cy="26" r="9" fill="#ff5560"/><circle cx="22" cy="26" r="4" fill="white"/><path d="M22 26L39 9" stroke="#405478" stroke-width="3" stroke-linecap="round"/><path fill="#1d9fe6" d="M33 15V8L41 0v7h7l-8 8Z"/>',
 book:'<path d="M6 7Q6 4 11 4H38V44H11Q6 44 6 39Z" fill="#3154c9"/><rect x="9" y="34" width="31" height="7" rx="3" fill="#ddedff"/><path fill="#4489ff" d="M6 39V8Q6 3 12 3H39Q42 3 42 6V33H12Q6 33 6 39"/><path fill="#a5e6ff" d="M12 3h4v30h-4z"/><path d="M21 12h14m-14 6h9" stroke="white" stroke-width="3.5" stroke-linecap="round"/><path fill="#ffbe10" d="M28 34v13l5-4 4 4V34Z"/>',
 gem:'<path fill="#814ee0" d="M2 18L12 5H36L46 18L24 45Z"/><path fill="#c39bff" d="M2 18L12 5H36L46 18Z"/><path fill="#a66bff" d="M14 18L24 5L34 18L24 45Z"/><path fill="#f8eaff" d="M12 6l-2 6-6 2 6 2 2 6 2-6 6-2-6-2z"/>',
 chest:'<rect x="3" y="8" width="42" height="34" rx="8" fill="#ad4d0e"/><rect x="3" y="5" width="42" height="34" rx="7" fill="#ffb911"/><path fill="#cd6619" d="M11 9H37V19H11zM11 24H37V36H11z"/><path stroke="#81351c" stroke-width="3" d="M3 21H45"/><rect x="17" y="15" width="14" height="14" rx="3" fill="#ffe377"/><path stroke="#894000" stroke-width="4" stroke-linecap="round" d="M24 21v3"/>'
}
export const art=(type,size=26)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 48 48" class="art">${glyphs[type]}</svg>`
export function highlight(code){
 return code.split(/("(?:[^"\\]|\\.)*"|'[^']*'|\b(?:if|else|for|in|return|int|char|true|false|function|bool|const|let|while|print|import|export|def|default|void|struct|from|double|break|continue)\b|\b\d+\b)/g).map((v,i)=>i%2?`<span class="${/^["']/.test(v)?'str':/^\d/.test(v)?'num':'key'}">${esc(v)}</span>`:esc(v)).join('')
}
let audio
export function tone(win=true){
 try{
 audio??=new AudioContext()
 if(audio.state==='suspended') audio.resume()
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.type='sine';o.frequency.setValueAtTime(win?780:260,t);o.frequency.exponentialRampToValueAtTime(win?1140:150,t+.1)
 g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(audio.destination);o.start();o.stop(t+.23)
 }catch{}
}
let timeout
export function note(text){
 const el=$('#notice');el.textContent=text;el.classList.add('show');clearTimeout(timeout);timeout=setTimeout(()=>el.classList.remove('show'),3100)
}
export function celebrate(){
 if(document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 for(let i=0;i<34;i++){
 const el=document.createElement('b');el.className='confetti';el.style.background=['#ffbb20','#755aff','#2dd492','#ff6583','#359aff'][i%5]
 document.body.append(el)
 el.animate([{transform:'translate(0,0)'},{transform:'translate('+(Math.random()-.5)*90+'vw,'+(50+Math.random()*50)+'vh) rotate(630deg)',opacity:0}],{duration:900+Math.random()*650,easing:'ease-out'}).onfinish=()=>el.remove()
 }
}