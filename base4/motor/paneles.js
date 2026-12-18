/* Paneles de trabajo: se cambia su geometría, nunca se trasladan los iframes al cambiar de tamaño. */
(() => {
 'use strict';
 const panels=new Map(),layouts=new Map(),notebook=document.getElementById('cuaderno');
 const english=()=>document.documentElement.lang==='en';
 const text=(es,en)=>english()?en:es;
 const icon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
 const maximizeIcon=icon('M5 5h14v14H5z'),restoreIcon=icon('M8 5V3h13v13h-2M3 8h13v13H3z');
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
 let topLayer=100,gesture=null,frameRequest=0;
 let enabled=window.Lab?.sections?.[0]?.type==='webcode';
 const dock=document.createElement('nav');
 dock.className='workspace-dock';dock.hidden=true;
 dock.setAttribute('aria-label',text('Ventanas minimizadas','Minimized windows'));
 notebook.append(dock);
 function bounds(full=false){
  const margin=full?0:8,view=window.visualViewport,left=(view?.offsetLeft||0)+margin,edge=(view?.offsetTop||0)+margin;
  const width=Math.max(1,(view?.width||innerWidth)-2*margin),height=Math.max(1,(view?.height||innerHeight)-2*margin);
  const bar=document.getElementById('practice-toolbar');
  const barBottom=bar&&!bar.hidden?bar.getBoundingClientRect().bottom+margin:edge;
  const top=Math.max(edge,Math.min(barBottom,edge+height));
  const bottom=edge+height;
  return {left,top,width,height:Math.max(1,bottom-top)};
 }
 function geometry(panel,rect){
  const b=bounds(panel.maximized||panel.floating);
  const width=clamp(rect.width,Math.min(260,panel.minW??260,b.width),b.width),height=clamp(rect.height,Math.min(170,panel.minH??170,b.height),b.height);
  // Se conserva visible al menos el 25 %; nunca se rebasa el límite superior.
  const overflow=panel.maximized?0:.75;
  const left=clamp(rect.left,b.left-width*overflow,b.left+b.width-width*(1-overflow));
  const top=clamp(rect.top,b.top,b.top+b.height-height*(1-overflow));
  Object.assign(panel.element.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  panel.rect={left,top,width,height};
 }
 function front(panel){
  // Mantener todas las ventanas por debajo de los botones de restauración (9999).
  if(topLayer>=9998){
   const ordered=[...panels.values()].sort((a,b)=>(Number(a.element.style.zIndex)||0)-(Number(b.element.style.zIndex)||0));
   topLayer=100;
   for(const item of ordered)item.element.style.zIndex=String(++topLayer);
  }
  panel.element.style.zIndex=String(++topLayer);
 }
 function fitAll(){
  frameRequest=0;const b=bounds();
  document.documentElement.style.setProperty('--workspace-width',b.width+'px');
  document.documentElement.style.setProperty('--workspace-height',b.height+'px');
  for(const panel of panels.values())if(!panel.task&&panel.element.isConnected&&(panel.floating||panel.window)&&(!panel.window||panel.element.open))geometry(panel,panel.maximized?bounds(true):panel.rect||panel.element.getBoundingClientRect());
 }
 function scheduleFit(){if(!frameRequest)frameRequest=requestAnimationFrame(fitAll);}
 function translate(panel){
  const name=panel.label();
  const active=enabled||panel.floating;
  const restoring=panel.maximized||(!panel.floating&&!panel.window);
  const label=(restoring?text('Restaurar ','Restore '):text('Maximizar ','Maximize '))+name;
  panel.maximize.title=label;panel.maximize.setAttribute('aria-label',label);
  panel.maximize.innerHTML=restoring?restoreIcon:maximizeIcon;
  if(panel.pin){
   panel.pin.hidden=!active;panel.pin.disabled=!panel.floating;
   panel.pin.title=text('Volver a la posición original · ','Return to original position · ')+name;
   panel.pin.setAttribute('aria-label',panel.pin.title);
  }
  if(panel.task){
   panel.task.querySelector('span').textContent=name;
   panel.task.title=text('Restaurar ','Restore ')+name;
   panel.task.setAttribute('aria-label',panel.task.title);
  }
  panel.minimize.title=text('Minimizar ','Minimize ')+name;
  panel.minimize.setAttribute('aria-label',panel.minimize.title);
  panel.minimize.disabled=!panel.pin&&!panel.window&&!panel.floating;
  panel.maximize.hidden=panel.minimize.hidden=!active;
  if(panel.close){
   panel.close.hidden=!active;
   const foldable=panel.element.tagName==='DETAILS';
   panel.close.disabled=!panel.floating&&!foldable;
   panel.close.title=foldable?text('Cerrar y contraer · ','Close and collapse · ')+name:text('Cerrar: volver a su posición original · ','Close: return to original position · ')+name;
   panel.close.setAttribute('aria-label',panel.close.title);
  }
  for(const handle of panel.handles){
   const side=handle.dataset.edge;
   const names={left:'izquierda',right:'derecha',top:'superior',bottom:'inferior','top-left':'superior izquierda','top-right':'superior derecha','bottom-left':'inferior izquierda','bottom-right':'inferior derecha'};
   handle.title=text('Cambiar tamaño · '+names[side],'Resize · '+side.replace('-',' '));
   handle.setAttribute('aria-label',handle.title+' · '+name);
  }
  panel.header.tabIndex=active?0:-1;
  panel.header.classList.toggle('is-draggable',active&&!panel.maximized);
  panel.header.title=active&&!panel.maximized?text('Arrastra esta barra para mover el panel','Drag this bar to move the panel'):'';

 }
 // Reserva el espacio en el flujo sin mover el panel ni recargar sus iframes.
 function reserveSlot(panel,rect){
  if(panel.window||panel.slot)return;
  const el=panel.element,style=getComputedStyle(el);
  const slot=document.createElement('div');
  slot.className='workspace-slot';
  slot.setAttribute('aria-hidden','true');
  slot.style.margin=style.margin;
  if(!el.parentElement.classList.contains('paneles'))slot.style.height=rect.height+'px';
  el.before(slot);
  panel.slot=slot;
 }
 function releaseSlot(panel){
  panel.slot?.remove();
  panel.slot=null;
 }
 function setFloating(panel,value,preserveGesture=false,startRect=null){
  if(value&&!enabled&&!preserveGesture)return;
  if(!preserveGesture)finishGesture();
  const rect=panel.element.getBoundingClientRect();
  if(value)reserveSlot(panel,rect);
  else{
   releaseSlot(panel);
   if(panel.floating)panel.savedRect=panel.maximized?panel.restoreRect:panel.rect;
   panel.restoreRect=panel.rect=null;
  }
  if(value&&!startRect){panel.minW=panel.savedRect?.width;panel.minH=panel.savedRect?.height;}
  panel.floating=value;panel.maximized=false;panel.element.classList.remove('is-maximized');
  panel.element.classList.toggle('is-floating',value);
  if(value){
   if(panel.element.tagName==='DETAILS')panel.element.open=true;
   geometry(panel,startRect||(preserveGesture?{left:rect.left,top:rect.top,width:Math.min(rect.width||720,960),height:Math.min(rect.height||450,650)}:panel.savedRect||initialRect()));front(panel);
  }else{
   for(const name of ['left','top','width','height','z-index'])panel.element.style.removeProperty(name);
   if(panel.window&&panel.element.open)center(panel);
  }
  translate(panel);
 }
 function initialRect(){
  const b=bounds(),width=Math.min(880,b.width*.86),height=Math.min(650,b.height*.82);
  return {left:b.left+(b.width-width)/2,top:b.top+(b.height-height)/2,width,height};
 }
 function maximize(panel){
  if(!enabled&&!panel.floating)return;
  finishGesture();
  if(!panel.floating&&!panel.window){
   if(panel.element.tagName==='DETAILS'&&!panel.element.open){
    panel.element.open=true;front(panel);
    return;
   }
   setFloating(panel,true);return;
  }
  if(panel.maximized){
   panel.maximized=false;panel.element.classList.remove('is-maximized');
   geometry(panel,panel.restoreRect);panel.savedRect={...panel.rect};
  }else{
   if(!panel.floating){panel.savedRect=panel.rect;setFloating(panel,true);}
   panel.restoreRect={...panel.rect};panel.maximized=true;
   panel.element.classList.add('is-maximized');geometry(panel,bounds(true));
  }
  translate(panel);front(panel);
 }
 function showPanel(panel,focus=false){
  if(!panel.task)return;
  panel.task.remove();panel.task=null;
  panel.element.classList.remove('is-minimized');panel.element.inert=false;
  dock.hidden=!dock.childElementCount;
  if(focus){
   if(panel.floating||panel.window){
    geometry(panel,panel.maximized?bounds(true):panel.rect);
   }else panel.header.scrollIntoView({block:'nearest'});
   front(panel);
   panel.header.focus({preventScroll:true});
  }
  scheduleFit();
 }
 function minimize(panel){
  if(!enabled||panel.task||(!panel.pin&&!panel.window))return;
  finishGesture();
  const task=document.createElement('button');
  task.type='button';task.className='workspace-task';
  task.innerHTML=icon('M14 4h6v6M20 4l-9 9M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4')+'<span></span>';
  task.dataset.panel=panel.pin?.id||panel.element.id;
  task.addEventListener('click',()=>showPanel(panel,true));
  panel.task=task;translate(panel);
  dock.append(task);dock.hidden=false;
  panel.element.classList.add('is-minimized');panel.element.inert=true;
  task.focus({preventScroll:true});scheduleFit();
 }
 function closePanel(panel){
  if(!enabled&&!panel.floating)return;
  setFloating(panel,false);
  if(panel.element.tagName==='DETAILS')panel.element.open=false;
 }
 function center(panel){
  const b=bounds(),box=panel.element.getBoundingClientRect();
  const width=Math.min(box.width||800,b.width),height=Math.min(box.height||520,b.height);
  geometry(panel,{left:b.left+(b.width-width)/2,top:b.top+(b.height-height)/2,width,height});front(panel);
 }
 function finishGesture(){
  if(!gesture)return;
  const {target,id,panel}=gesture;gesture=null;
  panel.element.classList.remove('is-moving','is-resizing');
  document.documentElement.classList.remove('workspace-dragging');
  if(target.hasPointerCapture?.(id))target.releasePointerCapture(id);
  panel.syncEdges();
  if(panel.floating&&!panel.maximized&&panel.rect)panel.savedRect={...panel.rect};
 }
 function beginGesture(panel,event,kind){
  if(event.button!==0||gesture)return;
  if(kind==='move'&&(panel.maximized||(!enabled&&!panel.floating)))return;
  if(kind==='move'&&event.target.closest('button,input,textarea,select,a'))return;
  event.preventDefault();event.stopPropagation();
  const target=event.currentTarget;
  gesture={panel,target,id:event.pointerId,kind,x:event.clientX,y:event.clientY,rect:panel.element.getBoundingClientRect(),pending:!panel.floating||panel.maximized};
  panel.element.classList.add(kind==='move'?'is-moving':'is-resizing');
  document.documentElement.classList.add('workspace-dragging');front(panel);
  target.setPointerCapture(event.pointerId);
 }
 function adjust(panel,rect,kind,dx,dy){
  if(kind==='move'){
   geometry(panel,{left:rect.left+dx,top:rect.top+dy,width:rect.width,height:rect.height});
   return;
  }
  const b=bounds(true),left=kind.endsWith('left'),top=kind.startsWith('top');
  const right=rect.left+rect.width,bottom=rect.top+rect.height;
  const maxW=left?right-b.left:b.left+b.width-rect.left;
  const maxH=top?bottom-b.top:b.top+b.height-rect.top;
  const width=(kind==='top'||kind==='bottom')?rect.width:clamp(rect.width+(left?-dx:dx),Math.min(260,rect.width,maxW),maxW);
  const height=kind==='left'||kind==='right'?rect.height:clamp(rect.height+(top?-dy:dy),Math.min(170,rect.height,maxH),maxH);
  geometry(panel,{left:left?right-width:rect.left,top:top?bottom-height:rect.top,width,height});
 }
 function detachForResize(panel,rect){
  panel.minW=Math.min(260,rect.width);panel.minH=Math.min(170,rect.height);
  panel.savedRect=panel.restoreRect=null;
  setFloating(panel,true,true,rect);
 }
 function pointerMove(event){
  if(!gesture||gesture.id!==event.pointerId)return;
  const {panel,kind,x,y}=gesture,dx=event.clientX-x,dy=event.clientY-y;
  if(gesture.pending){
   if(((kind==='top'||kind==='bottom')&&!dy)||((kind==='left'||kind==='right')&&!dx))return;
   if(Math.hypot(dx,dy)<4)return;
   if(kind==='move'){setFloating(panel,true,true);gesture.rect=panel.element.getBoundingClientRect();}
   else detachForResize(panel,gesture.rect);
   gesture.pending=false;
  }
  event.preventDefault();adjust(panel,gesture.rect,kind,dx,dy);
 }
 function keyboard(panel,event,kind){
  if((kind==='move'&&(!panel.floating||panel.maximized))||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
  event.preventDefault();event.stopPropagation();
  const amount=event.shiftKey?1:10,dx=event.key==='ArrowRight'?amount:event.key==='ArrowLeft'?-amount:0,dy=event.key==='ArrowDown'?amount:event.key==='ArrowUp'?-amount:0;
  if(((kind==='top'||kind==='bottom')&&!dy)||((kind==='left'||kind==='right')&&!dx))return;
  const rect=panel.element.getBoundingClientRect();
  if(!panel.floating||panel.maximized)detachForResize(panel,rect);
  adjust(panel,rect,kind,dx,dy);
  panel.savedRect={...panel.rect};front(panel);
 }
 function register(element,{header,label,pinId}={}){
  if(panels.has(element))return panels.get(element).api;
  header||=element.querySelector(':scope > header, :scope > summary, :scope > legend');
  if(!header)return null;
  const panel={element,header,label:label||(()=>header.querySelector('h2,.question-label,.eyebrow,[data-text]')?.textContent.trim()||text('Panel','Panel')),window:element.tagName==='DIALOG',floating:false,maximized:false,restoreRect:null,alwaysFloating:false,rect:null,savedRect:null};
  element.classList.add('workspace-panel');header.classList.add('workspace-header');
  if(panel.window)element.classList.add('workspace-window');
  const body=document.createElement('div');body.className='workspace-body';
  for(const child of [...element.childNodes])if(child!==header)body.append(child);
  element.append(body);
  const controls=document.createElement('span');controls.className='workspace-controls';
  const button=(className,svg)=>{const el=document.createElement('button');el.type='button';el.className=className;el.innerHTML=svg;return el;};
  if(pinId){
   panel.pin=button('workspace-pin',icon('M8 3h8l-1 8 3 3v1H6v-1l3-3-1-8ZM12 15v6'));
   panel.pin.id=pinId;
   panel.pin.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();setFloating(panel,false);});
   controls.append(panel.pin);
  }
  panel.minimize=button('workspace-minimize',icon('M5 17h14'));
  panel.maximize=button('workspace-maximize',maximizeIcon);if(pinId)panel.maximize.id=pinId.replace('-pin','-maximize');
  controls.append(panel.minimize,panel.maximize);header.append(controls);
  if(!panel.window){
   panel.close=button('workspace-close',icon('M6 6l12 12M18 6L6 18'));
   controls.append(panel.close);
   panel.close.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();closePanel(panel);});
  }else element.addEventListener('close',()=>{if(!element.open){showPanel(panel);setFloating(panel,false);}});
  panel.handles=['left','right','top','bottom','top-left','top-right','bottom-left','bottom-right'].map(side=>{
   const handle=button('workspace-resize workspace-resize-'+side,'');
   handle.dataset.edge=side;
   handle.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();});
   handle.addEventListener('pointerdown',event=>beginGesture(panel,event,side));
   handle.addEventListener('keydown',event=>keyboard(panel,event,side));
   element.append(handle);return handle;
  });
  panel.maximize.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();maximize(panel);});
  panel.minimize.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();minimize(panel);});
  header.addEventListener('pointerdown',event=>beginGesture(panel,event,'move'));
  header.addEventListener('keydown',event=>{if(event.target===header)keyboard(panel,event,'move');});
  element.addEventListener('pointerdown',()=>{if(panel.floating||panel.window)front(panel);});
  element.addEventListener('focusin',()=>{if(panel.floating||panel.window)front(panel);});
  for(const target of [header,...panel.handles]){
   target.addEventListener('pointermove',pointerMove);
   for(const type of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(type,finishGesture);
  }
  function syncEdges(){
   if(element.tagName!=='DETAILS'||gesture?.panel===panel)return;
   const host=element.open?element:header;
   for(const edge of panel.handles)if(edge.parentNode!==host)host.append(edge);
  }
  panel.syncEdges=syncEdges;syncEdges();
  element.addEventListener('toggle',syncEdges);
  element.addEventListener('toggle',()=>{if(panel.floating&&element.tagName==='DETAILS'&&!element.open)element.open=true;});
  panel.api={open({alwaysFloating=false}={}){
   showPanel(panel);panel.alwaysFloating=alwaysFloating;
   if(!element.contains(document.activeElement))panel.launcher=document.activeElement;
   if((alwaysFloating||panel.savedRect)&&enabled&&!panel.floating){
    if(panel.window&&!panel.savedRect){const b=bounds(),width=Math.min(880,b.width),height=Math.min(650,b.height);panel.savedRect={left:b.left+(b.width-width)/2,top:b.top+(b.height-height)/2,width,height};}
    setFloating(panel,true);
   }
   else if(panel.floating)geometry(panel,panel.maximized?bounds(true):panel.savedRect||panel.rect);
   else center(panel);
   translate(panel);front(panel);
  },fit:()=>{geometry(panel,panel.maximized?bounds(true):panel.rect||element.getBoundingClientRect());},dock:()=>setFloating(panel,false)};
  panels.set(element,panel);translate(panel);
  const previous=layouts.get(element.dataset.panelKey);
  if(previous){panel.savedRect=previous.rect;if(previous.floating)setFloating(panel,true);}
  return panel.api;
 }
 function setEnabled(value){
  enabled=value===true;
  for(const panel of panels.values()){
   if(!enabled)showPanel(panel);
   if(!enabled&&panel.floating)setFloating(panel,false);
   else if(enabled&&panel.alwaysFloating&&panel.window&&panel.element.open)setFloating(panel,true);
   translate(panel);
  }
 }
 window.LabPanels={register,setEnabled};
 register(document.getElementById('statement'),{pinId:'statement-pin'});
 register(document.getElementById('editor-title').closest('.panel'),{pinId:'editor-pin'});
 register(document.getElementById('preview-title').closest('.panel'),{pinId:'preview-pin'});
 const questions=document.getElementById('question-fields');
 function scan(){
  for(const [el,panel]of panels)if(!el.isConnected){if(gesture?.panel===panel)finishGesture();if(el.dataset.panelKey)layouts.set(el.dataset.panelKey,{floating:panel.floating,rect:panel.restoreRect||panel.rect||panel.savedRect});releaseSlot(panel);panels.delete(el);}
  for(const el of questions.querySelectorAll(':scope > .exam-question'))register(el);
 }
 new MutationObserver(scan).observe(questions,{childList:true});scan();
 new MutationObserver(()=>{dock.setAttribute('aria-label',text('Ventanas minimizadas','Minimized windows'));for(const panel of panels.values())translate(panel);}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 new MutationObserver(()=>{
  if(notebook.hidden||notebook.inert){finishGesture();for(const panel of panels.values())showPanel(panel);for(const panel of panels.values())if(panel.window&&panel.element.open)panel.element.close();}
  scheduleFit();
 }).observe(notebook,{attributes:true,attributeFilter:['hidden','inert']});
 window.addEventListener('resize',scheduleFit);window.visualViewport?.addEventListener('resize',scheduleFit);window.visualViewport?.addEventListener('scroll',scheduleFit);
 document.addEventListener('fullscreenchange',()=>{finishGesture();scheduleFit();});
 window.addEventListener('blur',finishGesture);
 const observer=new ResizeObserver(scheduleFit);observer.observe(dock);observer.observe(document.getElementById('practice-toolbar'));
 fitAll();
})();
