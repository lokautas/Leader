// The same IDs identify the end scene, its sealed clue and the next cabinet's first file.
const files={
 1:['A powerful army has ambitions of its own.','reserve','The generals’ chairs',
 'The officers who took the palace have returned the keys. Three of them are already seated at the cabinet table. They expect to stay.',
 ['Send them back to barracks.',{military:-12,popularity:9}],
 ['Keep them as advisers without votes.',{military:6,stability:-5}],
 ['Give the generals three ministries.',{military:13,popularity:-12}]],
 2:['Watch the treasury when the banks stop lending.','budget','The first withdrawal',
 'A pensioner has slept outside the central bank for six nights. If you open the doors today, there is enough cash for one customer in three.',
 ['Pay the smallest accounts first.',{economy:-10,popularity:11}],
 ['Open on a strict daily limit.',{economy:8,popularity:-6}],
 ['Ask the army to release its payroll reserve.',{military:-10,stability:9}]],
 3:['The last clean intake is worth more than a full treasury.','water','The river marks',
 'The families who fled the poisoned valley have painted a white line on every abandoned door. They want independent water tests before they return.',
 ['Fund a laboratory in the valley.',{economy:-11,environment:14}],
 ['House the families in army quarters.',{military:-9,popularity:8}],
 ['Reopen the mills before the tests.',{economy:12,environment:-13}]],
 4:['Listen to the square even when the polls look good.','journalist','The last barricade',
 'The crowd that drove your predecessor out has cleared every street except the one leading to Parliament. Its delegates want a seat inside.',
 ['Invite the delegates to draft a charter.',{stability:10,military:-8}],
 ['Pay the strike fund from the treasury.',{economy:-12,popularity:10}],
 ['Order the square cleared.',{military:9,stability:-13}]],
 5:['Your coalition can abandon you between elections.','election','A majority of one',
 'The last coalition fell apart on live television. The one independent who can give you a majority wants the health budget protected for four years.',
 ['Sign the guarantee.',{economy:-10,popularity:11}],
 ['Govern bill by bill.',{economy:7,stability:-9}],
 ['Offer the independent a ministry.',{stability:12,popularity:-8}]],
 6:['A full term ends with a verdict from the districts.','election','The losing districts',
 'The first petition on your desk comes from the districts that voted against you. Their flood barriers were promised before the election.',
 ['Build the barriers as promised.',{economy:-11,environment:10,popularity:5}],
 ['Send army engineers for one season.',{military:-8,stability:7}],
 ['Redirect the money to your supporters.',{economy:6,popularity:-10}]],
 8:['Remember the warning before the state banquet.','security','An empty place',
 'The dining hall has been sealed since the assassination. Tonight the families of the palace staff will gather at its doors. They want the inquiry made public.',
 ['Publish the inquiry in full.',{military:-10,popularity:12}],
 ['Commission a civilian review.',{economy:-8,stability:8}],
 ['Keep the testimony sealed.',{military:8,popularity:-11}]],
 9:['A court order can decide who keeps the presidential seal.','journalist','The missing annex',
 'The clerk who delivered the impeachment papers has found an annex in a locked drawer. The names inside include two of your new ministers.',
 ['Release it and dismiss both ministers.',{stability:-9,popularity:12}],
 ['Pay for an independent inquiry.',{economy:-9,stability:7}],
 ['Return it to the locked drawer.',{stability:8,popularity:-12}]],
 10:['The ballot offers more than victory and defeat.','election','A living predecessor',
 'The former president is waiting outside with a paper visitor badge. Three provincial governors will sign the new budget if you give your predecessor a formal role.',
 ['Offer a seat on the budget council.',{economy:11,popularity:-8}],
 ['Invite a private briefing only.',{stability:6,economy:-5}],
 ['Thank them and appoint a new team.',{popularity:9,stability:-7}]],
 11:['When Leon asks for a replacement, consider what the old car carries.','security','The second motorcade',
 'Parliament Avenue has reopened after the bombing. The drivers ask to walk beside the families today. Security wants the road sealed for your motorcade.',
 ['Walk with the families.',{popularity:11,military:-8}],
 ['Fund a protected memorial route.',{economy:-9,stability:9}],
 ['Reserve the avenue for the motorcade.',{military:8,popularity:-10}]],
 12:['An army that falls during a war leaves the capital exposed.','war','The last checkpoint',
 'Veyra has withdrawn from Parliament Square. The last foreign checkpoint still controls the railway. A train carrying families home is waiting on the far side.',
 ['Pay for a monitored withdrawal.',{economy:-12,stability:11}],
 ['Send the army to reclaim the station.',{military:-10,popularity:12}],
 ['Let Veyra keep the checkpoint for trade access.',{economy:12,popularity:-13}]]
};
export const endings=Object.keys(files).map(Number);
export const hintFor=id=>files[id][0];
export function registerSuccession(book){
 for(const id of endings){
  const [,base,title,body,...choices]=files[id];
  const {speaker,role}=book[base];
  const key='aftermath-'+id;
  book[key]={id:key,speaker,role,title,body,kind:'THE FIRST HUNDRED DAYS',special:true,urgent:true,
   choices:choices.map(([text,effects])=>({text,effects}))};
 }
}
