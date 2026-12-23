// RoboLab: all geometry is generated locally; no downloads, libraries or API keys.
'use strict';
const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), rad=n=>n*Math.PI/180;
const state={yaw:.58,pitch:.24,zoom:1,heading:0,x:0,z:0,head:0,arm:0,battery:100,action:'idle',until:0,mark:'',markUntil:0};
let width,height,scale,last=performance.now(),drag=null,faces=[],time=0;
const rotY=([x,y,z],a)=>[x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)];
const rotX=([x,y,z],a)=>[x,y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];
const rotZ=([x,y,z],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z];
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const shade=(hex,f)=>{let v=parseInt(hex.slice(1),16);return 'rgb('+[v>>16,(v>>8)&255,v&255].map(c=>Math.round(clamp(c*f,0,255))).join(',')+')'};
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);width=r.width;height=r.height;canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0);scale=Math.min(width/8.6,height/7.7)}
new ResizeObserver(resize).observe(canvas);resize();
function world(v){return add(rotY(v,state.heading),[state.x,0,state.z])}
function camera(v){return rotX(rotY(sub(v,[0,2.75,0]),state.yaw),state.pitch)}
function project(v){const p=camera(v),k=10/(10-p[2])*scale*state.zoom;return [width/2+p[0]*k,height*.50-p[1]*k,p[2]]}
function poly(points,color,part='',glow=false){const p=points.map(project),normal=cross(sub(points[1],points[0]),sub(points[2],points[0])),n=Math.hypot(...normal)||1;let illumination=.57+.42*Math.abs((normal[0]*-.35+normal[1]*.75+normal[2]*.55)/n);if(part&&part===state.mark&&time*1000<state.markUntil){color='#72f9de';glow=true;illumination=1}faces.push({p,z:p.reduce((s,q)=>s+q[2],0)/p.length,c:glow?color:shade(color,illumination),glow})}
function box(pos,size,color,part='',local=v=>v,glow=false){const [a,b,c]=size.map(x=>x/2);let verts=[[-a,-b,-c],[a,-b,-c],[a,b,-c],[-a,b,-c],[-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]].map(v=>world(local(add(v,pos))));[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]].forEach(f=>poly(f.map(i=>verts[i]),color,part,glow))}
function cylinder(pos,r,length,color,part='',local=v=>v,axis='y'){const n=18,ring=(s,i)=>{const a=i*Math.PI*2/n;let v=[r*Math.cos(a),s*length/2,r*Math.sin(a)];if(axis==='x')v=rotZ(v,Math.PI/2);if(axis==='z')v=rotX(v,Math.PI/2);return world(local(add(v,pos)))};let a=Array.from({length:n},(_,i)=>ring(-1,i)),b=Array.from({length:n},(_,i)=>ring(1,i));poly(a,color,part);poly(b,color,part);for(let i=0;i<n;i++)poly([a[i],a[(i+1)%n],b[(i+1)%n],b[i]],color,part)}
function robot(){const shell='#c1d7e9',dark='#314c67',joint='#4b7896',cyan='#70f8e0',black='#102536';
const gait=state.action==='forward'||state.action==='back'?Math.sin(time*9)*.18:0,bob=state.action==='dance'?Math.abs(Math.sin(time*7))*.12:0,body=v=>add(v,[0,bob,0]);
box([0,2.88,0],[1.63,1.54,1.03],shell,'',body);box([0,2.95,.55],[1.3,1.11,.12],dark,'controller',body);box([0,3.06,.63],[.98,.59,.09],black,'controller',body);box([0,3.07,.69],[.61,.22,.04],cyan,'controller',body,true);
for(let i=0;i<3;i++)box([-.35+i*.35,2.59,.66],[.19,.1,.04],i===1?'#e6b66e':cyan,'controller',body,true);
box([0,2.15,0],[1.12,.30,.77],dark,'power',body);box([0,2.18,.42],[.64,.13,.06],cyan,'power',body,true);
cylinder([0,3.75,0],.29,.31,joint,'motor',body);
const hp=[0,3.85,0];let ha=rad(state.head)+(state.action==='scan'?Math.sin(time*3.3)*.8:0)+(state.action==='dance'?Math.sin(time*5)*.3:0);const hd=v=>body(add(rotY(sub(v,hp),ha),hp));
box([0,4.36,0],[1.85,1.05,1.20],shell,'',hd);box([0,4.38,.64],[1.57,.72,.10],black,'sensor',hd);box([-.43,4.43,.71],[.34,.25,.05],cyan,'sensor',hd,true);box([.43,4.43,.71],[.34,.25,.05],cyan,'sensor',hd,true);box([0,4.14,.71],[.46,.055,.045],cyan,'sensor',hd,true);
for(let s of [-1,1]){cylinder([s*.98,4.38,0],.30,.18,joint,'sensor',hd,'x');cylinder([s*1.08,4.38,0],.15,.045,cyan,'sensor',hd,'x')}
cylinder([0,5.05,0],.045,.30,joint,'sensor',hd);cylinder([0,5.23,0],.13,.15,cyan,'sensor',hd);
for(let s of [-1,1]){let pivot=[s*1.03,3.43,0],wave=state.action==='wave'&&s===1?2.35+Math.sin(time*10)*.42:0,dance=state.action==='dance'?Math.sin(time*5+s)*.8:0,angle=s*(rad(state.arm)+wave+dance);
const arm=v=>body(add(rotZ(sub(v,pivot),angle),pivot));cylinder(pivot,.28,.30,joint,'motor',body,'x');box([s*1.14,3.0,0],[.43,.74,.55],shell,'',arm);cylinder([s*1.14,2.55,0],.255,.43,dark,'motor',arm,'x');box([s*1.14,2.23,0],[.42,.59,.49],shell,'',arm);box([s*1.14,1.9,0],[.46,.2,.49],dark,'motor',arm);for(let k of [-1,1])box([s*1.14+k*.15,1.77,.01],[.14,.23,.39],joint,'',arm);
const foot=v=>add(v,[0,0,s*gait]);box([s*.47,1.63,0],[.53,.72,.64],shell,'',foot);cylinder([s*.47,1.18,0],.25,.54,joint,'motor',foot,'x');box([s*.47,.84,0],[.57,.60,.7],shell,'',foot);box([s*.47,.47,.19],[.69,.32,1.03],dark,'motor',foot);box([s*.47,.54,.62],[.47,.10,.18],cyan,'motor',foot,true)}
}
function lineWorld(a,b,c){const p=project(a),q=project(b);ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()}
function render(now){time=now/1000;let dt=Math.min(.045,(now-last)/1000);last=now;if(state.action!=='idle'&&now>state.until){state.action='idle';setStatus('Ready','IDLE','Command complete. Awaiting next instruction.')}
if(state.action==='forward'||state.action==='back'){let d=(state.action==='forward'?1:-1)*dt*.75;state.x=clamp(state.x+Math.sin(state.heading)*d,-1.6,1.6);state.z=clamp(state.z+Math.cos(state.heading)*d,-1.6,1.6)}
if(state.action==='left'||state.action==='right')state.heading+=(state.action==='left'?-1:1)*dt*1.8;
if(state.action==='dance')state.heading+=dt*.8;if(state.action!=='idle'){state.battery=Math.max(1,state.battery-dt*.8);battery()}
ctx.clearRect(0,0,width,height);ctx.lineWidth=.75;for(let i=-5;i<=5;i++){lineWorld([i,.25,-5],[i,.25,5],'#31526966');lineWorld([-5,.25,i],[5,.25,i],'#31526966')}
let c=project([state.x,.28,state.z]);ctx.save();ctx.translate(c[0],c[1]);ctx.scale(scale*state.zoom,scale*state.zoom*.25);let g=ctx.createRadialGradient(0,0,.06,0,0,1.9);g.addColorStop(0,'#0009');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1.9,0,2*Math.PI);ctx.fill();ctx.restore();faces=[];robot();faces.sort((a,b)=>a.z-b.z);for(let f of faces){ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=f.c;ctx.shadowColor=f.glow?'#67fce0':'transparent';ctx.shadowBlur=f.glow?8:0;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=f.glow?'#c6fff3':'#10253655';ctx.stroke()}
if(state.action==='scan'){let p=project(world([0,4.42,.85]));ctx.strokeStyle='#6af4db99';ctx.lineWidth=1;for(let j=0;j<3;j++){let r=((time*40+j*16)%70)+8;ctx.beginPath();ctx.arc(p[0],p[1],r,0,Math.PI*2);ctx.stroke()}}requestAnimationFrame(render)}
requestAnimationFrame(render);
function setStatus(value,mode,msg){$('activity').textContent=value;$('mode').textContent=mode;$('log').textContent=msg}
function battery(){$('battery').textContent=Math.round(state.battery)+'%';$('batteryFill').style.width=state.battery+'%'}
const messages={forward:['Moving','DRIVE','Drive motors moving the robot forward.'],back:['Reverse','DRIVE','Drive motors reversing.'],left:['Turning','DRIVE','Left turn: motor control engaged.'],right:['Turning','DRIVE','Right turn: motor control engaged.'],wave:['Waving','GESTURE','Servo motor lifting the arm to wave.'],scan:['Scanning','SENSOR','Distance sensor scan simulated.'],dance:['Demo','DEMO','Running a demonstration of coordinated motion.']};
function command(action){if(action==='reset'){Object.assign(state,{heading:0,x:0,z:0,head:0,arm:0,battery:100,action:'idle',mark:''});$('head').value=0;$('arm').value=0;$('headValue').textContent='0°';$('armValue').textContent='0°';battery();setStatus('Ready','IDLE','System reset. Battery recharged.');return}if(action==='stop'){state.action='idle';setStatus('Ready','IDLE','Movement stopped.');return}if(!messages[action])return;state.action=action;state.until=performance.now()+({wave:3400,scan:4200,dance:6500}[action]||850);setStatus(...messages[action])}
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>command(b.dataset.action)));
const voiceButton=$('voiceCommand'),voiceHelp=$('voiceHelp');
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SpeechRecognition){voiceButton.disabled=true;voiceHelp.textContent='Voice commands are not supported by this browser. Try a browser with speech recognition support.'}
else{
const recognition=new SpeechRecognition();
let listening=false;
recognition.lang='en-US';recognition.continuous=false;recognition.interimResults=false;
function updateVoiceButton(){voiceButton.textContent=listening?'■ Stop listening':'🎙 Start voice command';voiceButton.setAttribute('aria-pressed',String(listening));voiceButton.classList.toggle('listening',listening)}
function voiceAction(transcript){
const phrase=transcript.toLowerCase().replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim().replace(/^please\s+/,'').replace(/^robot\s+/,'');
const actions={forward:['forward','go forward','move forward','ahead','move ahead'],back:['back','go back','backward','go backward','move backward','reverse'],left:['left','turn left','go left','move left'],right:['right','turn right','go right','move right'],stop:['stop','halt'],wave:['wave','wave hello'],scan:['scan','scan area','scan surroundings'],dance:['dance','demo','demonstrate','start demo'],reset:['reset','reset robot']};
return Object.entries(actions).find(([,phrases])=>phrases.includes(phrase))?.[0];
}
recognition.onresult=event=>{
const transcript=event.results[0][0].transcript.trim(),action=voiceAction(transcript);
voiceHelp.textContent='Heard: “'+transcript+'”.';
if(action)command(action);
else setStatus('Command not recognized','VOICE','Heard: "'+transcript+'". Try forward, turn left, wave, scan, demo, stop, or reset.');
};
recognition.onerror=event=>{
const messages={'not-allowed':'Microphone access was denied. Allow microphone access and try again.','service-not-allowed':'Speech recognition is blocked by the browser.','no-speech':'No speech was detected. Try again.','audio-capture':'No microphone is available.','network':'The speech recognition service could not be reached. Check your connection and try again.'};
const message=messages[event.error]||'Voice recognition failed ('+event.error+'). Try again or use the on-screen controls.';
voiceHelp.textContent=message;setStatus('Voice input unavailable','VOICE',message);
};
recognition.onend=()=>{listening=false;updateVoiceButton()};
voiceButton.addEventListener('click',()=>{
if(listening){voiceHelp.textContent='Voice listening stopped.';recognition.stop();return}
listening=true;updateVoiceButton();voiceHelp.textContent='Listening… Say a command.';
try{recognition.start()}catch(error){listening=false;updateVoiceButton();voiceHelp.textContent='Could not start voice recognition. Try again or use the on-screen controls.';setStatus('Voice input unavailable','VOICE',error.message)}
});
}
document.addEventListener('keydown',e=>{if(['INPUT','BUTTON','TEXTAREA','SELECT'].includes(document.activeElement.tagName))return;let a={ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right',' ':'stop'}[e.key];if(a){e.preventDefault();command(a)}});
$('head').addEventListener('input',e=>{state.head=+e.target.value;$('headValue').textContent=state.head+'°';$('log').textContent='Head servo angle adjusted.'});
$('arm').addEventListener('input',e=>{state.arm=+e.target.value;$('armValue').textContent=state.arm+'°';$('log').textContent='Arm servo angle adjusted.'});
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;state.yaw+=(e.clientX-drag.x)*.008;state.pitch=clamp(state.pitch+(e.clientY-drag.y)*.007,-.5,.8);drag={x:e.clientX,y:e.clientY}});for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);canvas.addEventListener('wheel',e=>{e.preventDefault();state.zoom=clamp(state.zoom-e.deltaY*.001,.62,1.55)},{passive:false});$('resetView').addEventListener('click',()=>Object.assign(state,{yaw:.58,pitch:.24,zoom:1}));
document.querySelectorAll('[data-part]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.part').forEach(x=>x.classList.remove('active'));b.classList.add('active');state.mark=b.dataset.part;state.markUntil=performance.now()+12000;$('log').textContent=b.querySelector('h3').textContent+' highlighted in cyan for 12 seconds.';$('lab').scrollIntoView({behavior:'smooth'})}));
const questions=[{q:'Which part acts as the brain of a robot?',a:['Sensor','Controller','Battery'],correct:1,why:'The controller processes inputs and commands the robot.'},{q:'What converts electrical energy into motion?',a:['Motors','Microphone','Camera'],correct:0,why:'Motors convert electricity into movement.'},{q:'Which is the correct robotics feedback cycle?',a:['Act → Sleep → Stop','Power → Stop → Sleep','Sense → Process → Act'],correct:2,why:'A robot senses its surroundings, processes information, then acts.'}];let qi=0,score=0,answered=false;
function quiz(){answered=false;$('qCount').textContent='QUESTION '+(qi+1)+' / '+questions.length;$('qText').textContent=questions[qi].q;$('answers').replaceChildren();$('feedback').textContent='';$('next').disabled=true;$('next').textContent=qi===questions.length-1?'View result →':'Next question →';questions[qi].a.forEach((a,i)=>{let b=document.createElement('button');b.className='option';b.textContent=a;b.addEventListener('click',()=>{if(answered)return;answered=true;let q=questions[qi];if(i===q.correct)score++;[...$('answers').children].forEach((x,j)=>{x.disabled=true;if(j===q.correct)x.classList.add('correct');else if(j===i)x.classList.add('wrong')});$('feedback').textContent=(i===q.correct?'Correct! ':'Not quite. ')+q.why;$('next').disabled=false});$('answers').append(b)})}
$('next').addEventListener('click',()=>{if(qi<questions.length-1){qi++;quiz()}else if($('next').textContent==='Try again'){qi=0;score=0;quiz()}else{$('qCount').textContent='KNOWLEDGE CHECK COMPLETE';$('qText').textContent='You scored '+score+' / '+questions.length+'!';$('answers').replaceChildren();$('feedback').textContent='Keep exploring the simulator to build robotics skills.';$('next').textContent='Try again'}});quiz();
