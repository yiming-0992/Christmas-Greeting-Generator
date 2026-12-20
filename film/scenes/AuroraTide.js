function AuroraTide(canvas){
const score={"melody":[[0.025,78,0.78],[0.5,81,0.7],[0.75,76,0.42],[1,74,1],[1.5,69,0.53],[2,71,0.71],[2.25,73,0.45],[2.5,74,0.92],[3,78,0.94],[3.375,76,0.55],[3.5,74,0.65],[3.75,71,0.56],[4,69,0.95],[4.5,74,0.84],[4.75,76,0.65],[5,78,1],[5.25,79,0.62],[5.5,81,1.04],[5.75,83,0.64],[6,86,0.9],[6.5,81,0.73],[7.25,85,0.65],[8,86,1.06],[8.5,81,0.78],[8.75,78,0.57],[9,76,0.96],[9.5,81,0.81],[9.75,76,0.56],[10,78,1.03],[10.5,74,0.79],[10.75,71,0.58],[11,73,0.79],[11.25,74,0.59],[11.5,76,0.96],[11.75,78,0.69],[12,79,1.07],[12.5,83,0.76],[12.75,81,0.58],[13,76,0.85],[13.5,73,0.72],[13.75,76,0.49],[14,74,1.04],[14.025,86,0.61]],"drums":[[1,0.97],[2.5,0.66],[3.5,0.39],[4,0.52],[5,0.66],[5.75,0.37],[6,0.6],[8,1.23],[8.75,0.43],[9,0.75],[10,0.92],[10.75,0.38],[11,0.65],[11.5,0.68],[12,0.92],[13,0.73],[14,0.88]]};
const T=Object.freeze({surface:1,whirl:1.81,grow:2.5,arch:4.5,orb:5.75,rush:6,return:6.9,
  inhale:7.54,peak:8,echo:8.75,aurora:12,finale:14,duration:15,fireworks:[9,10,11.5,12,12]});
function start(){
  const W=1920,H=1080, TAU=Math.PI*2,crownY=4.94,treeX=0;
  const $=q=>document.querySelector(q),clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function pulse(d){d=Math.max(0,d);return Math.sin(54*d)*Math.exp(-10*d);}
  function beat(t,a,w=.21){return smooth(a,a+.035,t)*Math.exp(-Math.max(0,t-a)/w);}
  // 时间、轨道半径、高度、水平角、俯仰、横滚、视场、对焦距离。
  const stops=[
    [0,8.3,-2.33,-.23,.38,-.09,51,7.6],
    [.68,6.75,-1.56,-.095,.325,-.19,51,6.6],
    [1,5.93,0,.015,.214,-.397,57,5.3],
    [1.25,5.28,1.16,.135,-.056,-.431,60,5.3],
    [1.81,4.95,1.88,.39,-.265,-.206,56,5.25],
    [2.5,4.57,1.03,.53,-.038,-.016,52,3.7],
    [2.99,3.19,.87,.46,.20,.076,56,1.95],
    [3.56,1.03,1.21,.23,.71,.19,65,1.16],
    [3.99,.242,1.53,.06,1.232,.27,72,1.1],
    [4.5,.086,1.94,-.28,1.475,.154,76,1.19],
    [4.97,.26,2.46,-.42,1.10,-.114,70,1.08],
    [5.32,.96,2.76,-.29,.45,-.18,58,.83],
    [5.54,1.38,2.96,.016,.224,-.09,52,.68],
    [5.78,1.495,3.077,.25,.027,-.028,43,.62],
    [6.03,1.44,3.19,.47,.102,.06,46,.65],
    [6.47,1.36,3.48,1.18,.262,.153,51,.96],
    [6.9,1.44,3.98,1.98,.27,.098,49,1.09],
    [7.28,1.61,4.44,2.44,.207,.032,46,1.39],
    [7.54,1.56,4.69,2.61,.132,.0,44,1.55],
    [7.96,1.27,4.91,2.76,.024,.0,42,1.27],
    [8,1.26,4.91,2.76,.023805,0,42,1.26]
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
    const d=Math.max(0,t-T.peak),brake=1-Math.exp(-3.26*d);
    const shock=pulse(t-1)*.94+pulse(d)+.28*pulse(t-12);
    const r=mix(r0,8.52-.56*smooth(9.5,15,t),brake)+.042*shock;
    const y=mix(y0,2.40-.98*smooth(8.65,13.74,t),brake)+.045*shock;
    const az=az0+.47*brake+.66*(1-Math.exp(-.21*d));
    const lookY=mix(y0+Math.tan(p0)*r0,2.097+.017*Math.cos(d*.88),brake);
    const pitch=Math.atan2(lookY-y,r),fov=mix(fov0,48,brake)+shock*.57;
    const s=Math.sin(az),c=Math.cos(az),l=Math.sin(pitch),m=Math.cos(pitch);
    const eye=[s*r,y,c*r],right=[c,0,-s],up=[s*l,m,c*l],forward=[-s*m,l,-c*m];
    const roll=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    return {eye,az,pitch,r,lookY,bank,forward,brake,right:roll(right,up,1),
      up:roll(up,right,-1),lens:1/Math.tan(fov*Math.PI/360),focus:mix(focus0,r,brake)};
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

  let state=914101;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sym=()=>2*random()-1,noise=()=>random()+random()+random()-1.5;
  const data=[],counts=[];
  function add(k,x,y,z,a=0,b=0,c=0,d=0){
    data.push(k,x,y,z,a,b,c,d,random(),random());counts[k]=(counts[k]||0)+1;
  }
  const R=h=>.078+1.785*(1-h)**.919;
  const branchTimes=[2.5,2.75,3,3.25,3.5,3.75,4,4.25,4.5,4.75,5,5.25,5.5,5.75,6,6.25,6.50,6.90];
  // 18 层弧形冰叶。11 条晶丝交织成一枝，边缘有细小分叉与金色尖梢。
  for(let i=0;i<18;i++){
    const h=i/18,n=25-i, birth=branchTimes[i];
    for(let j=0;j<n;j++){
      const a=TAU*(j+.13*sym())/n+i*2.39996, reach=.875+.21*random();
      const hue=random(),curve=sym();
      for(let strand=-5;strand<=5;strand++){
        for(let k=0;k<31;k++){
          const u=(k+random())/31;
          add(0,h,a,u,(strand+.23*sym())/5,reach,hue,birth);
        }
      }
      for(let m=0;m<40;m++)add(0,h,a,(m+random())/40,0,reach,1.15,birth);
      for(let line=0;line<2;line++){
        const len=(.155+.32*random())*(1-.65*h);
        for(let m=0;m<=33;m++)add(1,h,a,m/33,line*.047,reach,len,birth);
      }
    }
  }
  // 瀑布粒子、冰枝上流动的节日灯串。
  for(let j=0;j<9600;j++)add(2,random(),TAU*random(),random(),noise(),noise(),0);
  for(let i=0;i<18;i++){
    const n=25-i;
    for(let j=0;j<560;j++)add(2,i/18,TAU*j/560,n,i*2.39996,noise(),1,branchTimes[i]);
  }
  // 36 个银河球，单独为 5.75 秒的特写保留一颗主球。
  for(let i=0;i<36;i++){
    const hero=i===23,h=hero?.627:(i+.27)/40;
    const a=hero?.25:i*2.39996+.32;
    const age=hero?5.038:branchTimes[Math.floor(h*18)];
    add(3,h,a,0,hero?.137:(.056+random()*.033)*(1-.27*h),i%3,+hero,age);
    for(let j=1;j<14;j++)add(3,h,a,j/13,.029,i%3,+hero,age);
  }
  // 80 个六瓣雪花，每个冰晶单独旋转。
  for(let i=0;i<80;i++){
    const h=.024+.88*(i+.65*random())/80,a=i*2.40+1.62;
    const size=(.056+.063*random())*(1-h*.4);
    function arm(x,y,angle){
      add(4,h,a,size,x*Math.cos(angle)-y*Math.sin(angle),y*Math.cos(angle)+x*Math.sin(angle),i,branchTimes[Math.floor(h*18)]);
    }
    for(let j=0;j<6;j++){
      const theta=j*TAU/6;
      for(let k=0;k<=14;k++)arm(k/14,0,theta);
      for(const s of [-1,1])for(let k=1;k<6;k++){
        arm(.39+.19*k/5,.246*k*s/5,theta);
        arm(.667+.17*k/5,.191*k*s/5,theta);
      }
    }
  }
  // 六条流星尾迹；第一条经过特写球后引导视线到顶星。
  for(let i=0;i<6;i++){
    for(let k=0;k<1110;k++)add(5,i,random(),noise(),noise(),noise());
    add(5,i,0,0,0,0,1);
  }
  add(6,0,0,0);add(6,1,0,0);
  for(let i=0;i<3500;i++)add(6,2,TAU*random(),random(),sym(),sym());
  // 超新星，三个独立半径的冲击前缘和三维弹射星尘。
  for(let i=0;i<23200;i++)add(7,TAU*random(),sym(),random(),0,random(),sym());
  for(let ring=1;ring<=3;ring++)for(let i=0;i<1730;i++)add(7,TAU*random(),noise(),random(),ring,random(),sym());
  // 倒悬的星海与水面以上的漩涡。
  for(let i=0;i<18400;i++){
    const r=random(),lane=i%7;
    add(8,r,lane,noise(),noise(),random(),noise());
  }
  for(let i=0;i<14700;i++)add(9,TAU*random(),random(),random(),sym(),noise(),random(),i%11===0?1:0);
  // 水下飘浮物，后景雪屑，冰湖与脉冲环。
  for(let i=0;i<15100;i++)add(10,sym()*11,random(),sym()*11,random(),random(),i%3);
  for(let i=0;i<17800;i++)add(11,TAU*random(),random(),i%11,noise(),random(),random());
  // 从内向上穿越的四重星光拱门。
  for(let j=0;j<8;j++)for(let i=0;i<2020;i++)add(12,j,TAU*random(),noise(),noise(),random(),random());
  // 左右声部、下垂金柳与冰蓝复瓣；每条弹道有 17 个延迟采样。
  for(let i=0;i<5;i++)for(let j=0;j<155;j++){
    const a=j*2.39996+.046*sym(),z=sym(),speed=.59+.4*random(),life=random();
    for(let k=0;k<17;k++)add(13,i,a,k/17,z,speed,life);
  }
  for(let j=0;j<23;j++)for(let i=0;i<511;i++)add(14,j,i/511,noise(),noise(),random(),random());
  for(let j=0;j<3650;j++)add(15,TAU*random(),random(),noise(),noise(),sym(),sym());
  for(let j=0;j<2400;j++)add(16,TAU*random(),random(),noise(),noise(),sym(),sym());
  const vertices=new Float32Array(data),pointCount=vertices.length/10; data.length=0;

const particleVS=/*@shader*/"AuroraTide.vert";
const particleFS=/*@shader*/"AuroraTide.frag";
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
      for(int i=0;i<5;i++){
        n+=k*noise(p);k*=.5;p=mat2(.81,-.59,.59,.81)*p*2.006;
      }
      return n;
    }
    float sq(float v){return v*v;}
    void main(){
      vec2 sc=vec2(1.7777778,1.);
      vec2 sky=(uv-.5)*sc,q=(uv-center)*sc;
      float sub=1.-smoothstep(.92,1.15,t);
      float charge=smoothstep(6.90,7.95,t)*(1.-smoothstep(8.,8.16,t));
      vec2 mp=sky*vec2(2.1,2.8)+vec2(t*.025,8.2);
      float h=cloud(mp),fog=cloud(mp*2.23+h);
      float arc=sky.y-.12-.238*sin(sky.x*3.4+.65)-.23*(h-.46);
      vec3 bg=mix(vec3(.002,.01,.034),vec3(.016,.06,.124),exp(-2.68*dot(sky,sky)));
      bg+=vec3(.003,.177,.219)*pow(fog,2.3)*exp(-5.5*abs(arc));
      bg+=vec3(.004,.014,.028)*h;
      // 海面下的浮光、掠过镜头的水线和瞬时折射。
      float n=noise(uv*vec2(22.,513.)+t*.79)-.5;
      float m=noise(uv*vec2(83.,961.)-t*.8)-.5;
      float surface=1.-smoothstep(.86,1.21,t);
      float waterline=surface+.063*sin(uv.x*9.+t*11.)+.112*(fog-.46);
      float glint=exp(-sq(37.*(uv.y-waterline)))*smoothstep(.82,.96,t)*(1.-smoothstep(1.1,1.24,t));
      float shaft=cloud(vec2((uv.x-.5)/(1.72-uv.y)*13.+.33*t,uv.y*.82));
      bg+=vec3(.006,.129,.162)*sub*pow(shaft,2.74)*uv.y*2.84;
      bg+=vec3(.21,.70,.88)*glint;
      vec2 u=uv+.006*sub*vec2(fog-.5,h-.5)+.024*glint*vec2(n,m);
      // 沿深度积分的流动极光帘。12 秒和声加强时向两翼展开。
      float lightUp=smoothstep(8.18,9.75,t);
      vec3 aurora=vec3(0.);
      if(lightUp>0.){
        float amp=.51+.80*music.w+.22*music.y;
        vec2 v=vec2(sky.x,abs(sky.y+.278)-.278);
        for(int i=0;i<12;i++){
          float f=float(i)/11.;
          float x=v.x*(1.+.28*f)+.031*t+.166*f;
          float wave=.085+.18*sin(4.7*x+1.2*f+.22*t)+.061*sin(10.*x+f)+.055*cos(x*15.-.45*t)+f*.092;
          float z=v.y-wave;
          float tex=noise(vec2(x*98.-t,.74*t+f*1.2));
          float density=exp(-abs(z)*mix(8.,26.,step(z,.0)))*(.31+tex*.96);
          vec3 hue=mix(vec3(.014,.78,.46),vec3(.116,.39,.92),smoothstep(.01,.24,z+.066*sin(x*15.)));
          aurora+=hue*density*.052;
        }
        bg+=aurora*amp*lightUp*(.26+.74*smoothstep(.034,.49,abs(sky.x)))*(.17+.83*smoothstep(-.33,-.05,sky.y));
      }
      bg+=vec3(.023,.064,.092)*wide*exp(-abs(q.y-.07)*13.);
      vec3 col=texture(scene,u).rgb;
      float deep=max(0.,-q.y);
      vec2 ref=uv+vec2((.010+.16*deep)*(n+.56*m),.006*n);
      vec2 dx=vec2(.0019+deep*.015,.0011);
      vec3 water=texture(mirror,ref).rgb*.42+(texture(mirror,ref+dx).rgb+texture(mirror,ref-dx).rgb)*.29;
      col+=water*vec3(.73,.83,1.)*(.83+.75*n);
      col+=texture(fine,u).rgb*.54+texture(soft,u).rgb*.64+texture(haze,u).rgb*.85;
      col+=texture(mistTex,u).rgb*.68+texture(airTex,u).rgb*.52;
      col+=texture(flare,u).rgb*vec3(.77,.75,.94)*(.24+1.53*flash+.7*impact);
      vec2 ray=(uv-star)*sc;
      col+=vec3(1.,.649,.218)*flash*(.77*exp(-length(ray)*5.6)+2.*exp(-abs(ray.y)*168.-abs(ray.x)*2.1));
      col+=vec3(.35,.74,1.)*impact*.68*exp(-length(sky)*3.3);
      vec3 fg=pow(1.-exp(-max(col,vec3(0.))*1.03),vec3(.694));
      vec3 rgb=bg*(1.-.80*charge)+(1.-bg)*fg;
      rgb*=1.-.19*smoothstep(.35,1.03,length(sky));
      vec4 word=texture(ink,uv+vec2(.0,.012*drift));
      rgb*=1.-fade*.90*(1.-smoothstep(.097,.207,uv.y))*exp(-4.9*sky.x*sky.x);
      rgb=mix(rgb,word.rgb,word.a*fade);
      rgb+=(hash(gl_FragCoord.xy)-.5)*.0039;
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
    gl.uniform1f(F.drift,1-smooth(12.18,13.34,t));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
return frame; } return start();
}
