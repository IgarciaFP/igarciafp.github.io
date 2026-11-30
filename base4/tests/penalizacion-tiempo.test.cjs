const path=require('node:path'),assert=require('node:assert/strict');
// Requiere Playwright: npm install --no-save playwright
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')));}
const fs=require('node:fs/promises'),http=require('node:http'),root=path.resolve(__dirname,'../..');
const {gunzipSync}=require('node:zlib');
const email='igarcas306@g.educaand.es';let base;
const exam='dwec/02-08-examen-ud02-2026-11-27',future='dwec/99-01-prueba-foco';
const futureFiles={
 ['base4/actividades/'+future+'/config.json']:JSON.stringify({title:'Prueba nueva',version:'1',duracion:15,archivos:[]}),
 ['base4/actividades/'+future+'/enunciado.html']:'<p>Actividad nueva sin opciones de pérdida de foco.</p>'
};
// El servidor evita la entrega remota, omite el control de red y activa la pausa SOLO en memoria.
const server=http.createServer(async(req,res)=>{
 try{
  const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'');
  if(!/^(base|base4)\//.test(name))throw Error('Invalid path');
  const file=path.resolve(root,name.endsWith('/')?name+'index.html':name),relative=path.relative(root,file);
  if(relative.startsWith('..')||path.isAbsolute(relative))throw Error('Invalid path');
  let bytes=name in futureFiles?Buffer.from(futureFiles[name]):await fs.readFile(file);
  if(name==='base4/contenido/config.json'){const c=JSON.parse(bytes);c.delivery={type:'archivo'};c.control={};bytes=Buffer.from(JSON.stringify(c));}
  if(name==='base4/actividades/dwec/03-03-repaso-ficha-de-contacto/config.json'){const c=JSON.parse(bytes);c.guardar=true;bytes=Buffer.from(JSON.stringify(c));}
  if(name==='base4/motor/cargador.js'){
   let text=bytes.toString(),begin=text.indexOf('    // Sin respuesta positiva del servidor'),end=text.indexOf('    const settingsResponse=',begin);
   assert.ok(begin>0&&end>begin);
   text=text.slice(0,begin)+"    const server='',key='';\n"+text.slice(end);
   const anchor='    window.Lab={config,code,sections,sectionMode,ready:false};';assert.ok(text.includes(anchor));
   text=text.replace(anchor,"    config.control=null;config.delivery={type:'archivo',requireAttemptLimit:false,requireEncryptedStorage:false};\n"+anchor);bytes=Buffer.from(text);
  }
  res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript':file.endsWith('.json')?'application/json':file.endsWith('.css')?'text/css':'text/html','Cache-Control':'no-store'});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
let browser;
async function boot(context,language='es',activity='dwec/03-03-repaso-ficha-de-contacto'){
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+activity+'&lang='+language);await identify(page);assert.equal(await page.evaluate(()=>window.Lab.config.guard.returnSeconds),12);return {page,errors};
}
async function identify(page){await page.locator('#student').waitFor({state:'visible'});await page.locator('#student').fill(email);await page.waitForFunction(()=>window.Lab?.ready);await page.locator('#guard-start').click();}
const state=page=>page.evaluate(()=>{const c=window.Lab.config;return JSON.parse(localStorage.getItem(c.storage.key+'-draft-'+encodeURIComponent(c.version)+'-'+encodeURIComponent(document.getElementById('student').value)));});
async function focusLoss(page){await page.evaluate(()=>{window.__focused=false;window.dispatchEvent(new Event('blur'));});await page.waitForFunction(()=>document.getElementById('answer-fields').disabled);await page.waitForTimeout(300);}
async function exceed(page,seconds,expectWarning=true){await page.evaluate(seconds=>{window.__offset+=seconds*1000;sessionStorage.setItem('qa-clock-offset',window.__offset);window.__focused=true;window.dispatchEvent(new Event('focus'));},seconds);if(expectWarning)await page.locator('#guard-warning').waitFor({state:'visible'});}
async function pause(page,downloads){
 const pending=page.waitForEvent('download');await page.locator('#practice-save').click();await page.locator('#guard-confirm-ok').click();
 const download=await pending;assert.equal(download.suggestedFilename(),'entrega.txt');const bytes=await fs.readFile(await download.path());
 const prefix=await page.evaluate(()=>window.Lab.config.format.report),saved=JSON.parse(gunzipSync(Buffer.from(bytes.toString().slice(prefix.length),'base64url')));
 await page.locator('#setup-stage').waitFor({state:'visible'});assert.equal(saved.state.phase,'paused');downloads.length=0;return {bytes,saved};
}
async function checkContinuity(page,downloads){
 // Dos descuentos ya aceptados: el margen completo es 6 s. Consume solo 2 s.
 await focusLoss(page);await exceed(page,2);await page.locator('#guard-continue').click();await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
 const before=await state(page);assert.equal(before.returnPenalties,2);assert.equal(before.returnRemainingMs,4000);
 const first=await pause(page,downloads);let expected=first.saved.state;
 assert.equal(expected.returnPenalties,2);assert.equal(expected.returnRemainingMs,4000);
 const assertSame=async label=>{const current=await state(page);assert.equal(current.returnPenalties,2,label);assert.equal(current.returnRemainingMs,expected.returnRemainingMs,label);assert.equal(current.data.elapsed,expected.data.elapsed,label);assert.equal(current.data.attempt.id,expected.data.attempt.id,label);assert.equal(await page.locator('#js').inputValue(),'// Respuesta conservada');};
 // Pausar y continuar en el mismo navegador no repone los 4 s ni vuelve a descontar.
 await identify(page);await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);await assertSame('Pausa y continuación');
 // Recarga real del navegador mientras el intento sigue activo.
 await page.reload();await identify(page);await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);await assertSame('Recarga del intento activo');
 // Recarga con el aviso pendiente: consume otro segundo sin aceptar ni aplicar descuento.
 await focusLoss(page);await page.evaluate(()=>{window.__offset+=1000;sessionStorage.setItem('qa-clock-offset',window.__offset);});
 await page.reload();await identify(page);await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
 expected={...expected,returnRemainingMs:3000,data:{...expected.data,elapsed:expected.data.elapsed+1000}};
 await assertSame('Recarga durante pérdida de foco');
 // Archivo real de pausa, caché borrada y una hora fuera de la práctica.
 const backup=await pause(page,downloads);assert.equal(backup.saved.state.data.elapsed,expected.data.elapsed);
 await page.evaluate(()=>{localStorage.clear();window.__offset+=3600000;sessionStorage.setItem('qa-clock-offset',window.__offset);});
 await page.reload();await page.waitForFunction(()=>window.Lab?.ready);
 await page.locator('#file-delivery-input').setInputFiles({name:'entrega.txt',mimeType:'text/plain',buffer:backup.bytes});
 await page.locator('#file-delivery-send').click();await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);await assertSame('Recuperación de entrega.txt sin caché');
 console.log('OK: pausa, recarga activa, recarga durante aviso y recuperación real de entrega.txt conservan ambos descuentos, el margen parcial de 4/3 s y el mismo intento; sin descuento duplicado.');
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 base='http://127.0.0.1:'+server.address().port+'/base4/?a=';
 browser=await chromium.launch({channel:'msedge',headless:true});
 const context=await browser.newContext({viewport:{width:1280,height:950}});
 await context.addInitScript(()=>{if(window!==window.top)return;window.__offset=Number(sessionStorage.getItem('qa-clock-offset')||0);window.__focused=true;Date.now=()=>1800000000000+window.__offset;document.hasFocus=()=>window.__focused;});
 const {page,errors}=await boot(context),downloads=[];page.on('download',d=>downloads.push(d));
 await page.locator('#cuaderno').waitFor({state:'visible'});assert.equal((await state(page)).returnRemainingMs,12000);
 await page.locator('[data-editor=js]').click();await page.locator('#js').fill('// Respuesta conservada');
 for(let n=1;n<=3;n++){
  await focusLoss(page);await exceed(page,[13,10,7,4][n-1]);
  let saved=await state(page);assert.equal(saved.phase,'active');assert.equal(saved.pending,'penalty');assert.equal(saved.returnPenalties,n-1);assert.equal(downloads.length,0);
  assert.match(await page.locator('#guard-warning-text').textContent(),/25 % del tiempo restante/);
  assert.match(await page.locator('#guard-warning-count').textContent(),new RegExp(String(12-3*n)+' segundos'));
  if(n===2){
   await page.reload();await identify(page);await page.locator('#guard-warning').waitFor({state:'visible'});
   saved=await state(page);assert.equal(saved.pending,'penalty');assert.equal(saved.returnPenalties,1);assert.equal(saved.phase,'active');
  }
  const before=saved.data.elapsed;
  const remaining=await page.evaluate(()=>{const c=window.Lab.config,key=c.storage.key+'-draft-'+encodeURIComponent(c.version)+'-'+encodeURIComponent(document.getElementById('student').value),state=JSON.parse(localStorage.getItem(key));return c.durationMs-state.data.elapsed;});
  if(n===3){
   await page.evaluate(async()=>{await document.exitFullscreen();window.__originalRequest=document.documentElement.requestFullscreen;document.documentElement.requestFullscreen=async()=>{throw Error('Permiso denegado de prueba');};});
   await page.locator('#guard-continue').click();await page.waitForFunction(()=>!document.getElementById('guard-continue').disabled);
   assert.equal((await state(page)).returnPenalties,n-1);assert.equal((await state(page)).pending,'penalty');
   await page.evaluate(()=>{document.documentElement.requestFullscreen=window.__originalRequest;});
   await page.locator('#guard-continue').click();
  }else
  await page.locator('#guard-continue').evaluate(button=>{button.click();button.click();});
  await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
  saved=await state(page);assert.equal(saved.phase,'active');assert.equal(saved.pending,null);assert.equal(saved.returnPenalties,n);
  assert.equal(saved.returnRemainingMs,(12-3*n)*1000);assert.ok(Math.abs(saved.data.elapsed-before-remaining*.25)<2000,JSON.stringify({before,after:saved.data.elapsed,remaining}));
  assert.equal(await page.locator('#js').inputValue(),'// Respuesta conservada');assert.equal(downloads.length,0);
  console.log('OK: penalización '+n+' aplicada una vez; margen '+saved.returnRemainingMs/1000+' s; respuestas conservadas.');
  if(n===2)await checkContinuity(page,downloads);
 }
 await focusLoss(page);await exceed(page,4,false);
 await page.waitForFunction(()=>document.getElementById('delivery-stage').hidden===false);await page.waitForTimeout(300);
 assert.equal(downloads.length,1);assert.deepEqual(errors,[]);
 console.log('OK: el último margen de 3 segundos termina con una única entrega automática.');
 await context.close();
 const enContext=await browser.newContext();await enContext.addInitScript(()=>{window.__offset=0;window.__focused=true;const now=Date.now.bind(Date);Date.now=()=>now()+window.__offset;document.hasFocus=()=>window.__focused;});
 const en=await boot(enContext,'en',exam);await focusLoss(en.page);await exceed(en.page,13);
 assert.equal(await en.page.locator('#guard-continue').textContent(),'Accept');assert.match(await en.page.locator('#guard-warning-text').textContent(),/25% of your remaining time/);assert.match(await en.page.locator('#guard-warning-count').textContent(),/9 seconds/);assert.deepEqual(en.errors,[]);await enContext.close();
 console.log('OK: aviso y aceptación en inglés.');
 const legacyContext=await browser.newContext();await legacyContext.addInitScript(()=>{window.__offset=0;window.__focused=true;const now=Date.now.bind(Date);Date.now=()=>now()+window.__offset;document.hasFocus=()=>window.__focused;});
 await legacyContext.route('**/02-08-examen-ud02-2026-11-27/config.json*',async route=>{const response=await route.fetch();const config=await response.json();config.penalizacionSalidaMinutos=0;config.penalizacionSalidaPorcentaje=0;await route.fulfill({json:config});});
 const legacy=await boot(legacyContext,'es',exam),legacyDownloads=[];legacy.page.on('download',d=>legacyDownloads.push(d));await focusLoss(legacy.page);await exceed(legacy.page,13,false);
 await legacy.page.waitForFunction(()=>document.getElementById('delivery-stage').hidden===false);await legacy.page.waitForTimeout(300);
 assert.equal(legacyDownloads.length,1);assert.deepEqual(legacy.errors,[]);await legacyContext.close();
 console.log('OK: la excepción explícita con porcentaje 0 conserva la entrega automática anterior.');
 const futureContext=await browser.newContext();await futureContext.addInitScript(()=>{window.__offset=0;window.__focused=true;const now=Date.now.bind(Date);Date.now=()=>now()+window.__offset;document.hasFocus=()=>window.__focused;});
 const created=await boot(futureContext,'es',future);assert.equal(await created.page.evaluate(()=>window.Lab.config.guard.returnPenaltyPercent),25);
 await focusLoss(created.page);await exceed(created.page,13);await created.page.locator('#guard-continue').click();await created.page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
 const resumed=await state(created.page);assert.equal(resumed.returnPenalties,1);assert.equal(resumed.returnRemainingMs,9000);assert.equal(resumed.phase,'active');assert.deepEqual(created.errors,[]);await futureContext.close();
 console.log('OK: una actividad futura sin opciones hereda el 25 % y recupera el mismo intento con 9 segundos.');
 await browser.close();
})().catch(async error=>{console.error(error);await browser?.close();process.exitCode=1;}).finally(()=>new Promise(resolve=>server.close(resolve)));
