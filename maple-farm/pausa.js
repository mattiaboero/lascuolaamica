/* global Voice, FarmSound */
'use strict';
// Timer di gioco facoltativo del sito (js/shared/timer-gioco.js), spento di
// default. Acceso da un adulto nel pannello Info, vale anche qui: la sessione
// di 30 minuti parte al primo tocco, poi c'è un'ora di pausa.
// Si carica prima di game.js: durante la pausa i suoi ascoltatori fermano i
// tasti e i clic prima che arrivino al gioco. Copiato da scripts/build_maple_farm.mjs.
(() => {
 const leggi=k=>{try{return localStorage.getItem(k);}catch{return null;}};
 const evento='sa:play-window-change',finestra=document.getElementById('pausa');
 const timer=window.SA.shTimerGioco({
  PLAY_TIMER_KEY:'scuolaAmica_play_timer_v1',PLAY_WINDOW_KEY:'scuolaAmica_play_window_v1',
  PLAY_WINDOW_DURATION_MS:30*60*1000,PLAY_WINDOW_COOLDOWN_MS:60*60*1000,PLAY_WINDOW_EVENT:evento,
  SA_FLAGS:{},promptAlert:()=>{},debugWarn:()=>{},storageGet:leggi,
  safeInt:(v,d)=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):d,
  storageSet:(k,v)=>{try{localStorage.setItem(k,v);}catch{}},
  storageRemove:k=>{try{localStorage.removeItem(k);}catch{}}
 });
 function aggiorna(){
  const stato=timer.getPlayWindowState();
  if(!stato.coolingDown){if(finestra.open)finestra.close();return;}
  finestra.querySelector('p').textContent=timer.playWindowPauseMessage(stato);
  if(finestra.open)return;
  Voice.stop();FarmSound.pause();finestra.showModal();
 }
 function gesto(e){
  if(finestra.open){e.stopImmediatePropagation();return;}
  const stato=timer.getPlayWindowState();
  if(stato.enabled&&!stato.active&&!stato.coolingDown)timer.startPlayWindow();
 }
 window.addEventListener('click',gesto,true);
 window.addEventListener('keydown',gesto,true);
 finestra.addEventListener('cancel',e=>e.preventDefault());
 // Al secondo Esc Chromium chiude comunque la finestra: si riapre.
 finestra.addEventListener('close',aggiorna);
 document.addEventListener(evento,aggiorna);
 timer.bindPlayWindowStorageSync();timer.ensurePlayWindowTicker();aggiorna();
})();
