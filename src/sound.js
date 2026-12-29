// The alarm is a one-shot cue. A separate looping clip follows the crisis.
const clips=new Map();
let enabled=false, effects=false, ambience=false, suspended=document.hidden, reading=false;
let current=null,background=false;
const front=new Set(['war','front-rail','front-fuel','war-cost','truce','peace-deal','save-front']);
const displacement=new Set(['arrivals','shelters','quay','convoy']);
export function crisisTrack(s,event){
 if(s.ending||s.inauguration||s.transmission||!event)return null;
 if(front.has(event.id))return 'war';
 if(event.starts||event.review)return event.starts||event.review;
 if(displacement.has(event.id))return 'border';
 if(s.atWar)return 'war';
 return ['environment','economy','popularity'].find(key=>s.crises?.[key])||null;
}
function clip(name){
 if(!clips.has(name)){
  const a=new Audio(new URL('../assets/audio/'+name+'.mp3',import.meta.url).href);
  a.loop=name==='office'||name.startsWith('bed-');
  a.volume=a.loop ? .32 : .52;
  clips.set(name,a);
 }
 return clips.get(name);
}
function play(a){
 if(a.paused)a.play().catch(()=>{});
}
function sync(){
 const audible=!suspended&&!background&&!reading;
 const bed=effects&&ambience&&current?'bed-'+current:null;
 for(const [key,a] of clips){
  if(key==='office')continue;
  if(!audible||!effects||(a.loop&&key!==bed))a.pause();
 }
 if(enabled&&audible){
  const office=clip('office');
  office.volume=bed ? .10 : .4;
  play(office);
 }else clips.get('office')?.pause();
 if(bed&&audible)play(clip(bed));
}
export function setCrisis(track){
 if(current!==track){
  const old=clips.get('bed-'+current);
  if(old){old.pause();old.currentTime=0}
  current=track;
 }
 sync();
}
export function audioSettings(prefs){
 enabled=!!prefs.music;
 effects=!!prefs.effects;
 ambience=prefs.ambience!==false;
 sync();
}
export function narration(active){reading=active;sync()}
export function cue(name){
 if(!effects||reading||suspended||background)return;
 const a=clip(name);
 a.currentTime=0;
 a.play().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{suspended=document.hidden;sync()});
document.addEventListener('mandate-audio',e=>{background=!e.detail;sync()});
