const {chromium}=require('playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
// Ejecutar con node base5/tests/paneles-browser.test.cjs (requiere Playwright).
const root=path.resolve(__dirname,'../..');
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{}),args:['--no-sandbox']});let page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});
let mode='webcode';
const routeHandler=async route=>{
 const u=new URL(route.request().url()),p=u.pathname;
 if(p==='/base4/acceso')return route.fulfill({json:{ok:true,policy:'base4-prefix2-v1'}});
 if(p==='/base5/contenido/config.json'){const c=JSON.parse(fs.readFileSync(path.join(root,'base5/contenido/config.json')));c.delivery={type:'archivo'};return route.fulfill({json:c})}
 if(p==='/base5/actividades/diw/01-01-prueba/config.json')return route.fulfill({json:{title:'Prueba de pausa',version:'1',guardar:true,duracion:90,pausaMaxima:5,archivos:[],unidad:1,...(mode==='qa'?{apartados:[{id:'uno',tipo:'qa',titulo:'Primero'},{id:'dos',tipo:'qa',titulo:'Segundo'}]}:{})}});
 if(p==='/base5/actividades/diw/01-01-prueba/enunciado.html')return route.fulfill({body:'<h2>Prueba de paneles</h2>'+('<p>Enunciado largo para comprobar las barras de desplazamiento.</p>'.repeat(40)),contentType:'text/html'});
 if(mode==='qa'&&p.endsWith('/preguntas.json'))return route.fulfill({json:[{id:'q1',enunciado:'Explica el código',codigo:'let total=0;\n'.repeat(35)},{id:'q2',enunciado:'Segunda pregunta'}]});
 if(mode==='qa'&&p.includes('/apartados/')&&p.endsWith('/enunciado.html'))return route.fulfill({body:'<p>Contesta las preguntas.</p>',contentType:'text/html'});
 if(p==='/ciclos/diw/u01_es.html')return route.fulfill({body:'<!doctype html><title>Tema</title><h1>Tema de prueba</h1>'+('<p>Contenido largo del tema.</p>'.repeat(100)),contentType:'text/html'});
 const file=path.join(root,p.endsWith('/')?p+'index.html':p);
 if(fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({body:fs.readFileSync(file),contentType:({'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream'});
 return route.fulfill({status:404,body:''});
};
await page.route('**/*',routeHandler);
await page.goto('http://127.0.0.1:8123/base5/?a=diw/01-01-prueba');
await page.waitForFunction(()=>window.Lab?.ready,{timeout:15000});
await page.locator('#student').fill('prueba@g.educaand.es');await page.locator('#guard-start').click();
await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
await page.locator('#html').fill('<p>Respuesta conservada</p>');

const panel=key=>page.locator(key);
const editor=page.locator('#editor-title').locator('..').locator('..');
const result=page.locator('#preview-title').locator('..').locator('..');
async function bounded(locator){const r=await locator.boundingBox(),v=page.viewportSize();assert.ok(r.width<=v.width+1&&r.height<=v.height+1,JSON.stringify(r));assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=v.width+1&&r.y+r.height<=v.height+1,JSON.stringify(r));}
async function drag(locator,dx,dy){const r=await locator.boundingBox();await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(r.x+r.width/2+dx,r.y+r.height/2+dy,{steps:10});await page.mouse.up();}
assert.equal(await page.locator('#statement-pin').count(),1);assert.equal(await page.locator('#editor-pin').count(),1);assert.equal(await page.locator('#preview-pin').count(),1);assert.equal(await page.locator('#console-pin').count(),1);
await page.locator('#statement-pin').click();assert.equal(await page.locator('#statement').evaluate(e=>e.classList.contains('is-floating')),true);
await drag(page.locator('#statement>.workspace-header .workspace-move'),-1500,-1200);await bounded(page.locator('#statement'));
await drag(page.locator('#statement>.workspace-resize'),1600,1300);await bounded(page.locator('#statement'));
assert.equal(await page.locator('#statement>.workspace-body').evaluate(e=>getComputedStyle(e).overflowY),'auto');
assert.equal(await page.locator('#statement').evaluate(e=>[e,...e.querySelectorAll('.workspace-body,#activity-text')].some(n=>n.scrollHeight>n.clientHeight&&getComputedStyle(n).overflowY==='auto')),true);
await page.locator('#statement-pin').click();assert.equal(await page.locator('#statement').evaluate(e=>e.classList.contains('is-floating')),false);
await page.locator('#editor-pin').click();await drag(editor.locator(':scope>.workspace-header .workspace-move'),-500,-600);await bounded(editor);
const ew=(await editor.boundingBox()).width;await editor.locator(':scope>.workspace-resize').press('ArrowLeft');assert.equal((await editor.boundingBox()).width,ew-10);
await page.locator('#editor-pin').click();
await page.locator('#js').evaluate(e=>{e.value='window.testCounter=1;';e.dispatchEvent(new Event('input',{bubbles:true}))});
await page.locator('#preview-run').click();await page.waitForTimeout(300);
const preview=page.frameLocator('#preview');await preview.locator('body').waitFor();await preview.locator('body').evaluate(()=>window.testCounter=99);
await page.locator('#preview-pin').click();await drag(result.locator(':scope>.workspace-header .workspace-move'),300,-300);await bounded(result);
assert.equal(await preview.locator('body').evaluate(()=>window.testCounter),99);
await drag(result.locator(':scope>.workspace-resize'),1000,1000);await bounded(result);
await page.locator('#preview-pin').click();assert.equal(await preview.locator('body').evaluate(()=>window.testCounter),99);
await page.locator('#console-pin').click();await drag(page.locator('#console-box>.workspace-header .workspace-move'),-500,-400);await bounded(page.locator('#console-box'));await page.locator('#console-pin').click();
await page.locator('[data-tool=apuntes]').click();await page.locator('#unit-notes-dialog .unit-notes-frame').waitFor();
await page.locator('[data-tool=calculadora]').click();assert.equal(await page.locator('#unit-notes-dialog').isVisible(),true);assert.equal(await page.locator('#tool-dialog').isVisible(),true);await page.locator('#tool-dialog>header>button').click();
assert.equal(await page.locator('#unit-notes-dialog').evaluate(e=>e.matches(':modal')),false);assert.equal(await page.locator('#unit-notes-dialog').evaluate(e=>e.classList.contains('is-floating')),true);
assert.equal(await page.locator('#unit-notes-dialog .workspace-pin').isVisible(),false);
await drag(page.locator('#unit-notes-dialog>.workspace-header .workspace-move'),1000,1000);await bounded(page.locator('#unit-notes-dialog'));
await drag(page.locator('#unit-notes-dialog>.workspace-resize'),2000,2000);await bounded(page.locator('#unit-notes-dialog'));
await page.setViewportSize({width:390,height:600});await page.waitForTimeout(300);await bounded(page.locator('#unit-notes-dialog'));
if(process.env.PANEL_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.PANEL_SCREENSHOT_DIR,'paneles-mobile.png')});
await page.setViewportSize({width:1280,height:900});await page.waitForTimeout(300);
await page.locator('#unit-notes-dialog>header>button').click();
assert.equal(await page.locator('#html').inputValue(),'<p>Respuesta conservada</p>');
assert.equal(await page.evaluate(()=>JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.includes('-draft-'))]).count),0);assert.equal(errors.length,0,errors.join('\n'));
if(process.env.PANEL_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.PANEL_SCREENSHOT_DIR,'paneles-desktop.png')});
await page.close();mode='qa';page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',routeHandler);
await page.goto('http://127.0.0.1:8123/base5/?a=diw/01-01-prueba');await page.waitForFunction(()=>window.Lab?.ready);
await page.locator('#student').fill('prueba@g.educaand.es');await page.locator('#guard-start').click();await page.waitForFunction(()=>!document.getElementById('question-fields').disabled);
const q=page.locator('[data-panel-key="uno:q1"]');await q.locator('.workspace-pin').waitFor();await q.locator('textarea').fill('Mi respuesta');
await q.locator('.workspace-pin').click();await drag(q.locator('.workspace-move'),350,-100);await bounded(q);const position=await q.boundingBox();
await page.locator('#section-nav button').filter({hasText:'Segundo'}).click();await page.locator('[data-panel-key="dos:q1"] .workspace-pin').waitFor();
await page.locator('#section-nav button').filter({hasText:'Primero'}).click();await q.locator('.workspace-pin').waitFor();
assert.equal(await q.evaluate(e=>e.classList.contains('is-floating')),true);assert.equal(await q.locator('textarea').inputValue(),'Mi respuesta');assert.equal((await q.boundingBox()).x,position.x);
await page.setViewportSize({width:320,height:480});await page.waitForTimeout(300);await bounded(q);
for(const el of await page.locator('.workspace-panel:visible').all()){const r=await el.boundingBox();assert.ok(r.width<=320&&r.height<=480,JSON.stringify(r));}
assert.equal(errors.length,0,errors.join('\n'));
console.log('OK: pins, ratón, teclado, consola, preguntas dinámicas, pantalla pequeña, tema simultáneo y respuestas/iframe conservados.');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
