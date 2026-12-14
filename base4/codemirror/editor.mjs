import {EditorState,Compartment} from '@codemirror/state'
import {EditorView,keymap,lineNumbers,highlightActiveLine,highlightActiveLineGutter,highlightSpecialChars,drawSelection,rectangularSelection,highlightTrailingWhitespace} from '@codemirror/view'
import {foldGutter,foldAll,unfoldAll,bracketMatching,indentOnInput,indentUnit,syntaxHighlighting,defaultHighlightStyle} from '@codemirror/language'
import {isolateHistory,history,undo,undoDepth,redo,historyKeymap,defaultKeymap,indentWithTab,indentSelection,toggleComment} from '@codemirror/commands'
import {highlightSelectionMatches,openSearchPanel,searchKeymap,gotoLine} from '@codemirror/search'
import {html} from '@codemirror/lang-html'
import {css} from '@codemirror/lang-css'
import {javascript} from '@codemirror/lang-javascript'
import {oneDark} from '@codemirror/theme-one-dark'

window.createBaseEditor=canEdit=>{
 const fields=document.getElementById('answer-fields')
 const languages={html:html({autoCloseTags:false}),js:javascript(),css:css()}
 const editors=new Map(),bar=document.createElement('div')
 bar.className='code-tools'
 fields.before(bar)
 const actionsBox=fields.querySelector('.editor-actions')
 const theme=new Compartment(),wrap=new Compartment(),lock=new Compartment()
 let light=false,wrapped=false,current=null
 const allowed=el=>!fields.disabled&&!el.hidden&&!el.readOnly&&!fields.closest('[inert],[hidden]')&&canEdit()
 const palette=()=>light?syntaxHighlighting(defaultHighlightStyle):[oneDark,EditorView.editorAttributes.of({class:'cm-dark'})]
 const wrapping=()=>wrapped?EditorView.lineWrapping:[]
 const access=()=>[EditorState.readOnly.of(fields.disabled),EditorView.editable.of(!fields.disabled)]
 const actions=[
  ['↷','Rehacer','Redo',redo],['⌕','Buscar y reemplazar','Find and replace',openSearchPanel],
  ['#','Ir a línea','Go to line',gotoLine],['//','Comentar selección','Toggle comment',toggleComment],
  ['⇥','Ajustar sangría','Indent selection',indentSelection],
  ['⊟','Plegar bloques','Fold all',foldAll],['⊞','Desplegar bloques','Unfold all',unfoldAll],
  ['↩︎','Ajustar líneas','Wrap lines',()=>{wrapped=!wrapped;configure(wrap,wrapping())}],
  ['◐','Cambiar tema','Switch theme',()=>{light=!light;configure(theme,palette())}]
 ]
 function configure(slot,value){for(const view of editors.values())view.dispatch({effects:slot.reconfigure(value)})}
 for(const [icon,es,en,run] of actions){
  const button=document.createElement('button')
  button.type='button';button.textContent=icon;button.title=es+' / '+en;button.setAttribute('aria-label',button.title)
  button.addEventListener('mousedown',e=>e.preventDefault())
  button.onclick=()=>{if(current&&allowed(current)){const view=editors.get(current);view.focus();view.dispatch({annotations:isolateHistory.of('full')});run(view)}}
  bar.append(button)
 }
 function state(el){
  return EditorState.create({doc:el.value,extensions:[
   languages[el.id],theme.of(palette()),wrap.of(wrapping()),lock.of(access()),
   lineNumbers(),highlightActiveLineGutter(),highlightActiveLine(),foldGutter(),bracketMatching(),
   highlightSpecialChars(),highlightTrailingWhitespace(),highlightSelectionMatches(),drawSelection(),
   EditorState.allowMultipleSelections.of(true),rectangularSelection(),history(),indentUnit.of('  '),
   EditorState.tabSize.of(2),indentOnInput(),keymap.of([indentWithTab,...historyKeymap,...searchKeymap,...defaultKeymap]),
   EditorView.contentAttributes.of({'aria-label':el.getAttribute('aria-label'),spellcheck:'false',autocorrect:'off',autocapitalize:'off'}),
   EditorView.theme({'&':{height:'100%'}}),
   EditorState.changeFilter.of(tr=>!tr.docChanged||(allowed(el)&&tr.newDoc.length<=el.maxLength&&
    !tr.isUserEvent('input.drop')&&!tr.isUserEvent('delete.drag'))),
   EditorView.updateListener.of(update=>{
    if(!update.docChanged)return
    const code=update.state.doc.toString()
    if(el.value===code)return
    el.value=code
    el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText'}))
   })
  ]})
 }
 function display(el){
  current=languages[el.id]?el:null;bar.hidden=!current
  if(current&&actionsBox.parentNode!==bar)bar.append(actionsBox)
  if(!current&&actionsBox.parentNode!==fields)fields.prepend(actionsBox)
  for(const [field,view] of editors)view.dom.hidden=field!==current
  if(!current)return false
  let view=editors.get(el)
  if(!view){
   view=new EditorView({state:state(el),parent:fields})
   editors.set(el,view)
   // Las acciones nativas pasan por la misma política de entrada que el textarea.
   for(const [type,inputType] of [['paste','insertFromPaste'],['cut','deleteByCut'],['drop','insertFromDrop']]){
    view.dom.addEventListener(type,event=>{
     if(!el.dispatchEvent(new InputEvent('beforeinput',{bubbles:true,cancelable:true,inputType}))){
      event.preventDefault();event.stopImmediatePropagation()
     }
    },true)
   }
   el.classList.add('cm-source')
   el.baseEditor={
    canUndo:()=>undoDepth(view.state)>0,undo:()=>{view.focus();undo(view)},
    insert:(text,from,to)=>{view.focus();view.dispatch({changes:{from,to,insert:text},selection:{anchor:from+text.length},scrollIntoView:true,annotations:isolateHistory.of('full'),userEvent:'input'})}
   }
  }else if(view.state.doc.toString()!==el.value)view.setState(state(el))
  return true
 }
 function selection(target){
  const view=editors.get(current)
  if(!view?.contentDOM.contains(target))return target
  const {from,to}=view.state.selection.main
  current.setSelectionRange(from,to)
  return current
 }
 function enabled(){
  if(editors.size&&editors.values().next().value.state.readOnly!==fields.disabled)configure(lock,access())
  for(const b of bar.children)b.disabled=fields.disabled
 }
 function reset(){for(const [el,v] of editors)v.setState(state(el))}
 return {display,selection,enabled,reset,focus:el=>editors.has(el)?editors.get(el).focus():el.focus()}
}
