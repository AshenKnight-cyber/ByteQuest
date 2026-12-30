import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {extname} from 'node:path'
import {createAPI} from './backend/api.mjs'

const port=Number(process.env.PORT||process.env.BYTEQUEST_PORT||3141)
const railway=process.env.RAILWAY_PUBLIC_DOMAIN
const external=(process.env.BYTEQUEST_ORIGIN||process.env.RENDER_EXTERNAL_URL||(railway?'https://'+railway:'')).replace(/\/$/,'')
const awaitingDomain=!!process.env.RAILWAY_ENVIRONMENT_ID&&!external
if(!external&&!awaitingDomain&&process.env.NODE_ENV==='production')throw Error('An HTTPS origin is required in production.')
if(external&&(!external.startsWith('https://')||new URL(external).origin!==external))throw Error('Set BYTEQUEST_ORIGIN to an HTTPS origin without a path or trailing slash.')
const address=external||(awaitingDomain?'Railway (waiting for a domain)':'http://127.0.0.1:'+port)
const usingTestDB=!awaitingDomain&&!external&&process.env.NODE_ENV!=='production'&&process.env.BYTEQUEST_TEST_DB==='1'
const db=usingTestDB?new (await import('@electric-sql/pglite')).PGlite():process.env.DATABASE_URL
if(!db)throw Error('Set DATABASE_URL to a PostgreSQL connection string.')
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2'}
const files=new Map()
function index(folder,path=''){
  for(const entry of readdirSync(folder,{withFileTypes:true})){
    const key=path+'/'+entry.name
    const url=new URL(entry.name+(entry.isDirectory()?'/':''),folder)
    if(entry.isDirectory())index(url,key)
    if(entry.isFile()&&types[extname(key)])files.set(key,readFileSync(url))
  }
}
index(new URL('./site/',import.meta.url))
let api
try{api=await createAPI(db,!!external)}
catch(e){console.error('Database startup failed',e.code||e.name);process.exit(1)}
const app=createServer({requestTimeout:15000,headersTimeout:10000},(req,res)=>{
  if(req.url==='/healthz'&&['HEAD','GET'].includes(req.method)){res.writeHead(200,{'Content-Type':'text/plain'});res.end('ok');return}
  if(awaitingDomain){res.writeHead(503);res.end('Waiting for a public domain');return}
  const hosts=external?[new URL(external).host]:['127.0.0.1:'+port,'localhost:'+port]
  if(!hosts.includes(req.headers.host)){res.writeHead(403);res.end();return}
  const origin=external||'http://'+req.headers.host
  const key=req.url.split('?')[0]||'/'
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'")
  if(key.startsWith('/api/')){api.handle(req,res,origin);return}
  const file=key==='/'?'/index.html':key
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  if(!files.has(file)){res.writeHead(404);res.end();return}
  const body=files.get(file)
  res.writeHead(200,{'Cache-Control':'no-cache','Content-Type':types[extname(file)],'Content-Length':body.length})
  res.end(req.method==='HEAD'?undefined:body)
})
app.on('error',err=>{console.error('Could not start ByteQuest',err.code);process.exit(1)})
app.listen(port,external||awaitingDomain?'0.0.0.0':'127.0.0.1',()=>{
  console.log('ByteQuest is running at '+address)
  if(usingTestDB)console.log('Local smoke test only. The database is temporary.')
})
async function stop(){
  const deadline=setTimeout(()=>process.exit(1),10000)
  deadline.unref()
  app.close()
  await api.close()
  if(usingTestDB)await db.close()
}
process.once('SIGTERM',stop)
process.once('SIGINT',stop)
