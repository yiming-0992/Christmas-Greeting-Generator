const $=id=>document.getElementById(id);
const film=$('film'),player=$('player'),view=$('view').getContext('2d',{alpha:false}),overlay=$('overlay').getContext('2d');
const titles=/*@titles*/[];
const starts=/*@starts*/[];
const icon=(id,k)=>$(id).querySelector('use').setAttribute('href','#'+k);
let scene=0,engine,glCanvas,card,mode='auto',still=true,busy=false,raf,drag=false,resume=false,time=13.35,controller,savedURL,timer;
let custom,originalAudio,originalIndex=index,originalAtoms=atoms,trackURL;
const themes=()=>Array.from($('gallery').children);
const modes=()=>Array.from($('modes').children);
const fields=['who','words','sender'];
function clearSaved(){
 if(savedURL)URL.revokeObjectURL(savedURL);
 savedURL=null;$('status').replaceChildren()
}
function tidy(el,limit){
 let chars=letters(el.value.replace(/\r/g,''));
 if(el.id==='words'){
    let n=0;chars=chars.filter(c=>c==='\n'||++n<=limit).join('').split('\n').slice(0,4).join('\n');
 }else chars=chars.slice(0,limit).join('');
 if(chars!==el.value)el.value=chars;
 return letters(chars.replace(/\n/g,'')).length+' / '+limit
}
function update(){
 clearSaved();
 $('nc').textContent=tidy($('who'),12);$('wc').textContent=tidy($('words'),36);$('sc').textContent=tidy($('sender'),12);
 const pref=[0,2].includes(scene)?'left':'bottom',layout=mode==='auto'?pref:mode;
 $('autoHint').textContent=mode==='auto'?'当前为'+(pref==='left'?'左侧':'底部'):'';
 modes().forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 card=makeCard(...fields.map(id=>$(id).value.trim()),layout,starts[scene]);
 $('scene').innerHTML=titles[scene]+'<small>　/　'+(card.layout==='none'?'无文字':starts[scene].toFixed(1).replace(/\.0$/,'')+' 秒浮现祝福')+'</small>';
}
// Keep one live GPU context. Releasing it also frees the previous HDR buffers.
function loadScene(i){
 if(engine&&scene===i)return;
 if(glCanvas)glCanvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
 engine=null;scene=i;
 glCanvas=document.createElement('canvas');glCanvas.width=1920;glCanvas.height=1080;
 engine=engines[i](glCanvas);
}
function drawFilm(ctx,t,preview){
 engine(t,preview);
 if(glCanvas.getContext('webgl2').isContextLost())throw Error('显卡资源不足，请重选主题。');
 ctx.drawImage(glCanvas,0,0);
}
function fail(e){
 film.pause();$('loading').hidden=true;
 $('status').textContent=e.message||String(e);console.error(e)
}
function paint(t,redraw=true){
 if(busy||!engine)return;
 time=Math.min(15,Math.max(0,t));
 try{if(redraw)drawFilm(view,Math.min(899/60,time),true)}
 catch(e){engine=null;fail(e);return}
 overlay.clearRect(0,0,1920,1080);drawLetter(overlay,time,card);
 $('seek').value=time;$('seek').style.setProperty('--pos',time/15*100+'%');
 $('clock').textContent='00:'+String(Math.floor(time+.0001)).padStart(2,'0');
}
function showEnd(refresh=false){
 film.pause();const redraw=!still||refresh;still=true;
 paint(13.35,redraw);sync()
}
function choose(i){
 if(busy)return;
 film.pause();clearSaved();
 themes().forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 try{loadScene(i);update();showEnd(true);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('view').animate([{opacity:.64},{opacity:1}],{duration:285,easing:'ease-out'});
 }catch(e){fail(e)}finally{$('loading').hidden=true}
}
function sync(){
 const paused=film.paused,kind=paused?'play':'pause';
 icon('toggle',kind);icon('preview',kind);
 $('toggle').setAttribute('aria-label',paused?'播放':'暂停');
 $('preview').querySelector('span').textContent=paused?'预览':'暂停';
}
function tick(){
 if(film.paused||busy||drag)return;
 paint(film.currentTime);raf=requestAnimationFrame(tick)
}
async function play(reset=false){
 if(busy||!engine||drag)return;
 if(!film.paused&&!reset){film.pause();return}
 if(still||reset||film.ended||time>=14.99){film.currentTime=0;still=false;paint(0)}
 try{await film.play()}catch(e){if(e.name!=='AbortError')fail(e)}
}
function lock(on){
 busy=on;
 for(const b of document.querySelectorAll('main button,main input,main textarea,#music'))if(b.id!=='cancel')b.disabled=on;
 $('progress').hidden=!on;
}
async function save(){
 if(busy||!engine)return;
 if(!window.VideoEncoder){$('status').textContent='导出需要支持 WebCodecs 的桌面 Chrome 或 Edge。';return}
 clearSaved();showEnd();lock(true);controller=new AbortController();
 const {signal}=controller;
 const progress=n=>{$('pct').textContent=Math.floor(n/9)+'%';$('progress').querySelector('progress').value=n};
 progress(0);
 try{
   if(custom&&!custom.audio)custom.audio=await encodeSong(custom.buffer,signal);
   const a=custom?.audio;
   source=a?.blob||originalAudio;index=a?.meta||originalIndex;atoms=a?.boxes||originalAtoms;
   let result;
   try{result=await exportMovie(card,signal,progress,false)}
   catch(e){signal.throwIfAborted();if(e.message.includes('显卡'))throw e;
    progress(0);$('status').textContent='正在用软件编码重试…';result=await exportMovie(card,signal,progress,true)}
   signal.throwIfAborted();
   const link=document.createElement('a');savedURL=URL.createObjectURL(result);link.href=savedURL;
   link.download=names[scene]+(card.layout!=='none'&&card.name?' · '+card.name.replace(/[\\/:*?"<>|]/g,''):'')+'.mp4';
   link.textContent='再次保存 MP4';$('status').replaceChildren('影片已生成，',link);link.click();
 }catch(e){$('status').textContent=signal.aborted?'已取消导出。':'导出失败。'+e.message;if(!signal.aborted)console.error(e)}
 finally{lock(false);controller=null}
}
function setup(){
 $('gallery').replaceChildren(...names.map((n,i)=>{
   const b=document.createElement('button'),img=new Image();img.alt='';img.src='data:image/jpeg;base64,'+thumbs[i];
   b.title=titles[i];b.append(img,n);b.onclick=()=>choose(i);return b;
 }));
 fields.forEach(id=>{
   const change=e=>{if(e.isComposing||busy)return;update();showEnd()};
   $(id).oninput=$(id).oncompositionend=change;
 });
 modes().forEach(b=>b.onclick=()=>{mode=b.dataset.mode;update();showEnd()});
 $('surface').onclick=$('toggle').onclick=$('preview').onclick=()=>play();
 $('restart').onclick=()=>play(true);
 $('loop').onclick=()=>{film.loop=!film.loop;$('loop').setAttribute('aria-pressed',film.loop)};
 $('sound').onclick=()=>{film.muted=!film.muted;icon('sound',film.muted?'mute':'speaker');$('sound').setAttribute('aria-pressed',!film.muted);$('sound').querySelector('span').textContent=film.muted?'音乐关闭':'音乐开启'};
 film.onplay=()=>{sync();cancelAnimationFrame(raf);tick()};
 film.onpause=()=>{cancelAnimationFrame(raf);sync()};
 film.onended=()=>{if(!drag&&!busy)showEnd(true)};
 const seek=$('seek');
 seek.onpointerdown=e=>{if(busy)return;seek.setPointerCapture(e.pointerId);drag=true;resume=!film.paused;film.pause()};
 seek.oninput=()=>{still=false;film.currentTime=+seek.value;paint(+seek.value)};
 seek.onlostpointercapture=()=>{drag=false;if(resume)play();resume=false};
 $('save').onclick=save;$('cancel').onclick=()=>controller?.abort();
 $('help').onclick=()=>$('info').showModal();
 $('music').onclick=()=>{$('audioMsg').textContent='';$('songs').showModal()};
 document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 $('expand').onclick=async()=>{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(player.classList.contains('big'))player.classList.remove('big');
   else try{await player.requestFullscreen()}catch{player.classList.add('big')}
   fullscreen()
 };
 function reveal(){clearTimeout(timer);player.classList.remove('quiet');timer=setTimeout(()=>player.classList.add('quiet'),3000)}
 function fullscreen(){const full=document.fullscreenElement||player.classList.contains('big');icon('expand',full?'exit':'full');$('expand').title=full?'退出全屏':'全屏';reveal()}
 document.onfullscreenchange=fullscreen;player.onpointermove=player.onpointerdown=reveal;
 document.onkeydown=e=>{
  if(e.key==='Escape'&&player.classList.contains('big')){player.classList.remove('big');fullscreen()}
  if(busy||e.isComposing||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||e.target.matches('textarea,input[type=text]'))return;
  if(e.code==='Space'||e.code==='KeyR'){e.preventDefault();play(e.code==='KeyR')}
 };
}
function setMusic(track){
 film.pause();clearSaved();if(trackURL)URL.revokeObjectURL(trackURL);
 custom=track;film.src=trackURL=URL.createObjectURL(track?.wav||originalAudio);
 $('track').textContent='当前配乐 · '+(track?.name||'冬夜星芒（原曲）');
 $('music').querySelector('span').textContent=track?'自选配乐':'选择配乐';
 $('songs').close();if(engine)showEnd()
}
function boot(data){
 decorate();setup();
 originalAudio=new Blob([from64(data)],{type:'audio/mp4'});setMusic(null);
 $('original').onclick=()=>setMusic(null);$('pick').onclick=()=>$('file').click();
 $('file').onchange=importSong;
 choose(0)
}


// Decode once, resample to the same clock as the film and reuse this PCM for preview and export.
function pcmWave(b){
 const bytes=new ArrayBuffer(44+b.length*4),v=new DataView(bytes);
 function text(p,s){for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))}
 text(0,'RIFF');v.setUint32(4,bytes.byteLength-8,true);text(8,'WAVEfmt ');v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,48000,true);v.setUint32(28,192000,true);
 v.setUint16(32,4,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,b.length*4,true);
 for(let ch=0;ch<2;ch++){const p=b.getChannelData(ch);
 for(let j=0;j<p.length;j++)v.setInt16(44+4*j+2*ch,Math.max(-1,Math.min(p[j],1))*32767,true)}
 return new Blob([bytes],{type:'audio/wav'})
}
let musicRequest=0;
async function importSong(){
 const f=$('file').files[0];if(!f)return;
 $('file').value='';const token=++musicRequest;
 $('audioMsg').textContent='正在读取本地配乐…';
 try{
   const mixer=new OfflineAudioContext(2,720000,48000),input=mixer.createBufferSource();
   input.buffer=await mixer.decodeAudioData(await f.arrayBuffer());
   const g=mixer.createGain(),end=Math.min(15,input.buffer.duration);
   g.gain.setValueAtTime(1,Math.max(0,end-.1));g.gain.linearRampToValueAtTime(0,end);
   input.connect(g).connect(mixer.destination);input.start(0);
   const buffer=await mixer.startRendering();
   if(token!==musicRequest||!$('songs').open||busy)return;
   setMusic({name:f.name,buffer,wav:pcmWave(buffer)});
 }catch{if(token===musicRequest)$('audioMsg').textContent='无法解码这个文件，请试试 MP3、M4A 或 WAV。'}
}
$('songs').onclose=()=>{musicRequest++};
async function encodeSong(buffer,signal){
 const config={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192000,aac:{format:'aac'}};
 if(!window.AudioEncoder||!(await AudioEncoder.isConfigSupported(config)).supported)throw Error('此浏览器不能编码 AAC，请恢复原曲或换用桌面 Chrome。');
 let problem;const chunks=[],encoder=new AudioEncoder({output:chunk=>{
   const a=new Uint8Array(chunk.byteLength);chunk.copyTo(a);chunks.push(a)
 },error:e=>{problem=e}});
 try{
   encoder.configure(config);
   for(let j=0;j<708;j++){
     signal.throwIfAborted();if(problem)throw problem;
     const data=new Float32Array(2048);
     if(j>0)for(let c=0;c<2;c++)data.set(buffer.getChannelData(c).subarray((j-1)*1024,j*1024),1024*c);
     const frame=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:1024,numberOfChannels:2,timestamp:Math.round(j*1024e6/48000),data});
     try{encoder.encode(frame)}finally{frame.close()}
     if(j%24===0)await delay(4)
   }
   await encoder.flush();if(problem)throw problem;
 }finally{if(encoder.state!=='closed')encoder.close()}
 // AAC-LC stereo at 48 kHz, 15 s with a 1024 sample priming edit. Rebuild the sample sizes and chunk offsets.
 if(chunks.length<705)throw Error('AAC 音频不完整');
 const astsz=originalAtoms.astsz.slice(),v=new DataView(astsz.buffer);
 chunks.length=705;
 let pos=0;
 const audio=chunks.map((a,i)=>{v.setUint32(20+i*4,a.length);const offset=pos;pos+=a.length;return [offset,a.length]});
 return {blob:new Blob(chunks),meta:{audio},boxes:{...originalAtoms,astsz}}
}


