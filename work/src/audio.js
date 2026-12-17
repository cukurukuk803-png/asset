let ac,buses={},noise,meter,voice,notes=0,nextBeat=0,ambients={},lip=0
function soundStart(){
 if(ac){ac.resume();return}
 try{
 ac=new AudioContext();for(let k of ['music','amb','speech','fx']){let v=ac.createGain();v.connect(ac.destination);buses[k]=v}
 meter=ac.createAnalyser();meter.fftSize=512;meter.connect(buses.speech)
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1
 for(let [k,hz] of Object.entries({wind:330,water:1000,rain:4500,fire:180,roof:810})){
 let n=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain()
 n.buffer=noise;n.loop=true;f.type='bandpass';f.frequency.value=hz;n.connect(f);f.connect(v);v.connect(buses.amb);v.gain.value=0;n.start();ambients[k]=v}
 volume()
 }catch{tell('Audio tidak tersedia. Subtitel tetap aktif.')}
}
function volume(){if(!ac)return;for(let k in buses)buses[k].gain.setTargetAtTime(g.opts[k]*(k=='music'&&cut?.line!=null?.28:1),ac.currentTime,.08)}
function snd(hz=540,len=.13,power=.08,type='sine',end=0,delay=0,pan=0,bus='fx'){
 if(!ac)return
 let t=ac.currentTime+delay,n=type=='noise'?ac.createBufferSource():ac.createOscillator(),v=ac.createGain(),p=ac.createStereoPanner()
 if(type=='noise')n.buffer=noise;else{n.type=type;n.frequency.value=hz;if(end)n.frequency.exponentialRampToValueAtTime(end,t+len)}
 p.pan.value=clamp(pan,-1,1);n.connect(v);v.connect(p);p.connect(buses[bus]);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(power,t+min(len*.12,.04));v.gain.exponentialRampToValueAtTime(.0001,t+len);n.start(t);n.stop(t+len)
}
function bell(n){let hz=[392,523.25,659.25][n];snd(hz,1.8,.21);snd(hz*2.01,.7,.063)}
function hush(){voice?.stop();voice=null;lip=0}
async function speak(i){hush();if(!ac||i==null)return;let c=cut;try{let buffer=await ac.decodeAudioData(bytes(DATA.voice[i]).buffer);if(c!==cut)return;voice=ac.createBufferSource();voice.buffer=buffer;voice.connect(meter);voice.start()}catch{tell('Klip tidak dapat diputar.')}}
const wave=new Uint8Array(512)
function audioUpdate(){
 if(!ac)return;let t=ac.currentTime
 if(voice){meter.getByteTimeDomainData(wave);lip=clamp((Math.max(...wave)-Math.min(...wave)-7)/90)}
 if(t<nextBeat)return
 let speed=battle?.31:dream?.72:.61,base=[196,220,164.81,174.61,146.83][A.id%5]*(night?.89:1),pat=dream?[2,0,4,7,4,0,2,7]:battle?[0,7,3,5,12,7,3,10]:[0,7,12,14,9,7,2,4,0,12,16,19,14,7,9,2]
 let f=base*2**(pat[notes%pat.length]/12)
 snd(f,speed*3,.084,'sine',0,0,.1,'music');if(notes%4==0)snd(base/2,speed*5,.11,'triangle',0,0,-.25,'music')
 if(notes%8==1)snd(f*2,.74,.024,'sine',0,.18,-.53,'music')
 if(notes%9==2&&!battle){let call=night?2900:1900;snd(call,.16,.018,'sine',call*1.21,.06,.7,'amb');snd(call,.19,.016,'sine',call*.9,.28,.56,'amb')}
 if(notes%12==4&&focus)snd(S[focus.pet.id].pitch,.44,.08,'triangle',S[focus.pet.id].pitch*1.9,0,sin(angle(player,focus)-yaw))
 for(let [k,v] of Object.entries({wind:wind.speed*.012,water:boat||A.y<10?.078:.007,rain:shielded?0:wet*.092,roof:shielded?wet*.12:0,fire:burning()?.16:0}))ambients[k].gain.setTargetAtTime(v,t,.4)
 notes++;nextBeat=t+speed
}
function footfall(p){
 const pan=sin(g.steps)*.24
 if(A.id===4&&!p.swim){
  snd(132,.16,.064,'triangle',64,0,pan);snd(283,.07,.032,'sine',158,.025,pan)
 }else if(p.swim||wet>.42||A.b==='rawa'){
  snd(180,.19,.068,'noise',0,0,pan);snd(168,.15,.042,'sine',384,.035,pan)
 }else if([22,23,30].includes(A.id)){
  snd(0,.29,.051,'noise',0,0,pan)
 }else{
  snd(97,.085,.043,'noise',0,0,pan);snd(133,.12,.044,'triangle',65,0,pan)
  if(cave(A.id))snd(115,.24,.022,'triangle',57,.137,-pan)
 }
}
