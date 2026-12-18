/* Adaptador común a los dos visores. El original y el sello nunca se modifican. */
(()=>{
'use strict';
const url=new URL(document.currentScript.src);
url.pathname=url.pathname.replace('revision-typescript.js','typescript-worker.js');
const $=id=>document.getElementById(id);
let cancel=null;
function answers(rows){
 const out={};
 for(const {question,answer} of rows){
  if(typeof answer!=='string'||!['html','css','js','ts','txt'].includes(question))continue;
  const key=question==='ts'?'js':question;
  if(key==='js'&&key in out)throw Error('La entrega contiene dos respuestas para el mismo programa.');
  out[key]=answer;
 }
 return out;
}
function options(report,known){
 const ext=report.answers?.find(a=>a.question==='ts'||a.question==='js')?.question;
 if(ext==='js')return null;
 const published=known?.sections?.[0]?.typescript;
 return ext==='ts'?published||{}:published||null;
}
function reset(){
 cancel?.();cancel=null;
 $('ts-review').hidden=true;$('ts-status').textContent='';$('ts-js').textContent='';
 $('ts-generated').hidden=true;$('ts-generated').open=false;
}
function compile(source,options){
 reset();
 $('ts-review').hidden=false;$('ts-status').textContent='Comprobando TypeScript…';
 return new Promise((resolve,reject)=>{
  const worker=new Worker(url);
  const timeout=setTimeout(()=>finish(null,'Tiempo de compilación agotado.'),45000);
  function finish(result,error){
   clearTimeout(timeout);worker.terminate();cancel=null;
   if(error)reject(Error(error));else resolve(result);
  }
  cancel=()=>finish(null);
  worker.onerror=e=>{e.preventDefault();finish(null,'No se pudo cargar TypeScript.');};
  worker.onmessage=({data})=>finish(data.result,data.error);
  worker.postMessage({id:1,source,action:'run',options:{...options,language:'es'}});
 });
}
function display({js,errors,facts,tests},source){
 const indications=[];
 source.split('\n').forEach((line,i)=>{
  const match=line.match(/(?:\/\/|\/\*+|^\s*\*)\s*(@ts-(?:ignore|nocheck|expect-error))\b/);
  if(match)indications.push('L'+(i+1)+' '+match[1]);
 });
 const messages=[errors.length?errors.length+' diagnósticos':'Sin errores de tipos',
  'any explícito: '+facts.any+' · Posibles directivas: '+(indications.join(', ')||'ninguna')];
 if(tests)messages.push('Autoevaluación orientativa en la consola al ejecutar.');
 $('ts-status').textContent=messages.join(' · ')+'\n'+errors.map(e=>e.message).join('\n');
 $('ts-generated').hidden=js===null;$('ts-js').textContent=js??'';
}
function highlight(span,line){
 const tokens=/\/\/.*|\/\*.*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60[^\x60]*\x60|\b(?:interface|class|type|const|let|var|return|function|extends|implements|import|from|export|as|satisfies|readonly|keyof|new|if|else|of|for|while|async|await|number|string|boolean|any|unknown|void|never|null|undefined|true|false|\d+(?:\.\d+)?)\b/g;
 let last=0;
 for(const m of line.matchAll(tokens)){
  const token=document.createElement('span');token.textContent=m[0];
  token.style.color=m[0][0]==='/'?'#96c89d':/^['"\x60]/.test(m[0])?'#ffd89c':/^\d/.test(m[0])?'#8edce6':'#c3b4ff';
  span.append(line.slice(last,m.index),token);last=m.index+m[0].length;
 }
 span.append(line.slice(last));
}
window.ReviewTS={answers,options,reset,compile,display,highlight};
})();