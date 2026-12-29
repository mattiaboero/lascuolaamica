'use strict';
// Battute che accompagnano azioni e giochi. Solo stringhe del gioco, mai testo digitato.
(()=>{
 const cues={
  order:'Put the words in order.',write:'Write the missing word.',gap:'What is missing?',
  picture:'What is it?',choose:'Which one is right?',count:'How many?',colour:'What colour is it?',
  greet:'What do you say?',seller:'What can you sell?',name:'What is it called?',
  preference:'What do you like?',feeling:'How do you feel?',animal:'Which animal is it?',farm:'What can you see?',talk:'What would you say?',
  words:'Listen to the words.',tool:'What do you need?',food:'What would you like?'
 };
 function cue(q){
  if(q.mode==='order')return cues.order;
  if(q.en&&!q.en.includes('___'))return q.en;
  if(q.en?.includes('___'))return q.mode==='write'&&!q.choices[0].includes(' ')?cues.write:cues.gap;
  if(q.mode==='write')return cues.write;
  return ({Saluti:cues.greet,Gentilezza:cues.greet,Animali:cues.animal,Colori:cues.colour,Numeri:cues.count,
   'Suoni simili':cues.words,'La raccolta':cues.name,'La semina':q.choices[0].startsWith('Plant ')?cues.talk:cues.tool,'L’acqua':cues.tool,
   'La vendita':q.choices[0].includes('please')?cues.talk:cues.seller,'Merenda':cues.food,'Primo incontro':cues.greet,'Imprevisti':cues.talk,
   'La terra':cues.talk,'Preferenze':cues.preference,'Emozioni':cues.feeling,'Bisogni':cues.feeling,'Orto':cues.farm})[q.topic]||(q.picture?cues.picture:cues.choose)
 }
 // Soltanto insiemi di alternative interamente inglesi e leggibili singolarmente.
 function options(q){
  return !q.mode&&(!q.en||q.topic==='Suoni'||q.topic==='Suoni uguali'||
    ['Hello!',"What's your name?",'How are you?','How old are you?','An apple?','Milk?','How many eggs?'].includes(q.en)&&q.topic!=='A voce alta')&&
    !q.choices.includes("I'm milk.")&&q.choices.every(x=>!/[0-9]/.test(x))
 }
 const places={house:'House',hen:'Hen',cow:'Cow',cat:'Cat',apple:'Apple tree',mail:'Postbox',well:'Well',bridge:'Bridge',market:'Market',scare:'Scarecrow'};
 const names={carrot:'carrot',tomato:'tomato',corn:'corn',pumpkin:'pumpkin',strawberry:'strawberry',apple:'apple',egg:'egg',milk:'milk'};
 const singular=k=>({corn:'some corn',milk:'some milk',apple:'an apple',egg:'an egg'})[k]||'a '+names[k];
 function action(kind,k,qty){
  if(kind==='till')return 'Dig a hole.';
  if(kind==='plant')return 'Plant a '+names[k]+' seed.';
  if(kind==='water')return 'Water the '+names[k]+' plant.';
  if(kind==='sell')return 'I sold '+singular(k)+'.';
  if(k==='carrot'&&qty===3)return 'Three carrots.';
  if(k==='carrot'&&qty===2)return 'Two carrots.';
  return singular(k).replace(/^./,c=>c.toUpperCase())+'.'
 }
 const tools=['Harvest','Dig','Seeds','Water the plants!','Backpack','Book'];
 const other=['Good morning!',"It's raining!","It's sunny!",'Thank you!','Milo says hello!',
   'Fill the watering can.','Come back tomorrow.','The plant is growing.','Try again.',
   'Would you like to buy some seeds?','What would you like to sell?', 'What’s in your bag?',
   'Find the next one!','An apple?','Milk?','Here you are!','Try this one!','Choose a basket.','Which seeds would you like?'];
 const lines=[...Object.values(cues),...other,...Object.values(places),...tools,action('till'),action('harvest','carrot',2),action('harvest','carrot',3)];
 for(const k of Object.keys(names)){
  lines.push(action('harvest',k),action('sell',k));
  if(!['apple','milk','egg'].includes(k))lines.push(action('plant',k),action('water',k),names[k]+' seeds.')
 }
 window.TALK={lines:[...new Set(lines)],places,tools,cue,options,action};
})();
