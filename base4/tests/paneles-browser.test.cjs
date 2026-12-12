const {chromium}=require('playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
// Ejecutar con node base4/tests/paneles-browser.test.cjs (requiere Playwright).
const root=path.resolve(__dirname,'../..');
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{}),args:['--no-sandbox']});let page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});
let mode='webcode';
const routeHandler=async route=>{
 const u=new URL(route.request().url()),p=u.pathname;
 if(p==='/base4/acceso')return route.fulfill({json:{ok:true,policy:'base4-prefix2-v1'}});
 if(p==='/base4/contenido/config.json'){const c=JSON.parse(fs.readFileSync(path.join(root,'base4/contenido/config.json')));c.delivery={type:'archivo'};return route.fulfill({json:c})}
 if(p==='/base4/actividades/diw/01-01-prueba/config.json')return route.fulfill({json:{title:'Prueba de pausa',version:'1',guardar:true,duracion:90,pausaMaxima:5,archivos:[],unidad:1,...(['qa','mixed'].includes(mode)?{apartados:[{id:'uno',tipo:mode==='mixed'?'webcode':'qa',titulo:'Primero'},{id:'dos',tipo:'qa',titulo:'Segundo'}]}:{})}});
 if(p==='/base4/actividades/diw/01-01-prueba/enunciado.html')return route.fulfill({body:'<h2>Prueba de paneles</h2>'+('<p>Enunciado largo para comprobar las barras de desplazamiento.</p>'.repeat(40)),contentType:'text/html'});
 if(['qa','mixed'].includes(mode)&&p.endsWith('/preguntas.json'))return route.fulfill({json:[{id:'q1',enunciado:'Explica el código',codigo:'let total=0;\n'.repeat(35)},{id:'q2',enunciado:'Segunda pregunta'}]});
 if(['qa','mixed'].includes(mode)&&p.includes('/apartados/')&&p.endsWith('/enunciado.html'))return route.fulfill({body:'<p>Contesta las preguntas.</p>',contentType:'text/html'});
 if(p==='/ciclos/diw/u01_es.html')return route.fulfill({body:'<!doctype html><title>Tema</title><h1>Tema de prueba</h1>'+('<p>Contenido largo del tema.</p>'.repeat(100)),contentType:'text/html'});
 const file=path.join(root,p.endsWith('/')?p+'index.html':p);
 if(fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({body:fs.readFileSync(file),contentType:({'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream'});
 return route.fulfill({status:404,body:''});
};
await page.route('**/*',routeHandler);
await page.goto('http://127.0.0.1:8123/base4/?a=diw/01-01-prueba');
await page.waitForFunction(()=>window.Lab?.ready,{timeout:15000});
await page.locator('#student').fill('prueba@g.educaand.es');await page.locator('#guard-start').click();
await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
await page.locator('#html').fill('<p>Respuesta conservada</p>');

const panel=key=>page.locator(key);
const editor=page.locator('#editor-title').locator('..').locator('..');
const result=page.locator('#preview-title').locator('..').locator('..');
async function bounded(locator){const r=await locator.boundingBox(),v=page.viewportSize();assert.ok(r.width<=v.width+1&&r.height<=v.height+1,JSON.stringify(r));assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=v.width+1&&r.y+r.height<=v.height+1,JSON.stringify(r));}
async function drag(locator,dx,dy){const r=await locator.boundingBox();await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(r.x+r.width/2+dx,r.y+r.height/2+dy,{steps:10});await page.mouse.up();}
async function maximized(locator){
 await page.waitForTimeout(100);
 const r=await locator.boundingBox(),bar=await page.locator('#practice-toolbar').boundingBox(),v=page.viewportSize();
 assert.ok(Math.abs(r.x)<1&&Math.abs(r.width-v.width)<1,JSON.stringify(r));
 assert.ok(Math.abs(r.y-(bar.y+bar.height))<1&&Math.abs(r.y+r.height-v.height)<1,JSON.stringify({r,bar}));
 assert.equal(await page.locator('#practice-toolbar').evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+10,r.y+10))}),true);
}
assert.equal(await page.locator('.workspace-pin,.workspace-move').count(),0);
const statement=page.locator('#statement');
const restoreStatement=page.locator('#statement-maximize');
assert.match(await restoreStatement.getAttribute('aria-label'),/^(Restaurar|Restore)/);
await restoreStatement.click();
assert.equal(await statement.evaluate(e=>e.classList.contains('is-floating')&&!e.classList.contains('is-maximized')),true);
await restoreStatement.click();await maximized(statement);
await page.locator('#statement-maximize').click();assert.equal(await statement.evaluate(e=>e.classList.contains('is-maximized')),false);
await drag(statement.locator(':scope>.workspace-header > [data-text]'),-1500,-1200);await bounded(statement);
await drag(statement.locator(':scope>.workspace-resize-right'),1600,1300);await bounded(statement);
// Un enunciado largo solo desplaza su cuerpo, incluso dentro de <details>.
const scrollState=await statement.evaluate(panel=>{
 const body=panel.querySelector(':scope > .workspace-body');
 const controls=[...panel.querySelectorAll(':scope > .workspace-header,:scope > .workspace-resize')];
 const positions=()=>controls.map(el=>{const r=el.getBoundingClientRect();return [r.x,r.y]});
 const before=positions();
 body.scrollTop=body.scrollHeight;
 panel.scrollTop=panel.scrollHeight;
 const state={before,after:positions(),outer:panel.scrollTop,inner:body.scrollTop,
  bottom:body.getBoundingClientRect().bottom,grips:controls.slice(1).map(el=>el.getBoundingClientRect().top)};
 body.scrollTop=0;return state;
});
assert.equal(scrollState.outer,0);
assert.ok(scrollState.inner>0);
assert.equal(scrollState.grips.length,2);
assert.deepEqual(scrollState.before,scrollState.after);
assert.ok(scrollState.grips.every(top=>top>=scrollState.bottom-1));
const savedBox=await statement.boundingBox();
await statement.locator(':scope>.workspace-header .workspace-minimize').click();
assert.equal(await statement.evaluate(e=>e.open),true);
await restoreStatement.click();assert.deepEqual(await statement.boundingBox(),savedBox);
await statement.locator(':scope>.workspace-header .workspace-close').click();
assert.equal(await statement.evaluate(e=>e.open),false);
await restoreStatement.click();
assert.equal(await statement.evaluate(e=>e.open&&!e.classList.contains('is-floating')),true);
await restoreStatement.click();assert.deepEqual(await statement.boundingBox(),savedBox);
await statement.locator(':scope>.workspace-header .workspace-minimize').click();assert.equal(await statement.evaluate(e=>e.classList.contains('is-floating')),false);
// Arrastrar directamente una cabecera también separa el panel de su sitio.
await page.locator('#editor-title').hover();
assert.equal(await editor.locator(':scope>.workspace-header').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(219, 239, 252)');
const handle=await page.locator('#editor-title').boundingBox();await page.mouse.move(handle.x+10,handle.y+10);await page.mouse.down();
await page.mouse.move(handle.x+110,handle.y-90,{steps:10});
assert.equal(await editor.evaluate(e=>e.classList.contains('is-moving')),true);
assert.equal(await editor.locator(':scope>.workspace-header').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(219, 239, 252)');
await page.mouse.up();assert.equal(await editor.evaluate(e=>e.classList.contains('is-moving')),false);await bounded(editor);
const ew=(await editor.boundingBox()).width;await editor.locator(':scope>.workspace-resize-right').press('ArrowLeft');assert.equal((await editor.boundingBox()).width,ew-10);
const leftGrip=editor.locator(':scope>.workspace-resize-left');
const beforeResize=await editor.boundingBox();
await leftGrip.press('ArrowRight');
const afterResize=await editor.boundingBox();
assert.equal(afterResize.x+afterResize.width,beforeResize.x+beforeResize.width);
assert.equal(afterResize.width,beforeResize.width-10);
await page.locator('#editor-maximize').click();await maximized(editor);
await editor.locator(':scope>.workspace-header .workspace-minimize').click();
assert.equal(await editor.evaluate(e=>e.classList.contains('is-floating')),false);
await page.locator('#js').evaluate(e=>{e.value='window.testCounter=1;';e.dispatchEvent(new Event('input',{bubbles:true}))});
await page.locator('#preview-run').click();await page.waitForTimeout(300);
const preview=page.frameLocator('#preview');await preview.locator('body').waitFor();await preview.locator('body').evaluate(()=>window.testCounter=99);
await page.locator('#preview-maximize').click();await page.locator('#preview-maximize').click();await maximized(result);
assert.equal(await preview.locator('body').evaluate(()=>window.testCounter),99);
await page.locator('#preview-maximize').click();await drag(page.locator('#preview-title'),300,-300);await bounded(result);
await result.locator(':scope>.workspace-header .workspace-close').click();assert.equal(await result.evaluate(e=>e.classList.contains('is-floating')),false);assert.equal(await preview.locator('body').evaluate(()=>window.testCounter),99);
await page.locator('#console-maximize').click();await page.locator('#console-maximize').click();await maximized(page.locator('#console-box'));
await page.locator('#console-box>.workspace-header .workspace-minimize').click();
await page.locator('button[data-tool=apuntes]').click();await page.locator('#unit-notes-dialog .unit-notes-frame').waitFor();
await page.locator('button[data-tool=calculadora]').click();assert.equal(await page.locator('#unit-notes-dialog').isVisible(),true);assert.equal(await page.locator('#tool-dialog').isVisible(),true);await page.locator('#tool-dialog>header>button').click();
const notes=page.locator('#unit-notes-dialog');
assert.deepEqual(await notes.locator('.workspace-controls>button').evaluateAll(buttons=>buttons.map(b=>b.className)),['workspace-minimize','workspace-maximize','workspace-close']);
await notes.locator('.workspace-maximize').click();await maximized(notes);
await page.setViewportSize({width:390,height:600});await page.waitForTimeout(300);await maximized(notes);
if(process.env.PANEL_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.PANEL_SCREENSHOT_DIR,'ventana-maximizada.png')});
await notes.locator('.workspace-maximize').click();await bounded(notes);
await notes.locator('.workspace-minimize').click();assert.equal(await notes.isVisible(),false);
await page.locator('button[data-tool=apuntes]').click();assert.equal(await notes.isVisible(),true);
await page.setViewportSize({width:1280,height:900});await page.waitForTimeout(300);
await notes.locator('.workspace-close').click();assert.equal(await notes.isVisible(),false);
assert.equal(await page.locator('#html').inputValue(),'<p>Respuesta conservada</p>');
assert.equal(await page.evaluate(()=>JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.includes('-draft-'))]).count),0);assert.equal(errors.length,0,errors.join('\n'));
if(process.env.PANEL_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.PANEL_SCREENSHOT_DIR,'paneles-desktop.png')});
await page.close();mode='qa';page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',routeHandler);
await page.goto('http://127.0.0.1:8123/base4/?a=diw/01-01-prueba');await page.waitForFunction(()=>window.Lab?.ready);
await page.locator('#student').fill('prueba@g.educaand.es');await page.locator('#guard-start').click();await page.waitForFunction(()=>!document.getElementById('question-fields').disabled);
const q=page.locator('[data-panel-key="uno:q1"]');await q.waitFor();await q.locator('textarea').fill('Mi respuesta');
assert.equal(await page.locator('.workspace-minimize:visible,.workspace-maximize:visible,.workspace-resize:visible').count(),0);
await page.locator('button[data-tool=apuntes]').click();await page.locator('#unit-notes-dialog').waitFor();
assert.equal(await page.locator('#unit-notes-dialog').evaluate(e=>e.classList.contains('is-floating')),false);
assert.equal(await page.locator('#unit-notes-dialog .workspace-resize:visible').count(),0);
await page.locator('#unit-notes-dialog .workspace-close').click();
await page.locator('#section-nav button').filter({hasText:'Segundo'}).click();await page.locator('[data-panel-key="dos:q1"]').waitFor();
await page.locator('#section-nav button').filter({hasText:'Primero'}).click();await q.waitFor();
assert.equal(await q.evaluate(e=>e.classList.contains('is-floating')),false);assert.equal(await q.locator('textarea').inputValue(),'Mi respuesta');
await page.setViewportSize({width:320,height:480});await page.waitForTimeout(300);
for(const el of await page.locator('.workspace-panel:visible').all()){const r=await el.boundingBox();assert.ok(r.width<=320&&r.height<=480,JSON.stringify(r));}
assert.equal(errors.length,0,errors.join('\n'));
await page.close();mode='mixed';page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',routeHandler);
await page.goto('http://127.0.0.1:8123/base4/?a=diw/01-01-prueba');await page.waitForFunction(()=>window.Lab?.ready);
await page.locator('#student').fill('prueba@g.educaand.es');await page.locator('#guard-start').click();await page.waitForFunction(()=>!document.getElementById('answer-fields').disabled);
await page.locator('#statement-maximize').click();await page.locator('button[data-tool=apuntes]').click();await page.locator('#unit-notes-dialog').waitFor();
await page.locator('#section-nav button').filter({hasText:'Segundo'}).press('Enter');
assert.equal(await page.locator('.workspace-minimize:visible,.workspace-maximize:visible,.workspace-resize:visible,.is-floating:visible').count(),0);
await page.locator('#unit-notes-dialog .workspace-close').click();
await page.locator('#section-nav button').filter({hasText:'Primero'}).press('Enter');
assert.equal(await page.locator('#statement-maximize').isVisible(),true);await page.locator('#statement-maximize').click();
assert.equal(await page.locator('#statement').evaluate(e=>e.classList.contains('is-floating')),true);
assert.equal(errors.length,0,errors.join('\n'));
console.log('OK: controles de ventana solo en webdev, maximizar bajo la barra, restaurar, minimizar, preguntas y tema fijos en QA, pantalla pequeña y respuestas/iframe conservados.');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
