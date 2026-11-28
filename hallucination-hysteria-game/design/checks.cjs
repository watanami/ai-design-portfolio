/* Run with node design/checks.cjs. No browser or production debug controls. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),R=require(root+'/rules.js'),C=require(root+'/charts.js');
let passed=0;function test(name,fn){fn();console.log('PASS '+name);passed++;}
test('Hit windows, harmless early presses and delayed event timestamps',()=>{
 assert.equal(R.change(50,'Perfect'),53);assert.equal(R.change(50,'Good'),52);assert.equal(R.change(50,'Miss'),44);assert.equal(R.change(50,'Miss',3),46);
 assert.equal(R.judge(.07),'Perfect');assert.equal(R.judge(.15),'Good');assert.equal(R.judge(.151),null);
 const n={side:'player',lane:0,beat:1};assert.equal(R.press([n],0,.4,60),undefined);assert.ok(!n.done);
 assert.equal(R.press([n],0,.85,60),n);assert.equal(R.eventTime(1.08,1000,1080),1);
 assert.equal(R.eventTime(1,Date.now(),1000),1);
 assert.equal(R.expire(n,1.191,60),'Miss');assert.equal(R.expire(n,2,60),null);
});
test('Every chart begins at beat1, has no decoys and no same-lane hold conflicts',()=>{
 for(let stage=1;stage<=3;stage++){
 const n=C.chart(stage).filter(n=>n.side==='player');assert.equal(n[0].beat,1);assert.ok(n.length>90);assert.ok(n.every(n=>!('ghost' in n)));
 for(const a of n)for(const b of n)if(b.beat>a.beat&&a.lane===b.lane)assert.ok(b.beat>a.beat+a.hold);
 console.log('Stage '+stage+': '+n.length+' player notes');
 }
});
test('Hard charts add modest beat-aligned notes without changing Normal',()=>{
 for(let stage=1;stage<=3;stage++){
 const normal=C.chart(stage).filter(n=>n.side==='player'),hard=C.chart(stage,'hard').filter(n=>n.side==='player');
 assert.ok(hard.length>normal.length);assert.ok(hard.length<normal.length*1.3);
 for(const n of normal)assert.ok(hard.some(h=>h.beat===n.beat&&h.lane===n.lane&&h.hold===n.hold));
 for(const n of hard){assert.equal(n.beat*2,Math.round(n.beat*2));for(const m of hard)if(m.beat>n.beat&&m.lane===n.lane)assert.ok(m.beat>n.beat+n.hold);}
 }
 assert.equal(R.judge(-.12),'Good');assert.equal(R.judge(.12),'Good');assert.equal(R.timingHint(.25),'TOO LATE');
});
test('Stage3 reduces rapid notes and holds without slowing music',()=>{const n=C.chart(3).filter(n=>n.side==='player');assert.ok(n.length<180);assert.ok(n.filter(n=>n.hold).length<=8);assert.equal(C.stages[2].bpm,115);});
test('Audio-clock charts settle before ending fade',()=>{
 C.stages.forEach((s,i)=>{for(const n of C.chart(i+1)){const t=(n.beat+n.hold)*60/s.bpm;assert.ok(t+.29<s.end-s.start-(i===2?2:0));}
 assert.ok(Math.abs(s.bars*4*60/s.bpm-(s.end-s.start))<.004);});
});
test('Off-window hints preserve scoring boundaries',()=>{
 assert.equal(R.timingHint(-.15),'');assert.equal(R.timingHint(.15),'');
 assert.equal(R.timingHint(-.151),'TOO EARLY');assert.equal(R.timingHint(.4),'TOO LATE');assert.equal(R.timingHint(.401),'');
 assert.equal(R.direction(-.1),'EARLY');assert.equal(R.direction(.1),'LATE');
 assert.equal(R.fresh().perfect,0);assert.equal(R.fresh().good,0);
});
test('Hold release tolerance and ending boundary',()=>{
 let n={beat:2,hold:2,holding:true};assert.equal(R.release(n,3.95,60),'Miss');assert.equal(R.release(n,5,60),null);
 n={beat:2,hold:2,holding:true};assert.equal(R.release(n,3.96,60),'Hold');
 assert.equal(R.ending(50),'Lost Ending');assert.equal(R.ending(51),'Clear Ending');
});
test('Original three Normal/Hard charts and audio windows match the saved baseline',()=>{
 const baseline=JSON.parse(fs.readFileSync(__dirname+'/original-charts.json'));
 for(let i=0;i<3;i++){
  for(const mode of ['normal','hard'])assert.deepEqual(C.chart(i+1,mode),baseline.charts[i][mode]);
  for(const key of ['bpm','start','end','bars','file'])assert.equal(C.stages[i][key],baseline.stages[i][key]);
  for(const mode of ['normal','hard'])for(const result of ['Perfect','Good','Miss','Hold'])assert.equal(R.points(result,C.stages[i],mode),R.points(result,i+1));
 }
});
test('Easy halves notes, keeps whole beats, reduces holds and penalties',()=>{
 C.stages.forEach((s,i)=>{
  const normal=C.chart(i+1).filter(n=>n.side==='player'),easy=C.chart(i+1,'easy').filter(n=>n.side==='player');
  assert.ok(Math.abs(easy.length-normal.length/2)<=1);assert.equal(easy[0].beat,1);
  assert.ok(easy.every(n=>Number.isInteger(n.beat)&&n.hold<=1));assert.ok(easy.filter(n=>n.hold).length<=normal.filter(n=>n.hold).length);
  assert.ok(R.points('Miss',s,'easy')>R.points('Miss',s,'normal'));
  for(const n of easy)for(const m of easy)if(m.beat>n.beat&&m.lane===n.lane)assert.ok(m.beat>n.beat+n.hold);
 });
});
test('Prologue metadata defines music, story and route into the street',()=>{
 const s=C.stages[C.firstStage-1];assert.equal(s.id,'studio-night');assert.equal(s.next,1);assert.equal(s.countdown,4);assert.equal(s.story.length,3);assert.equal(s.outro.length,3);assert.equal(s.bpm,90);assert.equal(s.start,24.03);
 assert.deepEqual(C.order,[4,1,2,3,5,6]);for(const i of C.order)assert.ok(C.stages[i-1].art&&C.stages[i-1].sceneCue&&Array.isArray(C.stages[i-1].mechanics));
});
const elements=new Map(),events={},windowEvents={},sources=[],oscillators=[];
function el(id){if(!elements.has(id))elements.set(id,{id,value:id==='volume'?'55':id==='offset'?'0':id==='player-name'?'Walker':'',checked:false,hidden:false,disabled:false,textContent:'',innerHTML:'credits',dataset:{},style:{},classList:{add(){},remove(){},toggle(){}},focus(){},scrollIntoView(){},addEventListener(){}});return elements.get(id);}
const painter=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
painter.createRadialGradient=painter.createLinearGradient=()=>({addColorStop(){}});el('stage').getContext=()=>painter;const pads=[0,1,2,3].map(i=>({...el('pad'+i),dataset:{lane:String(i)}}));
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
function audioNode(){return {gain:param(),frequency:param(),connect(){},disconnect(){},start(...a){this.started=a;},stop(){this.stopped=true;}};}
class Audio{
 constructor(){this.currentTime=0;this.outputLatency=.04;this.state='running';this.destination={};}
 createDynamicsCompressor(){return {...audioNode(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()};}
 createGain(){return audioNode();}createBiquadFilter(){return audioNode();}
 createOscillator(){const n=audioNode();oscillators.push(n);return n;}
 createBufferSource(){const n=audioNode();sources.push(n);return n;}
 async decodeAudioData(){return {duration:240};}async resume(){this.state='running';}async suspend(){this.state='suspended';}
}
const context={console,Image:class{complete=false;naturalWidth=0;},performance:{now:()=>1000},AudioContext:Audio,requestAnimationFrame(){},matchMedia:()=>({matches:false}),fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}),document:{
 createElement:()=>({width:960,height:540,getContext:()=>painter}),hidden:false,hasFocus:()=>true,getElementById:el,
 querySelector:s=>s.includes('data-lane')?pads[Number(s.match(/"(\d)"/)[1])]:el('music-credits'),
 querySelectorAll:()=>pads,addEventListener:(n,f)=>events[n]=f
}};
context.window=context;context.addEventListener=(n,f)=>windowEvents[n]=f;
vm.createContext(context);
for(const f of ['rules.js','charts.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),context);
let app=fs.readFileSync(root+'/app.js','utf8').replace('ready();requestAnimationFrame(tick);',`window.check={unlock,openStory,startStage,press,release,tick,pause,resume,restart,finish,credits,ready,
 get scored(){return scoredFeedback},get hints(){return laneHints},get scene(){return sceneStage},get state(){return state}, get run(){return run}, get notes(){return notes},get ctx(){return ctx},get epoch(){return epoch},get buffer(){return buffer},get action(){return mainAction},
 time(t){ctx.currentTime=epoch+latency()+Number($('offset').value)/1000+t},now};ready();`);
vm.runInContext(app,context);const a=context.check;
(async()=>{
 assert.equal(a.ctx,null);assert.equal(el('message-title').textContent+' '+el('message-text').textContent,'One more change. 11:58 p.m. A project you cannot put down. Keep the beat through the night.');await a.action();assert.equal(a.state,'Story');for(let i=0;i<3;i++)await a.action();
 assert.equal(el('message-title').textContent,'Your arrows are on the right.');assert.equal(a.state,'Story');await a.action();assert.equal(a.epoch-a.ctx.currentTime,4);
 test('Instructions wait for readiness, then four-second countdown, default Walker',()=>{assert.equal(a.state,'Playing');assert.equal(a.run.stage,4);assert.equal(a.run.clarity,50);assert.equal(el('player-name').value,'Walker');});
 for(const mode of ['normal','hard']){
  el('difficulty').value=mode;
  for(const [offset,expected] of [[0,'PERFECT'],[-.12,'SLIGHTLY EARLY'],[.12,'SLIGHTLY LATE'],[-.25,'TOO EARLY'],[.25,'TOO LATE']]){
   await a.startStage(1);
   const n=a.notes.find(n=>n.side==='player'&&!n.hold);
   a.notes.forEach(note=>{if(note!==n)note.done=true;});
   a.time(n.beat*60/91+offset);a.press(n.lane,'feedback-test');a.release('feedback-test');a.tick();
   assert.equal(el('near-feedback').hidden,false);
   if(expected.startsWith('TOO ')){assert.equal(a.hints[n.lane].text,expected);assert.equal(a.scored,null);}else assert.ok(el('near-feedback').textContent.includes(expected),mode+': '+expected);
  }
  await a.startStage(1);
  const n=a.notes.find(n=>n.side==='player');a.time(n.beat*60/91+.3);a.tick();
  assert.ok(el('near-feedback').textContent.includes('MISS'));
 }

 await a.startStage(1);const scoredNote=a.notes.find(n=>n.side==='player');a.time(scoredNote.beat*60/91);a.press(scoredNote.lane,'scored');a.release('scored');
 test('Extra early press preserves scored Perfect, combo and clarity',()=>{
  const saved={...a.scored},combo=a.run.combo,clarity=a.run.clarity,n=a.notes.find(n=>n.side==='player'&&!n.done&&!n.hold);
  a.time(n.beat*60/91-.25);a.press(n.lane,'extra');a.release('extra');
  assert.deepEqual({...a.scored},saved);assert.equal(a.run.combo,combo);assert.equal(a.run.clarity,clarity);assert.equal(a.hints[n.lane].text,'TOO EARLY');
 });

 test('Extra late press preserves scored banner and top-bar Pause is visible',()=>{
  const saved={...a.scored},combo=a.run.combo,clarity=a.run.clarity;
  a.time(scoredNote.beat*60/91+.25);a.press(scoredNote.lane,'extra-late');a.release('extra-late');
  assert.deepEqual({...a.scored},saved);assert.equal(a.run.combo,combo);assert.equal(a.run.clarity,clarity);assert.equal(a.hints[scoredNote.lane].text,'TOO LATE');assert.equal(el('pause-top').hidden,false);
 });
 el('difficulty').value='normal';
 test('Normal and Hard render Perfect, early/late hits, off-window hints and misses',()=>{});
 for(const offset of [0,.12]){
  await a.startStage(1);
  const heads=a.notes.filter(n=>n.side==='player'&&!n.hold);
  for(let lane=0;lane<4;lane++){
   const n=heads.find(n=>n.lane===lane),before=oscillators.length,hits=a.run.hits;
   a.time(n.beat*60/91+offset);a.press(lane,'sound-test');a.release('sound-test');
   assert.equal(a.run.hits,hits+1);assert.equal(oscillators.length,before+1);
   assert.equal(oscillators.at(-1).type,'sine');assert.ok(oscillators.at(-1).started);
  }
 }
 test('Every lane including Left triggers a soft tone on Perfect and Good',()=>{});
 await a.startStage(1);
 const tail=a.notes.filter(n=>n.side==='player'&&!n.ghost).slice(-2);
 a.notes.forEach(n=>{if(!tail.includes(n))n.done=true;});a.run.clarity=58;
 for(const n of tail){a.time(n.beat*60/91);a.press(n.lane,'test');a.release('test');}
 a.time(C.stages[0].end-C.stages[0].start+.01);a.tick();
 test('58 + two Perfect =64; story waits for explicit next',()=>{assert.equal(a.run.clarity,64);assert.equal(a.state,'Story');a.ctx.currentTime+=100;a.tick();assert.equal(a.run.stage,1);assert.equal(a.state,'Story');});
 assert.equal(el('message-title').textContent,'Chapter 1 · The street — complete');await a.action();assert.equal(el('message-title').textContent,'Did you pass this stop already?');for(let i=0;i<3;i++)await a.action();assert.equal(a.run.stage,2);assert.equal(a.run.clarity,50);assert.equal(a.epoch-a.ctx.currentTime,3);
 a.time(5);const before=a.now(),audioSource=sources.at(-1);a.pause();
 test('Pause suspends the same audio source/clock',()=>{assert.equal(a.ctx.state,'suspended');assert.equal(a.state,'Paused');assert.equal(a.now(),before);assert.ok(!audioSource.stopped);});
 await a.resume();assert.equal(a.now(),before);
 context.document.hidden=true;events.visibilitychange();
 test('Hidden tab pauses; visibility alone never resumes',()=>{assert.equal(a.state,'Paused');context.document.hidden=false;events.visibilitychange();assert.equal(a.state,'Paused');});
 await a.resume();await a.startStage(3);a.run.clarity=4;
 const first=a.notes.find(n=>n.side==='player');a.time(first.beat*60/115+.30);a.tick();
 assert.equal(a.state,'Stage Failed');assert.equal(a.notes.length,0);a.ctx.currentTime+=60;a.tick();assert.equal(a.state,'Stage Failed');await a.action();
 test('Failure waits indefinitely; explicit restart retries Stage3 at50',()=>{assert.equal(a.run.stage,3);assert.equal(a.run.clarity,50);assert.equal(a.state,'Playing');});

 await a.startStage(4);const hold=a.notes.find(n=>n.side==='player'&&n.hold);a.time(hold.beat*60/90);a.press(hold.lane,'hold');const heldBefore={clarity:a.run.clarity,combo:a.run.combo,sound:oscillators.length,banner:{...a.scored}};a.time((hold.beat+hold.hold)*60/90);a.release('hold');
 test('Completed hold awards two clarity, HELD cue and sound without replacing banner',()=>{assert.equal(a.run.clarity,heldBefore.clarity+2);assert.equal(a.run.combo,heldBefore.combo);assert.equal(oscillators.length,heldBefore.sound+1);assert.equal(a.hints[hold.lane].text,'HELD');assert.deepEqual({...a.scored},heldBefore.banner);});
 for(const mode of ['easy','normal','hard']){
  el('difficulty').value=mode;await a.startStage(4);
  const actions=[];a.notes.filter(n=>n.side==='player').forEach(n=>{actions.push({t:n.beat*60/90,n,down:true},{t:(n.beat+(n.hold||.01))*60/90,n,down:false});});
  actions.sort((x,y)=>x.t-y.t);for(const e of actions){a.time(e.t);if(e.down)a.press(e.n.lane,'pro'+e.n.lane);else a.release('pro'+e.n.lane);a.tick();}
  assert.equal(a.run.misses,0);
  a.time(64.01);a.tick();assert.equal(el('message-title').textContent,'Prologue · The studio — complete');await a.action();assert.equal(a.scene,1);assert.equal(el('message-title').textContent,'Did you save?');for(let i=0;i<3;i++)await a.action();assert.equal(a.run.stage,1);assert.equal(a.state,'Playing');
 }
 el('difficulty').value='normal';
 test('Prologue finishes in every difficulty and transitions directly into the street',()=>{});
 // Complete a whole chart with heads and tails at their exact times.
 for(let stage=1;stage<=3;stage++){
  await a.startStage(stage);
  const actions=[];
  a.notes.filter(n=>n.side==='player'&&!n.ghost).forEach(n=>{actions.push({t:n.beat*60/C.stages[stage-1].bpm,n,down:true});actions.push({t:(n.beat+(n.hold||.01))*60/C.stages[stage-1].bpm,n,down:false});});
  actions.sort((x,y)=>x.t-y.t);
  for(const e of actions){a.time(e.t);if(e.down)a.press(e.n.lane,'lane'+e.n.lane);else a.release('lane'+e.n.lane);a.tick();}
  a.time(C.stages[stage-1].end-C.stages[stage-1].start+.01);a.tick();await new Promise(setImmediate);
  assert.equal(a.state,stage===3?'Clear Ending':'Story');
 }
 test('Full synthetic runs: all three real charts can complete, holds included',()=>assert.equal(a.run.misses,0));
 for(let i=0;i<3;i++)await a.action();
 test('Home Clear bridge opens the dream story',()=>{assert.equal(a.state,'Story');assert.equal(a.scene,5);});a.ready();
 await a.openStory(2);assert.equal(a.state,'Story');a.pause();await a.resume();assert.equal(a.state,'Story');assert.equal(el('message-title').textContent,'Did you pass this stop already?');a.credits();a.ready();
 test('Story pause/resume and cancellation stop looping music',()=>assert.ok(sources.every(s=>s.stopped)));
 await a.startStage(3);a.run.clarity=50;await a.finish();assert.equal(a.state,'Lost Ending');a.ctx.currentTime+=5.1;a.tick();for(let i=0;i<3;i++)a.action();
 test('Lost at50 -> street -> Start Again -> Ready works',()=>{assert.equal(a.state,'Ready');assert.equal(a.buffer,null);assert.equal(el('start-stage').value,'1');assert.equal(a.scene,1);});
 // Complete all charts again, leaving final clarity below the Clear threshold.
 for(let stage=1;stage<=3;stage++){
  await a.startStage(stage);
  const player=a.notes.filter(n=>n.side==='player'),skip=new Set(stage===3?player.slice(-14):[]);
  const actions=[];
  for(const n of player)if(!skip.has(n)){actions.push({t:n.beat*60/C.stages[stage-1].bpm,n,down:true});actions.push({t:(n.beat+(n.hold||.01))*60/C.stages[stage-1].bpm,n,down:false});}
  actions.sort((x,y)=>x.t-y.t);
  for(const e of actions){a.time(e.t);if(e.down)a.press(e.n.lane,'lost'+e.n.lane);else a.release('lost'+e.n.lane);a.tick();}
  a.time(C.stages[stage-1].end-C.stages[stage-1].start+.01);a.tick();await new Promise(setImmediate);
  if(stage<3){assert.equal(el('message-title').textContent,'Chapter '+stage+' · '+C.stages[stage-1].name+' — complete');assert.ok(el('message-text').textContent.includes('Best combo'));await a.action();}
 }
 test('Full three-stage Lost run with results and unchanged penalties',()=>{assert.equal(a.state,'Lost Ending');assert.equal(a.run.clarity,44);assert.equal(a.run.misses,14);});

 for(const stage of [5,6])for(const mode of ['easy','normal','hard']){
  el('difficulty').value=mode;await a.startStage(stage);const cfg=C.stages[stage-1],actions=[];
  a.notes.filter(n=>n.side==='player').forEach(n=>actions.push({t:n.beat*60/cfg.bpm,n,down:true},{t:(n.beat+(n.hold||.01))*60/cfg.bpm,n,down:false}));
  actions.sort((x,y)=>x.t-y.t);for(const e of actions){a.time(e.t);if(e.down)a.press(e.n.lane,'new'+e.n.lane);else a.release('new'+e.n.lane);a.tick();}
  assert.equal(a.run.misses,0);a.time(cfg.end-cfg.start+.01);a.tick();await new Promise(setImmediate);assert.equal(a.state,stage===5?'Story':'Clear Ending');
  if(stage===6){assert.equal(el('message-title').textContent,'Your room.');for(let i=0;i<3;i++)await a.action();assert.equal(a.state,'Ready');assert.equal(el('start-stage').value,'4');}
 }
 test('Dream and daylight complete on Easy, Normal and Hard; Rest returns to prologue',()=>{});
 test('Unison notes pair at the same beat without duplicate player heads',()=>{
  for(const mode of ['easy','normal','hard']){
   const notes=C.chart(6,mode),player=notes.filter(n=>n.side==='player');
   assert.ok(player.some(n=>n.unison));assert.ok(player.filter(n=>n.beat>=104).every(n=>n.unison));
   assert.equal(new Set(player.map(n=>n.beat+':'+n.lane)).size,player.length);
   for(const n of player.filter(n=>n.unison))assert.equal(notes.filter(c=>c.side==='caller'&&c.beat===n.beat&&c.lane===n.lane).length,1);
  }
 });
 await a.startStage(6);a.run.clarity=50;await a.finish();assert.equal(el('message-title').textContent,'You keep looking.');a.time(70);a.tick();await new Promise(setImmediate);for(let i=0;i<3;i++)await a.action();
 test('Final Lost loops explicitly to the prologue, not the street',()=>{assert.equal(a.state,'Ready');assert.equal(el('start-stage').value,'4');});
 console.log(passed+' checks passed. Audio is mocked: this proves logic/scheduling, not audibility or physical latency.');
})().catch(e=>{console.error(e);process.exitCode=1;});
