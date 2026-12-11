const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const dir=require('node:path').join(__dirname,'../');
const loader=fs.readFileSync(dir+'motor/cargador.js','utf8');
const recovery=fs.readFileSync(dir+'motor/entrega-archivo.js','utf8');
function elements(){const nodes=new Map();return id=>{if(!nodes.has(id))nodes.set(id,{value:'',textContent:'',dataset:{},listeners:{},addEventListener(e,f){this.listeners[e]=f},dispatchEvent(){},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}}
async function load(publicDuration,internalDuration,encrypted=true,extra={},deliveryType='archivo'){
 const el=elements(),publicConfig={title:'Prueba',version:'1',...(publicDuration===undefined?{}:{duracion:publicDuration}),...(encrypted?{cifrado:{archivo:'contenido.cifrado.json'}}:{}),...extra};
 const common={emailDomain:'example.com',requireFullName:false,format:{report:'TEST.',checksum:'TEST-'},control:{servidor:'https://example.com/base4'},delivery:{type:deliveryType,endpoint:'https://script.google.com/macros/s/test/exec'}};
 const window={LabActivityRoutes:{resolve:()=>({identity:'diw/prueba',key:'diw/prueba'})},LabCipher:{unlock:async()=>({bundle:{files:{'config.json':JSON.stringify({title:'Prueba',version:'1',duracion:internalDuration,guardar:extra.guardar??false,pausaMaxima:99})}},email:'a@example.com'}),response:()=>null},LabTools:{settings:()=>({})},LabSections:{load:async()=>[{type:'webcode',code:{html:'',css:'',js:'',txt:''},statement:'Prueba'}]}};
 const document={currentScript:{src:'https://example.com/base5/motor/cargador.js?v=test'},getElementById:el,querySelectorAll:()=>[],createElement:()=>({}),body:{append(script){if(script.src.pathname.endsWith('/laboratorio.js'))window.Lab.ready=true;script.onload()}}};
 const fetch=async url=>{const p=new URL(url).pathname;if(p.endsWith('/acceso'))return new Response(JSON.stringify({ok:true,policy:'base4-prefix2-v1'}));if(p.endsWith('/contenido/config.json'))return new Response(JSON.stringify(common));if(p==='/base4/actividades/diw/prueba/config.json')return new Response(JSON.stringify({entregas:3,restringirHorario:true,duracion:5,pausaMaxima:99}));if(p.endsWith('/actividades/diw/prueba/config.json'))return new Response(JSON.stringify(publicConfig));return new Response('',{status:404})};
 await vm.runInNewContext(loader,{window,document,location:{search:'?a=diw/prueba'},URL,URLSearchParams,fetch,AbortSignal,setTimeout,console:{error(){}}});
 return {config:window.Lab?.config,error:el('guard-boot-detail').textContent};
}
async function recover(minutes,oldMinutes,spent){
 const el=elements(),window={addEventListener(){}};
 vm.runInNewContext(recovery,{window,document:{getElementById:el,documentElement:{lang:'es'}},Event});
 const saved={format:'SAVE',version:1,activityVersion:'1',state:{phase:'paused',data:{values:{student:'a@example.com',txt:'Respuesta conservada'},attempt:{id:'a'.repeat(32),token:'b'.repeat(64)},durationMs:oldMinutes*60000,elapsed:spent*60000,started:123}}};
 let restored;
 window.LabFileDelivery.init({config:{allowSaveRecovery:true,format:{save:'SAVE'},version:'1',durationMs:minutes*60000,title:'Prueba'},decode:async x=>x,validEmail:()=>true,recover:async text=>{restored=JSON.parse(text);return true}});
 el('file-delivery-input').files=[{size:100,name:'pausa.txt',text:async()=>JSON.stringify(saved)}];
 await el('file-delivery-input').listeners.change();
 if(!el('file-delivery-send').disabled)await el('file-delivery-send').listeners.click();
 return {restored,status:el('file-delivery-status').textContent};
}
test('Configuración pública y recuperación: duración vigente y pausa máxima',async()=>{
 for(const encrypted of [true,false]){
  assert.equal((await load(90,50,encrypted,{guardar:true})).config.maxPauseMs,5*60000);
  assert.equal((await load(90,50,encrypted,{guardar:true,pausaMaxima:10})).config.maxPauseMs,10*60000);
  assert.equal((await load(90,50,encrypted,{guardar:false,pausaMaxima:10})).config.maxPauseMs,0);
  for(const pausaMaxima of [0,-1,'5',null,1441])assert.match((await load(90,50,encrypted,{guardar:true,pausaMaxima})).error,/Revisa guardar/);
  assert.equal((await load(90,50,encrypted)).config.durationMs,90*60000);
  assert.equal((await load(20,50,encrypted)).config.durationMs,20*60000);
  assert.equal((await load(undefined,50,encrypted)).config.durationMs,15*60000);
  for(const invalid of [0,-1,1441,'90',null])assert.match((await load(invalid,50,encrypted)).error,/Revisa guardar, duracion/);
 }
 let r=await recover(90,50,55);
 assert.equal(r.restored.state.data.durationMs,90*60000);
 assert.equal(r.restored.state.data.elapsed,55*60000);
 assert.equal(r.restored.state.data.started,null);
 assert.equal(r.restored.state.data.values.txt,'Respuesta conservada');
 assert.match(r.status,/35 min 0 s/);
 r=await recover(30,90,20);assert.match(r.status,/10 min 0 s/);
 r=await recover(30,90,35);assert.equal(r.restored,undefined);assert.match(r.status,/agotado/);

});

test('la política de entrega viene de base4 y los tiempos de base5',async()=>{
 const result=await load(45,99,true,{guardar:true,pausaMaxima:7,entregas:9},'apps-script');
 assert.equal(result.config.maxSubmissions,3);
 assert.equal(result.config.durationMs,45*60000);
 assert.equal(result.config.maxPauseMs,7*60000);
 assert.equal(result.config.delivery.laboratoryUrl,'https://example.com/base4/');
 assert.equal(result.config.delivery.requireAttemptLimit,true);
 assert.equal(result.config.delivery.requireEncryptedStorage,true);
});
