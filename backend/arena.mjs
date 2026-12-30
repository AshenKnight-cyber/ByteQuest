import {randomBytes} from 'node:crypto'
import {catalog,judge,problem,randomProblem} from './judge.mjs'
export const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
const duration=180000
const latest=(db,uid)=>db.one('SELECT * FROM matches WHERE p1=$1 OR p2=$1 ORDER BY id DESC LIMIT 1',uid)

export async function createArena(db,notify){
  let timer,stopped=false
  const busy=new Set()
  // Serialize matchmaking and final scoring. Grading always runs outside this transaction.
  async function update(fn){
    const events=[]
    const result=await db.transaction(async tx=>{
      await tx.run('LOCK TABLE matches IN SHARE ROW EXCLUSIVE MODE')
      return fn(tx,r=>events.push(r))
    })
    for(const r of events){
      notify('duel',r.p1)
      if(r.p2)notify('duel',r.p2)
      if(r.ended&&r.p2)notify('board')
    }
    return result
  }
  async function finish(tx,emit,r,reason,quit){
    if(!r||r.status==='done')return
    const winner=quit?(quit===r.p1?r.p2:r.p1):r.a===r.b?null:r.a>r.b?r.p1:r.p2
    const now=Date.now()
    await tx.run("UPDATE matches SET status='done',winner=$1,reason=$2,ended=$3 WHERE id=$4",winner,reason,now,r.id)
    if(r.p2)for(const [p,n] of [[r.p1,r.a],[r.p2,r.b]]){
      const won=Number(winner===p&&n>0)
      await tx.run('INSERT INTO scores VALUES($1,$2,$3,$4,$5)',r.id,p,quit===p?0:n*3+won*10,won,now)
    }
    emit({...r,ended:now})
  }
  async function expire(tx,emit){
    const rows=await tx.all("SELECT * FROM matches WHERE status IN ('waiting','playing') AND deadline<=$1",Date.now())
    for(const r of rows)await finish(tx,emit,r,r.p2?'Time is up':'Queue expired')
  }
  // A timer only exists while a room is active. No idle polling on the free database.
  let scheduleId=0
  async function schedule(){
    const seq=++scheduleId
    const row=await db.one("SELECT min(deadline) AS next FROM matches WHERE status IN ('waiting','playing')")
    if(stopped||seq!==scheduleId)return
    clearTimeout(timer)
    if(row.next)timer=setTimeout(wake,Math.max(1,Number(row.next)-Date.now()+10))
  }
  async function wake(){
    if(stopped)return
    try{await update(expire);await schedule()}
    catch{if(!stopped)timer=setTimeout(wake,5000)}
  }
  await update(expire)
  await schedule()

  async function state(uid){
    let r=await latest(db,uid)
    if(r&&r.status!=='done'&&Number(r.deadline)<=Date.now()){
      await update(expire);r=await latest(db,uid)
    }
    if(!r||r.status==='done'&&!r.p2)return null
    const first=r.p1===uid
    const rival=first?r.p2:r.p1
    return {
      id:r.id,kind:r.kind,status:r.status,code:r.status==='waiting'&&r.kind==='private'?r.code:null,
      opponent:rival?(await db.one('SELECT username FROM users WHERE id=$1',rival)).username:null,
      mine:first?r.a:r.b,theirs:first?r.b:r.a,until:Number(r.deadline),now:Date.now(),task:r.p2?problem(r.problem):null,
      result:r.status==='done'?(r.winner===null?'Draw':r.winner===uid?'Victory':'Defeat'):null,
      reason:r.reason,points:r.status==='done'?(await db.one('SELECT points FROM scores WHERE game=$1 AND player=$2',r.id,uid)).points:0
    }
  }
  async function enter(uid,{kind,code}){
    if(!['quick','private','join'].includes(kind))fail(400,'Choose a match type.')
    await update(async(tx,emit)=>{
      await expire(tx,emit)
      const existing=await latest(tx,uid)
      if(existing&&existing.status!=='done')return
      let other
      if(kind==='join'){
        if(typeof code!=='string'||!/^[A-F0-9]{8}$/.test(code))fail(400,'Enter the eight-character room code.')
        other=await tx.one("SELECT * FROM matches WHERE status='waiting' AND kind='private' AND code=$1",code)
        if(!other||other.p1===uid)fail(404,'That room is closed or the code is incorrect.')
      }
      if(kind==='quick')other=await tx.one("SELECT * FROM matches WHERE status='waiting' AND kind='quick' AND p1<>$1 ORDER BY id LIMIT 1",uid)
      const deadline=Date.now()+duration
      if(other){
        await tx.run("UPDATE matches SET status='playing',p2=$1,deadline=$2 WHERE id=$3",uid,deadline,other.id)
        emit({...other,p2:uid})
      }else{
        const invite=kind==='private'?randomBytes(4).toString('hex').toUpperCase():null
        await tx.run("INSERT INTO matches(code,kind,p1,problem,status,deadline) VALUES ($1,$2,$3,$4,'waiting',$5)",invite,kind,uid,randomProblem(),deadline)
        emit({p1:uid})
      }
    })
    await schedule()
    return state(uid)
  }
  async function leave(uid,id){
    await update(async(tx,emit)=>{
      await expire(tx,emit)
      const r=await latest(tx,uid)
      if(!r||r.id!==id)fail(409,'Match changed. Refresh the Arena.')
      if(r.status!=='done')await finish(tx,emit,r,r.p2?'A player conceded':'Cancelled',uid)
    })
    return state(uid)
  }
  async function execute(uid,{game,id,source,submit}){
    if(busy.has(uid))fail(429,'A run is already in progress.')
    busy.add(uid)
    try{
      const r=game!=null&&await latest(db,uid)
      if(game!=null&&(!r||r.id!==game||r.status!=='playing'||Number(r.deadline)<=Date.now()))fail(409,'This match is no longer active.')
      if(submit&&!r)fail(400,'Join a match to submit a ranked solution.')
      const tests=await judge(r?r.problem:id,source,!!submit)
      if(submit)await update(async(tx,emit)=>{
        const row=await tx.one('SELECT * FROM matches WHERE id=$1',game)
        if(row.status!=='playing'||Number(row.deadline)<=Date.now())fail(409,'The match ended while your solution was running.')
        const field=row.p1===uid?'a':'b'
        if(tests.passed>row[field]){
          await tx.run('UPDATE matches SET '+field+'=$1 WHERE id=$2',tests.passed,game)
          row[field]=tests.passed
          if(tests.passed===tests.total)await finish(tx,emit,row,'All tests passed')
          else emit(row)
        }
      })
      return {tests,match:r?await state(uid):null}
    }finally{busy.delete(uid)}
  }
  async function leaderboard(uid,period){
    const date=new Date()
    date.setUTCHours(0,0,0,0);date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7)
    const since=period==='week'?+date:0
    const sql=`WITH totals AS (
      SELECT u.id, u.username, coalesce(sum(s.points),0)::int AS points,
        coalesce(sum(s.won),0)::int AS wins,count(s.game)::int AS games
      FROM users u LEFT JOIN scores s ON s.player=u.id AND s.at>=$1 GROUP BY u.id
    ), ranked AS (SELECT *,rank() OVER(ORDER BY points DESC)::int AS place FROM totals),
    top_rows AS (SELECT * FROM ranked ORDER BY points DESC,username LIMIT 100)
    SELECT * FROM top_rows UNION SELECT * FROM ranked WHERE id=$2 ORDER BY points DESC,username`
    return (await db.all(sql,since,uid||0)).map(({id,...row})=>({...row,me:uid===id}))
  }
  async function history(uid){
    const rows=await db.all(`SELECT m.problem,m.winner,m.ended,m.p1,m.a,m.b,s.points,u.username AS opponent
      FROM scores s JOIN matches m ON m.id=s.game
      JOIN users u ON u.id=CASE WHEN m.p1=s.player THEN m.p2 ELSE m.p1 END
      WHERE s.player=$1 ORDER BY s.at DESC LIMIT 8`,uid)
    return rows.map(r=>({
      title:problem(r.problem).title,opponent:r.opponent,points:r.points,
      result:r.winner===null?'Draw':r.winner===uid?'Victory':'Defeat',
      mine:r.p1===uid?r.a:r.b,theirs:r.p1===uid?r.b:r.a,ended:Number(r.ended)
    }))
  }
  return {catalog,state,enter,leave,execute,leaderboard,history,close(){stopped=true;clearTimeout(timer)}}
}