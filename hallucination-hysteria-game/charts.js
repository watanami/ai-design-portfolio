(function(root){
'use strict';
const stages=[
{name:'The street',caller:'Streetlights',bpm:91,start:21.13,end:84.43,bars:24,file:'dream-aeterna.mp3',objective:'Reach the bus stop. Keep your footsteps steady.',intro:'Keep the beat. Follow the arrows while the street changes around you.'},
{name:'The Stranger',caller:'The Stranger',bpm:91,start:.03,end:63.33,bars:24,file:'the-other-place.mp3',objective:'Follow the directions. Hold on to your own rhythm.',intro:'The Stranger seems to know your name. Answer the visible patterns; hold long notes through their tails.'},
{name:'Your room',caller:'The Reflection',bpm:115,start:108.55,end:175.33,bars:32,file:'acid-trance.mp3',objective:'Finish the song. Make the room feel like yours.',intro:'The room will not settle. Keep your own rhythm against the Reflection.'}
];
const settings=[{"id": "street", "label": "Chapter 1", "art": "street", "sceneCue": "streetlights", "countdown": 4, "instructions": true, "musicTail": 0, "fadeOut": true, "hallucination": 0.08, "missPenalty": -6, "easyMissPenalty": -3, "pattern": "street", "lastBeat": 94, "next": 2, "ending": null, "story": [["Another late night.", "You have barely slept in days. You left your project behind, but cannot remember whether you saved the last change."], ["You should know this street.", "You walk this way all the time. Tonight, you cannot remember which turn comes next. You try to notice each sign before it slips from your mind."], ["Stay with the beat.", "The lights seem to move when you look away. You keep your attention on the music and the arrows. One beat, one step. Keep track of where you are."]], "timeLabel": "2:47 a.m.", "storyLoop": 8, "mechanics": []}, {"id": "stop", "label": "Chapter 2", "art": "stop", "sceneCue": "face", "countdown": 3, "instructions": false, "musicTail": 0, "fadeOut": true, "hallucination": 0.16, "missPenalty": -4, "easyMissPenalty": -2, "pattern": "stop", "lastBeat": 94, "next": 3, "ending": null, "story": [["Did you pass this stop already?", "The shelter looks familiar. You cannot remember whether you just walked past it or only imagined doing so. Stop. Look around. Keep listening."], ["You should know that voice.", "Someone on the bench seems to say your name. You search for a face, a place you met, anything. Nothing comes. The harder you try, the less certain you feel."], ["Do not lose your place.", "The figure points down the street. You cannot tell whether it is helping or whether anyone is there. Keep your rhythm while you try to remember the way home."]], "timeLabel": "2:47 a.m.", "storyLoop": 8, "mechanics": []}, {"id": "room", "label": "Chapter 3", "art": "room", "sceneCue": "reflection", "countdown": 3, "instructions": false, "musicTail": 7, "fadeOut": false, "hallucination": 0.24, "missPenalty": -4, "easyMissPenalty": -2, "pattern": "room", "lastBeat": 123, "next": null, "ending": "home", "story": [["How did you get here?", "You are in your room, but the walk from the bus stop is missing. You try to retrace it. The stairs. The door. Nothing stays clear."], ["You should recognize yourself.", "Your reflection looks back, then seems to move before you do. You know it should follow you. You watch again, trying to hold on to what you know."], ["One thing at a time.", "Trying to remember everything only makes the room feel further away. Stay with the next arrow. Then the next beat. Do not let the Reflection pull you out of your own rhythm."]], "timeLabel": "2:47 a.m.", "storyLoop": 8, "mechanics": []}];
stages.forEach((s,i)=>Object.assign(s,settings[i],{part:'Part II · The walk home'}));
stages.push({"name": "The studio", "caller": "The Cursor", "bpm": 90, "start": 24.03, "end": 88.03, "bars": 24, "file": "liturgy-of-the-street.mp3", "objective": "Make the last change. Keep your place.", "intro": "Follow the visible arrows. The cursor keeps time.", "id": "studio-night", "part": "Part I · Before the walk", "isNew": true, "label": "Prologue", "art": "studio", "sceneCue": "cursor", "countdown": 4, "instructions": true, "musicTail": 0, "fadeOut": true, "hallucination": 0.03, "missPenalty": -4, "easyMissPenalty": -2, "pattern": "studio", "lastBeat": 93, "next": 1, "ending": null, "timeLabel": "11:58 p.m.", "storyLoop": 8, "mechanics": [], "story": [["Almost finished.", "11:58 p.m. You have been working on this project for days. One last change, then you can go home."], ["The cursor waits.", "It blinks beside the work. You try to remember what you meant to change. The beat in your headphones helps you keep your place."], ["Make the last change.", "The screen swims for a moment. Follow the arrows and stay with the rhythm. Then save, close the project, and leave."]], "outro": [["Did you save?", "Your hand leaves the keyboard. You remember making the change. You cannot remember saving it."], ["A missing stretch of night.", "The studio is gone. You are outside with your headphones on. How long have you been walking?"], ["2:47 a.m.", "The walk home should take ten minutes. First, notice where you are. Stay with the music and the arrows."]]});
function chart(stage,mode='normal'){
const notes=[],s=stages[stage-1],last=s.lastBeat;
for(let bar=0;bar<s.bars;bar++){
let offsets=s.pattern==='street'?(bar<4?[0,1,2,3]:bar<10?[0,1,2,3,3.5]:[0,1,1.5,2,3,3.5]):s.pattern==='stop'?(bar%2===0?[0,1,2,3]:[0,1,2,3,3.5]):bar<4?[0,1,2,3]:bar%2===0?[0,1,2,3]:[0,.5,1,2,2.5,3];
if(s.pattern==='studio')offsets=bar<2?[1,3]:bar%4===3?[0,1]:[0,1,3];
if(bar%4===3)offsets=offsets.filter(o=>o<3);
offsets.forEach((off,j)=>{
 const beat=bar*4+off;if(beat<1||beat>last)return;
 let lane=(bar*3+j*(s.pattern==='street'?1:3)+Math.floor(bar/3))%4;
 let hold=['stop','room'].includes(s.pattern)&&bar%4===0&&off===1?(s.pattern==='room'?1:bar%4===0?2:1):0;
 if(s.pattern==='studio'&&bar>3&&bar%6===0&&off===1)hold=1;
 if(beat+hold>last)return;
 for(let attempt=0;attempt<4;attempt++){
 if(!notes.some(n=>n.side==='player'&&n.lane===lane&&beat<=n.beat+(n.hold||0)+.18))break;
 lane=(lane+1)%4;
 }
 if(notes.some(n=>n.side==='player'&&n.lane===lane&&beat<=n.beat+(n.hold||0)+.18))return;
 notes.push({beat,lane,hold,side:'player'});
 if(j%2===0&&beat>=2)notes.push({beat:beat-2,lane,hold:0,side:'caller'});
});
}
if(mode==='hard'){
 // Add at most one on-beat eighth per bar, with no simultaneous heads or hold collisions.
 for(let bar=2;bar<s.bars-1;bar++){
  const beat=bar*4+2.5;if(beat>last||notes.some(n=>n.side==='player'&&Math.abs(n.beat-beat)<.49))continue;
  const lane=[0,1,2,3].map(i=>(i+bar)%4).find(l=>!notes.some(n=>n.side==='player'&&n.lane===l&&beat>=n.beat-.25&&beat<=n.beat+n.hold+.25));
  if(lane===undefined)continue;
  notes.push({beat,lane,hold:0,side:'player'},{beat:beat-2,lane,hold:0,side:'caller'});
 }
}
if(mode==='easy'){
 const player=notes.filter(n=>n.side==='player'&&Number.isInteger(n.beat)).sort((a,b)=>a.beat-b.beat);
 const target=Math.ceil(notes.filter(n=>n.side==='player').length/2);
 const chosen=player.filter((n,i)=>Math.floor(i*target/player.length)!==Math.floor((i-1)*target/player.length)).map((n,i)=>({...n,hold:n.hold&&i%3===0?Math.min(1,n.hold):0}));
 notes.length=0;
 chosen.forEach(n=>{notes.push(n);if(n.beat>=2)notes.push({beat:n.beat-2,lane:n.lane,hold:0,side:'caller'});});
}
return notes.sort((a,b)=>a.beat-b.beat).map((n,id)=>({...n,id,done:false,holding:false}));
}
root.HHCharts={stages,chart,firstStage:4,order:[4,1,2,3]};if(typeof module!=='undefined')module.exports=root.HHCharts;
})(typeof window==='undefined'?globalThis:window);
