'use strict';
// Un nuovo messaggio arriva la mattina successiva a ogni consegna.
// Le richieste restano valide finché il giocatore non ha tutti i prodotti.
const letters={
 2:[
  ['One carrot, please!',{carrot:1},'Una carota, per favore!'],
  ['Two apples, please!',{apple:2},'Due mele, per favore!'],
  ['An egg, please!',{egg:1},'Un uovo, per favore!'],
  ['A red tomato, please!',{tomato:1},'Un pomodoro rosso, per favore!'],
  ['One pumpkin, please!',{pumpkin:1},'Una zucca, per favore!'],
  ['Two strawberries, please!',{strawberry:2},'Due fragole, per favore!'],
  ['One bottle of milk, please!',{milk:1},'Una bottiglia di latte, per favore!'],
  ['A carrot and an apple, please!',{carrot:1,apple:1},'Una carota e una mela, per favore!']
 ],
 3:[
  ['Can I have two carrots and an apple?',{carrot:2,apple:1},'Posso avere due carote e una mela?'],
  ['I need a bottle of milk and an egg.',{milk:1,egg:1},'Mi servono una bottiglia di latte e un uovo.'],
  ['Three tomatoes for my soup, please.',{tomato:3},'Tre pomodori per la mia zuppa, per favore.'],
  ['Can you bring me a pumpkin and a carrot?',{pumpkin:1,carrot:1},'Puoi portarmi una zucca e una carota?'],
  ['Two strawberries and two apples, please.',{strawberry:2,apple:2},'Due fragole e due mele, per favore.'],
  ['Can I have two ears of corn?',{corn:2},'Posso avere due pannocchie?'],
  ['I need an egg and two tomatoes.',{egg:1,tomato:2},'Mi servono un uovo e due pomodori.'],
  ['Please bring me a carrot, an apple and a tomato.',{carrot:1,apple:1,tomato:1},'Per favore, portami una carota, una mela e un pomodoro.']
 ],
 4:[
  ['I’m making a salad. Can you bring me two tomatoes and one carrot?',{tomato:2,carrot:1},'Preparo un’insalata. Puoi portarmi due pomodori e una carota?'],
  ['I have eggs at home. I only need one bottle of milk.',{milk:1},'Ho delle uova a casa. Mi serve solo una bottiglia di latte.'],
  ['Would you like to come to my picnic? Please bring two apples and three strawberries.',{apple:2,strawberry:3},'Vuoi venire al mio picnic? Porta due mele e tre fragole.'],
  ['Can I have a pumpkin? A carrot, too, please.',{pumpkin:1,carrot:1},'Posso avere una zucca? Anche una carota, per favore.'],
  ['My sister wants an apple and I want an apple too.',{apple:2},'Mia sorella vuole una mela e anch’io ne voglio una.'],
  ['I need two ears of corn and a tomato for dinner.',{corn:2,tomato:1},'Per cena mi servono due pannocchie e un pomodoro.'],
  ['Please put two eggs in my basket. No milk today!',{egg:2},'Metti due uova nel mio cesto. Oggi niente latte!'],
  ['Can we make a smoothie? Bring three strawberries and a bottle of milk.',{strawberry:3,milk:1},'Prepariamo un frullato? Porta tre fragole e una bottiglia di latte.']
 ],
 5:[
  ['We need three carrots for the soup. I have one. Can you bring the rest?',{carrot:2},'Servono tre carote per la zuppa. Ne ho una. Puoi portare quelle che mancano?'],
  ['I’m making a cake. I need two eggs and a bottle of milk. I already have the eggs.',{milk:1},'Per preparare una torta mi servono due uova e una bottiglia di latte. Ho già le uova.'],
  ['One apple for me and one for my brother, please. Can you add a strawberry?',{apple:2,strawberry:1},'Una mela per me e una per mio fratello. Puoi aggiungere una fragola?'],
  ['Please send two tomatoes instead of the two pumpkins I asked for yesterday.',{tomato:2},'Mandami due pomodori al posto delle due zucche che ti ho chiesto ieri.'],
  ['There are four of us. Bring one ear of corn for each person, please.',{corn:4},'Siamo in quattro. Porta una pannocchia per ciascuno, per favore.'],
  ['For breakfast we need three eggs. One is in the fridge. Please bring the other two and an apple.',{egg:2,apple:1},'Per colazione servono tre uova. Una è in frigo. Porta le altre due e una mela.'],
  ['The pumpkins are for tomorrow. Today I only need two carrots and a tomato.',{carrot:2,tomato:1},'Le zucche sono per domani. Oggi mi servono solo due carote e un pomodoro.'],
  ['I’m making a fruit salad for two. Each person gets one apple and two strawberries. Can you bring all the fruit?',{apple:2,strawberry:4},'Preparo una macedonia per due. A ciascuno vanno una mela e due fragole. Puoi portare tutta la frutta?']
 ]
};
function orderInfo(count=S.counts.deliver||0){
 const [en,need,it]=letters[data.grade][count%8];
 const price=Object.entries(need).reduce((sum,[k,n])=>sum+produce[k][2]*n,8);
 return {en,need,it,price,sender:count%2?'Ben':'Mia',count}
}
function sendOrder(packed){
 const {price,need}=orderInfo();
 if(!available('letter')||!goods.every(k=>(packed[k]||0)===(need[k]||0)&&(S.bag[k]||0)>=(need[k]||0)))return false;
 for(const [k,n] of Object.entries(need))S.bag[k]-=n;
 S.visits.push('letter');S.coins+=price;S.stars++;register('stars');register('deliver');
 return true;
}
function mail(){
 if(missionReady())return missionPanel();
 const {en,it,price,sender,count}=orderInfo(),face=sender.toLowerCase();
 if(!available('letter'))return show('Posta','<div class="center">'+icon(count===1?'sunflowers':count===3?'bird':'basket','pic')+'<p>Consegna fatta! Domattina arriverà una nuova lettera.</p></div><div class="stack">'+btn('Vai a casa',()=>go('house'),'btn prime')+btn('Torna alla fattoria',exitPanel)+'</div>','book');
 FarmSound.play('letter');
 // I pulsanti del cesto restano nella stessa finestra. Così la frase continua
 // anche se il bambino inizia a preparare i prodotti mentre ascolta.
 const packed={},items=goods.filter(k=>S.bag[k]);
 const content='<div class="questrow letter">'+icon(face,'pic')+'<div><b>'+sender+'</b><p lang="en">'+en+'</p>'+Voice.controls(en,sender)+'</div></div>'+
  '<details><summary>Aiuto in italiano</summary><p>'+it+'</p></details><p class="subtle">Tocca i prodotti nello zaino per riempire il cesto. Tocca quelli nel cesto per rimetterli a posto.</p>';
 function adjust(k,delta){
  const n=(packed[k]||0)+delta;
  if(n<0||n>S.bag[k])return;
  packed[k]=n;if(delta>0)FarmSound.play('basket');
  byId('orderStatus').textContent='';
  sync()
 }
 function sync(){
  const adds=paper.querySelectorAll('.tokens button'),removes=paper.querySelectorAll('.ordered button');
  items.forEach((k,i)=>{
   const n=packed[k]||0,left=S.bag[k]-n,a=adds[i],r=removes[i];
   a.querySelector('span').textContent='× '+left;
   r.querySelector('span').textContent='× '+n;
   a.setAttribute('aria-label','Aggiungi '+produce[k][0]+'. Quantità '+left);
   r.setAttribute('aria-label','Togli '+produce[k][0]+'. Quantità '+n);
   a.disabled=left===0;r.hidden=n===0;
  });
  const selected=items.some(k=>packed[k]);
  byId('emptyBasket').hidden=selected;
  paper.querySelector('.send-order').disabled=!selected
 }
 const pills=delta=>items.map(k=>btn(icon(k)+'<span></span>',()=>adjust(k,delta),'pill')).join('');
 const bag=items.length?'<div class="tokens">'+pills(1)+'</div>':'<p>Lo zaino è vuoto. Raccogli i prodotti richiesti e torna alla cassetta rossa.</p>';
 const basket='<div class="ordered"><small id="emptyBasket">Cesto vuoto</small>'+pills(-1)+'</div>';
 const actions='<div id="orderStatus" class="feed" role="status"></div><div class="stack">'+btn('Consegna · +'+money(price),()=>{
  if(!sendOrder(packed)){
   Voice.auto('Try again.');byId('orderStatus').textContent='Controlla i prodotti e le quantità. Puoi riprovare senza perdere nulla.';return
  }
  FarmSound.play('coin');refresh();const gift=count===0?'sunflowers':count===2?'bird':'star';
  const message=count===0?'Mia ti regala una cassetta di girasoli per l’orto.':count===2?'Ora vicino al ponte c’è una casetta per gli uccelli.':'Domani troverai un’altra lettera nella cassetta.';
  show('Thank you!','<div class="center">'+icon(gift,'pic big')+'<p class="hero">+'+price+' monete e 1 stella</p><p>'+message+'</p></div>'+btn('Torna alla fattoria',()=>{exitPanel();drop('star')},'btn prime'),face);Voice.auto('Thank you!')
 },'btn prime send-order',true)+btn('Torna alla fattoria',exitPanel)+'</div>';
 show('La posta della fattoria',content+'<h3>Zaino</h3>'+bag+'<h3>Cesto per '+sender+'</h3>'+basket+actions,'book');
 sync();Voice.auto(en,sender)
}

// Gli errori possibili seguono le parole della singola lettera. La soluzione
// viene sempre dall'ordine della fattoria, anche quando lo zaino è vuoto.
const mailExercises={
 2:[
  [{carrot:2},{tomato:1},'Ascolta il suono iniziale di «carrot». Poi controlla il numero.'],
  [{apple:1},{tomato:2},'Conta sulle dita quando senti «two».'],
  [{milk:1},{egg:2},'«An» indica una cosa sola. Quale prodotto viene dal pollaio?'],
  [{apple:1},{tomato:2},'Ascolta la parola che viene dopo «red». Poi controlla la quantità.'],
  [{pumpkin:2},{carrot:1},'«One» significa uno. Ascolta quale ortaggio chiede Mia.'],
  [{apple:2},{strawberry:1},'Ascolta il numero e cerca il frutto con i semini all’esterno.'],
  [{egg:1},{milk:2},'Conta le bottiglie e ascolta la parola che segue «of».'],
  [{carrot:2},{carrot:1,tomato:1},'Ascolta cosa chiede Ben prima e dopo «and».']
 ],
 3:[
  [{carrot:1,apple:2},{carrot:2,tomato:1},'A quale prodotto si riferisce «two»?'],
  [{milk:1,apple:1},{egg:2,milk:1},'Dopo «and» Ben dice «an». Quanto ne vuole?'],
  [{tomato:2},{carrot:3},'Ascolta le prime due parole per scoprire quantità e ingrediente.'],
  [{pumpkin:1,corn:1},{carrot:1,apple:1},'Ascolta i nomi dei due ortaggi uniti da «and».'],
  [{strawberry:2,apple:1},{strawberry:1,apple:2},'Quante volte senti la parola «two»?'],
  [{corn:1},{carrot:2},'«Ears of corn» indica le pannocchie. Ascolta quante ne servono.'],
  [{egg:2,tomato:1},{egg:1,apple:2},'A cosa si riferisce «two»? Ascolta la fine della frase.'],
  [{carrot:1,apple:1,egg:1},{carrot:1,tomato:2},'Alza un dito per ogni prodotto diverso che nomina Ben.']
 ],
 4:[
  [{tomato:1,carrot:2},{tomato:2,apple:1},'Ascolta la domanda dopo la parola «salad».'],
  [{egg:1,milk:1},{milk:2},'«At home» indica ciò che Ben ha già. Che cosa dice dopo «only»?'],
  [{apple:3,strawberry:2},{apple:2,strawberry:2},'Mia fa un invito e poi elenca i prodotti. Ascolta la seconda frase.'],
  [{pumpkin:1},{pumpkin:1,carrot:2},'«Too» significa «anche». Ben aggiunge un prodotto alla richiesta.'],
  [{apple:1},{apple:3},'Conta le persone che vogliono una mela.'],
  [{corn:1,tomato:2},{corn:2,apple:1},'Ascolta quale prodotto viene dopo «two» e quale dopo «and».'],
  [{egg:2,milk:1},{egg:1},'Che cosa esclude Mia alla fine della richiesta?'],
  [{strawberry:2,milk:1},{strawberry:3,egg:1},'Ascolta il numero di frutti e che cosa c’è nella bottiglia.']
 ],
 5:[
  [{carrot:3},{carrot:1},'«The rest» significa quello che manca. Togli dal totale ciò che Mia ha già.'],
  [{egg:2,milk:1},{egg:2},'«Already» significa «già». Quale ingrediente ha già Ben?'],
  [{apple:1,strawberry:1},{apple:2,strawberry:2},'Conta una mela a persona. Che cosa aggiunge Mia alla fine?'],
  [{pumpkin:2},{tomato:2,pumpkin:2},'«Instead of» significa «al posto di». Qual era la richiesta di ieri?'],
  [{corn:1},{corn:3},'«Each person» significa «ciascuno». Quante persone ci sono?'],
  [{egg:3,apple:1},{egg:2},'Togli l’uovo che è già in frigo e ascolta l’ultima parte della richiesta.'],
  [{pumpkin:2,tomato:1},{carrot:1,tomato:2},'Distingui «tomorrow» da «today». Che cosa serve oggi?'],
  [{apple:1,strawberry:2},{apple:2,strawberry:2},'Le quantità sono per una persona. Quante persone mangeranno la macedonia?']
 ]
};
function practiceLetter(idx){
 const {sender,en,it,need}=orderInfo(idx);
 const [a,b,hint]=mailExercises[data.grade][idx];
 const choices=[need,a,b].map(bag=>Object.entries(bag).flatMap(([k,n])=>Array(n).fill(k)));
 return {sender,en,it,hint,choices}
}
function listenMail(idx){
 FarmSound.play('letter');
 const completed=S.mailPractice||[],total=letters[data.grade].length;
 if(idx==null)idx=Math.max(0,letters[data.grade].findIndex((_,i)=>!completed.includes(i)));
 const {sender,en,it,hint,choices}=practiceLetter(idx),face=sender.toLowerCase();
 const voice=Voice.controls(en,sender),transcript='<p class="quiz" lang="en">'+en+'</p>';
 const next=()=>listenMail((idx+1)%total);
 const forward=idx===total-1?'Prima lettera':'Avanti';
 const controls='<div class="grid">'+btn('Indietro',()=>listenMail(idx-1),'btn',idx===0)+btn(forward,next)+'</div>'+btn('Torna al diario',journal);
 const options=shuffled([0,1,2]).map(i=>btn(basketPictures(choices[i])+'<span>'+basketWords(choices[i])+'</span>',button=>{
  if(i!==0){
   button.classList.add('bad');
   const msg=byId('feedback');
   msg.textContent='Riprova. '+hint;
   msg.scrollIntoView({block:'nearest'});
   return
  }
  const done=S.mailPractice??=[],first=!done.includes(idx);
  if(first){done.push(idx);S.stars++;register('stars');refresh()}
  const missing=letters[data.grade].findIndex((_,n)=>!done.includes(n));
  const onward=idx+1===total&&missing>=0?btn('Completa le lettere',()=>listenMail(missing),'btn prime'):
    btn(idx+1===total?'Ricomincia':'Prossima lettera',next,'btn prime');
  show('Well done!', '<div class="center">'+basketPictures(choices[0])+transcript+voice+
   '<p>'+it+'</p><p class="subtle">Ora fai tu la richiesta in inglese.</p></div>'+
   '<div class="sheet line"><b>Lettere capite · '+done.length+' / '+total+'</b>'+(first?'<span>+1 '+icon('star')+'</span>':'')+'</div>'+
   '<div class="stack">'+onward+btn('Torna al diario',journal)+'</div>',face);
  Voice.auto(en,sender)
 },'btn basket-option')).join('');
 show('Ascolta la posta','<div class="questrow letter">'+icon(face,'pic')+'<div><b>'+sender+' · '+(idx+1)+' di '+total+'</b><p>'+voice+'</p></div></div>'+
  (voice?'<details><summary>Mostra il testo</summary>'+transcript+'</details>':transcript)+
  '<p class="quiz">Quale cesto vuole '+sender+'?</p><div class="stack mail-choices">'+options+'</div>'+
  '<p id="feedback" role="status" class="feed"></p><p class="subtle">Puoi fare pratica senza usare i prodotti dello zaino.</p><div class="stack">'+controls+'</div>','postbox');
 isQuiz=true;Voice.auto(en,sender)
}
