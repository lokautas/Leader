// Cards are registered before loading saves. Only scheduled follow-ups can draw them.
const pick=(text,effects,style,award)=>({text,effects,style,award});
const projects={
 rail:['The first through train','A child in the last carriage is holding a photograph of the old station. Her grandmother can finally visit the capital and get home before dark.','The rail corridor reopened'],
 schools:['The first graduating class','The first students you funded have finished their training. Six have already volunteered to teach in the mountain districts.','The scholarship programme graduated its first class'],
 hospital:['A beating heart','The hospital you funded has completed Valdoria’s first heart transplant. The patient wants to meet the night nurse who stayed beside him.','The national transplant programme opened'],
 solar:['A roof on every school','Your first solar roofs have produced enough surplus power to heat a clinic through winter. Three towns want to follow.','Schools began supplying clean power'],
 water:['The silver run','Salmon are spawning below the capital for the first time in a generation. The river crews have saved a seat for you on the survey boat.','Salmon returned to the capital'],
 farms:['A second harvest','During the driest summer on record, the experimental farms you backed harvested twice. Neighbouring countries are asking for seed.','Drought-resistant crops reached the provinces'],
 forest:['The green line','I walked along the old fire line yesterday. The trees your crews planted are taller than I am. The families want to return.','Families returned to the forest district']
};
const sponsors={
 Voss:['budget','an independent treasury board','a budget veto'],
 Ruden:['reserve','a veterans’ council','a seat on the national security committee'],
 Dorn:['schools','a rural teaching corps','control of the scholarship fund'],
 Fen:['rail','a public freight network','control of the transport authority'],
 Orne:['forest','a protected river corridor','an independent inspection office'],
 Solen:['power','a winter fuel reserve','control of the national grid'],
 Rey:['border','a permanent peace mission','authority to negotiate without the cabinet'],
 Meren:['hospital','a national nursing school','a separate health budget'],
 Varn:['audit','a civilian intelligence review','direct access to the cabinet']
};
const positions={
 budget:'+-00',creditors:'0+-','war-cost':'+0-',reserve:'+0-',veterans:'+0-',war:'+0-','first-days':'++--','general-power':'+-',schools:'++-',rail:'++-',bridge:'++-',forest:'+0-',water:'+0-',smoke:'++-',solar:'+0-',power:'-+0',load:'0++',border:'-++',trade:'++-',peace:'++-','peace-deal':'+-',hospital:'++-',night:'++-',security:'++-',audit:'+0-',harbour:'+0-'
};
const identity={audit:'RRM',journalist:'RRM',scandal:'RRM',border:'MDD',pact:'DDM',war:'MDD','peace-deal':'DM',trade:'DDP',peace:'DDM',reserve:'MMP',budget:'BPRM',schools:'RRP',hospital:'PPB',rail:'BRB',veterans:'PRB',solar:'RBB',farms:'BRP',water:'RRB',forest:'RPP',load:'PBD','general-power':'MR',security:'DMM',deadline:'DDM',truce:'DDM',storm:'PPB',silo:'PBM',night:'MPB',bridge:'RMB',power:'BDP'};
const titles={R:'The Reformer',P:'The People’s President',M:'The Strongman',D:'The Diplomat',B:'The Builder'};
const topics={budget:'the state budget',creditors:'the debt negotiations','war-cost':'wartime spending',reserve:'the army reserve',veterans:'veterans’ benefits',war:'the invasion','first-days':'your first cabinet meeting','general-power':'military procurement',bridge:'the bridge',smoke:'air pollution',power:'electricity supplies',load:'industrial power use',border:'the border patrol',trade:'access to foreign ports',peace:'the regional treaty','peace-deal':'the ceasefire',night:'night shifts',security:'national security',audit:'the audit',harbour:'the harbour',rail:'regional rail service',schools:'student scholarships',hospital:'hospital funding',solar:'solar power',water:'river cleanup',farms:'farm support',forest:'forest protection'};
let oldFiles;
export function register(book){
 oldFiles=new Map(Object.keys(topics).map(id=>[book[id].title,topics[id]]));
 function add(id,base,title,body,choices,kind='NATIONAL MILESTONE'){
  const {speaker,role}=book[base];
  book[id]={id,speaker,role,title,body,choices,kind,special:true};
 }
 for(const [id,[title,body,award]] of Object.entries(projects)){
  add('fruit-'+id,id,title,body,[
   pick('Expand the programme nationwide.',{economy:-6,popularity:12},'R',award+' nationwide'),
   pick('Honour the local team at a public ceremony.',{popularity:7,stability:4},'P',award),
   pick('Share the results with our neighbours.',{economy:6,popularity:3},'D',award)]);
  add('debt-'+id,id,'The second petition',{
   rail:'“The last evening train now stops two towns short. The night shift has started walking home along the tracks.”',
   schools:'“The students who missed out have brought their acceptance letters. Registration closes at noon.”',
   hospital:'“Three districts share one ambulance. Last night two of them called at once.”',
   solar:'“The school board has brought its winter heating bill and a new estimate for rooftop panels.”',
   water:'“The anglers have stopped selling their catch. They want the river tested before the market reopens.”',
   farms:'“The wells are running low again. Six villages want to share a new irrigation network.”',
   forest:'“The fire crews have drawn a line on this map. They need a cleared strip before the next dry season.”'
  }[id],[
   pick('Reopen the proposal with local oversight.',{economy:-7,popularity:8},'R','Twelve mayors secured a second hearing'),
   pick('Stand by the original decision.',{economy:5,popularity:-8},'B'),
   pick('Put the question to a public vote.',{stability:-5,popularity:4},'P')],'AN OLD DECISION');
 }
 for(const [name,[base,plan,ambition]] of Object.entries(sponsors)){
  add('request-'+name,base,'A second audience','“I have spent a year putting together a proposal for '+plan+'. The cabinet is split. Will you stand beside me when I present it?”',[
   pick('Sponsor the proposal in person.',{economy:-5,popularity:5},'P'),
   pick('Leave the decision to a public committee.',{stability:4},'R'),
   pick('Withdraw the proposal and freeze its budget.',{economy:6,popularity:-4},'B')],'PRIVATE PROPOSAL');
  add('ally-'+name,base,'A quiet endorsement','“You backed me when it counted. I have the votes for '+plan+'. Let me take it through parliament and I will stand beside you at the next election.”',[
   pick('Give the proposal your full backing.',{popularity:10,economy:-4},'P','Parliament approved '+plan),
   pick('Require independent oversight.',{popularity:5,stability:5},'R','Secured oversight of '+plan),
   pick('Ask for the endorsement alone.',{popularity:3},'P')],'CABINET ALLY');
  add('rival-'+name,base,'The resignation letter','“Twice I asked for your support. My colleagues now want me to challenge you. Give me '+ambition+' and this letter stays in my pocket.”',[
   pick('Accept the demand.',{stability:7,popularity:-5},'P'),
   pick('Offer a public hearing instead.',{economy:-4,stability:3},'R'),
   pick('Face the challenge in parliament.',{popularity:-8,stability:-6},'M')],'CABINET CHALLENGE');
 }
 add('boom-year','budget','Orders through spring','“Export orders are up for a third quarter. For once the treasury has a surplus. What shall we do with it?”',[
  pick('Build a reserve for the next downturn.',{economy:10},'B','A national reserve fund'),
  pick('Share the surplus with households.',{popularity:10},'P','A household dividend'),
  pick('Restore the northern wetlands.',{environment:12},'R','The northern wetlands were restored')]);
 add('honours','peace','A place at the table','“The regional assembly has chosen Valdoria to host its next summit. The delegates arrive on Monday.”',[
  pick('Host talks on trade.',{economy:8},'D','A regional trade summit'),
  pick('Invite students to address the assembly.',{popularity:8},'P','Students addressed the regional assembly'),
  pick('Seek a cross-border wildlife reserve.',{environment:8},'R','A joint conservation initiative')]);
 add('jubilee','schools','Lights on the river','“The capital turns six hundred this autumn. Every school has made a lantern. The children want to launch them together.”',[
  pick('Close the bridges for a national celebration.',{popularity:9,stability:4},'P','The festival of six hundred lights'),
  pick('Invite visiting artists and traders.',{economy:7,popularity:3},'B','A national arts festival')]);
 add('inheritance','budget','The outgoing president’s desk','',[
  pick('Keep the commitment and fund its next phase.',{economy:-5,popularity:8},'P'),
  pick('Order an independent review.',{stability:4,economy:-2},'R'),
  pick('Redirect the funds to the treasury.',{economy:6,popularity:-5},'B')],'TRANSFER OF POWER');
}
function record(s){return s.record??={people:{},styles:{},awards:[],projects:{},notes:{}}}
export function track(s,e,c,i,book){
 const r=record(s);
 function later(id,delay){if(!s.seen.includes(id)&&!s.pending.some(p=>p.id===id))s.pending.push({id,due:s.choicesMade+delay})}
 const style=c.style||identity[e.id]?.[i];
 if(style)r.styles[style]=(r.styles[style]||0)+1;
 if(c.award&&!r.awards.includes(c.award))r.awards.push(c.award);
 if(c.endsWar)r.awards.push('Peace on the northern frontier');
 if(c.pact)r.awards.push('A non-aggression pact with Veyra');
 if(c.resolve)r.awards.push({environment:'The river leak was contained',economy:'The recession ended',popularity:'The palace scandal was resolved'}[c.resolve]);
 if(e.id==='jubilee')s.jubileeHeld=true;
 if(e.id==='inheritance'){
  // A review leaves the original file open. Funding or cancellation settles it.
  if(i===1)r.reviewFile=s.inherited;
  if(i===0&&s.inherited)r.awards.push('Funded the inherited file — '+s.inherited);
  s.inherited=null;
 }
 const name=e.speaker.split(' ').pop();
 const stance=e.id.startsWith('request-')?'+0-'[i]:positions[e.id]?.[i];
 if(sponsors[name]&&stance&&stance!=='0'){
  const value=(r.people[name]||0)+(stance==='+'?1:-1);
  r.people[name]=value;
  if(!r.returning && !e.id.startsWith('request-')){
   r.returning=name;
   r.notes['request-'+name]={decision:c.text,topic:topics[e.id]||sponsors[name]?.[1]};
   later('request-'+name,4);
  }
  if(Math.abs(value)>=2){
   s.pending=s.pending.filter(p=>p.id!=='request-'+name);
   const id=(value>0?'ally-':'rival-')+name;
   r.notes[id]??={decision:c.text,topic:topics[e.id]||sponsors[name]?.[1]};
   later(id,2);
  }
 }
 if(/^(ally|rival)-/.test(e.id))r.people[name]=i===0?2:i===1?0:-2;
 if(projects[e.id]&&!r.projects[e.id]){
  const supported=e.id==='farms'?i===1:i===0||(['schools','rail','hospital'].includes(e.id)&&i===1);
  const id=(supported?'fruit-':'debt-')+e.id;
  r.projects[e.id]=id;
  r.notes[id]={decision:c.text,topic:topics[e.id]||sponsors[name]?.[1]};
  later(id,8);
 }
 if(!s.jubileeHeld&&s.choicesMade>=3&&!s.seen.includes('jubilee')&&Math.random()<.05)later('jubilee',2);
 if(s.stats.economy>=66&&!s.crises?.economy)later('boom-year',2);
 if((s.pact||s.rapport>=2)&&!s.atWar)later('honours',2);
}
export function textFor(s,e){
 if(e.id==='inheritance')return '“Your predecessor left this on my desk. ‘'+(oldFiles.get(s.inherited)||s.inherited)+'’ Shall I keep the funding in place?”';
 const note=s.record?.notes[e.id];
 if(note?.decision)return 'On '+note.topic+', you gave the order “'+note.decision+'” '+e.body;
 if(e.id.startsWith('debt-'))return 'The mayors want you to reconsider your decision on '+topics[e.id.slice(5)]+'. '+e.body;
 const score=s.record?.people[e.speaker.split(' ').pop()];
 if(positions[e.id]&&score)return (score>0?'A private note accompanies the proposal. “I know I can count on you.” ':'A copy has already gone to the opposition. ')+e.body;
}
export function legacy(s,book){
 const r=record(s), ranking=Object.entries(r.styles).sort((a,b)=>b[1]-a[1]);
 const title=!ranking.length?'A Brief Mandate':ranking[0][1]===ranking[1]?.[1]?'The Pragmatist':titles[ranking[0][0]];
 const people=Object.entries(r.people).filter(([,v])=>v).map(([k,v])=>k+(v>0?' backed you':' opposed you'));
 const pending=Object.values(r.projects).filter(id=>!s.seen.includes(id)).map(id=>r.notes[id]?.decision ? r.notes[id].topic+' — '+r.notes[id].decision : topics[id.slice(id.indexOf('-')+1)]);
 const file=r.reviewFile||pending[0]||s.inherited||null;
 return {title,file,lines:[...r.awards.slice(-4),people.join(' · '),pending.length?'Unfinished business — '+pending.join(', '):'',file?'Passed to the next cabinet — '+file:''].filter(Boolean)};
}
