// Run from the repository root with Node 24: node tests/storylines.mjs
import assert from 'node:assert/strict';
import {BY_ID,standalone,chooseNext,rememberChoice} from '../src/story.js';
import {register,track,legacy} from '../src/legacy.js';
import {registerCrisis,respond,priority} from '../src/crisis.js';
import {registerCharter,charterNext,termLimited} from '../src/charter.js';
registerCharter(BY_ID);
register(BY_ID);
registerCrisis(BY_ID);
const fresh=()=>({pending:[],seen:[],flags:[],choicesMade:1,crises:{},stats:{economy:50}});
for(const id of ['treasury','first-days','border','bridge'])assert(standalone(BY_ID[id]),id);
for(const id of ['opening','succession','ferry','keys','patrol','leak','strike-escalation',
 'general-power','general-audit','ultimatum','workers','checkout','ballots','uniforms',
 'weevils','furnaces','audit','security','election','armistice','charter-observers']){
 assert(!standalone(BY_ID[id]),id);
}
for(const [id,index,outcome] of [['first-days',2,'security'],['treasury',3,'audit'],
 ['treasury',1,'creditors'],['bridge',0,'ferry']]){
 const s=fresh(),choice=BY_ID[id].choices[index];
 s.flags=choice.flags;
 rememberChoice(s,choice);
 s.choicesMade+=2;
 assert.equal(chooseNext(s),outcome);
}
for(const first of [0,1]){
 const s=fresh();
 let id='war';
 while(id){
  assert(!s.seen.includes(id),'repeated '+id);
  s.seen.push(id);
  const event=BY_ID[id],index=({war:first,truce:2,'peace-deal':1})[id]??0;
  respond(s,event,event.choices[index],index);
  assert(!priority(s,true));
  id=priority(s,false);
 }
 assert.equal(s.seen.at(-1),'armistice');
 assert(BY_ID.armistice.choices.every(c=>c.endsWar));
}
const s=fresh();
const play=(id,i)=>track(s,BY_ID[id],BY_ID[id].choices[i],i,BY_ID);
play('jubilee',0);
assert(s.jubileeHeld);
s.seen=[];
s.pending=[{id:'jubilee',due:1},{id:'audit',due:1}];
assert.equal(chooseNext(s),'audit');
assert.equal(s.pending.length,0);
s.inherited='Repair the railway';
play('inheritance',1);
assert.equal(legacy(s,BY_ID).file,'Repair the railway');
for(const i of [0,2]){
 const next={...fresh(),inherited:'Repair the railway'};
 track(next,BY_ID.inheritance,BY_ID.inheritance.choices[i],i,BY_ID);
 assert.equal(legacy(next,BY_ID).file,null);
}
for(const broadcast of [0,1]){
 const president={...fresh(),yearsWon:2,termStart:0,month:96};
 function select(id,i){
  assert.equal(charterNext(president),id);
  president.flags.push(...BY_ID[id].choices[i].flags);
  president.seen.push(id);
 }
 select('article-nine',1);
 select('charter-court',0);
 select('charter-square',broadcast);
 if(broadcast)select('charter-studio',0);
 select('charter-observers',1);
 assert(!termLimited(president));
 assert.equal(charterNext(president),null);
}
console.log('Storyline regression checks passed');
