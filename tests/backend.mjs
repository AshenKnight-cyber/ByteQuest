import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import {PGlite} from '@electric-sql/pglite'
import { createAPI } from '../backend/api.mjs'
import { judge } from '../backend/judge.mjs'

test('isolated runner handles logs, syntax errors, unavailable host APIs and infinite loops',async()=>{
 const result=await judge('bonus','function solve(n,k){console.log(n); return n+5*k}',true)
 assert.equal(result.passed,6)
 assert.equal(result.examples.length,2)
 assert.equal(result.examples[0].log,'10')
 assert.ok((await judge('bonus','function solve( {}')).examples[0].error)
 assert.equal((await judge('bonus','function solve(){return typeof process + typeof require + typeof fetch}')).examples[0].value,'undefinedundefinedundefined')
 assert.match((await judge('bonus','function solve(){while(true){}}')).examples[0].error,/time limit/i)
 await assert.rejects(judge('bonus','a'.repeat(8193)),/8 KB/)
})

test('account and live match lifecycle with a temporary PostgreSQL database',async t=>{
 const db=new PGlite()
 let api=await createAPI(db,false)
 const app=createServer((req,res)=>api.handle(req,res,origin))
 app.listen(0,'127.0.0.1')
 await once(app,'listening')
 const origin='http://127.0.0.1:'+app.address().port
 t.after(async()=>{app.close();await api.close();await db.close()})
 function player(){
  let cookie='',csrf=''
  return async(route,input,expected=200,headers={})=>{
   const r=await fetch(origin+'/api/'+route,{method:input?'POST':'GET',headers:{origin,'Content-Type':'application/json',cookie,'X-BQ-CSRF':csrf,...headers},body:input?JSON.stringify(input):undefined})
   const result=await r.json()
   assert.equal(r.status,expected,route+' '+(result.error||''))
   if(r.headers.has('set-cookie')){
    const raw=r.headers.get('set-cookie')
    assert.match(raw,/HttpOnly; SameSite=Strict/)
    cookie=raw.split(';')[0]
   }
   if(result.csrf)csrf=result.csrf
   return result
  }
 }
 const a=player(),b=player(),guest=player()
 const credentials={username:'Learner_A',password:'example-test-account'}
 await guest('progress',{},401)
 await guest('signup',credentials,403,{origin:'https://invalid.example'})
 const profile=await a('signup',credentials)
 await guest('signup',credentials,409)
 await b('signup',{...credentials,username:'Learner_B'})
 await a('progress',{},403,{'X-BQ-CSRF':'missing'})
 const changed={...profile.state,done:['python-0-0'],course:'html5',name:'Taylor',xp:999999}
 await a('progress',{revision:1,state:changed})
 await a('progress',{revision:1,state:profile.state},409)
 assert.equal((await b('me')).state.done.length,0)
 await a('logout',{})
 await a('arena',undefined,401)
 await api.close();api=await createAPI(db,false)
 await a('login',{...credentials,password:'a totally invalid password'},401)
 const old=await a('login',credentials)
 assert.deepEqual(old.state.done,['python-0-0'])
 assert.equal(old.state.course,'html5')
 assert.equal(old.state.xp,0)
 const room=(await a('enter',{kind:'private'})).match
 assert.equal(room.status,'waiting')
 assert.equal((await a('enter',{kind:'join',code:room.code})).match.status,'waiting')
 const active=(await b('enter',{kind:'join',code:room.code})).match
 assert.equal(active.status,'playing')
 assert.equal(active.task.id,(await a('arena')).match.task.id)
 assert.equal(active.task.examples.length,2)
 assert.equal(active.task.inputs,undefined)
 await a('run',{submit:true,game:room.id+1,source:'1'},409)
 const solutions={bonus:'(s,g)=>s+g*5',sum:'a=>a.reduce((x,y)=>x+y,0)',vowels:'s=>(s.match(/[aeiou]/ig)||[]).length',even:'a=>a.filter(n=>n%2===0).length',reverse:'s=>s.split("").reverse().join("")',max:'a=>a.length?Math.max(...a):0',fuel:'(f,m)=>Math.max(0,f-m*3)',unique:'a=>new Set(a).size'}
 const attempt={game:room.id,source:'const solve='+solutions[active.task.id],passed:6}
 assert.equal((await a('run',attempt)).tests.total,2)
 assert.equal((await b('arena')).match.theirs,0)
 const result=await a('run',{...attempt,submit:true})
 assert.equal(result.match.result,'Victory')
 assert.equal((await b('arena')).match.result,'Defeat')
 await a('run',{...attempt,submit:true},409)
 const ranked=(await guest('board')).rows
 assert.equal(ranked[0].points,28)
 await api.close();api=await createAPI(db,false)
 const rounds=(await b('arena')).history
 assert.equal(rounds[0].result,'Defeat')
 assert.equal(rounds[0].opponent,'Learner_A')
 assert.equal(ranked[1].points,0)
 assert.ok(!JSON.stringify(ranked).includes('Taylor'))
 await a('enter',{kind:'quick'})
 const paired=(await b('enter',{kind:'quick'})).match
 assert.equal(paired.status,'playing')
 await b('leave',{game:paired.id})
 assert.equal((await a('arena')).match.reason,'A player conceded')
 assert.equal((await a('board?period=week')).rows[0].points,28)
})

