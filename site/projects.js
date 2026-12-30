import {esc,logo,icon,art,draw,highlight,celebrate} from './ui.js'
import {courseBy,record} from './core.js'

// A separate, finite model drives each preview. Editable slots are never evaluated as scripts.
const text=(name,value)=>({name,value})
const opt=(name,...values)=>({name,values,value:values[0]})
const num=(name,value,min=0,max=20)=>({name,value,min,max})
const projects={
 python:[
  ['Build a badge for Nova with exactly 24 points. Each win is worth 4 points.',[text('Name','Sam'),num('Wins',2)],'name = "@0"~points = @1 * 4~print(f"{name}: {points}")',([n,w])=>n+': '+w*4,'Nova: 24','Divide 24 by the points per win. Capitalize the name.'],
  ['Print every tile from 1 through 6 except tile 4.',[num('Stop',5,2,10),num('Skip',2,1,9)],'for tile in range(1, @0):~    if tile == @1:~        continue~    print(tile)',([end,skip])=>Array.from({length:end-1},(_,i)=>i+1).filter(n=>n!==skip).join('\n'),'1\n2\n3\n5\n6','range stops before the end value.'],
  ['Reach 30 points in total. Make the third score twice the second score.',[num('Second score',3),num('Third score',5)],'def total(scores):~    result = 0~    for n in scores:~        result += n~    return result~print(total([6, @0, @1]))',([x,y])=>String(6+x+y),'30','The last two scores must make 24. Split them into three equal shares.',([x,y])=>x*2===y]
 ],
 html5:[
  ['Make a profile with one main heading for Mina and a paragraph that says Artist.',[opt('Name tag','p','h1','h2'),text('Name','Jay'),text('Bio','Writer')],'<@0>@1</@0>~<p>@2</p>',([tag,n,b])=>'<'+tag+'>'+esc(n)+'</'+tag+'><p>'+esc(b)+'</p>','<h1>Mina</h1><p>Artist</p>','Use h1 for the main heading. Copy both words exactly.'],
  ['Link to the heading with id kit on this page. Label the link Packing list.',[opt('Destination','/kit','#kit','kit'),text('Link label','Go')],'<a href="@0">@1</a>~<h2 id="kit">Packing list</h2>',([path,label])=>label+' → '+(path==='#kit'?'Heading on this page':'Another page'),'Packing list → Heading on this page','Fragment links start with #.'],
  ['Send a sign-up form to /join using the request body. Make the name field mandatory.',[opt('Destination','/home','/join'),opt('Method','get','post'),opt('Attribute','optional','required')],'<form action="@0" method="@1">~  <label>Name <input name="user" @2></label>~  <button>Join</button>~</form>',([url,method,field])=>method.toUpperCase()+' '+url+' · '+(field==='required'?'Name required':'Name optional'),'POST /join · Name required','Use POST for a body and required for a mandatory field.']
 ],
 css3:[
  ['Match the label using a navy background, white text and bold type.',[opt('Background','orange','navy','teal'),opt('Text','navy','white','black'),opt('Weight','400','700')],'.label {~  background: @0;~  color: @1;~  font-weight: @2;~}',([bg,fg,w])=>'<span style="display:inline-block;padding:10px;background:'+bg+';color:'+fg+';font-weight:'+w+'">Badge</span>','<span style="display:inline-block;padding:10px;background:navy;color:white;font-weight:700">Badge</span>','Choose 700 for bold.'],
  ['Lay out three equal columns with a 12px gap.',[num('Columns',2,1,4),num('Gap',4,0,24)],'.grid {~  display: grid;~  grid-template-columns: repeat(@0, 1fr);~  gap: @1px;~}',([cols,gap])=>tiles(cols,gap),tiles(3,12),'repeat(3, 1fr) is shorthand for three equal tracks.'],
  ['Turn animation off when a learner asks for less motion. Keep it on otherwise.',[opt('Preference','no-preference','reduce'),opt('Animation','spin','none')],'.logo { animation: spin 2s infinite; }~@media (prefers-reduced-motion: @0) {~  .logo { animation: @1; }~}',([mode,a])=>'Reduced motion: '+(mode==='reduce'?a:'spin')+'\nDefault: '+(mode==='reduce'?'spin':a),'Reduced motion: none\nDefault: spin','The rule must match reduce. Use none to switch off animation.']
 ],
 javascript:[
  ['Make the console say Ari: 30. There are 5 rounds with equal points.',[text('Name','Kai'),num('Points per round',2)],'const user = "@0";~const points = 5 * @1;~console.log(user + ": " + points);',([u,p])=>u+': '+5*p,'Ari: 30','Find the number that gives 30 when multiplied by 5.'],
  ['Triple every value in the rewards array.',[opt('Operation','+','-','*'),num('Value',2)],'const rewards = [2, 5, 8];~console.log(rewards.map(n => n @0 @1));',([op,n])=>'['+[2,5,8].map(x=>op==='+'?x+n:op==='-'?x-n:x*n).join(', ')+']','[6, 15, 24]','Multiplication applies the same scale to every number.'],
  ['Start at zero and reach 12 after four clicks.',[num('Start',1),num('Points per click',1)],'let count = @0;~button.addEventListener("click", () => {~  count += @1;~  button.textContent = count;~});',([start,n])=>[0,1,2,3,4].map(i=>start+i*n).join(' → '),'0 → 3 → 6 → 9 → 12','Each click must add the same amount. The first value is the initial count.']
 ],
 nextdotjs:[
  ['Create a component that displays Hi Nova by passing a prop named name.',[opt('Prop','user','name','id'),text('Player','Kai')],'function Hi({ name }) { return <p>Hi {name}</p>; }~export default function Page() {~  return <Hi @0="@1" />;~}',([key,n])=>'Hi '+(key==='name'?n:''),'Hi Nova','Pass the same prop that Hi reads.'],
  ['Show the label Portfolio and link to the page at app/work/page.jsx.',[text('Label','Home'),opt('Route','/','/work/page','/work')],'import Link from "next/link";~export default function Menu() {~  return <Link href="@1">@0</Link>;~}',([label,path])=>label+' → app'+(path==='/'?'':path)+'/page.jsx','Portfolio → app/work/page.jsx','The page filename is omitted from the URL.'],
  ['Start unliked. Each click must switch between Like and Liked.',[opt('Initial state','true','false'),opt('Update','v','!v','true')],'"use client";~import { useState } from "react";~export default function Like() {~  const [liked, setLiked] = useState(@0);~  return <button onClick={() => setLiked(v => @1)}>~    {liked ? "Liked" : "Like"}~  </button>;~}',([initial,op])=>{let v=initial==='true';return [0,1,2].map(i=>{if(i)v=op==='!v'?!v:op==='true'?true:v;return v?'Liked':'Like'}).join(' → ')},'Like → Liked → Like','Use false for the initial state and ! to invert a boolean.']
 ],
 c:[
  ['Divide 23 coins among five players. Print each share followed by the leftover coins.',[opt('Share operator','%','/','+'),opt('Leftover operator','/','%','*')],'int coins = 23;~printf("%d each, %d left", coins @0 5, coins @1 5);',([a,b])=>calc(23,a,5)+' each, '+calc(23,b,5)+' left','4 each, 3 left','Integer division counts full shares. Modulo gives the remainder.'],
  ['End the loop just before 5. Print only 1234.',[num('Signal tile',3,1,7),opt('Action','continue','break')],'for (int i = 1; i <= 6; i++) {~    if (i == @0) @1;~    printf("%d", i);~}',([n,a])=>[1,2,3,4,5,6].filter(i=>a==='break'?i<n:i!==n).join(''),'1234','continue skips only one pass. break stops the loop.'],
  ['Find the highest score. Compare all four values without accessing a fifth.',[opt('Comparison','<','>'),num('Loop limit',2,1,4)],'int a[4] = {4, 9, 2, 12};~int best = a[0];~for (int i = 1; i < @1; i++)~    if (a[i] @0 best) best = a[i];~printf("%d", best);',([op,n])=>String((op==='>'?Math.max:Math.min)(...[4,9,2,12].slice(0,n))),'12','Use the greater-than sign and stop before index 4.']
 ],
 cplusplus:[
  ['Calculate the total for five tickets priced at 7 each.',[num('Ticket price',4),opt('Operation','+','*','-')],'int price = @0;~std::cout << "Total: " << price @1 5;',([p,op])=>'Total: '+calc(p,op,5),'Total: 35','Multiply the price by the number of tickets.'],
  ['Start at zero and add the three scores to get a running total.',[num('Initial value',1),opt('Update','=','-=','+=')],'std::vector<int> scores = {3, 4, 5};~int total = @0;~for (int n : scores) total @1 n;~std::cout << total;',([n,op])=>String([3,4,5].reduce((v,i)=>op==='='?i:op==='+='?v+i:v-i,n)),'12','Use += to add each value to what is already there.'],
  ['Start at 0 XP. Keep both rewards and reach 25 points. The first reward is 10.',[opt('Update','=','+=','-='),num('Second reward',8,0,18)],'struct Player {~    int xp = 0;~    void earn(int n) { xp @0 n; }~};~int main() {~    Player p; p.earn(10); p.earn(@1);~    std::cout << p.xp;~}',([op,n])=>String(op==='='?n:op==='+='?10+n:-10-n),'25','Keep the first ten points by adding to the current score.']
 ]
}
function calc(a,op,b){return op==='/'?Math.trunc(a/b):op==='%'?a%b:op==='*'?a*b:op==='+'?a+b:a-b}
function tiles(cols,gap){return '<div class="grid-demo" style="grid-template-columns:repeat('+cols+',1fr);gap:'+gap+'px">'+'<b></b>'.repeat(6)+'</div>'}
export {projects}
export function mountProject(root,s,l,save,header,audio,go){
 const c=courseBy(l.course)
 const [goal,fields,template,model,target,hint,extra]=projects[c.id][l.unit]
 const visual=c.id==='css3'&&l.unit<2||c.id==='html5'&&l.unit===0
 root.innerHTML=`<div class="project-title row"><div><small>GUIDED PROJECT · ${c.name} · UNIT ${l.unit+1}</small><h1>${esc(l.name.split('· ')[1])}</h1></div><button id="back" aria-label="Close project" class="square">${icon('x')}</button></div>
 <div class="lab-grid"><section class="panel"><p class="project-goal">${esc(goal)}</p>
 <pre><code id="source"></code></pre>
 <div class="inputs">${fields.map((f,i)=>`<label>${esc(f.name)}${f.values?`<select id="v${i}">${f.values.map(v=>'<option>'+esc(v)+'</option>').join('')}</select>`:`<input id="v${i}" value="${esc(f.value)}" ${f.min!==undefined?'type="number" min="'+f.min+'" max="'+f.max+'"':'maxlength="22"'}>`}</label>`).join('')}</div><p>Change the highlighted values to match the target. The preview simulates this example.</p></section>
 <section class="panel preview"><h2>Target</h2><div class="output">${visual?target:esc(target)}</div><h2>Your result</h2><div class="output" id="live" aria-live="polite"></div><div id="msg" role="status"></div><footer><button class="link" id="tip">${icon('lightbulb')} Hint</button><button class="primary" id="submit">Check project</button></footer></section></div>`
 const el=id=>root.querySelector('#'+id)
 let values,valid,result,won=false
 function update(){
  values=fields.map((f,i)=>f.min!==undefined?el('v'+i).valueAsNumber:el('v'+i).value)
  valid=values.every((v,i)=>{const f=fields[i];return f.values?f.values.includes(v):f.min!==undefined?Number.isInteger(v)&&v>=f.min&&v<=f.max:/^[a-zA-Z ]{1,22}$/.test(v)})
  el('source').innerHTML=template.replaceAll('~','\n').split(/@(\d)/).map((v,i)=>i%2?'<mark>'+esc(values[+v]??'')+'</mark>':highlight(v)).join('')
  el('msg').textContent=''
  if(!valid){el('live').textContent='Use letters and spaces for names, and whole numbers within the input limits.';return}
  result=model(values)
  if(visual)el('live').innerHTML=result
  else el('live').textContent=result
 }
 root.querySelectorAll('input,select').forEach(item=>item.oninput=update)
 el('back').onclick=()=>go('practice')
 el('tip').onclick=()=>el('msg').textContent=hint
 el('submit').onclick=()=>{
  if(won){go('practice');return}
  update();if(!valid)return
  won=result===target&&(!extra||extra(values))
  audio(won)
  if(!won){el('msg').textContent=result===target?hint:'Compare the two results and try again.';return}
  const xp=record(s,'projects',l.id)
  save();header();draw();celebrate()
  el('msg').textContent='Project complete! '+(xp?'+'+xp+' XP':'')
  el('submit').textContent='More practice';el('tip').hidden=true
  root.querySelectorAll('input,select').forEach(item=>item.disabled=true)
 }
 update();draw()
}