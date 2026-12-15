// Simula el orden de restauración, maquetación y pausa sin depender del reloj real.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../motor/laboratorio.js'),'utf8');
function between(start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a);
 assert.ok(a>=0&&b>a);
 return source.slice(a,b);
}
const preview=between("const frame=$('preview')",'// ---------------------------------------------------------------- Estado del intento');
const visibility=between(" $('cuaderno').hidden=loading"," $('delivery-stage').hidden=!!state.awaitingTimeChoice");
const loads=[],pending=new Map(),els={},start={html:'<p>inicio</p>',js:'original()'};
let size=0,id=0,resize;
const $=key=>els[key]??={value:start[key]||'',addEventListener(){},replaceChildren(){},classList:{toggle(){}}};
$('cuaderno').hidden=true;
els.preview={addEventListener(){},get clientWidth(){return $('cuaderno').hidden?0:size},get clientHeight(){return this.clientWidth},
 set srcdoc(value){assert.ok(!value||this.clientWidth>0,'carga sin espacio visible');loads.push(value)}};
const schedule=fn=>{pending.set(++id,fn);return id};
function flush(){for(const [key,fn] of [...pending])if(pending.delete(key))fn()}
const env={$,start,config:{},window:{Lab:{},addEventListener(){}},document:{addEventListener(){}},crypto:require('node:crypto').webcrypto,
 TEMP_ALLOW_INSPECTION:true,allowEditingShortcuts:false,sectionView:null,tr:k=>k,
 setTimeout:schedule,clearTimeout:key=>pending.delete(key),requestAnimationFrame:schedule,cancelAnimationFrame:key=>pending.delete(key),
 ResizeObserver:class{constructor(cb){resize=cb}observe(){}}};
vm.runInNewContext(preview+'\nfunction show(paused){const loading=false,active=!paused,needsRecovery=paused,ctx={restoring:false};'+visibility+'}',env);
env.resetPreview();env.show(false);flush();
assert.equal(loads.length,0);
size=480;resize();resize();flush();
assert.equal(loads.length,1);assert.match(loads[0],/original\(\)/);
$('html').value='<p>editado</p>';
env.schedulePreview();env.show(true);flush();
assert.equal(loads.length,1);
env.show(false);env.show(true);flush();env.show(false);flush();
assert.equal(loads.length,2);assert.match(loads[1],/editado/);
env.show(true);$('js').value='modificado()';env.resetPreview();env.show(false);flush();
assert.equal(loads.length,3);assert.doesNotMatch(loads[2],/modificado\(\)/);
env.resetPreview();env.stopPreview();flush();
assert.equal(loads.at(-1),'');
