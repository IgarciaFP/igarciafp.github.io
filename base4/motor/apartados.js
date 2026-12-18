/* Definición, estado y transporte de los apartados. Sin dependencias del navegador. */
(function(root){
'use strict';
const LANGS=['html','css','js','txt'],ID=/^[a-z0-9][a-z0-9-]{0,39}$/;
const MAX_SERIALIZED=90000;
const fail=message=>{throw Error(message);};
function type(value='webcode'){
 const result=String(value).toLowerCase();
 return ['webcode','qa','test','emparejar','ordenar','clasificar'].includes(result)?result:fail('Tipo de apartado desconocido: '+value);
}
function definitions(activity){
 const explicit=activity.apartados!==undefined;
 const list=explicit?activity.apartados:[{id:'principal',tipo:activity.tipo, titulo:activity.title,archivos:activity.archivos}];
 if(!Array.isArray(list)||!list.length||list.length>20)fail('apartados debe contener entre 1 y 20 apartados.');
 const ids=new Set();
 return list.map((s,i)=>{
  if(!s||typeof s!=='object'||!ID.test(s.id)||ids.has(s.id))fail('Cada apartado necesita un id único, en minúsculas y con guiones.');
  ids.add(s.id);
  const title=s.titulo??('Apartado '+(i+1));
  if(typeof title!=='string'||!title.trim()||title.length>200)fail('Título de apartado inválido.');
  const files=s.archivos;
  if(files!==undefined&&(!Array.isArray(files)||files.some(x=>!["html","css","js","ts"].includes(x))||new Set(files).size!==files.length))fail('archivos debe ser una lista sin duplicados con html, css, js o ts.');
  const ts=files?.includes('ts');
  if(ts&&(files.includes('js')||type(s.tipo)!=='webcode'))fail('Usa ts solo en webcode y sin js.');
  const options={...activity.typescript,...s.typescript,files};
  return {id:s.id,type:type(s.tipo),title,files,...(ts?{typescript:options}:{}),path:explicit?'apartados/'+s.id+'/':''};
 });
}
function questions(value,kind){
 if(!Array.isArray(value)||!value.length||value.length>50)fail('preguntas.json debe contener entre 1 y 50 preguntas.');
 const pairs=new Set(),categories=new Set();
 if((kind==='ordenar'||kind==='clasificar')&&value.length<2)fail('Se necesitan al menos dos tarjetas.');
 if(kind==='emparejar'&&value.length<2)fail('Se necesitan al menos dos parejas.');
 const ids=new Set();
 const result=value.map((q,i)=>{
  if(!q||!ID.test(q.id)||ids.has(q.id))fail('Cada pregunta necesita un id único.');
  ids.add(q.id);
  if(typeof q.enunciado!=='string'||!q.enunciado.trim()||q.enunciado.length>2000)fail('Enunciado de pregunta inválido.');
  if(kind==='ordenar'||kind==='clasificar'){
   const label=q.enunciado.trim();
   if(label.length>300||pairs.has(label))fail('Las tarjetas deben ser distintas y tener como máximo 300 caracteres.');
   pairs.add(label);
   if(kind==='ordenar')return {id:q.id,text:'Paso '+(i+1),pair:label,check:q.comprobar===true};
   const category=typeof q.categoria==='string'?q.categoria.trim():'';
   if(!category||category.length>100)fail('Cada tarjeta necesita una categoría de hasta 100 caracteres.');
   categories.add(category);
   return {id:q.id,text:label,category,check:q.comprobar===true};
  }
  if(kind==='emparejar'){
   const pair=typeof q.pareja==='string'?q.pareja.trim():'';
   if(!pair||pair.length>200||pairs.has(pair))fail('Cada pareja necesita un nombre único de hasta 200 caracteres.');
   if(q.imagen!==undefined&&!/^[a-z0-9_-]+\.(svg|png|webp|jpe?g)$/i.test(q.imagen))fail('Imagen de pareja inválida.');
   pairs.add(pair);
   return {id:q.id,text:q.enunciado,pair,image:q.imagen,check:q.comprobar===true};
  }
  if(kind==='test'&&(!Array.isArray(q.opciones)||q.opciones.length!==4||q.opciones.some(v=>typeof v!=='string'||!v.trim()||v.length>1000)||new Set(q.opciones).size!==4))fail('Cada pregunta de Test necesita cuatro alternativas distintas.');
  return {id:q.id,text:q.enunciado,...(kind==='test'?{options:q.opciones.slice()}:{})};
 });
 if(kind==='clasificar'&&categories.size<2)fail('Se necesitan al menos dos categorías.');
 return result;
}
async function load(activity,folder,read,optional){
 const defs=definitions(activity);
 const sections=await Promise.all(defs.map(async s=>{
  const path=folder+s.path,statement=await read(path+'enunciado.html').then(r=>r.text());
  if(s.type!=='webcode')return {...s,statement,questions:questions(await read(path+'preguntas.json').then(r=>r.json()),s.type)};
  const values=await Promise.all(["html","css",s.typescript?"ts":"js"].map(ext=>s.files===undefined?optional(path+'codigo.'+ext):s.files.includes(ext)?read(path+'codigo.'+ext).then(r=>r.text()):''));
  if(!values[0].trim())values[0]=await optional('contenido/esqueleto.html');
  if(values.some(v=>v.length>10000))fail('El código de partida supera los 10000 caracteres por archivo.');
  return {...s,statement,code:{html:values[0],css:values[1],js:values[2],txt:''}};
 }));
 if(JSON.stringify(sections.map(s=>({id:s.id,type:s.type,title:s.title,questions:s.questions}))).length>200000)fail('Los enunciados y alternativas superan el tamaño admitido para una actividad.');
 sanitize(sections,initial(sections));
 return sections;
}
function initial(sections){return {active:sections[0].id,values:Object.fromEntries(sections.map(s=>[s.id,s.type==='webcode'?{...s.code}:Object.fromEntries(s.questions.map(q=>[q.id,'']))]))};}
function sanitize(sections,data){
 if(!data||!data.values||typeof data.values!=='object')fail('Estado de apartados inválido.');
 const out=initial(sections);
 if(!sections.some(s=>s.id===data.active))fail('Apartado activo inválido.');
 out.active=data.active;
 for(const s of sections){
  const values=data.values[s.id];
  if(!values||typeof values!=='object')fail('Faltan respuestas del apartado '+s.id);
  const categories=s.type==='clasificar'?new Set(s.questions.map(q=>q.category)):null;
  const available=['emparejar','ordenar'].includes(s.type)?new Set(s.questions.map(q=>q.pair)):null;
  for(const key of Object.keys(out.values[s.id])){
   const value=values[key];
   if(typeof value!=='string'||value.length>(s.type==='test'?1:key==='txt'?9900:10000))fail('Respuesta inválida en '+s.id+'/'+key);
   if(s.type==='test'&&!/^$|^[0-3]$/.test(value))fail('Alternativa inválida.');
   if(categories&&value&&!categories.has(value))fail('Categoría desconocida.');
   if(available&&value&&!available.delete(value))fail('Pareja desconocida o repetida.');
   out.values[s.id][key]=value;
  }
 }
 if(JSON.stringify(out).length>MAX_SERIALIZED)fail('Se ha alcanzado el límite total de respuestas de esta actividad (90 000 caracteres serializados).');
 return out;
}
// El receptor existente admite diez respuestas de 10 000 caracteres. Los fragmentos
// contienen TODO el estado, incluida la respuesta vacía; no se pierde ningún apartado.
function pack(sections,data){
 const state=sanitize(sections,data),json=JSON.stringify(state);
 return Array.from({length:Math.ceil(json.length/9000)},(_,i)=>({question:'apartados-'+String(i+1).padStart(2,'0'),answer:json.slice(i*9000,(i+1)*9000),status:'teacher-review'}));
}
function incomplete(sections,data){
 const state=sanitize(sections,data),pending=[];
 for(const section of sections){
  const values=state.values[section.id];
  if(section.type==='webcode'){
   if(!LANGS.slice(0,3).some(key=>values[key]!==section.code[key]))pending.push({id:section.id,title:section.title,type:section.type,count:1});
  }else{
   const count=section.questions.filter(q=>!values[q.id].trim()).length;
   if(count)pending.push({id:section.id,title:section.title,type:section.type,count});
  }
 }
 return pending;
}
function unpack(answers){
 const parts=answers.filter(a=>/^apartados-\d{2}$/.test(a.question)).sort((a,b)=>a.question.localeCompare(b.question));
 if(!parts.length)return null;
 if(parts.length>10||parts.some((p,i)=>p.question!=='apartados-'+String(i+1).padStart(2,'0')||typeof p.answer!=='string'||p.answer.length>9000))fail('Entrega de apartados incompleta.');
 return JSON.parse(parts.map(p=>p.answer).join(''));
}
const api={LANGS,definitions,questions,load,initial,sanitize,pack,unpack,incomplete};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.LabSections=api;
})(typeof window==='object'?window:globalThis);
