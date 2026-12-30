import pg from 'pg'

const schema=`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY, username TEXT NOT NULL,
    salt TEXT NOT NULL,password BYTEA NOT NULL,created BIGINT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS unique_username ON users(lower(username));
  CREATE TABLE IF NOT EXISTS progress (
    player INTEGER PRIMARY KEY REFERENCES users, state TEXT NOT NULL, revision INTEGER DEFAULT 1,updated BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,player INTEGER NOT NULL REFERENCES users,csrf TEXT NOT NULL,expires BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
  CREATE TABLE IF NOT EXISTS matches (
    id SERIAL PRIMARY KEY, code TEXT UNIQUE, kind TEXT NOT NULL,
    p1 INTEGER NOT NULL REFERENCES users, p2 INTEGER REFERENCES users,
    problem TEXT NOT NULL, status TEXT NOT NULL, deadline BIGINT NOT NULL,
    a INTEGER DEFAULT 0,b INTEGER DEFAULT 0,winner INTEGER,
    reason TEXT,ended BIGINT
  );
  CREATE INDEX IF NOT EXISTS m_one ON matches(p1,id);
  CREATE INDEX IF NOT EXISTS m_two ON matches(p2,id);
  CREATE INDEX IF NOT EXISTS m_expiry ON matches(status,deadline);
  CREATE TABLE IF NOT EXISTS scores (
    game INTEGER REFERENCES matches, player INTEGER REFERENCES users,
    points INTEGER NOT NULL,won INTEGER NOT NULL,at BIGINT NOT NULL,
    PRIMARY KEY (game,player)
  );
  CREATE INDEX IF NOT EXISTS s_time ON scores(player,at);
`
function methods(client){
  return {
    async one(sql,...values){return (await client.query(sql,values)).rows[0]},
    async all(sql,...values){return (await client.query(sql,values)).rows},
    async run(sql,...values){return client.query(sql,values)}
  }
}

export async function database(url){
  if(!url)throw Error('A PostgreSQL DATABASE_URL is required.')
  if(typeof url!=='string'){
    // Embedded Postgres for integration tests only.
    await url.exec(schema)
    return {...methods(url),transaction:fn=>url.transaction(tx=>fn(methods(tx))),close:async()=>{}}
  }
  const config=new URL(url)
  if(!['postgres:','postgresql:'].includes(config.protocol))throw Error('Invalid database type.')
  for(const key of ['sslmode','sslcert','sslkey','sslrootcert','ssl','channel_binding'])config.searchParams.delete(key)
  // Railway's internal hostname is routed only inside this project's WireGuard network.
  const internal=!!process.env.RAILWAY_ENVIRONMENT_ID && /^[a-z0-9-]+\.railway\.internal$/.test(config.hostname)
  const pool=new pg.Pool({
    connectionString:config.toString(),ssl:internal?false:{rejectUnauthorized:true},enableChannelBinding:true,
    max:5,connectionTimeoutMillis:15000,idleTimeoutMillis:20000,query_timeout:20000
  })
  pool.on('error',e=>console.error('Idle database connection closed',e.code))
  await pool.query(schema)
  return {...methods(pool),
    async transaction(fn){
      const conn=await pool.connect()
      try{
        await conn.query('BEGIN')
        const result=await fn(methods(conn))
        await conn.query('COMMIT')
        return result
      }catch(e){await conn.query('ROLLBACK').catch(()=>{});throw e}
      finally{conn.release()}
    },
    close:()=>pool.end()
  }
}