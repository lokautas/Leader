// Article Nine applies to consecutive terms. Its fate is recorded per presidency.
export function registerCharter(book){
 function card(id,profile,title,body,choices){
  const {speaker,role}=book[profile];
  book[id]={id,speaker,role,title,body,kind:'CONSTITUTION · ARTICLE NINE',special:true,urgent:true,charter:true,choices};
 }
 function pick(text,effects,flag,backing=0){return {text,effects,flags:[flag],backing}}
 card('article-nine','election','The fourth signature',
  '“Your party sent us nomination papers for a fourth term. Article Nine allows three.” Moss places the unsigned form on your desk. “Should I send it back?”',[
   pick('Return it. I will leave after this term.',{popularity:10,stability:8},'limit-kept'),
   pick('Ask Parliament to repeal the term limit.',{popularity:-5,stability:-3},'limit-bill',60),
   pick('Fund the veterans’ pension arrears to secure army backing for the bill.',{economy:-10,military:16,popularity:-5,stability:-3},'limit-bill',44),
   pick('Postpone the decision for one year.',{stability:-4},'limit-delay')
 ]);
 card('charter-court','election','Two empty seats',
  'The amendment passed by one vote. The Court has suspended it until two vacancies are filled. A clerk slips you two acceptance letters. Both nominees have already signed a copy of the ruling.',[
   pick('Appoint both loyalists. End term limits.',{popularity:-10,stability:-7,military:6},'limit-repealed',60),
   pick('Publish the letters and withdraw the bill.',{popularity:8,stability:5,military:-5},'limit-kept')
 ]);
 card('charter-square','journalist','The names on the steps',
  'The new judges struck out Article Nine. Outside the Court, students read aloud the names of everyone who signed the petition against you. The state broadcaster is carrying it live.',[
   pick('Let the broadcast run. Meet the petitioners.',{popularity:9,stability:7,military:-7},'open-airwaves'),
   pick('Give the palace control of political broadcasts.',{popularity:-9,stability:-5,military:8},'palace-broadcasts',70),
   pick('Restore the limit and give up a fourth term.',{popularity:15,stability:10,military:-9},'limit-kept')
 ]);
 card('charter-studio','journalist','Nine seconds of silence',
  'Four anchors have resigned. Last night, the remaining presenter held up a blank sheet until the palace cut the feed. Tonight the whole staff plans to do it.',[
   pick('Return editorial control to the newsroom.',{popularity:10,stability:6,military:-6},'press-restored'),
   pick('Replace the staff with palace spokespeople.',{popularity:-8,stability:-6,military:6},'press-captured',70)
 ]);
 card('charter-observers','election','A seat at the count',
  '“You have the right to stand again. Now convince the country that you can still lose.” Moss puts a list of independent observers on your desk. “Will you let them watch the count?”',[
   pick('Fund observers in every district.',{economy:-8,popularity:13,stability:4},'open-count'),
   pick('Publish the results from each polling station.',{military:-5,popularity:9,stability:6},'public-count'),
   pick('Keep the count inside the ministry.',{popularity:-7,military:7},'closed-count')
 ]);
 card('charter-transfer','election','The final ballot',
  'Your third term ends today. For the first time in twelve years, your name is missing from the ballot. The hall is waiting for your farewell address.',[
   {text:'Hand over the presidential seal.',effects:{},finale:'Peaceful retirement after three terms'}
 ]);
}
export function eligible(s){
 return !s.unlimitedLegacy && s.yearsWon>=2 && s.month-s.termStart>=96;
}
export function termLimited(s){
 return eligible(s)&&(!s.flags.includes('limit-repealed')||s.flags.includes('limit-kept'));
}
export function charterNext(s){
 if(!eligible(s)||s.flags.includes('limit-kept')||s.yearsWon>2)return null;
 if(!s.seen.includes('article-nine'))return 'article-nine';
 if(s.flags.includes('limit-delay')&&!s.flags.includes('limit-bill')){
  return s.month>=s.charterReturn?'article-nine':null;
 }
 if(!s.seen.includes('charter-court'))return 'charter-court';
 if(!s.seen.includes('charter-square'))return 'charter-square';
 if(s.flags.includes('palace-broadcasts')&&!s.seen.includes('charter-studio'))return 'charter-studio';
 if(s.flags.includes('limit-repealed')&&!s.seen.includes('charter-observers'))return 'charter-observers';
 return null;
}
export function charterLegacy(s){
 const has=flag=>s.flags.includes(flag);
 if(has('limit-kept'))return has('limit-repealed')?'Restored the three-term limit':'Preserved the three-term limit';
 if(!has('limit-repealed'))return '';
 if(has('press-captured'))return 'Removed term limits and placed state news under palace control';
 if(has('press-restored'))return 'Removed term limits but restored editorial independence';
 return 'Appointed loyalist judges and abolished presidential term limits';
}

export function blockedReason(s,c){
 if(c.flags?.includes('limit-delay')&&(s.flags.includes('limit-delay')||s.month-s.termStart>=132))return 'No further postponement available.';
 if(c.backing && s.stats.military<c.backing){
  if(c.backing===44)return 'Too little army support even with pension funding.';
  if(c.backing===70)return 'The commanders refuse to seize the newsroom.';
  return 'Stronger military backing required.';
 }
 return '';
}
