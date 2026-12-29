// Register before restoring a save so an interrupted emergency can resume.
const general='General Viktor Ruden', finance='Minister Elena Voss';
const pick=(text,effects)=>({text,effects});
export function registerCrisis(book){
 function add(id,speaker,kind,title,body,choices){
  book[id]={id,speaker,role:speaker===general?'CHIEF OF DEFENCE':speaker===finance?'MINISTER OF FINANCE':'EMERGENCY CABINET',kind,title,body,choices,special:true,urgent:true};
 }
 function rescue(key,speaker,title,body,a,costA,b,costB,refuse,id='save-'+key){
  add(id,speaker,'LAST CHANCE · '+(key==='popularity'?'PUBLIC TRUST':key.toUpperCase()),title,body,[
   pick(a,{[key]:20,...costA}),pick(b,{[key]:17,...costB}),pick(refuse,{[key]:-16})]);
 }
 rescue('military',general,'The barracks vote tonight','The garrison has gone unpaid for months. Its officers are meeting without me. If we leave now, they will choose your successor.',
 'Release the treasury reserve.',{economy:-8},'Cancel the palace restoration to pay them.',{popularity:-6},'Refuse payment and risk a coup.');
 rescue('military',general,'The last line','The capital has one regiment left. The railway can bring in reserves before dawn. Without them Veyra takes the city.',
 'Charter every available train.',{economy:-9},'Divert the civilian evacuation trains.',{popularity:-9},'Stand down and surrender the capital.','save-front');
 rescue('economy',finance,'One day of cash','The clearing house opens at six. If the banks cannot settle by then, wages across the country will stop.',
 'Sell the army fuel reserve.',{military:-7},'Freeze public pensions for a quarter.',{popularity:-17},'Let the banks default.');
 rescue('environment','Professor Livia Orne','The last clean intake','The capital draws its water from one remaining intake. A contaminated plume will reach it tonight.',
 'Buy mobile filtration plants.',{economy:-8},'Send the engineering corps.',{military:-7},'Leave the intake open and risk poisoning the city.');
 rescue('popularity','Director Niko Varn','The coalition walks out','Your partners have signed a joint resignation. They will tear it up if you make a public concession before the vote.',
 'Fund the relief bill.',{economy:-7},'Dismiss the defence minister.',{military:-6},'Call their bluff and lose the majority.');
 rescue('stability','Director Niko Varn','At the palace gates','The police line is breaking. Union delegates offer one last chance to call off the march.',
 'Guarantee overdue wages.',{economy:-8},'Recall the troops from the square.',{military:-6},'End the talks and let the gates fall.');
 add('front-rail',general,'WAR · MOBILISATION','One track north','The reinforcements are ready. A single rail line still crosses the river. Who gets the first train?',[
 pick('Send the reserve battalions.',{military:10,popularity:-6}),pick('Hire trucks for the troops and run the hospital train.',{economy:-9,military:5}),pick('Evacuate the towns first.',{popularity:9,military:-6})]);
 add('front-fuel',general,'WAR · SUPPLIES','The fuel convoy','The northern brigades have enough fuel for one more day. The depot outside the capital is holding winter stocks for the hospitals.',[
 pick('Buy fuel across the southern border.',{economy:-9,military:7}),pick('Requisition the hospital reserve.',{military:10,popularity:-9}),pick('Shorten the line and abandon the depot.',{military:-5,economy:6})]);
}
const fronts=['war','front-rail','front-fuel','war-cost','truce','peace-deal'];
export function respond(s,event,choice,index){
 const id=event.id;
 if(fronts.includes(id)){
  // Supersede old delayed orders, including orders carried over from 0.21.
  s.pending=s.pending.filter(p=>!fronts.includes(p.id));
  s.response=choice.endsWar?null:{
   war:index===1?'truce':'front-rail','front-rail':'front-fuel','front-fuel':'war-cost',
   'war-cost':s.seen.includes('truce')?'peace-deal':'truce',truce:'front-rail','peace-deal':'front-rail'
  }[id];
 }
 const key=event.starts||event.review;
 if(key){
  s.pending=s.pending.filter(p=>p.id!==key+'-resolve');
  if(s.crises[key])s.response=key+'-resolve';
 }
 if(id==='arrivals')s.response=['shelters','quay','convoy'][index];
}
export function priority(s,voteDue){
 const key=Object.keys(s.stats).filter(k=>s.stats[k]<=15).sort((a,b)=>s.stats[a]-s.stats[b])[0];
 if(key)return key==='military'&&s.atWar?'save-front':'save-'+key;
 if(voteDue)return;
 if(s.response){const id=s.response;s.response=null;return id}
}
