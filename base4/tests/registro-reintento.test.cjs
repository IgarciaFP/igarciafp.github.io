const assert=require('node:assert/strict');
const {boot,until,advance}=require('./borradores.test.cjs');
const email='registro@g.educaand.es';
async function scenario(lost){
 const rows=new Map(),starts=[],deliveries=[];
 let busy=true;
 const receiver={
  configured:()=>true,
  status:async(_,q)=>({used:rows.size,limit:1,attemptStatus:rows.get(q.attemptId)?.status||null}),
  start:async(_,e)=>{
   const {attemptId}=JSON.parse(e.payload);
   starts.push([attemptId,e.attemptToken]);
   if(!busy||lost){
    if(!rows.has(attemptId))rows.set(attemptId,{token:e.attemptToken,status:'started'});
    assert.equal(rows.get(attemptId).token,e.attemptToken);
   }
   if(busy)throw Error(lost?'NETWORK':'BUSY');
   return {number:1,limit:1,status:'started',attemptId};
  },
  send:async(_,e)=>{
   const row=rows.get(JSON.parse(e.payload).attemptId);
   assert.equal(row.token,e.attemptToken);
   deliveries.push(e.submissionId);row.status='submitted';
   if(deliveries.length===1)throw Error('NETWORK');
   return {submissionId:e.submissionId,receivedAt:new Date().toISOString()};
  }
 };
 let app=await boot({},receiver);await app.login(email);
 app.$('guard-start').click();
 await until(()=>app.$('guard-action-status').textContent.includes(lost?'NETWORK':'BUSY'));
 assert.equal(starts.length,2);assert.equal(rows.size,lost?1:0);
 const cache=app.storage(),key=app.key(email);app.close();
 if(!lost){
  const legacy=JSON.parse(cache[key]);delete legacy.registrationPending;
  cache[key]=JSON.stringify(legacy);
 }
 busy=false;advance(3600000);
 app=await boot(cache,receiver);await app.login(email);await app.start();
 const saved=JSON.parse(app.w.localStorage.getItem(key));
 assert.equal(saved.count,0);assert.equal(saved.data.elapsed,0);
 assert.equal(rows.size,1);assert.equal(starts.length,3);
 for(const entry of starts)assert.deepEqual(entry,starts[0]);
 app.edit('// Respuesta conservada');app.$('practice-finish').click();app.$('action-confirm-accept').click();
 await until(()=>app.$('delivery-stage').dataset.state==='success'&&app.downloads.length===1);
 assert.equal(deliveries.length,2);assert.equal(deliveries[0],deliveries[1]);assert.equal(rows.size,1);
 assert.deepEqual(app.errors,[]);app.close();
}
(async()=>{await scenario(false);await scenario(true);console.log('OK: registro interrumpido, confirmación perdida y entrega repetida con una sola fila.');})().catch(error=>{console.error(error);process.exit(1)});
