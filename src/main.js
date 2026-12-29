import {audioSettings,narration,cue,crisisTrack,setCrisis} from './sound.js?v=0240';
import{INITIAL_STATS,METRICS,BY_ID,standalone,freshPool,chooseNext,clamp,rememberChoice,staff}from './story.js?v=0260';
import {register,track,textFor,legacy} from './legacy.js?v=0260';
import {registerCrisis,respond,priority} from './crisis.js?v=0260';
import {registerCharter,charterNext,termLimited,charterLegacy,blockedReason} from './charter.js?v=0260';
import {endings,hintFor,registerSuccession} from './succession.js?v=0230';
registerSuccession(BY_ID);
registerCharter(BY_ID);
register(BY_ID);
registerCrisis(BY_ID);
function presidentialLegacy(){
 const entry=legacy(state,BY_ID);
 const note=charterLegacy(state);
 if(note)entry.lines.unshift(note);
 if(state.firstOrder)entry.lines.unshift('First order — '+state.firstOrder);
 return entry;
}
function appendLegacy(container,entry){
 if(!entry)return;
 const block=node('section','legacy');
 block.append(node('h3','',entry.title));
 for(const line of entry.lines)block.append(node('p','',line));
 container.append(block);
}
const KEY='valdoria-alpha-0.1-save';const $=id=>document.getElementById(id);
const fresh=()=>({inauguration:true,atWar:false,stats:{...INITIAL_STATS},month:0,termStart:0,history:[],filings:{},verdict:null,transmission:false,yearsWon:0,electionsHeld:[],card:'opening',lastEvent:null,seen:[],flags:[],choicesMade:0,briefing:false,phase:'choice',lastResult:'',lastEffects:{},ending:null});
function load(){try{const data=JSON.parse(localStorage.getItem(KEY));if(data&&data.stats&&BY_ID[data.card]&&Number.isInteger(data.month)){
  hasSave=true;
  const inauguration=data.inauguration??(!data.ending&&data.month===(data.termStart||0)&&['opening','succession'].includes(data.card));
  return {...fresh(),...data,inauguration,stats:inauguration?{...INITIAL_STATS}:{...INITIAL_STATS,...data.stats}}
}}catch{}return fresh()}
let hasSave=false;
let state=load();
// Earlier saves record the anniversary in the current term or the archive.
state.jubileeHeld??=state.seen.includes('jubilee')||state.history.some(h=>
 h.legacy?.lines?.some(l=>['The festival of six hundred lights','A national arts festival'].includes(l)));
// Honor older saves that already reached a fourth term or its ballot.
if(state.yearsWon>=2&&!state.seen.includes('article-nine')&&
   (state.yearsWon>2||state.card==='election'||state.unlimitedLegacy))state.unlimitedLegacy=true;
// Resolve the hidden cause and any intervention once, before the warning is playable.
function prepareCar(){
 if(state.card!=='drive-12'||state.ending||state.inauguration)return;
 const h=residence();
 if(h.car)return;
 const danger=.15+(state.atWar ? .05 : 0)+(state.stats.stability<35 ? .05 : 0);
 const roll=Math.random();
 const cause=roll<danger?'attack':roll<danger+.50?'fault':'clear';
 h.car={cause,rescue:cause==='attack'&&h.met.drive===0&&Math.random()<.75};
}
function save(){
 hasSave=true;
 prepareCar();
 try{
  localStorage.setItem(KEY,JSON.stringify(state));
  $('save-warning').hidden=true;
 }catch{
  $('save-warning').hidden=false;
 }
}
function node(tag,cls,text){const element=document.createElement(tag);if(cls)element.className=cls;if(text!==undefined)element.textContent=text;return element}
const metricIcons={"economy":"<path d=\"M12 2v20M18 6H9a4 4 0 0 0 0 8h6a4 4 0 0 1 0 8H6\" transform=\"translate(0 -2)\"/>","environment":"<path d=\"M20 4C8 3 3 9 6 16s15 4 14-12ZM4 21l11-11\"/>","military":"<path d=\"M10 1h1v3h-3V3h2z M10 4h1v8q3-1 5-4l2 2q-3 4-7 5v1l3 1-1 2-3-1-1 2 2 4H6l2-6-2-2 1-8 2-2z\" fill=\"currentColor\" stroke=\"none\"/>","stability":"<path d=\"M3 8l9-5 9 5H3Zm2 3v7m5-7v7m4-7v7m5-7v7M3 21h18\"/>","popularity":"<circle cx=\"12\" cy=\"7\" r=\"3\"/><path d=\"M5 21v-3a7 7 0 0 1 14 0v3M3 13a3 3 0 0 1 3-3m15 3a3 3 0 0 0-3-3\"/>"};
const COLLAPSE_LIMIT=15;
const WAR_COST=3;
const policyRound=e=>!e.privateVisit&&!['opening','succession','election','charter-transfer'].includes(e.id);
const fighting=e=>!!(state.atWar||['war','war-cost','peace-deal'].includes(e.id));
const warRound=e=>fighting(e)&&policyRound(e);
const symbols={
 economy:'<path d="M2 5l7 8 4-4 9 10m-9 0h9v-9"/>',
 environment:'<circle cx="12" cy="12" r="2" fill="currentColor"/><path fill="currentColor" stroke="none" d="M8 12H1A11 11 0 0 1 6.5 2.5L10 8.5ZM16 12H23A11 11 0 0 0 17.5 2.5L14 8.5ZM10 15.5L6.5 21.5A11 11 0 0 0 17.5 21.5L14 15.5Z"/>',
 popularity:'<path stroke="none" fill="currentColor" d="M11 5Q5-1 2 6Q-1 12 11 22L8 13L12 11L9 8ZM13 5Q20-1 22 6Q25 12 13 22L11 14L16 11L12 8Z"/>'
};
function affected(key,event){return state.crises?.[key]||event.starts===key}
// The briefing and the decision use the same adjusted policy effects.
// Personal visits, ballots and ongoing crisis drains are never scaled.
const tradeoffs={
 audit:{1:{economy:-6}},trade:{1:{popularity:-5}},scandal:{1:{economy:-4}},
 'general-audit':{1:{popularity:-7}},'church-prayer':{0:{economy:-4},1:{popularity:-2}},
 'church-confession':{1:{popularity:-2}},'church-powers':{0:{economy:-3}},
 'church-manuscript':{0:{economy:-3},2:{popularity:2,economy:-2}},
 'church-mediation':{0:{economy:-5},1:{popularity:-3}}
};
const majorPolicy=new Set(['budget','scandal','security','general-power','general-audit','ultimatum','border','summons','pact','protest-note','trade','church-powers','opposition','audit','reserve','ballots']);
const warPolicy=new Set(['war','war-cost','peace-deal','deadline','truce','armistice']);
const crisisPolicy=new Set(['arrivals','shelters','quay','convoy','storm','strike-escalation','protests']);
function impact(event){
 if(warPolicy.has(event.id))return 1.30;
 if(event.starts||event.review||crisisPolicy.has(event.id))return 1.25;
 return majorPolicy.has(event.id)?1.15:1;
}
function policyEffects(event,choice){
 const effects={...choice.effects};
 if(!policyRound(event)||event.charter)return effects;
 Object.assign(effects,tradeoffs[event.id]?.[event.choices.indexOf(choice)]);
 const term=Math.min(3,state.yearsWon||0);
 const cost=[1.05,1.32,1.55,1.61][term];
 const benefit=[1,.96,.90,.90][term];
 for(const [key,value] of Object.entries(effects)){
  const termFactor=key==="stability"?1:(value<0?cost:benefit);
  const hardFactor=value<0?1.25:1.15;
  effects[key]=Math.sign(value)*Math.round(Math.abs(value)*termFactor*impact(event)*hardFactor);
 }
 // Once the government has broad support, fewer undecided voters remain.
 // Keep recovery choices and the cost of unpopular decisions intact.
 const trust=state.stats.popularity;
 if(effects.popularity>0 && trust>50){
  const supportFactor=Math.max(.45,1-(trust-50)*.016);
  effects.popularity=Math.max(1,Math.round(effects.popularity*supportFactor));
 }
 return effects;
}
function roundEffects(event,choice){
 const effects=policyEffects(event,choice);
 if(policyRound(event))for(const key of Object.keys(symbols)){
  if(affected(key,event))effects[key]=(effects[key]||0)-2;
 }
 if(warRound(event))effects.military=(effects.military||0)-WAR_COST;
 return effects;
}
// Shared, side-effect-free decision preview. Never roll a random event here.
const labels={...METRICS,stability:'STABILITY'};
function forecast(event,choice){
 const stats={...state.stats},changes=roundEffects(event,choice);
 for(const [key,n] of Object.entries(changes))stats[key]=clamp(stats[key]+n);
 let fatal=0,risk=false;
 if(choice.finale)fatal=endingId(choice.finale);
 else if(event.id==='drive-12'&&event.choices.indexOf(choice)===2&&state.house?.car?.cause==='attack'&&!state.house.car.rescue)fatal=11;
 else if(choice.election){
  if(stats.stability<=COLLAPSE_LIMIT){
   fatal=4;
  }else if(stats.popularity<49)fatal=6;
  else stats.popularity=clamp(stats.popularity-8);
 }else{
  const limits={military:fighting(event)?12:1,economy:2,environment:3,stability:4,popularity:5};
  for(const [key,id] of Object.entries(limits)){
   if(stats[key]<=COLLAPSE_LIMIT){
    fatal=id;
    break;
   }
  }
  risk=!fatal&&!event.privateVisit&&stats.military>=100&&['economy','environment','stability','popularity'].some(k=>stats[k]<=25);
 }
 const effects={};
 for(const k of Object.keys(labels))effects[k]=stats[k]-state.stats[k];
 return {stats,effects,fatal,risk};
}
function developments(event,choice,index){
 state.crises??={};
 state.pending??=[];
 if(event.starts)state.crises[event.starts]=true;
 if(choice.resolve)delete state.crises[choice.resolve];

 if(choice.rapport)state.rapport=Math.max(-3,Math.min(3,(state.rapport||0)+choice.rapport));
 if(choice.pact)state.pact=true;
 if(event.id==='war'){
  state.pact=false;
  state.rapport=Math.min(0,state.rapport||0);
  state.pending=state.pending.filter(p=>p.id!=='honours');
 }
 if(event.id==='border'){
  if(index===1)state.summoned=true;
  if(index===2)state.rapport=Math.min(3,(state.rapport||0)+1);
 }
 if(event.id==='deadline')state.invasion=!!choice.escalate||!!choice.talks&&Math.random()<(state.rapport<0 ? .55 : .18);
}
let showLoss=false;
function warBadge(line){
 const event=BY_ID[state.card];
 const active=!state.ending&&!state.inauguration&&fighting(event);
 line.dataset.war=active?(warRound(event)?'round':'paused'):'off';
 line.setAttribute('aria-label',active?'Military, at war. Military strength falls each policy round.':'Military');
 if(showLoss && line.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  line.animate([{filter:'none'},{filter:'drop-shadow(0 0 5px #ff5947)',transform:'translateY(3px)'},{filter:'none'}],{duration:720});
 }
 showLoss=false;
}
const blades='<svg class="war-mark" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M2 2l5 1 11 12-3 3L3 7ZM22 2l-5 1-11 12 3 3L21 7Z"/><path d="M3 13l8 8m2 0 8-8M3 21l4-4m10 0 4 4" stroke="currentColor" stroke-width="2.5"/></svg>';
function renderStats(){const el=$('status');for(const [key,label] of Object.entries(METRICS)){const value=state.stats[key];let line=el.querySelector('[data-meter="'+key+'"]');if(!line){line=node('div','metric');line.dataset.meter=key;line.title=label;line.setAttribute('aria-label',label);line.setAttribute('role','img');const svg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+metricIcons[key]+'</svg>';line.innerHTML='<span class="meter-base">'+svg+'</span><span class="meter-active">'+svg+'</span>';line.innerHTML+=key==='military'?blades:'<svg class="war-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">'+symbols[key]+'</svg>';el.append(line)}
line.querySelector('.movement')?.remove();
delete line.dataset.change;
if(key==='military')warBadge(line);
else{
 const e=BY_ID[state.card];
 const on=!state.ending&&!state.inauguration&&affected(key,e);
 line.dataset.war=on?(policyRound(e)?'round':'paused'):'off';
 line.setAttribute('aria-label',label+(on?', ongoing crisis, falls each policy round':''));
}
const level=value<=25?'critical':value<35?'low':value<65?'moderate':value<85?'high':'very high';
line.setAttribute('aria-label',line.getAttribute('aria-label')+', '+level);
const active=line.querySelector('.meter-active');active.style.clipPath='inset('+(100-value)+'% 0 0 0)';active.style.color=value<35?'#c16f62':'#f8f6f1';}
$('levels-text').replaceChildren(...Array.from(el.children,line=>node('div','',line.getAttribute('aria-label'))));
}
const castDesigns=[["Elena Voss",0,0,0,"glasses"],["Viktor Ruden",1,1,1,"medals"],["Mara Solen",2,2,2,"scarf"],["Nadia Karel",3,3,3,"coat"],["Tomas Vale",4,4,4,"vest"],["Ada Sern",5,5,5,"work"],["Ilan Rey",6,6,6,"bow"],["Sofia Meren",7,7,7,"medical"],["Livia Orne",8,8,8,"round"],["Daria Quill",9,9,9,"brooch"],["Anton Brel",10,10,10,"double"],["Elen Rook",11,11,11,"rescue"],["Celia Dorn",12,12,12,"pearls"],["Jonas Fen",13,13,13,"engineer"],["Niko Varn",14,14,14,"overcoat"],["Soren Bell",15,15,15,"police"],["Rhea Moss",16,16,16,"collar"],["Mira Kel",17,17,17,"sash"]];
const haircuts=['M-52 30V-35Q-52-78 0-78Q52-78 52-35V30L36 24V-28L-35-18V30Z','M-49-35Q-42-70 0-70Q42-70 49-35L35-45H-35Z','M-50-15Q-75-65-20-79Q20-100 55-48L35-25 5-55-30-35Z','M-56 45L-65-30Q-55-85 0-72Q45-90 61-28L57 48 35 33 28-38-8-19-38-42-39 45Z','M-50-25Q-65-65-5-65L43-50 50-25 15-42-25-32Z','M-50-30L-42-67 22-80 52-47 30-33-25-48Z','M-50-20Q-55-78 5-75L48-50 40-28 5-55-25-30Z','M-52-20Q-65-70 0-77Q55-75 53-20L38-35-38-35Z M35-55Q85-55 68-8L48 20Z','M-52 20Q-72-75 0-75Q68-75 52 20L38 0 25-45-25-45-38 0Z','M-53-15Q-60-80 0-82Q60-80 53-15L25-45-30-20Z M40-55L70-70 65-25Z','M-50-10L-50-42-34-50-30-15Z M50-10V-42L34-50 30-15Z','M-53-25L-48-65 0-72 48-65 53-25 30-40H-30Z','M-52 10Q-65-70 0-70Q65-70 52 10L32-15 10-48-30-25Z M-20-68Q0-110 20-68Z','M-50-20L-48-55-20-72 10-63 35-73 50-20 20-40-20-35Z','M-50-15L-47-45-30-53-27-20Z M50-15L47-45 30-53 27-20Z','M-58-30L-45-68 0-79 45-68 58-30 35-20H-35Z','M-50 12Q-65-68 0-73Q65-68 50 12L30-15 20-48-35-22Z','M-52 35Q-65-72 0-78Q60-72 52 35L32 25 35-35-10-50-35-20-32 25Z'];
function castDetails(p){const k=p?.[4];const shapes={glasses:'<path d="M-40-9h31v16h-31z M9-9h31v16H9z M-9-3H9" fill="none" stroke="#111"/>',medals:'<path d="M-42 115h25m-25 9h25" stroke="#ddd" stroke-width="5"/>',scarf:'<path d="M-28 70L28 70 15 130-12 105Z" fill="#999"/>',coat:'<path d="M-65 76L-30 125-55 160M65 76L30 125 55 160" fill="none" stroke="#aaa"/>',vest:'<path d="M-65 80L-35 170H35L65 80" fill="#777"/>',work:'<path d="M-70 100h35v30h-35z M35 100h35v30H35z" fill="#888"/>',bow:'<path d="M-24 99L0 108 24 99V120L0 111-24 120Z" fill="#222"/>',medical:'<path d="M-75 80L-45 170H45L75 80" fill="#ccc"/><path d="M40 110v22m-11-11h22" stroke="#333" stroke-width="5"/>',round:'<circle cx="-23" cy="0" r="17" fill="none"/><circle cx="23" cy="0" r="17" fill="none"/><path d="M-6 0H6"/>',brooch:'<circle cx="42" cy="104" r="8" fill="#ddd"/>',double:'<path d="M-20 120v55m40-55v55" stroke="#aaa" stroke-dasharray="4 13" stroke-width="6"/>',rescue:'<path d="M-85 100h170M-90 150h180" stroke="#ccc" stroke-width="9"/>',pearls:'<path d="M-24 76Q0 110 24 76" stroke="#eee" stroke-width="5" stroke-dasharray="2 5" fill="none"/>',engineer:'<path d="M-70 105h40v25h-40z" fill="#777"/><path d="M-58 100v20" stroke="#eee"/>',overcoat:'<path d="M-65 76L-20 105-45 180M65 76L20 105 45 180" fill="none" stroke="#999" stroke-width="6"/>',police:'<path d="M45 105l12 7-4 15-8 5-8-5-4-15Z" fill="#ddd"/>',collar:'<path d="M-35 75L0 95 35 75" stroke="#ddd" stroke-width="10" fill="none"/>',sash:'<path d="M-70 80L55 180" stroke="#aaa" stroke-width="17"/>'};return shapes[k]||''}
// Only the first dispatch interrupts the normal adviser presentation.
const dispatches={
 war:['WAR DECLARED','Veyran tanks roll through a broken checkpoint on the northern frontier.'],
 arrivals:['MASS DISPLACEMENT','Crowds of families carrying luggage stretch back across the river frontier.'],
 'economy-start':['RECESSION','A supervisor explains shorter shifts while work continues on a nearby production line.'],
 'environment-start':['RADIATION ALERT','Emergency crews in protective suits survey a spill along the river.'],
 'popularity-start':['CORRUPTION SCANDAL','Cameras flash over the palace ledger and photographs of vacant lots.']
};
function crisisScene(event){
 const [,description]=dispatches[event.id];
 const frame=node('figure','dispatch');
 const art=node('img','dispatch-art');
 art.alt=description;
 art.fetchPriority='high';
 art.addEventListener('error',()=>art.replaceWith(node('p','dispatch-fallback',description)),{once:true});
 art.src=new URL('../assets/crisis/'+event.id+(event.id==='economy-start'?'-0204.webp':'-0203.webp'),import.meta.url).href;
 frame.append(art);
 return frame;
}
function portrait(event){
  const el=node('div','portrait illustrated');
  const profile=event.speaker==='Adrian Volkov'?['Adrian Volkov']:event.speaker==='Tomas Orlin'?['Tomas Orlin']:event.speaker==='Archbishop Elias Varen'?['Elias Varen']:castDesigns.find(([name])=>event.speaker.endsWith(name))||staff.filter(([,name])=>event.speaker===name).map(([,name])=>[name])[0];
  if(profile){
    const art=new Image();
    art.alt='';
    art.fetchPriority='high';
    art.addEventListener('error',()=>{
      el.classList.remove('photo');
      art.replaceWith(drawSpeaker(event));
    },{once:true});
    const surname=profile[0].split(' ').pop().toLowerCase();
    art.src=new URL('../assets/'+surname+(['volkov','voss','rey','ruden','bell','vale'].includes(surname)?'-0180.webp':surname==='orlin'?'-0140.webp':surname==='varen'?'-0130.webp':'-070.webp'),import.meta.url).href;
    el.classList.add('photo');
    el.append(art);
  }else{
    el.append(drawSpeaker(event));
  }
  const caption=node('div','portrait-caption');
  caption.append(node('strong','',profile?.[0] || event.speaker),node('span','',event.role));
  el.append(caption);
  return el;
}
function drawSpeaker(event){
const el=document.createElement('div');const name=event.speaker||'';const profile=castDesigns.find(p=>name.includes(p[0]));const id=profile?.[1]??0;const seed=[...name].reduce((a,b)=>a+b.charCodeAt(0),0);const army=/General|Defence|Intelligence/i.test(name+' '+event.role);const woman=/Elena|Mara|Nadia|Ada|Sofia|Livia|Daria|Celia|Elen/.test(name);const crisis=/crisis|emergency|alert|developing/i.test(event.kind);const sky=crisis?'#743b37':army?'#354b50':'#6d6250';const skin=['#b58a70','#a97960','#d1a58b','#8f6655'][seed%4];const hair=['#25242a','#48332e','#1b242b','#77716a'][seed%4];const coat=army?'#34443e':woman?'#343443':'#29323d';const x=270+(seed%3-1)*22;
const city=Array.from({length:13},(_,i)=>{const height=35+(i*37+seed)%95;return '<path d="M'+(i*42)+' 230v-'+height+'h34v'+height+'z" fill="'+(i%2?'#202831':'#293039')+'"/><path d="M'+(i*42+9)+' '+(238-height)+'v12m10-12v12" stroke="#b7a278" opacity=".45" stroke-width="3"/>'}).join('');
const hairShape=haircuts[id];
el.innerHTML='<svg viewBox="0 0 500 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#141b27"/><stop offset="1" stop-color="'+sky+'"/></linearGradient><linearGradient id="shade"><stop stop-color="#111722" stop-opacity=".8"/><stop offset="1" stop-color="#111722" stop-opacity="0"/></linearGradient></defs><rect width="500" height="300" fill="url(#sky)"/><circle cx="100" cy="70" r="44" fill="#d9b88a" opacity=".16"/>'+ '<rect x="55" y="24" width="390" height="206" fill="#343434" stroke="#777" stroke-width="3"/><path d="M185 24v206M315 24v206M55 120h390" stroke="#777" stroke-width="3"/><path d="M0 210h500v90H0" fill="#222"/><path d="M45 35v160l35-15 35 15V35Z" fill="#777"/><path d="M385 35v160l35-15 35 15V35Z" fill="#555"/>' +'<path d="M0 0h30v300H0M470 0h30v300h-30M0 0h500v15H0" fill="#111923"/><path d="M30 240L470 240 500 300H0Z" fill="#161e28"/><g transform="translate('+x+' 116) scale('+([.87,1.12,.96,.9,1.04,1.15,.91,.93,.85,.98,1.13,1.02,.89,1.06,.82,1.09,.94,1.01][id])+' 1)" stroke="#171b24" stroke-width="3" stroke-linejoin="round"><path d="M-126 184Q-120 96-64 76L-27 62H27L65 76Q121 96 128 184Z" fill="'+coat+'"/><path d="M-25 44v34L0 100 25 78V44" fill="'+skin+'"/><path d="M-52-25Q-51-65 0-65Q51-65 52-25L46 22 27 54 0 65-28 54-46 22Z" fill="'+skin+'"/><path d="M0-60L-6 15 9 24 0 65-28 54-46 22-52-25Z" fill="#583e3e" opacity=".45" stroke="none"/><path d="'+hairShape+'" fill="'+(army?'#303b36':hair)+'"/><path d="M-35-10l23-'+(id%5+1)+'M13-14l22 '+(id%7-3)+'M-33-2l19 1M15-1l19-1M0-3l-5 23 12 1M-15 39q15 5 29-1" fill="none" stroke="#382d32" stroke-width="3"/><path d="M-65 76L-25 70 0 100 25 70 65 76 38 120 17 108 0 160-17 108-38 120Z" fill="'+(army?'#53604b':'#56606a')+'"/><path d="M-25 75L0 100 25 75 12 120 0 151-12 120Z" fill="#c4b6a1"/><path d="M0 101l9 13-9 37-9-37Z" fill="#783c40"/>'+(army?'<path d="M-92 91h38m108 0h38" stroke="#b6a16d" stroke-width="7"/><path d="M40 130h27m-27 8h20" stroke="#c5a16a" stroke-width="4"/>':'')+castDetails(profile)+'</g><path d="M0 264L500 264V300H0Z" fill="#202020" stroke="#888" stroke-width="2"/><rect width="500" height="300" fill="url(#shade)" opacity=".3"/><g class="rain" stroke="#d5e1e9" stroke-opacity=".13" stroke-width="1">'+Array.from({length:24},(_,i)=>'<path d="M'+(i*23%500)+' '+(i*43%300)+'l-12 30"/>').join('')+'</g></svg>';return el.firstElementChild;}
function effectsString(effects){return Object.entries(effects).filter(([k,n])=>labels[k]&&n!==0).map(([k,n])=>'<span class="'+(n>0?'positive':'negative')+'">'+labels[k]+' '+(n>0?'+':'')+n+'</span>').join('')||'<span>NO VISIBLE CHANGE</span>'}
const scenes = [
  ['The Inauguration', 'You raise your right hand above Parliament Square. The crowd falls silent. “I swear to uphold the Constitution and serve the people of Valdoria.”'],
  ['Military Coup', 'The broadcast cuts to a general in full uniform. By dawn, the army controls every entrance to the palace.'],
  ['Economic Collapse', 'The banks never open. By noon, the queues outside have become a march on Parliament. Your cabinet resigns.'],
  ['Environmental Catastrophe', 'The last evacuation convoy leaves the capital. The government dissolves as the river rises through Parliament Square.'],
  ['Popular Uprising', 'The palace gates give way. From the last car out, you hear the crowd chanting for a new government.'],
  ['Loss of Confidence', 'One by one, your coalition partners leave the chamber. The Speaker calls the vote. You have lost your majority.'],
  ['Electoral Defeat', 'Public trust fell short. You concede as the final district reports. Across the square, your successor steps up to the microphones.'],
  null, // 7 belongs to the archive
  ['Assassination','The orchestra stops halfway through the anthem. By morning, the only thing left at your seat is a folded sash. The inquiry opens with the warning you dismissed.'],
  ['Impeachment','The clerk reads your refusal into the record. The final vote is carried by two seats. Before you reach the palace, the locks have been changed.'],
  ['Peaceful Retirement','You watch the next inauguration from a bench by the lake. For the first time in years, the phone in your pocket stays silent.'],
  ['Car Bomb Assassination','The motorcade turns onto Parliament Avenue. A blast shatters the windows of the assembly. At noon, the Speaker confirms your death. The inquiry begins with Leon Ward’s request for a different car.'],
  ['Foreign Occupation','The last call from the frontier ends mid-sentence. At dawn, Veyran soldiers raise their flag over Parliament. A stranger at your desk signs the first order of the occupation.']
];
// Records belong to presidencies, independent of elections and policy effects.
const papers = [
  ['Oath register','The carbon copy already bears your signature. The ink on the original is still wet.','Keep both sheets for comparison','Replace the signed carbon with a clean copy'],
  ['Radio transcript','A woman clears her throat on the state frequency. Six seconds later, the same sound comes from an empty chair.','Cut the dead air','Keep the full recording'],
  ['Cabinet photograph','The caption lists eighteen officials. A nineteenth reflection appears in the window, holding a ledger.','Leave the edges intact','Crop to the cabinet'],
  ['Survey office','A staircase beneath Parliament descends eleven floors on paper. The builders remember pouring only two.','Update the plans','Retain the survey'],
  ['Treasury receipt','An office on the eleventh floor below ground has paid its rent a century in advance. The coins carry your profile.','Return the coins','Seal the original envelope'],
  ['Civil registry','The same witness signed every transfer of power. The pressure of her pen is identical, down to a tear in the paper.','Keep every signed page together','Remove duplicate signatures'],
  ['Weather station','A technician reports a second sunrise at 03.17. In the photograph, daylight stops at the border.','Correct the photograph’s exposure','Store the negative'],
  ['Telephone exchange','A call from your office arrives while the line is disconnected. Your own voice asks, “How many of us have there been?”','Keep the tape','Erase the interference'],
  ['Print works','Tomorrow’s paper arrived with two front pages. Both announce the end of your presidency. They disagree on the cause.','Pulp the misprint','Preserve both editions'],
  ['Transfer of custody','A woman in a high collar asks for the unaltered records. “When the last speech is over, leave the microphone on.”','Leave the channel open and keep the full tape','End transmission']
];
const evidence=[
 ['oath','A wet signature appears twice on overlapping oath papers beside a fountain pen.'],
 ['radio','A microphone points at an empty chair. A figure is reflected in the studio window.'],
 ['cabinet','At the edge of a cropped cabinet photograph, a woman appears in the window.'],
 ['survey','A staircase in the plans spirals down into darkness.'],
 ['receipt','Silver coins with a presidential profile spill onto a receipt.'],
 ['registry','A magnifying glass reveals the same signature on two registry pages.'],
 ['sunrise','Two suns hang low over the border between daylight and darkness.'],
 ['telephone','A woman’s shadow falls between two Valdorian banners behind a disconnected telephone and tape recorder.'],
 ['editions','Two editions show different pictures on the front page.'],
 ['custody','A silver-haired woman in a high collar stands near a microphone with the ledger.']
];
function evidenceArt(index){
 const [id,description]=evidence[index];
 const art=node('img','evidence');
 art.alt=description;
 art.addEventListener('error',()=>{art.hidden=true},{once:true});
 art.src=new URL('../assets/clues/'+id+'.webp'+(id==='telephone'?'?v=0211':''),import.meta.url).href;
 return art;
}
function paperCount(){
  return Math.min(papers.length,state.history.length+(state.inauguration?0:1));
}
function ready(){
  return !state.verdict && state.history.length+Number(!!state.ending)>=papers.length &&
    papers.every((_,i)=>state.filings[i]===true);
}
function action(label,fn,cls='choice'){
  const b=node('button',cls,label);
  b.type='button'; b.onclick=fn; return b;
}
function endingId(end){
  return !end?0:end.startsWith('Foreign occupation')?12:end.startsWith('Car bomb')?11:end.startsWith('Assassination')?8:end.startsWith('Impeachment')?9:end.startsWith('Peaceful retirement')?10:end.includes('coup')?1:end.includes('economy')?2:
    end.includes('Environmental')?3:end.includes('uprising')?4:end.includes('confidence')?5:6;
}
const secretNames={preserve:'The Next Rehearsal',release:'The First Morning'};
function archive(index='endings'){
 stopReading();
 const box=$('records'),close=()=>box.close();
 const tab=Number.isInteger(index)?'clues':index;
 box.replaceChildren(node('div','kicker','REPUBLIC OF VALDORIA'),node('h2','','National Archive'));
 const nav=node('div','archive-nav');
 for(const [key,label] of [['endings','Endings'],['clues','Clues'],['history','History']]){
  const button=action(label,()=>archive(key),'archive-tab');
  button.setAttribute('aria-pressed',String(tab===key));nav.append(button);
 }
 box.append(nav);
 const completed=state.history.map(h=>h.ending);
 if(state.ending)completed.push(state.ending);
 const found=new Set(completed.map(endingId));
 const originals=papers.filter((_,i)=>state.filings[i]===true).length;
 if(ready())box.append(action('Listen to the transmission',()=>{close();transmit()}));
 if(state.verdict)box.append(action('Final transcript',()=>{close();transmit()}));
 if(Number.isInteger(index)&&index>=0&&index<paperCount()){
  const [title,note,a,b]=papers[index];
  const file=original=>{
   if(state.filings[index]===undefined)pauseRecovery();
   state.filings[index]=original;save();render();archive('clues');
  };
  const keepFirst=firstIsOriginal(index);
  const status=state.filings[index];
  box.append(evidenceArt(index),node('h3','',title),node('p','',note),node('p','',clueContext[index]),node('small','',status===undefined?'PENDING REVIEW':status?'ORIGINAL ON FILE':'AMENDED COPY ON FILE'));
  if(!state.verdict)box.append(action(a,()=>file(keepFirst)),action(b,()=>file(!keepFirst)));
  box.append(action('All clues',()=>archive('clues'),'quiet'));
 }else if(tab==='clues'){
  box.append(node('h3','',originals+' / 10 originals'),node('p','',Math.min(10,completed.length)+' of 10 presidencies completed. Each oath unlocks a record. Preserve the evidence. You can revisit amended copies.'));
  papers.forEach(([title],i)=>{
   const open=i<paperCount();
   const status=!open?'LOCKED':state.filings[i]===true?'ORIGINAL':state.filings[i]===false?'AMENDED':'REVIEW';
   const row=action('',()=>archive(i),'archive-item');
   row.disabled=!open;
   row.append(node('span','',String(i+1).padStart(2,'0')+'  '+(open?title:'Sealed record')),node('small','',status));
   box.append(row);
  });
 }else if(tab==='history'){
  for(let i=state.history.length;i>=0;i--){
   const entry=state.history[i];
   const year=2147+Math.floor((entry?entry.start:state.termStart)/12);
   const row=node('section','record');
   row.append(node('strong','',year+' · Presidency '+(i+1)),node('p','',entry?.ending||state.ending||'In office'));
   appendLegacy(row,entry?entry.legacy:state.ending?presidentialLegacy():null);
   appendSummary(row,entry?entry.recap:runSummary());
   box.append(row);
  }
 }else{
  box.append(node('h3','',found.size+' / '+endings.length+' endings discovered'));
  for(const id of endings){
   const count=completed.filter(e=>endingId(e)===id).length;
   const row=node('details','archive-ending');
   const summary=node('summary','archive-item');
   summary.append(node('span','',count?scenes[id][0]:'Sealed record '+String(id).padStart(2,'0')),
    node('small','',count?'× '+count+' · REVIEW':'REVEAL HINT'));
   row.append(summary,node('p','',count?scenes[id][1]:hintFor(id)));
   if(count)row.append(node('p','','Next presidency — '+BY_ID['aftermath-'+id].title));
   box.append(row);
  }
  box.append(node('h3','',state.verdict?'The Nineteenth Chair':'Classified transmission'),
   node('p','',secretNames[state.verdict]||'Two possible outcomes. One decision per timeline.'),
   action('Inspect clues · '+originals+' / 10',()=>archive('clues'),'record-link'));
 }
 box.append(action('CLOSE',close,'choice primary'));
 if(!box.open)box.showModal();
 box.scrollTop=0;
}
function transmit(){
  state.transmission=true;save();render();
}
function renderTransmission(scene){
  const art=node('img','moment signal');
  art.src=new URL('../assets/scene-7-090.webp',import.meta.url).href;
  art.alt='A silver-haired woman sits beside a floating model of the capital.';
  const card=node('div','card ceremony');
  const finish=verdict=>{state.verdict=verdict;save();render()};
  const result=state.verdict;
  const last=state.history[9]?.end??state.month;
  const year=2247+Math.floor(last/12);
  card.append(node('div','kicker','NATIONAL ARCHIVE  /  '+year),
    node('h2','',!result?'The Nineteenth Chair':result==='preserve'?'The Next Rehearsal':'The First Morning'));
  if(!result){
    card.append(node('p','','The applause cuts out. The woman in the window opens your ledger. “You kept all ten originals. That’s how I knew you could hear me.”'),
      node('p','','“A century ago, we built a copy of Valdoria to rehearse our future. You have been every president inside it. Tomorrow the real cabinet will enact your decisions, down to the last arrest. Shall I send the record?”'),
      action('Send the record. Let history repeat.',()=>finish('preserve')),
      action('Send a blank page. Let them choose.',()=>finish('release')));
  }else{
    card.append(node('p','',result==='preserve'?
      'Across the city, printers wake. The next president reads the first line of your oath. Beneath the paper lies a carbon copy, already signed.':
      'For the first time in a century, the morning edition has no headline. A child folds it into a plane and throws it over the palace gates. The machine cannot predict where it lands.'),
      action('Return to Valdoria',()=>{state.transmission=false;save();render()},'choice primary'));
  }
  scene.append(art,card);
}
$('archive').onclick=()=>archive();

const clueContext=[
 'The clerk made the carbon copy before you signed the oath. She wants to replace it before anyone notices.',
 'The sound engineer can remove the pause, but the timing is the only evidence that the chair answered.',
 'The photographer offers to trim the print. The reflection lies just outside the official portrait.',
 'An architect wants the plans to match the building. Only the old survey shows where the missing stairs lead.',
 'The cashier wants to return the payment. The coins and the receipt are the only link to the room below Parliament.',
 'The registrar thinks a clerk copied the names by mistake. Investigators need every page to compare the marks.',
 'The station chief blames a faulty camera. The unedited negative could tell us where the light came from.',
 'The operator wants to clear the line. The tape is the only way to hear that voice again.',
 'The editor wants one official edition. Only by comparing both can we see which details changed.',
 'The archivist recognises the woman from the window. She needs a complete record of what happens after you leave office.'
];
const firstIsOriginal=i=>![1,3,4,6,8].includes(i);
function missedClues(){
 return papers.map((_,i)=>i).filter(i=>i<state.history.length&&state.filings[i]===undefined);
}
function pauseRecovery(){
 state.recoverAfter=state.month+6;
}
function activeClue(){
 const current=state.history.length;
 if(state.inauguration||state.verdict||state.transmission)return -1;
 if(endingId(state.ending)===12||(!state.ending&&(state.card==='summons'||BY_ID[state.card].urgent||state.atWar||BY_ID[state.card].review||dispatches[state.card])))return -1;
 if(current<papers.length&&state.filings[current]===undefined)return current;
 const event=BY_ID[state.card];
 if(state.ending||event.urgent||event.privateVisit||event.starts||event.review||warPolicy.has(event.id)||
    event.id==='election'||state.lastEvent==='election'||state.briefing||
    state.month<(state.recoverAfter??0))return -1;
 return missedClues()[0]??-1;
}
function archivePrompt(scene){
 if(state.verdict||state.transmission||state.inauguration)return;
 const missing=missedClues();
 const revised=papers.findIndex((_,i)=>i<paperCount()&&state.filings[i]===false);
 if(missing.length){
  scene.append(action('Unopened clue · '+papers[missing[0]][0]+' →',()=>archive(missing[0]),'choice archive-prompt'));
 }else if(revised>=0){
  scene.append(action('Review amended evidence · '+papers[revised][0]+' →',()=>archive(revised),'choice archive-prompt'));
 }else if(ready()&&!state.ending){
  scene.append(action('Secret transmission available · Listen',transmit,'choice archive-prompt'));
 }
}
function renderClue(scene,i){
 const [title,note,a,b]=papers[i];
 const recovered=i<state.history.length;
 const card=node('div','card clue-card');
 if(recovered)card.append(node('p','recovered','The archivist has found an unopened file from Presidency '+(i+1)+'. You can examine it now without losing your place.'));
 card.append(node('div','kicker','NATIONAL ARCHIVE · CLUE '+(i+1)+' OF '+papers.length),
   node('h2','',title),node('p','',note),node('p','',clueContext[i]));
 const guide=node('div','clue-guide');
 const count=papers.filter((_,n)=>state.filings[n]===true).length;
 guide.append(node('strong','',count+' of 10 originals preserved'),
   node('p','',!recovered&&i===0?'Each president uncovers one clue. Preserve all ten originals to unlock a secret transmission after ten presidencies.':'After ten presidencies, all ten originals unlock a secret transmission.'),
   node('p','','You can revise your choice in Archive → Clues. No time passes.'));
 const options=node('div','options');
 function decide(original){
  if(activeClue()!==i)return;
  cue('decision');
  state.filings[i]=original;
  pauseRecovery();
  save();render();
 }
 options.append(action(a,()=>decide(firstIsOriginal(i))),action(b,()=>decide(!firstIsOriginal(i))));
 if(recovered)options.append(action('Bring this back later',()=>{pauseRecovery();save();render()},'quiet defer'));
 scene.append(evidenceArt(i),card,guide,options);
}
function lossExplanation(includeDecision=true){
 if(!state.ending)return '';
 const id=endingId(state.ending);
 const reason={
  1:state.stats.military>=100?'The army reached full strength while another part of the country was in crisis. Senior officers took control.':'Military support fell too low to keep the officers loyal.',
  2:'The treasury ran out of funds.',
  3:'Environmental damage crossed the point of recovery.',
  4:'Unrest overwhelmed the government even before the next vote.',
  5:'Public trust fell too low to hold your coalition together.',
  6:'Public trust fell short of the support needed for re-election.',
  8:'You let the banquet go ahead despite the warning. No one intervened in time.',
  9:'Defying the order to release the files led to impeachment.',
  12:'Military strength collapsed during the war with Veyra. Reinforce the front or negotiate peace while the army can still hold the capital.',
  11:'You kept the usual car after Leon asked for a replacement.'
 }[id];
 if(!reason)return '';
 const drain={2:'The credit freeze kept draining the treasury.',3:'The spill was still spreading.',5:'The scandal was still costing you public support.'}[id];
 const key=({12:'military',1:'military',2:'economy',3:'environment',4:'stability',5:'popularity'})[id];
 const context=state.lossRecord;
 const extra=context?.drain===key?((id===1||id===12)?'The war was still draining military strength.':drain):'';
 return [context?.repeat?'Your cabinet already used its '+labels[context.repeat].toLowerCase()+' rescue this term. The second critical drop ended your presidency.':reason,extra,includeDecision&&context?.decision?'Your last decision was “'+context.decision+'”':''].filter(Boolean).join(' ');
}
function runSummary(){
 if(!state.ending||!state.runLog)return null;
 const log=state.runLog;
 const months=state.month-state.termStart;
 const briefings=state.briefingsUsed||0;
 return [
  'The Long Mandate · Alpha 0.27.0 · Presidency '+(state.history.length+1),
  scenes[endingId(state.ending)][0]+' · '+Math.floor(months/12)+'y '+months%12+'m in office',
  'Re-elections won · '+state.yearsWon,
  (log.partial?'Decisions since update':'Decisions')+' · '+log.count,
  'Briefings · '+briefings+' ('+Math.min(1,briefings)+' free, '+Math.max(0,briefings-1)+' demo)',
  ...(log.last.length?['Most recent choices',...log.last]:[]),
  lossExplanation(false)
 ].filter(Boolean).join('\n');
}
function appendSummary(parent,text){
 if(!text)return;
 const panel=node('details','loss-note recap');
 const preview=node('div','recap-text',text);
 const status=node('div','recap-status');
 status.setAttribute('role','status');
 const button=action('Copy recap',async()=>{
  try{
   await navigator.clipboard.writeText(text);
   status.textContent='Copied. Paste it into your feedback when ready.';
  }catch{
   const range=document.createRange();
   range.selectNodeContents(preview);
   const selection=window.getSelection();
   selection.removeAllRanges();
   selection.addRange(range);
   status.textContent='Use Copy on the selected text, or press and hold to select it.';
  }
 });
 panel.append(node('summary','','Presidency recap'),preview,
  node('p','','Nothing is sent automatically.'),button,status);
 parent.append(panel);
}
function renderMoment(scene){
  const end=state.ending;
  const id=endingId(end);
  const [title,body]=scenes[id];
  const art=node('img','moment');
  art.src=new URL(id===12?'../assets/scene-12-0220.webp':id===11?'../assets/scene-11-0192.webp':id===5?'../assets/scene-5-0190.webp':'../assets/scene-'+id+([0,1,4,5,6,8].includes(id)?'-0180.webp':'-080.webp'),import.meta.url).href;
  art.alt=id===12?'Veyran soldiers raise their flag above Parliament as tanks enter the square.':'';
  const card=node('div','card ceremony');
  const months=state.month-state.termStart, years=Math.floor(months/12);
  const duration=[years+' YEAR'+(years===1?'':'S'),months%12+' MONTH'+(months%12===1?'':'S')];
  const year=2147+Math.floor(state.month/12);
  card.append(node('div','kicker',year+' · '+(end?'END OF PRESIDENCY':'INAUGURATION DAY')),
    node('h2','',title),node('p','',body));
  if(end){
   const known=state.history.some(h=>endingId(h.ending)===id);
   card.append(node('div','kicker',known?'ARCHIVED':'NEW ENDING DISCOVERED'),
     node('p','','Next presidency — '+BY_ID['aftermath-'+id].title));
  }
  if(end)card.append(node('div','duration','TIME IN OFFICE · '+duration.join(', ')));
  if(end){
    const reason=lossExplanation();
    if(reason){
      const detail=node('details','loss-note');
      detail.append(node('summary','','Why did I lose?'),node('p','',reason));
      card.append(detail);
    }
    appendSummary(card,runSummary());
    appendLegacy(card,presidentialLegacy());
  }
  const button=node('button','choice primary',end?'BEGIN A NEW PRESIDENCY':'TAKE THE OATH');
  button.onclick=end?succeed:()=>{state.inauguration=false;beginPresidency();save();render()};
  if(end&&ready()){
    button.textContent='LISTEN';
    button.onclick=transmit;
  }
  card.append(button);

  scene.append(art,card);
}
function visitText(event){
 if(event.id==='war'&&state.pact)return '“I have the non-aggression pact here, President. They signed it too.” Ruden lays the signed copy beside the morning casualty list. '+event.body;
 if(event.id==='boom-year'&&state.stats.economy<60)
  return '“The export contracts we signed last spring have finally paid out. This may be the last windfall we see for a while. Where should it go?”';
 if(event.id==='hearing'&&state.house?.hearingSource==='journalist')
  return event.body.replace('defended an official','dismissed allegations against a contractor');
 const remembered=textFor(state,event);
 if(remembered)return remembered;
 if(event.speaker==='Adrian Volkov' && state.rapport && event.id!=='deadline'){
  return (state.rapport>0?'Volkov sets aside his prepared statement. ':'Volkov reads from a sealed dispatch. ')+event.body;
 }
  if(!event.id.endsWith('-return'))return event.body;
  const topic=state.house?.replies?.[event.id.slice(0,-7)];
  if(!topic?.decision)return event.body;
  return '“I remember what you told me. ‘'+topic.decision+'’ You took me seriously then. Tonight I heard something I couldn’t explain, so I went straight to Varn.” The director confirms the plot was stopped before the toast.';
}
function render(){
 stopReading();
 renderScene();
 setCrisis($('app').hidden?null:crisisTrack(state,BY_ID[state.card]));
 if(!$('app').hidden&&!document.querySelector('dialog[open]')){
  window.scrollTo(0,0);
  $('scene').focus({preventScroll:true});
 }
}
const androidGame=globalThis.location?.origin==='https://appassets.androidplatform.net';
function androidOffer(reveal,modal,cancel){
 const bridge=globalThis.MandateRewards;
 const body=$('modal-content');
 const status=node('p','',bridge?
  'Watch a Google test ad to reveal the immediate effects of every available choice on this card. No purchase required.':
  'Test ads are unavailable on this device. You can still make your decision.');
 status.setAttribute('role','status');
 body.replaceChildren(node('div','kicker','ANDROID BETA · OPTIONAL'),node('h2','','Intelligence Briefing'),status);
 if(bridge){
  const watch=action('Watch test ad',()=>{
   watch.disabled=true;cancel.disabled=true;
   status.textContent='Loading test ad…';
   const finish=message=>{
    bridge.onmessage=null;cancel.disabled=false;
    modal.oncancel=null;
    if(message==='earned'){modal.close();reveal();return}
    status.textContent=message==='closed'?'Ad closed. Your decision is unchanged.':'No ad available. Continue playing or try again.';
    watch.disabled=false;cancel.focus();
   };
   modal.oncancel=e=>e.preventDefault();
   bridge.onmessage=event=>finish(event.data);
   try{bridge.postMessage('briefing')}catch{finish('unavailable')}
  });
  body.append(watch);
 }
 modal.showModal();cancel.focus();
}
// The browser demo never makes a network request. Only explicit completion
// reveals the current card. A dismissed offer leaves the decision untouched.
function offerBriefing(){
 const current=state, card=state.card;
 const reveal=()=>{
  if(current!==state||state.card!==card||state.ending||state.briefing)return;
  state.briefingsUsed=(state.briefingsUsed||0)+1;
  state.briefing=true;save();render();
 };
 if(!state.briefingsUsed){reveal();return}
 stopReading();
 const modal=$('modal'),cancel=$('close-modal');
 cancel.textContent='Return without briefing';
 cancel.onclick=()=>modal.close();
 if(androidGame)return androidOffer(reveal,modal,cancel);
 $('modal-content').replaceChildren(node('div','kicker','OPTIONAL · REWARDED AD DEMO'),
  node('h2','','Intelligence Briefing'),
  node('p','','Complete the demo to see net changes and immediate endings. No real ad will play. You can continue without it.'),
  action('Complete demo and reveal effects',()=>{modal.close();reveal()}));
 modal.showModal();cancel.focus();
}
function renderScene(){if(state.card==='drive-12'&&!state.house?.car)save();renderStats();const event=BY_ID[state.card];$('term').textContent=String(2147+Math.floor(state.month/12));$('date').textContent=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'][state.month%12]+' · '+(2147+Math.floor(state.month/12));$('tenure').textContent='IN OFFICE · '+(state.month-state.termStart)+' MONTHS';
const scene=$('scene');scene.replaceChildren();
if(state.transmission)return renderTransmission(scene);
const clue=activeClue();
if(clue>=0)return renderClue(scene,clue);
archivePrompt(scene);
if(state.ending||state.inauguration)return renderMoment(scene);
const report=dispatches[event.id];
scene.append(report?crisisScene(event):portrait(event));
const card=node('div',report?'card emergency':'card');
card.append(node('div','kicker',report?'NATIONAL BULLETIN · '+report[0]:event.kind),node('h2','',event.title),node('p','',visitText(event)));scene.append(card);
if(state.lastEvent==='election'&&state.yearsWon)card.prepend(node('div','kicker',state.yearsWon<=3?'RE-ELECTED · HIGHER POLICY COSTS':'RE-ELECTED · NEW FOUR-YEAR TERM'));
if(event.id==='election')card.append(node('p','',state.flags.includes('limit-repealed')?'The amendment lets you stand again. Voters can still remove you.':'Public trust decides the vote.'));
if(event.id==='article-nine')card.append(node('p','','The judges need army backing. Taking control of state news will require even stronger support.'));
if(event.charter&&event.id!=='charter-transfer')card.append(node('p','unrest','THIRD TERM · '+(termLimited(state)?'Three-term limit in force':'Term limits repealed')));
if(state.stats.stability<35&&event.id!=='save-stability'){
 const urgent=state.stats.stability<=20;
 card.append(node('p','unrest',urgent?'Riots have reached the capital. Further unrest could force you out.':'Unions are calling for strikes. Crowds are gathering outside parliament.'));
}

if(state.phase==='result'){advance();return}
const options=node('div','options');event.choices.forEach((choice,index)=>{const reason=blockedReason(state,choice);
const b=node('button','choice',choice.text);
if(reason){
 b.disabled=true;
 b.append(node('small','', ' · '+reason));
}else b.addEventListener('click',()=>makeChoice(index));
options.append(b);
if(state.briefing&&!reason){
 const p=node('div','effects');
 const report=forecast(event,choice);
 p.innerHTML=effectsString(report.effects);
 if(report.fatal)p.append(node('strong',report.fatal===10?'':'negative',' · END OF PRESIDENCY — '+scenes[report.fatal][0]));
 else if(report.risk)p.append(node('strong','negative',' · COUP RISK'));
 else if(choice.election)p.append(node('strong','positive',' · RE-ELECTED'));
 else if(event.id==='warning'&&index===2)p.append(node('strong','negative',' · ASSASSINATION RISK'));
 else if(Object.values(report.stats).some(v=>v<35))p.append(node('strong','',' · RECOVERY NEEDED'));
 options.append(p);
}
});
if(!state.briefing&&event.choices.filter(c=>!blockedReason(state,c)).length>1){
 const label=state.briefingsUsed?(androidGame?'INTELLIGENCE BRIEFING · OPTIONAL TEST AD':'INTELLIGENCE BRIEFING · OPTIONAL AD DEMO'):'INTELLIGENCE BRIEFING · FREE';
 options.append(action(label,offerBriefing,'briefing'));
}
scene.append(options)}
function checkPowerImbalance(s,random=Math.random){const a=s.stats;const weak=[a.economy,a.environment,a.stability,a.popularity].filter(v=>v<=25).length;if(a.military<100||!weak){s.coupPressure=0;return false} s.coupPressure=(s.coupPressure||0)+1;const risk=Math.min(.85,.12*weak+.10*(s.coupPressure-1));if(random()<risk)return true;if(s.coupPressure===1){s.nextOverride='ultimatum'}return false}
// Interrupt an already selected policy card without consuming its turn or re-rolling it.
function residence(){
  return state.house??={turn:0,met:{},visitAt:2+Math.floor(Math.random()*3),
    warningAt:Math.random()<.69?4+Math.floor(Math.random()*4):null};
}
function scheduleVisit(){
  const h=residence();
  h.turn++;
  if(state.stats.stability<35 && !h.warningAt && !h.banquet && !state.seen.includes('warning') && Math.random()<.18)h.warningAt=h.turn;
  let visit;
  if(h.banquet && h.turn>=h.banquet){
    h.banquet=null;
    if(h.protected)visit='safe';
    else {
      const ally=h.witness;
      if(ally && h.met[ally]===0)visit=ally+'-return';
      else {state.ending='Assassination at the state banquet. Director Varn’s warning went unanswered.';return}
    }
  }else if(h.hearing && h.turn>=h.hearing){
    h.hearing=null;visit='hearing';
  }else if(h.warningAt && h.turn>=h.warningAt){
    h.warningAt=null;visit='warning';
   }else if(h.mail?.length&&h.mail[0].due<=h.turn){
    visit=h.mail.shift().id;
  }else if(h.turn>=h.visitAt){
    const pool=staff.filter(([id])=>!(id in h.met));
    if(pool.length){
      const owner=pool[Math.floor(Math.random()*pool.length)][0];
      const options=[owner,...Object.values(BY_ID).filter(e=>e.owner===owner).map(e=>e.id)];
      const freshOptions=options.filter(key=>!state.pastVisits?.includes(key));
      const available=freshOptions.length?freshOptions:options;
      visit=available[Math.floor(Math.random()*available.length)];
    }
    h.visitAt=h.turn+4+Math.floor(Math.random()*4);
  }
  if(visit){h.resume=state.card;state.card=visit}
}
function recordVisit(id,index){
  const h=residence();
  if(id==='warning'){
    h.protected=index!==2;
    h.banquet=h.turn+2+Math.floor(Math.random()*3);
    const present=Object.keys(h.met);
    h.witness=present[Math.floor(Math.random()*present.length)];
  }else {
    const event=BY_ID[id];
    const owner=event.owner||id;
    if(!staff.some(([key])=>key===owner))return;
    state.pastVisits??=[];
    state.pastVisits.push(id);
    if(state.pastVisits.length>20)state.pastVisits.shift();
    if(owner==='drive'&&id!=='drive-12'&&!state.seen.includes('drive-12')){
      h.mail??=[];
      h.mail.push({id:'drive-12',due:h.turn+3});
    }
    if(id==='drive-12')prepareCar();
    h.met[owner]=event.owner?(event.trust===index?0:1):index;
    if(event.owner){
      h.replies??={};
      h.replies[owner]={decision:event.choices[index].text};
      h.mail??=[];
      if(id==='garden-0'&&index===0)h.mail.push({id:'rose',due:h.turn+3});
      if(id==='drive-12'){
        const {cause,rescue}=h.car;
        if(cause==='attack'){
          if(index!==2)return 'car-averted';
          if(rescue)return 'car-rescue';
          state.ending='Car bomb assassination on Parliament Avenue.';
          return;
        }
        const report=cause==='fault'?(index===2?'stall':'fault'):(index===2?null:'clear');
        if(report)h.mail.push({id:report,due:h.turn+2});
      }
    }
  }
}
function makeChoice(index){
 const before={...state.stats};
 resolveChoice(index);
 const next=BY_ID[state.card];
 cue(state.ending?'ending':(dispatches[next.id]||next.id.startsWith('save-'))?'alarm022':'decision');
 for(const line of $('status').children){
  const key=line.dataset.meter;
  const delta=state.stats[key]-before[key];
  if(!delta)continue;
  const up=delta>0;
  line.dataset.change=up?'up':'down';
  line.setAttribute('aria-label',line.getAttribute('aria-label')+(up?', increased':', decreased'));
  const mark=node('span','movement',up?'↑':'↓');
  mark.setAttribute('aria-hidden','true');
  line.append(mark);
  setTimeout(()=>mark.remove(),1900);
 }
}
function resolveChoice(index){const event=BY_ID[state.card],choice=event.choices[index];if(!choice||blockedReason(state,choice))return;
const log=state.runLog??={count:0,last:[],partial:true};
log.count++;
log.last=[...log.last.slice(-2),event.title+' — '+choice.text];
if(event.id.startsWith('aftermath-'))state.firstOrder=choice.text;
if(choice.flags?.includes('limit-delay'))state.charterReturn=state.month+12;
if(policyRound(event)&&!event.special&&!event.requires){
 state.recentPolicies=[...(state.recentPolicies||[]),event.id].slice(-8);
}
const report=forecast(event,choice);
const effects=report.effects;
const drains=policyRound(event)?Object.keys(symbols).filter(key=>affected(key,event)):[];
if(warRound(event))drains.push('military');
developments(event,choice,index);
showLoss=warRound(event);
if(showLoss){
 state.atWar=!choice.endsWar;

}
state.stats=report.stats;state.flags=[...new Set([...state.flags,...(choice.flags||[])])];state.seen=[...new Set([...state.seen,event.id])];if(!event.privateVisit){state.choicesMade++;rememberChoice(state,choice);if(policyRound(event))track(state,event,choice,index,BY_ID)}
respond(state,event,choice,index);
const visitNext=event.privateVisit?recordVisit(event.id,index):null;
if(['scandal','journalist'].includes(event.id)&&index===2&&!state.seen.includes('hearing')){
  const h=residence();h.hearing=h.turn+3;h.hearingSource=event.id;
}
if(choice.finale)state.ending=choice.finale+' · '+(2147+Math.floor(state.month/12));
state.lastEffects=effects;state.lastResult=choice.result||'Your decision has been recorded.';state.lastEvent=event.id;state.nextOverride=(event.id.startsWith('aftermath-')&&state.inherited?'inheritance':null)||visitNext||(choice.next==='first-days'?null:(choice.next||null));state.phase='result';state.briefing=false;
if(choice.election&&report.fatal!==4){state.electionsHeld=[...new Set([...(state.electionsHeld||[]),state.month])];if(report.fatal===6){state.ending='You lost the general election after '+(state.month-state.termStart)+' months in office. The voters chose a different future.'}else{state.yearsWon++;state.lastResult='You win another mandate. The country has chosen to trust you again.'}}
if(!state.ending&&(!choice.election||report.fatal===4)){if(report.fatal===12){
 state.ending='Foreign occupation by Veyra after '+(state.month-state.termStart)+' months in office.';
 if(choice.endsWar)state.record.awards.pop();
}else if(!report.fatal&&!event.privateVisit&&checkPowerImbalance(state))state.ending='Senior officers seized control in a military coup amid national crisis.';else if(report.fatal===1)state.ending='A coalition of senior officers seized control in a military coup after '+(state.month-state.termStart)+' months in office.';else if(report.fatal===2)state.ending='The economy collapsed. Mass demonstrations brought down your government after '+(state.month-state.termStart)+' months.';else if(report.fatal===3)state.ending='Environmental catastrophe made Valdoria increasingly uninhabitable. Your government could not survive the crisis.';else if(report.fatal===4)state.ending='A nationwide uprising forced your government to resign after '+(state.month-state.termStart)+' months.';else if(report.fatal===5)state.ending='Public support evaporated and your coalition withdrew its confidence after '+(state.month-state.termStart)+' months.'}
if(state.ending){
 const key=({12:'military',1:'military',2:'economy',3:'environment',5:'popularity'})[endingId(state.ending)];
 state.lossRecord={decision:choice.text,drain:drains.includes(key)&&state.stats[key]<=COLLAPSE_LIMIT?key:null};
 save();render()
}else advance()}
function advance(){if(state.ending){render();return}const prior=state.card;const next=state.nextOverride;state.phase='choice';state.briefing=false;state.lastEvent=prior;state.nextOverride=null;if(BY_ID[prior].privateVisit){
  // Keep the interrupted policy or ballot until the entire interview ends.
  if(next && BY_ID[next]?.privateVisit){state.card=next;save();render();return}
  if(['orlin-check','orlin-court'].includes(prior)){
   state.card='clock-demand';
  }else{state.card=state.house.resume;state.house.resume=null;}
  save();render();return;
}
const policy=policyRound(BY_ID[prior]);
if(policy && prior!=='summons')state.month+=3;
const elapsed=state.month-state.termStart;
if(next)state.deferredCard=next;
if(prior==='border'&&state.summoned){
 state.summoned=false;
 state.deferredCard='summons';
}
const voteDue=elapsed>=48*(state.yearsWon+1)&&prior!=='election';
const urgent=priority(state,voteDue);
if(urgent){
 state.card=urgent;save();render();return;
}
const deferred=state.deferredCard;
state.deferredCard=null;
if(voteDue&&deferred!=='summons'){
  state.afterElection=deferred||state.afterElection;
  state.card=termLimited(state)?'charter-transfer':'election';
}else{
  state.card=deferred||state.afterElection||charterNext(state)||chooseNext(state);
  state.afterElection=null;
}
if(policy&&!BY_ID[state.card].privateVisit&&!BY_ID[state.card].urgent&&!['election','summons'].includes(state.card)&&!dispatches[state.card]&&!BY_ID[state.card].review&&!warPolicy.has(state.card))scheduleVisit();
save();render()}
function beginPresidency(){
 state.response=null;state.deferredCard=null;state.flags=[];state.pending=[];state.choicesMade=0;state.seen=[];state.nextOverride=null;state.afterElection=null;state.house=null;
 state.briefingsUsed=0;
 state.runLog={count:0,last:[]};
 const previous=state.history.at(-1);
 if(previous?.ending){state.card='aftermath-'+endingId(previous.ending);return}
 if(state.inherited){state.card='inheritance';return}
 const pool=Object.values(BY_ID).filter(e=>standalone(e)&&e.id!==state.previousOpening);
 const available=freshPool(pool,state.recentPolicies);
 const policy=available[Math.floor(Math.random()*available.length)].id;
 const visits=Object.values(BY_ID).filter(e=>e.privateVisit&&(e.owner||staff.some(([id])=>id===e.id))&&e.id!==state.previousOpening);
 if(visits.length&&Math.random()<0.12){state.card=visits[Math.floor(Math.random()*visits.length)].id;residence().resume=policy;}
 else state.card=policy;
 state.previousOpening=state.card;
}
function succeed(){
 const recap=runSummary();
 const summary=presidentialLegacy();
 state.inherited=summary.file||null;
 state.record=null;state.firstOrder=null;state.lossRecord=null;state.flags=[];state.unlimitedLegacy=false;state.charterReturn=null;
 state.crises={};state.rapport=0;state.pact=false;state.summoned=false;state.invasion=false;state.atWar=false;state.house=null;state.history.push({start:state.termStart,end:state.month,ending:state.ending,recap,legacy:summary});state.month++;state.termStart=state.month;state.ending=null;state.coupPressure=0;state.phase='choice';state.briefing=false;state.nextOverride=null;state.stats={...INITIAL_STATS};state.inauguration=true;state.card='succession';state.seen=[];state.yearsWon=0;state.afterElection=null;save();render()}
function reset(){state=fresh();save();render()}
function showHome(){
 setCrisis(null);
 stopReading();
 $('app').hidden=true;
 $('home').hidden=false;
 $('resume').hidden=!hasSave;
 $('resume').textContent='Continue · '+(2147+Math.floor(state.month/12));
 window.scrollTo(0,0);
}
function enterGame(){
 audioSettings(prefs);
 $('home').hidden=true;
 $('app').hidden=false;
 render();
}
$('restart').onclick=()=>{showHome();$('resume').focus()};
$('resume').onclick=enterGame;
$('new').onclick=()=>{
 if(!hasSave){reset();enterGame();return}
 const modal=$('modal');
 const cancel=$('close-modal');
 cancel.textContent='Cancel';
 cancel.onclick=()=>modal.close();
 $('modal-content').replaceChildren(node('h2','','Start a new game?'),
   node('p','','This erases your current presidency and the entire Archive. Accessibility settings will stay the same.'),
   action('Erase history and start over',()=>{modal.close();reset();enterGame()}));
 modal.showModal();cancel.focus();
};
$('guide').onclick=()=>$('help').click();
const accessKey='valdoria-access-v1';
const settings=['large','contrast','levels','voice','music','effects','ambience'];
const speechAvailable=!!window.speechSynthesis&&!!window.SpeechSynthesisUtterance;
let prefs={};
try{prefs=JSON.parse(localStorage.getItem(accessKey))||{}}catch{}
delete prefs.still;
prefs.music??=true;
prefs.effects??=true;
prefs.ambience??=true;
let speaking=null;
function stopReading(){
 if(speaking){speaking=null;window.speechSynthesis.cancel();narration(false)}
 $('listen').textContent='Read Aloud';
 $('speech-status').textContent='';
}
function applySettings(){
 for(const key of settings){
  $(key).checked=!!prefs[key];
  document.body.classList.toggle(key,!!prefs[key]);
 }
 $('ambience').disabled=!prefs.effects;
 $('levels-text').hidden=!prefs.levels;
 $('listen').hidden=!prefs.voice||!speechAvailable;
 if(!prefs.voice)stopReading();
}
for(const key of settings)$(key).onchange=()=>{
 prefs[key]=$(key).checked;
 if(key==='effects'||key==='music'||key==='ambience'){
  audioSettings(prefs);
  if(key==='effects'&&prefs.effects)cue('decision');
 }
 applySettings();
 try{localStorage.setItem(accessKey,JSON.stringify(prefs))}
 catch{$('setting-status').textContent='Settings will last until this page is closed.'}
};
if(!speechAvailable){
 $('voice').disabled=true;
 $('voice-note').textContent='Read Aloud is unavailable in this browser. You can still use a screen reader.';
}
$('listen').onclick=()=>{
 if(speaking){stopReading();return}
 const text=[$('date').textContent,$('scene').innerText,$('levels-text').textContent&&Array.from($('levels-text').children,x=>x.textContent).join('. ')].join('. ');
 const utterance=new SpeechSynthesisUtterance(text);
 utterance.lang='en-US';
 speaking=utterance;narration(true);
 $('listen').textContent='Stop Reading';
 utterance.onend=()=>{if(speaking===utterance)stopReading()};
 utterance.onerror=()=>{if(speaking===utterance){stopReading();$('speech-status').textContent='Unable to read aloud. Check your device’s speech settings.'}};
 window.speechSynthesis.speak(utterance);
};
for(const button of document.querySelectorAll('[data-access]'))button.onclick=()=>{
 stopReading();$('access').showModal();$('access').scrollTop=0;
};
$('done').onclick=()=>$('access').close();
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  stopReading();
  if(hasSave&&!$('save-warning').hidden)save();
 }
});
function indicatorGuide(){
 const descriptions={
  economy:'The strength of the economy and the treasury. Collapse can bring down your government.',
  environment:'The health of the land, air and water. Ecological collapse ends your presidency.',
  military:'The strength and loyalty of the armed forces. Collapse during war means foreign occupation. In peacetime it means a coup. An all-powerful army can also seize control during a crisis.',
  popularity:'How much voters trust you. As support grows, each new promise wins over fewer voters. You need 49% to win each four-year election. If trust collapses, your coalition can remove you sooner.'
 };
 return Object.entries(METRICS).map(([key,label])=>{
  const row=node('div','guide-row');
  const icon=node('span','');
  icon.innerHTML='<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+metricIcons[key]+'</svg>';
  const copy=node('div','');
  copy.append(node('strong','',label),node('p','',descriptions[key]));
  row.append(icon,copy);
  return row;
 });
}
$('help').addEventListener('click',()=>{
 stopReading();
 $('modal-content').replaceChildren(node('h2','','How to Play'),
 node('p','','Stay in office as long as you can. A fuller icon means a higher level. Red warns you that a level is low.'),
 ...indicatorGuide(),
 node('p','','Each ending shapes the next president’s first decision. Open a sealed ending in the Archive for a hint. After each of the first ten oaths, you decide what goes into the National Archive. Preserve all ten originals and complete ten presidencies to hear a secret transmission. Unopened files return during later presidencies. You can also review them at any time under Archive → Clues without restarting.'),
 node('p','','Crossed swords mean war, a falling graph means recession, a radiation sign means contamination and a broken heart means scandal. A downward chevron means the crisis drains that indicator this round. Resolve it in follow-up decisions. Hard mode applies from the first term. If any indicator, including stability, falls to 15 or below, your presidency ends immediately. There are no automatic rescues.'),
 node('p','','Watch for strikes and riots. Severe unrest can trigger an uprising even if you are popular.'),
 node('p','','Article Nine limits presidents to three four-year terms. After two re-election wins, you can challenge it with military backing. Repeal lets you stand again. Elections continue. Policy decisions advance time by three months. Each re-election through the fourth term raises policy costs. Gains shrink slightly in terms two and three. Private visits take no time. People remember how you treat them.'),
 node('p','','Your first Intelligence Briefing each presidency is free. Later briefings use optional test ads on Android and an ad demo in the browser. They show net changes including stability, immediate endings and coup risk. Later story events can still surprise you. Progress saves in this browser.'));
 $('modal').scrollTop=0;
 $('close-modal').textContent='CONTINUE';$('close-modal').onclick=()=>{$('modal').close()};$('modal').showModal()});
applySettings();
audioSettings(prefs);
showHome();


if(androidGame){
 window.mandateBack=()=>{
  const dialog=document.querySelector('dialog[open]');
  if(dialog){dialog.close();return true}
  if(!$('app').hidden){showHome();return true}
  return false;
 };
 window.mandateAudio=active=>{
  if(!active)stopReading();
  document.dispatchEvent(new CustomEvent('mandate-audio',{detail:active}));
 };
}
