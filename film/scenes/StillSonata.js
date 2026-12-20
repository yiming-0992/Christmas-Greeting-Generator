function StillSonata(canvas){
const score={"melody":[[0.025,78,0.78],[0.5,81,0.7],[0.75,76,0.42],[1,74,1],[1.5,69,0.53],[2,71,0.71],[2.25,73,0.45],[2.5,74,0.92],[3,78,0.94],[3.375,76,0.55],[3.5,74,0.65],[3.75,71,0.56],[4,69,0.95],[4.5,74,0.84],[4.75,76,0.65],[5,78,1],[5.25,79,0.62],[5.5,81,1.04],[5.75,83,0.64],[6,86,0.9],[6.5,81,0.73],[7.25,85,0.65],[8,86,1.06],[8.5,81,0.78],[8.75,78,0.57],[9,76,0.96],[9.5,81,0.81],[9.75,76,0.56],[10,78,1.03],[10.5,74,0.79],[10.75,71,0.58],[11,73,0.79],[11.25,74,0.59],[11.5,76,0.96],[11.75,78,0.69],[12,79,1.07],[12.5,83,0.76],[12.75,81,0.58],[13,76,0.85],[13.5,73,0.72],[13.75,76,0.49],[14,74,1.04],[14.025,86,0.61]],"drums":[[1,0.97],[2.5,0.66],[3.5,0.39],[4,0.52],[5,0.66],[5.75,0.37],[6,0.6],[8,1.23],[8.75,0.43],[9,0.75],[10,0.92],[10.75,0.38],[11,0.65],[11.5,0.68],[12,0.92],[13,0.73],[14,0.88]]};
const T=Object.freeze({surface:1,gates:[1,2.5,3.5,4,5,5.75,6,8,12],still:6.55,peak:8,echo:8.75,concert:12,finale:14,duration:15,fireworks:[9,10,11.5,12,12]});
function start(){
  const W=1920,H=1080, TAU=Math.PI*2,crownY=4.94,treeX=0;
  const $=q=>document.querySelector(q),clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function pulse(d){d=Math.max(0,d);return Math.sin(54*d)*Math.exp(-10*d);}
  function beat(t,a,w=.21){return smooth(a,a+.035,t)*Math.exp(-Math.max(0,t-a)/w);}

  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),unit=v=>v.map(x=>x/(Math.hypot(...v)||1));
  const sub=(a,b)=>a.map((x,i)=>x-b[i]),blend=(a,b,w)=>a.map((x,i)=>mix(x,b[i],w));
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const beats=score.melody.filter(([t])=>t<=6).map(([t,n,v])=>[t,n,v]);
  const speed=2.42;
  const bend=t=>.93*Math.sin(1.59*t+.34)+.26;
  function point(t){
    let x=0,z=0;const dt=(t-6)/100;
    for(let j=0;j<100;j++){let az=bend(6+dt*(j+.5));x+=dt*speed*Math.cos(az);z-=dt*speed*Math.sin(az)}
    const rise=smooth(2.43,5.57,t);
    return [x,.82+.156*Math.sin(2.4*t)+.418*rise+.478*rise*Math.sin(3.34*t+.24),z];
  }
  const times=beats.map(x=>x[0]);
  function press(d){
    return .045*Math.sin(Math.min(1,clamp(d/.148))*Math.PI)*Math.exp(-5*Math.max(d,0));
  }
  function position(t){
    let q=point(Math.min(6,t)),h=0;
    let i=0;while(i<times.length-1&&times[i+1]<t)i++;
    if(t<times[0])h=.049*(1-smooth(.0,times[0],t));
    else if(t<6){
      const dt=times[i+1]-times[i],u=clamp((t-times[i])/dt);
      h=4*u*(1-u)*(.086+.251*Math.pow(dt/.5,1.75));
      h-=press(t-times[i])*(1-u);
    }
    q[1]+=.124+h;
    const f=1-Math.pow(1-clamp((t-6)/.56),2.32);
    return blend(q,[0,2.18,0],f);
  }
  // 运镜以琴键的局部切线为基准。切到凝时段后，镜头绕最后一颗悬空红球运行。
  const stops=[
    [0,.671,.201,-.39,0,.093,38],
    [.5,.958,.251,-.744,.039,.066,41],
    [1,1.108,.271,-.931,.14,-.095,48],
    [1.52,1.53,.246,-.59,.15,-.219,51],
    [2.16,1.63,.485,.062,.16,-.119,49],
    [2.5,1.37,.632,.262,.164,-.03,49],
    [3,1.25,.205,.471,.18,.178,55],
    [3.5,1.54,-.151,.202,.157,.262,58],
    [4,1.87,.296,-.634,.15,.179,57],
    [4.55,1.77,1.66,-1.18,.225,-.188,57],
    [5,1.62,2.38,-1.77,.178,-.231,54],
    [5.5,1.29,1.38,-2.367,.17,-.144,52],
    [6,1.22,.58,-2.64,.06,.044,48],
    [6.44,.959,.175,-2.073,0,.041,43],
    [6.9,1.246,-.035,-1.76,0,-.019,43],
    [7.25,2.59,-.197,-1.26,0,-.074,52],
    [7.62,5.422,-.249,-.649,0,-.061,54],
    [7.89,7.91,-.037,-.108,0,-.016,49],
    [8,8.39,0,0,0,0,48]
  ];
  function rail(t){
    let i=0;while(i<stops.length-2&&stops[i+1][0]<t)i++;
    const a=stops[i],b=stops[i+1],dt=b[0]-a[0],u=clamp((t-a[0])/dt);
    return a.map((v,j)=>{
      const slope=k=>(stops[k+1][j]-stops[k][j])/(stops[k+1][0]-stops[k][0]);
      function tangent(k){
        if(k===0)return slope(0);
        if(k===stops.length-1)return 0;
        const x=slope(k-1),y=slope(k);return x*y<=0?0:2*x*y/(x+y);
      }
      return mix(v,b[j],u*u*(3-2*u))+dt*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
    });
  }
  function getCamera(t){
    const [_,r,y,az,lead,bank,fov]=rail(t),d=Math.max(0,t-8);
    const wide=smooth(7.04,8,t),drift=smooth(8.36,15,t);
    let center=point(Math.min(6,t)),orb=position(t);
    center[1]+=.219;
    center[1]=mix(center[1],orb[1],.21+.39*(1-smooth(.42,1.2,t))+.79*smooth(5.85,6.12,t));
    const turn=bend(t)*(1-smooth(4.37,6.1,t))+az+.52*drift;
    const radius=r+.44*(1-Math.exp(-3.4*d))-.63*drift;
    const eye=[center[0]+radius*Math.sin(turn),center[1]+y-.81*drift,center[2]+radius*Math.cos(turn)];
    const target=[center[0]+lead*Math.cos(bend(t)),center[1]-.049*drift,center[2]-lead*Math.sin(bend(t))];
    const forward=unit(sub(target,eye)),right=unit(cross(forward,[0,1,0])),up=cross(right,forward);
    const axis=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    const lens=1/Math.tan((fov+.5*pulse(t-1)+.65*pulse(d)+.24*pulse(t-6))*Math.PI/360);
    return {eye,az:Math.atan2(-forward[0],-forward[2]),bank,forward,brake:wide,right:axis(right,up,1),up:axis(up,right,-1),lens,focus:Math.hypot(...sub(orb,eye))};
  }
  function flight(P,t){
    const world=[];
    for(let j=0;j<36;j++)world.push(...position(t-.018*j));
    gl.uniform3fv(P.history,world);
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

  let state=249518;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sym=()=>2*random()-1,noise=()=>random()+random()+random()-1.5;
  const data=[],counts=[];
  function add(k,x,y,z,a=0,b=0,c=0,d=0){
    data.push(k,x,y,z,a,b,c,d,random(),random());counts[k]=(counts[k]||0)+1;
  }
  // 每次落键产生一个圆弧、散射星屑和一枚音符。
  for(const [time,key,amp] of beats){
    const [x,y,z]=point(time);
    for(let j=0;j<1310;j++)add(0,x,y,z,time,TAU*random(),random(),j%4);
    for(let j=0;j<4;j++)add(1,x,y,z,time,j,amp,key);
  }
  for(let j=0;j<8100;j++)add(2,random(),noise(),noise(),noise(),random(),random());
  // 钢琴两侧光弦，远景风琴管与灯火。
  for(let j=0;j<661;j++){
    const t=j/99-.34;
    for(let side of [-1,1])for(let v=0;v<6;v++)add(3,...point(t),bend(t),t,side,v);
  }
  for(let i=0;i<260;i++){
    let a=random()*TAU,rr=1.94+random()*4.58,u=6.6*random();
    const p=point(u),v=1.68+3.76*random();
    for(let j=0;j<94;j++)add(4,p[0]+rr*Math.sin(a),v*j/94,p[2]+rr*Math.cos(a),u,i,j/94,random());
  }
  for(let i=0;i<10400;i++)add(5,TAU*random(),sym(),random(),random(),noise(),random());
  // 同一枝保持同一透视比例。从目标视角看，移动前后的轮廓严格一致。
  for(let i=0;i<18;i++){
    const h=i/18,n=28-i;
    for(let j=0;j<n;j++){
      const a=TAU*(j+.07*sym())/n+i*2.39996;
      const depth=.397+1.39*random(),reach=.913+.128*random();
      for(let k=0;k<311-i*5;k++)add(8,h,a,random(),sym(),reach,depth,random());
      for(let k=0;k<102;k++)add(8,h,a,k/102,k%2?1:-1,reach,depth,2);
      if((i+j)%3==0)for(let k=0;k<22;k++)add(9,h,a,k/21,j,reach,depth,i);
    }
  }
  // 五线谱的五根金线交叠于树梢，低音端绕过键盘。
  for(let i=0;i<5;i++)for(let j=0;j<5800;j++)add(10,(j+random())/5800,i,noise(),noise(),random(),random(),0);
  for(let j=0;j<74;j++)add(10,(j+.2)/74,j%5,0,0,random(),random(),1);
  for(let i=0;i<21000;i++)add(11,random()*29-19,random()*12-1,sym()*12,sym(),random(),i%4);
  for(let i=0;i<18400;i++)add(12,TAU*random(),random(),noise(),noise(),random(),i%6);
  for(let i=0;i<166;i++){
    let a=TAU*random(),z=sym(),dist=.82+random()*4.1;
    add(17,a,z,dist,i,random(),noise());
  }
  for(let side of [-1,1])for(let j=0;j<55;j++){
    const height=random(),freq=random();
    for(let i=0;i<207;i++)add(14,side,j,i/207,height,freq,noise(),noise());
  }
  add(6,0,0,0);add(6,1,0,0);
  for(let i=0;i<3800;i++)add(6,2,TAU*random(),random(),sym(),sym());
  for(let i=0;i<23600;i++)add(7,TAU*random(),sym(),random(),0,random(),sym());
  for(let ring=1;ring<=3;ring++)for(let i=0;i<1820;i++)add(7,TAU*random(),noise(),random(),ring,random(),sym());
  for(let i=0;i<5;i++)for(let j=0;j<155;j++){
    const a=j*2.39996+.046*sym(),z=sym(),speed=.59+.4*random(),life=random();
    for(let k=0;k<17;k++)add(13,i,a,k/17,z,speed,life);
  }
  for(let j=0;j<4300;j++)add(15,TAU*random(),random(),noise(),noise(),sym(),sym());
  for(let j=0;j<2700;j++)add(16,TAU*random(),random(),noise(),noise(),sym(),sym());

  for(let i=0;i<9600;i++)add(18,random(),noise(),noise(),noise(),random(),i%5);
  for(let i=0;i<16200;i++)add(19,TAU*random(),sym(),random(),random(),noise(),random());
  const vertices=new Float32Array(data),pointCount=vertices.length/10;data.length=0;

const particleVS=/*@shader*/"StillSonata.vert";
const particleFS=/*@shader*/"StillSonata.frag";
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
      float charge=.51*smoothstep(7.26,7.93,t)*(1.-smoothstep(8.,8.24,t));
      float arc=rd.y-.28*rd.x-.21*sin(rd.x*3.73+.3)+.33*(h-.52);
      float ribbon=exp(-5.3*abs(arc))*(.49+.82*pow(fog,2.));
      float glow=exp(-2.8*dot(sky,sky));
      vec3 bg=mix(vec3(.007,.005,.033),vec3(.014,.028,.059),glow);
      bg+=mix(vec3(.028,.152,.247),vec3(.021,.215,.169),.5+.5*sin(rd.x*4.+h*2.8+t*.21))*ribbon*fog;
      bg+=vec3(.173,.082,.031)*wide*exp(-abs(q.y-.061)*10.)*(.25+fog);
      float stars=hash(floor(coord*730.));
      bg+=smoothstep(.995,1.,stars)*ribbon*fog*.19;
      
      float hall=cloud(vec2(rd.x*11.4/(1.48-rd.y)+.46*rd.z+t*.076,rd.y*.68));
      float shaft=pow(hall,3.12)*(.36+uv.y+.26*h);
      bg+=vec3(.27,.064,.041)*shaft*(1.-.6*wide);
      bg+=vec3(.107,.044,.017)*exp(-3.87*abs(uv.y-.43))*fog*(1.-wide);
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
      col+=vec3(1.,.56,.286)*passHit*speedlines*.06*smoothstep(.29,.84,length(sky));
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
  const piano=program(`#version 300 es
    precision highp float;
    layout(location=0) in vec4 local;
    layout(location=1) in vec4 frame;
    layout(location=2) in vec4 extra;
    uniform float t,lens,mirror,melody,bass;
    uniform vec3 eye,right,up,forward,orb;
    out vec3 point;
    out vec3 coords;
    out vec3 face;
    out float pulse,shrink;
    flat out int mat;
    flat out float uid;
    const float PI=3.14159265;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      mat=int(local.w);uid=extra.x;
      vec3 p=local.xyz;
      coords=p;
      float age=t-extra.y;
      pulse=smoothstep(-.01,.023,age)*exp(-max(.0,age)*6.5);
      shrink=1.;
      face=frame.xyz;
      if(mat<3){
        float idx=extra.x;
        float black=float(mat==1);
        float ring=smoothstep(6.04,7.954,t);
        float delta=idx+black*.5;
        float az=frame.w;
        float theta=delta*PI/35.+.42+.103*max(t-8.,0.);
        float dist=2.204;
        vec3 dest=vec3(dist*sin(theta),.174,dist*cos(theta));
        vec3 axis=mix(frame.xyz,dest,ring);
        float jump=sin(ring*PI);
        axis.y+=jump*(-1.29+.32*cos(idx*1.33));
        axis.z-=jump*(2.6+1.7*cos(idx*.84));
        float strike=sin(PI*clamp(age/.148,0.,1.))*exp(-5.*max(.0,age));
        float outbeat=.5+.5*cos(6.*theta+4.2*t);
        float shine=pow(outbeat,6.)*(.15+melody+.36*bass);
        pulse=mix(pulse,shine,ring);
        float gap=smoothstep(2.42,3.91,t)*(1.-ring);
        vec3 key=p*mix(vec3(.291,.095,1.294),vec3(.184,.071,.533),ring);
        key.x*=1.-.127*gap;
        key.z+=mix(-.424,0.,ring);
        key.y-=.046;
        if(mat==1){
          key.x*=.535;key.z=key.z*.59+mix(-.468,-.092,ring);key.y+=mix(.089,.064,ring);
        }
        key.x*=1.+key.z*mix(.604*cos(1.59*extra.z+.34),.451,ring);
        key.y-=(1.-ring)*.045*strike*clamp(key.z+.98,.0,1.);
        key.y+=ring*(.037*shine);
        float tilt=(1.-smoothstep(-.97,-.07,t-extra.z))*gap;
        key.y+=tilt*.048*sin(idx*.54+t*3.);
        key.yz=rot(jump*sin(idx*1.97)*2.1+tilt*.196*sin(idx*2.8))*key.yz;
        key.xy=rot(jump*sin(idx*2.34)*1.34)*key.xy;
        key.xz=rot(-mix(az,theta,ring))*key.xz;
        point=axis+key;
        shrink=mix(1.-smoothstep(.38,1.33,t-extra.z)*.96,1.,ring);
        shrink*=mix(1.-smoothstep(6.0,6.065,extra.z),1.,ring);
        point=mix(axis,point,shrink);
      }else{
        float f=1.-smoothstep(7.79,8.21,t);
        float roll=.115*sin(4.6*min(t,6.52))+.216*sin(t*8.)*(1.-smoothstep(6.,6.55,t));
        p.xy=rot(roll)*p.xy;face.xy=rot(roll)*face.xy;
        point=orb+p*.122*f;
        shrink=f;
      }
      point.y*=mirror;face.y*=mirror;
      vec3 v=point-eye;float z=dot(v,forward);
      gl_Position=vec4(vec2(.5625*dot(v,right),dot(v,up))*lens,z-.048,z);
    }`,`#version 300 es
    precision highp float;
    uniform vec3 eye,orb;
    uniform float t,mirror,melody,bass;
    in vec3 point,coords,face;
    in float pulse,shrink;
    flat in int mat;
    flat in float uid;
    out vec4 color;
    float sq(float v){return v*v;}
    float stripe(float v,float k){return exp(-sq(v*k));}
    void main(){
      vec3 n=normalize(cross(dFdx(point),dFdy(point))),V=normalize(eye-point);
      if(mat>=3)n=normalize(face);
      if(dot(n,V)<0.)n=-n;
      vec3 r=reflect(-V,n);
      float f=pow(max(0.,1.-dot(n,V)),3.);
      vec3 amber=vec3(1.,.538,.12),cream=vec3(1.,.879,.592);
      float sheen=.5+.5*cos(7.*r.y+2.4*r.z);
      float lamp=pow(max(.0,dot(r,normalize(vec3(-.4,.83,.44)))),16.);
      float spec=pow(sheen,21.)*.41+lamp*.81;
      vec3 c;
      if(mat<3){
        if(shrink<.041)discard;
        vec3 local=abs(coords);
        float bevel=min(.5-local.x,(.5-local.z)*3.9);
        float edge=1.-smoothstep(.001,.022,bevel);
        float flatness=smoothstep(.56,.91,n.y*mirror);
        float radial=length(point-orb);
        float hot=exp(-3.68*radial);
        float v=.47+.43*sheen+.19*cos(uid*.53);
        vec3 ivory=mix(vec3(.159,.17,.21),vec3(.816,.782,.677),.36+.41*v);
        vec3 blue=vec3(.014,.016,.048);
        c=mix(blue,ivory,float(mat==0))*(.111+flatness*(.423+.191*v));
        c+=vec3(.126,.16,.31)*(.23*sheen+spec*.43+.22*f);
        if(mat==1)c*=.46;
        if(mat==0){
          vec3 rr=normalize(orb-point);
          c+=vec3(.88,.011,.043)*hot*pow(max(0.,dot(r,rr)),8.);
          c*=1.-.73*exp(-4.6*radial);
        }
        c+=amber*hot*(.19+.52*spec);
        c+=amber*(.32+.52*spec)*edge*flatness;
        if(flatness<.5){
          c+=amber*(.5+spec)*stripe(coords.y-.241,54.);
          c+=amber*(.26+spec)*stripe(coords.y+.295,55.);
          if(mat==0)c+=amber*.76*stripe(length(coords.xy)-.132,58.);
        }
        if(mat==0)c+=vec3(1.,.396,.041)*pulse*(.713+.56*flatness);
        
        c+=vec3(.414,.142,.029)*exp(-sq((coords.z-.428)*263.))*flatness;
        c+=vec3(.298,.172,.104)*exp(-sq((coords.z-.445)*224.))*flatness;
        c*=shrink;
      }else{
        float phase=min(t,6.51)*2.45;
        float lng=atan(coords.x,coords.z)+phase;
        float y=coords.y;
        float a=lng*12.;
        float wave=.18*sin(a*.5);
        float band=stripe(y-.44,65.)+stripe(y+.44,65.)+.7*stripe(abs(y)-.51,93.);
        float lace=stripe(y-wave,72.)+stripe(y+wave,72.);
        vec2 gem=vec2((fract(lng*1.90986+.5)-.5)*.522,y);
        float arm=atan(gem.y,gem.x),d=length(gem);
        float star=1.-smoothstep(.011,.022,d-.104-.053*cos(arm*6.));
        float gild=clamp(band+lace+star+stripe(abs(y)-.799-.064*cos(a),66.),0.,1.);
        float light=.354+.26*n.y+.09*cos(6.*lng);
        c=vec3(.828,.003,.024)*light;
        c+=vec3(.257,.002,.008)*pow(1.-abs(n.y),3.);
        c=mix(c,amber*(.464+.48*sheen),mat==3?gild:1.);
        c+=vec3(1.,.781,.47)*(.28*f+spec*(mat==3?.296:1.12));
        c+=vec3(1.,.87,.65)*2.65*pow(max(.0,dot(n,normalize(V+vec3(-.7,.65,.23)))),101.);
        c+=cream*.29*pow(max(0.,-n.y),4.);
        c+=vec3(.069,.227,.417)*pow(max(0.,dot(n,vec3(.62,.04,.78))),17.);
        
        float env=pow(.5+.5*cos(22.*r.y+1.1*sin(r.x*7.)),45.);
        c+=vec3(1.,.73,.38)*.186*env;
        c+=.09*melody*amber;
        c+=vec3(.076,.116,.179)*smoothstep(.0,.7,r.y)*pow(abs(r.x),3.);
        c+=vec3(1.,.561,.16)*exp(-sq((y-.625)*92.))*.27;
      }
      color=vec4(c*(mirror<0.?.23:1.),1.);
    }`);
  const mesh=[];
  function tri(a,b,c){mesh.push(...a,...b,...c)}
  function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
  const white=70;
  for(let i=0;i<white;i++)for(let kind=0;kind<2;kind++){
    if(kind&&[2,6].includes(i%7))continue;
    const time=(i-10+.5*kind)/8,pt=point(time);
    let hit=kind?-20:(times.find(v=>Math.abs(time-v)<.042)??-20);
    const pos=[];
    for(let j=0;j<8;j++)pos.push([j&1?.5:-.5,j&2?.5:-.5,j&4?.5:-.5,kind,...pt,bend(time),i,hit,time,0]);
    for(const [a,b,c,d] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])quad(pos[a],pos[b],pos[c],pos[d]);
  }
  const mv=(p,n,k)=>[...p,k,...n,0,0,0,0,0];
  function patch(fn,n,m){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(fn(i/n,j/m),fn((i+1)/n,j/m),fn((i+1)/n,(j+1)/m),fn(i/n,(j+1)/m));
  }
  patch((u,v)=>{let a=TAU*u,b=Math.PI*(v-.5),p=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)];return mv(p,p,3)},96,54);
  patch((u,v)=>{let a=TAU*u,span=.237+.016*Math.cos(a*22.)-.035*v;return mv([span*Math.cos(a),.953+.19*v,span*Math.sin(a)],[Math.cos(a),.28,Math.sin(a)],4)},88,3);
  patch((u,v)=>{let a=TAU*u,b=TAU*v,r=.127+.026*Math.cos(b);return mv([r*Math.cos(a),1.237+r*Math.sin(a),.026*Math.sin(b)],[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)],4)},40,10);
  const meshVAO=gl.createVertexArray();gl.bindVertexArray(meshVAO);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
  for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,48,j*16)}
  gl.bindVertexArray(null);
  function drawModel(cam,t,m,amp){
    gl.useProgram(piano.p);gl.disable(gl.BLEND);
    const Q=piano.loc;
    for(const key of ['eye','right','up','forward'])gl.uniform3fv(Q[key],cam[key]);
    gl.uniform3fv(Q.orb,position(t));gl.uniform1f(Q.lens,cam.lens);gl.uniform1f(Q.mirror,m);gl.uniform1f(Q.t,t);
    gl.uniform1f(Q.melody,amp[0]);gl.uniform1f(Q.bass,amp[2]);
    gl.bindVertexArray(meshVAO);gl.drawArrays(gl.TRIANGLES,0,mesh.length/12);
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
