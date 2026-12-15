const assert=require('node:assert/strict');
const {boot,until,tick,advance}=require('./borradores.test.cjs');
const rows=new Map(),email='prueba@g.educaand.es';
let limit=2,deny=false,reservations=0;
const receiver={
 configured:()=>true,
 status:async(_,q)=>({used:rows.size,limit,attemptStatus:rows.get(q.attemptId)?.status}),
 start:async(_,e)=>{
  reservations++;
  const {attemptId}=JSON.parse(e.payload);
  if(deny||rows.size>=limit)throw Error('ATTEMPTS_EXHAUSTED');
  assert.ok(!rows.has(attemptId));rows.set(attemptId,{status:'started',token:e.attemptToken});
  return {number:rows.size,status:'started',limit};
 },
 send:async(_,e)=>{
  const row=rows.get(JSON.parse(e.payload).attemptId);
  assert.equal(row.status,'started');assert.equal(row.token,e.attemptToken);
  Object.assign(row,{status:'submitted',payload:e.payload});
  return {submissionId:e.submissionId,receivedAt:new Date().toISOString()};
 }
};
async function submit(app){
 app.$('practice-finish').click();app.$('action-confirm-accept').click();
 await until(()=>app.downloads.length===1);
 return app.downloads[0].text();
}
async function load(file){
 const app=await boot({},receiver);await app.login(email);
 const input=app.$('file-delivery-input');
 Object.defineProperty(input,'files',{value:[{size:file.length,text:async()=>file}]});
 input.dispatchEvent(new app.w.Event('change'));
 await until(()=>!app.$('file-delivery-status').textContent.startsWith('Comprobando'));
 return app;
}
function authorize(app){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date(app.w.Date.now()));
 app.$('file-key').value=['year','day','month'].map(k=>Number(parts.find(p=>p.type===k).value).toString(16)).join('');
 app.$('file-delivery-send').click();
}
async function checkPending(){
 limit=1;
 let app=await boot({},receiver);await app.login(email);await app.start();app.edit('// pausa');
 const id=[...rows.keys()][0],token=rows.get(id).token;
 const sameAttempt=()=>{
  const saved=JSON.parse(app.w.localStorage.getItem(app.key(email)));
  assert.equal(saved.data.attempt.id,id);assert.equal(saved.data.attempt.token,token);
  assert.equal(rows.size,1);assert.equal(reservations,1,'Solo se reserva al iniciar');
  assert.equal(app.$('js').value,'// pausa');
 };
 await app.pause();await until(()=>app.downloads.length===1);
 const pause=await app.downloads[0].text();
 assert.match(pause,/^SSII4P1\./);assert.ok(!pause.includes(email));assert.equal(app.$('pause-receipt'),null);
 const {encryptDocument}=await import('../motor/criptografia.mjs');
 const json=JSON.stringify({format:app.w.Lab.config.format.save,version:1,activityVersion:app.w.Lab.config.version,practiceId:app.w.Lab.config.id,state:JSON.parse(app.w.localStorage.getItem(app.key(email)))});
 const secret='ABCDE12345';
 const old=await encryptDocument(json,secret);
 const legacy='SSII3G.'+require('node:zlib').gzipSync(json).toString('base64url');
 await app.start();sameAttempt();app.close();
 app=await load(pause);
 assert.equal(app.$('pause-key-box').hidden,true);
 assert.equal(app.$('file-authorization').hidden,false,app.$('file-delivery-status').textContent);
 app.$('file-key').value='incorrecta';app.$('file-delivery-send').click();await tick();
 assert.match(app.$('file-error').textContent,/incorrecta/);assert.equal(app.$('cuaderno').hidden,true);
 authorize(app);await until(()=>!app.$('cuaderno').hidden);sameAttempt();app.close();
 app=await load(old);
 assert.equal(app.$('pause-key-box').hidden,false);
 app.$('pause-key').value='INCORRECTO';app.$('file-delivery-send').click();
 await until(()=>app.$('file-error').textContent.includes('incorrecto'));
 assert.equal(app.$('cuaderno').hidden,true);
 app.$('pause-key').value=secret;app.$('file-delivery-send').click();
 await until(()=>app.$('pause-key-box').hidden&&!app.$('file-delivery-send').disabled);
 assert.ok(app.$('file-extension').hidden);
 authorize(app);await until(()=>!app.$('cuaderno').hidden);sameAttempt();app.close();
 app=await load(legacy);authorize(app);await until(()=>!app.$('cuaderno').hidden);sameAttempt();app.close();
 const doc=JSON.parse(json);
 doc.state.data.elapsed=doc.state.data.durationMs;
 app=await load(JSON.stringify(doc));
 assert.match(app.$('file-delivery-status').textContent,/mismo intento/);
 app.$('file-key').value='incorrecta';app.$('file-delivery-send').click();await tick();
 assert.match(app.$('file-error').textContent,/incorrecta/);
 authorize(app);await until(()=>!app.$('cuaderno').hidden);sameAttempt();
 assert.equal(app.$('clock').textContent,'10:00');
 const receipt=await submit(app);app.close();
 assert.equal(rows.size,1);assert.equal(rows.get(id).status,'submitted');
 // Un justificante generado localmente no acredita que el envío se haya completado.
 rows.get(id).status='started';
 app=await load(receipt);assert.match(app.$('file-delivery-status').textContent,/mismo intento/);
 authorize(app);await until(()=>!app.$('cuaderno').hidden);sameAttempt();app.close();
 rows.clear();app=await load(legacy);
 assert.ok(app.$('file-delivery-send').disabled);assert.equal(rows.size,0);assert.equal(reservations,1);app.close();
 limit=2;
 console.log('OK: pausa local, TXT, prórroga, envío pendiente y reserva ausente.');
}
(async()=>{
 await checkPending();
 let app=await boot({},receiver);await app.login(email);await app.start();app.edit('// original');
 const file=await submit(app);app.close();
 const original=structuredClone([...rows.values()][0]);
 limit=1;app=await load(file);
 assert.match(app.$('file-delivery-status').textContent,/agotados/);assert.ok(app.$('file-delivery-send').disabled);app.close();
 limit=2;app=await load(file);assert.ok(!app.$('file-extension').hidden,app.$('file-delivery-status').textContent);
 assert.equal(app.$('file-minutes').value,'10');app.$('file-key').value='incorrecta';app.$('file-delivery-send').click();await tick();
 assert.match(app.$('file-error').textContent,/incorrecta/);assert.equal(rows.size,1);
 deny=true;authorize(app);await until(()=>app.$('file-error').textContent.includes('agotados'));
 assert.ok(app.$('cuaderno').hidden);assert.equal(rows.size,1);app.close();
 deny=false;app=await load(file);app.$('file-minutes').value='7';authorize(app);
 await until(()=>!app.$('cuaderno').hidden);
 assert.equal(app.$('js').value,'// original');
 const saved=JSON.parse(app.w.localStorage.getItem(app.key(email)));
 assert.equal(saved.data.extraMs,420000);assert.equal(rows.size,2);
 assert.notEqual(saved.data.attempt.token,original.token);
 app.edit('// corregido');await submit(app);
 assert.deepEqual([...rows.values()][0],original);assert.match([...rows.values()][1].payload,/corregido/);
 app.close();
 rows.clear();app=await boot({},receiver);await app.login(email);await app.start();app.edit('// al vencer');
 advance(app.w.Lab.config.durationMs+1);
 app.intervals.filter(i=>i.ms===250).forEach(i=>i.fn());
 assert.ok(app.$('time-choice').open);app.$('time-submit').click();
 await until(()=>app.downloads.length===1);
 const expired=await app.downloads[0].text();app.close();
 app=await load(expired);assert.match(app.$('file-delivery-status').textContent,/Tiempo agotado/);
 authorize(app);await until(()=>!app.$('cuaderno').hidden);
 assert.equal(app.$('clock').textContent,'10:00');assert.equal(rows.size,2);
 assert.equal(app.$('js').value,'// al vencer');
 app.close();console.log('OK: justificante, clave, límites, nueva reserva y entrega independiente.');
})().catch(err=>{console.error(err);process.exit(1);});
