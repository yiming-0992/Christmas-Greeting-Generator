// Rebuild the silent 900-frame master with a local Chrome / Edge and FFmpeg.
// No remote dependencies. The loopback server serves only this scene.
'use strict';
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const {randomUUID} = require('node:crypto');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'build');
fs.mkdirSync(out, {recursive:true});
const candidates = [
  process.env.CHROME_PATH,
  ...[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA]
    .filter(Boolean).flatMap(base=>['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe'].map(f=>path.join(base,f))),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'
];
const chrome = candidates.find(f=>f && fs.existsSync(f));
if(!chrome) throw Error('Set CHROME_PATH to the executable of a WebGL2-enabled Chrome or Edge.');
const prefix='/'+randomUUID()+'/';
async function renderFrames(){
  async function send(p,body) {
    const response = await fetch(p,{method:'POST',body});
    if(!response.ok)throw Error('Frame rejected: '+response.status);
  }
  try{
    await document.fonts.ready;
    if(!window.ready)throw Error('WebGL2 initialization failed');
    const g=document.querySelector('#gl').getContext('webgl2');
    const pixels=new Uint8Array(1920*1080*4);
    for(let n=0;n<900;n++){
      window.render(n/60);
      if(g.isContextLost())throw Error('WebGL context lost');
      g.readPixels(0,0,1920,1080,g.RGBA,g.UNSIGNED_BYTE,pixels);
      if(g.getError()!==g.NO_ERROR)throw Error('GPU readback failed');
      await send('frame/'+n,pixels);
    }
    await send('done','');
  }catch(e){await send('error',String(e))}
}
const html=fs.readFileSync(path.join(root,'film/scene.html'),'utf8').replace('</body>','<script>('+renderFrames.toString()+')()</script></body>');
const cache=fs.mkdtempSync(path.join(os.tmpdir(),'winter-nocturne-'));
let browser,encoder,watchdog,finished=false,count=0;
function finish(error){
  if(finished)return;
  finished=true;clearTimeout(watchdog);
  if(error){console.error(error);process.exitCode=1;encoder?.kill()}
  server.close();server.closeAllConnections();
  browser?.kill();
}
function resetTimeout(){
  clearTimeout(watchdog);
  watchdog=setTimeout(()=>finish(Error('No progress for 120 seconds')),120000);
}
const server=http.createServer(async(req,res)=>{
  try{
    if(req.url===prefix && req.method==='GET'){
      res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'});res.end(html);return;
    }
    if(!req.url.startsWith(prefix)||req.method!=='POST'){res.writeHead(404).end();return}
    const action=req.url.slice(prefix.length);
    if(action==='done' && count===900){res.end('ok');encoder.stdin.end();return}
    if(action==='error'){let msg='';for await(const part of req)msg+=part;throw Error(msg.slice(0,256))}
    if(action!=='frame/'+count || count>=900 || Number(req.headers['content-length'])!==8294400){
      res.writeHead(400).end();return
    }
    const blocks=[];for await(const b of req)blocks.push(b);
    const data=Buffer.concat(blocks);
    if(data.length!==8294400)throw Error('Unexpected RGBA length');
    if(!encoder.stdin.write(data))await once(encoder.stdin,'drain');
    if(++count%60===0)console.log(count+'/900');
    resetTimeout();res.end('ok');
  }catch(e){finish(e)}
});
server.on('error',finish);
server.listen(0,'127.0.0.1',()=>{
  resetTimeout();
  encoder=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-framerate','60','-i','pipe:0',
    '-vf','vflip,scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','14','-preset','fast','-threads','5',
    '-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',path.join(out,'silent.mp4')],
    {stdio:['pipe','inherit','inherit'],windowsHide:true});
  encoder.on('error',finish);encoder.stdin.on('error',finish);
  encoder.once('close',code=>finish(code===0&&count===900?null:Error('FFmpeg stopped at frame '+count)));
  browser=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking',
    '--window-size=1920,1080','--user-data-dir='+cache,'http://127.0.0.1:'+server.address().port+prefix],{windowsHide:true,stdio:'ignore'});
  browser.on('error',finish);browser.once('close',()=>{if(count<900)finish(Error('Browser exited early'))});
});
process.once('SIGINT',()=>finish(Error('Interrupted')));
process.on('exit',()=>{
  // Only remove the unique scratch profile returned by mkdtemp above.
  if(path.dirname(path.resolve(cache))!==path.resolve(os.tmpdir())||!path.basename(cache).startsWith('winter-nocturne-'))return; try {fs.rmSync(cache,{recursive:true,force:true,maxRetries:4,retryDelay:250})}catch{console.warn('Temporary profile: '+cache)}
});

