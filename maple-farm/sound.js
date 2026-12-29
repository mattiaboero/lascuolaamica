'use strict';
// Le voci restano indipendenti. Il primo gesto sblocca la riproduzione anche su telefono.
const FarmSound=(()=>{
 const pack=window.SOUND_PACK||{},playlist=Object.keys(pack).filter(k=>k.startsWith('music-')).sort();
 const loops={},effects=new Map(),buffers=new Map(),gains={};
 const defaults={music:38,sfx:70};
 let active=false,ctx=null,track=0,speaking=false;
 const enabled=channel=>data[channel]!==false;
 const level=channel=>{
  const n=data[channel+'Volume'];
  return Number.isInteger(n)&&n>=1&&n<=100?n:defaults[channel]
 };
 const localFile=src=>window.location?.protocol==='file:'&&!src.startsWith('data:');
 const audible=channel=>active&&!document.hidden&&enabled(channel);
 function mix(){
  const m=level('music')/100,s=level('sfx')/100;
  const levels={music:m*(speaking ? .24:1),ambience:s*(speaking ? .07:.30),sfx:s*(speaking ? .47:1)};
  for(const [key,value] of Object.entries(levels)){
   if(gains[key])gains[key].gain.setTargetAtTime(value,ctx.currentTime,speaking ? .018:.14);
   if(loops[key]&&!loops[key].source)loops[key].audio.volume=value
  }
  for(const fx of effects.values())if(fx.audio)fx.audio.volume=levels.sfx
 }
 function start(){
  if(document.hidden||typeof Audio!=='function')return;
  if(!active){
   active=true;
   // Musica e ambiente sono in streaming. I gesti brevi si decodificano una volta sola.
   const Context=window.AudioContext||window.webkitAudioContext;
   if(Context)try{
    ctx=new Context();
    for(const channel of ['music','ambience','sfx']){
     const gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);gains[channel]=gain
    }
   }catch{ctx=null;for(const k of Object.keys(gains))delete gains[k]}
  }
  if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
  sync()
 }
 function loop(channel,name,play){
  let entry=loops[channel];
  if(entry&&name!==entry.name){
   entry.audio.onended=null;entry.audio.pause();entry.source?.disconnect();
   delete loops[channel];entry=null
  }
  if(!play||!pack[name]){if(entry?.started){entry.started=false;entry.audio.pause()}return}
  if(!entry){
   const audio=new Audio();
   audio.src=pack[name];audio.loop=channel!=='music'||playlist.length===1;
   if(!audio.loop)audio.onended=()=>{track=(track+1)%playlist.length;sync()};
   entry=loops[channel]={name,audio};
   if(ctx&&!localFile(pack[name]))try{
    const node=ctx.createMediaElementSource(audio);
    node.connect(gains[channel]);entry.source=node
   }catch{} // Un browser senza questa API può riprodurre l'elemento audio direttamente.
   mix()
  }
  if(!entry.started){
   entry.started=true;
   entry.audio.play().catch(()=>{if(entry.audio.paused!==false)entry.started=false})
  }
 }
 function stopEffect(name){
  const fx=effects.get(name);if(!fx)return;
  effects.delete(name);
  if(fx.audio){fx.audio.onended=fx.audio.onerror=null;fx.audio.pause()}
  if(fx.node){fx.node.onended=null;fx.node.stop();fx.node.disconnect()}
 }
 function pause(){
  for(const entry of Object.values(loops)){entry.started=false;entry.audio.pause()}
  for(const name of effects.keys())stopEffect(name)
 }
 function sync(){
  if(!active)return;
  if(document.hidden){pause();return}
  if(!enabled('sfx'))for(const name of effects.keys())stopEffect(name);
  loop('music',playlist[track],enabled('music'));
  loop('ambience',rainy()?'rain':'birds',enabled('sfx'));
  mix()
 }
 function play(name){
  if(!audible('sfx')||!pack[name])return;
  stopEffect(name);
  if(effects.size>=4)stopEffect(effects.keys().next().value);
  const fx={};effects.set(name,fx);
  const end=()=>{if(effects.get(name)===fx)effects.delete(name)};
  function fallback(){
   if(effects.get(name)!==fx)return;
   const audio=fx.audio=new Audio();
   audio.src=pack[name];audio.onended=audio.onerror=end;
   mix();audio.play().catch(end)
  }
  if(!ctx||typeof fetch!=='function'||localFile(pack[name]))return fallback();
  if(!buffers.has(name)){
   const buffer=fetch(pack[name]).then(r=>r.arrayBuffer()).then(raw=>ctx.decodeAudioData(raw)).catch(()=>null);
   buffers.set(name,buffer)
  }
  buffers.get(name).then(buffer=>{
   // Non riprodurre un effetto tardivo dopo uno stop o una seconda azione.
   if(effects.get(name)!==fx)return;
   if(!buffer)return fallback();
   const node=fx.node=ctx.createBufferSource();
   node.buffer=buffer;node.connect(gains.sfx);node.onended=end;node.start()
  }).catch(end)
 }
 function action(kind,item){
  if(kind==='harvest'){
   if(item==='milk'){play('cow');play('milk');return}
   play(({carrot:'pull',apple:'pick',egg:'hen'})[item]||'crop')
  }else play(({till:'dig',plant:'seed',water:'water',sell:'coin'})[kind])
 }
 function duck(on){
  if(speaking===on)return;
  speaking=on;if(active)mix()
 }
 function toggle(channel){
  data[channel]=!enabled(channel);save();sync()
 }
 function volume(channel,value){
  data[channel+'Volume']=Math.max(1,Math.min(100,Math.round(value)));save();if(active)mix()
 }
 return {start,pause,sync,play,action,duck,toggle,volume,level,enabled};
})();
