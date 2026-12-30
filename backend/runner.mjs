// Disposable process. Only source and argument lists cross this boundary.
// No server handles, credentials or host functions are exported to QuickJS.
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-wasmfile-release-sync'
const ready=newQuickJSWASMModuleFromVariant(variant)
process.once('message',async ({source,inputs})=>{
  const wasm=await ready
  const results=inputs.map(args=>{
    const rt=wasm.newRuntime()
    rt.setMemoryLimit(8*1024*1024)
    rt.setMaxStackSize(256*1024)
    const end=performance.now()+130
    rt.setInterruptHandler(()=>performance.now()>end)
    const ctx=rt.newContext()
    try{
      const read=code=>{
        const r=ctx.evalCode(code,'solution.js',{type:'global'})
        if(r.error){
          r.error.dispose()
          throw Error(performance.now()>=end?'Time limit exceeded. Check your loops.':'Syntax or runtime error. Check your function and variable names.')
        }
        try{
          const t=ctx.typeof(r.value)
          if(t==='number'){
            const n=ctx.getNumber(r.value)
            if(Number.isFinite(n))return n
          }
          if(t==='string')return ctx.getString(r.value).slice(0,512)
          return null
        }finally{r.value.dispose()}
      }
      read('const __lines=[]; const console={log:(...a)=>{ if(__lines.length<6)__lines.push(a.map(String).join(" ").slice(0,80)) }};')
      read('"use strict";\n'+source)
      if(read('typeof solve')!=='function')return {error:'Define a function named solve.'}
      const value=read('solve(...'+JSON.stringify(args)+')')
      const log=read('__lines.join("\\n")')
      if(value===null)return {error:'Return a number or string from solve.',log}
      return {value,log}
    }catch(e){return {error:e.message}}
    finally{ctx.dispose();rt.dispose()}
  })
  process.send(results)
})