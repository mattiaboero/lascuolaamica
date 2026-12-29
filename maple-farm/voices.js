'use strict';
// Le tracce provengono solo da file forniti dall'utente, incorporati al build o
// importati in questo browser. Nessuna chiamata a un servizio di sintesi vocale.
const Voice=(()=>{
 const groups=[...(window.VOICE_GROUPS||[]),...(window.VOICE_EXTRA||[])],pack=window.VOICE_PACK||{};
 const lookup=new Map(),saved=new Map(),byGroup=new Map();
 let db=null,playing=null,serial=0;
 const canonical=text=>normal(String(text||''))+(String(text||'').trim().endsWith('?')?'?':'');
 const key=(role,text)=>role+'|'+canonical(text);
 // I cesti hanno una sola battuta ciascuno, già inclusa nel gioco.
 const bonus=(window.BASKETS||[]).map(b=>({id:'Cesto_'+b.role,role:b.role,lines:[b]}));
 for(const group of [...groups,...bonus]){
  byGroup.set(group.id,group);
  group.lines.forEach(({text,file},idx)=>lookup.set(key(group.role,text),{group,idx,file}))
 }
 // Il copione breve completa il primo ascolto senza cambiare l'indice dei sei brani.
 const second=byGroup.get('Ascolti_2');
 const extra={id:'Ascolti_2_extra',role:'Guida',label:'Completamento 2ª · frasi 4 e 6',
  lines:second?.lines.filter(l=>['ascolti_2_04.mp3','ascolti_2_06.mp3'].includes(l.file))||[]};
 if(extra.lines.length===2)byGroup.set(extra.id,extra);
 const fingerprint=g=>JSON.stringify(g.lines.map(l=>[l.file,l.text]));
 function valid(cuts,n,duration){
  return Number.isFinite(duration)&&duration>0&&Array.isArray(cuts)&&cuts.length===n-1&&
   cuts.concat(duration).every((s,i)=>Number.isFinite(s)&&s-(i?cuts[i-1]:0)>=.18)
 }
 // RMS su finestre da 20 ms. Scarta l'attacco e la coda silenziosa della traccia.
 function splitPhrases(buffer,count){
  const sr=buffer.sampleRate,block=Math.max(1,Math.round(sr*.02)),levels=[],channels=[];
  for(let j=0;j<buffer.numberOfChannels;j++)channels.push(buffer.getChannelData(j));
  let max=0;
  for(let i=0;i<buffer.length;i+=block){
   let power=0,end=Math.min(i+block,buffer.length);
   for(const c of channels)for(let k=i;k<end;k++)power+=c[k]*c[k];
   const level=Math.sqrt(power/((end-i)*channels.length));levels.push(level);max=Math.max(max,level)
  }
  if(max<.0005)throw Error('La traccia è silenziosa. Controlla il file.');
  return splitLevels(levels,max,block/sr,count,buffer.duration);
 }
 function splitLevels(levels,max,step,count,total){
  const threshold=Math.max(.00016,max*.022),pauses=[];
  let start=null,lastVoice=-1;
  for(let i=0;i<levels.length;i++){
   if(levels[i]<threshold){if(start===null)start=i;continue}
   if(start!==null&&lastVoice>=0){
    const duration=(i-start)*step;
    if(duration>=.34)pauses.push({t:Math.round((start+i)*step*500)/1000,d:duration});
   }
   start=null;lastVoice=i;
  }
  pauses.sort((a,b)=>b.d-a.d);
  const cuts=pauses.slice(0,count-1).map(g=>g.t).sort((a,b)=>a-b);
  if(!valid(cuts,count,total))return {cuts:[],uncertain:true};
  const uncertain=count>1&&(pauses[count-2].d<.62||!!(pauses[count-1]&&pauses[count-1].d>.73*pauses[count-2].d));
  return {cuts,uncertain};
 }
 function entry(text,role='Guida'){return lookup.get(key(role,text))}
 function recording(match){
  if(!match)return null;
  const {group,idx,file}=match,rec=saved.get(group.id);
  if(rec)return {src:rec.blob,start:rec.cuts[idx-1]||0,end:rec.cuts[idx]||rec.duration};
  if(group===second&&saved.has(extra.id)){
   const pos=extra.lines.findIndex(l=>l.file===file);
   if(pos>=0)return recording({group:extra,idx:pos,file})
  }
  return pack[file]?{src:pack[file],start:0,end:null}:null
 }
 function has(text,role){return !!recording(entry(text,role))}
 function count(group){return group.lines.filter(l=>has(l.text,group.role)).length}
 function restore(){
  try{if(!window.indexedDB)return Promise.resolve(false)}catch{return Promise.resolve(false)}
  return new Promise(resolve=>{
   let req;
   setTimeout(()=>resolve(false),1800);
   try{req=window.indexedDB.open('MapleFarmEnglish',1)}catch{resolve(false);return}
   req.onupgradeneeded=()=>req.result.createObjectStore('recordings',{keyPath:'id'});
   req.onblocked=req.onerror=()=>resolve(false);
   req.onsuccess=()=>{
    try{
     db=req.result;db.onversionchange=()=>{db.close();db=null};
     const rows=db.transaction('recordings').objectStore('recordings').getAll();
     rows.onerror=()=>resolve(false);
     rows.onsuccess=()=>{
      for(const row of rows.result){
       const g=byGroup.get(row.id);
       if(g&&row.script===fingerprint(g)&&!saved.has(g.id)&&row.blob?.size&&valid(row.cuts,g.lines.length,row.duration))saved.set(g.id,row)
      }
      resolve(true)
     }
    }catch{resolve(false)}
   }
  })
 }
 function persist(row){
  if(!db)return Promise.resolve(false);
  return new Promise(resolve=>{
   try{
    const tx=db.transaction('recordings','readwrite');
    tx.oncomplete=()=>resolve(true);tx.onabort=tx.onerror=()=>resolve(false);
    tx.objectStore('recordings').put(row);
   }catch{resolve(false)}
  })
 }
 function stopVoice(){
  serial++;
  if(!playing)return;
  const {audio,url,button,interval}=playing;
  playing=null;clearInterval(interval);FarmSound.duck(false);
  audio.onended=audio.onerror=audio.onloadedmetadata=audio.onseeked=null;
  audio.pause();
  audio.removeAttribute('src');audio.load();
  if(url)URL.revokeObjectURL(url);
  if(button){button.classList.remove('hearing');button.setAttribute('aria-pressed','false')}
 }
 function play(source,button,slow=false){
  const toggle=button&&playing?.button===button;
  stopVoice();
  if(toggle||!source)return;
  const token=serial;
  function failed(){
   if(token!==serial)return;
   stopVoice();
   const el=byId('voiceIssue');
   if(el)el.textContent='Audio non disponibile. Riprova o mostra il testo.';
   else if(button){const e=document.createElement('small');e.id='voiceIssue';e.setAttribute('role','status');e.textContent='Audio non disponibile. Riprova o mostra il testo.';button.after(e)}
  }
  try{
   const audio=new Audio(),url=typeof source.src==='string'?null:URL.createObjectURL(source.src);
   playing={audio,url,button,interval:null};FarmSound.duck(true);
   if(button){button.classList.add('hearing');button.setAttribute('aria-pressed','true')}
   const issue=byId('voiceIssue');if(issue)issue.textContent='';
   audio.onended=()=>{if(token===serial)stopVoice()};audio.onerror=failed;
   audio.preload='auto';audio.src=url||source.src;
   if(source.start>0)audio.currentTime=source.start;
   audio.preservesPitch=true;audio.playbackRate=slow ? 0.8 : 1;
   if(source.end!==null)playing.interval=setInterval(()=>{
    if(token===serial&&audio.currentTime>=source.end)stopVoice()
   },16);
   audio.play().catch(failed);
  }catch{failed()}
 }
 const speaker='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/></svg>';
 function controls(text,role='Guida',compact=false){
  const e=entry(text,role);if(!recording(e))return '';
  const label=compact?'Ascolta '+text.replaceAll('&','&amp;').replaceAll('"','&quot;'):'Ascolta in inglese';
  const k=e.group.id+'|'+e.idx;
  const start='<button type="button" class="pill sound" aria-pressed="false" data-voice="'+k+'"';
  return '<span class="speech'+(compact?' compact':'')+'">'+start+' aria-label="'+label+'">'+speaker+(compact?'':'Ascolta')+'</button>'+
   (compact?'':start+' data-slow="yes" aria-label="Ascolta più lentamente">0,8×</button>')+'</span>'
 }
 function auto(text,role='Guida',button=null){
  if(data.autoVoice===false||document.hidden||typeof Audio!=='function')return;
  const source=recording(entry(text,role));
  if(source)play(source,button)
 }
 function click(b){
  const [id,pos]=b.dataset.voice.split('|'),g=byGroup.get(id);
  if(g?.lines[pos])play(recording(entry(g.lines[pos].text,g.role)),b,b.dataset.slow==='yes')
 }
 function screen(selected='Ascolti_'+data.grade,note=''){
  const group=byGroup.get(selected);if(!group)return;
  const phraseCount=group.lines.length===1?'la frase':'le '+group.lines.length+' frasi';
  const choices=groups.slice();
  if(extra.lines.length===2&&!saved.has(second.id)&&(saved.has(extra.id)||count(extra)<2))choices.splice(1,0,extra);
  const options=choices.map(g=>'<option value="'+g.id+'" '+(g===group?'selected':'')+'>'+g.role+' · '+g.label+' ('+count(g)+'/'+g.lines.length+')</option>').join('');
  const n=[...groups,...bonus].reduce((sum,g)=>sum+count(g),0);
  const partial=group===second&&choices.includes(extra)?btn('Importa solo le frasi 4 e 6',()=>screen(extra.id)):'';
  const list=group.lines.map((l,i)=>'<div class="line"><span lang="en">'+(i+1)+'. '+l.text+'</span>'+controls(l.text,group.role,true)+'</div>').join('');
  show('Voci inglesi','<p class="subtle">Tracce disponibili in questo browser · '+n+' / '+[...groups,...bonus].reduce((a,g)=>a+g.lines.length,0)+'</p><div class="stack">'+btn('Lettura automatica · '+(data.autoVoice===false?'No':'Sì'),()=>{data.autoVoice=data.autoVoice===false;save();screen(selected)})+'</div><p class="subtle">Il gioco legge solo le battute già registrate. Puoi sempre riascoltarle con l’altoparlante.</p><label for="voiceGroup">Scegli il copione</label><select id="voiceGroup">'+options+'</select><p class="subtle">Importa un solo MP3 o WAV con '+phraseCount+' di <b>'+group.id+'.txt</b> in ordine. Il file rimane sul dispositivo.</p>'+
   '<div class="stack">'+btn(saved.has(group.id)?'Scegli un’altra registrazione':'Importa registrazione',()=>byId('recordingFile').click(),'btn prime')+partial+
   '<input type="file" id="recordingFile" hidden accept=".mp3,.wav,audio/mpeg,audio/wav"><span id="voiceIssue" role="status">'+note+'</span>'+
   (saved.has(group.id)?btn('Rivedi i tagli',()=>reviewFile(group,saved.get(group.id),false)):'')+
   '<div class="stack sheet">'+list+'</div>'+btn('Torna al gioco',exitPanel)+'</div>','book');
  byId('voiceGroup').onchange=e=>screen(e.target.value);
  const chooser=byId('recordingFile'),status=byId('voiceIssue');
  chooser.onchange=async()=>{
   const file=chooser.files[0];if(!file)return;
   chooser.value='';stopVoice();
   const current=++serial;
   status.textContent='Controllo le pause…';
   try{
    if(!/\.(mp3|wav)$/i.test(file.name)||!file.size||file.size>40*1024*1024)throw Error('Scegli un MP3 o WAV valido di massimo 40 MB.');
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)throw Error('Questo browser non permette di analizzare le pause.');
    const context=new Context();let audio;
    try{audio=await context.decodeAudioData(await file.arrayBuffer())}finally{await context.close().catch(()=>{})}
    if(current!==serial)return;
    const {cuts,uncertain}=splitPhrases(audio,group.lines.length);
    reviewFile(group,{id:group.id,script:fingerprint(group),duration:audio.duration,blob:file,cuts},uncertain)
   }catch(e){if(current===serial)status.textContent=e.name==='Error'?e.message:'Impossibile leggere la registrazione. Controlla il formato del file.'}
  };
 }
 function reviewFile(group,rec,uncertain){
  const n=group.lines.length;
  const getCuts=()=>Array.from(paper.querySelectorAll('.cut'),el=>el.value===''?NaN:Number(el.value));
  function read(){
   const cuts=getCuts(),err=byId('voiceIssue');
   if(!valid(cuts,n,rec.duration)){err.textContent='Indica tutti i tagli in secondi, in ordine crescente, dentro la durata della traccia.';return null}
   err.textContent='';return cuts;
  }
  const lines=group.lines.map((l,i)=>{
   const preview=btn('Prova '+(i+1),b=>{
    const cuts=read();if(cuts)play({src:rec.blob,start:cuts[i-1]||0,end:cuts[i]||rec.duration},b)
   },'pill sound');
   return '<div class="take"><div class="line"><span lang="en">'+l.text+'</span>'+preview+'</div>'+
    (i===n-1?'':'<label>Taglio dopo la frase '+(i+1)+' (s)<input type="number" step="0.001" min="0" max="'+rec.duration+'" class="cut" value="'+(rec.cuts[i]??'')+'"></label>')+'</div>'
  }).join('');
  show('Controlla le frasi','<p>'+group.label+' · '+rec.duration.toFixed(2)+' s</p><p class="subtle">'+
    (rec.cuts.length!==n-1?'Non ho trovato abbastanza pause. Inserisci i secondi di ogni taglio oppure scegli una traccia con pause più lunghe.':uncertain?'Alcune pause hanno durate simili. Controlla i tagli proposti prima di salvare.':'Ascolta ogni frase. Se un taglio è fuori posto, correggi il tempo in secondi.')+
    '</p>'+btn('Ascolta tutto',b=>play({src:rec.blob,start:0,end:null},b),'btn sound')+lines+
    '<p role="status" id="voiceIssue"></p><div class="stack">'+btn('Conferma e salva',async b=>{
     const cuts=read();if(!cuts)return;stopVoice();b.disabled=true;
     const row={...rec,cuts};saved.set(group.id,row);
     const persisted=await persist(row);
     if(b.isConnected&&panel.open)screen(group.id,persisted?'Registrazione salvata in questo browser.':'Registrazione attiva per questa sessione. Il browser non permette il salvataggio locale.')
    },'btn prime')+btn('Annulla',()=>screen(group.id))+'</div>','book')
 }
 return {restore,stop:stopVoice,auto,screen,click,controls,has,splitPhrases,splitLevels,valid,canonical};
})();
