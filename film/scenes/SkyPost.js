function SkyPost(canvas){
const score={"melody":[[0.025,78,0.78],[0.5,81,0.7],[0.75,76,0.42],[1,74,1],[1.5,69,0.53],[2,71,0.71],[2.25,73,0.45],[2.5,74,0.92],[3,78,0.94],[3.375,76,0.55],[3.5,74,0.65],[3.75,71,0.56],[4,69,0.95],[4.5,74,0.84],[4.75,76,0.65],[5,78,1],[5.25,79,0.62],[5.5,81,1.04],[5.75,83,0.64],[6,86,0.9],[6.5,81,0.73],[7.25,85,0.65],[8,86,1.06],[8.5,81,0.78],[8.75,78,0.57],[9,76,0.96],[9.5,81,0.81],[9.75,76,0.56],[10,78,1.03],[10.5,74,0.79],[10.75,71,0.58],[11,73,0.79],[11.25,74,0.59],[11.5,76,0.96],[11.75,78,0.69],[12,79,1.07],[12.5,83,0.76],[12.75,81,0.58],[13,76,0.85],[13.5,73,0.72],[13.75,76,0.49],[14,74,1.04],[14.025,86,0.61]],"drums":[[1,0.97],[2.5,0.66],[3.5,0.39],[4,0.52],[5,0.66],[5.75,0.37],[6,0.6],[8,1.23],[8.75,0.43],[9,0.75],[10,0.92],[10.75,0.38],[11,0.65],[11.5,0.68],[12,0.92],[13,0.73],[14,0.88]]};
const T=Object.freeze({surface:1,gates:[1,1.81,2.5,3.5,4,4.5,5,5.75,6.5],overtake:6.54,peak:8,echo:8.75,heart:12,finale:14,duration:15,fireworks:[9,10,11.5,12,12]});
function start(){
  const W=1920,H=1080, TAU=Math.PI*2,crownY=4.94,treeX=0;
  const $=q=>document.querySelector(q),clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function pulse(d){d=Math.max(0,d);return Math.sin(54*d)*Math.exp(-10*d);}
  function beat(t,a,w=.21){return smooth(a,a+.035,t)*Math.exp(-Math.max(0,t-a)/w);}

  // 一条可求导的三维飞行路线。九扇门和追拍机位采样同一条曲线。
  const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
  const diff=(a,b)=>a.map((v,i)=>v-b[i]),blend=(a,b,x)=>a.map((v,i)=>mix(v,b[i],x));
  const plus=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const ribbon=[
    [-2,.6,3.68,0],[0,.12,3.39,.32],[.65,-.55,3.47,-.04],[1,-.69,3.69,-.47],
    [1.81,.79,4.52,-.24],[2.5,1.09,3.49,.65],[3.5,-1.29,3.05,.26],
    [4,-1.5,3.88,-.26],[4.5,-.8,4.76,-.41],[5,.46,5.04,-.23],
    [5.75,1.24,4.26,.67],[6.5,.04,4.58,.32],[7.12,-.29,5.01,.02],[7.9,0,4.94,-.22],[8.4,0,4.94,-.22]];
  function spline(t){
    let i=0;while(i<ribbon.length-2&&ribbon[i+1][0]<t)i++;
    const a=ribbon[i],b=ribbon[i+1],dt=b[0]-a[0],u=clamp((t-a[0])/dt);
    return a.map((x,j)=>{
      function derivative(k){
        if(k===0||k===ribbon.length-1)return 0;
        const lo=ribbon[k-1],hi=ribbon[k+1];
        return (hi[j]-lo[j])/(hi[0]-lo[0]);
      }
      return mix(x,b[j],u*u*(3-2*u))+dt*u*(1-u)*((1-u)*derivative(i)-u*derivative(i+1));
    });
  }
  function place(t){
    const [_,x,y]=spline(t),stop=smooth(7.5,7.90,t);
    const z=t<6.5?4.81*(7.1-t):2.886*Math.pow(1-clamp((t-6.5)/1.2),2);
    return [x*(1-stop),mix(y,4.94,stop),z];
  }
  function pose(t){
    const pt=place(t),look=diff(place(t+.012),place(t-.012));
    const dir=unit(blend(unit(look),[.027,-.397,-1],smooth(6.92,7.59,t)));
    const side=unit(cross(dir,[0,1,0])),above=unit(cross(side,dir));
    const tilt=spline(t)[3]+.084*Math.sin(t*5.7)+TAU*smooth(3.43,5.04,t)+.95*smooth(6.71,7.21,t)-.84*smooth(7.21,7.83,t);
    let right=plus(side.map(v=>v*Math.cos(tilt)),above,Math.sin(tilt)),up=cross(right,dir);
    return {pt,dir,right,up};
  }
  function getCamera(t){
    const d=Math.max(0,t-8),brake=1-Math.exp(-3.29*d*d/(d+.078));
    const hero=place(t),pov=smooth(0,1.14,t),turn=smooth(6.73,7.78,t);
    let beatShock=T.gates.reduce((k,v)=>k+pulse(t-v),0);
    let delta=.296+.036*Math.sin(3.7*t)+.031*Math.cos(5.9*t);
    const hitch=place(t-delta);
    const chase=plus(hitch,[.105*Math.sin(4.3*t),.58+.102*Math.cos(3.7*t),.02]);
    const start=plus(hero,[.962*Math.cos(1.23*t),.71,.19+.61*t]);
    const front=mix(.203,3.19,turn);
    const r=(1.46+.31*Math.sin(turn*Math.PI)+.87*turn)*(1-brake)+(8.42-.38*smooth(9.63,15,t))*brake;
    const orbit=front+1.12*brake+.56*smooth(8.28,15,t);
    const rise=mix(.415,.491,turn)+.167*Math.sin(Math.PI*turn);
    const wing=plus(hero,[r*Math.sin(orbit),mix(rise,1.51-hero[1]+.43*smooth(10.,15.,t),brake),r*Math.cos(orbit)]);
    let eye=blend(blend(start,chase,pov),wing,smooth(6.47,6.98,t));
    eye[1]+=.017*pulse(d)+.012*beatShock;
    let target=blend(hero,place(t+.19),.36*pov*(1-smooth(6.4,7.28,t)));
    target[1]+=pov*(1-smooth(6.34,7.21,t))*.138;
    target=blend(target,[0,2.14,0],brake);
    const forward=unit(diff(target,eye)),az=Math.atan2(-forward[0],-forward[2]);
    const right=unit(cross(forward,[0,1,0])),up=cross(right,forward);
    let roll=.57*spline(t-.1)[3]+.09*Math.sin(4.9*t)+TAU*smooth(3.48,5.19,t);
    const bank=(roll-TAU)*(1-smooth(6.34,7.98,t))+.35*Math.sin(turn*Math.PI);
    const fov=mix(mix(43,63,pov)+8*Math.sin(Math.PI*smooth(3.28,5.36,t)),48,smooth(6.53,7.68,t));
    const lens=1/Math.tan((mix(fov,48,brake)+.84*pulse(d)+.93*beatShock)*Math.PI/360);
    const axis=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    return {eye,az,bank,forward,brake,right:axis(right,up,1),up:axis(up,right,-1),lens,focus:Math.hypot(...diff(hero,eye))};
  }
  function flight(P,t){
    const positions=[],sides=[],ups=[];
    for(let j=0;j<40;j++){
      const {pt,right,up}=pose(t-j*.021);positions.push(...pt);sides.push(...right);ups.push(...up);
    }
    gl.uniform3fv(P.path,positions);gl.uniform3fv(P.wings,sides);gl.uniform3fv(P.lifts,ups);
    gl.uniform3fv(P.gate,T.gates.flatMap(place));gl.uniform1fv(P.cue,T.gates);
    gl.uniform3fv(P.facing,T.gates.flatMap(v=>unit(diff(place(v+.025),place(v-.025)))));
  }


  // 按原曲实际音符计算包络。细分节奏只驱动局部，避免整屏闪烁。
  function music(t){
    let melody=0,chime=0,low=0;
    for(const [a,n,v] of score.melody)melody+=v*beat(t,a,.103);
    for(const [a,v] of score.drums)low+=v*beat(t,a,.17);
    for(const [a,step,count] of [[.68,.08,4],[2.28,.055,4],[6.9,.083,4],[8,.041,7],[12,.06,5],[13.64,.082,4]])
      for(let j=0;j<count;j++)chime+=beat(t,a+step*j,.050);
    return [melody,chime,low,beat(t,12,.98)+.28*beat(t,14,.54)];
  }


  // 祝福只排版一次。透明纹理随时间淡入，录制和浏览器显示逐像素共用。
  function typeset(){const c=document.createElement("canvas");c.width=c.height=1;return c}

  let state=734698;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sym=()=>2*random()-1,noise=()=>random()+random()+random()-1.5;
  const data=[],counts=[];
  function add(k,x,y,z,a=0,b=0,c=0,d=0){
    data.push(k,x,y,z,a,b,c,d,random(),random());counts[k]=(counts[k]||0)+1;
  }
  for(let i=0;i<9;i++){
    let n=[12,8,16,10,12,8,10,12,8][i];
    // 金线、流砂和宝石。门框围住航线，最终成为九层裙边。
    for(let j=0;j<5960;j++){
      const a=TAU*random(),m=j%8,l=i%3,f=n*a;
      let rho=m<=1?.937+.019*m:m<=3?1.075+.017*(m-2):1;
      if(m==4)rho=1.+.051*Math.cos(f);
      if(m==5)rho=1.+.048*Math.sin(f);
      if(m==6)rho=1.124+.119*Math.pow(.5+.5*Math.cos(f),4);
      if(m==7)rho=.916-.059*Math.pow(.5+.5*Math.cos(f),4);
      add(0,i,a,rho,m,n,.009*noise(),l);
    }
    for(let j=0;j<2490;j++)add(1,i,TAU*random(),1.018+.193*noise(),random(),n,noise(),random());
    for(let j=0;j<n;j++){
      let theta=TAU*j/n;
      for(let e=0;e<98;e++){
        let v=TAU*e/98;
        add(2,i,theta+.052*Math.sin(v)**3,1.14+.166*Math.cos(v)**3,0,n,v);
      }
      add(2,i,theta,1.14,1,n,0);
      for(let e=1;e<=6;e++)add(2,i,theta+e*TAU/(n*7),.96,2,n,e);
    }
    for(let j=0;j<2590;j++)add(3,i,TAU*random(),random(),noise(),n,noise(),sym());
    // 18 股经线与交织的彩色薄纱。
    for(let j=0;j<11040-i*594;j++)add(4,i,TAU*random(),random(),noise(),n,noise(),random());
    for(let j=0;j<2960-i*160;j++)add(5,i,TAU*random(),random(),noise(),n,noise(),random());
    for(let j=0;j<n;j++){
      for(let k=0;k<29;k++)add(8,i,TAU*(j+.5)/n,k/28,random(),n,random(),j);
    }
  }
  // 飞机边缘、翼尖的两条尾迹及细小碎屑。
  for(let s of [-1,1]){
    for(let j=0;j<280;j++)add(9,s,j/280,0,noise(),noise(),noise(),0);
    for(let j=0;j<7100;j++)add(9,s,random(),1,noise(),noise(),noise(),random());
    add(9,s,0,2,0,0,0,0);
  }
  for(let i=0;i<38400;i++)add(10,sym()*9,sym()*6.5+4,random()*47-10,random(),random(),i%3);
  for(let i=0;i<19400;i++)add(11,TAU*random(),random(),random(),noise(),random(),i%8);
  for(let i=0;i<22900;i++)add(12,random(),TAU*random(),random(),noise(),noise(),random());
  add(6,0,0,0);add(6,1,0,0);
  for(let i=0;i<3800;i++)add(6,2,TAU*random(),random(),sym(),sym());
  for(let i=0;i<24600;i++)add(7,TAU*random(),sym(),random(),0,random(),sym());
  for(let ring=1;ring<=3;ring++)for(let i=0;i<1700;i++)add(7,TAU*random(),noise(),random(),ring,random(),sym());
  for(let i=0;i<5;i++)for(let j=0;j<153;j++){
    const a=j*2.39996+.046*sym(),z=sym(),speed=.61+.38*random(),life=random();
    for(let k=0;k<16;k++)add(13,i,a,k/16,z,speed,life);
  }
  for(let side of [-1,1]){
    for(let i=0;i<13600;i++)add(14,side,random(),noise(),noise(),noise(),sym(),0);
    for(let k=0;k<8;k++)add(14,side,k,0,0,0,0,1);
  }
  for(let j=0;j<5300;j++)add(15,TAU*random(),random(),noise(),noise(),sym(),sym());
  for(let j=0;j<3100;j++)add(16,TAU*random(),random(),noise(),noise(),sym(),sym());
  const vertices=new Float32Array(data),pointCount=vertices.length/10;data.length=0;

const particleVS=/*@shader*/"SkyPost.vert";
const particleFS=/*@shader*/"SkyPost.frag";
  // 04 全屏三角形。分离式高斯核用双线性采样合并相邻像素。
  const fullscreenVS=`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`;
  const blurFS=`#version 300 es
    precision highp float;
    uniform sampler2D source;
    uniform vec2 axis;
    uniform float threshold;
    in vec2 uv;
    out vec4 outColor;
    vec3 readLight(float x){
      vec3 c=texture(source,uv+x*axis).rgb;
      float lum=max(c.r,max(c.g,c.b));
      return c*smoothstep(threshold-.06,threshold+.16,lum);
    }
    void main(){
      vec3 c=readLight(0.)*.227027;
      c+=(readLight(-1.384615)+readLight(1.384615))*.316216;
      c+=(readLight(-3.230769)+readLight(3.230769))*.070270;
      outColor=vec4(c,1.);
    }`;
  const compositeFS=`#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D scene,mirror,fine,soft,haze,flare,ink,mistTex,airTex;
    uniform vec2 center,star;
    uniform float t,wide,flash,impact,fade,loopMix,drift;
    out vec4 outColor;
    float hash(vec2 p){
      vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
      v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
        mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
    }
    uniform vec4 music;
    uniform vec3 rayUp,rayRight,rayFwd;
    uniform float cameraLens,passHit;
    float cloud(vec2 p){
      float n=0.,k=.52;
      for(int i=0;i<5;i++){
        n+=noise(p)*k;k*=.5;p=mat2(.82,-.57,.57,.82)*p*2.014;
      }
      return n;
    }
    float sq(float v){return v*v;}
    void main(){
      vec2 sc=vec2(1.7777778,1.);
      vec2 sky=(uv-.5)*sc,q=(uv-center)*sc;
      float n=noise(uv*vec2(26.,601.)+t*.71)-.5;
      float m=noise(uv*vec2(81.,988.)-t*.79)-.5;
      vec3 rd=normalize(rayFwd*cameraLens+2.*(sky.x*rayRight+sky.y*rayUp));
      vec2 coord=vec2(rd.x+.352*rd.z,rd.y-.289*rd.z);
      float h=cloud(4.13*coord+vec2(.03*t,8.73));
      float fog=cloud(8.96*coord+vec2(1.7*h+.063*t,1.3-h));
      float charge=smoothstep(7.26,7.93,t)*(1.-smoothstep(8.,8.24,t));
      float arc=rd.y-.28*rd.x-.21*sin(rd.x*3.73+.3)+.33*(h-.52);
      float ribbon=exp(-5.3*abs(arc))*(.49+.82*pow(fog,2.));
      float glow=exp(-2.8*dot(sky,sky));
      vec3 bg=mix(vec3(.007,.005,.033),vec3(.026,.035,.104),glow);
      bg+=mix(vec3(.26,.019,.31),vec3(.017,.21,.46),.5+.5*sin(rd.x*4.+h*2.8+t*.21))*ribbon*fog;
      bg+=vec3(.16,.066,.139)*wide*exp(-abs(q.y-.061)*10.)*(.25+fog);
      float stars=hash(floor(coord*730.));
      bg+=smoothstep(.995,1.,stars)*ribbon*fog*.19;
      vec2 u=uv;
      float deep=max(0.,-q.y);
      vec2 ref=uv+vec2((.011+.16*deep)*(n+.59*m),.006*n);
      vec2 dx=vec2(.002+deep*.015,.0011);
      vec3 water=texture(mirror,ref).rgb*.42+(texture(mirror,ref+dx).rgb+texture(mirror,ref-dx).rgb)*.29;
      vec3 col=texture(scene,u).rgb;
      col+=water*vec3(.79,.86,1.)*(.85+.75*n);
      col+=texture(fine,u).rgb*.50+texture(soft,u).rgb*.55+texture(haze,u).rgb*.69;
      col+=texture(mistTex,u).rgb*.62+texture(airTex,u).rgb*.54;
      col+=texture(flare,u).rgb*vec3(.77,.75,.94)*(.18+1.28*flash+.38*impact);
      vec2 ray=(uv-star)*sc;
      col+=vec3(1.,.62,.243)*flash*(.96*exp(-length(ray)*5.6)+1.23*exp(-abs(ray.y)*168.-abs(ray.x)*2.1));
      col+=vec3(.93,.54,.24)*impact*.18*exp(-length(sky)*4.);
      
      float speedlines=pow(noise(vec2(279.*atan(sky.y,sky.x),8.7*t+length(sky))),5.);
      col+=vec3(1.,.56,.286)*passHit*speedlines*.29*smoothstep(.29,.84,length(sky));
      vec3 fg=pow(1.-exp(-max(col,vec3(0.))*1.03),vec3(.686));
      vec3 rgb=bg*(1.-.71*charge)+(1.-bg)*fg;
      rgb*=1.-.236*smoothstep(.29,1.07,length(sky));
      vec4 word=texture(ink,uv+vec2(.0,.012*drift));
      rgb*=1.-fade*.9*(1.-smoothstep(.105,.195,uv.y))*exp(-4.8*sky.x*sky.x);
      rgb=mix(rgb,word.rgb,word.a*fade);
      rgb+=(hash(gl_FragCoord.xy)-.5)*.004;
      outColor=vec4(rgb,1.);
    }
`;

  // 05 原生 WebGL2 资源。颜色全程保留在线性 RGBA16F，最后一步才进行显示映射。
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
  if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('需要 EXT_color_buffer_float');
  function program(vs,fs){
    const p=gl.createProgram(),loc={};
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      const name=gl.getActiveUniform(p,i).name.replace('[0]','');
      loc[name]=gl.getUniformLocation(p,name);
    }
    return {p,loc};
  }
  const particles=program(particleVS,particleFS);
  const blur=program(fullscreenVS,blurFS);
  const finalPass=program(fullscreenVS,compositeFS);
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i===2?2:4,gl.FLOAT,false,40,i*16);
  }
  gl.bindVertexArray(null);
  function texture(w,h,format){
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texStorage2D(gl.TEXTURE_2D,1,format,w,h);
    for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],
      [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D,key,value);
    return tex;
  }
  function fbo(div){
    const w=Math.floor(W/div),h=Math.floor(H/div);
    const fb=gl.createFramebuffer(),tex=texture(w,h,gl.RGBA16F);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('HDR 帧缓冲不可用');
    return {fb,tex,w,h};
  }
  const scene=fbo(1),mirror=fbo(2);
    for(const dst of [scene,mirror]){
    const depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,dst.w,dst.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,dst.fb);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  }
  // 真正的折叠纸面，每面单独采光，折线处保留剪影与金箔边。
  const planeProgram=program(`#version 300 es
    precision highp float;
    layout(location=0) in vec4 v;
    uniform vec3 eye,right,up,forward,at,port,ceiling,head;
    uniform float mirror,lens,t;
    out vec3 point;
    out vec3 paper;
    flat out int mat;
    void main(){
      float fold=smoothstep(7.79,8.115,t);
      vec3 local=v.xyz;
      float a=-sign(local.x)*fold*1.25;
      local.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*local.xy;
      point=at+(port*local.x+ceiling*local.y-head*local.z)*(1.-fold);
      point.y*=mirror;mat=int(v.w);paper=v.xyz;
      vec3 p=point-eye;float z=dot(p,forward);
      gl_Position=vec4(vec2(.5625*dot(p,right),dot(p,up))*lens,z-.048,z);
    }`,`#version 300 es
    precision highp float;
    uniform vec3 eye;
    uniform float t,mirror;
    in vec3 point,paper;
    flat in int mat;
    out vec4 color;
    float sq(float v){return v*v;}
    void main(){
      vec3 N=normalize(cross(dFdx(point),dFdy(point))),V=normalize(eye-point);
      float lit=.51+.38*abs(dot(N,normalize(vec3(.57,1.,-.36))))+.18*sin(t*2.31);
      float v=(paper.z+.622)/.962;
      float x=abs(paper.x);
      float w=x/(.465*max(.0001,v));
      float goldRim=1.-smoothstep(.013,.019,min(abs(w-1.)*v,min(x,abs(v-.99))));
      float stripe=smoothstep(.66,.675,w)*(1.-smoothstep(.919,.938,w));
      vec3 gilt=vec3(1.,.564,.134)*(.92+.44*cos(v*17.-t*5.));
      vec3 base=vec3(.678,.544,.401)*lit;
      if(mat==0){
        base=mix(base,vec3(.841,.009,.029)*lit,stripe);
        float braid=abs(w-.805-.066*sin(62.*v));
        float border=exp(-sq(182.*(w-.617)))+exp(-sq(150.*(w-.957)));
        base+=gilt*(border+.84*exp(-sq(braid*77.)));
        vec2 xy=vec2(x-.167,paper.z-.141);
        float a=atan(xy.y,xy.x),r=length(xy);
        float line=exp(-sq(sin(a*3.)*9.*r/.089));
        float snow=step(r,.085)*line+exp(-sq((r-.05-.016*cos(a*6.))*541.));
        base=mix(base,vec3(.37,.021,.012),min(snow,1.));
        
        base*=.67+.33*smoothstep(.084,.19,w);
        float coin=1.-smoothstep(.076,.079,r);
        base=mix(base,vec3(.546,.004,.023)*lit,coin);
        base=mix(base,vec3(1.06,.554,.081),coin*min(1.,snow)+exp(-sq(580.*(r-.081))));
        base+=vec3(.3,.168,.074)*exp(-sq((w-.33)*17.));
        base*=1.-.17*smoothstep(.47,.51,w);
      }else if(mat==1)base=vec3(.37,.028,.058)*lit;
      else if(mat==2)base=vec3(.62,.322,.104)*lit;
      else base=vec3(.81,.031,.057);
      base=mix(base,gilt,goldRim);
      base+=vec3(1.,.79,.45)*.213*exp(-sq((v+.48*x-fract(t*.87)*1.5)*14.));
      color=vec4(base*(mirror<0.?.16:1.),1.);
    }`);
  const paperMesh=[];
  function facet(a,b,c,m){for(const v of [a,b,c])paperMesh.push(...v,m)}
  for(let s of [1,-1]){
    let nose=[0,.009,-.622],tip=[s*.465,.083,.34],root=[s*.059,0,.34];
    let keel=[0,-.151,.294],slit=[s*.002,-.014,.28];
    facet(nose,tip,root,0);facet(nose,root,keel,1);facet(nose,keel,slit,2);
    facet(tip,[s*.387,.071,.181],[s*.431,.147,.33],3);
  }
  const meshVAO=gl.createVertexArray();gl.bindVertexArray(meshVAO);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(paperMesh),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);gl.bindVertexArray(null);
  function drawModel(cam,t,m){
    gl.useProgram(planeProgram.p);gl.disable(gl.BLEND);
    const Q=planeProgram.loc,frame=pose(t);
    for(const key of ['eye','right','up','forward'])gl.uniform3fv(Q[key],cam[key]);
    gl.uniform3fv(Q.at,frame.pt);gl.uniform3fv(Q.port,frame.right);
    gl.uniform3fv(Q.ceiling,frame.up);gl.uniform3fv(Q.head,frame.dir);
    gl.uniform1f(Q.lens,cam.lens);gl.uniform1f(Q.mirror,m);gl.uniform1f(Q.t,t);
    gl.bindVertexArray(meshVAO);gl.drawArrays(gl.TRIANGLES,0,paperMesh.length/4);
  }

  const levels=[2,4,8,16,32].map(div=>[fbo(div),fbo(div)]);
  const streak=[fbo(4),fbo(4)];
  const ink=texture(W,H,gl.RGBA8);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,typeset());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  const bind=(unit,tex)=>{
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  };
  gl.useProgram(finalPass.p);
  ['scene','mirror','fine','soft','haze','flare','ink','mistTex','airTex'].forEach((key,i)=>{
    gl.uniform1i(finalPass.loc[key],i);
  });
  gl.useProgram(particles.p);
  gl.uniform1fv(particles.loc.fireworks,T.fireworks);
  function target(dst){
    gl.bindFramebuffer(gl.FRAMEBUFFER,dst.fb);gl.viewport(0,0,dst.w,dst.h);
  }
  function filter(src,dst,x,y,threshold=-1){
    target(dst);bind(0,src.tex);
    gl.uniform2f(blur.loc.axis,x/dst.w,y/dst.h);
    gl.uniform1f(blur.loc.threshold,threshold);
    gl.drawArrays(gl.TRIANGLES,0,3);
    return dst;
  }
  function project(cam,y){
    const d=[treeX-cam.eye[0],y-cam.eye[1],-cam.eye[2]];
    const dot=v=>v[0]*d[0]+v[1]*d[1]+v[2]*d[2];
    const k=cam.lens*.5/Math.max(.01,dot(cam.forward));
    return [.5+.5625*k*dot(cam.right),.5+k*dot(cam.up)];
  }

  // 06 单帧渲染。预览、拖动与导出共用此函数，所有动画均从 t 求值。
  function frame(t){
    const cam=getCamera(t),d=Math.max(0,t-T.peak);
    const flash=Math.exp(-5.4*d)*smooth(T.peak,T.peak+.042,t);
    const impact=Math.exp(-4.85*Math.max(0,t-T.surface))*smooth(T.surface,T.surface+.062,t);
    gl.useProgram(particles.p);
    const P=particles.loc;
    for(const key of ['eye','right','up','forward'])gl.uniform3fv(P[key],cam[key]);
    gl.uniform1f(P.lens,cam.lens);gl.uniform1f(P.t,t);
    gl.uniform1f(P.yaw,cam.az);

    gl.uniform1f(P.wide,cam.brake); gl.uniform1f(P.focus,cam.focus);
    const amp=music(t);gl.uniform4fv(P.music,amp);
    gl.bindVertexArray(vao);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    for(const dst of [mirror,scene]){
      target(dst);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      drawModel(cam,t,dst===mirror?-1:1,amp);
      gl.enable(gl.BLEND);gl.depthMask(false);gl.useProgram(particles.p);
      gl.bindVertexArray(vao);flight(P,t);
      gl.uniform1f(P.uReflect,dst===mirror?-1:1);
      gl.drawArrays(gl.POINTS,0,pointCount);
    }
    gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
    gl.useProgram(blur.p);
    let src=scene;
    for(const [a,b] of levels){
      filter(src,a,1.26,0,src===scene?.47:-1);
      src=filter(a,b,0,1.26);
    }
    let flare=scene;
    [1.08,2.36,5.14,10.81,18.64].forEach((x,i)=>{
      flare=filter(flare,streak[i%2],x,0,i===0?1.52:-1);
    });
    target({fb:null,w:W,h:H});gl.useProgram(finalPass.p);
    [scene.tex,mirror.tex,...levels.slice(0,3).map(pair=>pair[1].tex),flare.tex,ink,levels[3][1].tex,levels[4][1].tex].forEach((tex,i)=>bind(i,tex));
    const F=finalPass.loc;gl.uniform1f(F.cameraLens,cam.lens);gl.uniform1f(F.passHit,T.gates.reduce((r,x)=>r+beat(t,x,.133),0));gl.uniform3fv(F.rayUp,cam.up);gl.uniform3fv(F.rayRight,cam.right);gl.uniform3fv(F.rayFwd,cam.forward);
    gl.uniform2fv(F.center,project(cam,0));gl.uniform2fv(F.star,project(cam,crownY));
    gl.uniform1f(F.t,t);gl.uniform1f(F.wide,cam.brake);
    gl.uniform4fv(F.music,amp);gl.uniform1f(F.flash,flash+.57*beat(t,14,.27)+.26*beat(t,12,.29)+.29*beat(t,8.75,.24));gl.uniform1f(F.impact,impact);
    gl.uniform1f(F.fade,0);
    gl.uniform1f(F.drift,1-smooth(12.05,13.12,t));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
return frame; } return start();
}
