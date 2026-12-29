'use strict';
// Durate in secondi. Il raccolto rimane sulla pianta finché non viene preso.
const produce={
  carrot:['Carota','Carrot',6,2,12],tomato:['Pomodoro','Tomato',9,3,18],
  corn:['Mais','Corn',12,4,22],pumpkin:['Zucca','Pumpkin',19,7,30],
  strawberry:['Fragola','Strawberry',15,5,24],
  apple:['Mela','Apple',5],egg:['Uovo','Egg',7],milk:['Latte','Milk',10]
};
const crops=Object.keys(produce).slice(0,5), goods=Object.keys(produce);
const seasons=['Primavera','Estate','Autunno','Inverno'], englishSeasons=['Spring','Summer','Autumn','Winter'];
const season=()=>Math.floor((S.day-1)/7)%4;
const rainy=()=>S.day%4===0;
const goals=[
  ['carrot','Raccogli 3 carote','Pick three carrots.','Tocca le tre carote mature nell’orto a sinistra. Il cestino serve per raccogliere.','harvest:carrot',3,15],
  ['shovel','Prepara 3 zolle','Dig three holes.','Scegli Scava e tocca i punti dell’orto lasciati vuoti dalle carote.','till',3,10],
  ['seeds','Pianta 3 semi','Plant three seeds.','Scegli Semi, poi una varietà. Tocca le zolle con un piccolo solco.','plant',3,12],
  ['watering','Annaffia 3 piante','Water three plants.','Scegli Acqua e tocca i germogli. Il pozzo riempie l’annaffiatoio. Se piove puoi dare altra acqua.','water',3,15],
  ['egg','Prendi un uovo','Collect an egg.','Tocca il pollaio. Puoi prendere un uovo al giorno. Se l’hai già preso, dormi nella casa.','harvest:egg',1,10],
  ['basket','Vendi 3 prodotti','Sell three items at the market.','Tocca la bancarella a destra dell’orto e vendi i tuoi prodotti.','sell',3,20],
  ['book','Fai 3 esercizi','Let’s learn together!','Apri il diario e scegli il percorso di inglese.','study',3,20],
  ['apple','Raccogli 2 mele','Pick two apples.','Tocca i due meli sulla sinistra. Le mele tornano la mattina dopo.','harvest:apple',2,14],
  ['milk','Mungi la mucca','Milk the cow.','Tocca la mucca davanti al recinto. Il latte si raccoglie una volta al giorno.','harvest:milk',1,12],
  ['pumpkin','Coltiva una zucca','Harvest a pumpkin.','Raccogli una zucca matura. Se ne servono altre, acquista i semi al mercato.','harvest:pumpkin',1,20],
  ['star','Parla in inglese','Read two messages aloud.','Apri il diario e scegli A voce alta. Leggi due frasi e rispondi alle domande.','oral',2,15],
  ['strawberry','Raccogli 2 fragole','Pick two strawberries.','Semina le fragole e annaffiale. Quando sono rosse, raccoglile.','harvest:strawberry',2,24],
  ['corn','Vendi 2 pannocchie','Sell two ears of corn.','Raccogli il mais e vendilo al mercato. Puoi comprare altri semi alla bancarella.','sell:corn',2,24],
  ['coin','Incassa 40 monete','Earn forty coins at the market.','Vendi i prodotti al mercato. Contano le monete delle vendite fatte durante questa missione.','earn',40,25],
  ['star','Festa del raccolto','Complete five English challenges.','Guadagna cinque stelle con le attività della fattoria o del diario.','stars',5,50]
];
const mission=()=>goals[S.goal%goals.length];
function makeFarm(){
 const beds=['carrot','carrot','carrot','tomato','tomato','tomato','carrot',null,'carrot','corn','corn','corn','pumpkin','pumpkin','pumpkin','strawberry','strawberry','strawberry'];
 return {day:1,coins:30,stars:0,water:8,seed:'carrot',goal:0,progress:0,counts:{},bag:{},seeds:{carrot:6,tomato:4,corn:3,pumpkin:2,strawberry:3},
 fields:beds.map((item,i)=>({item,dug:true,due:[6,8,15,17].includes(i)?null:0})),
 solved:[],spoken:[],review:[],seen:{},visits:[],boost:0,last:[824,632],tries:0};
}
const key='MapleFarm.1';
let data={grade:2,farms:{},motion:!matchMedia('(prefers-reduced-motion: reduce)').matches},storageOK=true;
try{
 const loaded=JSON.parse(localStorage.getItem(key));
 if(loaded && [2,3,4,5].includes(loaded.grade) && loaded.farms)data=loaded;
 if(localStorage.getItem('scuolaAmica_motion_v1')==='reduce')data.motion=false;
}catch(e){storageOK=false}
let S=data.farms[data.grade]??=makeFarm();
function save(){
 try{localStorage.setItem(key,JSON.stringify(data))}catch(e){storageOK=false}
}
function switchClass(g){
 data.grade=g;S=data.farms[g]??=makeFarm();save();
}
function register(kind,item='',n=1){
 const id=kind+':'+item;
 S.counts[kind]=(S.counts[kind]||0)+n;
 if(item)S.counts[id]=(S.counts[id]||0)+n;
 const m=mission();
 if(m[4]===id||m[4]===kind) S.progress=Math.min(m[5],S.progress+n);
}
function available(where){return !S.visits.includes(where)}
function stage(f){
 if(!f.item)return f.dug?'dug':'empty';
 if(f.due===null)return 'dry';
 return f.due>Date.now()?'growing':'ripe';
}
function actionsFor(f){return ({empty:'till',dug:'plant',dry:'water',ripe:'harvest',growing:'wait'})[stage(f)]}
function nextDay(){
 S.day++;S.visits=[];S.seen={};S.water=8;
 for(const f of S.fields)if(f.item&&f.due!==null)f.due=0;
}
function payReward(){
 const reward=mission()[6];S.coins+=reward;S.goal++;S.progress=0;
 S.seeds[crops[S.goal%5]]+=2;
 return reward;
}
function learn(index,oral,correct){
 const list=oral?S.spoken:S.solved;
 const id=(oral?'o':'l')+index;
 if(!list.includes(index))list.push(index);
 S.review=S.review.filter(v=>v!==id);
 if(!correct)S.review.push(id);
 register(oral?'oral':'study');
}
function normal(word){
 return word.normalize('NFKC').toLowerCase().trim().replace(/[‘’]/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'');
}
function shuffled(list){
 const copy=list.slice();
 for(let i=copy.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 if(copy.length>1&&copy.every((v,i)=>v===list[i])&&copy.length!==3)copy.push(copy.shift());
 return copy
}

const dictionaryWords=goods.map(k=>[k,produce[k][1],produce[k][0]]).concat([
  ['farmer','Farmer','Contadino'],['cow','Cow','Mucca'],['hen','Hen','Gallina'],['cat','Cat','Gatto'],['market','Market','Mercato'],['tree','Tree','Albero'],['well','Well','Pozzo'],['scare','Scarecrow','Spaventapasseri'],['basket','Basket','Cesto'],['seeds','Seeds','Semi'],['watering','Watering can','Annaffiatoio'],['bag','Backpack','Zaino'],['sun','Sun','Sole'],['rain','Rain','Pioggia'],['flower','Flower','Fiore'],['coin','Coin','Moneta'],['book','Book','Libro']
 ]);
