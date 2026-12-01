/* Revisión detallada: veredicto visible por apartado y pregunta, fallos destacados y solución de referencia.
   Usado por profesor.html y revisor.html. El contenido del alumno y del análisis se inserta siempre como texto. */
(function(){
'use strict';
const model=window.ReviewModel,records=new Map();let selected=null;
const binding=item=>({id:item.id,module:item.reviewModule||item.module,activity:item.activity,version:item.activityVersion});
const element=(tag,text,className)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;};
const STATUS={
 correct:{icon:'✓',label:'Correcto'},
 partial:{icon:'~',label:'Parcialmente correcto'},
 incorrect:{icon:'✗',label:'Incorrecto'},
 unanswered:{icon:'○',label:'Sin responder'},
 unverified:{icon:'?',label:'Pendiente de comprobar'}
};
const points=score=>score.earned===null?'Pendiente · máximo '+score.max:score.earned+' / '+score.max+' puntos';
const shortPoints=score=>score.earned===null?'? / '+score.max:score.earned+' / '+score.max;
function badge(status,text){const node=element('span',undefined,'review-badge '+status);node.append(element('span',STATUS[status].icon,'review-badge-icon'),document.createTextNode(' '+(text||STATUS[status].label)));node.setAttribute('aria-label',STATUS[status].label+(text&&text!==STATUS[status].label?' · '+text:''));return node;}
// Estado global de un apartado a partir de su puntuación y de sus ítems.
function sectionStatus(section){
 if(section.items.every(i=>i.status==='unanswered'))return 'unanswered';
 if(section.score.earned===null||section.items.some(i=>i.status==='unverified'))return 'unverified';
 if(section.score.earned>=section.score.max)return 'correct';
 if(section.score.earned<=0)return 'incorrect';
 return 'partial';
}
const counts=items=>{const out={};for(const i of items)out[i.status]=(out[i.status]||0)+1;return out;};
function state(item){
 let entry=records.get(item.id);
 if(!entry){entry={item,analysis:null,analysisIssue:'',questions:[],tab:'html'};records.set(item.id,entry);readAnalysis(entry,item.reviewAnalysis);if(!entry.analysis&&item.reviewAnalysisIssue)entry.analysisIssue=item.reviewAnalysisIssue;entry.loading=loadSolution(entry);}
 else entry.item=item;
 return entry;
}
function readAnalysis(entry,value){try{entry.analysis=model.analysis(value,binding(entry.item));entry.analysisIssue='';}catch(error){entry.analysis=null;entry.analysisIssue=error.message;}}
async function loadSolution(entry){
 const request=entry.solutionRequest=(entry.solutionRequest||0)+1;entry.solution=null;entry.solutionIssue='';entry.solutionDone=false;
 const item=entry.item,key=item.known?.key||(item.module&&item.activity?String(item.module).toLowerCase()+'/'+item.activity:'');
 if(!/^(diw|dwec|ssii)\/[a-z0-9][a-z0-9-]{0,59}$/.test(key)){entry.solutionDone=true;return;}
 const version=item.activityVersion===undefined?item.known?.version:String(item.activityVersion),paths=[];
 const modelVersion=entry.analysis?.solutionVersion;if(modelVersion&&/^[a-zA-Z0-9_-]{1,80}$/.test(modelVersion))paths.push('soluciones/'+modelVersion+'/solucion.json');
 if(version!==undefined&&/^[a-zA-Z0-9_-]{1,80}$/.test(version))paths.push('soluciones/'+version+'/solucion.json');
 paths.push('solucion.json');
 for(const path of paths)try{
  const response=await fetch(new URL('actividades/'+key+'/'+path,location.href),{cache:'no-cache'});if(response.status===404)continue;if(!response.ok)throw Error('No se pudo leer la solución.');
  const solution=model.solution(await response.json(),{module:key.split('/')[0],activity:key.split('/')[1],...(version===undefined?{}:{version}),...(modelVersion?{solutionVersion:modelVersion}:{})});
  if(request!==entry.solutionRequest)return;entry.solution=solution;entry.solutionIssue='';entry.solutionDone=true;refresh(entry);return;
 }catch(error){if(request!==entry.solutionRequest)return;entry.solutionIssue=error.message;}
 if(request===entry.solutionRequest){entry.solutionDone=true;refresh(entry);}
}
// Ir a un apartado desde el resumen: se reutiliza el botón de navegación de la página.
function goTo(sectionId){
 const button=[...document.querySelectorAll('#review-sections button')].find(b=>b.dataset.section===sectionId);
 if(button){button.click();document.getElementById('review-status')?.scrollIntoView({behavior:'smooth',block:'start'});}
}
// Tarjeta de corrección de una pregunta o criterio: veredicto, fallos primero y el resto plegable.
function feedback(item){
 const box=element('section',undefined,'review-feedback '+item.status);
 const head=element('header',undefined,'review-feedback-head');
 head.append(badge(item.status),element('strong',item.title,'review-feedback-title'),element('span',points(item.score),'review-points'));
 box.append(head);
 if(item.summary)box.append(element('p',item.summary,'review-feedback-summary'));
 const block=(field,label,className)=>{
  if(!item[field]?.length)return null;
  const wrap=element('div',undefined,'review-fb-block '+className);wrap.append(element('h5',label));
  const list=element('ul');for(const text of item[field])list.append(element('li',text));wrap.append(list);return wrap;
 };
 const errors=block('errors','Fallos','review-fb-errors'),improvements=block('improvements','Cómo corregirlo','review-fb-improvements'),positives=block('positives','Aciertos','review-fb-positives');
 for(const node of [errors,improvements,positives])if(node)box.append(node);
 if(item.evidence?.length){
  const details=element('details',undefined,'review-fb-evidence');details.append(element('summary','Evidencias y pruebas ('+item.evidence.length+')'));
  const list=element('ul');for(const text of item.evidence)list.append(element('li',text));details.append(list);box.append(details);
 }
 return box;
}
function summary(entry){
 if(selected!==entry.item.id)return;
 let panel=document.getElementById('review-detail-summary');if(!panel){panel=element('section',undefined,'review-detail-summary');panel.id='review-detail-summary';document.getElementById('review-sections')?.before(panel);}
 if(!panel)return;panel.replaceChildren(element('h3','Análisis de la nota'));
 if(entry.analysis){
  const a=entry.analysis,all=a.sections.flatMap(s=>s.items),c=counts(all);
  const top=element('div',undefined,'review-score-top');
  top.append(element('strong',points(a.score),'review-score-total'));
  const tally=element('div',undefined,'review-tally');
  for(const status of ['correct','partial','incorrect','unanswered','unverified'])if(c[status])tally.append(badge(status,STATUS[status].label+': '+c[status]));
  top.append(tally);panel.append(top);
  if(a.summary)panel.append(element('p',a.summary,'review-score-summary'));
  // Tabla por apartado: qué está bien, qué está mal y cuánto vale.
  if(a.sections.length){
   const table=element('table',undefined,'review-section-table'),head=element('thead'),hr=element('tr');
   for(const t of ['Apartado','Resultado','Puntos','Preguntas / criterios'])hr.append(element('th',t));head.append(hr);table.append(head);
   const body=element('tbody');
   const defs=entry.item.reviewSections||[];
   a.sections.forEach((section,index)=>{
    const status=sectionStatus(section),row=element('tr',undefined,'review-row '+status),def=defs.find(d=>d.id===section.id);row.dataset.section=section.id;
    const name=element('td');const order=def?defs.indexOf(def)+1:index+1;
    if(defs.length){const link=element('button',order+'. '+(def?.title||section.title),'review-link');link.type='button';link.addEventListener('click',()=>goTo(section.id));name.append(link);}else name.textContent=section.title;
    const res=element('td');res.append(badge(status));
    const items=element('td');const ic=element('span',undefined,'review-item-dots');
    for(const i of section.items){const dot=element('span',STATUS[i.status].icon,'review-dot '+i.status);dot.title=i.title+' · '+STATUS[i.status].label+' · '+shortPoints(i.score);ic.append(dot);}
    items.append(ic);
    row.append(name,res,element('td',shortPoints(section.score),'review-num'),items);body.append(row);
   });
   table.append(body);panel.append(table);
  }
  // Lista única de fallos, para no tener que abrir apartado por apartado.
  const failing=a.sections.flatMap(s=>s.items.filter(i=>['incorrect','partial','unanswered'].includes(i.status)).map(i=>({section:s,item:i})));
  if(failing.length){
   const box=element('details',undefined,'review-fail-list');box.open=true;
   box.append(element('summary','Fallos detectados ('+failing.length+')'));
   const list=element('ul');
   for(const {section,item} of failing){
    const li=element('li',undefined,'review-fail '+item.status),head=element('div',undefined,'review-fail-head');
    head.append(badge(item.status),element('strong',item.title),element('span',shortPoints(item.score)+' pts','review-points'));
    if(entry.item.reviewSections?.length){const def=entry.item.reviewSections.find(d=>d.id===section.id);const go=element('button','Ver en «'+(def?.title||section.title)+'»','review-link');go.type='button';go.addEventListener('click',()=>goTo(section.id));head.append(go);}
    li.append(head);
    const reasons=item.errors.length?item.errors:item.summary?[item.summary]:[];
    if(reasons.length){const ul=element('ul');for(const r of reasons)ul.append(element('li',r));li.append(ul);}
    list.append(li);
   }
   box.append(list);panel.append(box);
  }else if(all.every(i=>i.status==='correct'))panel.append(element('p','No se han detectado fallos.','review-all-ok'));
  if(a.bonus){const base=a.sections.some(s=>s.score.earned===null)?'Pendiente':a.sections.reduce((sum,s)=>sum+s.score.earned,0);panel.append(element('p','Nota base: '+base+' / '+a.score.max+' · Extra: +'+a.bonus.points+' · '+a.bonus.reason+' · Máximo final: '+a.score.max,'review-detail-note'));}
  if(a.identity)panel.append(element('p','Identidad confirmada por el profesor: '+a.identity.studentId+'; el documento original figura como '+a.identity.sourceStudentId+'. '+a.identity.reason,'review-detail-note'));
  panel.append(element('p','Revisión IA'+(a.generatedAt?' · '+a.generatedAt:'')+' · Rúbrica '+(a.rubricVersion||'sin versión indicada'), 'review-detail-note'));
  if(entry.grade!==undefined&&entry.grade!==''&&Number(String(entry.grade).replace(',','.'))!==a.score.earned)panel.append(element('p','Este desglose corresponde a la valoración IA. La calificación actual del profesor o de la hoja puede ser distinta.','review-detail-note'));
 }else panel.append(element('p',entry.analysisIssue||'Esta entrega no dispone de un análisis detallado. Su nota y sus comentarios siguen disponibles.','review-detail-note'));
 if(entry.solutionIssue)panel.append(element('p','Solución de referencia: '+entry.solutionIssue,'review-detail-note'));
}
// Marca cada botón de apartado con su resultado.
function nav(entry){
 if(selected!==entry.item.id)return;
 // Con análisis, la tabla del resumen hace de navegación y los botones sobran; sin análisis se mantienen.
 const covered=!!entry.analysis&&!!entry.item.reviewSections?.length;
 document.getElementById('review-sections')?.classList.toggle('review-nav-covered',covered);
 const current=entry.item.reviewSelectedSection;
 for(const row of document.querySelectorAll('#review-detail-summary tr[data-section]'))row.setAttribute('aria-current',String(row.dataset.section===current));
 for(const button of document.querySelectorAll('#review-sections button[data-section]')){
  button.querySelector(':scope > .review-badge')?.remove();
  button.classList.remove('correct','partial','incorrect','unanswered','unverified');
  const section=entry.analysis?.sections.find(s=>s.id===button.dataset.section);
  if(!section)continue;
  const status=sectionStatus(section);button.classList.add('review-nav-'+status);
  button.prepend(badge(status,shortPoints(section.score)));
 }
}
const studentValue=(entry,record)=>String(entry.item.sectionData?.values?.[record.section.id]?.[record.question.id]??'');
// QA y test: un acierto se marca en verde sin comentarios; un fallo muestra solo la solución correcta.
const FAILED=new Set(['incorrect','partial','unanswered']);
function paintQuestion(entry,record){
 if(!record.article.isConnected)return;
 const section=entry.solution?.sections.find(s=>s.id===record.section.id),answer=section?.questions?.find(q=>q.id===record.question.id);
 const analysed=entry.analysis?.sections.find(s=>s.id===record.section.id)?.items.find(q=>q.id===record.question.id);
 const value=studentValue(entry,record),isTest=record.section.type==='test';
 const correctOption=isTest?answer?.correctOption:undefined;
 // Veredicto: el análisis manda; sin análisis, un test se puede comprobar con la solución publicada.
 let status=analysed?.status;
 if(!status&&isTest&&correctOption!==undefined)status=!value.trim()?'unanswered':value===String(correctOption)?'correct':'incorrect';
 const failed=FAILED.has(status);
 const article=record.article,title=article.querySelector(':scope > h3');
 article.classList.add('review-q');article.classList.remove('correct','partial','incorrect','unanswered','unverified');
 title?.querySelector('.review-badge')?.remove();title?.querySelector('.review-points')?.remove();
 if(status){
  article.classList.add(status);
  title?.prepend(badge(status));
  if(analysed&&status!=='correct')title?.append(element('span',points(analysed.score),'review-points'));
 }
 // Respuesta del alumno y, solo si falla en QA, la solución correcta al lado.
 let pair=article.querySelector(':scope > .review-answer-pair');
 const showReference=failed&&!isTest&&answer;
 if(showReference){
  if(!pair){
   pair=element('div',undefined,'review-answer-pair');const student=element('div','','review-answer-student');student.append(element('h4','Respuesta del alumno'));
   for(const child of [...article.children].slice(1))if(!child.classList.contains('review-feedback')&&!child.classList.contains('review-fail-note'))student.append(child);
   pair.append(student,element('div','','review-answer-reference'));article.append(pair);
  }
  pair.children[0].className='review-answer-student '+status;
  const reference=pair.children[1];reference.replaceChildren(element('h4','Solución correcta'));
  const isCode=record.question.code||record.question.format==='gaps';
  const expectedNode=element(isCode?'pre':'p',answer.answer,'review-model-text');if(isCode)expectedNode.classList.add('review-model-snippet');
  reference.append(expectedNode);
 }else if(pair){
  // Deshace la comparación si ya no procede (p. ej. la pregunta pasa a estar correcta).
  const student=pair.children[0];for(const child of [...student.children].slice(1))pair.before(child);pair.remove();
 }
 // En los tests la lista de opciones ya indica la correcta y la elegida errónea.
 const options=article.querySelector('ol');
 if(isTest&&options){
  [...options.children].forEach((li,index)=>{
   li.querySelector('.review-option-tag')?.remove();li.classList.remove('option-correct','option-wrong');
   const chosen=value===String(index),right=correctOption===index;
   const plain=li.querySelector('.review-chosen-tag');if(plain)plain.hidden=chosen&&correctOption!==undefined;
   if(right){li.classList.add('option-correct');li.append(element('span',chosen?'✓ Correcta · elegida':'✓ Correcta','review-option-tag ok'));}
   else if(chosen&&correctOption!==undefined){li.classList.add('option-wrong');li.append(element('span','✗ Elegida · incorrecta','review-option-tag ko'));}
  });
 }
 article.querySelector(':scope > .review-feedback')?.remove();
 article.querySelector(':scope > .review-fail-note')?.remove();
 article.querySelector(':scope > .review-no-reference')?.remove();
 // Sin solución publicada, un fallo se explica con una sola línea del análisis.
 if(failed&&!answer&&!(isTest&&correctOption!==undefined)){
  const reason=analysed?.errors?.[0]||analysed?.summary;
  if(reason)article.append(element('p',reason,'review-fail-note'));
 }
 else if(!status&&!answer&&entry.solutionDone)article.append(element('p','Sin análisis ni solución de referencia: no se puede indicar si es correcta.','review-detail-note review-no-reference'));
}
// Webcode: dos botones sobre el editor que abren la solución y el análisis en ventanas modales.
let codeEntry=null,solutionTab='html';
function dialog(id,title){
 let box=document.getElementById(id);if(box)return box;
 box=element('dialog',undefined,'review-dialog');box.id=id;box.setAttribute('aria-labelledby',id+'-title');
 const head=element('header',undefined,'review-dialog-head'),heading=element('h2',title);heading.id=id+'-title';
 const close=element('button','✕','review-dialog-close secondary');close.type='button';close.setAttribute('aria-label','Cerrar');close.addEventListener('click',()=>box.close());
 head.append(heading,close);box.append(head,element('div',undefined,'review-dialog-body'));
 box.addEventListener('click',event=>{if(event.target===box)box.close();});
 document.body.append(box);return box;
}
function webcode(entry){
 const sectionId=entry.item.reviewSelectedSection||entry.item.reviewSections?.find(s=>s.type==='webcode')?.id||'principal';
 return {solution:entry.solution?.sections.find(s=>s.id===sectionId&&s.type==='webcode'),analysed:entry.analysis?.sections.find(s=>s.id===sectionId&&s.type==='webcode')};
}
function paintSolution(){
 const box=dialog('review-solution-dialog','Solución modelo'),body=box.querySelector('.review-dialog-body'),section=codeEntry&&webcode(codeEntry).solution;
 body.replaceChildren();if(!section){body.append(element('p','No hay solución publicada para este apartado.','review-detail-note'));return;}
 const tabs=element('div',undefined,'pestanas review-dialog-tabs');tabs.setAttribute('role','tablist');
 for(const [key,label] of [['html','HTML'],['css','CSS'],['js','JavaScript']]){
  const button=element('button',label);button.type='button';button.setAttribute('role','tab');button.dataset.solutionTab=key;button.setAttribute('aria-selected',String(key===solutionTab));
  if(!section.code[key])button.classList.add('review-tab-empty');
  button.addEventListener('click',()=>{solutionTab=key;paintSolution();});tabs.append(button);
 }
 body.append(tabs,element('p',section.explanation||'Solución de referencia: se admiten implementaciones equivalentes.','review-detail-note'),element('pre',section.code[solutionTab]||'(Sin contenido en esta pestaña)','review-dialog-code'));
}
function paintAnalysis(){
 const box=dialog('review-analysis-dialog','Análisis del código'),body=box.querySelector('.review-dialog-body'),analysed=codeEntry&&webcode(codeEntry).analysed;
 body.replaceChildren();if(!analysed){body.append(element('p','Este apartado no tiene análisis.','review-detail-note'));return;}
 const head=element('p',undefined,'review-panel-head');head.append(badge(sectionStatus(analysed)),element('strong',points(analysed.score)));body.append(head);
 for(const criterion of analysed.items)body.append(feedback(criterion));
}
function code(entry){
 if(selected!==entry.item.id)return;
 const panels=document.querySelector('.detalle .paneles');if(!panels)return;
 let bar=document.getElementById('review-code-actions');
 if(!bar){
  bar=element('div',undefined,'review-code-actions');bar.id='review-code-actions';
  const sol=element('button','Ver solución','secondary');sol.type='button';sol.id='review-open-solution';
  sol.addEventListener('click',()=>{const section=codeEntry&&webcode(codeEntry).solution;solutionTab=section&&!section.code[codeEntry.tab]?['html','css','js'].find(k=>section.code[k])||'html':['html','css','js'].includes(codeEntry?.tab)?codeEntry.tab:'html';paintSolution();dialog('review-solution-dialog').showModal();});
  const ana=element('button',undefined,'secondary');ana.type='button';ana.id='review-open-analysis';
  ana.addEventListener('click',()=>{paintAnalysis();dialog('review-analysis-dialog').showModal();});
  bar.append(sol,ana);
  // Dentro de la cabecera del panel de código, a la izquierda de «Copiar código completo».
  const copy=document.getElementById('copy-code');if(copy)copy.before(bar);else panels.before(bar);
 }
 codeEntry=entry;
 const {solution,analysed}=webcode(entry);
 bar.hidden=panels.hidden||!solution&&!analysed;
 document.getElementById('review-open-solution').hidden=!solution;
 const ana=document.getElementById('review-open-analysis');ana.hidden=!analysed;
 if(analysed){ana.replaceChildren(badge(sectionStatus(analysed),shortPoints(analysed.score)),document.createTextNode(' Ver análisis del código'));}
 // Si un modal está abierto (p. ej. al llegar la solución), se actualiza su contenido.
 if(document.getElementById('review-solution-dialog')?.open)paintSolution();
 if(document.getElementById('review-analysis-dialog')?.open)paintAnalysis();
}
function refresh(entry){summary(entry);nav(entry);for(const record of entry.questions)paintQuestion(entry,record);code(entry);}
window.ReviewDetailed={
 question(article,item,section,question){const entry=state(item);entry.questions=entry.questions.filter(r=>r.article.isConnected);const record={article,section,question};entry.questions.push(record);nav(entry);code(entry);paintQuestion(entry,record);},
 code(item,tab){const entry=state(item);entry.tab=tab;nav(entry);code(entry);},
 analysis(id,value,issue){const entry=records.get(id);if(!entry)return;const previous=entry.analysis?.solutionVersion;readAnalysis(entry,value);if(issue)entry.analysisIssue=String(issue);if(entry.analysis?.solutionVersion!==previous){entry.solution=null;entry.loading=loadSolution(entry);}refresh(entry);},
 grade(id,value){const entry=records.get(id);if(entry){entry.grade=value;summary(entry);}}
};
window.addEventListener('review-selection',event=>{selected=event.detail?.id||null;const item=event.detail?.reviewItem;if(item)refresh(state(item));});
})();
