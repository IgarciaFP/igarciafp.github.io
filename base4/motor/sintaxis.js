/* Capa de lectura. El textarea conserva el texto, el cursor y la selección. */
(()=>{
 'use strict';
 const keywords=new Set('as async await break case catch class const continue debugger default delete do else export extends finally for from function get if import in instanceof let new of return set static super switch this throw try typeof var void while with yield'.split(' '));
 const js=/\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?|\x60(?:\\[\s\S]|[^\x60\\])*\x60?|0[xob][\da-f_]+|(?:\d[\d_]*\.?\d*|\.\d+)(?:e[+-]?\d+)?n?|[$_\p{ID_Start}][$\p{ID_Continue}]*|[+\-*\/%=&|<>!?:~^]+/giu;
 const css=/\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?|[{};:]|#[\w-]+|[+-]?(?:\d+\.?\d*|\.\d+)(?:[a-z]+|%)?|[.@]?[-_a-z][\w-]*/gi;
 const html=/<!--[\s\S]*?(?:-->|$)|<![^>]*>?|<\/?[a-z][\w:.-]*(?:"[^"]*"?|'[^']*'?|[^"'<>])*>?/gi;
 function paint(source,lang,add){
  let value=false,depth=0,offset=0;
  const pattern=lang==='html'?html:lang==='js'?js:css;
  for(const match of source.matchAll(pattern)){
   const word=match[0],start=match.index;
   if(start<offset)continue;
   add(source.slice(offset,start));offset=start+word.length;
   if(lang==='html'){
    if(word.startsWith('<!')){add(word,word.startsWith('<!--')?'comment':'keyword');continue;}
    const tag=word.match(/^<\/?[\w:.-]+/)[0];add(tag,'tag');
    let afterEquals=false;
    for(const [part] of word.slice(tag.length).matchAll(/\s+|"[^"]*"?|'[^']*'?|\/?>|=|[^\s=>"']+/g)){
     if(/^\s/.test(part)){add(part);continue;}
     add(part,part==='='?'op':part.endsWith('>')?'tag':afterEquals?'string':'attr');
     afterEquals=part==='=';
    }
    const embedded=tag.toLowerCase();
    if((embedded==='<style'||embedded==='<script')&&word.endsWith('>')){
     const close=embedded==='<style'?/<\/style\b/ig:/<\/script\b/ig;
     close.lastIndex=offset;const end=close.exec(source)?.index;
     if(end>=offset){paint(source.slice(offset,end),embedded==='<style'?'css':'js',add);offset=end;}
    }
    continue;
   }
   let type='';
   if(word.startsWith('/*')||word.startsWith('//'))type='comment';
   else if(/^["'\x60]/.test(word))type='string';
   else if(lang==='js'){
    if(keywords.has(word))type='keyword';
    else if(/^(true|false|null|undefined|NaN|Infinity)$/.test(word)||/^[.\d]/.test(word))type='number';
    else if(/^[+\-*\/%=&|<>!?:~^]/.test(word))type='op';
    else type=/^\s*\(/.test(source.slice(offset))?'fn':'name';
   }else if(word==='{'){depth++;value=false;}
   else if(word==='}'){depth=Math.max(0,depth-1);value=false;}
   else if(word===';')value=false;
   else if(word===':')value=depth>0;
   else if(word.startsWith('@'))type='keyword';
   else if(!depth)type='fn';
   else if(!value)type='attr';
   else if(/^(?:#|[+-]?[\d.])/.test(word))type='number';
   else type=/^\s*\(/.test(source.slice(offset))?'fn':'string';
   add(word,type);
  }
  add(source.slice(offset));
 }
 const layer=document.createElement('div'),ink=document.createElement('div');
 layer.className='syntax-layer';layer.hidden=true;layer.setAttribute('aria-hidden','true');
 layer.append(ink);
 let active=null,last=null;
 function sync(){
  if(!active||active.hidden){layer.hidden=true;return;}
  const el=active;
  Object.assign(layer.style,{left:el.offsetLeft+'px',top:el.offsetTop+'px',width:el.clientWidth+'px',height:el.clientHeight+'px'});
  ink.style.transform='translate('+(-el.scrollLeft)+'px,'+(-el.scrollTop)+'px)';
  layer.hidden=false;
 }
 const observer=new ResizeObserver(sync);
 function update(el){
  if(active!==el){
   if(active){observer.unobserve(active);active.classList.remove('syntax-active');}
   active=null;last=null;layer.hidden=true;
   if(!['html','css','js'].includes(el.id))return;
   active=el;el.after(layer);observer.observe(el);
  }
  const source=el.value;
  if(last!==source){
   const fragment=document.createDocumentFragment();
   paint(source,el.id,(part,type)=>{
    if(!part)return;
    if(!type){fragment.append(part);return;}
    const span=document.createElement('span');span.className='syn-'+type;span.textContent=part;fragment.append(span);
   });
   if(fragment.textContent!==source){layer.hidden=true;el.classList.remove('syntax-active');last=null;active=null;observer.unobserve(el);return;}
   ink.replaceChildren(fragment);last=source;el.classList.add('syntax-active');
  }
  sync();
 }
 window.LabSyntax={update,sync};
})();