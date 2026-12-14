const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../motor/sintaxis.js'),'utf8');
test('Coloreado sin alterar los campos ni interpretar etiquetas',()=>{
 const nodes=[];
 function node(){
  const children=[];
  return {children,style:{},setAttribute(){},append(...parts){children.push(...parts)},replaceChildren(...parts){children.splice(0,children.length,...parts)},get textContent(){return children.map(c=>typeof c==='string'?c:c.textContent).join('')},set textContent(v){this.replaceChildren(v)}};
 }
 const doc={createElement(){const n=node();nodes.push(n);return n},createDocumentFragment:node};
 const win={};
 new Function('document','window','ResizeObserver',source)(doc,win,class{observe(){} unobserve(){}});
 const [layer,ink]=nodes;
 const examples={html:'<div title="a > b">¡Hola! &amp; 👋</div>\n<!-- nota -->\n<style>p{color:red}</style><script>let n=1;</script>',css:'/* color */\n.caja:hover {\n\tcolor: #c00; width: 50%;\n}',js:'const año = 2026; // prueba\nconsole.log("texto");\n'};
 for(const [id,value] of Object.entries(examples)){
  const el={id,value,after(){},scrollLeft:17,scrollTop:35,classList:{add(){},remove(){}}};
  for(let i=0;i<=value.length;i++){
   el.value=value.slice(0,i);win.LabSyntax.update(el);
   assert.equal(layer.hidden,false);assert.equal(ink.textContent,value.slice(0,i));assert.equal(el.value,value.slice(0,i));
  }
  assert.ok(ink.children[0].children.some(c=>c.className==='syn-comment'));
  assert.equal(ink.style.transform,'translate(-17px,-35px)');
 }
 win.LabSyntax.update({id:'txt'});assert.equal(layer.hidden,true);
});