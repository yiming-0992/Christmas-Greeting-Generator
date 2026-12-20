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
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const letters=s=>Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(s),x=>x.segment);
const serif='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';
function star(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r*1.45);
 for(let i=0;i<4;i++){
  const p=(i+1)*Math.PI/2;
  c.quadraticCurveTo(x,y,x+Math.sin(p)*r,y-Math.cos(p)*r*1.45);
 }c.fill()
}
function createLetter(name,note){
 const ctx=document.createElement('canvas').getContext('2d');
 const body=s=>'500 '+s+'px '+serif;
 const wrap=size=>{
   ctx.font=body(size);const lines=[];
   const wordSeg=new Intl.Segmenter('zh',{granularity:'word'});
   for(let line of note.split('\n')){
     const chars=letters(line.trim()),n=chars.length;
     if(!n)continue;
     const ends=new Set(Array.from(wordSeg.segment(line.trim()),x=>x.index+x.segment.length));
     const dp=Array(n+1).fill(Infinity),stop=Array(n).fill(n);
     dp[n]=0;
     const punct=/^[，。、！？”」：…!?.,；]$/;
     for(let i=n-1;i>=0;i--){
       for(let j=i+1;j<=n;j++){
         let row=chars.slice(i,j).join('').trim();
         const width=ctx.measureText(row).width;
         if(width>548&&j>i+1)break;
         if(width>513&&!punct.test(chars[j-1])&&j>i+1)continue;
         let penalty=2.8+(1-width/530)**2;
         if(punct.test(chars[j-1]))penalty-=.36;
         if(j<n&&punct.test(chars[j]))penalty+=4;
         if(!ends.has(chars.slice(0,j).join('').length))penalty+=.62;
         if(j===n && i>0 && j-i<3)penalty+=1.3;
         if(penalty+dp[j]<dp[i]){dp[i]=penalty+dp[j];stop[i]=j}
       }
     }
     for(let i=0;i<n;i=stop[i]){
       const row=chars.slice(i,stop[i]).join('').trim();
       if(row)lines.push(row)
     }
   }
   return lines;
 };
 let size=48,lines=wrap(size);
 while(size>34&&lines.length>4)lines=wrap(size-=2);
 let fs=94;ctx.font='600 '+fs+'px '+serif;
 while(fs>40&&ctx.measureText(name).width>532)ctx.font='600 '+(fs-=2)+'px '+serif;
 return {name,fs,size,lines}
}

// One layout engine is used for the final frame, playback and export.
function makeCard(name,note,sender,layout,start){
 const data={name,note,sender,layout,start};
 if(layout==='none'||!(name||note||sender))return {...data,layout:'none'};
 if(layout==='left')return {...data,...createLetter(name,note)};
 const text=name+(name&&note&&!/[，。！：、,!:]$/.test(name)?'，':'')+note;
 const rows=text.split('\n').map(x=>x.trim()).filter(Boolean);
 const lines=[];
 for(const row of rows){
   const chars=letters(row);
   if(chars.length<=33){lines.push(row);continue}
   let i=Math.ceil(chars.length/2);
   const cuts=chars.map((x,k)=>/[，。！、？；,!?]/.test(x)?k+1:0).filter(x=>x>8&&x<=32&&chars.length-x<=32).sort((a,b)=>Math.abs(a-i)-Math.abs(b-i));
   i=cuts[0]||i;
   if(/^[，。！、？；,!?]$/.test(chars[i]))i++;
   lines.push(chars.slice(0,i).join(''),chars.slice(i).join(''));
 }
 return {...data,lines};
}
function drawLetter(c,t,d){
 const {layout,start,name,lines,sender,size,fs}=d;
 if(layout==='none'||t<=start)return;
 const left=layout==='left',k=left?1:0,out=1-ease((t-14.61)/.39),alpha=ease((t-start)/.72)*out;
 const x=left?342:960;
 c.save();c.textAlign='center';c.textBaseline='middle';
 function line(text,y,font,color,tracking,max,delay=0){
  const q=ease((t-start-delay)/.62);
  c.save();c.globalAlpha=out*q;c.fillStyle=color;c.font=font;
  c.letterSpacing=tracking+'px';c.shadowColor='#010617';c.shadowBlur=9;
  c.fillText(text,x+tracking/2,y+15*(1-q),max);c.restore()
 }
 function gold(y,tracking,sz){
   line('MERRY CHRISTMAS',y,sz+'px Georgia,serif','#ffdc9b',tracking,450,0);
   if(!left){
     c.save();c.globalAlpha=alpha;c.fillStyle='#f3cd8f';
     for(const sign of [-1,1])star(c,x+sign*202,y+2,5);c.restore();
   }
 }
 c.globalAlpha=alpha;
 if(left){
   let g=c.createLinearGradient(0,0,748,0);
   g.addColorStop(0,'#020918ce');g.addColorStop(.6,'#020a1bbc');g.addColorStop(1,'#020b1b00');
   c.fillStyle=g;c.fillRect(0,0,748,1080);
   const gap=1.52*size;
   let y=510-(106+(name?fs+48:0)+Math.max(0,lines.length-1)*gap+(sender?86:0))/2;
   c.fillStyle='#ffda91';star(c,x,y,13);
   for(let s of [-1,1]){
    star(c,x+s*28,y,4);const g=c.createLinearGradient(x+s*40,y,x+s*190,y);g.addColorStop(0,'#dcb475');g.addColorStop(1,'#deb77800');c.fillStyle=g;c.fillRect(x+s*40,y,150*s,1.5)
   }
   gold(y+56,5.6,25);y+=132;
   if(name){
     const a=x+(t-start-.48)*260-350,g=c.createLinearGradient(a-145,0,a+145,0);
     g.addColorStop(0,'#ffda99');g.addColorStop(.5,'#fffbed');g.addColorStop(1,'#ffda99');
     line(name,y+fs*.37,'600 '+fs+'px '+serif,g,2,538,.13);y+=fs+52
   }
   lines.forEach((text,i)=>line(text,y+i*gap,size+'px '+serif,'#fff7e8',1,550,.32+i*.08));
   if(sender)line('—  '+sender,y+Math.max(0,lines.length-1)*gap+(lines.length?88:10),'34px '+serif,'#ffdb9b',2,538,.52)
 }else{
   const sz=lines.length>2?31:36,gap=sz+12,bottom=sender?974:1007;
   const first=bottom-gap*Math.max(0,lines.length-1);
   const y=first-55;
   const g=c.createLinearGradient(0,y-102,0,1080);
   g.addColorStop(0,'#03091800');g.addColorStop(.52,'#030916bd');g.addColorStop(1,'#020913e0');
   c.fillStyle=g;c.fillRect(0,y-102,1920,1182-y);
   gold(y,8,22);
   lines.forEach((row,i)=>line(row,first+gap*i,sz+'px '+serif,'#fff1d7',3.4,1450,.12+.075*i));
   if(sender)line('—  '+sender,lines.length?1027:982,'29px '+serif,'#ffda9a',2.6,640,.36)
 }
 c.restore()
}

