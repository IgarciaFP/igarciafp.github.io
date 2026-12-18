// Ejecutar con Node 20+ en una copia del repositorio. Usa el mismo worker y CDN que el navegador.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import vm from 'node:vm';
const require=createRequire(import.meta.url);
const model=require('../motor/examen-modelo.js');
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const folder='actividades/dwec/ts-01-inventario/';
const cfg=JSON.parse(await read(folder+'config.json'));
const sections=await model.load(cfg,folder,async path=>({text:()=>read(path)}),read);
assert.equal(sections[0].code.js,await read(folder+'codigo.ts'));
assert.throws(()=>model.definitions({archivos:['ts','js']}));
const state=model.initial(sections);
state.values.principal.js='const n:number=3;';
assert.deepEqual(model.unpack(model.pack(sections,state)),state);
const worker=await read('motor/typescript-worker.js');
const base=worker.match(/const base='([^']+)'/)[1];
const res=await fetch(base+'typescript.js');
assert.ok(res.ok);
const compiler=await res.text();
let reply;
const ctx=vm.createContext({fetch,console,postMessage:r=>reply=r});
ctx.self=ctx;
ctx.importScripts=url=>{assert.equal(url,base+'typescript.js');vm.runInContext(compiler,ctx)};
vm.runInContext(worker,ctx);
async function run(source,options=cfg.typescript){
 await ctx.onmessage({data:{source,options,action:'run'}});
 assert.ok(!reply.error,reply.error);
 return reply.result;
}
const bad=await run('let precio:number="25";');
assert.equal(ctx.ts.version,'5.9.3');
assert.equal(bad.js,null);
assert.match(bad.errors[0].message,/TS2322/);
const valid=await run("interface Producto {nombre:string;precio:number;stock:number}\nfunction valorInventario(productos: Producto[]): number {return productos.reduce((s,p)=>s+p.precio*p.stock,0)}\n"+sections[0].code.js);
assert.equal(valid.errors.length,0,JSON.stringify(valid.errors));
const salida={},messages=[];
const context={document:{querySelector:()=>salida},console:{log:m=>messages.push(m)}};
// Solo se ejecutan las muestras controladas de esta prueba.
vm.runInNewContext(valid.js+valid.tests,context,{timeout:1000});
assert.equal(salida.textContent,'86.50 €');
assert.match(messages.at(-1),/8 \/ 8/);
const mod=await run("import { a } from \"./precio\"; console.log(a);\n// @filename: precio.ts\nexport const a:number=25;",{});
assert.equal(mod.errors.length,0);
vm.runInNewContext(mod.js,{console:{log:n=>assert.equal(n,25)}},{timeout:1000});
console.log('OK · Base4 TypeScript');
