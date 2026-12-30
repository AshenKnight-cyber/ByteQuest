import { database } from './database.mjs'
import { randomBytes,createHash,timingSafeEqual,scrypt } from 'node:crypto'
import { promisify } from 'node:util'
import { load, fresh,courseBy } from '../site/core.js'
import { createArena,fail } from './arena.mjs'

const hash=x=>createHash('sha256').update(x).digest('hex')
const secret=()=>randomBytes(32).toString('base64url')
const derive=(pw,salt)=>promisify(scrypt)(pw,salt,64,{N:131072,r:8,p:1,maxmem:160*1024**2})
const lifetime=7*86400
const maxBody=512*1024
async function body(req){
  let size=0
  const chunks=[]
  for await(const buf of req){
    size+=buf.length
    if(size>maxBody)fail(413,'Request is too large.')
    chunks.push(buf)
  }
  try{
    const o=JSON.parse(Buffer.concat(chunks).toString())
    if(o&&typeof o==='object'&&!Array.isArray(o))return o
  }catch{}
  fail(400,'Expected a JSON object.')
}
function clean(raw){
  if(!raw||typeof raw!=='object'||!courseBy(raw.course)||!Array.isArray(raw.done)||!raw.history||!raw.drafts)fail(400,'Invalid progress data.')
  const next=load(JSON.stringify(raw))
  if(next.done.length!==raw.done.length||next.course!==raw.course||!Number.isSafeInteger(next.xp))fail(400,'Invalid progress data.')
  next.arena=next.arena.slice(-1500).map(a=>({score:a.score,day:String(a.day).slice(0,10),scope:courseBy(a.scope)?.id||'all',timed:!!a.timed}))
  return JSON.stringify(next)
}
export async function createAPI(url,secure){
  const db=await database(url)
  const streams=new Set(),rates=new Map()
  const notify=(event,uid)=>{
    for(const s of streams)if(uid===undefined||s.uid===uid){
      if(!s.res.write('event: '+event+'\ndata: {}\n\n'))s.res.end()
    }
  }
  const arena=await createArena(db,notify)
  const timer=setInterval(()=>{
    for(const [key,b] of rates)if(b.until<Date.now())rates.delete(key)
    for(const s of streams){
      if(s.expires<=Date.now())s.res.end()
      else s.res.write(': ping\n\n')
    }
  },15000)
  function limit(key,n,period=60000){
    const now=Date.now()
    if(!rates.has(key)||rates.get(key).until<=now)rates.set(key,{count:0,until:now+period})
    if(++rates.get(key).count>n)fail(429,'Too many requests. Please wait and try again.')
  }
  const cookie=secure?'__Host-bytequest':'bq_session'
  const setCookie=(res,id,ttl)=>res.setHeader('Set-Cookie',cookie+'='+id+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+ttl+(secure?'; Secure':''))
  async function revoke(token){
    await db.run('DELETE FROM sessions WHERE token=$1',token)
    for(const stream of streams)if(stream.token===token)stream.res.end()
  }
  const getSession=token=>db.one(`SELECT u.id, u.username, s.csrf, s.expires FROM sessions s
    JOIN users u ON u.id=s.player WHERE token=$1 AND expires>$2`,token,Date.now())
  const account=async user=>{
    const row=await db.one('SELECT state,revision FROM progress WHERE player=$1',user.id)
    return {user:user.username,csrf:user.csrf,revision:row.revision,state:JSON.parse(row.state)}
  }
  let hashing=0
  async function auth(signup,data,res,previous){
    const username=String(data.username||'').trim(),pw=data.password
    if(!/^[a-zA-Z0-9_]{3,24}$/.test(username))fail(400,'Use 3–24 letters, numbers or underscores for your username.')
    if(typeof pw!=='string'||pw.length<12||pw.length>128)fail(400,'Use a password with 12–128 characters.')
    if(hashing>=1)fail(503,'The sign-in service is busy. Please retry.')
    const row=await db.one('SELECT * FROM users WHERE lower(username)=lower($1)',username)
    const salt=signup||!row?secret():row.salt
    if(hashing>=1)fail(503,'Login busy. Please retry shortly.')
    hashing++
    let derived
    try{derived=await derive(pw,salt)}finally{hashing--}
    let uid=row?.id
    if(signup){
      const state=clean(data.state??{...fresh(),name:username})
      uid=await db.transaction(async tx=>{
        const result=await tx.one('INSERT INTO users(username,salt,password,created) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id',username,salt,derived,Date.now())
        if(!result)fail(409,'Username unavailable. Choose another one.')
        await tx.run('INSERT INTO progress(player,state,updated) VALUES ($1,$2,$3)',result.id,state,Date.now())
        return result.id
      })
      notify('board')
    }else if(!row||!timingSafeEqual(derived,row.password))fail(401,'Incorrect username or password.')
    if(previous)await revoke(previous)
    const id=secret(),token=hash(id)
    await db.run('DELETE FROM sessions WHERE expires<=$1',Date.now())
    await db.run('INSERT INTO sessions VALUES ($1,$2,$3,$4)',token,uid,secret(),Date.now()+lifetime*1000)
    setCookie(res,id,lifetime)
    return account(await getSession(token))
  }
  async function route(req,res,origin){
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','application/json; charset=utf-8')
    const {pathname,searchParams}=new URL(req.url,origin)
    const ip=process.env.RAILWAY_ENVIRONMENT_ID ? String(req.headers['x-real-ip']||req.socket.remoteAddress) : process.env.RENDER==='true' ? String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').at(-1).trim() : secure&&process.env.BYTEQUEST_TRUST_PROXY==='1'?String(req.headers['x-real-ip']||req.socket.remoteAddress):req.socket.remoteAddress
    const raw=req.headers.cookie?.split(/;\s*/).find(c=>c.startsWith(cookie+'='))?.slice(cookie.length+1)
    const token=raw?hash(raw):'',user=token&&await getSession(token),uid=user?.id
    const get=req.method==='GET'
    limit('ip:'+ip,650)
    if(req.headers['sec-fetch-site']==='cross-site')fail(403,'Cross-site requests are blocked.')
    if(!get){
      if(req.method!=='POST')fail(405,'Use POST.')
      if(req.headers.origin!==origin||req.headers['content-type']?.split(';')[0]!=='application/json')fail(403,'Invalid request origin or format.')
    }
    if(get&&pathname==='/api/me')return user?account(user):{user:null}
    if(get&&pathname==='/api/board')return {rows:await arena.leaderboard(uid,searchParams.get('period'))}
    if(get&&pathname==='/api/events'){
      if(streams.size>=500||[...streams].filter(c=>c.ip===ip).length>=32)fail(429,'Too many live connections.')
      res.writeHead(200,{'Content-Type':'text/event-stream','X-Accel-Buffering':'no'})
      const entry={uid,ip,token,expires:user?.expires||Date.now()+3600000,res}
      streams.add(entry)
      res.on('close',()=>streams.delete(entry))
      res.write('retry: 2000\nevent: ready\ndata: {}\n\n')
      return
    }
    if(!get&&['/api/signup','/api/login'].includes(pathname)){
      limit('auth:'+ip,16,300000)
      if(user)fail(409,'Sign out before changing accounts.')
      return auth(pathname.endsWith('signup'),await body(req),res,token)
    }
    if(!uid)fail(401,'Sign in to continue.')
    if(get){
      if(pathname==='/api/arena')return {catalog:arena.catalog,match:await arena.state(uid),history:await arena.history(uid)}
      fail(404,'Unknown endpoint.')
    }
    if(req.headers['x-bq-csrf']!==user.csrf)fail(403,'Session changed. Reload this page.')
    const data=await body(req)
    if(!await getSession(token))fail(401,'Session expired.')
    switch(pathname){
      case '/api/logout':
        await revoke(token);setCookie(res,'',0);return {ok:true}
      case '/api/progress':{
        if(!Number.isSafeInteger(data.revision))fail(400,'Expected a save revision.')
        const saved=await db.run('UPDATE progress SET state=$1,revision=revision+1,updated=$2 WHERE player=$3 AND revision=$4',clean(data.state),Date.now(),uid,data.revision)
        if(!saved.rowCount&&!saved.affectedRows)fail(409,'Another tab saved newer progress. Reload to use it.')
        return {revision:data.revision+1}
      }
      case '/api/enter':limit('queue:'+uid,20);return {match:await arena.enter(uid,data)}
      case '/api/leave':return {match:await arena.leave(uid,data.game)}
      case '/api/run':limit('run:'+uid,30);return arena.execute(uid,data)
      default:fail(404,'Unknown endpoint.')
    }
  }
  return {
    async handle(req,res,origin){
      try{
        const data=await route(req,res,origin)
        if(data!==undefined)res.end(JSON.stringify(data))
      }catch(e){
        if(!e.status)console.error('Request failed',e.code||e.name)
        if(res.headersSent){res.end();return}
        res.statusCode=e.status||500
        res.end(JSON.stringify({error:e.status?e.message:'Server error. Please retry.'}))
      }
    },
    async close(){arena.close();clearInterval(timer);for(const s of streams)s.res.end();await db.close()}
  }
}
