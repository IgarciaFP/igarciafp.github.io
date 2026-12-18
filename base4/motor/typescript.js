/* Puente entre el editor y el servicio de tipos. Una cola por actividad. */
(()=>{
'use strict';
const url=new URL(document.currentScript.src);
url.pathname=url.pathname.replace(/typescript\.js$/,'typescript-worker.js');
const input=document.getElementById('js'), pending=new Map();
let worker,seq=0,timer,generation=0,config=null,allowed;
function stop(){
 worker?.terminate();worker=null;
 for(const entry of pending.values()){clearTimeout(entry.timeout);entry.reject(Error('TypeScript no disponible'));}
 pending.clear();
}
function request(action,source,position){
 if(!worker){
  worker=new Worker(url);
  worker.onerror=e=>{e.preventDefault();stop();};
  worker.onmessage=({data})=>{
   const entry=pending.get(data.id);
   if(!entry)return;
   clearTimeout(entry.timeout);pending.delete(data.id);
   if(data.error){entry.reject(Error(data.error));stop();}
   else entry.resolve(data.result);
  };
 }
 return new Promise((resolve,reject)=>{
  const id=++seq;
  pending.set(id,{resolve,reject,timeout:setTimeout(stop,45000)});
  worker.postMessage({id,source,position,action,options:{...config,language:document.getElementById("ui-language").value}});
 });
}
const box=document.getElementById('console-box');
const status=document.createElement('div'),help=document.createElement('div');
const generated=document.createElement('details'),title=document.createElement('summary'),pre=document.createElement('pre');
title.textContent='JavaScript generado / Generated JavaScript';
generated.append(title,pre);
for(const el of [status,help,generated]){
 el.hidden=true;el.style.cssText='max-height:9rem;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.45 monospace';
 box.insertBefore(el,document.getElementById('preview-console'));
}
pre.style.whiteSpace='pre-wrap';
function show(el,message){el.textContent=message;el.hidden=!message;}
function display(errors){
 input.baseEditor?.markTS(errors);
 show(status,errors.slice(0,8).map(e=>e.message).join('\n'));
}
function reset(){
 generation++;clearTimeout(timer);display([]);show(help,'');generated.hidden=true;pre.textContent='';
}
function edit(){
 reset();
 if(!config||!config.diagnosticoEnVivo)return;
 const token=generation;
 timer=setTimeout(async()=>{
  if(!allowed())return;
  try{
   const result=await request('check',input.value);
   if(token===generation&&allowed())display(result.errors);
  }catch{if(token===generation)show(status,'TypeScript no disponible. Reintenta con Ejecutar.');}
 },650);
}
async function assist(pos,complete){
 if(!config||input.hidden||!allowed()||!(complete?config.autocompletar:config.informacionTipos))return;
 const token=generation;
 try{
  const result=await request('help',input.value,pos);
  if(token!==generation||input.hidden||!allowed())return;
  show(help,result.info||'');
  if(complete)for(const name of result.names||[]){
   const button=document.createElement('button');
   button.type='button';button.textContent=name;
   button.onclick=()=>{
    if(token===generation&&allowed())input.baseEditor?.insert(name,pos-result.prefix.length,pos);
   };
   help.append(' ',button);help.hidden=false;
  }
  if(!help.hidden)box.open=true;
 }catch{if(token===generation)show(help,'TypeScript no disponible.');}
}
window.BaseTS={
 setup(options,canEdit){
  reset();stop();allowed=canEdit;
  const modes={
   aprendizaje:{autocompletar:true,mostrarJS:true},
   practica:{autocompletar:false,mostrarJS:false},
   examen:{autocompletar:false,mostrarJS:false,diagnosticoEnVivo:false,informacionTipos:false,comprobacion:null}
  };
  config=options?{diagnosticoEnVivo:true,informacionTipos:options.diagnosticoEnVivo!==false,...modes[options.modo],...options}:null;
  if(config?.modo==='examen')Object.assign(config,modes.examen);
  input.dataset.typescript=config?'1':'0';
  input.tsAssist=config?assist:null;
  input.tsComplete=!!config?.autocompletar;
  input.setAttribute('aria-label',config?'Código TypeScript':'Código JavaScript');
  document.querySelector('[data-editor="js"]').textContent=config?'TypeScript':'JavaScript';
  for(const lang of ['html','css'])document.querySelector('[data-editor="'+lang+'"]').hidden=!!config&&!config.files.includes(lang);
 },
 edit,reset,
 async run(source){
  reset();
  const token=generation,result=await request('run',source);
  if(token!==generation||!allowed())return null;
  display(result.errors);
  if(result.errors.length)box.open=true;
  if(config.mostrarJS&&result.js!==null){pre.textContent=result.js;generated.hidden=false;}
  return result;
 }
};
})();