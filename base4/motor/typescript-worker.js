/* Base4. Solo se descargan el compilador y las bibliotecas estándar.
   El programa del alumno se analiza en memoria y nunca se ejecuta en este worker. */
'use strict';
const base='https://cdn.jsdelivr.net/npm/typescript@5.9.3/lib/';
const libs=new Map(), requested=new Set();
let ready,service,files=new Map(),revision=0;
async function library(name){
 if(requested.has(name))return;
 requested.add(name);
 const response=await fetch(base+name,{credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error(name);
 const source=await response.text();
 libs.set('/'+name,source);
 await Promise.all([...source.matchAll(/^\/\/\/\s*<reference lib="([\w.]+)"/gm)]
   .map(m=>library('lib.'+m[1]+'.d.ts')));
}
async function init(options){
 importScripts(base+'typescript.js');
 const target=['ES2018','ES2019','ES2020','ES2021','ES2022','ES2023','ES2024'].includes(options.target)?options.target:'ES2022';
 const standard='lib.'+target.toLowerCase()+'.full.d.ts';
 await Promise.all([library(standard), (async()=>{
  if(options.language==='en')return;
  try{
   const r=await fetch(base+'es/diagnosticMessages.generated.json',{credentials:'omit',referrerPolicy:'no-referrer'});
   if(r.ok)ts.setLocalizedDiagnosticMessages(await r.json());
  }catch{/* El compilador conserva los mensajes predeterminados. */}
 })()]);
 const settings={strict:options.strict!==false,target:ts.ScriptTarget[target],
  module:ts.ModuleKind.CommonJS,moduleResolution:ts.ModuleResolutionKind.Node10,
  types:[],skipLibCheck:true,noEmitOnError:false,newLine:ts.NewLineKind.LineFeed};
 const readFile=name=>files.get(name)?.source??libs.get(name);
 service=ts.createLanguageService({
  getCompilationSettings:()=>settings,getCurrentDirectory:()=>'/',
  getDefaultLibFileName:()=>'/'+standard,getScriptFileNames:()=>[...files.keys()],
  getScriptVersion:name=>libs.has(name)?'0':String(revision),
  getScriptSnapshot(name){const s=readFile(name);return s===undefined?undefined:ts.ScriptSnapshot.fromString(s);},
  readFile,fileExists:name=>readFile(name)!==undefined,readDirectory:()=>[],
  getNewLine:()=>'\n',useCaseSensitiveFileNames:()=>true
 });
}
function splitFiles(source){
 const result=new Map();
 let name='/codigo.ts',offset=0;
 for(const m of source.matchAll(/^\/\/ @filename: ([\w-]+\.ts)[ \t]*\r?\n/gm)){
  result.set(name,{source:source.slice(offset,m.index),offset});
  name='/'+m[1];
  if(result.has(name)||result.size>=10)throw Error('Archivo repetido o límite de 10 archivos.');
  offset=m.index+m[0].length;
 }
 result.set(name,{source:source.slice(offset),offset});
 return result;
}
function bundle(outputs){
 const modules=outputs.map(([name,code])=>JSON.stringify('.'+name.slice(0,-3))+':function(exports,require){\n'+code+'\n}').join(',\n');
 return '(function(modules){\nconst cache=Object.create(null);\nfunction load(id){\n'+
 ' if(!Object.hasOwnProperty.call(modules,id)) throw Error("Módulo desconocido: "+id);\n'+
 ' if(!cache[id]){cache[id]={};modules[id](cache[id],load)}\n return cache[id];\n}\nload("./codigo");\n})({\n'+modules+'\n});';
}
// Comprobaciones formativas. Solo se ejecutan dentro del iframe del resultado.
function checks(spec,facts,errors){
 if(!spec)return '';
 const {funcion,interfaz,campos={},casos=[]}=spec;
 if(!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(funcion))throw Error('Nombre de función inválido');
 const fields=facts.fields.find(item=>item.name===interfaz)?.props||{};
 const criteria=[
  ['Compilación',!errors.length],
  ['Interfaz '+interfaz,facts.interfaces.includes(interfaz)],
  ['Tipos de los campos',Object.entries(campos).every(([k,v])=>fields[k]===v)],
  ['Firma de '+funcion,facts.functions.some(f=>f.name===funcion&&f.typed&&(!spec.firma||spec.firma===f.signature))],
  ['Sin any ni supresiones',!facts.any&&!facts.directives]
 ];
 return '\n;(()=>{const criteria='+JSON.stringify(criteria)+';'+
 'for(const [i,t] of '+JSON.stringify(casos)+'.entries()){let ok=false;try{const value='+funcion+'(...t.args);ok=typeof value==="number"&&typeof t.esperado==="number"?Math.abs(value-t.esperado)<1e-8:JSON.stringify(value)===JSON.stringify(t.esperado)}catch{}criteria.push(["Caso "+(i+1),ok])}'+
 'for(const [label,ok] of criteria)console.log((ok?"✓ ":"✗ ")+label);console.log("Autoevaluación: "+criteria.filter(c=>c[1]).length+" / "+criteria.length)})();';
}
function analyze({source,options,position,action}){
 if(files.original!==source){
  files=splitFiles(source);files.original=source;revision++;
 }
 if(action==='help'){
  for(const [name,file] of files){
   const pos=position-file.offset;
   if(pos<0||pos>file.source.length)continue;
   const info=service.getQuickInfoAtPosition(name,pos);
   const prefix=file.source.slice(0,pos).match(/[\w$]*$/)[0];
   const names=options.autocompletar?service.getCompletionsAtPosition(name,pos,{})?.entries
    .filter(e=>e.name.startsWith(prefix)&&/^[\w$]+$/.test(e.name)).slice(0,12).map(e=>e.name):[];
   return {info:info?ts.displayPartsToString(info.displayParts):'',names,prefix};
  }
  return {};
 }
 const errors=[],outputs=[],facts={any:0,directives:0,interfaces:[],fields:[],functions:[]};
 let modular=files.size>1;
 for(const [name,file] of files){
  const node=service.getProgram().getSourceFile(name);
  modular ||= ts.isExternalModule(node);
  const diagnostics=[...service.getSyntacticDiagnostics(name),...service.getSemanticDiagnostics(name)];
  for(const d of diagnostics){
   const start=d.start??0,from=file.offset+start;
   const lines=source.slice(0,from).split('\n');
   errors.push({from,to:from+(d.length||1),message:'TS'+d.code+' · '+name.slice(1)+' · L'+lines.length+':'+(lines.at(-1).length+1)+' · '+ts.flattenDiagnosticMessageText(d.messageText,' ')});
  }
  function visit(n){
   if(n.kind===ts.SyntaxKind.AnyKeyword)facts.any++;
   if(ts.isInterfaceDeclaration(n)){
    facts.interfaces.push(n.name.text);
    facts.fields.push({name:n.name.text,props:Object.fromEntries(n.members.filter(p=>p.name&&p.type&&!p.questionToken).map(p=>[p.name.getText(node),p.type.getText(node)]))});
   }
   if(ts.isFunctionDeclaration(n)&&n.name)facts.functions.push({name:n.name.text,signature:n.parameters.map(p=>p.type?.getText(node)).join(",")+"=>"+n.type?.getText(node),typed:!!n.type&&n.parameters.every(p=>!!p.type)});
   ts.forEachChild(n,visit);
  }
  visit(node);
  facts.directives+=(file.source.match(/^\s*\/\/\s*@ts-(?:ignore|nocheck|expect-error)\b/gm)||[]).length;
  if(action==='run'){
   const output=service.getEmitOutput(name).outputFiles.find(o=>o.name.endsWith('.js'));
   if(!output)throw Error('No se pudo generar '+name);
   outputs.push([name,output.text]);
  }
 }
 const js=action==='run'&&(!errors.length||options.noEmitOnError===false)?
  (modular?bundle(outputs):outputs[0][1]):null;
 const tests=js!==null&&!modular?checks(options.comprobacion,facts,errors):'';
 return {errors,js,facts,tests};
}
self.onmessage=async({data})=>{
 try{
  await (ready??=init(data.options));
  self.postMessage({id:data.id,result:analyze(data)});
 }catch(error){self.postMessage({id:data.id,error:String(error.message||error)});}
};
