'use strict';
const plate=document.querySelector('#plate'),meter=document.querySelector('#meter');
const mute=document.querySelector('#mute'), replay=document.querySelector('#replay');
const hint=document.querySelector('#hint');
const heartPath='M16 29Q2 18 2 10A7.4 7.4 0 0 1 16 7A7.4 7.4 0 0 1 30 10Q30 18 16 29Z';
for(let i=0;i<6;i++){
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 32 32');
  icon.innerHTML='<path d="'+heartPath+'" stroke-width="1.4" stroke-linejoin="round"/><path fill="white" opacity=".7" d="M6 11Q7 5 12 7Q8 9 8 12Z"/>';
  meter.append(icon);
}
function updateHud() {
  [...meter.children].forEach((icon,j)=>{
    icon.classList.toggle('full',j<count);
    icon.classList.toggle('next',phase==='READY'&&j===count);
  });
  replay.classList.toggle('ready',!!result);
  plate.classList.toggle('separate',result==='APART');
}
let sound=true,ac;
function enableSound(){
  if(!sound)return;
  try{
    ac??=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
  }catch{sound=false;}
}
// Some mobile browsers suppress the synthesized click just after a drag.
// Handle release on the actual button and keep keyboard/assistive activation.
function bindButton(button,run){
  let pressed=null;
  button.addEventListener('pointerdown',e=>{
    if(e.isPrimary && e.button===0)pressed=e.pointerId;
  });
  button.addEventListener('pointercancel',()=>{pressed=null;});
  button.addEventListener('pointerup',e=>{
    if(e.pointerId!==pressed)return;
    pressed=null;
    if(button.contains(document.elementFromPoint(e.clientX,e.clientY)))run();
  });
  button.addEventListener('click',e=>{if(e.detail===0)run();});
}
bindButton(mute,()=>{
  sound=!sound;
  mute.classList.toggle('off',!sound);
  mute.setAttribute('aria-pressed',!sound);
  if(sound){enableSound();effect('land');}
});
bindButton(replay,()=>{enableSound();reset();effect('land');});
// Short physical foley cues. No music track or network requests.
function effect(id) {
  if(!sound||!ac)return;
  const [a,b,seconds,type,level]={
    slice:[1740,102,.17,'triangle',.066], jump:[286,1154,.28,'sine',.096],
    land:[237,69,.17,'sine',.148],apart:[353,158,.57,'triangle',.062],
    together:[775,1550,.38,'sine',.055]
  }[id];
  const t=ac.currentTime, tone=ac.createOscillator(),amp=ac.createGain();
  tone.type=type;tone.frequency.setValueAtTime(a,t);tone.frequency.exponentialRampToValueAtTime(b,t+seconds);
  amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(level,t+.016);
  amp.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  tone.connect(amp).connect(ac.destination);tone.start(t);tone.stop(t+seconds+.02);
}
