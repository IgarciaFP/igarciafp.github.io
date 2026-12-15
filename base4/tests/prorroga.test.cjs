// Ejecutar con node --test base4/tests/prorroga.test.cjs.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'../motor',name),'utf8');
function memory(){const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
function harness({storage=memory(),now=()=>1000000,maxPauseMs=300000,enabled=true}={}){
 let tick,sends=0;
 const nodes=new Map();
 function node(id){if(!nodes.has(id))nodes.set(id,{value:'',hidden:false,inert:false,open:false,listeners:{},addEventListener(e,f){(this.listeners[e]??=[]).push(f)},replaceChildren(){},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}
 const root={requestFullscreen:async()=>{document.fullscreenElement=root}};
 const document={documentElement:root,fullscreenElement:null,fullscreenEnabled:true,visibilityState:'visible',hasFocus:()=>true,getElementById:node,createElement:()=>node(Symbol()),addEventListener(){},exitFullscreen:async()=>{document.fullscreenElement=null}};
 const window={addEventListener(){}};
 class TestDate extends Date{static now(){return now()}}
 const context={window,document,localStorage:storage,Date:TestDate,HTMLElement:function(){},structuredClone,URL,setInterval:(fn,ms)=>{if(ms===250)tick=fn;return 1},clearInterval(){},setTimeout:()=>1,clearTimeout(){}};
 context.HTMLElement.prototype.inert=false;
 vm.runInNewContext(source('borradores.js'),context);
 vm.runInNewContext(source('seguridad.js'),context);
 const config={storage:{key:'test',legacyKey:'old'},version:'1',id:'test',format:{save:'SAVE'},guard:{returnSeconds:3},allowSaveRecovery:enabled,maxPauseMs,requireFullName:false};
 let data={values:{student:'a@example.com',txt:'Respuesta'},elapsed:60000,started:null},state,passwordOK=false,enabledEditor=false;
 node('student').value=data.values.student;
 const adapter={config,browserDrafts:window.LabDrafts.create(config,storage,now),empty:()=>structuredClone(data),snapshot:()=>structuredClone(data),sanitize:structuredClone,restore:d=>{data=structuredClone(d)},canStart:()=>true,validEmail:()=>true,checkUnlockPassword:()=>passwordOK,
 setEnabled:v=>{enabledEditor=v},startClock:()=>{data.started=now()},stopClock:(at=now())=>{if(data.started!==null)data.elapsed+=Math.max(0,at-data.started);data.started=null},timeSpent:()=>data.elapsed+(data.started===null?0:Math.max(0,now()-data.started)),timeLimitMs:()=>5400000+(data.extraMs||0),grantExtraTime(){data.extraMs=(data.extraMs||0)+600000},makeReport:async()=>"informe",setReport(){},downloadReport:async()=>{sends++},
 afterRender:s=>{state=structuredClone(s)},onReset(){},onAttemptStart(){},forcedError:e=>{throw e},deliveryPanel:true,allowSubmittedRecovery:false};
 const guard=window.createPracticeGuard(adapter);
 return {tick,sends:()=>sends,guard,storage,node,state:()=>state,data:()=>data,editable:()=>enabledEditor,setPassword:v=>{passwordOK=v},login:()=>node('guard-start').listeners.click[0](),async unlock(){node('guard-continue').listeners.click[0]();for(let i=0;i<8;i++)await Promise.resolve()}};
}

test('El aviso bloquea la edición, conserva el intento y solo concede tiempo con clave',async()=>{
 let now=1000000;const h=harness({now:()=>now});await h.login();
 now+=5340500;h.tick();h.tick();
 assert.equal(h.state().awaitingTimeChoice,true);
 assert.equal(h.editable(),false);assert.equal(h.sends(),0);
 assert.equal(await h.guard.decideTime(true),false);
 const r=harness({storage:h.storage,now:()=>now});await r.login();
 assert.equal(r.state().awaitingTimeChoice,true);assert.equal(r.sends(),0);
 now+=120000;r.setPassword(true);assert.equal(await r.guard.decideTime(true),true);
 assert.equal(r.data().elapsed,5400000);assert.equal(r.data().values.txt,'Respuesta');
 assert.equal(r.editable(),true);assert.equal(r.state().attempt,1);
 now+=599999;r.tick();assert.equal(r.guard.canEdit(),true);
 now++;r.tick();assert.equal(r.state().awaitingTimeChoice,true);
 assert.equal(r.sends(),0);await r.guard.decideTime(false);await r.guard.decideTime(false);
 assert.equal(r.sends(),1);assert.equal(r.state().phase,'submitted');
});
