function Moonwhale(canvas){
const score={"melody":[[0.025,78,0.78],[0.5,81,0.7],[0.75,76,0.42],[1,74,1],[1.5,69,0.53],[2,71,0.71],[2.25,73,0.45],[2.5,74,0.92],[3,78,0.94],[3.375,76,0.55],[3.5,74,0.65],[3.75,71,0.56],[4,69,0.95],[4.5,74,0.84],[4.75,76,0.65],[5,78,1],[5.25,79,0.62],[5.5,81,1.04],[5.75,83,0.64],[6,86,0.9],[6.5,81,0.73],[7.25,85,0.65],[8,86,1.06],[8.5,81,0.78],[8.75,78,0.57],[9,76,0.96],[9.5,81,0.81],[9.75,76,0.56],[10,78,1.03],[10.5,74,0.79],[10.75,71,0.58],[11,73,0.79],[11.25,74,0.59],[11.5,76,0.96],[11.75,78,0.69],[12,79,1.07],[12.5,83,0.76],[12.75,81,0.58],[13,76,0.85],[13.5,73,0.72],[13.75,76,0.49],[14,74,1.04],[14.025,86,0.61]],"drums":[[1,0.97],[2.5,0.66],[3.5,0.39],[4,0.52],[5,0.66],[5.75,0.37],[6,0.6],[8,1.23],[8.75,0.43],[9,0.75],[10,0.92],[10.75,0.38],[11,0.65],[11.5,0.68],[12,0.92],[13,0.73],[14,0.88]]};
const T=Object.freeze({surface:1,sound:2.5,shoal:3.5,tunnel:4,pearl:6.5,inhale:7.54,peak:8,echo:8.75,fountains:12,finale:14,duration:15,fireworks:[9,10,11.5,12,12]});
function start(){
  const W=1920,H=1080, TAU=Math.PI*2,crownY=4.94,treeX=0;
  const $=q=>document.querySelector(q),clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function pulse(d){d=Math.max(0,d);return Math.sin(54*d)*Math.exp(-10*d);}
  function beat(t,a,w=.21){return smooth(a,a+.035,t)*Math.exp(-Math.max(0,t-a)/w);}
  // 时间、纵深坐标、高度、水平角、俯仰、横滚、视场、对焦距离。
  const stops=[
    [0,26.64,2.12,.44,.067,-.042,42,6.32],
    [.69,26.04,1.89,.36,.122,-.07,43,5.42],
    [1,25.45,1.74,.302,.18,-.115,46,4.58],
    [1.53,24.04,1.17,.14,.356,-.203,54,3.64],
    [2,22.91,.76,-.022,.614,-.24,63,3.42],
    [2.5,21.99,.73,-.23,.942,-.13,71,3.29],
    [2.96,21.49,1.08,-.33,1.01,.143,73,2.76],
    [3.5,21.13,1.58,-.18,.62,.428,67,2.32],
    [4,20.43,2.28,.05,.13,.24,62,2.42],
    [4.5,19.34,2.63,.19,-.026,-.15,59,2.18],
    [5,17.78,2.28,.087,.094,-.54,67,2.23],
    [5.75,14.97,2.84,-.125,-.055,-1.13,74,2.35],
    [6.24,13.15,2.72,-.04,-.051,-.59,59,1.97],
    [6.9,12.41,2.61,0,-.009,-.12,44,1.41],
    [7.54,12.006,2.60,0,0,.014,39,1.006],
    [7.78,11.91,2.60,0,0,.01,38,.91],
    [8,11.34,2.60,0,0,0,61,.34]
  ];
  // 带限斜率的分段三次 Hermite 插值。进出树冠均保留速度，不越过转向极点。
  function rail(t){
    let i=0;while(i<stops.length-2&&stops[i+1][0]<t)i++;
    const a=stops[i],b=stops[i+1],dt=b[0]-a[0],u=clamp((t-a[0])/dt);
    return a.map((val,j)=>{
      const slope=k=>(stops[k+1][j]-stops[k][j])/(stops[k+1][0]-stops[k][0]);
      function tangent(k){
        if(!k)return slope(0);
        if(k===stops.length-1)return 0;
        const x=slope(k-1),y=slope(k);return x*y<=0?0:2*x*y/(x+y);
      }
      return mix(val,b[j],u*u*(3-2*u))+dt*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
    });
  }
  function getCamera(t){
    const [_,r0,y0,az0,p0,bank,fov0,focus0]=rail(t);
    const d=Math.max(0,t-T.peak),brake=1-Math.exp(-3.73*d);
    const shock=pulse(t-1)*.85+pulse(t-2.5)*.37+pulse(d)+.29*pulse(t-12);
    const r=r0-brake*2.82-.5*smooth(9.5,15,t)+.024*shock;
    const y=y0+.018*shock-brake*1.56+.9*smooth(9.3,14.78,t);
    const az=az0-.24*brake-.22*smooth(8.25,15,t);
    const lookY=mix(2.6,2.12,brake);
    const pitch=t<=8?p0:Math.atan2(lookY-y,r),fov=fov0-13*brake+.57*shock;
    const s=Math.sin(az),c=Math.cos(az),l=Math.sin(pitch),m=Math.cos(pitch);
    const pivot=mix(20,11,smooth(3.38,6.18,t))*(1-smooth(7.75,8,t));
    const eye=[s*(r-pivot),y,c*(r-pivot)+pivot],right=[c,0,-s],up=[s*l,m,c*l],forward=[-s*m,l,-c*m];
    const roll=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    return {eye,az,pitch,r,lookY,bank,forward,brake,right:roll(right,up,1),
      up:roll(up,right,-1),lens:1/Math.tan(fov*Math.PI/360),focus:mix(focus0,Math.hypot(r,y-lookY),smooth(8,8.21,t))};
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

  let state=765389;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sym=()=>2*random()-1,noise=()=>random()+random()+random()-1.5;
  const data=[],counts=[];
  function add(k,x,y,z,a=0,b=0,c=0,d=0){
    data.push(k,x,y,z,a,b,c,d,random(),random());counts[k]=(counts[k]||0)+1;
  }
  // 鲸身，归一化脊柱、腹褶、吻缘及下颚。身体和各鳍共用尾摆函数。
  const profile=[[0,0,0,0],[.012,.147,.264,0],[.06,.33,.495,-.016],[.16,.512,.626,0],[.28,.70,.683,.019],[.39,.754,.658,.056],[.54,.646,.515,.056],[.68,.425,.307,.023],[.79,.277,.178,.017],[.91,.161,.074,0],[1,.079,.055,0]];
  function section(u){
    let i=1;while(u>profile[i][0]&&i<profile.length-1)i++;
    const a=profile[i-1],b=profile[i];return b.map((v,j)=>mix(a[j],v,(u-a[0])/(b[0]-a[0])));
  }
  function whale(u,a,m,glow){
    let [_,yr,zr,base]=section(u);
    const c=Math.cos(a),s=Math.sin(a);
    let dy=base+c*yr,dz=s*zr;
    add(0,u,dy,dz,m,glow,c,0);
  }
  for(let j=0;j<56800;j++){
    let u=random(),a=TAU*random();whale(u,a,0,random());
  }
  for(let side of [-1,1]){
    for(let j=0;j<930;j++){
      let u=.0005+.285*random();
      whale(u,side*(1.29+.46*Math.pow(u/.285,2.65)),1,random());
    }
    for(let i=0;i<12;i++)for(let j=0;j<198;j++){
      let u=.032+j/198*(.525-i*.007);
      whale(u,Math.PI+side*(i+.5)*.107*(1-.71*Math.pow(u/.57,3)),2,random());
    }
    for(let j=0;j<420;j++){
      let a=TAU*random(),sv=.054*(j<268?1:.38*random());
      add(0,.264+sv*Math.cos(a)/6.25,-.087+sv*Math.sin(a),side*.689,3,j<268?.2:1,0,0);
    }
    // 大翅鲸的长胸鳍，前缘保留不规则凸起，后缘收窄。
    for(let j=0;j<6750;j++){
      let v=random(),u=j%6==0?Math.sign(sym()):sym();
      let w=.255*Math.pow(Math.sin(v*Math.PI),.48)*(.99-.46*v)+.077*(1-v);
      let x=.306+(.84*v+.72*v*v+w*u+.019*Math.sin(39*v))/6.25;
      add(0,x,-.183-.84*v+.13*Math.sin(v*5)+.114*u*w,side*(.526+1.25*v),4,u,v,side);
    }
    // 尾鳍用两个弯月形扇面拼合。
    for(let j=0;j<7950;j++){
      let v=random(),u=j%7===0?Math.sign(sym()):sym();
      let w=(.24+.203*Math.pow(Math.sin(v*Math.PI),.61))*(1-v**2);
      let x=.973+(.136+.443*v+.187*v*v+w*u-.16*Math.exp(-v*14)*(u+1))/6.25;
      add(0,x,.046*Math.sin(v*4)-.085*v+.032*noise(),side*1.27*v,5,u,v,side);
    }
  }
  for(let j=0;j<1600;j++){
    const v=random(),u=random(); add(0,.64+.108*u*(1-v)+.142*v,.46+.15*v-.13*u*(1-v),.042*noise(),6,u,v,0);
  }
  // 过场鱼阵，螺旋前进；每条鱼带 15 个水流尾迹采样。
  for(let j=0;j<1120;j++){
    const lane=j%5,q=random(),k=noise(),v=noise(),hue=random();
    for(let l=0;l<16;l++)add(1,q,lane,l/16,k,v,hue,random());
  }
  for(let j=0;j<22400;j++)add(2,TAU*random(),random(),noise(),noise(),random(),random());
  for(let j=0;j<7800;j++)add(3,TAU*random(),sym(),random(),noise(),random(),random());
  add(3,0,0,0,0,0,0,1);
  // 十一道波峰。每层由连续波面、泡沫描边、垂落水珠组成。
  const beatMap=[4,4.5,4.75,5,5.25,5.5,5.75,6,6.5,6.9,7.25];
  for(let i=0;i<11;i++){
    let h=i/11,n=13-Math.floor(i*.65),time=beatMap[i];
    for(let m=0;m<18;m++){
      let count=545-i*29;
      for(let j=0;j<count;j++)add(4,h,TAU*(j+.3*random())/count,m/17,n,noise(),random(),time);
    }
    for(let j=0;j<3100-i*142;j++)add(4,h,TAU*random(),1.045,n,noise(),noise(),time);
    for(let j=0;j<n;j++){
      const a=TAU*(j+.23)/n;
      for(let l=0;l<=31;l++)add(5,h,a,l/31,n,j,i,time);
    }
  }
  for(let j=0;j<23600;j++)add(8,random(),TAU*random(),random(),sym(),noise(),random());
  for(let i=0;i<4;i++)for(let j=0;j<3950;j++)add(9,i,random(),noise(),noise(),noise(),random());
  add(6,0,0,0);add(6,1,0,0);
  for(let i=0;i<3400;i++)add(6,2,TAU*random(),random(),sym(),sym());
  for(let i=0;i<22600;i++)add(7,TAU*random(),sym(),random(),0,random(),sym());
  for(let ring=1;ring<=3;ring++)for(let i=0;i<1710;i++)add(7,TAU*random(),noise(),random(),ring,random(),sym());
  for(let i=0;i<19300;i++)add(10,sym()*11,random(),random()*39-10,random(),random(),i%3);
  for(let i=0;i<23700;i++)add(11,TAU*random(),random(),i%11,noise(),random(),random());
  // 珊瑚喷泉和悬空鲸的星屑。
  for(let j=0;j<86;j++){
    const sign=j%2?1:-1,rate=random(),az=random(),height=random();
    for(let i=0;i<281;i++)add(12,sign,rate,i/281,az,height,noise(),noise());
  }
  for(let i=0;i<5;i++)for(let j=0;j<179;j++){
    const a=j*2.39996+.046*sym(),z=sym(),speed=.61+.4*random(),life=random();
    for(let k=0;k<18;k++)add(13,i,a,k/18,z,speed,life);
  }
  for(let j=0;j<12600;j++)add(14,random(),noise(),noise(),random(),random(),random());
  for(let j=0;j<5900;j++)add(15,TAU*random(),random(),noise(),noise(),sym(),sym());
  for(let j=0;j<2900;j++)add(16,TAU*random(),random(),noise(),noise(),sym(),sym());
  for(let i=0;i<19400;i++)add(17,TAU*random(),noise(),noise(),random(),random(),i%3);
  for(let j=0;j<15;j++)for(let i=0;i<774;i++)add(18,j,i/774,noise(),noise(),noise(),random());
  const vertices=new Float32Array(data),pointCount=vertices.length/10;data.length=0;

const particleVS=/*@shader*/"Moonwhale.vert";
const particleFS=/*@shader*/"Moonwhale.frag";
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
    float cloud(vec2 p){
      float k=.51,n=0.;
      for(int i=0;i<5;i++){n+=k*noise(p);k*=.5;p=mat2(.81,-.59,.59,.81)*p*2.006;}
      return n;
    }
    float sq(float v){return v*v;}
    void main(){
      vec2 sc=vec2(1.7777778,1.);
      vec2 sky=(uv-.5)*sc,q=(uv-center)*sc;
      float n=noise(uv*vec2(26.,610.)+t*.89)-.5;
      float m=noise(uv*vec2(92.,997.)-t*.93)-.5;
      float h=cloud(3.12*sky+vec2(.034*t,8.76));
      float fog=cloud(6.89*sky+vec2(h+.064*t,1.3-h));
      float glow=exp(-2.83*dot(sky,sky));
      float dive=1.-smoothstep(6.51,7.91,t);
      float charge=smoothstep(6.93,7.96,t)*(1.-smoothstep(8.,8.27,t));
      vec3 bg=mix(vec3(.002,.006,.026),vec3(.007,.046,.128),glow);
      float shaft=cloud(vec2(12.*(sky.x-.18)/(1.16-sky.y)+.26*t,sky.y*.94));
      float caustic=cloud(vec2(sky.x*6.+.46*t,sky.y*24.+t*.25)+fog);
      bg+=vec3(.014,.38,.51)*dive*pow(shaft,2.8)*pow(uv.y,1.08)*2.3;
      bg+=vec3(.004,.105,.18)*dive*(.29+fog)*glow;
      bg+=vec3(.04,.41,.58)*dive*pow(caustic,4.)*smoothstep(.49,1.,uv.y);
      float river=sky.y-.066-.32*sin(sky.x*2.97+.49)-.34*(h-.46);
      bg+=vec3(.103,.11,.44)*fog*exp(-8.3*abs(river))*(.34+wide);
      // 遥远的弦月。月光的水面副像由水平相位噪声打散。
      vec2 v=vec2(sky.x,abs(sky.y+.27)-.27);
      vec2 c=v-vec2(-.488+.034*sin(.53*t),.219);
      float moon=length(c);
      float shade=length(c-vec2(.029,.011));
      float edge=(1.-smoothstep(.113,.114,moon))*smoothstep(.105,.107,shade);
      float starburst=exp(-sq((moon-.116)*39.));
      float moonlight=smoothstep(8.48,10.,t)*(.72-.34*smoothstep(8.86,9.6,t)*(1.-smoothstep(10.16,11.14,t)));
      bg+=vec3(.56,.76,1.)*moonlight*(edge*(.29+.49*fog+.27*caustic)+.077*starburst+.24*exp(-moon*6.));
      bg+=vec3(.028,.107,.17)*wide*exp(-abs(q.y-.042)*10.)*(.48+h);
      vec2 u=uv;
      float deep=max(0.,-q.y);
      vec2 ref=uv+vec2((.010+.15*deep)*(n+.56*m),.006*n);
      vec2 dx=vec2(.0019+deep*.015,.0011);
      vec3 water=texture(mirror,ref).rgb*.42+(texture(mirror,ref+dx).rgb+texture(mirror,ref-dx).rgb)*.29;
      vec3 col=texture(scene,u).rgb;
      col+=water*vec3(.73,.83,1.)*(.83+.75*n);
      col+=texture(fine,u).rgb*.54+texture(soft,u).rgb*.64+texture(haze,u).rgb*.85;
      col+=texture(mistTex,u).rgb*.68+texture(airTex,u).rgb*.52;
      col+=texture(flare,u).rgb*vec3(.77,.75,.94)*(.214+1.03*flash+.39*impact);
      vec2 ray=(uv-mix(vec2(.5),star,smoothstep(8.06,8.53,t)))*sc;
      col+=mix(vec3(.28,.74,1.),vec3(1.,.72,.36),wide)*flash*(1.26*exp(-length(ray)*4.8)+1.68*exp(-abs(ray.y)*166.-abs(ray.x)*2.1));
      col+=vec3(.19,.59,1.)*impact*.31*exp(-length(sky)*3.7);
      
      float pierce=smoothstep(7.848,8.014,t)*exp(-max(0.,t-8.018)*11.);
      float rr=length(sky);
      float phi=atan(sky.y,sky.x);
      float streak=pow(noise(vec2(phi*158.,5.1*t)),4.);
      col+=pierce*mix(vec3(1.,.715,.37),vec3(.26,.65,1.),smoothstep(0.,.32,rr))*
         (exp(-rr*6.2)*6.+.11+streak*.67*(.62+.76*fog)+2.5*exp(-abs(sky.y)*90.-abs(sky.x)*2.6));
      vec3 fg=pow(1.-exp(-max(col,vec3(0.))*1.03),vec3(.694));
      vec3 rgb=bg*(1.-.83*charge)+(1.-bg)*fg;
      rgb*=1.-.24*smoothstep(.4,1.,length(sky));
      vec4 word=texture(ink,uv+vec2(.0,.012*drift));
      rgb*=1.-fade*.89*(1.-smoothstep(.097,.207,uv.y))*exp(-4.9*sky.x*sky.x);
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
      target(dst);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(P.uReflect,dst===mirror?-1:1);
      gl.drawArrays(gl.POINTS,0,pointCount);
    }
    gl.disable(gl.BLEND);gl.bindVertexArray(null);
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
    const F=finalPass.loc;
    gl.uniform2fv(F.center,project(cam,0));gl.uniform2fv(F.star,project(cam,crownY));
    gl.uniform1f(F.t,t);gl.uniform1f(F.wide,cam.brake);
    gl.uniform4fv(F.music,amp);gl.uniform1f(F.flash,flash+.57*beat(t,14,.27)+.26*beat(t,12,.29)+.29*beat(t,8.75,.24));gl.uniform1f(F.impact,impact);
    gl.uniform1f(F.fade,0);
    gl.uniform1f(F.drift,1-smooth(11.87,12.96,t));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
return frame; } return start();
}
