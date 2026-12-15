const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'../..'),slug='02-01-pausa-prueba';let now=1800000000000;
const tick=()=>new Promise(r=>setTimeout(r,15));
async function until(check){for(let i=0;i<150;i++){if(check())return;await tick();}assert.ok(check(),'La operación no terminó');}
async function boot(module,kind,{saved={},pause=true}={}){
 const key=module+'/'+slug,folder='/base4/actividades/'+key+'/',files=new Map(),errors=[],downloads=[],intervals=[];
 const definitions={webcode:{id:'codigo',tipo:'webcode',titulo:'Programar',archivos:['html','css','js']},qa:{id:'explica',tipo:'qa',titulo:'Explicar'},test:{id:'elige',tipo:'test',titulo:'Elegir'}};
 const config={title:'02-01-Prueba de pausa',version:'1',guardar:pause,duracion:10,entregas:1};
 const kinds=kind==='mixta'?['webcode','qa','test']:[kind];if(kind!=='legacy')config.apartados=kinds.map(type=>definitions[type]);
 files.set('config.json',JSON.stringify(config));files.set('enunciado.html','<p>Completa la actividad.</p>');files.set('codigo.html','<p>Inicial</p>');
 for(const type of kinds){const section=definitions[type];if(!section)continue;const base='apartados/'+section.id+'/';files.set(base+'enunciado.html','<p>Completa el apartado.</p>');
  if(type==='webcode'){files.set(base+'codigo.html','<p>Inicial</p>');files.set(base+'codigo.css','');files.set(base+'codigo.js','');}
  else files.set(base+'preguntas.json',JSON.stringify([{id:'q1',enunciado:'Respuesta de prueba',...(type==='test'?{opciones:['Uno','Dos','Tres','Cuatro']}:{})}]));
 }
 class Resources extends ResourceLoader{fetch(url){const p=path.join(root,new URL(url).pathname);return fs.existsSync(p)?Promise.resolve(Buffer.from(fs.readFileSync(p,'utf8').replaceAll("import('./criptografia.mjs')","window.__cryptoModule"))):null;}}
 const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(fs.readFileSync(path.join(root,'base4/index.html'),'utf8'),{url:'https://example.com/base4/?a='+key,resources:new Resources(),runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  Object.defineProperty(w,'crypto',{value:webcrypto});Object.assign(w,{__cryptoModule:import('../motor/criptografia.mjs'),CompressionStream,DecompressionStream,Response,Blob,TextEncoder,TextDecoder,AbortSignal,structuredClone});
  w.Date=class extends Date{static now(){return now;}};w.ResizeObserver=class{observe(){}disconnect(){}};w.scrollTo=()=>{};
  w.setInterval=(fn,ms)=>{intervals.push({fn,ms,active:true});return intervals.length;};w.clearInterval=id=>{if(intervals[id-1])intervals[id-1].active=false;};
  for(const [k,v]of Object.entries(saved))w.localStorage.setItem(k,v);
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};w.HTMLElement.prototype.inert=false;
  Object.defineProperty(w.document,'fullscreenEnabled',{value:true});w.document.hasFocus=()=>true;
  w.HTMLElement.prototype.requestFullscreen=async function(){w.document.fullscreenElement=this;w.document.dispatchEvent(new w.Event('fullscreenchange'));};
  w.document.exitFullscreen=async()=>{w.document.fullscreenElement=null;w.document.dispatchEvent(new w.Event('fullscreenchange'));};
  w.URL.createObjectURL=blob=>{downloads.push({blob});return 'blob:test';};w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){downloads.at(-1).name=this.download;};
  w.fetch=async input=>{const url=new URL(input,'https://example.com/base4/');
   if(url.pathname==='/base4/acceso')return {ok:true,json:async()=>({ok:true,policy:'base4-prefix2-v1'})};
   let text,exists=true;
   if(url.pathname.startsWith(folder)){const p=url.pathname.slice(folder.length);exists=files.has(p);text=files.get(p)||'';}
   else{const p=path.join(root,url.pathname);exists=fs.existsSync(p);text=exists?fs.readFileSync(p,'utf8'):'';if(url.pathname==='/base4/contenido/config.json'){const c=JSON.parse(text);c.delivery={type:'archivo'};text=JSON.stringify(c);}}
   return {status:exists?200:404,ok:exists,text:async()=>text,json:async()=>JSON.parse(text)};
  };
 }});
 const w=dom.window,d=w.document,$=id=>d.getElementById(id);await until(()=>w.Lab?.ready||$('guard-boot-detail').textContent);assert.equal(w.Lab?.ready,true,$('guard-boot-detail').textContent+' '+errors.join('; '));
 const storage=()=>Object.fromEntries(Array.from({length:w.localStorage.length},(_,i)=>{const k=w.localStorage.key(i);return [k,w.localStorage.getItem(k)];}));
 const draft=()=>Object.entries(storage()).find(([k])=>k.includes('-draft-'));
 const login=()=>{$('student').value='alumno@g.educaand.es';$('student').dispatchEvent(new w.Event('input',{bubbles:true}));};
 const edit=(el,value)=>{el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}));};
 const choose=async text=>{Object.defineProperty($('file-delivery-input'),'files',{configurable:true,value:[{name:'pausa.txt',size:text.length,text:async()=>text}]});$('file-delivery-input').dispatchEvent(new w.Event('change'));await until(()=>!$('file-delivery-send').disabled||!/Comprobando/.test($('file-delivery-status').textContent));};
 return {w,d,$,downloads,errors,storage,draft,login,edit,choose,intervals,close:()=>w.close()};
}
const state=app=>JSON.parse(app.draft()[1]);
async function loseFocus(app,ms){
 app.d.hasFocus=()=>false;app.w.dispatchEvent(new app.w.Event('blur'));await until(()=>state(app).pending==='resume');
 now+=ms;for(const timer of app.intervals.filter(t=>t.active&&t.ms===100))timer.fn();
 app.d.hasFocus=()=>true;app.w.dispatchEvent(new app.w.Event('focus'));
 await until(()=>app.$('guard-warning').open&&!app.$('guard-continue').disabled);
 app.$('guard-continue').click();await until(()=>!app.$('answer-fields').disabled);
}
(async()=>{
 for(const [module,kind]of [['diw','legacy'],['dwec','mixta'],['ssii','qa'],['ssii','test']]){
  let app=await boot(module,kind);app.login();assert.equal(app.$('file-delivery-open').hidden,false,'Sin copia local debe aparecer Recuperar');app.$('guard-start').click();await until(()=>!app.$('cuaderno').hidden);
  if(kind==='legacy')app.edit(app.$('html'),'<p>Respuesta conservada</p>');
  else for(const [i,section]of app.w.Lab.sections.entries()){
   app.d.querySelectorAll('#section-nav button')[i].click();
   if(section.type==='webcode')app.edit(app.$('html'),'<p>Respuesta conservada</p>');
   else if(section.type==='qa')app.edit(app.d.querySelector('#question-fields textarea'),'Explicación conservada');
   else app.d.querySelectorAll('#question-fields input')[2].click();
  }
  now+=121000;
  // Descuentos reales del 25 %, seguidos de consumo parcial del margen de 6 s.
  await loseFocus(app,13000);assert.equal(state(app).returnPenalties,1);assert.equal(state(app).returnRemainingMs,9000);assert.equal(state(app).data.elapsed,250500);
  await loseFocus(app,10000);assert.equal(state(app).returnPenalties,2);assert.equal(state(app).returnRemainingMs,6000);assert.equal(state(app).data.elapsed,345375);
  await loseFocus(app,2000);assert.equal(state(app).returnPenalties,2);assert.equal(state(app).returnRemainingMs,4000);assert.equal(state(app).data.elapsed,347375);
  app.$('practice-save').click();app.$('guard-confirm-ok').click();await until(()=>app.downloads.length===1&&app.$('cuaderno').hidden&&!app.$('setup-stage').hidden);
  app.login();assert.equal(app.$('file-delivery-open').hidden,true,'Con borrador local se usa la recuperación automática');assert.match(app.downloads[0].name,/^pausa-.*\.txt$/);
  const secret=app.$('pause-receipt-code').textContent,file=await app.downloads[0].blob.text(),paused=JSON.parse(await (await import('../motor/criptografia.mjs')).decryptDocument(file,secret.replaceAll('-','')));
  assert.equal(paused.state.phase,'paused');assert.equal(paused.activityVersion,'1');assert.equal(paused.state.data.elapsed,347375);assert.equal(paused.state.returnPenalties,2);assert.equal(paused.state.returnRemainingMs,4000);const original=structuredClone(paused.state.data);
  const cache=app.storage();assert.deepEqual(app.errors,[]);app.close();now+=3600000;
  app=await boot(module,kind,{saved:cache});app.login();assert.equal(app.$('file-delivery-open').hidden,true);
  app.$('guard-start').click();await until(()=>!app.$('cuaderno').hidden&&!app.$('answer-fields').disabled);
  const resumed=state(app);assert.equal(resumed.returnPenalties,2);assert.equal(resumed.returnRemainingMs,4000);assert.equal(resumed.data.elapsed,347375);assert.deepEqual(resumed.data.values,original.values);assert.deepEqual(resumed.data.sections,original.sections);app.close();
  // Caché borrada: la copia externa recupera la misma práctica e intento.
  app=await boot(module,kind);assert.equal(app.$('file-delivery-open').hidden,false);await app.choose(file);app.$('pause-key').value=secret;app.$('file-delivery-send').click();await until(()=>!app.$('file-delivery-send').disabled);assert.equal(app.$('student').value,'alumno@g.educaand.es');assert.equal(app.$('file-delivery-send').disabled,false,app.$('file-delivery-status').textContent);
  app.$('file-delivery-send').click();await until(()=>!app.$('cuaderno').hidden);const restored=JSON.parse(app.draft()[1]);
  assert.equal(restored.data.elapsed,347375,'Conserva ambos descuentos; el tiempo cerrado no se descuenta');assert.equal(restored.data.attempt.id,original.attempt.id);assert.equal(restored.data.attempt.token,original.attempt.token);assert.deepEqual(restored.data.values,original.values);assert.deepEqual(restored.data.sections,original.sections);assert.equal(restored.returnPenalties,2);assert.equal(restored.returnRemainingMs,4000);assert.equal(restored.recoveries,paused.state.recoveries+1);assert.deepEqual(app.errors,[]);app.close();
  console.log('OK: '+module+' · '+kind+' · pausa.txt, caché presente/borrada, respuestas, reloj, intento y margen conservados.');
 }
 const app=await boot('dwec','mixta',{pause:false});app.login();assert.equal(app.$('file-delivery-open').hidden,false);assert.equal(app.$('practice-save').hidden,true);app.close();console.log('OK: sin pausa se permite presentar justificante.');
})().catch(e=>{console.error(e);process.exit(1);});
