// Ejecutar con node --test base4/tests/pausa-maxima.test.cjs.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'../motor',name),'utf8');
function memory(){const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
function harness({storage=memory(),now=()=>1000000,maxPauseMs=300000,enabled=true}={}){
 const nodes=new Map();
 function node(id){if(!nodes.has(id))nodes.set(id,{value:'',hidden:false,inert:false,open:false,listeners:{},addEventListener(e,f){(this.listeners[e]??=[]).push(f)},replaceChildren(){},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}
 const root={requestFullscreen:async()=>{document.fullscreenElement=root}};
 const document={documentElement:root,fullscreenElement:null,fullscreenEnabled:true,visibilityState:'visible',hasFocus:()=>true,getElementById:node,createElement:()=>node(Symbol()),addEventListener(){},exitFullscreen:async()=>{document.fullscreenElement=null}};
 const window={addEventListener(){}};
 class TestDate extends Date{static now(){return now()}}
 const context={window,document,localStorage:storage,Date:TestDate,HTMLElement:function(){},structuredClone,URL,setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){}};
 context.HTMLElement.prototype.inert=false;
 vm.runInNewContext(source('borradores.js'),context);
 vm.runInNewContext(source('seguridad.js'),context);
 const config={storage:{key:'test',legacyKey:'old'},version:'1',id:'test',format:{save:'SAVE'},guard:{returnSeconds:3},allowSaveRecovery:enabled,maxPauseMs,requireFullName:false};
 let data={values:{student:'a@example.com',txt:'Respuesta'},elapsed:60000,started:null},state,passwordOK=false,enabledEditor=false;
 node('student').value=data.values.student;
 const adapter={config,browserDrafts:window.LabDrafts.create(config,storage,now),empty:()=>structuredClone(data),snapshot:()=>structuredClone(data),sanitize:structuredClone,restore:d=>{data=structuredClone(d)},canStart:()=>true,validEmail:()=>true,checkUnlockPassword:()=>passwordOK,
 setEnabled:v=>{enabledEditor=v},startClock:()=>{data.started=now()},stopClock:()=>{if(data.started!==null)data.elapsed+=Math.max(0,now()-data.started);data.started=null},timeSpent:()=>data.elapsed+(data.started===null?0:Math.max(0,now()-data.started)),timeLimitMs:()=>5400000,
 afterRender:s=>{state=structuredClone(s)},onReset(){},onAttemptStart(){},forcedError:e=>{throw e},deliveryPanel:true,allowSubmittedRecovery:false};
 const guard=window.createPracticeGuard(adapter);
 return {guard,storage,node,state:()=>state,data:()=>data,editable:()=>enabledEditor,setPassword:v=>{passwordOK=v},login:()=>node('guard-start').listeners.click[0](),async unlock(){node('guard-continue').listeners.click[0]();for(let i=0;i<8;i++)await Promise.resolve()}};
}
test('Antes del límite se recupera sin contraseña y no se consume tiempo de trabajo en pausa',async()=>{
 let now=1000000;const h=harness({now:()=>now});await h.login();now+=10000;
 await h.guard.pausePractice();const spent=h.data().elapsed;now+=299999;
 assert.equal(await h.guard.recoverPractice(),true);assert.equal(h.state().pending,null);
 assert.equal(h.data().elapsed,spent);assert.equal(h.state().recoveries,1);assert.equal(h.editable(),true);
});
test('Al alcanzar el límite bloquea, exige contraseña correcta y conserva las respuestas',async()=>{
 let now=1000000;const h=harness({now:()=>now});await h.login();await h.guard.pausePractice();now+=300000;
 assert.equal(await h.guard.recoverPractice(),'password-required');assert.equal(h.state().phase,'paused');assert.equal(h.state().pending,'password');assert.equal(h.state().passwordLockedAt,1300000);assert.equal(h.node('guard-warning').open,true);assert.equal(h.editable(),false);
 const spent=h.data().elapsed;await h.unlock();assert.equal(h.state().pending,'password');assert.equal(h.state().recoveries,0);
 now+=60000;h.setPassword(true);await h.unlock();assert.equal(h.state().phase,'active');assert.equal(h.state().pending,null);assert.equal(h.state().pausedAt,null);assert.equal(h.state().passwordLockedAt,null);assert.equal(h.editable(),true);assert.equal(h.data().elapsed,spent);assert.equal(h.data().values.txt,'Respuesta');assert.equal(h.state().recoveries,1);
 await h.guard.pausePractice();assert.equal(h.state().pausedAt,now);now+=299999;assert.equal(await h.guard.recoverPractice(),true);
});
test('Recargar y volver desde el login no reinicia el límite de pausa',async()=>{
 let now=1000000;const a=harness({now:()=>now});await a.login();await a.guard.pausePractice();now+=300001;
 const b=harness({storage:a.storage,now:()=>now});assert.equal(await b.login(),'password-required');assert.equal(b.state().pending,'password');
 const c=harness({storage:a.storage,now:()=>now});assert.equal(await c.login(),'password-required');assert.equal(c.state().pausedAt,1000000);assert.equal(c.state().passwordLockedAt,1300000);
});
test('Un archivo importado en otro navegador mantiene el inicio de pausa',async()=>{
 let now=1000000;const a=harness({now:()=>now});await a.login();await a.guard.pausePractice();const text=a.guard.exportPractice();now+=300001;
 const b=harness({now:()=>now});b.guard.importPractice(text);assert.equal(await b.guard.recoverPractice(),'password-required');assert.equal(b.state().pausedAt,1000000);
});
test('Los archivos anteriores usan savedAt y los que carecen de fecha requieren contraseña',async()=>{
 let now=1000000;const a=harness({now:()=>now});await a.login();await a.guard.pausePractice();const saved=JSON.parse(a.guard.exportPractice());delete saved.state.pausedAt;now+=300001;
 const b=harness({now:()=>now});b.guard.importPractice(JSON.stringify(saved));assert.equal(await b.guard.recoverPractice(),'password-required');
 saved.state.savedAt=null;const c=harness({now:()=>now});c.guard.importPractice(JSON.stringify(saved));assert.equal(await c.guard.recoverPractice(),'password-required');
});
test('Respeta el límite configurado y no lo aplica si guardar está desactivado',async()=>{
 let now=1000000;const a=harness({now:()=>now,maxPauseMs:600000});await a.login();await a.guard.pausePractice();now+=300001;assert.equal(await a.guard.recoverPractice(),true);
 const b=harness({now:()=>now,enabled:false});await b.login();await b.guard.pausePractice();now+=900000;assert.equal(await b.guard.recoverPractice(),true);
});

test('El cronómetro muestra horas, minutos y segundos, y se oculta al desbloquear',()=>{
 const code=source('laboratorio.js').split('function updateLockClock(){')[1].split('function startClock(){')[0];
 const output={};let now=1000000;
 const context={$:()=>output,Date:{now:()=>now},lockStartedAt:now,uiLanguage:'es'};
 vm.createContext(context);vm.runInContext('function updateLockClock(){'+code,context);
 vm.runInContext('updateLockClock()',context);assert.equal(output.textContent,'Tiempo sin desbloquear: 00:00:00');
 now+=3661000;vm.runInContext('updateLockClock()',context);assert.equal(output.textContent,'Tiempo sin desbloquear: 01:01:01');
 context.uiLanguage='en';vm.runInContext('updateLockClock()',context);assert.equal(output.textContent,'Time locked: 01:01:01');
 context.lockStartedAt=null;vm.runInContext('updateLockClock()',context);assert.equal(output.hidden,true);assert.equal(output.textContent,'');
});
