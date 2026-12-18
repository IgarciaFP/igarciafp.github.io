window.createSectionView=function(sections,hooks){
 'use strict';
 const model=window.LabSections,$=id=>document.getElementById(id);
 let state=model.initial(sections),enabled=false;
 const nav=$('section-nav'),fields=$('question-fields'),web=document.querySelector('.paneles');
 const active=()=>sections.find(s=>s.id===state.active),text=(es,en)=>hooks.language?.()==='en'?en:es;
 const pointsText=value=>new Intl.NumberFormat(hooks.language?.()==='en'?'en':'es',{maximumFractionDigits:2}).format(value)+' '+text(value===1?'punto':'puntos',value===1?'point':'points');
 function capture(){
  const next=structuredClone(state),s=active();
  if(s.type==='webcode')next.values[s.id]=hooks.readCode();
  else for(const q of s.questions){
   const controls=[...fields.querySelectorAll('[data-question]')].filter(el=>el.dataset.question===q.id);
   next.values[s.id][q.id]=q.format==='gaps'?model.gapAnswer(controls.map(el=>el.value)):s.type==='test'?controls.find(el=>el.checked)?.value||'':controls[0]?.value||'';
  }
  state=model.sanitize(sections,next);return structuredClone(state);
 }
 const hasNext=()=>sections.findIndex(s=>s.id===state.active)<sections.length-1;
 function next(){
  if(hasNext())navigate(sections[sections.findIndex(s=>s.id===state.active)+1].id);
 }
 function navigate(id){
  if(!hooks.canEdit()||id===state.active)return;
  void hooks.clearClipboard?.();
  try{capture();state.active=id;render();hooks.save();(picker&&!picker.hidden?toggle:$('section-heading')).focus({preventScroll:true});}
  catch(error){$('section-status').textContent=error.message;}
 }
 function codeNode(source){
  const code=document.createElement('code'),tokens=/(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|function|if|else|for|return|switch|case|break|default|true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b)/g;
  let last=0;
  for(const match of source.matchAll(tokens)){
   code.append(document.createTextNode(source.slice(last,match.index)));
   const span=document.createElement('span'),token=match[0];span.className=token.startsWith('//')?'code-comment':/^["'`]/.test(token)?'code-string':/^\d/.test(token)?'code-number':'code-keyword';
   span.textContent=token;code.append(span);last=match.index+token.length;
  }code.append(document.createTextNode(source.slice(last)));return code;
 }
 function showCode(box,q){
  const pre=document.createElement('pre');pre.className='exam-code';pre.setAttribute('aria-label',text('Fragmento de JavaScript','JavaScript snippet'));
  if(q.format!=='gaps'){pre.append(codeNode(q.code));box.append(pre);return;}
  const values=model.gapValues(q,state.values[active().id][q.id]),chunks=q.code.split('____'),line=document.createElement('code');
  chunks.forEach((chunk,i)=>{
   line.append(...codeNode(chunk).childNodes);if(i===chunks.length-1)return;
   const input=document.createElement('input');input.type='text';input.className='code-gap';input.dataset.question=q.id;input.dataset.gap=String(i);input.value=values[i];input.maxLength=500;
   input.id='answer-'+active().id+'-'+q.id+'-'+i;input.autocomplete='off';input.spellcheck=false;input.placeholder='…';
   input.setAttribute('aria-label',q.text+' · '+text('Hueco','Blank')+' '+(i+1));input.style.width=Math.max(7,Math.min(40,input.value.length+2))+'ch';line.append(input);
  });pre.append(line);box.append(pre);
 }
 // Measure the rendered section, including wrapped labels and the check button.
 const isBoard=s=>['emparejar','clasificar','ordenar'].includes(s.type);
 const notebook=$('cuaderno'),lab=$('lab'),toolbar=$('practice-toolbar');
 let fitFrame=0;
 function fitPairs(){
  fitFrame=0;
  if(!notebook?.classList.contains('fit-pairs')||!notebook.getClientRects().length)return;
  const root=document.documentElement;
  const top=Math.max(toolbar?.getBoundingClientRect().height||0,notebook.getBoundingClientRect().top+window.scrollY);
  const height=root.clientHeight-top-3;
  if(height<=0)return;
  function fits(scale){
   lab.style.zoom=String(scale);
   return notebook.getBoundingClientRect().height<=height&&lab.scrollWidth<=lab.clientWidth+1;
  }
  if(fits(1))return;
  let lo=0,hi=1;
  for(let n=0;n<10;n++){
   const mid=(lo+hi)/2;
   if(fits(mid))lo=mid;else hi=mid;
  }
  lab.style.zoom=String(lo||hi);
 }
 function scheduleFit(){
  if(!fitFrame&&notebook?.classList.contains('fit-pairs'))fitFrame=requestAnimationFrame(fitPairs);
 }
 if(notebook&&lab&&sections.some(s=>isBoard(s))){
  window.addEventListener('resize',scheduleFit);
  document.addEventListener('fullscreenchange',scheduleFit);
  document.fonts?.ready.then(scheduleFit);
  if(typeof ResizeObserver==='function'){
   const observer=new ResizeObserver(scheduleFit);
   for(const el of [notebook,lab,toolbar])if(el)observer.observe(el);
  }
 }
 function renderPairs(s){
  const node=(tag,cls)=>{const el=document.createElement(tag);el.className=cls;if(tag==='button')el.type='button';return el;};
  const bank=node('div','pair-bank'),grid=node('div','pair-grid'),bar=node('div','pair-bar'),status=node('output','pair-progress');
  const rows=[],tiles=new Map(),ghost=node('span','pair-ghost');
  const grouping=s.type==='clasificar',ordering=s.type==='ordenar';
  const destinations=[],items=new Map();
  let chosen='',drag=null,hover=null;
  status.setAttribute('aria-live','polite');
  ghost.hidden=true;
  const empty=text('Suelta aquí','Drop here');
  function updateGroups(check){
   let used=0,score=0;
   for(const [name,{q,input,tile}] of items){
    const value=input.value,correct=value===q.category;
    if(value)used++;
    if(correct)score++;
    const host=destinations.find(d=>d.name===value)?.list||bank;
    if(tile.parentNode!==host)host.append(tile);
    tile.setAttribute('aria-pressed',String(chosen===name));
    tile.dataset.mark=check&&value?(correct?'ok':'retry'):'';
    tile.setAttribute('aria-label',name+(value?' · '+value:'')+(check&&value?(correct?text(' · Correcta',' · Correct'):text(' · Revisa',' · Review')):''));
    tile.title=value?text('Pulsa para devolver o arrastra a otra categoría','Click to return or drag to another category'):name;
   }
   for(const d of destinations)d.slot.textContent=d.name+' ('+d.list.childElementCount+')';
   status.textContent=check?score+' / '+items.size+text(' correctas',' correct'):used+' / '+items.size+text(' clasificadas',' grouped');
  }
  function update(check=false){
   if(grouping)return updateGroups(check);
   const used=new Set();
   let score=0;
   for(const {q,input,slot,card} of rows){
    const value=input.value,correct=value===q.pair;
    if(value)used.add(value);
    if(correct)score++;
    slot.textContent=value||empty;
    slot.dataset.full=String(!!value);
    slot.title=value?text('Pulsa para devolver o arrastra para intercambiar','Click to return or drag to swap'):empty;
    slot.setAttribute('aria-label',captionText(q)+' · '+(value||empty));
    card.dataset.mark=check&&value?(correct?'ok':'retry'):'';
    slot.setAttribute('aria-description',!check?'':!value?text('Pendiente','Pending'):correct?text('✓ Correcta','✓ Correct'):text('Revisa esta pareja','Try again'));
   }
   for(const [name,tile] of tiles){
    tile.disabled=used.has(name);
    tile.textContent=tile.disabled?'✓ '+name:name;
    tile.setAttribute('aria-pressed',String(chosen===name));
   }

   status.textContent=check?score+' / '+rows.length+text(' correctas',' correct'):used.size+' / '+rows.length+(ordering?text(' colocadas',' placed'):text(' emparejadas',' matched'));
  }
  function place(row,name){
   if(!hooks.canEdit())return;
   if(grouping){
    if(!items.has(name))return;
    items.get(name).input.value=row.name;
   }else{
    const source=name&&rows.find(r=>r.input.value===name);
    if(source)source.input.value=row.input.value;
    row.input.value=name;
   }
   chosen='';
   try{capture();update();hooks.save();}
   catch(error){render();$('section-status').textContent=error.message;}
  }
  function target(e){
   const el=document.elementFromPoint(e.clientX,e.clientY);
   return (grouping?destinations:rows).find(r=>r.card.contains(el));
  }
  function clearDrag(){
   if(hover)hover.card.classList.remove('pair-over');
   hover=drag=null;ghost.hidden=true;
  }
  function draggable(button,value,activate){
   let suppress=false;
   button.addEventListener('click',e=>{
    if(e.detail&&suppress)return;
    if(!button.disabled&&hooks.canEdit())activate();
   });
   button.addEventListener('pointerdown',e=>{
    suppress=false;
    if(button.disabled||drag||!e.isPrimary||e.button!==0||!value()||!hooks.canEdit())return;
    button.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,name:value()};
   });
   button.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    if(!suppress&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
    suppress=true;ghost.textContent=drag.name;ghost.hidden=false;
    const zoom=Number(lab?.style.zoom)||1;
    ghost.style.left=e.clientX/zoom+'px';ghost.style.top=e.clientY/zoom+'px';
    if(hover)hover.card.classList.remove('pair-over');
    hover=target(e);hover?.card.classList.add('pair-over');
   });
   button.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    const name=drag.name,row=target(e);
    clearDrag();
    if(suppress&&row)place(row,name);
   });
   for(const type of ['pointercancel','lostpointercapture'])button.addEventListener(type,e=>{if(drag?.id===e.pointerId)clearDrag();});
  }
  const captionText=q=>ordering?q.text.replace('Paso ',text('Paso ','Step ')):q.text;
  if(grouping){
   for(const name of [...new Set(s.questions.map(q=>q.category))].sort((a,b)=>a.localeCompare(b))){
    const card=node('div','pair-card'),slot=node('button','pair-slot'),list=node('div','group-list');
    const destination={name,card,list,slot};
    destinations.push(destination);
    card.addEventListener('click',e=>{if(chosen&&!e.target.closest('.pair-tile'))place(destination,chosen);});
    card.append(slot,list);grid.append(card);
   }
   for(const name of state.presentation.options[s.id]){
    const q=s.questions.find(q=>q.text===name),input=node('input','pair-value'),tile=node('button','pair-tile');
    input.type='hidden';input.dataset.question=q.id;input.value=state.values[s.id][q.id];
    tile.textContent=name;items.set(name,{q,input,tile});fields.append(input);
    draggable(tile,()=>name,()=>{
     if(input.value)place({name:''},name);
     else{chosen=chosen===name?'':name;update();}
    });
   }
  }else{
  for(const name of state.presentation.options[s.id]){
   const tile=node('button','pair-tile');tile.textContent=name;
   draggable(tile,()=>name,()=>{chosen=chosen===name?'':name;update();});
   tiles.set(name,tile);bank.append(tile);
  }
  for(const q of s.questions){
   const card=node('div','pair-card'),input=node('input','pair-value'),slot=node('button','pair-slot');
   input.type='hidden';input.dataset.question=q.id;input.value=state.values[s.id][q.id];
   if(q.image){
    const image=node('img','pair-image');image.src=s.imageFolder+q.image;image.alt='';image.draggable=false;card.append(image);
   }
   const caption=node('span','pair-caption');caption.textContent=captionText(q);
   const row={q,card,input,slot};rows.push(row);
   draggable(slot,()=>input.value,()=>place(row,chosen));
   card.addEventListener('click',e=>{if(chosen&&e.target!==slot)place(row,chosen);});
   card.append(caption,input,slot);grid.append(card);
  }
  }
  bar.append(status);
  if(s.questions.every(q=>q.check)){
   const button=node('button','pair-check');button.textContent=text('Comprobar','Check answers');
   button.addEventListener('click',()=>{if(hooks.canEdit())update(true);});bar.append(button);
  }
  const board=node('div','pair-board');
  board.dataset.kind=s.type;
  board.append(bank,grid,bar,ghost);fields.append(board);update();
 }
 const picker=$('section-picker'),toggle=$('section-toggle'),attempts=$('toolbar-attempts');
 const navHome=nav.parentNode,navNext=nav.nextSibling;
 let closeTimer;
 function showSections(open){
  clearTimeout(closeTimer);
  if(!picker||picker.hidden)return;
  nav.hidden=!open||sections.length<2;
  toggle.setAttribute('aria-expanded',String(!nav.hidden));
 }
 if(picker&&sections.some(s=>isBoard(s))){
  picker.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showSections(true);});
  picker.addEventListener('pointerleave',e=>{
   if(e.pointerType==='mouse'&&!nav.contains(document.activeElement))closeTimer=setTimeout(()=>showSections(false),220);
  });
  toggle.addEventListener('click',e=>showSections(e.detail&&e.pointerType==='mouse'?true:nav.hidden));
  picker.addEventListener('keydown',e=>{
   if(e.key==='Escape'){showSections(false);toggle.focus();}
   if(e.key==='ArrowDown'&&e.target===toggle){
    e.preventDefault();showSections(true);nav.querySelector('[aria-current=true]')?.focus();
   }
  });
  picker.addEventListener('focusout',e=>{if(!picker.contains(e.relatedTarget))showSections(false);});
  document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target))showSections(false);});
 }
 function positionSections(s){
  if(!picker||!attempts)return;
  const compact=isBoard(s);
  picker.hidden=!compact;attempts.hidden=compact;
  if(compact){
   if(nav.parentNode!==picker)picker.append(nav);
   toggle.title=$('section-label').textContent=$('section-heading').textContent;
   toggle.disabled=sections.length<2;
   showSections(false);
  }else if(nav.parentNode===picker)navHome.insertBefore(nav,navNext);
 }
 function render(){
  const s=active();state=model.sanitize(sections,state);
  if(notebook&&lab){
   notebook.classList.toggle('fit-pairs',isBoard(s));
   if(isBoard(s))scheduleFit();
   else lab.style.removeProperty('zoom');
  }
  window.LabPanels?.setEnabled(s.type==='webcode');
  $('activity-text').innerHTML=s.statement;$('section-heading').textContent=s.title+(Number.isFinite(s.points)?' · '+pointsText(s.points):'');$('section-heading').tabIndex=-1;nav.hidden=sections.length===1;
  nav.replaceChildren(...sections.map(section=>{const button=document.createElement('button');button.type='button';button.textContent=section.title;button.setAttribute('aria-current',String(section.id===s.id));button.disabled=!enabled;button.addEventListener('click',()=>{showSections(false);navigate(section.id);});return button;}));
  positionSections(s);
  web.hidden=s.type!=='webcode';fields.hidden=s.type==='webcode';fields.disabled=!enabled;fields.replaceChildren();
  if(s.type==='webcode')hooks.writeCode(s.code,state.values[s.id],s);
  else{
   hooks.stopPreview();
   if(isBoard(s))renderPairs(s);
   else for(const id of state.presentation.questions[s.id]){
    const q=s.questions.find(q=>q.id===id),box=document.createElement('fieldset'),legend=document.createElement('legend');box.className='exam-question';box.dataset.panelKey=s.id+':'+q.id;
    const heading=document.createElement('span');heading.className='question-label';heading.textContent=q.text;legend.append(heading);
    if(Number.isFinite(q.points)){const score=document.createElement('span');score.className='question-points';score.textContent=pointsText(q.points);legend.append(score);}
    box.append(legend);
    if(q.code)showCode(box,q);
    if(s.type==='qa'&&q.format!=='gaps'){
     const input=document.createElement('textarea');input.id='answer-'+s.id+'-'+q.id;input.dataset.question=q.id;input.rows=s.id==='b-consola'?3:5;input.maxLength=10000;input.value=state.values[s.id][q.id];
     input.placeholder=text('Escribe tu respuesta…','Write your answer…');input.setAttribute('aria-label',q.text);if(q.code)input.classList.add('code-answer');box.append(input);
    }else if(s.type==='test'){
     const options=document.createElement('div');options.className='test-options';
     for(const n of state.presentation.options[s.id][q.id]){
      const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='answer-'+s.id+'-'+q.id;input.id=input.name+'-'+n;input.dataset.question=q.id;input.value=String(n);input.checked=state.values[s.id][q.id]===String(n);
      const isCode=/^(?:const |let |function )/.test(q.options[n]);
      const content=isCode?codeNode(q.options[n]):document.createElement('span');
      if(isCode)content.className='test-code';else content.textContent=q.options[n];
      label.append(input,content);options.append(label);
     }box.append(options);
     const clear=document.createElement('button');clear.type='button';clear.className='clear-answer';clear.textContent=text('Borrar selección','Clear selection');clear.addEventListener('click',()=>{if(!hooks.canEdit())return;capture();state.values[s.id][q.id]='';render();hooks.save();});box.append(clear);
    }fields.append(box);
   }
  }hooks.changed?.();
 }
 function edited(event){
  if(!event.target.matches('[data-question]')||!hooks.canEdit())return;
  if(event.target.matches('.code-gap'))event.target.style.width=Math.max(7,Math.min(40,event.target.value.length+2))+'ch';
  try{capture();$('section-status').textContent='';hooks.save();}catch(error){render();$('section-status').textContent=error.message;}
 }
 fields.addEventListener('input',edited);fields.addEventListener('change',edited);
 return {hasNext,next,snapshot:capture,
  startAttempt(attemptId){
   if(!sections.some(section=>section.type==='test'||isBoard(section)))return;
   state.presentationSeed=attemptId;
   render();
  },restore(data){state=model.sanitize(sections,data);render();},
  enabled(value){enabled=value;if(!value)showSections(false);fields.disabled=!value;for(const button of nav.querySelectorAll('button'))button.disabled=!value;},
  isAnswer:el=>fields.contains(el)&&el.matches('[data-question]'),isWeb:()=>active().type==='webcode',
  acceptCode(){try{capture();$('section-status').textContent='';return true;}catch(error){render();$('section-status').textContent=error.message;return false;}},answers:()=>model.pack(sections,capture()),render};
};
