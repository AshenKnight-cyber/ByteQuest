import test from 'node:test'
import assert from 'node:assert/strict'
import {lessons,courses,load,fresh,dateKey,record,remaining,choices,streak} from '../site/core.js'
import {levels,start,step} from '../site/levels.js'
test('complete 7-course catalog with unique lesson keys',()=>{
 assert.equal(courses.length,7)
 assert.equal(new Set(lessons.map(l=>l.id)).size,126)
 for(const c of courses){
  assert.equal(c.units.length,3)
  for(const u of c.units)assert.equal(u.lessons.length,6)
 }
})
for(const c of courses)test(c.name+' lesson exercises are well formed',()=>{
 for(const l of c.units.flatMap(u=>u.lessons)){
  assert.ok(l.name&&l.concept&&l.reason&&l.question)
  assert.equal(l.template.split('[[').length,2)
  assert.ok(!l.code.includes('[[')&&!l.code.includes(']]'))
  for(const stage of [0,1]){
   const a=choices(l,stage)
   assert.equal(new Set(a).size,3)
   assert.ok(a.every(Boolean)&&a.includes(l.answers[stage][0]))
  }
 }
})
test('replays cannot award lesson or game XP twice',()=>{
 const s=fresh()
 for(const l of lessons){assert.equal(record(s,'lessons',l.id),20);assert.equal(record(s,'lessons',l.id),0)}
 for(const c of courses)assert.equal(remaining(c,s).length,0)
 assert.equal(record(s,'games',2),30);assert.equal(record(s,'games',2),0)
 assert.equal(load(JSON.stringify(s)).xp,126*20+30)
})
test('local date, streak and capped practice',()=>{
 const s=fresh()
 for(let i=0;i<11;i++)record(s,'reviews','python-0-0')
 assert.equal(s.xp,50)
 record(s,'games',1,dateKey(-1));record(s,'games',2,dateKey(-3))
 assert.equal(streak(s.history),2)
 assert.equal(dateKey(1,new Date(2027,11,31)),'2028-01-01')
})
test('save and resume a lesson',()=>{
 const s=fresh();s.drafts['c-1-2']={step:2,missed:true};s.course='c';s.units.c=1
 const copy=load(JSON.stringify(s));assert.deepEqual(copy.drafts,s.drafts);assert.equal(copy.units.c,1)
 assert.deepEqual(load('{'),fresh())
})
const plans=['mmm','mmlmmm','mmrmm lmm','mlmmrmmmlmm','mmmmlmmlmmmmrmmrmmmm','mmrrmmmmrrmmrmmrrmmm mrmm']
for(const [i,l] of levels.entries())test('Robot Run level '+(i+1)+' can be solved',()=>{
 let s=start(l)
 for(const x of plans[i].replaceAll(' ','')){
  s=step(l,s,{m:'move',l:'left',r:'right'}[x])
  assert.equal(s.error,undefined)
 }
 assert.ok(s.won)
})
test('blocked paths stop and do not grant crystals',()=>{
 let s=start(levels[0]);for(const x of ['left','move','move'])s=step(levels[0],s,x)
 assert.ok(s.error);assert.equal(s.gems.length,0)
})
