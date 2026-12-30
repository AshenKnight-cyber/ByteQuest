import {courseBy,courses,lessons,streak,dateKey} from './core.js'
import python from './data/python-practice.js'
import html5 from './data/html-practice.js'
import css3 from './data/css-practice.js'
import javascript from './data/javascript-practice.js'
import nextdotjs from './data/next-practice.js'
import c from './data/c-practice.js'
import cplusplus from './data/cpp-practice.js'
const banks={python,html5,css3,javascript,nextdotjs,c,cplusplus}
export const reading={
 python:['python','python_conditions.asp','python_functions.asp'],
 css3:['css','css_boxmodel.asp','css_rwd_intro.asp'],
 html5:['html','html5_semantic_elements.asp','html_forms.asp'],
 javascript:['js','js_arrays.asp','js_htmldom.asp'],
 c:['c','c_conditions.php','c_arrays.php'],
 cplusplus:['cpp','cpp_conditions.asp','cpp_functions.asp']
}
import {walkthrough} from './data/walkthrough.js'
const pages={
  "python": "python_output python_strings python_variables python_operators python_operators python_strings_format python_booleans python_conditions python_conditions python_for_loops python_while_loops python_for_loops python_lists python_lists_add python_dictionaries python_functions python_functions python_for_loops",
  "html5": "html_headings html_paragraphs html_formatting html_links html_images html_links html_attributes html_head html_lists html5_semantic_elements html5_semantic_elements html_links_bookmarks html_form_input_types html_form_elements html_form_attributes html_form_elements html_form_elements html_forms_attributes",
  "css3": "css_syntax css_selectors css_background css_font_size css3_borders css_colors css_padding css_margin css3_box-sizing css3_flexbox css3_flexbox_container css_grid css_rwd_images css_max-width css_rwd_mediaqueries css_pseudo_classes css3_variables css3_mediaqueries",
  "javascript": "js_output js_const js_assignment js_type_conversion js_comparisons js_operators js_if_else js_arrays js_objects js_loop_forof js_functions js_array_iteration js_htmldom_elements js_htmldom_html js_htmldom_eventlistener js_htmldom_css js_validation js_events",
  "c": "c_output c_syntax c_variables c_data_types c_data_types_characters c_operators c_operators c_conditions c_operators c_for_loop c_while_loop c_break_continue c_arrays c_arrays c_strings c_pointers c_functions c_arrays",
  "cplusplus": "cpp_output cpp_variables cpp_data_types cpp_strings cpp_variables_constants cpp_operators cpp_conditions cpp_conditions_shorthand cpp_for_loop cpp_vectors cpp_vectors cpp_for_loop cpp_functions cpp_function_param cpp_references cpp_structs cpp_class_methods cpp_classes"
}
const component='react-foundations/building-ui-with-components',props='react-foundations/displaying-data-with-props',state='react-foundations/updating-state'
const layout='dashboard-app/creating-layouts-and-pages',link='dashboard-app/navigating-between-pages'
const chapters=[component,component,component,component,props,props,layout,layout,layout,link,layout,link,'react-foundations/server-and-client-components',state,state,state,state,state]
export function resource(id,u,i){
 const k=u*6+i
 if(id==='nextdotjs')return ['Next.js Learn','https://nextjs.org/learn/'+(chapters[k]||[component,layout,state][u])]
 const a=reading[id]
 const page=i===undefined?(u?a[u]:''):pages[id].split(' ')[k]+(id==='c'?'.php':'.asp')
 return ['W3Schools','https://www.w3schools.com/'+a[0]+'/'+page]
}
const more=new Map(lessons.map(l=>[l.id,banks[l.course].split('\n')[l.unit*6+l.i].split('|')]))
export const shuffle=a=>{
 const result=[...a]
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
 return result
}
export function tasks(l){
 const [raw,q,a,b,change,x,y,claim,apply,yes,no]=more.get(l.id)
 const why=walkthrough[l.course].split('\n')[l.unit*6+l.i]
 const parts=raw.replaceAll('~','\n').split('^'),sample=parts.join('')
 const [gap,original]=l.answers,unit=courseBy(l.course).units[l.unit]
 const choose=(label,prompt,code,options,help)=>({label,prompt,code,options,answer:options[0],help})
 const fact=claim[0]==='+'?'True':'False'
 const other=unit.lessons.filter(r=>r!==l).map(r=>r.name)
 const fix=l.template.replace('[['+gap[0]+']]',gap[1])
 return [
 choose('Connect','Which subtopic does this note describe?',null,[l.name,other[(l.i+1)%5],other[(l.i+3)%5]],l.concept),
 choose('Fill the gap','Complete the example.',l.template.replace('[['+gap[0]+']]','___'),gap,l.concept),
 choose('Reason',l.question,l.code,original,l.reason),
 {label:'Rebuild',prompt:'Tap the pieces in order to make a new example. Use the hint to see the target.',parts,answer:sample,help:sample},
 choose('Trace',q,sample,[a,b],why),
 choose('Change one thing',change,sample,[x,y],why),
 choose('True or false',claim.slice(1),sample,[fact,fact==='True'?'False':'True'],why),
 {label:'Repair',prompt:'Restore the original example. Replace the highlighted part.',code:fix,before:l.template.split('[[')[0],after:l.template.split(']]')[1],bad:gap[1],answer:gap[0],help:l.code},
 {label:'Recall',prompt:'Type the missing fragment from the second example.',code:parts[0]+'___'+parts[2],answer:parts[1].trim(),help:sample},
 choose('Final challenge',apply,sample,[yes,no],why)
 ]
}
export function unlocked(s,l){
 return s.done.includes(l.id)||courseBy(l.course).units.flatMap(u=>u.lessons).slice(0,l.unit*6+l.i).every(a=>s.done.includes(a.id))
}
export function nextLesson(s,c){
 return c.units.flatMap(u=>u.lessons).find(l=>!s.done.includes(l.id))
}
export const skins=[['byte','Byte',0,'#3689ff'],['miso','Miso',1,'#ff739e'],['pip','Pip',3,'#31d491'],['nova','Nova',6,'#a677ff']]
export function badges(s){
 return [
 ['sprout','First steps',s.done.length,1,'lesson'],
 ['swords','Challenger',s.arena.length,1,'arena round'],
 ['gem','Code collector',s.done.length,3,'lessons'],
 ['zap','Spark',s.xp,100,'XP'],
 ['layers','Trailblazer',courses.flatMap(c=>c.units).filter(u=>u.lessons.every(l=>s.done.includes(l.id))).length,1,'unit'],
 ['boxes','Builder',s.projects.length,3,'projects'],
 ['bot','Pilot',s.wins.length,6,'lab levels'],
 ['flame','On fire',Math.max(s.bestStreak,streak(s.history)),3,'days in a row'],
 ['crown','Perfect round',s.arena.filter(a=>a.score===8).length,1,'perfect Arena score'],
 ['globe','Explorer',courses.filter(c=>c.units.some(u=>u.lessons.some(l=>s.done.includes(l.id)))).length,7,'courses tried'],
 ['graduation-cap','Graduate',courses.filter(c=>!nextLesson(s,c)).length,1,'whole course'],
 ['trophy','Champion',s.done.length,126,'lessons']
 ]
}
export function gems(s){
 return s.done.length*5+s.wins.length*10+s.projects.length*10+s.claimed.length*15+badges(s).filter(([, ,n,m])=>n>=m).length*5
}
export function arenaRecord(s,score,scope,timed,day=dateKey()){
 const d=s.history[day]??={lessons:0,xp:0,games:0,reviews:0,projects:0,arena:0}
 const xp=(d.arena||0)<3?score*2:0
 d.arena=(d.arena||0)+1;d.xp+=xp;s.xp+=xp
 s.arena.push({score,scope,timed,day})
 return xp
}