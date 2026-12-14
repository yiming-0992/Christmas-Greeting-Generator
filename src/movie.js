// Local MP4 data is consumed in bounded chunks. The in-memory URL is also the preview source.
const parts=[];
let source, sourceURL;
const from64=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);let str=atob(s),b=new Uint8Array(str.length);for(let i=0;i<str.length;i++) b[i]=str.charCodeAt(i);return b};
const atoms=Object.fromEntries(Object.entries(index.atoms).map(([k,b])=>[k,from64(b)]));
function ingest(script){
 const chunk=script.previousElementSibling;
 parts.push(new Blob([from64(chunk.textContent)]));
 chunk.remove();script.remove();
}
const frameUS=n=>Math.round(n*1000000/60);
const delay=n=>new Promise(resolve=>setTimeout(resolve,n));
function packMovie(samples,desc,colour){
 const join=(...a)=>{let x=new Uint8Array(a.reduce((n,b)=>n+b.length,0)),i=0;for(let b of a){x.set(b,i);i+=b.length}return x};
 const ints=(...v)=>{const b=new Uint8Array(v.length*4),d=new DataView(b.buffer);v.forEach((x,i)=>d.setUint32(i*4,x));return b};
 const ascii=s=>new TextEncoder().encode(s);
 const box=(k,...chunks)=>{const len=8+chunks.reduce((a,b)=>a+b.length,0);return join(ints(len),ascii(k),...chunks)};
 const table=(k,n,...v)=>box(k,ints(0,n,...v));
 const keys=[],offsets=[],vs=[],as=[],payload=[];
 let size=0,ai=0,vi=0;
 for(const [n,s] of samples.entries()){
   if(s.key)keys.push(n+1);
   offsets.push(s.frame-n);
 }
 if(!desc||keys[0]!==1||samples.length!==900||new Set(samples.map(s=>s.frame)).size!==900||samples.some(s=>s.frame<0||s.frame>=900))throw Error('帧数不完整，已停止保存。');
 // Audio is copied byte for byte, including the AAC encoder trim from the source edit list.
 while(ai<index.audio.length || vi<samples.length){
   if(ai<index.audio.length && (vi===samples.length || (ai-1)*1024<=vi*800)){
     const [pos,len]=index.audio[ai++];as.push(size);payload.push(source.slice(pos,pos+len));size+=len;
   }else{
     const s=samples[vi++];vs.push(size);payload.push(s.bytes);size+=s.bytes.length;
   }
 }
 const shift=-Math.min(...offsets), timing=[];
 for(let x of offsets){const off=(x+shift)*256;if(timing.length&&timing.at(-1)===off)timing[timing.length-2]++;else timing.push(1,off)}
 const d=atoms;
 const col=colour||{};
 const mat=col.matrix==='bt709'?1:col.matrix==='bt470bg'?5:6;
 const colorBox=box('colr',ascii('nclx'),new Uint8Array([0,1,0,col.transfer==='iec61966-2-1'?13:1,0,mat,col.fullRange?128:0]));
 const stsd=box('stsd',ints(0,1),box('avc1',d.avc1,box('avcC',desc),colorBox));
 const sc=table('stsc',1,1,1,1);
 const makeMoov=base=>{
   const chunks=arr=>table('stco',arr.length,...arr.map(x=>base+x));
   const vt=box('stbl',stsd,table('stts',1,900,256),...(shift?[table('ctts',timing.length/2,...timing)]:[]),table('stss',keys.length,...keys),sc,box('stsz',ints(0,0,900,...samples.map(s=>s.bytes.length))),chunks(vs));
   const vedit=shift?box('edts',table('elst',1,384000*15,shift*256,65536)):new Uint8Array();
   const vtTrack=box('trak',d.tkhd,vedit,box('mdia',d.mdhd,d.hdlr,box('minf',d.vmhd,d.dinf,vt)));
   const at=box('stbl',d.astsd,d.astts,sc,d.astsz,chunks(as));
   const atTrack=box('trak',d.atkhd,d.aedit,box('mdia',d.amdhd,d.ahdlr,box('minf',d.smhd,d.dinf,at)));
   return box('moov',d.mvhd,vtTrack,atTrack);
 };
 const moov=makeMoov(d.ftyp.length+makeMoov(0).length+8);
 return new Blob([d.ftyp,moov,ints(8+size),ascii('mdat'),...payload],{type:'video/mp4'});
}
async function exportMovie(card,signal,progress,software){
 const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:false});
 const samples=[];
 let err,desc,color,rendered=0,last=Date.now(),codec,decoder;
 const fail=e=>{err=e};
 const check=()=>{signal.throwIfAborted();if(err)throw err;if(Date.now()-last>70000)throw Error('编码器长时间未响应')};
 function report(chunk,meta){
   try{
     if(meta?.decoderConfig?.description){
       const next=new Uint8Array(meta.decoderConfig.description);
       if(desc && (desc.length!==next.length||desc.some((v,i)=>v!==next[i])))throw Error('编码参数发生变化');
       desc=next;color=meta.decoderConfig.colorSpace;
     }
     const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);
     samples.push({bytes,key:chunk.type==='key',frame:Math.round(chunk.timestamp*60/1e6)});
     if(samples.length%5===0)progress(samples.length);
     last=Date.now();
   }catch(e){fail(e)}
 }
 function composite(frame){
   try{
     check();
     const n=Math.round(frame.timestamp*60/1e6);
     if(n!==rendered)throw Error('解码帧顺序异常');
     ctx.drawImage(frame,0,0,1920,1080);
     drawLetter(ctx,n/60,card);
     const final=new VideoFrame(canvas,{timestamp:frameUS(n),duration:frameUS(n+1)-frameUS(n)});
     try{codec.encode(final,{keyFrame:n%120===0})}finally{final.close()}
     rendered++;
   }catch(e){fail(e)}finally{frame.close()}
 }
 try{
   const configs=[];
   for(const id of ['avc1.64002a','avc1.4d402a','avc1.42002a']){
     configs.push({codec:id,width:1920,height:1080,framerate:60,bitrate:56000000,bitrateMode:'variable',latencyMode:'quality',hardwareAcceleration:software?'prefer-software':'prefer-hardware',avc:{format:'avc'}});
   }
   if(!software)configs.push({...configs[0],hardwareAcceleration:'no-preference'});
   let config;for(const c of configs){try{if((await VideoEncoder.isConfigSupported(c)).supported){config=c;break}}catch{}}
   if(!config)throw Error('当前浏览器缺少 H.264 编码器');
   codec=new VideoEncoder({output:report,error:fail});codec.configure(config);
   decoder=new VideoDecoder({output:composite,error:fail});
   decoder.configure({codec:'avc1.'+Array.from(atoms.avcC.slice(1,4),n=>n.toString(16).padStart(2,'0')).join(''),description:atoms.avcC,hardwareAcceleration:software?'prefer-software':'no-preference'});
   // Read in decoding order and preserve presentation timestamps. Limit frames in flight.
   for(let i=0;i<900;i+=12){
     check();
     const batch=index.video.slice(i,i+12),first=batch[0][0],end=batch.at(-1);
     const buffer=new Uint8Array(await source.slice(first,end[0]+end[1]).arrayBuffer());
     for(const [j,[p,l,n,key]] of batch.entries()){
       while(i+j-samples.length>40||decoder.decodeQueueSize>12||codec.encodeQueueSize>8){check();await delay(5)}
       check();
       decoder.decode(new EncodedVideoChunk({type:key?'key':'delta',timestamp:frameUS(n),duration:frameUS(n+1)-frameUS(n),data:buffer.subarray(p-first,p-first+l)}));
     }
   }
   await decoder.flush();check();await codec.flush();check();
   return packMovie(samples,desc,color);
 }finally{
   if(decoder&&decoder.state!=='closed')decoder.close();
   if(codec&&codec.state!=='closed')codec.close();
   canvas.width=1;
 }
}
