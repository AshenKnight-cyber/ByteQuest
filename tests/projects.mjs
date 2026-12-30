import {projects} from '../site/projects.js'
import {fresh,record,load} from '../site/core.js'
import test from 'node:test'
import assert from 'node:assert/strict'

const solutions={
 python:[['Nova',6],[7,4],[8,16]],
 html5:[['h1','Mina','Artist'],['#kit','Packing list'],['/join','post','required']],
 css3:[['navy','white','700'],[3,12],['reduce','none']],
 javascript:[['Ari',6],['*',3],[0,3]],
 nextdotjs:[['name','Nova'],['Portfolio','/work'],['false','!v']],
 c:[['/','%'],[5,'break'],['>',4]],
 cplusplus:[[7,'*'],[0,'+='],['+=',15]]
}
for(const [course,units] of Object.entries(projects)){
 for(const [idx,project] of units.entries()){
  test(course+' unit '+(idx+1)+' project',()=>{
   const [goal,fields,code,model,target,hint,extra]=project
   const values=solutions[course][idx]
   assert.equal(fields.length,values.length)
   fields.forEach((f,i)=>{
    assert.ok(code.includes('@'+i))
    if(f.values)assert.ok(f.values.includes(values[i]))
    if(f.min!=null)assert.ok(values[i]>=f.min&&values[i]<=f.max)
   })
   assert.equal(model(values),target)
   assert.ok(!extra||extra(values))
   assert.notEqual(model(fields.map(f=>f.value)),target)
   const s=fresh(),id=course+'-'+idx+'-5'
   assert.equal(record(s,'projects',id),30)
   const copy=load(JSON.stringify(s))
   assert.equal(record(copy,'projects',id),0)
   assert.equal(copy.xp,30)
  })
 }
}