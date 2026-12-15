/* Las pausas continúan la reserva. Una entrega requiere autorización y otra reserva. */
(function(root){
'use strict';
root.LabFileDelivery={init({config,readRecoveryFile,checkRecoveryLimit,reopen,validEmail,recover,hasDraft=()=>false,canRecover=()=>true}){
 const d=document,$=id=>d.getElementById(id),button=$('file-delivery-open');
 const dialog=$('file-delivery-dialog'),input=$('file-delivery-input'),resume=$('file-delivery-send'),status=$('file-delivery-status');
 const text=(es,en)=>document.documentElement.lang==='en'?en:es;
 const extension=$('file-extension'),minutes=$('file-minutes'),key=$('file-key'),errorBox=$('file-error');
 const authorization=$('file-authorization');
 const unlockBox=$('pause-key-box'),unlockKey=$('pause-key');
 let encrypted=null;
 unlockKey.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();resume.click();}});
 let documentText=null,busy=false,reopening=null,newAttempt=false;
 dialog.addEventListener('close',()=>{key.value='';unlockKey.value='';encrypted=null;});
 key.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();resume.click();}});
 function refresh(){if(button){button.hidden=!canRecover()||hasDraft();button.textContent=text('Recuperar','Recover');button.disabled=busy;}
  $('file-delivery-title').textContent=text('Recuperar práctica desde archivo','Recover practice from a file');$('file-delivery-close').textContent=text('Cerrar','Close');resume.textContent=encrypted?text('Descifrar','Decrypt'):reopening?text('Autorizar y continuar','Authorize and continue'):text('Recuperar y continuar','Recover and continue');
  $('file-minutes-label').textContent=text('Minutos extra','Extra minutes');
  $('file-key-label').textContent=text('Clave de desbloqueo del profesor','Teacher unlock password');}
 refresh();$('student').addEventListener('input',refresh);window.addEventListener('storage',refresh);
 button?.addEventListener('click',()=>{if(!busy){input.value='';input.click();}});
 $('file-delivery-close').addEventListener('click',()=>{if(!busy)dialog.close();});
 dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault();});
 input.addEventListener('change',async()=>{
  const file=input.files?.[0];if(!file||busy)return;
  encrypted=null;unlockKey.value='';unlockBox.hidden=true;
  await inspect(file);
 });
 async function inspect(file,secret){
  busy=true;documentText=null;resume.disabled=true;
  reopening=null;extension.hidden=true;authorization.hidden=true;minutes.value='10';key.value='';errorBox.textContent='';
  dialog.dataset.state='idle';if(!dialog.open)dialog.showModal();status.textContent=text('Comprobando archivo…','Checking file…');
  try{
   if(file.size>3000000)throw Error(text('El archivo es demasiado grande.','The file is too large.'));
   let raw=await file.text();
   if(raw.trim().startsWith('SSII4E1.')){
    if(!secret){
     encrypted=file;unlockBox.hidden=false;
     $('pause-key-label').textContent=text('Código de recuperación','Recovery code');
     status.textContent=text('Introduce el código que recibiste al pausar.','Enter the code you received when pausing.');
     resume.disabled=false;unlockKey.focus();return;
    }
    try{
     const {decryptDocument}=await import('./criptografia.mjs');
     raw=await decryptDocument(raw.trim(),secret);
    }catch{
     errorBox.textContent=text('Código incorrecto o archivo dañado.','Incorrect code or damaged file.');
     resume.disabled=false;unlockKey.focus();return;
    }
    encrypted=null;unlockBox.hidden=true;
   }
   const saved=await readRecoveryFile(raw);
   if(saved?.format!==config.format.save||saved.version!==1||!['submitted','paused'].includes(saved.state?.phase))throw Error('Archivo de otra actividad o formato incompatible.');
   const submitted=saved.state.phase==='submitted';
   if(!submitted&&!config.allowSaveRecovery)throw Error(text('Esta práctica no permite recuperar pausas.','Paused files are disabled for this activity.'));
   const data=saved.state.data,email=data?.values?.student?.trim();
   if(!validEmail(email||''))throw Error(text('El archivo no contiene un correo válido.','The file does not contain a valid email address.'));
   const current=$('student').value.trim().toLowerCase();
   if(current&&current!==email.toLowerCase())throw Error(text('El correo del archivo no coincide con el correo introducido.','The email in the file does not match the email entered.'));
   if((!submitted||config.delivery.type!=='archivo')&&(!/^[a-f0-9]{32}$/.test(data.attempt?.id||'')||!/^[a-f0-9]{64}$/.test(data.attempt?.token||'')))throw Error(text('El archivo no contiene la identificación completa del intento.','The file does not contain the full attempt identity.'));
   if(!Number.isFinite(data.elapsed)||data.elapsed<0||!Number.isFinite(data.durationMs)||data.durationMs<=0)throw Error(text('El archivo no contiene un tiempo válido.','The file does not contain valid timing data.'));
   // La duración actual del profesor prevalece sobre la guardada en el archivo.
   const extra=data.extraMs;
   data.durationMs=config.durationMs+(Number.isSafeInteger(extra)&&extra>0&&extra%60000===0&&Number.isSafeInteger(Math.ceil(config.durationMs)+extra)?extra:0);
   const remaining=Math.max(0,data.durationMs-data.elapsed);

   // El tiempo fuera de la práctica no se descuenta al recuperar el archivo.
   data.started=null;
   const allowance=Math.max(0,(config.guard?.returnSeconds||0)*1000-(saved.state.returnPenalties||0)*3000);
   saved.state.returnRemainingMs=Number.isFinite(saved.state.returnRemainingMs)?Math.max(0,Math.min(allowance,saved.state.returnRemainingMs)):allowance;
   saved.state.returnDeadline=null;
   $('student').value=email;$('student').dispatchEvent(new Event('input',{bubbles:true}));
   if(hasDraft())throw Error(text('Ya hay un borrador de este correo. Continúa desde el inicio para no sobrescribirlo.','Continue your existing draft from sign-in.'));
   const info=text('Actividad: ','Activity: ')+config.title+'\n'+email+'\n'+text('Tiempo restante: ','Time remaining: ')+Math.floor(remaining/60000)+' min '+Math.floor(remaining/1000)%60+' s.';
   status.textContent=text('Comprobando el intento…','Checking attempt…');
   newAttempt=await checkRecoveryLimit(data,submitted);
   if(submitted||!remaining){
    if(!newAttempt)saved.state.phase='paused';
    const reason={
     'duration-limit':text('Tiempo agotado.','Time expired.'),
     'incident-limit':text('Límite de incidencias alcanzado.','Incident limit reached.'),
     'return-timeout':text('Se agotó el plazo para volver.','Return time expired.')
    }[saved.state.closingReason]||(!remaining?text('Tiempo agotado.','Time expired.'):'');
    status.textContent=info+'\n'+(newAttempt?text('Práctica ya entregada. ','Already submitted. '):'')+reason+
     (newAttempt?text('\nContinuar consume un nuevo intento. Se conservarán las respuestas y se sumarán los minutos que autorice el profesor.','\nContinuing uses a new attempt. Your answers will be kept and the authorized minutes added.'):
      text('\nEntrega pendiente. Se sumarán los minutos autorizados al mismo intento, sin consumir otro.','\nSubmission pending. Authorized minutes will be added to the existing attempt.'));
    reopening=data;extension.hidden=false;minutes.focus();
   }else{
    status.textContent=info+text('\nSe conservarán tus respuestas y se registrará la recuperación como incidencia.','\nYour answers will be kept and the recovery recorded as an incident.');
   }
   authorization.hidden=false;
   if(!reopening)key.focus();
   documentText=JSON.stringify(saved);
   resume.disabled=false;
  }catch(error){
   documentText=null;reopening=null;extension.hidden=true;
   status.textContent=/^[A-Z_]+$/.test(error.message)?text('No se pudo verificar el archivo o consultar los intentos. Revisa el justificante y vuelve a intentarlo.','Could not verify the file or check attempts. Please try again.'):error.message;
  }
  finally{busy=false;refresh();}
 }
 resume.addEventListener('click',async()=>{
  if(busy)return;
  if(encrypted){
   const secret=unlockKey.value.replace(/[\s-]/g,'').toUpperCase();
   unlockKey.value='';
   if(!secret){unlockKey.focus();return;}
   await inspect(encrypted,secret);return;
  }
  if(!documentText)return;
  errorBox.textContent='';
  if(reopening&&(!minutes.validity.valid||!Number.isSafeInteger(minutes.valueAsNumber)||minutes.valueAsNumber<1||!Number.isSafeInteger(reopening.durationMs+minutes.valueAsNumber*60000))){
   errorBox.textContent=text('Indica un número entero de minutos mayor que cero.','Enter a positive whole number of minutes.');minutes.focus();return;
  }
  busy=true;resume.disabled=true;
  try{
   // Invocar desde el clic mantiene la activación necesaria para pantalla completa.
   if(hasDraft()&&reopening)throw Error(text('Ya hay un borrador de esta actividad.','A draft already exists.'));
   const pending=newAttempt?reopen(reopening,minutes.valueAsNumber):recover(documentText,reopening?minutes.valueAsNumber:undefined);
   if(pending===false&&errorBox.textContent)return;
   if(dialog.open)dialog.close();key.value='';
   const result=await pending;
   if(reopening&&result!==true){
    const message=$('attempt-status').textContent||$('guard-action-status').textContent;
    if(message){documentText=null;throw Error(message);}
   }
   if(result!==true&&result!=='password-required')throw Error(text('No se pudo continuar en pantalla completa. Pulsa Recuperar y continuar para reintentarlo.','Could not continue in full screen. Click Recover and continue to try again.'));
   documentText=null;
  }catch(error){dialog.dataset.state='error';errorBox.textContent=error.message;if(!dialog.open)dialog.showModal();}
  finally{busy=false;resume.disabled=!documentText;refresh();}
 });
 return {refresh};
}};
})(window);
