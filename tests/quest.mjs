import test from 'node:test'
import assert from 'node:assert/strict'
import {courses,lessons,load,fresh,record,dateKey} from '../site/core.js'
import {tasks,resource,unlocked,nextLesson,badges,gems,arenaRecord} from '../site/learn.js'

for (const c of courses) test(c.name+' has 180 graded practices with answers and further reading',()=>{
 const examples=new Set()
 for(const u of c.units)for(const l of u.lessons){
  const a=tasks(l)
  assert.equal(a.length,10)
  assert.equal(new Set(a.map(t=>t.label)).size,10)
  for(const t of a){
   assert.ok(t.prompt&&t.answer&&t.help,l.id+' '+t.label)
   if(t.options){
    assert.equal(new Set(t.options).size,t.options.length)
    assert.ok(t.options.includes(t.answer)&&t.options.every(Boolean))
   }
  }
  assert.equal(a[3].parts.length,3)
  assert.ok(a[3].parts.every(t=>t.trim()))
  assert.equal(a[3].parts.join(''),a[3].answer)
  assert.equal(a[7].before+a[7].answer+a[7].after,l.code)
  assert.equal(a[8].answer,a[3].parts[1].trim())
  assert.ok(!a[8].answer.includes('\n'))
  examples.add(a[3].answer)
  const [,url]=resource(c.id,l.unit,l.i)
  assert.match(url,/^https:\/\/(www\.w3schools\.com|nextjs\.org)\//)
  assert.ok(!url.includes('undefined'))
 }
 assert.equal(examples.size,18)
})

test('sequential locks cross unit boundaries but never block other courses',()=>{
 const s=fresh()
 for(const c of courses){
  for(const l of c.units.flatMap(u=>u.lessons)){
   assert.equal(nextLesson(s,c),l)
   assert.equal(unlocked(s,l),true)
   assert.equal(c.units.flatMap(u=>u.lessons).filter(v=>!s.done.includes(v.id)&&unlocked(s,v)).length,1)
   record(s,'lessons',l.id)
  }
  assert.equal(nextLesson(s,c),undefined)
 }
 assert.equal(s.xp,2520)
 assert.ok(badges(s).some(([,name,n,m])=>name==='Champion'&&n===m))
})
test('practice checkpoints and cosmetic choices survive browser storage',()=>{
 const s=fresh(),id=lessons[0].id
 s.practice[id]=7;s.drafts[id]={step:8,missed:true}
 s.goal=40;s.skin='miso';s.started=true;s.theme='aurora'
 const loaded=load(JSON.stringify(s))
 assert.equal(loaded.drafts[id].step,8)
 assert.equal(loaded.practice[id],7)
 assert.equal(loaded.goal,40)
 assert.equal(loaded.skin,'miso')
 assert.equal(loaded.theme,'aurora')
 assert.equal(loaded.started,true)
 assert.equal(load(null).started,false)
 const legacy=load(JSON.stringify({course:'python',name:'Ada',done:[id]}))
 assert.equal(legacy.started,true);assert.equal(legacy.name,'Ada');assert.deepEqual(legacy.done,[id])
})
test('arena caps daily XP, stores scores and unlocks the perfect score badge',()=>{
 const s=fresh()
 for(const xp of [16,16,16,0])assert.equal(arenaRecord(s,8,'python',true),xp)
 assert.equal(arenaRecord(s,4,'all',false,dateKey(1)),8)
 const saved=load(JSON.stringify(s))
 assert.equal(saved.xp,56);assert.equal(saved.arena.length,5)
 assert.ok(badges(saved).some(([,name,n,m])=>name==='Perfect round'&&n>=m))
})
test('unit chests add 15 gems once and duplicate stored claims are discarded',()=>{
 const s=fresh()
 for(const l of lessons.slice(0,6))record(s,'lessons',l.id)
 const initial=gems(s)
 s.claimed=[lessons[5].id,lessons[5].id,'bad-id']
 const restored=load(JSON.stringify(s))
 assert.equal(gems(restored),initial+15)
 assert.equal(restored.claimed.length,1)
})
