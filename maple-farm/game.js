'use strict';
const paper=panel.querySelector('.paper'),toolList=[
 ['basket','Raccogli','harvest'],['shovel','Scava','till'],['seeds','Semi','plant'],
 ['watering','Acqua','water'],['bag','Zaino','bag'],['book','Diario','book']
];
const placeNames={house:'Casa',hen:'Pollaio',cow:'Mucca',cat:'Gatto',apple1:'Melo nord',apple2:'Melo sud',mail:'Posta',well:'Pozzo',bridge:'Ponte',market:'Mercato',scare:'Spaventapasseri'};
const placeIcons={house:'house',hen:'hen',cow:'cow',cat:'cat',apple1:'apple',apple2:'apple',mail:'book',well:'well',bridge:'flower',market:'market',scare:'scare'};
const actionLabel={harvest:'Raccogli',till:'Scava',plant:'Semina',water:'Annaffia',wait:'In crescita'};
let tool='harvest',timer,callbacks=[],isQuiz=false;
const missionReady=()=>S.progress===mission()[5];
const money=amount=>icon('coin')+' '+amount;
const line=(name,text,extra='')=>icon(name)+'<span class="text">'+text+'</span><strong>'+extra+'</strong>';
function toast(text,pic,ms=2700){
 const el=byId('toast');clearTimeout(timer);el.innerHTML=(pic?icon(pic):'')+text;paintIcons(el);el.hidden=false;timer=setTimeout(()=>el.hidden=true,ms)
}
function refresh(){
 const m=mission(),done=missionReady();
 byId('grade').textContent='Classe '+data.grade+'ª';
 byId('objective').innerHTML=icon(done?'star':m[0])+'<span class="vertical"><b>'+(done?'Ritira il premio':m[1])+'</b><span class="meter"><span class="track"><i style="width:'+100*S.progress/m[5]+'%"></i></span>'+S.progress+'/'+m[5]+'</span></span>';
 byId('day').innerHTML=icon(rainy()?'rain':'sun')+'<span class="vertical"><b>Giorno '+S.day+'</b><small>'+seasons[season()]+'</small></span>';
 byId('wallet').innerHTML='<span>'+money(S.coins)+'<span class="solo-lettori"> monete</span></span><span>'+icon('star')+S.stars+'<span class="solo-lettori"> stelle</span></span>';
 byId('tray').innerHTML=toolList.map(([pic,label,id],i)=>'<button class="tool" data-tool="'+i+'" title="'+label+' ('+(i+1)+')'+(i===2?' · '+produce[S.seed][0]:i===3?' · '+S.water+'/8':'')+'" '+(i<4?'aria-pressed="'+(tool===id)+'"':'')+'>'+icon(pic)+'<small>'+label+'</small></button>').join('');
 paintIcons(byId('hud'));save();FarmSound.sync();
}
function btn(label,fn,cls='btn',disabled=false){
 let code=callbacks.push(fn)-1;
 return '<button type="button" class="'+cls+'" data-do="'+code+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
}
function show(heading,body,pic){
 Voice.stop();stop();byId('tip').hidden=byId('toast').hidden=true;hover=null;isQuiz=false;
 paper.innerHTML='<header>'+(pic?icon(pic):'')+'<h2 id="heading">'+heading+'</h2><button class="close" aria-label="Chiudi" data-exit>×</button></header>'+body;
 paintIcons(paper);if(!panel.open)panel.showModal();
 paper.scrollTop=0;const focus=paper.querySelector('input:not([hidden]), button[data-voice], button[data-do]:not(:disabled)')||paper.querySelector('button');focus?.focus({preventScroll:true});
 // Each panel owns just the callbacks that are reachable in the current DOM.
 const ids=[...paper.querySelectorAll('[data-do]')],next=ids.map(el=>callbacks[Number(el.dataset.do)]);
 ids.forEach((el,i)=>el.dataset.do=i);callbacks=next
}
function exitPanel(keepSearch=false){if(keepSearch!==true)endSearch();Voice.stop();panel.close();callbacks=[];isQuiz=false;world.focus({preventScroll:true})}
paper.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-voice')){Voice.click(b);return}
 if(b.hasAttribute('data-exit'))exitPanel();else if(b.hasAttribute('data-do'))callbacks[+b.dataset.do]?.(b)
});
panel.addEventListener('cancel',e=>{e.preventDefault();exitPanel()});
panel.addEventListener('click',e=>{if(e.target===panel&&!isQuiz)exitPanel()});
function meter(current,total){
 return '<div class="meter"><span class="track"><i style="width:'+100*current/total+'%"></i></span>'+current+' / '+total+'</div>'
}
function voiceRow(button,text){
 const speaker=Voice.controls(text,'Guida',true);
 return speaker?'<div class="listen-row">'+button+speaker+'</div>':button
}
// Le ricerche usano gli stessi punti sensibili della fattoria, senza raccolti o spese.
let searchRun=null;
const searchLabels={hen:'Gallina',apple:'Melo',scare:'Spaventapasseri',mail:'Posta'};
const searchKey=id=>['apple1','apple2'].includes(id)?'apple':id;
const searchName=id=>searchLabels[id]||placeNames[id];
const searchPic=id=>({mail:'postbox',bridge:'bridge',apple:'tree'})[id]||placeIcons[id];
function searchMode(active){
 const trail=byId('trail');
 trail.hidden=!active;byId('game').classList.toggle('searching',active);
 if(active){
  const n=searchRun.step+1,of=searchRun.q.targets.length;
  byId('trailOpen').textContent=(of>1?'Tappa '+n+' di '+of+' · ':'')+(Voice.has(searchRun.q.en)?'Riascolta o scegli una figura':'Rileggi o scegli una figura');
  byId('trailOpen').onclick=()=>searchPanel();
  byId('trailClose').onclick=()=>{endSearch();world.focus({preventScroll:true})};
 }
}
function endSearch(){
 if(!searchRun)return;
 searchRun=null;searchMode(false);Voice.stop();stop();
}
function beginSearch(idx){
 const bank=HUNT[data.grade],done=S.found||[];
 if(idx==null){idx=bank.findIndex((q,i)=>!done.includes(i));if(idx<0)idx=0}
 searchRun={idx,q:bank[idx],step:0};
 searchPanel()
}
function searchPanel(){
 const {idx,q,step}=searchRun;
 searchMode(false);
 const available=Voice.has(q.en);
 const instructions='<p>'+(available?'Ascolta':'Leggi la frase')+' e scegli '+(q.targets.length===1?'il posto o l’animale giusto.':'le due tappe in ordine. Ora cerca la '+(step===0?'prima':'seconda')+' tappa.')+'</p>';
 const text='<p class="quiz" lang="en">'+q.en+'</p>';
 const prompt=available?'<div class="center">'+Voice.controls(q.en)+'</div><details><summary>Mostra il testo</summary>'+text+'</details>':text;
 const opts=Object.keys(TALK.places).map(id=>btn(icon(searchPic(id))+'<small>'+searchName(id)+'</small>',()=>choosePlace(id),'btn')).join('');
 show('Ascolta e trova · '+(idx+1)+'/8',instructions+prompt+
  '<p id="feedback" class="feed" role="status"></p><div class="hunt-sites">'+opts+'</div><div class="stack" style="margin-top:1em">'+
  btn('Cerca nella fattoria',()=>{exitPanel(true);searchMode(true);Voice.auto(q.en)},'btn prime')+
  btn('Torna al diario',()=>{endSearch();journal()})+'</div>','tree');
 isQuiz=true;Voice.auto(q.en)
}
function choosePlace(id){
 if(!searchRun)return;
 const {q,idx,step}=searchRun;
 const k=searchKey(id);
 if(q.targets[step]!==k){
  const note='Riprova. '+q.hint;
  if(panel.open){byId('feedback').textContent=note;byId('feedback').scrollIntoView({block:'nearest'})}
  else toast(note,'book',4200);
  Voice.auto('Try again.');return
 }
 if(++searchRun.step<q.targets.length){
  if(panel.open)searchPanel();
  else{searchMode(true);toast('Prima tappa trovata. Ora cerca la seconda.','star');Voice.auto('Find the next one!')}
  return
 }
 const list=S.found??=[],first=!list.includes(idx);
 if(first){list.push(idx);S.stars++;register('stars');refresh()}
 endSearch();
 const pictures=q.targets.map(t=>icon(searchPic(t))+' <b lang="en">'+TALK.places[t]+'</b>'+Voice.controls(TALK.places[t],'Guida',true)).join(' → ');
 show('Well done!', '<div class="center"><div class="sheet">'+pictures+'</div><p class="quiz" lang="en">'+q.en+'</p>'+Voice.controls(q.en)+
  '<p>'+q.it+'</p><p class="subtle">Ripeti la frase e indica il posto mentre parli.</p></div>'+
  '<p>Indizi risolti · '+list.length+' / 8 '+(first?' · +1 '+icon('star'):'')+'</p><div class="stack">'+
  (missionReady()?btn('Ritira il premio',missionPanel,'btn prime'):'')+
  btn(idx===7?'Ricomincia dal primo':'Prossimo indizio',()=>beginSearch((idx+1)%8),'btn prime')+btn('Torna al diario',journal)+'</div>','star');
 Voice.auto(q.en)
}
function nextLesson(oral=false,from=journal,idx){
 const catalog=oral?LISTEN[data.grade]:LESSONS[data.grade],list=oral?S.spoken:S.solved;
 if(idx==null)idx=catalog.findIndex((q,i)=>!list.includes(i));
 if(idx<0)idx=Math.floor(Math.random()*catalog.length);
 const q=catalog[idx];
 quiz(q,first=>{
  learn(idx,oral,first);
  return oral?'A voce alta · '+S.spoken.length+' / '+catalog.length:'Percorso · '+S.solved.length+' / '+catalog.length;
 },from,oral?{idx}:{idx,normal:true})
}
function quiz(q,complete,back,study){
 let mistakes=0,ended=false,spoken=study&&!study.normal;
 const tokens=q.choices.slice(),sorted=shuffled(tokens.map((_,i)=>i));
 const selected=[];
 if(q.mode==='order'&&sorted.every((v,i)=>v===i))sorted.reverse();
 function check(value,b){
  if(ended)return;
  const correct=q.mode==='write'?q.choices.some(a=>normal(a)===normal(value)):q.mode==='order'?normal(value)===normal(q.say):value===q.choices[0];
  if(!correct){
   mistakes++;S.tries++;
   if(study){const id=(spoken?'o':'l')+study.idx;if(!S.review.includes(id))S.review.push(id)}
   save();Voice.auto(mistakes===1?'Try again.':'Try this one!');
   if(b)b.classList.add('bad');
   const feed=byId('feedback');
   const model=q.mode==='order'?q.say:q.choices[0];
   feed.textContent=mistakes>=2?'Prova così → '+model:'Riprova. '+q.hint;
   if(q.mode==='write'){byId('answer').focus();byId('answer').select()}
   if(q.mode==='order'){selected.length=0;sync()}
   feed.scrollIntoView({block:'nearest'});return;
  }
  ended=true;S.stars++;register('stars');
  const message=complete(mistakes===0);
  refresh();
  const next=missionReady()?missionPanel:back||exitPanel;
  let actions=btn(missionReady()?'Ritira il premio':back?'Continua':'Torna alla fattoria',next,'btn prime');
  if(study&&!missionReady())actions=btn(spoken?'Altra frase':'Prossimo esercizio',()=>nextLesson(spoken,back),'btn prime')+btn('Torna al diario',journal);
  show('Well done!', '<div class="center">'+icon(q.picture||'star','pic')+'<div class="hero" lang="en">'+q.say+'</div>'+Voice.controls(q.say)+'<p>'+q.it+'</p><p class="subtle">Prova a dirlo ad alta voce.</p></div><div class="sheet line"><span>'+message+'</span><b>+1 '+icon('star')+'</b></div><div class="stack">'+actions+'</div>','star');
  Voice.auto(q.say);
 }
 function sync(){
  byId('ordered').innerHTML=selected.length?selected.map((n,i)=>'<button type="button" class="pill" data-remove="'+i+'">'+tokens[n]+'</button>').join(''):'<small>Tocca le parole nell’ordine giusto.</small>';
  for(const b of paper.querySelectorAll('[data-word]'))b.disabled=selected.includes(+b.dataset.word);
  byId('checkOrder').disabled=selected.length!==tokens.length;
 }
 const cue=TALK.cue(q),availableVoice=Voice.has(cue);
 const alternatives=TALK.options(q)&&tokens.every(t=>Voice.has(t));
 function present(hide=spoken&&availableVoice,first=false){
  const words=q.en&&!hide?'<p class="hero" lang="en">'+q.en+'</p>':'';
  const illustration=q.picture?icon(q.picture,'pic'):'';
  let text='<div class="center">'+illustration+'<p class="quiz">'+q.prompt+'</p>'+(availableVoice?(cue===q.en?'':'<p class="subtle" lang="en">'+cue+'</p>')+Voice.controls(cue):'')+words+'</div>';
  if(spoken)text+='<div class="center" style="margin:.7em 0">'+btn(hide?'Mostra il testo':availableVoice?'Nascondi il testo':'In coppia · Nascondi la frase',()=>present(!hide,false),'pill')+'</div>';
  if(q.mode==='write')text+='<form id="form" class="stack"><input maxlength="90" autofocus id="answer" aria-label="Risposta in inglese" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Scrivi in inglese…" lang="en"><button class="btn prime" type="submit">Verifica</button></form>';
  else if(q.mode==='order')text+='<div id="ordered" class="ordered" lang="en"></div><div class="tokens" lang="en">'+sorted.map(i=>'<button type="button" class="pill" data-word="'+i+'">'+tokens[i]+'</button>').join('')+'</div><button id="checkOrder" class="btn prime">Verifica</button>';
  else text+='<div class="stack">'+sorted.map(i=>{
   const answer=btn(tokens[i],b=>check(tokens[i],b));
   return alternatives?voiceRow(answer,tokens[i]):answer
  }).join('')+'</div>';
  show(q.topic,text+'<p class="feed" role="status" id="feedback"></p>',study?'book':null);isQuiz=true;
  if(first)Voice.auto(cue);
  if(q.mode==='write'){
   byId('form').onsubmit=e=>{e.preventDefault();let v=byId('answer').value;if(v.trim())check(v)};
   byId('answer').focus();
  }else if(q.mode==='order'){
   sync();
   byId('ordered').onclick=e=>{const el=e.target.closest('[data-remove]');if(el){selected.splice(+el.dataset.remove,1);sync()}};
   for(const b of paper.querySelectorAll('[data-word]'))b.onclick=()=>{selected.push(+b.dataset.word);sync()};
   byId('checkOrder').onclick=()=>check(selected.map(i=>tokens[i]).join(' '));
  }
 }
 present(undefined,true);
}
function task(kind,item,apply,back){
 const key=kind+':'+(item||''),first=!S.seen[key];
 const execute=()=>{
  S.seen[key]=true;
  const message=apply();register(kind,item);drop(item||'shovel');FarmSound.action(kind,item);return message;
 };
 if(first)quiz(farmQuestion(data.grade,kind,item),execute,back);
 else{
  const result=execute();refresh();if(missionReady()&&back)missionPanel();else if(back)back();else{
   if(panel.open)exitPanel();
   toast(missionReady()?'Missione completata! Ritira il premio.':result,missionReady()?'star':item||'shovel',1800);
  }
  Voice.auto(TALK.action(kind,item,S.bag[item]||0));
 }
}
function explainPlot(p){
 const f=S.fields[p.i],kind=actionsFor(f);
 if(kind==='wait')return produce[f.item][1]+' · '+Math.ceil((f.due-Date.now())/1000)+' s';
 return actionLabel[kind]+(f.item?' · '+produce[f.item][1]:kind==='plant'?' · '+produce[S.seed][1]:'');
}
function usePlot(p){
 const f=S.fields[p.i],kind=actionsFor(f);
 if(kind==='wait'){toast(explainPlot(p),f.item);Voice.auto('The plant is growing.');return}
 // Contextual selection keeps the game accessible from a single touch.
 if(tool!==kind){tool=kind;refresh();if(kind==='plant'){seedPicker(p);return}}
 if(kind==='harvest'){
  const item=f.item;
  task(kind,item,()=>{S.bag[item]=(S.bag[item]||0)+1;f.item=null;f.dug=false;f.due=null;return '+1 '+produce[item][1]+' · '+produce[item][0]})
 }else if(kind==='till'){
  task(kind,null,()=>{f.dug=true;return 'Zolla pronta per la semina'})
 }else if(kind==='plant'){
  const seed=S.seed;if(!S.seeds[seed])return seedPicker(p);
  task(kind,seed,()=>{S.seeds[seed]--;f.item=seed;f.due=null;return produce[seed][1]+' · Ora annaffia'})
 }else if(kind==='water'){
  if(!S.water&&!rainy())return show('Annaffiatoio vuoto','<p>Al pozzo puoi fare il pieno gratis.</p>'+btn('Vai al pozzo',()=>go('well'),'btn prime'),'watering');
  task(kind,f.item,()=>{if(!rainy())S.water--;f.due=Date.now()+produce[f.item][4]*1000/(rainy()?2:1);return 'Sta crescendo! '+(rainy()?'Piove':S.water+'/8 d’acqua')})
 }
}
function collect(where,item){
 if(!available(where)){toast('Torna domani. Per riposare, tocca la casa.',item);Voice.auto('Come back tomorrow.');return}
 task('harvest',item,()=>{S.visits.push(where);S.bag[item]=(S.bag[item]||0)+1;return '+1 '+produce[item][1]+' · '+produce[item][0]})
}
function interact(p){
 if(panel.open)return;
 if(searchRun){choosePlace(p.id);return}
 switch(p.id){
  case 'plot':usePlot(p);break;
  case 'house':rest();break;
  case 'hen':collect(p.id,'egg');break;
  case 'cow':collect(p.id,'milk');break;
  case 'apple1':case 'apple2':collect(p.id,'apple');break;
  case 'market':market();break;
  case 'well':S.water=8;FarmSound.play('well');tool='water';refresh();drop('watering');toast('Water! Annaffiatoio pieno · 8/8','watering');Voice.auto('Fill the watering can.');break;
  case 'bridge':oralGuide();break;
  case 'mail':mail();break;
  case 'scare':nextLesson(false);break;
  case 'cat':{
   FarmSound.play('cat');
   const fresh=available('cat');if(fresh){S.visits.push('cat');S.seeds.carrot+=2;refresh();drop('seeds')}
   toast(fresh?'Milo ti regala 2 semi di carota!':'Milo says hello! · Milo ti saluta!','cat');Voice.auto('Milo says hello!');break;
  }
 }
}
function chooseTool(i){
 if(panel.open||searchRun)return;stop();
 if(i===5)return journal();if(i===4)return bag();if(i===2)return seedPicker();
 tool=toolList[i][2];refresh();Voice.auto(TALK.tools[i]);
 toast(['Tocca un frutto o un ortaggio maturo.','Tocca la terra dopo il raccolto.','',S.water?'Tocca un germoglio con la goccia. · '+S.water+'/8':'Tocca il pozzo per fare il pieno.'][i],toolList[i][0])
}
function seedPicker(p){
 const options=crops.map(k=>voiceRow(btn(line(k,'<b>'+produce[k][0]+'</b><small>'+produce[k][1]+' · '+produce[k][4]+' s</small>','× '+S.seeds[k]),()=>{
  tool='plant';S.seed=k;refresh();exitPanel();if(p)usePlot(p);else toast('Tocca una zolla già scavata.',k)
 },'row',!S.seeds[k]),produce[k][1]+' seeds.')).join('');
 show('Scegli i semi','<div class="stack">'+options+btn('Compra semi al mercato',()=>market('buy'),'btn prime')+'</div>','seeds');Voice.auto('Which seeds would you like?')
}
function market(tab='sell',note=''){
 const buy=tab==='buy';
 let content='<div class="grid">'+btn('Vendi',()=>market(),'btn'+(!buy?' prime':''))+btn('Compra semi',()=>market('buy'),'btn'+(buy?' prime':''))+'</div>';
 content+='<div class="line"><p>'+(buy?'Prezzo per un seme':'Prezzo per un prodotto')+'</p><strong>'+money(S.coins)+'</strong></div>';
 if(note)content+='<p class="subtle" role="status">'+note+'</p>';
 const list=buy?crops:goods.filter(k=>S.bag[k]);
 if(!list.length)content+='<div class="center sheet">'+icon('basket','pic')+'<p>Lo zaino è vuoto. Raccogli qualcosa nell’orto o visita il pollaio.</p>'+btn('Torna alla fattoria',exitPanel)+'</div>';
 content+='<div class="stack">'+list.map(k=>{
  const price=produce[k][buy?3:2],qty=buy?S.seeds[k]:S.bag[k];
  return voiceRow(btn(line(k,'<b>'+produce[k][0]+' × '+qty+'</b><small>'+produce[k][1]+(buy?' seeds':'')+'</small>',(buy?'−':'+')+money(price)),()=>{
   if(buy){if(S.coins<price)return;S.coins-=price;S.seeds[k]++;FarmSound.play('coin');refresh();market(tab,'Acquisto fatto. Hai '+S.seeds[k]+' semi di '+produce[k][0].toLowerCase()+'.');Voice.auto(produce[k][1]+' seeds.')}
   else if(S.bag[k])task('sell',k,()=>{S.bag[k]--;S.coins+=price;register('earn','',price);return '+'+price+' monete'},()=>market('sell','Vendita fatta!'))
  },'row',buy&&price>S.coins),produce[k][1]+(buy?' seeds.':''))
 }).join('')+'</div>';
 if(buy)content+='<p class="subtle">Hai finito le monete? Milo, il gatto sul sentiero, ha due semi gratis ogni giorno.</p>';
 show('Mercato',content,'market');
 if(!note&&list.length)Voice.auto(buy?'Would you like to buy some seeds?':'What would you like to sell?')
}
function bag(){
 const list=goods.filter(k=>S.bag[k]);
 show('Il tuo zaino','<h3>Raccolto</h3>'+(list.length?'<div class="stack">'+list.map(k=>voiceRow('<div class="row">'+line(k,produce[k][1],'×'+S.bag[k])+'</div>',produce[k][1])).join('')+'</div>':'<p>Qui troverai i prodotti che raccogli.</p>')+
 '<h3>Semi</h3><div class="line wrap">'+crops.map(k=>'<span title="'+produce[k][0]+'">'+icon(k)+' ×'+S.seeds[k]+'</span>').join('')+'</div><p>'+icon('watering')+' Acqua '+S.water+' / 8</p><div class="stack">'+btn('Vai al mercato',()=>go('market'),'btn prime')+btn('Scegli i semi',()=>seedPicker())+'</div>','bag');Voice.auto('What’s in your bag?')
}
function missionPanel(){
 const [pic,title,english,hint,,count,reward]=mission(),finished=missionReady();
 let body='<div class="center">'+icon(pic,'pic big')+'<p class="hero" lang="en">'+english+'</p>'+Voice.controls(english)+'<h3>'+title+'</h3></div>'+meter(S.progress,count);
 const seed=crops[(S.goal+1)%5];
 body+='<div class="sheet center">Premio · '+money(reward)+' e 2 semi di '+produce[seed][0].toLowerCase()+'</div>';
 if(finished)body+=btn('Ritira il premio',()=>{
  const bonus=payReward();FarmSound.play('reward');refresh();
  const won=S.goal%goals.length===0;
  show(won?'Festa del raccolto!':'Missione compiuta','<div class="center">'+icon(won?'star':'coin','pic big')+'<p class="hero">+'+bonus+' monete</p><p>Hai ricevuto anche due semi di '+produce[seed][0].toLowerCase()+'.</p>'+(won?'<p>Hai completato tutte le missioni. Puoi ricominciare il giro e continuare il diario di inglese.</p>':'')+'<div class="sheet">Prossima missione<br><b>'+mission()[1]+'</b></div></div>'+btn('Continua',()=>{exitPanel();drop('coin')},'btn prime'));Voice.auto(mission()[2]);
 },'btn prime');
 else body+='<p>'+hint+'</p><div class="stack">'+btn('Vai alla missione',()=>{
  const [kind,item]=mission()[4].split(':');
  if(['study','stars','oral'].includes(kind))return kind==='oral'?oralGuide():journal();
  if(kind==='sell'||kind==='earn')return go('market');
  if(item==='egg'||item==='milk'||item==='apple')return go(item==='egg'?'hen':item==='milk'?'cow':available('apple1')?'apple1':'apple2');
  const p=plots.find(p=>actionsFor(S.fields[p.i])===kind&&(!item||S.fields[p.i].item===item));
  if(!p)return fieldList();
  tool=kind;refresh();exitPanel();walk(p)
 },'btn prime')+btn('Tutte le missioni',missionList)+'</div>';
 show('Missione '+(S.goal%goals.length+1)+' di '+goals.length,body,'book');Voice.auto(english)
}
function missionList(){
 const i=S.goal%goals.length;
 show('Le missioni','<div class="stack">'+goals.map((m,n)=>n===i?btn(line(m[0],m[1],'Vai'),missionPanel,'row prime'):'<div class="questrow">'+icon(m[0])+'<span>'+m[1]+(n<i?' ✓':'')+'</span></div>').join('')+'</div>','book')
}
function journal(){
 FarmSound.play('page');
 const total=S.solved.length+S.spoken.length;
 show('Diario di inglese','<div class="line"><b>Classe '+data.grade+'ª</b><span>'+icon('star')+S.stars+' stelle</span></div><div style="margin:.63em 0 1em">'+meter(total,54)+'</div><div class="stack">'+
 btn(line('book','<b>'+(S.solved.length===48?'Ripassa il percorso':'Continua il percorso')+'</b><small>Parole, frasi e dialoghi</small>',S.solved.length+'/48'),()=>nextLesson(),'row prime')+
 btn(line('flower','<b>A voce alta</b><small>Da soli o in coppia</small>',S.spoken.length+'/6'),oralGuide,'row')+
 btn(line('ben','<b>Ascolta la posta</b><small>Scegli il cesto per Mia e Ben</small>',(S.mailPractice?.length||0)+'/8'),()=>listenMail(),'row')+
 btn(line('tree','<b>Ascolta e trova</b><small>Segui gli indizi nella fattoria</small>',(S.found?.length||0)+'/8'),()=>beginSearch(),'row')+
 btn(line('basket','<b>Il cesto giusto</b><small>Ascolta Mia e Ben</small>',(S.baskets?.length||0)+'/2'),()=>basketChallenge(S.baskets?.includes('Mia')&&!S.baskets.includes('Ben')?1:0),'row')+
 btn(line('star','<b>Da ripassare</b><small>Le prove con un aiuto</small>',S.review.length),review,'row')+
 btn(line('apple','<b>Dizionario</b><small>Le parole della fattoria</small>',''),dictionary,'row')+
 btn(line('mia','<b>Posta</b><small>Consegne per Mia e Ben</small>',S.counts.deliver||0),mail,'row')+btn('Scegli un esercizio',()=>catalog(0))+btn('Progressi della fattoria',progress)+'</div>','book');Voice.auto('Book')
}
function basketWords(items){
 const names={carrot:['una carota','carote'],tomato:['un pomodoro','pomodori'],apple:['una mela','mele'],pumpkin:['una zucca','zucche'],
  corn:['una pannocchia','pannocchie'],milk:['una bottiglia di latte','bottiglie di latte'],egg:['un uovo','uova'],strawberry:['una fragola','fragole']};
 return [...new Set(items)].map(k=>{
  const n=items.filter(v=>v===k).length;
  return n===1?names[k][0]:n+' '+names[k][1]
 }).reduce((s,w,i,a)=>s+(i===a.length-1?' e ':', ')+w)
}
function basketPictures(items){
 return '<span class="basket-pics" aria-hidden="true">'+items.map(k=>icon(k)).join('')+'</span>'
}
function basketChallenge(index=0){
 const q=BASKETS[index],pic=q.role.toLowerCase(),voice=Voice.controls(q.text,q.role);
 const answers=shuffled(q.choices.map((_,i)=>i));
 const last=index===BASKETS.length-1;
 const buttons=answers.map(i=>{
  const items=q.choices[i];
  return btn(basketPictures(items)+'<span>'+basketWords(items)+'</span>',b=>{
   if(i!==0){
    b.classList.add('bad');Voice.auto('Try again.');
    byId('feedback').textContent='Riprova. '+q.hint;
    byId('feedback').scrollIntoView({block:'nearest'});
    return
   }
   const first=!S.baskets?.includes(q.role);
   if(first){(S.baskets??=[]).push(q.role);S.stars++;register('stars');refresh()}
   show('Well done!', '<div class="center">'+icon(pic,'pic')+
    '<p class="quiz" lang="en">'+q.text+'</p>'+Voice.controls(q.text,q.role)+'<p>'+q.it+'</p>'+
    '<div class="sheet line">'+basketPictures(q.choices[0])+'<b>'+(first?'+1 '+icon('star'):'Cesto giusto!')+'</b></div></div>'+
    '<div class="stack">'+(last?btn('Torna al diario',journal,'btn prime')+btn('Gioca ancora',()=>basketChallenge()):btn('Ascolta Ben',()=>basketChallenge(index+1),'btn prime')+btn('Torna al diario',journal))+'</div>', 'star');Voice.auto(q.text,q.role)
  },'btn basket-option')
 }).join('');
 const words=voice?'<details><summary>Mostra il testo</summary><p lang="en">'+q.text+'</p></details>':'<p lang="en">'+q.text+'</p>';
 show('Il cesto di '+q.role, '<div class="questrow letter">'+icon(pic,'pic')+'<div><b>'+q.role+' · '+(index+1)+' di '+BASKETS.length+'</b><p>'+voice+'</p></div></div>'+
  words+'<p class="quiz">Quale cesto vuole '+q.role+'? '+Voice.controls('Choose a basket.','Guida',true)+'</p><div class="stack">'+buttons+'</div>'+
  '<p id="feedback" class="feed" role="status"></p><p class="subtle">È una prova di ascolto. I prodotti restano nello zaino.</p>'+
  '<div class="grid">'+btn(last?'Ascolta Mia':'Ascolta Ben',()=>basketChallenge(last?0:1))+btn('Torna al diario',journal)+'</div>','basket');
 isQuiz=true;if(voice)Voice.auto(q.text,q.role);else Voice.auto('Choose a basket.')
}
function oralGuide(){
 const spoken=LISTEN[data.grade].filter(q=>Voice.has(q.en)).length;
 const info=spoken?'<p>Per le frasi contrassegnate con <b>Voce</b>, premi <b>Ascolta</b> e scegli la risposta. Usa <b>0,8×</b> per rallentare la voce o <b>Mostra il testo</b> per leggere la frase. Poi ripetila ad alta voce.</p><p class="subtle">Frasi con voce · '+spoken+' / 6</p>':'<p>Leggi la frase inglese e rispondi alla domanda.</p>';
 show('A voce alta',info+'<div class="sheet"><b>In coppia</b><p>Un compagno o un adulto ti legge la frase e poi la nasconde. Ascolta e scegli la risposta. Alla prossima frase scambiatevi i ruoli.</p></div><p>Frasi completate</p>'+meter(S.spoken.length,6)+'<br><div class="stack">'+btn('Inizia',()=>nextLesson(true),'btn prime')+btn('Scegli la frase',()=>catalog(8))+btn('Il cesto giusto · Mia e Ben',()=>basketChallenge())+btn('Voci inglesi',()=>Voice.screen())+btn('Torna al diario',journal)+'</div>','flower')
}
function review(){
 show('Da ripassare','<div class="stack">'+(S.review.length?S.review.map(id=>{
  const oral=id[0]==='o',i=Number(id.slice(1)),q=(oral?LISTEN:LESSONS)[data.grade][i];
  return btn(line(q.picture||'book','<b>'+q.topic+'</b><small>'+q.prompt+'</small>',''),()=>nextLesson(oral,review,i),'row')
 }).join(''):'<p>Qui ritrovi le prove del diario che hai risolto con un aiuto. Riprovale senza suggerimenti per toglierle dalla lista.</p>')+btn('Torna al diario',journal,'btn prime')+'</div>','star')
}
function catalog(page){
 const oral=page===8,start=oral?0:page*6,group=(oral?LISTEN:LESSONS)[data.grade],done=oral?S.spoken:S.solved;
 const list=group.slice(start,start+6).map((q,n)=>btn(line(q.picture||'book','<b>'+(start+n+1)+'. '+q.topic+'</b><small>'+q.prompt+'</small>',(oral&&Voice.has(q.en)?'Voce ':'')+(done.includes(start+n)?'✓':'')),()=>nextLesson(oral,()=>catalog(page),start+n),'row')).join('');
 show(oral?'A voce alta':'Esercizi · '+(page+1)+'/8','<div class="stack">'+list+(oral?'':'<div class="grid">'+btn('Indietro',()=>catalog(page-1),'btn',page===0)+btn('Avanti',()=>catalog(page+1),'btn',page===7)+'</div>')+btn('Torna al diario',journal,'btn prime')+'</div>','book')
}
function dictionary(){
 const words=dictionaryWords;
 show('Dizionario','<div class="stack">'+words.map(([id,en,it])=>'<div class="questrow">'+icon(id)+'<b lang="en">'+en+'</b> · '+it+Voice.controls(en,'Guida',true)+'</div>').join('')+btn('Torna al diario',journal,'btn prime')+'</div>','book')
}
function progress(){
 const completed=Math.floor(S.goal/goals.length);
 show('I tuoi progressi','<p>Classe '+data.grade+'ª · Giorno '+S.day+'</p><div class="stack">'+[
 ['coin','Monete',S.coins],['star','Stelle di inglese',S.stars],['basket','Prodotti raccolti',S.counts.harvest||0],['sprout','Semi piantati',S.counts.plant||0],['market','Prodotti venduti',S.counts.sell||0],['mia','Consegne',S.counts.deliver||0],['book','Missioni finite',S.goal],['flower','Feste del raccolto',completed]
 ].map(([pic,label,n])=>'<div class="row">'+line(pic,label,n)+'</div>').join('')+btn('Apri il diario',journal,'btn prime')+btn('Vedi la missione',missionPanel)+'</div>','star')
}
function grades(){
 const descriptions=['Figure, colori e saluti','Parole e prime frasi','Descrizioni e abitudini','Dialoghi e brevi messaggi'];
 show('Scegli la classe','<p>Ogni classe ha la sua fattoria e il suo diario.</p><div class="stack">'+descriptions.map((d,i)=>{
  const g=i+2,info=data.farms[g],is=g===data.grade;
  return btn(line(['sprout','flower','apple','star'][i],'<b>Classe '+g+'ª</b><small>'+d+'</small>',is?'✓':info?'G. '+info.day:''),()=>{
   if(!is){switchClass(g);avatar.x=S.last[0];avatar.y=S.last[1];avatar.dir='down';follow(1);tool='harvest';floaters=[];refresh()}
   exitPanel();toast('Classe '+g+'ª · '+mission()[1],mission()[0]);Voice.auto(mission()[2])
  },is?'row prime':'row')
 }).join('')+'</div><p class="subtle">'+(storageOK?'Salvataggio automatico in questo browser.':'Il browser non consente il salvataggio. I progressi dureranno fino alla chiusura del gioco.')+'</p>','farmer')
}
function rest(){
 show('Giorno '+S.day+' · '+seasons[season()],'<div class="center">'+icon(rainy()?'rain':'sun','pic')+'<p class="hero" lang="en">It’s '+(rainy()?'raining':'sunny')+'!</p><p>'+englishSeasons[season()]+' · '+seasons[season()]+' · '+((S.day-1)%7+1)+'/7</p></div><p>Durante la notte maturano le piante annaffiate. Al mattino ci saranno altre mele, un uovo e latte fresco.</p><div class="stack">'+btn('Dormi fino a domani',()=>{
   nextDay();refresh();FarmSound.play('rooster');exitPanel();avatar.x=478;avatar.y=407;avatar.dir='down';S.last=[478,407];save();
   Voice.auto('Good morning!');toast('Good morning! · Giorno '+S.day+(rainy()?' · Piove, l’acqua è gratis!':''),rainy()?'rain':'sun')
  },'btn prime')+btn('Resta in fattoria',exitPanel)+'</div>','house');Voice.auto(rainy()?"It's raining!":"It's sunny.")
}
function go(id){if(panel.open)exitPanel();walk(place(id))}
function fieldList(){
 show('L’orto','<div class="stack">'+['Sinistra','Destra'].map((side,i)=>'<h3>'+side+'</h3><div class="grid">'+plots.slice(i*9,i*9+9).map(p=>{
  const f=S.fields[p.i];return btn(icon(f.item||(!f.dug?'shovel':'seeds'))+'<small>'+explainPlot(p)+'</small>',()=>{exitPanel();walk(p)},'btn')
 }).join('')+'</div>').join('')+btn('Luoghi',locations)+'</div>','sprout')
}
function locations(){
 show('Dove vuoi andare?','<div class="stack">'+btn(icon('sprout')+' Orto · Scegli una zolla',fieldList,'btn prime')+btn('Ascolta e trova',()=>beginSearch())+'<div class="grid">'+['house','market','hen','cow','well','mail','apple1','apple2','cat','bridge','scare'].map(id=>voiceRow(btn(icon(placeIcons[id])+placeNames[id],()=>go(id)),TALK.places[searchKey(id)])).join('')+'</div></div>','house')
}
function help(){
 show('Come si gioca','<p>Tocca la classe accanto al contadino per scegliere il livello. Leggi la missione in alto e toccala per avere un aiuto.</p><div class="stack">'+
 [['basket','Tocca una pianta matura per raccogliere.'],['shovel','Scava la terra che rimane vuota.'],['seeds','Scegli un seme e tocca la zolla scavata.'],['watering','Annaffia i germogli. Riempi l’annaffiatoio al pozzo.'],['market','Vendi i prodotti e compra nuovi semi al mercato.'],['mia','Leggi le lettere nella cassetta rossa e prepara il cesto per Mia e Ben.'],['book','Apri il diario per fare pratica. Ogni risposta corretta vale una stella.']].map(([k,t])=>'<div class="questrow">'+icon(k)+'<span>'+t+'</span></div>').join('')+
 '<p class="subtle">Puoi anche toccare direttamente le zolle. Il gioco sceglie lo strumento adatto. La mappa in basso ti porta in ogni luogo. Per passare al giorno dopo, entra in casa.</p><p class="subtle">Frecce o WASD per muoverti, spazio per interagire, M per la mappa, 1–6 per la barra e Esc per chiudere. Su telefono puoi giocare anche in orizzontale.</p>'+btn('Vai alla missione',missionPanel,'btn prime')+'</div>','farmer')
}
function soundControls(){
 const channel=(key,label)=>{
  const on=FarmSound.enabled(key),level=FarmSound.level(key);
  return '<div class="mixer-channel"><button type="button" class="btn'+(on?' prime':'')+'" data-audio="'+key+'" aria-pressed="'+on+'" data-nome="'+label+'">'+
   label+' · '+(on?'Sì':'No')+'</button><label><input type="range" min="1" max="100" value="'+level+'" aria-label="Volume '+label.toLowerCase()+'" '+(on?'':'disabled')+'>'+
   '<small aria-hidden="true">'+level+'%</small></label></div>'
 };
 return '<div class="grid mixer" role="group" aria-label="Audio della fattoria">'+channel('music','Musica')+channel('sfx','Effetti')+'</div>'
}
function menu(){
 const fs=document.fullscreenEnabled?btn(document.fullscreenElement?'Esci dallo schermo intero':'Schermo intero',async()=>{
  exitPanel();try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Schermo intero non disponibile.')}
 }):'';
 show('Maple Farm','<div class="stack">'+btn('Riprendi',exitPanel,'btn prime')+soundControls()+btn('Classe '+data.grade+'ª · Cambia classe',grades)+btn('Come si gioca',help)+btn('Voci inglesi',()=>Voice.screen())+btn('I tuoi progressi',progress)+btn('Movimenti ridotti · '+(data.motion?'No':'Sì'),()=>{data.motion=!data.motion;save();menu()})+fs+btn('Guida per adulti',forAdults)+btn('Che cos’è Maple Farm',about)+'<a class="btn" href="/">Torna a La Scuola Amica</a>'+btn('Ricomincia la classe '+data.grade+'ª',resetConfirm,'btn warn')+'</div><p class="subtle center">'+(storageOK?'Partita salvata in questo browser.':'Salvataggio disattivato dal browser.')+'</p>','sprout');
 for(const b of paper.querySelectorAll('button[data-audio]')){
  const channel=b.dataset.audio,slider=b.parentElement.querySelector('input'),readout=b.parentElement.querySelector('small');
  b.onclick=()=>{
   FarmSound.toggle(channel);
   const on=FarmSound.enabled(channel);
   b.setAttribute('aria-pressed',String(on));b.classList.toggle('prime',on);
   b.textContent=b.dataset.nome+' · '+(on?'Sì':'No');slider.disabled=!on
  };
  slider.oninput=()=>{FarmSound.volume(channel,+slider.value);readout.textContent=slider.value+'%'}
 }
}
function about(){
 show('Che cos’è Maple Farm',byId('info').innerHTML+btn('Menu',menu),'sprout')
}
function forAdults(){
 show('Guida per adulti','<p>In seconda, leggi ad alta voce le consegne e le opzioni, poi lascia che il bambino indichi la figura o risponda a voce. Nel diario, <b>A voce alta</b> permette di ascoltare un compagno o le voci del gioco. Altre registrazioni si possono aggiungere dal menu <b>Voci inglesi</b>. Con la registrazione disponibile il testo resta nascosto fino a quando il bambino chiede di vederlo.</p><p>Dalla terza si aggiungono riordino e scrittura. In quarta e quinta provate a scambiarvi ruoli al mercato e a scrivere un invito alla festa del raccolto.</p><p>Il diario conta le prove concluse. Le stelle includono le ripetizioni. <b>Il cesto giusto</b> assegna una stella per personaggio alla prima risposta corretta in ciascuna classe. Si può sbagliare e riprovare senza perdere punti. Non viene valutata la pronuncia.</p><p class="subtle">La ripartizione per classe è una proposta del gioco.</p>'+btn('Menu',menu),'book')
}
function resetConfirm(){
 show('Ricominciare da zero?','<p>Perderai la fattoria, gli esercizi e le stelle della classe '+data.grade+'ª. Le altre classi resteranno salvate.</p><div class="stack">'+btn('Annulla',menu,'btn prime')+btn('Sì, ricomincia la classe '+data.grade+'ª',()=>{
  S=data.farms[data.grade]=makeFarm();avatar.x=S.last[0];avatar.y=S.last[1];tool='harvest';floaters=[];refresh();exitPanel()
 },'btn warn')+'</div>','farmer')
}
function bind(){
 window.addEventListener('click',FarmSound.start,true);
 window.addEventListener('keydown',e=>{if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey)FarmSound.start()},true);
 for(const [id,fn] of Object.entries({objective:missionPanel,profile:grades,help,map:locations,day:rest,wallet:progress,settings:menu}))byId(id).onclick=fn;
 byId('tray').onclick=e=>{const el=e.target.closest('[data-tool]');if(el)chooseTool(+el.dataset.tool)};
 world.onpointermove=e=>{
  if(e.pointerType==='touch'||panel.open)return;
  point=mouse(e);hover=hit(point.x,point.y);world.style.cursor=hover?'pointer':'default';
  const tip=byId('tip');tip.hidden=!hover;
  if(!hover)return;
  tip.textContent=hover.id==='plot'?explainPlot(hover):placeNames[hover.id];
  tip.style.left=clamp(e.clientX,tip.offsetWidth/2+8,innerWidth-tip.offsetWidth/2-8)+'px';tip.style.top=Math.max(50,e.clientY-14)+'px';
 };
 world.onpointerleave=()=>{hover=null;byId('tip').hidden=true};
 world.onclick=e=>{
  const pos=mouse(e);
  const p=hit(pos.x,pos.y);
  if(searchRun&&p){stop();choosePlace(p.id);return}
  if(p||canWalk(pos.x,pos.y))walk(p,pos);else toast('Usa il sentiero o la mappa per spostarti.',null,1500)
 };
 window.addEventListener('keydown',e=>{
  if(panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(searchRun){
   if(e.target.closest?.('button')&&(k===' '||k==='enter'))return;
   if(k==='escape'){endSearch();return}
   if(k==='m'||k===' '||k==='enter'){e.preventDefault();searchPanel();return}
   if(!['arrowup','arrowright','arrowdown','arrowleft','w','a','s','d'].includes(k))return
  }
  if(e.target.closest?.('button')&&(k===' '||k==='enter'))return;
  if(['arrowup','arrowright','arrowdown','arrowleft','w','a','s','d'].includes(k)){
   e.preventDefault();keys.add(k);world.focus({preventScroll:true});return
  }
  if(e.repeat)return;
  if(k===' '||k==='enter'){
   e.preventDefault();
   const near=[...plots,...places].map(p=>({p,d:Math.hypot(avatar.x-dest(p).x,avatar.y-dest(p).y)})).sort((a,b)=>a.d-b.d)[0];
   near.d<142?walk(near.p):locations()
  }else if(k==='m')locations();else if(k==='escape')menu();else if(k==='?')help();else if(/^[1-6]$/.test(k))chooseTool(+k-1);
 });
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 window.addEventListener('resize',resize);
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)Voice.stop();FarmSound.sync()});
 window.addEventListener('pagehide',FarmSound.pause);
 window.addEventListener('pageshow',FarmSound.sync);
 window.addEventListener('pagehide',Voice.stop);
 window.addEventListener('pagehide',()=>{S.last=[avatar.x,avatar.y];save()});
}
Promise.all([loadArt(),Voice.restore().catch(()=>false)]).then(()=>{
 resize();refresh();bind();byId('loader').remove();requestAnimationFrame(drawScene);
 if(!storageOK)toast('I progressi durano solo per questa partita.');
}).catch(err=>{console.error(err);if(byId('loader'))byId('loader').innerHTML='<span>Maple Farm</span><small>Controlla che il file del gioco sia completo.</small>'});
