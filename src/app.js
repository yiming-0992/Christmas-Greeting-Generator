'use strict';
const $=id=>document.getElementById(id);
const film=$('film'),overlay=$('overlay'),ctx=overlay.getContext('2d',{willReadFrequently:true}),player=$('player');
let busy=false,controller,card,loaded=false,still=true,timer,savedURL,raf=0,drag=false,resume=false;
const setIcon=(id,kind)=>$(id).querySelector('use').setAttribute('href','#'+kind);
const setButton=(id,text)=>$(id).querySelector('span').textContent=text;
function randomSeed(x){return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
function decorate(){
 const sky=$('sky'),s=sky.getContext('2d');sky.width=1800;sky.height=1100;
 let r=randomSeed(31225);
 for(let i=0;i<1070;i++){
   const x=r()*1800,y=r()*1100;
   s.fillStyle=r()>.7?'#f8d293':'#ace4ff';s.globalAlpha=.1+r()*.48;
   if(i%35===0)star(s,x,y,2+3*r());
   else{s.beginPath();s.arc(x,y,.23+Math.pow(r(),4)*1.4,0,7);s.fill()}
 }
 const g=$('sprig').getContext('2d');g.lineCap='round';
 function twig(x,y,X,Y,n){
   let dx=X-x,dy=Y-y,h=Math.hypot(dx,dy);dx/=h;dy/=h;
   g.strokeStyle='#795b36';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
   for(let i=0;i<n;i++){
     let t=.02+.96*i/n,u=x+dx*h*t,v=y+dy*h*t;
     for(let sign of [-1,1]){
       let a=.23+r()*.73,b=(.63+r()*.45)*(48+53*(1-t)),z=sign*a;
       g.strokeStyle=['#225349','#426751','#617e5e','#183d38','#728768'][Math.floor(r()*5)];g.globalAlpha=.48+r()*.44;g.lineWidth=1.4+r()*2.5;
       g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+b*.35*(dx-dy*z*1.65),v+b*.35*(dy+dx*z*1.65),u+b*(dx-dy*z),v+b*(dy+dx*z));g.stroke()
     }
   }g.globalAlpha=1;
 }
 twig(542,-19,145,73,85);twig(559,12,390,225,57);twig(424,14,222,138,49);twig(513,3,281,176,55);twig(548,51,476,256,50);
 for(let [x,y,a] of [[367,85,16],[399,109,19],[351,119,16],[420,83,15],[455,173,13],[485,164,13],[223,72,11],[245,91,13]]){
   let f=g.createRadialGradient(x-a*.37,y-a*.5,0,x,y,a);f.addColorStop(0,'#ffc39b');f.addColorStop(.21,'#c14129');f.addColorStop(1,'#7a1915');g.fillStyle=f;g.beginPath();g.arc(x,y,a,0,7);g.fill()
 }
 for(let [x,y,a] of [[135,138,10],[73,87,6],[301,248,11],[202,173,5],[391,272,6]]){g.fillStyle='#c09b56';star(g,x,y,a)}
}
let prevTime=-1,prevCard=null,prevMode;
function paint(t){
 const phase=t<10?0:t>=13.98&&t<14.5?13.98:t;
 if(phase!==prevTime||card!==prevCard){
   if(phase||prevTime>0){ctx.clearRect(0,0,780,1080);drawLetter(ctx,t,card)}
   prevTime=phase;prevCard=card;
 }
 if($('cardBack').hidden===still)$('cardBack').hidden=!still;
 $('seek').value=t;$('seek').style.setProperty('--pos',t/15*100+'%');
 const stamp='00:'+String(Math.floor(t+.00005)).padStart(2,'0');
 if($('clock').textContent!==stamp)$('clock').textContent=stamp;
 const mode=still?'片尾效果 · 祝福从第 10 秒浮现':t<10?'影片预览 · 祝福从第 10 秒浮现':'影片预览 · 圣诞祝福';
 if(mode!==prevMode){$('scene').textContent=mode;prevMode=mode}
}
function previewButtons(){
 const playing=!film.paused&&!film.ended;
 setIcon('toggle',playing?'pause':'play');$('toggle').title=playing?'暂停':still?'从头播放':'播放';$('toggle').setAttribute('aria-label',$('toggle').title);
 $('surface').setAttribute('aria-label',$('toggle').title);
 setIcon('preview',playing?'pause':'play');setButton('preview',playing?'暂停':still||film.ended?'预览':'重播');
}
function tick(){
 paint(still?13.35:film.currentTime);if(!film.paused)raf=requestAnimationFrame(tick);
}
function showCard(){
 film.pause();still=true;
 if(loaded&&film.currentTime>0)film.currentTime=0;
 paint(13.35);previewButtons();
}
function play(reset=false){
 if(!loaded||busy)return;
 if((reset||still||film.ended||film.currentTime>=14.99)&&film.currentTime!==0)film.currentTime=0;
 still=false;
 film.play().catch(e=>{if(e.name!=='AbortError')$('status').textContent='播放受阻，请再点一次预览。'});
}
function toggle(){film.paused?play():film.pause()}
function clearSaved(){
 if(savedURL){URL.revokeObjectURL(savedURL);savedURL=null}
 $('status').replaceChildren();
}
function update(){
 let name=$('who'),words=$('words');
 const nm=letters(name.value.slice(0,512)).slice(0,12).join('');
 const txt=letters(words.value.slice(0,1024).split('\n').slice(0,4).join('\n')).slice(0,36).join('');
 const clippedName=nm!==name.value,clippedNote=txt!==words.value;
 if(clippedName)name.value=nm;
 if(clippedNote)words.value=txt;
 $('nc').textContent=letters(nm).length+' / 12';
 $('wc').textContent=letters(txt).length+' / 36';
 card=createLetter(nm.trim(),txt.trim());
 clearSaved();showCard();
 if(clippedName||clippedNote)$('status').textContent=clippedName?'姓名已保留前 12 个字，请确认。':'祝福已截短，请确认。最多 36 个字，含换行，最多 4 行。';
}
function boot(){
 source=new Blob(parts,{type:'video/mp4'});parts.length=0;
 sourceURL=URL.createObjectURL(source);film.src=sourceURL;
 film.addEventListener('loadeddata',()=>{loaded=true;showCard();$('loading').hidden=true;$('preview').disabled=$('save').disabled=false},{once:true});
 film.addEventListener('seeked',()=>{

   paint(still?13.35:film.currentTime);
 });
 film.addEventListener('error',()=>{$('loading').hidden=false;$('loading').textContent='无法读取影片，请用电脑 Chrome 或 Edge 打开完整文件。'});
}
decorate();update();
film.onplay=()=>{cancelAnimationFrame(raf);tick();previewButtons();wake()};
film.onpause=()=>{cancelAnimationFrame(raf);paint(still?13.35:film.currentTime);previewButtons();wake()};
film.onended=()=>{showCard();wake()};
$('preview').onclick=()=>film.paused?play(true):film.pause();
$('toggle').onclick=$('surface').onclick=toggle;
$('seek').onpointerdown=()=>{resume=!film.paused;drag=true;film.pause()};
$('seek').oninput=()=>{if(loaded&&!busy){still=false;film.currentTime=+$('seek').value;paint(still?13.35:film.currentTime);previewButtons()}};
function endSeek(){if(drag&&resume)play();drag=false}
window.addEventListener('pointerup',endSeek);window.addEventListener('pointercancel',endSeek);
for(let field of [$('who'),$('words')]){
 field.addEventListener('input',e=>{if(!e.isComposing)update()});
 field.addEventListener('compositionend',update);
}
$('sound').onclick=()=>{
 film.muted=!film.muted;setIcon('sound',film.muted?'mute':'speaker');setButton('sound',film.muted?'音乐关闭':'音乐开启');$('sound').setAttribute('aria-pressed',String(!film.muted));
};
$('help').onclick=()=>{$('info').showModal()};
$('close').onclick=()=>$('info').close();
$('info').onclick=e=>{const b=$('info').getBoundingClientRect();if(e.target===$('info')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))$('info').close()};
function wake(){
 player.classList.remove('quiet');clearTimeout(timer);
 if(!film.paused)timer=setTimeout(()=>player.classList.add('quiet'),2100)
}
player.onpointermove=player.onpointerdown=wake;
function fullUI(){
 const is=!!document.fullscreenElement||player.classList.contains('big');
 setIcon('expand',is?'exit':'full');$('expand').title=is?'退出全屏':'全屏';$('expand').setAttribute('aria-label',$('expand').title);wake()
}
$('expand').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(player.classList.contains('big'))player.classList.remove('big');
 else {try{await player.requestFullscreen()}catch{player.classList.add('big')}}
 fullUI()
};
document.onfullscreenchange=fullUI;
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&player.classList.contains('big')){player.classList.remove('big');fullUI()}
 if(e.code==='Space'&&!e.repeat&&e.target===document.body&&!$('info').open){e.preventDefault();toggle()}
});
function lock(yes){
 busy=yes;
 for(let k of ['who','words','preview','save','toggle','seek','surface'])$(k).disabled=yes;
 $('progress').hidden=!yes;
}
$('cancel').onclick=()=>controller?.abort();
$('save').onclick=async()=>{
 if(!loaded||busy)return;
 if(!window.VideoEncoder||!window.VideoDecoder||!window.VideoFrame){$('status').textContent='当前浏览器不支持逐帧导出。请用电脑上的最新版 Chrome 或 Edge 打开此文件。';return}
 clearSaved();showCard();lock(true);
 const signal=(controller=new AbortController()).signal;
 const report=i=>{$('pct').textContent=Math.min(99,Math.floor(i/9))+'%';$('progress').querySelector('progress').value=i};
 try{
   report(0);$('progress').querySelector('strong').textContent='正在导出';
   await document.fonts.ready;
   let blob;
   try{blob=await exportMovie(card,signal,report,false)}
   catch(e){
     signal.throwIfAborted();console.warn(e);
     $('progress').querySelector('strong').textContent='切换编码器';report(0);
     blob=await exportMovie(card,signal,report,true)
   }
   signal.throwIfAborted();
   const link=document.createElement('a');
   link.download='冬夜星芒'+(card.name?'-'+card.name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_'):'')+'.mp4';
   link.href=savedURL=URL.createObjectURL(blob);link.textContent='再次保存';
   $('status').append('已生成带音乐的 MP4。',link);link.click();
 }catch(e){
   if(signal.aborted)$('status').textContent='已取消导出，可以继续编辑。';
   else{console.error(e);$('status').textContent='导出未完成。请关闭占用较多内存的标签页，用电脑上的最新版 Chrome 或 Edge 重试。'}
 }finally{lock(false);controller=null}
};

