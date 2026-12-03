const path=require('node:path'),assert=require('node:assert/strict');
// Requiere Playwright: npm install --no-save playwright
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')));}
const fs=require('node:fs/promises'),http=require('node:http'),root=path.resolve(__dirname,'../..');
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
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 base='http://127.0.0.1:'+server.address().port+'/base4/?a=';
 browser=await chromium.launch({channel:'msedge',headless:true});
 const context=await browser.newContext({viewport:{width:1280,height:950}});
 await context.addInitScript(()=>{if(window!==window.top)return;window.__offset=Number(sessionStorage.getItem('qa-clock-offset')||0);window.__focused=true;Date.now=()=>Date.UTC(2026,11,3,12)+window.__offset;document.hasFocus=()=>window.__focused;});
 const {page,errors}=await boot(context),downloads=[];page.on('download',d=>downloads.push(d));
 await page.locator('#cuaderno').waitFor({state:'visible'});assert.equal((await state(page)).returnRemainingMs,12000);
 await page.locator('[data-editor=js]').click();await page.locator('#js').fill('// Respuesta conservada');
 await focusLoss(page);await exceed(page,11);
 assert.equal(await page.locator('#guard-password').isVisible(),false);
 await page.locator('#guard-continue').click();
 await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
 for(let incident=0;incident<2;incident++){
  await focusLoss(page);await exceed(page,12);
  await page.locator('#guard-password').waitFor({state:'visible'});
  assert.equal((await state(page)).pending,'password');
  if(incident===0){
   await page.reload();await identify(page);
   await page.locator('#guard-password').waitFor({state:'visible'});
  }
  await page.locator('#guard-password').fill('incorrecta');await page.locator('#guard-continue').click();
  assert.equal(await page.locator('#answer-fields').isDisabled(),true);
  await page.locator('#guard-password').fill('7ea3c');await page.locator('#guard-password').press('Enter');
  await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
  assert.equal((await state(page)).returnRemainingMs,12000);
  assert.equal(await page.locator('#js').inputValue(),'// Respuesta conservada');
 }
 assert.deepEqual(errors,[]);assert.equal(downloads.length,0);
 await browser.close();
})().catch(async error=>{console.error(error);await browser?.close();process.exitCode=1;}).finally(()=>new Promise(resolve=>server.close(resolve)));
