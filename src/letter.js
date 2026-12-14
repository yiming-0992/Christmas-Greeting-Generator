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
function drawLetter(c,t,card){
 if(t<10||t>=15)return;
 const {name,fs,size,lines}=card,x=342;
 const out=1-ease((t-14.5)/.5);
 c.save();c.globalAlpha=out*ease((t-10)/.52);c.textAlign='center';c.textBaseline='middle';
 const sh=c.createLinearGradient(0,0,767,0);
 sh.addColorStop(0,'rgba(1,10,24,.8)');sh.addColorStop(.62,'rgba(2,11,26,.72)');sh.addColorStop(1,'rgba(2,10,22,0)');
 c.fillStyle=sh;c.fillRect(0,0,772,1080);
 const gap=size*1.55,top=526-(165+lines.length*gap+(name?fs:0))/2;
 const part=(start,fn)=>{
   let p=ease((t-start)/.54);c.save();c.globalAlpha=p*out;c.translate(x,top+21*(1-p));fn();c.restore();
 };
 part(10,()=>{
   c.fillStyle='#ffda91';star(c,0,-10,13);star(c,-29,-10,4);star(c,29,-10,4);
   for(let a of [-1,1]){c.save();c.scale(a,1);const g=c.createLinearGradient(42,0,191,0);g.addColorStop(0,'#deb778');g.addColorStop(1,'rgba(222,183,120,0)');c.fillStyle=g;c.fillRect(42,-11,155,1.5);c.restore()}
   c.font='500 25px Georgia,serif';c.letterSpacing='5.5px';c.fillStyle='#ffdfa5';c.fillText('MERRY CHRISTMAS',2,47);
 });
 if(name)part(10.16,()=>{
   c.font='600 '+fs+'px '+serif;
   const sweep=(t-10.55)*240-368;
   const g=c.createLinearGradient(sweep-150,0,sweep+150,0);
   g.addColorStop(0,'#ffdda0');g.addColorStop(.5,'#fffbed');g.addColorStop(1,'#ffdda0');
   c.fillStyle=g;c.shadowColor='#f79d3944';c.shadowBlur=19;c.fillText(name,0,107+fs*.48,540);
 });
 lines.forEach((line,i)=>part(10.4+i*.085,()=>{
   c.font='500 '+size+'px '+serif;c.fillStyle='#fff7e8';c.shadowBlur=10;c.shadowColor='#000b';
   c.fillText(line,0,(name?153+fs:112)+i*gap,552);
 }));
 c.restore();
}
