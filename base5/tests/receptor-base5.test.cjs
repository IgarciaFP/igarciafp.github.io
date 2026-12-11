const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../receptor/Code.gs'),'utf8');
function harness(){
 const calls=[];let status=200;
 const c=vm.createContext({console:{error(){}},UrlFetchApp:{fetch(url){calls.push(url);return {getResponseCode:()=>status,getContentText:()=>JSON.stringify({entregas:url.includes('/base5/')?2:1})};}}});
 vm.runInContext(source,c);
 c.libro_=()=>({getSheetByName:()=>({})});c.comprobarCabeceras_=()=>{};c.entregasAnteriores_=()=>({count:1});
 return {c,calls,missing(){status=404;}};
}
test('base5 consulta su propia configuración y conserva control de intentos y cifrado',()=>{
 const {c,calls}=harness();
 for(const version of ['base4','base5']){
  const result=c.consultarOportunidades({practiceId:'SSII-02-22-PRACTICA-FINAL-PACKET-TRACER',email:'prueba@g.educaand.es',url:'https://igarciafp.github.io/'+version+'/'});
  assert.equal(result.ok,true);assert.equal(result.used,1);assert.equal(result.limit,version==='base5'?2:1);
  assert.equal(result.limitEnforced,true);assert.equal(result.encryptedStorage,true);
  assert.ok(calls.at(-1).includes('/'+version+'/actividades/ssii/02-22-practica-final-packet-tracer/config.json'));
  assert.equal(c.paginaProfesor_({url:'https://igarciafp.github.io/'+version+'/'}),'https://igarciafp.github.io/'+version+'/profesor.html');
 }
 assert.equal(c.laboratorio_({url:'https://igarciafp.github.io/base50/'}),'base3');
});
test('una actividad base5 inexistente no concede intentos ilimitados',()=>{
 const {c,missing}=harness();missing();
 assert.equal(c.consultarOportunidades({practiceId:'SSII-PRUEBA',email:'prueba@g.educaand.es',url:'https://igarciafp.github.io/base5/'}).code,'ACTIVITY_CONFIG');
});
