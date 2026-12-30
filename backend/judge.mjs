import { fork } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { randomInt } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'

const problems = [
  ['bonus','Bonus round','Return the total after adding 5 points for each collected gem.','score, gems',[[10,3],[0,1],[200,0],[1,18],[49,7],[64,16]],(s,g)=>s+5*g],
  ['sum','Treasure trail','Return the sum of all the numbers in the array. An empty trail is worth zero.','trail',[[[3,1,4]],[[8,-2]],[[]],[[0]],[[10,3,-20,1]],[[4,4,4,4,4]]],a=>a.reduce((x,y)=>x+y,0)],
  ['vowels','Voice scanner','Count the letters a, e, i, o and u in the text. Both uppercase and lowercase letters count.','text',[['Byte'],['Arena'],[''],['AaEeIiOoUu'],['fly'],['Hello, World!']],t=>(t.match(/[aeiou]/ig)||[]).length],
  ['even','Even crystals','Count how many integers in the array are even. Zero and negative even numbers count.','values',[[[1,2,4]],[[3,5]],[[0]],[[4,-2,-7]],[[]],[[2,2,2,7,8]]],a=>a.filter(x=>x%2===0).length],
  ['reverse','Mirror portal','Return a new string with the characters in reverse order. Inputs use basic English letters, punctuation and spaces.','word',[['code'],['a b'],[''],['A'],['!12?3'],['ByteQuest']],s=>[...s].reverse().join('')],
  ['max','Top score','Return the largest number in the array. For an empty array return 0.','scores',[[[1,8,3]],[[7,2]],[[0,-8]],[[]],[[-10,-4,-7]],[[1,1,2,99]]],a=>a.length?Math.max(...a):0],
  ['fuel','Rocket fuel','Each move costs 3 fuel. Return the remaining fuel after the moves. Return zero if the moves would use more than you have.','fuel, moves',[[20,2],[5,2],[0,6],[10,0],[30,10],[28,9]],(f,m)=>Math.max(f-m*3,0)],
  ['unique','Badge collection','Return the number of distinct badge names. Matching is case-sensitive.','badges',[[['A','A','B']],[['x']],[[]],[['x','X','x']],[['a','b','c','d']],[['','a','','a','b']]],a=>new Set(a).size]
].map(([id,title,description,args,inputs,answer])=>({id,title,description,starter:'function solve('+args+') {\n  // Return your answer here\n  \n}',inputs,answer}))
export const randomProblem=()=>problems[randomInt(problems.length)].id
export const catalog=problems.map(({inputs,answer,...info})=>({...info,count:inputs.length,examples:inputs.slice(0,2).map(args=>({args,expected:answer(...args)}))}))
export const problem=id=>catalog.find(q=>q.id===id)
const runner=fileURLToPath(new URL('./runner.mjs', import.meta.url))
const modules=fileURLToPath(new URL('../node_modules/',import.meta.url))
const packageFile=fileURLToPath(new URL('../package.json',import.meta.url))
let jobs=0
export async function judge(id,source,submit=false){
  const q=problems.find(p=>p.id===id)
  if(!q||typeof source!=='string'||!source.trim()||Buffer.byteLength(source)>8192)throw Object.assign(Error('Choose a problem and enter up to 8 KB of JavaScript.'),{status:400})
  if(jobs>=2)throw Object.assign(Error('All runners are busy. Try again shortly.'),{status:503})
  const inputs=q.inputs.slice(0,submit?q.inputs.length:2)
  jobs++
  try {
    const results=await new Promise((resolve,reject)=>{
      const child=fork(runner,[],{cwd:modules,env:{},windowsHide:true,silent:true,execArgv:[
        '--permission','--allow-fs-read='+runner,'--allow-fs-read='+modules,'--allow-fs-read='+packageFile,'--max-old-space-size=64','--no-warnings'
      ]})
      const fail=()=>reject(Object.assign(Error('Runner unavailable. Please retry.'),{status:503}))
      const timer=setTimeout(()=>{resolve(inputs.map(()=>({error:'Time limit exceeded.'})));child.kill()},3500)
      child.once('error',fail)
      child.once('exit',()=>{clearTimeout(timer);fail()})
      child.once('message',data=>{clearTimeout(timer);resolve(data);child.kill()})
      child.send({source,inputs},err=>{if(err)fail()})
    })
    const cases=inputs.map((args,i)=>({...results[i],ok:!results[i].error&&isDeepStrictEqual(results[i].value,q.answer(...args))}))
    return {passed:cases.filter(t=>t.ok).length,total:cases.length,examples:cases.slice(0,2)}
  }finally{jobs--}
}