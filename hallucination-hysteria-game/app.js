/* Audio owns time; requestAnimationFrame only draws and observes it. */
(() => {
'use strict';
const R=HHRules, C=HHCharts, $=id=>document.getElementById(id);
const canvas=$('stage');let g=canvas.getContext('2d');
const sceneLayer=document.createElement('canvas');sceneLayer.width=960;sceneLayer.height=540;
const scenePen=sceneLayer.getContext('2d');let lastSceneFrame=-Infinity,lastSceneState='',viewWidth=960,lastLayout=-Infinity;

function text(id,value){const el=$(id),next=String(value);if(el.textContent!==next)el.textContent=next;}
const colors=['#B79AFF','#2EC4B6','#F3E8D2','#FF9A3C'], angles=[-Math.PI/2,Math.PI,0,Math.PI/2];
const pitches=[220,277.18,329.63,440], keys={ArrowLeft:0,a:0,ArrowDown:1,s:1,ArrowUp:2,w:2,ArrowRight:3,d:3};
let state='Ready', prior='Playing', run=R.fresh(), notes=[];
let ctx=null, bus=null, filter=null, buffer=null, bufferFile='', source=null, sourceGain=null, voices=new Set();
let epoch=0, generation=0, endingStart=0, resumeGrace=-Infinity, frozenTime=0;
let inputSources=new Map(), laneFlash=[0,0,0,0], callFlash=[0,0,0,0], lastJudgment='', slideUntil=0, faceSeen=false;
let loadAction=null, mainAction=null, savedMessage=null, endingStreet=false, lostToneBeat=-1, finalFade=false;
const asset='../assets/hallucination-hysteria/audio/';
const reduced=$('reduced'); reduced.checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
const active=()=>['Playing','Story','Stage Failed','Clear Ending','Lost Ending'].includes(state);
const stageConfig=(index=run.stage)=>C.stages[(index||C.firstStage)-1];
const bpm=()=>stageConfig().bpm;
const latency=()=>ctx ? Math.max(0,ctx.outputLatency || ctx.baseLatency || 0) : 0;
const now=()=>{
 if(!ctx)return 0;
 if(state==='Paused')return frozenTime;
 let audible=ctx.currentTime-latency();
 if(ctx.state==='running'&&ctx.getOutputTimestamp){const stamp=ctx.getOutputTimestamp();if(stamp.contextTime>0&&stamp.performanceTime>0)audible=Math.min(ctx.currentTime,stamp.contextTime+(performance.now()-stamp.performanceTime)/1000);}
 return audible-epoch-Number($('offset').value)/1000;
};
const eventTime=stamp=>stamp===undefined?now():R.eventTime(now(),stamp,performance.now());
const sceneImages={}, sceneLoaded={};
let sceneKey='',previousScene='',sceneChanged=0,fontReady=!document.fonts;
if(document.fonts)document.fonts.ready.then(()=>{fontReady=true;});
let feedback=Array.from({length:4},()=>({text:'',detail:'',until:0})),cueHints=0,cueUntil=0;
const clock=()=>ctx?ctx.currentTime:performance.now()/1000;
let scoredFeedback=null, laneHints=Array.from({length:4},()=>({text:'',until:0}));
function laneMessage(lane,text,detail=''){
 feedback[lane]={text,detail,until:clock()+.55};
 if(['PERFECT','GOOD','MISS'].includes(text))scoredFeedback={text,detail};
}
function laneHint(lane,text){laneHints[lane]={text,until:clock()+.85};}

for(const [key,file] of Object.entries({street:'street',stop:'bus-stop',room:'room',clear:'clear',studio:'final/studio-night-v1',day:'final/home-rest-v4'})){const im=new Image();im.onload=()=>{sceneLoaded[key]=performance.now()/1000;};im.src='art/'+file+'.webp';sceneImages[key]=im;}
let sceneStage=C.firstStage,story=null;
const playerName=()=>($('player-name').value.trim()||'Walker');
const held=lane=>[...inputSources.values()].includes(lane);
function announce(text){$('announcement').textContent=text;}
function show(title,text,button,action,kicker=state) {
  savedMessage={title,text,button,action,kicker};
  $('message').hidden=false;$('message-title').textContent=title;$('message-text').textContent=text;
  $('message-kicker').textContent=kicker;$('message-kicker').hidden=!kicker;$('message-text').hidden=!text;$('main-action').textContent=button;
  $('main-action').disabled=!action;mainAction=action;
  $('name-label').hidden=state!=='Ready';$('difficulty-label').hidden=state!=='Ready';$('start-stage-label').hidden=state!=='Ready';
  $('back-action').hidden=state!=='Error';
  if(action && state!=='Ready') $('main-action').focus({preventScroll:true});
  announce(title+' '+text);
}
function hideMessage(){ $('skip-story').hidden=true; $('message').hidden=true; mainAction=null; }
function setState(next){
 $('ending-reminder').hidden=!(!!stageConfig().ending&&(next==='Playing'||next==='Paused'&&prior==='Playing'));
 state=next;$('game').classList.toggle('title-screen',next==='Ready');$('lane-tags').hidden=!(next==='Playing'||next==='Stage Failed'||next==='Paused'&&prior==='Playing');$('near-feedback').hidden=next!=='Playing';$('skip-story').hidden=true;$('state-label').textContent=next;
 const cinematic=['Ready','Story','Credits','Clear Ending','Lost Ending'].includes(next==='Paused'?prior:next);
 $('game').classList.toggle('cinematic',cinematic);


 $('pause').disabled=!(active()||state==='Paused');
 $('pause-top').hidden=!(next==='Playing'||next==='Paused');$('pause-top').textContent=next==='Paused'?'Resume':'Pause';
 $('pause').textContent=state==='Paused'?'Resume · P / Esc':'Pause · P / Esc';
 $('restart').disabled=!(['Playing','Stage Failed'].includes(state)||state==='Paused'&&prior==='Playing');
 $('offset').disabled=active();
}
async function unlock(){
 if(!ctx){ctx=new AudioContext({latencyHint:'interactive'});bus=ctx.createGain();filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=20000;filter.connect(bus);const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-6;limiter.knee.value=6;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.12;bus.connect(limiter);limiter.connect(ctx.destination);bus.gain.value=Number($('volume').value)/100;}
 await ctx.resume();
}
function tone(lane,when=ctx.currentTime,kind='hit',duration=.13){
 const success=kind==='perfect'||kind==='hit';
 if(success)duration=kind==='perfect'?.11:.09;
 const o=ctx.createOscillator(),a=ctx.createGain();o.type=success||kind==='miss'||kind==='held'?'sine':'triangle';
 // Keep successful hits above the bass and close in pitch so every lane is audible.
 const frequency=success?[392,440,494,523.25][lane]*(kind==='perfect'?1.125:1):kind==='held'?659.25:kind==='miss'?260:pitches[lane];
 o.frequency.setValueAtTime(frequency,when);
 if(success)o.frequency.exponentialRampToValueAtTime(frequency*.9,when+duration);
 if(kind==='miss')o.frequency.exponentialRampToValueAtTime(150,when+duration);
 a.gain.setValueAtTime(0,when);a.gain.linearRampToValueAtTime(kind==='held'?.045:kind==='pulse'?.025:kind==='miss'?.16:kind==='call'?.027:kind==='perfect'?.09:.075,when+.006);
 a.gain.exponentialRampToValueAtTime(.0001,when+duration);
 o.connect(a);a.connect(bus);o.start(when);o.stop(when+duration+.02);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();a.disconnect();};
}
function stopSound(release=false){
 if(source){try{source.stop();}catch{}source.disconnect();source=null;}
 if(sourceGain){sourceGain.disconnect();sourceGain=null;}
 for(const o of voices){try{o.stop();}catch{}o.disconnect();}voices.clear();
 if(release){buffer=null;bufferFile='';}
}
function clearInputs(){inputSources.clear();document.querySelectorAll('[data-lane]').forEach(el=>el.classList.remove('held'));}
async function load(file){
 if(bufferFile===file&&buffer)return buffer;
 buffer=null;bufferFile='';
 const response=await fetch(asset+file);if(!response.ok)throw new Error('Audio file could not be loaded ('+response.status+').');
 const decoded=await ctx.decodeAudioData(await response.arrayBuffer());return decoded;
}
function music(buf,start,when,duration,fadeOut=true){
 source=ctx.createBufferSource();source.buffer=buf;
 sourceGain=ctx.createGain();sourceGain.gain.setValueAtTime(0,when);sourceGain.gain.linearRampToValueAtTime(.37,when+.5);
 if(fadeOut){sourceGain.gain.setValueAtTime(.37,when+duration-2);sourceGain.gain.linearRampToValueAtTime(0,when+duration);}
 source.connect(sourceGain);sourceGain.connect(filter);source.start(when,start,duration);
}
function resetVisuals(){scoredFeedback=null;laneHints=Array.from({length:4},()=>({text:'',until:0}));feedback=Array.from({length:4},()=>({text:'',detail:'',until:0}));cueHints=0;cueUntil=0;lastJudgment='';slideUntil=0;faceSeen=false;endingStreet=false;laneFlash.fill(0);callFlash.fill(0);$('ending-credits').hidden=true;}
async function startStage(index){
 const token=++generation;const config=C.stages[index-1];stopSound(bufferFile!==config.file);clearInputs();run=R.fresh(index);sceneStage=index;notes=[];story=null;resetVisuals();
 $('ending-reminder').textContent=config.ending==='final'?'Finish above 50 clarity to rest.':'Finish above 50 clarity to continue into the dream.';
 setState('Loading');show('Entering '+config.name+'…','Loading this stage’s recording.','Loading',null);
 loadAction=()=>startStage(index);
 try{
  const decoded=await load(config.file);if(token!==generation)return;
  buffer=decoded;bufferFile=config.file;notes=C.chart(index,$('difficulty').value);
  epoch=ctx.currentTime+config.countdown;filter.frequency.value=20000;
  music(buffer,config.start,epoch,config.end-config.start+config.musicTail,config.fadeOut);
  for(const n of notes)if(n.side==='caller')tone(n.lane,epoch+R.seconds(n.beat,config.bpm),'call',.16);
  finalFade=false;
  setState('Playing');$('stage-label').classList.remove('chapter-entry');void $('stage-label').offsetWidth;$('stage-label').classList.add('chapter-entry');hideMessage();$('stage-label').textContent=config.label+' · '+config.name+' · '+config.timeLabel;
  $('objective').textContent=config.objective;announce(config.intro);$('game').scrollIntoView({block:'start'});
  if(document.hidden || !document.hasFocus())pause('The page lost focus. Resume when ready.');
 }catch(error){if(token!==generation)return;setState('Error');show('The track could not load',error.message+' Check the connection and try again.','Retry',loadAction);}
}
function score(result){
 if(!result)return;
 run.clarity=R.change(run.clarity,result,stageConfig(),$('difficulty').value);
 if(result==='Perfect'||result==='Good'){run.hits++;run.combo++;run.bestCombo=Math.max(run.bestCombo,run.combo);run[result==='Perfect'?'perfect':'good']++;laneMessage(pressedLane,result.toUpperCase(),result==='Good'?'SLIGHTLY '+pendingDirection+' · '+run.combo+' COMBO':run.combo+' COMBO');tone(pressedLane,ctx.currentTime,result==='Perfect'?'perfect':'hit');faceSeen=true;laneFlash[pressedLane]=ctx.currentTime+.32;}
 if(result==='Miss'){run.combo=0;run.misses++;tone(pressedLane,ctx.currentTime,'miss');slideUntil=ctx.currentTime+.4;laneMessage(pressedLane,'MISS',pendingDirection==='HOLD'?'LET GO TOO SOON · 0 COMBO':'0 COMBO');}
 if(result==='Hold'){laneHint(pressedLane,'HELD');tone(pressedLane,ctx.currentTime,'held',.18);}
 const amount=R.points(result,stageConfig(),$('difficulty').value);lastJudgment=result+(amount>0?' +':' ')+(amount||'');
 if(run.clarity===0 && state==='Playing'){stopSound();clearInputs();notes=[];setState('Stage Failed');show('The world slips away.','The scene overwhelmed you, but you are still here. Take a breath. Restart this chapter when you are ready.','Restart Stage',()=>startStage(run.stage));}
}
let pressedLane=0,pendingDirection='';
function press(lane,id,stamp){
 if(state==='Clear Ending')return;
 if(state!=='Playing'||inputSources.has(id))return;
 const already=held(lane);inputSources.set(id,lane);document.querySelector('[data-lane="'+lane+'"]').classList.add('held');
 if(already)return;pressedLane=lane;
 const t=eventTime(stamp),n=R.press(notes,lane,t,bpm());pendingDirection='';
 if(!n){
 const nearby=notes.filter(n=>n.side==='player'&&n.lane===lane&&!n.holding).sort((a,b)=>Math.abs(t-R.seconds(a.beat,bpm()))-Math.abs(t-R.seconds(b.beat,bpm())))[0];
 const hint=nearby?R.timingHint(t-R.seconds(nearby.beat,bpm())):'';
 if(hint)laneHint(lane,hint);
 if(cueHints<3&&notes.some(n=>n.side==='caller'&&n.lane===lane&&Math.abs(t-R.seconds(n.beat,bpm()))<=.15)){cueHints++;cueUntil=clock()+3;announce('That was '+C.stages[run.stage-1].caller+"'s cue. Yours comes two beats later.");}
 return;
 }pendingDirection=R.direction(t-R.seconds(n.beat,bpm()));
 const result=R.judge(t-R.seconds(n.beat,bpm()));if(!result)return;
 n.done=true;
 if(n.hold && (result==='Perfect'||result==='Good')){n.done=false;n.holding=true;}
 score(result);if(n.unison&&(result==='Perfect'||result==='Good'))tone((lane+2)%4,ctx.currentTime,'held',.2);
}
function release(id,stamp){
 const lane=inputSources.get(id);if(lane===undefined)return;
 inputSources.delete(id);
 if(!held(lane))document.querySelector('[data-lane="'+lane+'"]').classList.remove('held');
 if(state!=='Playing'||held(lane))return;
 for(const n of notes.filter(n=>n.lane===lane&&n.holding&&!n.done)){pressedLane=lane;pendingDirection='HOLD';score(R.release(n,eventTime(stamp),bpm()));}
}
function pause(reason='Take a breath. Resume from the same beat.'){
 if(!active()||!ctx)return;
 prior=state;frozenTime=now();const previous=savedMessage;setState('Paused');ctx.suspend();clearInputs();
 show('Paused',reason+' If you paused during a hold, re-grip its key or pad when you resume.','Resume',resume);
 savedMessage.previous=previous;
}
async function resume(){
 if(state!=='Paused')return;
 const previous=savedMessage?.previous;await ctx.resume();
 resumeGrace=now()+.3;setState(prior);
 if(['Story','Stage Failed','Clear Ending','Lost Ending'].includes(prior)&&previous)show(previous.title,previous.text,previous.button,previous.action,previous.kicker);else hideMessage();
 announce('Resumed. Follow the arrows.');$('game').scrollIntoView({block:'start'});
}
async function restart(){await unlock();await startStage(run.stage||C.firstStage);}
function complete(){
 const config=stageConfig(),next=config.next;stopSound();clearInputs();setState('Story');
 show(config.label+' · '+config.name+' — complete','Clarity '+run.clarity+' · Perfect '+run.perfect+' · Good '+run.good+' · Miss '+run.misses+' · Best combo '+run.bestCombo,'Continue',()=>openStory(next,config.outro),'Your results');
}
function renderStory(){
 $('skip-story').hidden=false;
 const page=story.pages[story.page],last=story.page===story.pages.length-1;
 show(page[0],page[1],last?'Begin stage':'Continue',()=>last?(stageConfig(story.next).instructions&&!story.transition?showInstructions(story.next):startStage(story.next)):(story.page++,renderStory()),stageConfig(story.next).label+' · '+stageConfig(story.next).name+' · '+(story.page+1)+' / '+story.pages.length);
}
function endingPages(clear,page=0){
 if(stageConfig().ending==='final'){
 const pages=clear?[['Your room.','The last traces of the dream fade. Your reflection follows you, and afternoon light stays on the blanket. This is the room you fell asleep in.'],['The night can wait.','You still do not know who the Stranger was, or why the street felt wrong. You do not have to answer those questions now.'],['Already home.','Your headphones stay beside the pillow. You slept. You woke. The night still has gaps, but you no longer need to check where you are. You are already home.']]:[['You keep looking.','The room is familiar, then unfamiliar again. You look from the mirror to the window, trying to be certain.'],['The night returns.','For a moment, the bedroom blurs into the studio you left behind. You cannot tell whether you are remembering it or dreaming again.'],['One more time.','The clock seems to read 11:58. The beat is still there. When you are ready, follow it through the night again.']];
 show(...pages[page],page===2?'Start the night again':'Continue',()=>page===2?ready():endingPages(clear,page+1),'Ending · '+(page+1)+' / 3');return;
 }
 if(clear&&stageConfig().next){
 const pages=[['The room settles.','The last pattern ends. You look away from the mirror, then back. Your reflection follows.'],['I made it home.','You still cannot remember every turn. But you are here. You set the headphones beside the bed.'],['You close your eyes.','The room goes quiet. Somewhere in the dark, the same rhythm begins again.']];
 show(...pages[page],page===2?'Enter the dream':'Continue',()=>page===2?openStory(stageConfig().next):endingPages(true,page+1),'Between chapters · '+(page+1)+' / 3');return;
 }

 const pages=clear?[["The room settles.","The last pattern ends. You look away from the mirror, then back. Your reflection follows. You can keep your attention on the room for a little longer."],["You are here.","You still cannot remember every turn you took. You still do not know what was real. But you can notice the morning light and feel the headphones in your hands."],["I made it home.","You do not have to solve the whole night now. You stayed with the beat long enough to get here. For now, you can stop trying and rest."]]:[["You lose your place.","The Reflection keeps singing. You cannot remember which phrase you were answering, or how long you have been standing here."],["The street again.","You blink. The room is gone. The clock reads 2:47. You try to remember the walk home, but the memories will not stay in order."],["Was any of it real?","You cannot be sure where you are. The music is still playing. Find the next beat, and try to hold on to your surroundings again."]];
 show(pages[page][0],pages[page][1],page===2?(clear?'Play Again':'Start Again'):'Continue',()=>page===2?ready(clear?C.firstStage:1):endingPages(clear,page+1),'Ending · '+(page+1)+' / 3');
}
function showInstructions(next){
 $('skip-story').hidden=true;
 show("Your arrows are on the right.","Press the matching arrow key when a moving arrow reaches its outline. On a phone, use the arrow pads below. Hold notes with tails until the tail ends. The smaller left panel sings first. Your matching arrow arrives two beats later: play only when it reaches a target in the warm YOU panel. You will have four seconds to get ready.","Ready — start countdown",()=>startStage(next),"How to play");
}
async function openStory(next,pages=null){
 const token=++generation;stopSound(true);clearInputs();notes=[];story={next,page:0,pages:pages||stageConfig(next).story,transition:!!pages};sceneStage=next;endingStreet=false;
 setState('Story');$('stage-label').textContent=stageConfig(next).label+' · '+stageConfig(next).name;renderStory();$('game').scrollIntoView({block:'start'});
 try{
  const config=C.stages[next-1],decoded=await load(config.file);
  if(token!==generation)return;
  buffer=decoded;bufferFile=config.file;filter.frequency.value=2200;
  source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.loopStart=config.start;source.loopEnd=config.start+config.storyLoop;
  sourceGain=ctx.createGain();sourceGain.gain.setValueAtTime(0,ctx.currentTime);sourceGain.gain.linearRampToValueAtTime(.16,ctx.currentTime+1);
  source.connect(sourceGain);sourceGain.connect(filter);source.start(ctx.currentTime,config.start);
 }catch{if(token===generation)announce('The story remains available. Music will retry when you start the next chapter.');}
 if(document.hidden && state==='Story')pause('The tab was hidden.');
}

async function finish(){
 const choice=R.ending(run.clarity);clearInputs();notes=[];endingStart=ctx.currentTime;lostToneBeat=-1;
 setState(choice);
 if(choice==='Lost Ending'){
  filter.frequency.setTargetAtTime(550,ctx.currentTime,.4);
  if(sourceGain){sourceGain.gain.cancelScheduledValues(ctx.currentTime);sourceGain.gain.setValueAtTime(.325,ctx.currentTime);sourceGain.gain.setValueAtTime(.325,ctx.currentTime+3);sourceGain.gain.linearRampToValueAtTime(0,ctx.currentTime+5);}
  endingPages(false);
 }else{
  stopSound(true);filter.frequency.value=20000;
  tone(0,ctx.currentTime,'pulse',1.5);
  endingPages(true);
  const token=++generation;
  try{const decoded=await load('faded-dream.mp3');if(token!==generation || !['Clear Ending','Paused'].includes(state))return;
   buffer=decoded;bufferFile='faded-dream.mp3';music(buffer,0,ctx.currentTime+.15,Math.min(45,buffer.duration),true);
  }catch{if(token===generation)announce('You made it home. The ending music could not load; credits and replay still work.');}
 }
}

async function endingLoop(){
 const token=++generation;try{const config=stageConfig(C.firstStage),decoded=await load(config.file);if(token!==generation||!['Lost Ending','Paused'].includes(state))return;
 buffer=decoded;bufferFile=config.file;filter.frequency.value=1300;source=ctx.createBufferSource();source.buffer=decoded;source.loop=true;source.loopStart=config.start;source.loopEnd=config.start+config.storyLoop;
 sourceGain=ctx.createGain();sourceGain.gain.value=.12;source.connect(sourceGain);sourceGain.connect(filter);source.start(ctx.currentTime,config.start);
 }catch{announce('Start the night again when ready. Ending music could not load.');}
}
function credits(){++generation;stopSound(true);setState('Credits');show('The walk can begin again.','Music and original art credits below.','Play Again',ready);$('ending-credits').hidden=false;$('ending-credits').innerHTML=document.querySelector('#music-credits')?.innerHTML||'';}
function ready(start=C.firstStage){
 if(typeof start!=='number')start=C.firstStage;
 $('progress').textContent=C.order.map(i=>stageConfig(i).name).join(' → ');
 ++generation;stopSound(true);clearInputs();run=R.fresh();notes=[];story=null;sceneStage=start;$('start-stage').value=String(start);epoch=0;resetVisuals();$('player-name').value='Walker';setState('Ready');
 $('stage-label').textContent=stageConfig(start).timeLabel+' · '+stageConfig(start).name;$('objective').textContent='Get home before the street stops making sense.';
 show(start===1?'2:47 a.m.':'One more change.',start===1?'A ten-minute walk home. Keep the beat.':'11:58 p.m. A project you cannot put down. Keep the beat through the night.','Start',async()=>{try{await unlock();await openStory(Number($('start-stage').value)||C.firstStage);}catch(e){setState('Error');loadAction=ready;show('Audio could not start',e.message,'Back to title',ready);}},'');

}
function tick(){
 const t=now();
 $('ending-reminder').hidden=!(!!stageConfig().ending&&t<5&&(state==='Playing'||state==='Paused'&&prior==='Playing'));
 if(state==='Playing'){
  const config=C.stages[run.stage-1];
  for(const n of notes){
   if(state!=='Playing')break;
   pressedLane=n.lane;pendingDirection=n.holding?'HOLD':'';
   if(n.holding&&!n.done){
    if(t>=R.seconds(n.beat+n.hold,config.bpm))score(R.release(n,t,config.bpm));
    else if(!held(n.lane)&&t>resumeGrace)score(R.release(n,t,config.bpm));
   }else {const result=R.expire(n,t-.100,config.bpm);if(result)score(result);}
  }
  if(state==='Playing' && !!stageConfig().ending && !finalFade && t>=config.end-config.start-2){
   finalFade=true;
   if(run.clarity>50 && sourceGain){sourceGain.gain.cancelScheduledValues(ctx.currentTime);sourceGain.gain.setValueAtTime(.37,ctx.currentTime);sourceGain.gain.linearRampToValueAtTime(0,epoch+config.end-config.start);}
  }
  if(state==='Playing'&&t>=config.end-config.start){if(!!stageConfig().ending)finish();else complete();}
 }

 if(state==='Lost Ending'){
  const age=ctx.currentTime-endingStart;
  if(age<5){const b=Math.floor(age*115/60);if(b!==lostToneBeat){lostToneBeat=b;tone(b%4,ctx.currentTime,'call',.2);}}
  if(age>=5&&!endingStreet){endingStreet=true;stopSound(true);if(stageConfig().ending==='final')endingLoop();announce(stageConfig().ending==='final'?'Home blurs into a memory of the studio. Start the night again when ready.':'The blurred street returns. Choose Start Again when ready.');}
 }
 draw(t);requestAnimationFrame(tick);
}
function arrow(x,y,lane,fill=true,size=19){
 g.save();g.translate(x,y);g.rotate(angles[lane]);g.lineJoin='round';g.setLineDash([]);
 const shape=()=>{g.beginPath();[[0,-1.1],[-.17,-1.1],[-1,-.27],[-1,-.07],[-.73,.2],[-.42,-.1],[-.42,.93],[-.28,1.08],[.28,1.08],[.42,.93],[.42,-.1],[.73,.2],[1,-.07],[1,-.27],[.17,-1.1]].forEach(([a,b],i)=>i?g.lineTo(a*size,b*size):g.moveTo(a*size,b*size));g.closePath();};
 shape();
 if(fill){
  // Cream outer rim, ink separation and saturated bevel echo arcade notes.
  g.lineWidth=7;g.strokeStyle='#fff3df';g.stroke();
  g.lineWidth=4.5;g.strokeStyle='#141123';g.stroke();
  const ramp=g.createLinearGradient(0,-size,0,size);
  ramp.addColorStop(0,['#d9baff','#8affec','#fff6c4','#ffc779'][lane]);
  ramp.addColorStop(.45,colors[lane]);ramp.addColorStop(1,['#7443d8','#008f93','#d4a75d','#ee592e'][lane]);
  g.fillStyle=ramp;g.fill();
  g.save();g.scale(.64,.68);shape();g.fillStyle='rgba(255,255,255,.45)';g.fill();g.restore();
  shape();g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.6)';g.stroke();
 }else{
  g.lineWidth=5;g.strokeStyle='#0e1020';g.stroke();g.lineWidth=2;g.strokeStyle=colors[lane];g.stroke();
 }
 g.restore();
}
function scenery(t){
 const visual=state==='Paused'?prior:state;
 const clear=visual==='Clear Ending',lost=visual==='Lost Ending';
 const backgroundStage=visual==="Story"&&story?story.next:sceneStage;
 const dream=stageConfig(backgroundStage).sceneCue==='dream';
 const dreamScenes=['studio','street','stop','room'],dreamIndex=Math.floor(Math.max(0,t)*bpm()/60/16)%4;
 const key=clear?(stageConfig().ending==='final'?'day':'clear'):endingStreet?(stageConfig().ending==='final'?'studio':'street'):dream?dreamScenes[dreamIndex]:stageConfig(backgroundStage).art;
 const im=sceneImages[key],cinematic=['Ready','Story','Clear Ending','Credits'].includes(visual);
 const pulse=clock()<slideUntil?1-(slideUntil-clock())/.4:0;
 const calling=notes.some(n=>n.side==='caller'&&Math.abs(R.seconds(n.beat,bpm())-t)<.2);
 const lossScale=stageConfig(sceneStage).sceneCue==='cursor'?.12:stageConfig(sceneStage).sceneCue==='daylight'?.04:.8;
 const loss=visual==='Ready'?.35:cinematic?0:lost?1:Math.min(1,stageConfig(sceneStage).hallucination+(1-run.clarity/100)*lossScale+(calling?.12:0));
 if(key!==sceneKey){previousScene=sceneKey;sceneKey=key;sceneChanged=performance.now()/1000;}
 const fade=reduced.checked?1:Math.min(1,Math.max(0,(performance.now()/1000-Math.max(sceneChanged,sceneLoaded[key]??performance.now()/1000))/(dream?2:.6)));
 g.save();g.fillStyle='#0E1020';g.fillRect(0,0,960,540);
 const movement=reduced.checked||cinematic?0:Math.sin(t*.7)*loss*7;
 g.translate(movement,0);
 // Distort the scene, never the independent note/control layers.
 g.filter='blur('+(loss*5+pulse*3)+'px) saturate('+(1-loss*.25)+')';
 if(im.complete&&im.naturalWidth){
 const old=sceneImages[previousScene];if(fade<1&&old?.complete&&old.naturalWidth)g.drawImage(old,-8,-4,976,549);
 g.globalAlpha=fade;g.drawImage(im,-8,-4,976,549);
 if(!cinematic&&(loss>.55||pulse>0)){g.globalAlpha=fade*(loss*.17+pulse*.2);g.drawImage(im,reduced.checked?0:10+movement,-4,976,549);}
 g.globalAlpha=1;
 if(stageConfig(sceneStage).sceneCue==='reflection'&&pulse>0&&!reduced.checked){g.save();g.beginPath();g.rect(55,130,280,310);g.clip();g.globalAlpha=pulse*.45;g.drawImage(im,-8+Math.sin(t*15)*12,-4,976,549);g.restore();}
 }
 // No placeholder person: the unpainted loading state is simply night.
 if(!cinematic){const v=g.createRadialGradient(480,270,100,480,270,540);v.addColorStop(0,'rgba(67,25,100,0)');v.addColorStop(1,'rgba(67,25,100,'+(loss*.55+pulse*.2)+')');g.fillStyle=v;g.fillRect(0,0,960,540);}
 if(!reduced.checked&&!cinematic&&loss>.65){g.fillStyle='rgba(10,8,25,'+(.055*(1+Math.sin(t*6)))+')';g.fillRect(0,0,960,540);}
 g.fillStyle='rgba(64,30,106,'+(loss*.18+pulse*.22)+')';g.fillRect(-8,0,976,540);
 if(!reduced.checked&&state==='Stage Failed'){g.fillStyle='rgba(14,16,32,.6)';g.fillRect(-8,0,976,540);}
 g.restore();
 if(dream){
 g.save();g.globalCompositeOperation='screen';
 const wash=g.createLinearGradient(0,0,960,540);wash.addColorStop(0,'rgba(168,146,209,.17)');wash.addColorStop(1,'rgba(225,188,161,'+(.12+Math.min(run.combo,60)/600)+')');g.fillStyle=wash;g.fillRect(0,0,960,540);
 if(!reduced.checked)for(let i=0;i<16;i++){g.fillStyle='rgba(230,220,255,.3)';g.beginPath();g.arc((i*61+t*5)%960,220+Math.sin(i+t*.3)*170,2,0,Math.PI*2);g.fill();}
 g.restore();
 if(state==='Playing'){g.save();const minutes=167+run.combo;g.fillStyle='#e9def5';g.textAlign='center';g.font='600 18px "Space Grotesk",sans-serif';g.fillText('DREAM TIME',380,385);g.font='700 29px "Space Grotesk",sans-serif';g.fillText(Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0'),380+(reduced.checked?0:pulse*Math.sin(t*40)*5),421);g.restore();}
 }
 // Scene cues never move, hide or alter the independent arrow layer.
 if(state==='Playing'&&im.complete&&im.naturalWidth){
  if(stageConfig(sceneStage).sceneCue==='cursor'){
   const beat=t*bpm()/60,drift=beat>48?.07*Math.sin(beat*.4):0,blink=reduced.checked?1:Math.max(0,Math.cos((beat+drift)*Math.PI*2));
   g.save();g.fillStyle='rgba(235,210,255,'+(.2+blink*.35)+')';g.fillRect(535,326,3,17);
   if(!reduced.checked&&t>50){g.strokeStyle='rgba(226,202,255,.35)';g.lineWidth=2;g.beginPath();g.moveTo(532,134);g.lineTo(530+Math.sin(beat*3)*4,103);g.stroke();}
   g.restore();
  }
  if(stageConfig(sceneStage).sceneCue==='streetlights'){
   const pulse=reduced.checked?0:.035*(1+Math.cos(t*bpm()/60*Math.PI*2));
   [[378,111],[475,200],[521,244]].forEach(([x,y],i)=>{
    if(run.hits<(i+1)*3)return;
    const depth=[265,145,100][i],spread=[68,37,24][i];
    g.save();g.translate(movement,0);g.filter='blur(7px)';
    const beam=g.createLinearGradient(x,y,x,y+depth);
    beam.addColorStop(0,'rgba(255,206,139,'+(.13+pulse)+')');
    beam.addColorStop(.55,'rgba(255,185,103,'+(.045+pulse*.4)+')');
    beam.addColorStop(1,'rgba(255,185,103,0)');
    g.fillStyle=beam;g.beginPath();g.moveTo(x-7,y+2);g.lineTo(x+7,y+2);
    g.lineTo(x+spread,y+depth);g.quadraticCurveTo(x,y+depth+12,x-spread,y+depth);g.closePath();g.fill();g.restore();
   });
  }
  if(stageConfig(sceneStage).sceneCue==='face'){
   const recent=Math.max(...laneFlash)>ctx.currentTime;
   g.save();g.beginPath();g.ellipse(161,315,38,43,0,0,Math.PI*2);g.clip();
   g.filter='blur('+(recent?2:7)+'px)';g.drawImage(im,-8,-4,976,549);g.restore();
  }
 }
 if(lost){const age=ctx.currentTime-endingStart;const fade=age<5?Math.max(0,age-4):Math.max(0,6-age);g.fillStyle='rgba(14,16,32,'+fade+')';g.fillRect(0,0,960,540);}
}

function draw(t){
 // Keep the logical stage coordinates while rendering at display pixel density.
 const visualTime=performance.now()/1000;
 if(visualTime-lastLayout>.5){viewWidth=canvas.getBoundingClientRect?canvas.getBoundingClientRect().width:960;lastLayout=visualTime;}
 const displayWidth=viewWidth;
 const scale=Math.max(1,Math.min(2,(displayWidth||960)/960*(window.devicePixelRatio||1)));
 const width=Math.round(960*scale),height=Math.round(540*scale);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 g.setTransform(width/960,0,0,height/540,0,0);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";
 g.clearRect(0,0,960,540);
 // Scenery effects render at logical resolution, at 30 Hz; arrows still follow every frame.
 if(visualTime-lastSceneFrame>=1/30||lastSceneState!==state){
  const front=g;g=scenePen;g.clearRect(0,0,960,540);scenery(t);g=front;
  lastSceneFrame=visualTime;lastSceneState=state;
 }
 g.drawImage(sceneLayer,0,0);

 // Everything below is outside the scenery filter and transform.
 const playing=state==='Playing'||state==='Paused'&&prior==='Playing';
 if(!fontReady)return;
 if(!playing){text('clarity-number',run.clarity);return;}

 const mobile=(displayWidth||960)<600, stamp=clock();
 text('caller-tag',C.stages[run.stage-1].caller+(stageConfig().mechanics.includes('unison')?' · sometimes together':' · sings first'));
 const latest=scoredFeedback;
 $('near-feedback').hidden=state!=='Playing';
 text('near-feedback',latest?[latest.text,latest.detail].filter(Boolean).join(' · '):cueUntil>stamp?'That was '+C.stages[run.stage-1].caller+"’s cue. Yours comes two beats later.":t>=0&&t<16*60/bpm()&&run.hits<5?'Your arrows: match these ↑':'');

 const panels=[{x:28,y:52,w:270,h:244,start:64,step:65,size:17},{x:470,y:52,w:462,h:390,start:527,step:116,size:27}];
 const font=(size,weight=600)=>{g.font=weight+' '+size+'px "Space Grotesk",sans-serif';};
 panels.forEach((p,side)=>{
  g.save();g.beginPath();g.roundRect(p.x,p.y,p.w,p.h,16);g.fillStyle=side?'rgba(30,21,34,.84)':'rgba(24,29,48,.55)';g.fill();
  g.strokeStyle=side?'#d99857':'#566079';g.lineWidth=side?2:1;
  g.shadowColor=side?'#ff9a3c':'#665887';g.shadowBlur=reduced.checked?0:side?(t<16*60/bpm()&&run.hits<5?12+7*Math.cos(t*bpm()/60*Math.PI*2):10):2;g.stroke();g.shadowBlur=0;
  const targetY=p.y+(side?138:84);
  font(mobile?30:21);g.fillStyle=side?'#ffcc8e':'#c1bdd5';if(!mobile)g.fillText(side?'YOU':C.stages[run.stage-1].caller,p.x+18,p.y-14);
  if(!mobile&&!side){font(14);g.save();g.textAlign='center';g.fillText(side?'MATCH THESE ARROWS':stageConfig().sceneCue==='daylight'?'SING TOGETHER':'SINGS FIRST',p.x+p.w/2,p.y+28);g.restore();}
  g.save();g.beginPath();g.roundRect(p.x+3,p.y+(side?78:3),p.w-6,p.h-(side?81:6),13);g.clip();
  for(let lane=0;lane<4;lane++){
   const x=p.start+lane*p.step;
   g.strokeStyle=side?'#5b414344':'#54567333';g.lineWidth=1;g.beginPath();g.moveTo(x,targetY);g.lineTo(x,p.y+p.h);g.stroke();
   const f=feedback[lane],miss=side&&f.until>stamp&&f.text==='MISS';
   g.globalAlpha=miss?.3:side?1:.65;arrow(x,targetY,lane,false,p.size);g.globalAlpha=1;
 if(side&&laneFlash[lane]>stamp){
    const phase=1-(laneFlash[lane]-stamp)/.32;
    g.save();g.shadowColor=colors[lane];g.shadowBlur=24;
    arrow(x,targetY,lane,true,p.size+(reduced.checked?0:5*Math.sin(phase*Math.PI)));
    g.globalAlpha=1-phase;g.strokeStyle=colors[lane];g.lineWidth=3;g.beginPath();g.arc(x,targetY,p.size+6+(reduced.checked?0:phase*22),0,Math.PI*2);g.stroke();g.restore();
   }
  }
  for(const n of notes){
   if(n.side!==(side?'player':'caller'))continue;
   const dt=R.seconds(n.beat,bpm())-t;if(n.done||dt>2||dt<-.22&&!n.holding)continue;
   const x=p.start+n.lane*p.step,y=n.holding?targetY:targetY+dt*128;
   g.globalAlpha=(side?1:.6)*Math.min(1,Math.max(0,(p.y+p.h-y)/42));
   if(n.hold){g.strokeStyle=colors[n.lane];g.lineWidth=side?10:6;g.beginPath();g.moveTo(x,y);g.lineTo(x,targetY+(R.seconds(n.beat+n.hold,bpm())-t)*128);g.stroke();}
   if(n.unison){g.shadowColor='#e8c9ff';g.shadowBlur=reduced.checked?0:16;}arrow(x,y,n.lane,true,p.size);g.shadowBlur=0;g.globalAlpha=1;
  }g.restore();
  // Cue strip above targets, separate from the incoming notes.
  if(side)for(let lane=0;lane<4;lane++)if(laneHints[lane].until>stamp){
   const x=p.start+lane*p.step,isHeld=laneHints[lane].text==='HELD';g.save();
   g.fillStyle=laneHints[lane].text==='HELD'?'#86f3df':'#d6c2ff';g.textAlign='center';font(18,700);g.shadowColor='#092c2c';g.shadowBlur=4;g.fillText(laneHints[lane].text,x,146,98);g.restore();
  }
  g.restore();
 });
 // Reserved header strip is outside the clipped note area (y >= 130).
 if(!latest){g.save();g.fillStyle='#211a2e';g.strokeStyle='#b78354';g.lineWidth=2;g.beginPath();g.roundRect(480,60,442,62,8);g.fill();g.stroke();g.textAlign='center';font(mobile?25:22,700);g.fillStyle='#ffe0ae';g.fillText('MATCH THESE ARROWS',701,99,418);g.restore();}

 if(t>=0 && latest){
  const good=latest.text==='PERFECT'||latest.text==='GOOD';
  const color=latest.text==='PERFECT'?'#86f3df':good?'#ffe0a0':latest.text==='MISS'?'#ffafba':'#d6c2ff';
  g.save();g.fillStyle=color;g.strokeStyle='#fff5e5';g.lineWidth=3;
  g.beginPath();g.roundRect(480,60,442,62,8);g.fill();g.stroke();
  g.textAlign='center';g.fillStyle='#151322';font(mobile?32:28,700);
  g.fillText(latest.text,701,latest.detail?86:100,418);
  if(latest.detail){font(mobile?23:18,700);g.fillStyle='#151322';g.fillText(latest.detail,701,110,418);}
  g.restore();
 }
 // Clarity remains independent of the scene distortion.
 g.save();const missPulse=Math.max(0,(slideUntil-stamp)/.4),warm=Math.max(...laneFlash)>stamp;
 if(!reduced.checked)g.translate(Math.sin(stamp*60)*missPulse*5,0);
 const gradient=g.createLinearGradient(270,0,690,0);gradient.addColorStop(0,'#4b1c66');gradient.addColorStop(.49,'#9560dc');gradient.addColorStop(.51,'#cb793f');gradient.addColorStop(1,'#ffc77d');
 g.fillStyle=gradient;g.beginPath();g.roundRect(270,480,420,22,11);g.fill();g.strokeStyle=warm?'#fff1be':'#8b657b';g.stroke();
 g.strokeStyle='#f3e8d2';g.beginPath();g.moveTo(480,476);g.lineTo(480,507);g.stroke();
 font(mobile?34:23,700);g.fillStyle='#c3a3e8';g.shadowColor='#7a4cff';g.shadowBlur=reduced.checked?0:3;g.fillText('Lost',178+(reduced.checked?0:Math.sin(t*2)*2),501);
 g.shadowColor='#ff9a3c';g.shadowBlur=8;g.fillStyle='#ffd398';g.fillText('Clear',714,501);g.shadowBlur=0;
 const eye=270+run.clarity*4.2,opening=5+run.clarity*.12;
 g.beginPath();g.moveTo(eye-16,491);g.quadraticCurveTo(eye,491-opening,eye+16,491);g.quadraticCurveTo(eye,491+opening,eye-16,491);g.fillStyle='#fff0d5';g.fill();g.strokeStyle='#d8b4e8';g.lineWidth=2;g.stroke();
 g.save();g.clip();g.beginPath();g.arc(eye,491,9,0,Math.PI*2);g.fillStyle=run.clarity>50?'#df9b45':'#8157bb';g.fill();g.beginPath();g.arc(eye,491,4.5,0,Math.PI*2);g.fillStyle='#151322';g.fill();g.beginPath();g.arc(eye+2,488,2,0,Math.PI*2);g.fillStyle='#fff';g.fill();g.restore();g.restore();
 if(state==='Playing'&&t<0){g.save();g.fillStyle='#151322';g.strokeStyle='#b78354';g.lineWidth=2;g.beginPath();g.roundRect(480,60,442,62,8);g.fill();g.stroke();g.textAlign='left';font(22,700);g.fillStyle='#ffe0ae';g.fillText(stageConfig().label.toUpperCase()+' · GET READY',492,99,330);g.textAlign='center';font(36,700);g.fillText(String(Math.ceil(-t)),891,104);g.restore();}
 text('clarity-number',run.clarity);text('judgment',lastJudgment||'Hit every arrow · Hold the tails');
 $('progress').textContent=stageConfig().label+' · '+Math.min(100,Math.max(0,Math.floor(t/(C.stages[run.stage-1].end-C.stages[run.stage-1].start)*100)))+'% · Combo '+run.combo;
 $('journey-fill').style.width=Math.min(100,Math.max(0,t/(C.stages[run.stage-1].end-C.stages[run.stage-1].start)*100))+'%';
}
$('main-action').addEventListener('click',()=>mainAction?.());
$('back-action').addEventListener('click',ready);
$('skip-story').addEventListener('click',()=>{if(state==='Story'&&story){const next=story.next;if(stageConfig(next).instructions&&!story.transition)showInstructions(next);else startStage(next);}});

$('pause-top').addEventListener('click',()=>state==='Paused'?resume():pause());
$('pause').addEventListener('click',()=>state==='Paused'?resume():pause());
$('restart').addEventListener('click',restart);
$('offset').addEventListener('input',()=>{$('offset-value').textContent=$('offset').value+' ms';});
$('volume').addEventListener('input',()=>{if(bus)bus.gain.setTargetAtTime(Number($('volume').value)/100,ctx.currentTime,.03);});
document.querySelectorAll('[data-lane]').forEach(pad=>{
 const lane=Number(pad.dataset.lane);
 pad.addEventListener('pointerdown',e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);press(lane,'pointer'+e.pointerId,e.timeStamp);});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>release('pointer'+e.pointerId,e.timeStamp));
 pad.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)press(lane,'pad'+lane,e.timeStamp);}});
 pad.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key))release('pad'+lane,e.timeStamp);});
});
window.addEventListener('keydown',e=>{
 if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 if(key in keys){if(['Playing','Paused','Clear Ending'].includes(state))e.preventDefault();if(!e.repeat)press(keys[key],key,e.timeStamp);}
 else if(!e.repeat&&(key==='p'||key==='Escape')){if(state==='Paused')resume();else pause();}
 else if(!e.repeat&&key==='r'&&!$('restart').disabled)restart();
});
window.addEventListener('keyup',e=>release(e.key.length===1?e.key.toLowerCase():e.key,e.timeStamp));
window.addEventListener('blur',()=>pause('The window lost focus.'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause('The tab was hidden.');});
window.addEventListener('pagehide',()=>{++generation;stopSound(true);ctx?.suspend();});
const stageGroups=[...new Set(C.order.map(i=>stageConfig(i).part))];
$('start-stage').innerHTML=stageGroups.map(part=>'<optgroup label="'+part+'">'+C.order.filter(i=>stageConfig(i).part===part).map(i=>'<option value="'+i+'">'+stageConfig(i).label+' · '+stageConfig(i).name+'</option>').join('')+'</optgroup>').join('');
ready();requestAnimationFrame(tick);
})();
