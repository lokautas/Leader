// Only load audio after the player opts in. Keep speech and gameplay independent.
const clips=new Map();
let enabled=false, effects=false, suspended=false, reading=false;
function clip(name){
 if(!clips.has(name)){
  const a=new Audio(new URL('../assets/audio/'+name+'.mp3',import.meta.url).href);
  a.loop=name==='office';
  a.volume=a.loop ? .4 : .52;
  clips.set(name,a);
 }
 return clips.get(name);
}
function sync(){
 const music=clips.get('office');
 if(!enabled||suspended||reading){music?.pause()}
 else if(!music||music.paused)clip('office').play().catch(()=>{});
 if(!effects||suspended||reading)for(const [key,a] of clips)if(key!=='office')a.pause();
}
export function audioSettings(prefs){
 enabled=!!prefs.music;
 effects=!!prefs.effects;
 sync();
}
export function narration(active){reading=active;sync()}
let alarmContext;
function emergencyAlarm(){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
 try{
 alarmContext??=new C();const ctx=alarmContext;ctx.resume().catch(()=>{});
 const start=ctx.currentTime;
 for(let i=0;i<3;i++){
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=start+i*.29;
 osc.type='triangle';osc.frequency.setValueAtTime(520,t);osc.frequency.linearRampToValueAtTime(880,t+.16);
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.14,t+.025);gain.gain.exponentialRampToValueAtTime(.001,t+.23);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.24);
 }
 return true;
 }catch{return false;}
}
export function cue(name){
 if(!effects||reading||suspended)return;
 if(name==='alert'&&emergencyAlarm())return;
 const a=clip(name);
 a.currentTime=0;
 a.play().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{suspended=document.hidden;sync()});
