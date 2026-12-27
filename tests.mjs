import assert from 'node:assert/strict';import {fresh,plan,finish,due,weekCount,checkWeekly,rollover,localDay} from './engine.js';let a=fresh(),b=fresh();assert(a.tasks.length>50);let p=plan(a,'Apartment reset',720,'High','');assert(p.reduce((n,t)=>n+t.min,0)<=720);assert(p.every((t,i)=>!i||p[i-1].phase<=t.phase));let q=plan(a,'Quick clean',25,'Medium','');assert(q.reduce((n,t)=>n+t.min,0)<=25);let daily=a.tasks.find(t=>t.days===1);assert(due(daily,a));finish(a,daily,60);assert(!due(daily,a));daily.done=new Date(Date.now()-86400000).toISOString();assert(due(daily,a));assert.equal(b.xp,0);assert.equal(weekCount(a),1);a.weeklyGoal=1;assert(checkWeekly(a));assert(!checkWeekly(a));assert.equal(plan(a,'Custom session',30,'High','',[daily.id])[0].id,daily.id);console.log('Core logic tests passed:',a.tasks.length,'seed tasks');
for(const m of ['Daily maintenance','Apartment reset','Deep clean','Quick clean','Low-energy day','By room']){let x=plan(fresh(),m,720,'High','Entire apartment');assert(new Set(x.map(t=>t.room)).size>1,m)}
assert(plan(fresh(),'Deep clean',720,'High','Bedroom').every(t=>t.room==='Bedroom'));console.log('Whole-apartment and room scope tests passed');
let guard=fresh();let task=guard.tasks.find(t=>t.days===1);let first=finish(guard,task);let before=JSON.stringify(guard);assert.equal(finish(guard,task),0);assert.equal(JSON.stringify(guard),before);for(const m of ['Apartment reset','Custom session'])assert(plan(guard,m,720,'High','',[task.id]).some(t=>t.id===task.id));task.done=new Date(Date.now()-86400000).toISOString();assert.equal(finish(guard,task),first);let repeat=guard.tasks.find(t=>t.days>=14);finish(guard,repeat);assert.equal(finish(guard,repeat),0);console.log('Duplicate task XP and planner exclusion tests passed');

let day=fresh();day.dayDate=new Date(2026,10,29,23,59).toISOString();day.xp=123;day.parking=[{id:"a",name:"test"}];assert(rollover(day,new Date(2026,10,30,0,0)));assert.equal(day.xp,123);assert.equal(day.parking.length,1);assert(!rollover(day,new Date(2026,10,30,1,0)));let disabled=day.tasks[0];disabled.enabled=false;assert(!plan(day,"Apartment reset",720,"High","").some(t=>t.id===disabled.id));console.log("Local midnight rollover and disabled task tests passed");
const {prioritizeSession}=await import('./engine.js');
for(const m of ['Daily maintenance','Apartment reset','Deep clean','Quick clean','Low-energy day','By room','Custom session']){const state=fresh(), ids=state.tasks.map(t=>t.id), base=plan(state,m,720,'High','Entire apartment',ids);const chosen=base.at(-1);assert(chosen,m);const byTask=plan(state,m,720,'High','Entire apartment',ids,{task:chosen.id});assert.equal(byTask[0].id,chosen.id,m);assert.equal(byTask.length,base.length,m);const byRoom=plan(state,m,720,'High','Entire apartment',ids,{room:chosen.room});assert.equal(byRoom[0].room,chosen.room,m);assert.equal(byRoom.length,base.length,m);if(!['Apartment reset','Deep clean','By room'].includes(m))assert.deepEqual(plan(state,m,1,'High','Entire apartment',ids,{task:chosen.id}),[],m)}
const active={queue:[{id:'done',room:'A'},{id:'one',room:'A'},{id:'two',room:'B'},{id:'three',room:'B'}],index:1,elapsed:12,started:123,completed:['done']};assert(prioritizeSession(active,'room','B',42));assert.deepEqual(active.queue.map(t=>t.id),['done','two','three','one']);assert.equal(active.queue[3].savedElapsed,42);assert.equal(active.elapsed,0);assert.equal(active.started,null);assert(prioritizeSession(active,'task','one',15));assert.equal(active.elapsed,42);assert.equal(active.queue[2].savedElapsed,15);assert.deepEqual(active.completed,['done']);console.log('Starting preferences for all modes and active queue reordering tests passed');

const wf=fresh();const seq=plan(wf,'Apartment reset',720,'High','');assert(seq.findIndex(t=>t.id==='4-1')<seq.findIndex(t=>t.id==='0-5'));assert(seq.findIndex(t=>t.id==='0-8')<seq.findIndex(t=>t.id==='0-5'));assert(seq.findIndex(t=>t.id==='0-5')<seq.findIndex(t=>t.id==='0-10'));assert(seq.every(t=>t.description&&!t.description.startsWith('Finish the named')));const {migrateWorkflow}=await import('./tasks.js');wf.tasks[0].enabled=false;wf.tasks[0].done='2026-01-01';wf.tasks[0].description='Finish the named surface or action only; put supplies away.';migrateWorkflow(wf);assert.equal(wf.tasks[0].enabled,false);assert.equal(wf.tasks[0].done,'2026-01-01');assert(!wf.tasks[0].description.startsWith('Finish the named'));console.log('Workflow order and migration tests passed');
// Living village markup and progress gating (no browser or account required).
{
 const {readFileSync}=await import('node:fs');const {runInNewContext}=await import('node:vm');const {landmarks}=await import('./tasks.js');const {festivals}=await import('./seasons.js');
 const source=readFileSync(new URL('./app.js',import.meta.url),'utf8');
 const fx=source.slice(source.indexOf('const chimneys='),source.indexOf('function wheelView('));
 const ctx={landmarks,s:{},villageCount:()=>0,festivalUpgrades:()=>[]};
 const effect=runInNewContext(fx+'\nvillageEffects',ctx);
 assert.equal((effect(festivals[0],()=>0).match(/scene-particle snow/g)||[]).length,66);
 assert(effect(festivals[4],()=>0).includes('scene-particle mote'));assert(!effect(festivals[0],()=>0).includes('chimney-effect'));
 assert.equal((effect(festivals[0],l=>l.goal).match(/chimney-effect/g)||[]).length,3);
 assert(landmarks.every(l=>l.x>0&&l.x<100&&l.y>0&&l.y<100));
 assert(source.includes("l.cat==='secret'&&count(l)<l.goal?'':"));
 console.log('New scene effects and landmark coordinates passed');
}

const {planDetails,durableSnapshot,stageTask,commitSession,resetBoard}=await import('./engine.js');
const state=fresh();for(const t of state.tasks.filter(t=>t.room==='Living room'))t.done=new Date().toISOString();
for(const effort of ['Low','Medium','High']){const r=planDetails(state,'Apartment reset',300,effort,'Entire apartment',[],{room:'Living room'});assert.equal(r.queue.length,61);assert.equal(r.estimate,509);assert.equal(r.queue[0].room,'Living room');}
const fallback=planDetails(state,'Quick clean',300,'Medium','Entire apartment',[],{room:'Living room'});assert(fallback.queue.length>0);assert(fallback.note);assert(fallback.queue.every(t=>t.room!=='Living room'));
state.tasks[0].enabled=false;assert.equal(planDetails(state,'Apartment reset',300,'Medium','Entire apartment').queue.length,60);
let sessionState=fresh();let a2={id:'test-session',mode:'Quick clean',queue:sessionState.tasks.slice(0,2),index:0,completed:[],records:{},worked:0};sessionState.session=a2;const initial=durableSnapshot(sessionState);stageTask(a2,40);assert.equal(durableSnapshot(sessionState),initial);assert.equal(commitSession(sessionState,a2),null);assert.equal(sessionState.xp,0);a2.index++;stageTask(a2,30);const result=commitSession(sessionState,a2);assert(result.xp>0);assert.equal(sessionState.history.filter(x=>x.kind==='task').length,2);assert.equal(commitSession(sessionState,a2),null);assert.equal(JSON.parse(durableSnapshot(sessionState)).session,null);
let a3={id:'repeat-session',mode:'Apartment reset',queue:a2.queue,index:0,completed:a2.completed,records:a2.records};const xpBefore=sessionState.xp;assert.equal(commitSession(sessionState,a3).xp,0);assert.equal(sessionState.xp,xpBefore);const historyBefore=sessionState.history.length;resetBoard(sessionState);assert.equal(sessionState.xp,0);assert.equal(sessionState.world.Christmas,0);assert.equal(sessionState.history.length,historyBefore);assert.equal(sessionState.tasks.length,61);console.log('Full reset, starting-room fallback, transactional rewards, cancellation persistence, duplicate XP and board reset tests passed');
const {defaultMicrosteps}=await import('./tasks.js');assert(fresh().tasks.every(t=>defaultMicrosteps(t)?.length>=3));
const entire=fresh();const all=planDetails(entire,'Apartment reset',300,'Medium','Entire apartment');const fullSession={id:'all-61',mode:all.mode,queue:all.queue,index:0,completed:[],records:{},worked:0};for(let i=0;i<fullSession.queue.length;i++){fullSession.index=i;stageTask(fullSession,10);assert.equal(entire.xp,0);}const fullResult=commitSession(entire,fullSession);assert.equal(fullResult.total,61);assert.equal(fullResult.credited,61);assert.equal(entire.history.filter(h=>h.kind==='task').length,61);assert(fullResult.xp>0);console.log('All 61 microstep checklists and complete full-reset transaction passed');

// User-set priorities select scarce time first, then preserve the workflow sequence.
const {taskPriority}=await import('./engine.js');
const priorityState=fresh();priorityState.tasks=[
 {id:'a',name:'Dust shelf',room:'Living room',min:5,days:1,difficulty:'easy',priority:'Low',weekday:''},
 {id:'b',name:'Wipe counter',room:'Kitchen',min:5,days:1,difficulty:'easy',priority:'High',weekday:''},
 {id:'c',name:'Clear desk',room:'Living room',min:5,days:1,difficulty:'easy',priority:'Normal',weekday:''}];
assert.equal(plan(priorityState,'Quick clean',5,'Medium','Entire apartment')[0].id,'b');
assert.deepEqual(plan(priorityState,'Quick clean',10,'Medium','Entire apartment').map(t=>t.id),['c','b']);
assert.equal(plan(priorityState,'Quick clean',5,'Medium','Entire apartment',[],{task:'a'})[0].id,'a');
assert.equal(plan(priorityState,'Apartment reset',5,'Medium','Entire apartment').length,3);
assert.equal(plan(priorityState,'Apartment reset',5,'Medium','Entire apartment',[],{fitTime:true})[0].id,'b');
priorityState.tasks[1].enabled=false;assert.equal(plan(priorityState,'Quick clean',5,'High','Entire apartment')[0].id,'c');priorityState.tasks[1].enabled=true;
priorityState.tasks[1].done=new Date().toISOString();assert.equal(plan(priorityState,'Quick clean',5,'High','Entire apartment')[0].id,'c');assert.equal(plan(priorityState,'Apartment reset',5,'High','Entire apartment',[],{fitTime:true})[0].id,'b');
priorityState.tasks[1].difficulty='hard';assert.equal(plan(priorityState,'Quick clean',5,'Low','Entire apartment')[0].id,'c');
assert.equal(taskPriority({id:'5-1',days:1}),'High');assert.equal(taskPriority({id:'5-1',days:1,priority:'Low'}),'Low');
assert.equal(taskPriority({id:'custom',days:7}),'Normal');
const timedReset=planDetails(fresh(),'Apartment reset',300,'Medium','Entire apartment',[],{fitTime:true});assert(timedReset.estimate<=300);assert(timedReset.queue.length<61);assert(timedReset.reset&&!timedReset.full);assert(timedReset.queue.every((t,i)=>!i||timedReset.queue[i-1].phase<=t.phase));assert.equal(planDetails(fresh(),'Apartment reset',300,'Medium','Entire apartment').queue.length,61);
console.log('Priority override, tight time budgets, scope, recurrence, effort and optional timed reset tests passed');

// Skipping is distinct from completing: no recurrence, quest, XP or history credit.
{
 const {skipTask,taskResolved}=await import('./engine.js');
 const state=fresh(), queue=structuredClone(state.tasks.slice(0,3));
 const session={id:'mixed-skip',mode:'Quick clean',queue,index:0,completed:[],skipped:[],records:{},worked:0};
 state.session=session; const initial=durableSnapshot(state);
 assert(skipTask(session));assert(taskResolved(session,queue[0].id));assert(!stageTask(session,50));assert(!skipTask(session));
 session.index=1;assert(stageTask(session,20));assert.equal(commitSession(state,session),null);assert.equal(durableSnapshot(state),initial);
 session.index=2;assert(skipTask(session));const result=commitSession(state,session);
 assert.equal(result.total,1);assert.equal(result.skipped,2);assert.equal(result.credited,1);assert(result.xp>0);
 assert.equal(state.history.filter(h=>h.kind==='task').length,1);assert.equal(state.tasks[0].done,'');assert.equal(state.tasks[2].done,'');assert.equal(state.history[0].skipped,2);assert.equal(commitSession(state,session),null);
 const empty=fresh();const all={id:'all-skipped',mode:'Quick clean',queue:empty.tasks.slice(0,1),index:0,completed:[],records:{}};assert(skipTask(all));assert.equal(commitSession(empty,all).xp,0);assert.equal(empty.history.length,0);assert.equal(empty.xp,0);
 const todo=fresh();todo.parking=[{id:'todo-1',done:false}];const t={id:'todo-task',todoId:'todo-1'};const ts={id:'skip-todo',queue:[t],index:0,completed:[],records:{}};skipTask(ts);commitSession(todo,ts);assert.equal(todo.parking[0].done,false);
 console.log('Skip, final-task skip, all-skipped session, no premature rewards and recurrence protection tests passed');
}

// Wheel dates, migration, independent festival records, tokens and no duplicate reward credit.
{
 const {festivalAt,nextFestival,festivals,villageCount,stageFestivalReward,collection,buyFestivalItem,festivalLedger,festivalUpgrades}=await import('./seasons.js');
 for(const f of festivals){const date=new Date(2027,f.date[0]-1,f.date[1],12);assert.equal(festivalAt(date).id,f.id);}
 assert.equal(festivalAt(new Date(2027,0,15)).id,'Yule');assert.equal(festivalAt(new Date(2027,11,20)).id,'Samhain');assert.equal(nextFestival(new Date(2027,0,15)).event.id,'Imbolc');
 const g=fresh();g.counts={'Christmas:laundry':3,'Botanical:laundry':2,'Yule:laundry':1,'Christmas:dishes':4,'Botanical:vacuum':3};g.xp=600;
 assert.equal(villageCount(g,'laundry'),6);assert.equal(villageCount(g,'secret'),1);assert.equal(g.xp,600);
 const winter=new Date(2027,0,2);assert.equal(stageFestivalReward(g,{credited:0},winter),null);assert.equal(festivalLedger(g).tokens,0);
 for(let i=0;i<5;i++)stageFestivalReward(g,{credited:4},winter,()=>.99);
 assert.deepEqual(collection(g,'Yule').found.sort(),[0,1,2,3,4]);assert.equal(festivalLedger(g).tokens,10);
 assert(!buyFestivalItem(g,'Ostara',winter));assert(buyFestivalItem(g,'Yule',winter));assert(!buyFestivalItem(g,'Yule',winter));assert.equal(festivalLedger(g).tokens,4);assert.equal(festivalUpgrades(g)[0].id,'Yule');
 stageFestivalReward(g,{credited:1},new Date(2027,2,21),()=>.99);assert.equal(collection(g,'Ostara').sessions,1);assert.equal(collection(g,'Yule').found.length,6);
 resetBoard(g);assert.equal(festivalLedger(g).tokens,0);assert.equal(collection(g,'Yule').found.length,0);assert.equal(g.tasks.length,61);
 const {skipTask}=await import("./engine.js");const tx=fresh();const session={id:'season-test',mode:'Quick clean',queue:tx.tasks.slice(0,2),index:0,completed:[],skipped:[],records:{}};
 stageTask(session,5);assert.equal(tx.festival,undefined);assert.equal(commitSession(tx,session),null);session.index=1;skipTask(session);const result=commitSession(tx,session);assert(result.festival);const snapshot=durableSnapshot(tx);assert.equal(commitSession(tx,session),null);assert.equal(durableSnapshot(tx),snapshot);
 console.log('Wheel calendar, preserved legacy progression, seasonal milestones, mystery pity, shop, upgrade and transactional festival tests passed');
}

assert.equal(fresh().settings.ambientSound,'Tavern','New settings default to the supplied tavern ambience');
console.log('V11.2 default ambient selection passed');
