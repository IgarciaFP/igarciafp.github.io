const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {webcrypto}=require('node:crypto');
const source=fs.readFileSync(path.join(__dirname,'../motor/laboratorio.js'),'utf8');
function receiver(){
 const calls=[];
 const c=vm.createContext({console,UrlFetchApp:{fetch(url){calls.push(url);return {getResponseCode:()=>200,getContentText:()=>JSON.stringify({entregas:1})};}}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../receptor/Code.gs'),'utf8'),c);
 c.libro_=()=>({getSheetByName:()=>({})});c.comprobarCabeceras_=()=>{};c.entregasAnteriores_=()=>({count:0});
 return {c,calls};
}
function client(type='apps-script'){
 const backend=receiver();
 const config={delivery:{type,laboratoryUrl:'https://igarciafp.github.io/base4/'},module:'SSII',activity:'02-22-practica-final-packet-tracer',id:'SSII-02-22-PRACTICA-FINAL-PACKET-TRACER',version:'1',format:{checksum:'TEST-'}};
 const ctx=vm.createContext({config,location:{origin:'https://igarciafp.github.io',pathname:'/base5/'},URL,crypto:webcrypto,TextEncoder,CompressionStream,
  $:id=>({value:id==='student'?'comprobacion@g.educaand.es':'respuesta'}),validIdentity:()=>true,deliveryReady:()=>true,
  opportunitySerial:0,opportunityCheck:null,browserDrafts:null,saveOpportunity(){},cachedOpportunity:()=>({used:0,limit:1}),
  window:{LabDelivery:{status:async(_,request)=>backend.c.consultarOportunidades(request)}},
  attempt:{id:'a'.repeat(32),number:1,token:'b'.repeat(64)},sectionView:null,LANGS:['html'],start:{html:''},language:'es',revisionReason:'',timeSpent:()=>60000,
  encodeReport:async x=>x,decodePracticeDocument:async x=>x});
 vm.runInContext(source.slice(source.indexOf('const fileMode='),source.indexOf('const deliveryReady='))+ '\n'+
  source.slice(source.indexOf('async function checkOpportunities()'),source.indexOf('async function beforeStart()'))+'\n'+
  source.slice(source.indexOf('async function makeReport('),source.indexOf('function persistDelivery('))+'\n'+
  source.slice(source.indexOf('async function deliveryEnvelope('),source.indexOf('function setDeliveryState(')),ctx);
 return {ctx,backend};
}
test('la consulta base5 funciona con el receptor original, sin modificar Apps Script',async()=>{
 const {ctx,backend}=client();
 const result=await ctx.checkOpportunities();assert.equal(result.used,0);assert.equal(result.limit,1);
 assert.ok(backend.calls[0].includes('/base4/actividades/ssii/02-22-practica-final-packet-tracer/config.json'));
});
test('inicio y entrega conservan firma, identidad compartida y procedencia base5',async()=>{
 const {ctx,backend}=client();
 for(const finishReason of ['start','voluntary']){
  ctx.ensureRegistration=async()=>{};
  const code=await ctx.makeReport({},true,Date.now(),{finishReason});
  const envelope=await ctx.deliveryEnvelope({code});const data=JSON.parse(envelope.payload);
  assert.equal(data.url,'https://igarciafp.github.io/base4/?a=ssii/02-22-practica-final-packet-tracer');
  assert.equal(data.sourceUrl,'https://igarciafp.github.io/base5/?a=ssii/02-22-practica-final-packet-tracer');
  assert.equal(backend.c.laboratorio_(data),'base4');
  assert.equal(data.attemptId,'a'.repeat(32));assert.equal(data.answers[0].answer,'respuesta');
  assert.equal(envelope.submissionId,Buffer.from(await webcrypto.subtle.digest('SHA-256',new TextEncoder().encode(envelope.payload))).toString('hex'));
 }
});
test('la entrega por archivo conserva la URL real',async()=>{
 const {ctx}=client('archivo');const code=await ctx.makeReport({},true,Date.now(),{finishReason:'start'});
 const data=JSON.parse((await ctx.deliveryEnvelope({code})).payload);assert.equal(data.url,data.sourceUrl);
});
