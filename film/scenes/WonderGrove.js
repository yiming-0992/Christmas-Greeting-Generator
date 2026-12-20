function WonderGrove(canvas){
const score={"melody":[[0.025,78,0.78],[0.5,81,0.7],[0.75,76,0.42],[1,74,1],[1.5,69,0.53],[2,71,0.71],[2.25,73,0.45],[2.5,74,0.92],[3,78,0.94],[3.375,76,0.55],[3.5,74,0.65],[3.75,71,0.56],[4,69,0.95],[4.5,74,0.84],[4.75,76,0.65],[5,78,1],[5.25,79,0.62],[5.5,81,1.04],[5.75,83,0.64],[6,86,0.9],[6.5,81,0.73],[7.25,85,0.65],[8,86,1.06],[8.5,81,0.78],[8.75,78,0.57],[9,76,0.96],[9.5,81,0.81],[9.75,76,0.56],[10,78,1.03],[10.5,74,0.79],[10.75,71,0.58],[11,73,0.79],[11.25,74,0.59],[11.5,76,0.96],[11.75,78,0.69],[12,79,1.07],[12.5,83,0.76],[12.75,81,0.58],[13,76,0.85],[13.5,73,0.72],[13.75,76,0.49],[14,74,1.04],[14.025,86,0.61]],"drums":[[1,0.97],[2.5,0.66],[3.5,0.39],[4,0.52],[5,0.66],[5.75,0.37],[6,0.6],[8,1.23],[8.75,0.43],[9,0.75],[10,0.92],[10.75,0.38],[11,0.65],[11.5,0.68],[12,0.92],[13,0.73],[14,0.88]]};
const T=Object.freeze({surface:6,gates:[1,2.5,3.5,4,5,5.75,6,8,12],clash:6,peak:8,echo:8.75,concert:12,finale:14,duration:15,fireworks:[9,10,11.5,12,12]});
function start(){
  const W=1920,H=1080, TAU=Math.PI*2,crownY=5.08,treeX=0;
  const $=q=>document.querySelector(q),clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function pulse(d){d=Math.max(0,d);return Math.sin(54*d)*Math.exp(-10*d);}
  function beat(t,a,w=.21){return smooth(a,a+.035,t)*Math.exp(-Math.max(0,t-a)/w);}

  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),unit=v=>v.map(x=>x/(Math.hypot(...v)||1));
  const sub=(a,b)=>a.map((x,i)=>x-b[i]),blend=(a,b,w)=>a.map((x,i)=>mix(x,b[i],w));
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  function spline(stops,t){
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
  const PI=Math.PI;
  // The bird and the lens share the same flight curve. The second half of
  // the loop passes upside down; the local right vector remains continuous.
  const way=[
   [0,-6.7,3.4,-2,1.25,.02,0],[.99,-3.01,2.01,-1.31,.93,-.13,.22],
   [1.45,-1.4,1.77,.18,.84,.08,.16],[1.95,.05,2.04,1.39,1.11,-.14,-.16],
   [2.53,1.83,1.28,1.48,2.09,-.19,-.35],[3,2.79,1.09,.023,3.04,.15,-.42],
   [3.53,2.14,1.53,-1.92,3.96,.21,-.26],[4,.21,1.23,-2.78,4.73,.01,-.14],
   [4.5,-1.59,1.62,-1.89,5.51,.31,-.36],[5,-1.58,2.03,0,6.28,.17,-.11],
   [5.6,-.92,3.6,1.47,6.28,1.56,.16],[6,.01,4.97,.1,6.28,3.13,.27],
   [6.54,.76,3.79,-1.48,6.28,4.63,.26],[7,.45,2.16,.01,6.28,6.22,.15],
   [7.3,.1,2.91,1.23,6.26,7.4,.19],[7.63,-.21,4.33,.69,5.57,8.22,.35],
   [8,0,5.08,0,4.97,6.36,.07],[8.52,0,5.04,0,4.4,6.57,-.045],[10,0,5.03,0,3.71,6.46,0],[15,0,5.03,0,2.88,6.46,0]
  ];
  const bird=t=>spline(way,t).slice(1);
  const stops=[
    [0,5.01,-.34,.348,0,.94,.07,-.031,37],
    [.5,4.45,-.16,.274,0,.984,.04,.017,38],
    [1,4.24,.016,.194,0,1.036,-.06,.023,41],
    [1.51,3.89,.22,.188,-.16,1.04,-.03,.08,47],
    [1.97,3.83,.078,.19,0,1.12,.04,-.065,46],
    [2.5,1.89,-.67,.17,0,0,0,-.207,51],
    [3,1.63,-.17,.27,0,0,0,.116,59],
    [3.48,1.83,.76,.227,0,0,0,.248,64],
    [4,1.49,1.73,.19,0,0,0,.29,62],
    [4.55,1.84,2.47,.25,0,0,0,.13,58],
    [5,1.74,3.07,.122,0,0,0,.018,62],
    [5.55,1.94,3.14,-1.05,0,0,0,-.26,71],
    [6,2.18,3.22,-2.78,0,0,0,-.132,74],
    [6.52,2.16,3.25,-4.28,0,0,0,.027,69],
    [7,1.92,3.17,-5.87,0,0,0,.228,65],
    [7.32,3.05,3.19,-6.54,0,2.98,0,.27,58],
    [7.58,4.95,3.34,-6.52,0,3.49,0,.158,53],
    [7.85,7.39,3.29,-6.32,0,2.47,0,.04,50],
    [8,8.57,3.14159265,-6.24,0,2.265,0,0,48]
  ];
  function getCamera(t){
    let [_,r,az,b,x,y,z,bank,fov]=spline(stops,t),d=Math.max(0,t-8);
    const pos=bird(t).slice(0,3);
    const link=smooth(1.79,2.61,t)*(1-smooth(7.28,7.86,t));
    let aim=blend([x,y,z],pos,link);
    const drift=smooth(8.25,15,t);
    az+=.135*drift;b-=.059*drift;
    r+=.71*(1-Math.exp(-3.28*d))-.67*drift;
    const forward=[-Math.sin(az)*Math.cos(b),-Math.sin(b),-Math.cos(az)*Math.cos(b)];
    const eye=sub(aim,forward.map(v=>v*r));
    const right=[Math.cos(az),0,-Math.sin(az)],up=cross(right,forward);
    const axis=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    const lens=1/Math.tan((fov+.79*pulse(t-1)+1.21*pulse(d)+.69*pulse(t-6))*Math.PI/360);
    return {eye,az,bank,forward,brake:smooth(7.22,8,t),right:axis(right,up,1),up:axis(up,right,-1),lens,focus:r};
  }
  function flight(P,t){
    const world=[];
    for(let i=0;i<68;i++)world.push(...bird(t-i*.027).slice(0,3));
    gl.uniform3fv(P.path,world);
  }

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
  // Vertical leaf sprays, veins of light, an orbit of sugar crystals
  for(let i=0;i<17;i++){
    let h=i/17,n=31-i;
    for(let j=0;j<n;j++){
      let a=TAU*(j+.084*sym())/n+i*2.3999,l=.87+.19*random();
      for(let k=0;k<353-i*4;k++)add(0,h,a,random(),sym(),l,random(),random());
      for(let k=0;k<182;k++)add(0,h,a,k/182,k%2?1:-1,l,2,random());
      for(let k=0;k<32;k++)add(1,h,a,k/31,l,j,i,random())
    }
  }
  for(let i=0;i<55000;i++)add(2,i/55000,i%5,noise(),noise(),random(),noise());
  for(let i=0;i<29700;i++)add(3,random(),noise(),noise(),random(),noise(),i%5);
  for(let i=0;i<28000;i++)add(4,TAU*random(),random(),sym(),sym(),random(),i%3);
  for(let i=0;i<14600;i++)add(5,TAU*random(),sym(),random(),random(),random(),i%8);
  for(let i=0;i<15100;i++)add(8,TAU*random(),sym(),random(),random(),random(),i%5);
  for(let i=0;i<18;i++){
    let a=i*TAU/18;
    for(let j=0;j<1366;j++)add(9,a,random(),sym(),noise(),noise(),i%5);
  }
  for(let i=0;i<9;i++)for(let j=0;j<2711;j++)add(10,i/9,j/2711,i,noise(),noise(),random());
  for(let i=0;i<240;i++){
   let a=TAU*random(),z=sym(),r=2.22+random()*4.7;
   for(let j=0;j<89;j++)add(14,a,z,r,j/89,i,random());
  }
  for(let j=0;j<16500;j++)add(17,random(),noise(),noise(),noise(),random(),j%4);
  for(let j=0;j<27800;j++)add(18,TAU*random(),sym(),random(),random(),random(),j%6);
  for(let j=0;j<22000;j++)add(19,TAU*random(),random(),sym(),random(),random(),j%5);


 for(let i=0;i<8800;i++)add(20,random(),noise(),noise(),random(),noise(),i%4);
 for(let i=0;i<5700;i++)add(21,random(),noise(),noise(),random(),random(),i%4);
 for(let i=0;i<16900;i++)add(22,random(),random(),sym(),noise(),random(),i%5);

  for(let j=0;j<46700;j++)add(23,TAU*random(),random(),random(),noise(),random(),j%5);
  for(let j=0;j<88;j++)for(let i=0;i<54;i++)add(24,j/88,random(),random(),noise(),random(),0);
  for(let j=0;j<14200;j++)add(25,TAU*random(),sym(),random(),noise(),random(),j%6);
  for(let j=0;j<1500;j++)add(26,TAU*random(),random(),noise(),random(),random(),j%5);
  for(let i=0;i<31000;i++)add(11,random()*24-12,random()*12-1,sym()*15+3,sym(),random(),i%4);
  for(let i=0;i<18400;i++)add(12,TAU*random(),random(),noise(),noise(),random(),i%6);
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


 const vertices=new Float32Array(data),pointCount=vertices.length/10;data.length=0;
const particleVS=/*@shader*/"WonderGrove.vert";
const particleFS=/*@shader*/"WonderGrove.frag";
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
      // Keep invalid HDR samples out of the bloom pyramid and streak filter.
      if(any(isnan(c)) || any(isinf(c)))return vec3(0.);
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
      vec3 bg=mix(vec3(.007,.005,.033),vec3(.019,.054,.115),glow);
      bg+=mix(vec3(.045,.165,.277),vec3(.021,.215,.169),.5+.5*sin(rd.x*4.+h*2.8+t*.21))*ribbon*fog;
      bg+=vec3(.132,.048,.104)*wide*exp(-abs(q.y-.061)*10.)*(.25+fog);
      float stars=hash(floor(coord*730.));
      bg+=smoothstep(.995,1.,stars)*ribbon*fog*.19;
      
      float hall=cloud(vec2(rd.x*11.4/(1.48-rd.y)+.46*rd.z+t*.076,rd.y*.68));
      float shaft=pow(hall,3.12)*(.36+uv.y+.26*h);
      bg+=vec3(.027,.182,.15)*shaft*(1.-.6*wide);
      bg+=vec3(.063,.073,.034)*exp(-3.87*abs(uv.y-.43))*fog*(1.-wide);
      vec2 u=uv;
      float deep=max(0.,-q.y);
      vec2 ref=uv+vec2((.011+.16*deep)*(n+.59*m),.006*n);
      vec2 dx=vec2(.002+deep*.015,.0011);
      vec3 water=texture(mirror,ref).rgb*.42+(texture(mirror,ref+dx).rgb+texture(mirror,ref-dx).rgb)*.29;
      vec3 col=texture(scene,u).rgb;
 float pre=1.-smoothstep(6.12,6.66,t);
      col+=water*vec3(.79,.86,1.)*(.85+.75*n);
      col+=(texture(fine,u).rgb*.47+texture(soft,u).rgb*.51+texture(haze,u).rgb*.67)*(.7-.51*pre);
      col+=(texture(mistTex,u).rgb*.58+texture(airTex,u).rgb*.48)*(.66-.5*pre);
      col+=texture(flare,u).rgb*vec3(.77,.75,.94)*(.18+1.28*flash+.38*impact);
      vec2 ray=(uv-star)*sc;
      col+=vec3(1.,.62,.243)*flash*(.96*exp(-length(ray)*5.6)+1.23*exp(-abs(ray.y)*168.-abs(ray.x)*2.1));
      col+=vec3(.93,.54,.24)*impact*.18*exp(-length(sky)*4.);
      
      float speedlines=pow(noise(vec2(279.*atan(sky.y,sky.x),8.7*t+length(sky))),5.);
      col+=vec3(1.,.56,.286)*passHit*speedlines*.06*smoothstep(.29,.84,length(sky));
      col+=vec3(1.,.54,.23)*impact*(.84*exp(-length(sky)*6.85)+1.56*exp(-abs(sky.y)*146.-abs(sky.x)*2.5));
      float vortex=smoothstep(5.78,6.05,t)*(1.-smoothstep(6.12,6.78,t));
      float ang=atan(sky.y,sky.x);
      float rays=noise(vec2(ang*34.,t*2.));
      col+=mix(vec3(.12,.52,1.),vec3(1.,.51,.16),.5+.5*cos(ang*2.+t*5.))*vortex*pow(rays,4.)*exp(-2.85*length(sky))*.9;
      col+=vec3(1.,.57,.16)*vortex*.24*exp(-length(sky)*7.4);
      vec3 fg=pow(1.-exp(-max(col,vec3(0.))*1.03),vec3(.686));
      vec3 rgb=bg*(1.-.44*charge)+(1.-bg)*fg;
      rgb=pow(max(rgb,vec3(0.)),vec3(1.094));rgb*=1.-.26*smoothstep(.29,1.07,length(sky));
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
// Turned wooden hussars. A single jointed mesh is instanced for all ranks.
const show=program(/*@shader*/"WonderGrove.show.vert",/*@shader*/"WonderGrove.show.frag");
const mesh=[];let joint=0;
function tri(a,b,c,m){mesh.push(...a,m,joint,...b,m,joint,...c,m,joint)}
function quad(a,b,c,d,m){tri(a,b,c,m);tri(a,c,d,m)}
function skin(fn,n,m,mat){
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(fn(i/n,j/m),fn((i+1)/n,j/m),fn((i+1)/n,(j+1)/m),fn(i/n,(j+1)/m),mat);
}
function lathe(x,z,path,m,n=36){
 for(let j=1;j<path.length;j++){
  const at=(i,v)=>[x+Math.sin(TAU*i/n)*path[v][1],path[v][0],z+Math.cos(TAU*i/n)*path[v][1]];
  for(let k=0;k<n;k++)quad(at(k,j-1),at(k+1,j-1),at(k+1,j),at(k,j),m);
 }
}
function cyl(x,y,z,r,h,m,n=30,b=.007){
 let lo=y-h*.5,hi=y+h*.5;b=Math.min(h*.36,r*.25,b);
 lathe(x,z,[[lo,0],[lo,r-b],[lo+b,r],[hi-b,r],[hi,r-b],[hi,0]],m,n)
}
function ball(x,y,z,X,Y,Z,m,n=14,angle=0){
 skin((u,v)=>{
  const a=TAU*u,b=Math.PI*(v-.5),p=X*Math.cos(b)*Math.sin(a),q=Y*Math.sin(b);
  return [x+p*Math.cos(angle)-q*Math.sin(angle),y+q*Math.cos(angle)+p*Math.sin(angle),z+Z*Math.cos(a)*Math.cos(b)]
 },n,Math.ceil(n*.58),m)
}
function box(x,y,z,X,Y,Z,m){
 const p=Array.from({length:8},(_,i)=>[x+((i&1)-.5)*X,y+(((i>>1)&1)-.5)*Y,z+(((i>>2)&1)-.5)*Z]);
 for(let f of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])quad(...f.map(k=>p[k]),m)
}
function tube(fn,r,m,n=16,q=6){
 const point=(i,j)=>{
   let a=i/n,v=unit(sub(fn(a+.0001),fn(a-.0001))),x=unit(cross(v,Math.abs(v[2])>.94?[0,1,0]:[0,0,1])),y=cross(v,x),p=fn(a);
   return p.map((u,k)=>u+r*(x[k]*Math.cos(j*TAU/q)+y[k]*Math.sin(j*TAU/q)))
 };
 for(let i=0;i<n;i++)for(let j=0;j<q;j++)quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),m)
}
function badge(x,y,z,r,points,m){
 for(let i=0;i<points*2;i++){
  function tip(k){let a=Math.PI*k/points,s=k%2?r*.52:r;return[x+s*Math.sin(a),y+s*Math.cos(a),z]}
  tri(tip(i),tip(i+1),[x,y,z+r*.41],m)
 }
}
// Generate smooth normals on the lathed, sculpted and hand-painted toys.
// Each mesh can be instanced at many different positions on the garlands.
const parts=new Map();
function make(name,fn){
 mesh.length=0;joint=0;fn();joint=0;
 const normals=new Map(),out=[],refs=[];
 for(let i=0;i<mesh.length;i+=15){
   const a=mesh.slice(i,i+3),b=mesh.slice(i+5,i+8),c=mesh.slice(i+10,i+13);
   let n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);
   if(l<1e-11)continue;
   for(let j=0;j<3;j++){
    const v=mesh.slice(i+5*j,i+5*j+5),key=v.map(x=>Math.round(x*100000)).join('/');
    let q=normals.get(key)||[0,0,0];for(let k=0;k<3;k++)q[k]+=n[k]/l;
    normals.set(key,q);refs.push([v,key]);
   }
 }
 for(let [v,key] of refs){let n=normals.get(key);out.push(...v,...(Math.hypot(...n)<1e-5?[0,1,0]:unit(n)))}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===1?2:3,gl.FLOAT,false,32,[0,12,20][i])}
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 for(let i=3;i<=5;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,(i-3)*16);gl.vertexAttribDivisor(i,1)}
 gl.bindVertexArray(null);
 parts.set(name,{vao,buf,count:out.length/8,poses:[]});
}
const sides=[-1,1];
function bow(x,y,z,m){
 for(let d of sides){
  ball(x+d*.104,y,z,.108,.083,.052,m,12,d*.25);
  ball(x+d*.081,y-.093,z-.018,.042,.114,.025,m,10,d*.51)
 }
 ball(x,y,z+.041,.055,.061,.041,1,12)
}
function cheekFace(fur,cat=false,human=false){
 joint=1;
 ball(0,1.127,0,.465,.392,.389,fur,36);
 for(const d of sides){
   const x=d*.163;
   joint=2;
   ball(x,1.118,.365,.076,.095,.047,0,18);
   ball(x,1.098,.397,.057,.059,.024,cat?5:19,16);
   ball(x,1.122,.412,.041,.064,.024,0,14);
   ball(x-.019,1.157,.437,.021,.024,.012,27,12);
   ball(x+.024,1.103,.438,.009,.012,.006,27,9);
   joint=1;
   ball(d*.284,1.023,.294,.074,.036,.024,6,13);
   if(!human){
    ball(d*.069,1.016,.375,.087,.055,.047,2,14);
    if(cat)for(let j=0;j<3;j++)tube(u=>[d*(.16+.286*u),1.014+(j-1)*(.028+.05*u),.36-.024*u],.006,12,6);
   }else{
    ball(d*.199,1.263,.336,.073,.014,.018,8,11,-.16*d);
    ball(d*.433,1.073,.0,.079,.108,.071,7,12)
   }
 }
 if(!human)ball(0,1.061,.427,.045,.03,.024,cat?6:15,14);
 tube(u=>[.132*(u-.5),.971+.026*Math.pow(2*u-1,2),human?.363:.388],.009,8,10);
}
function petPaws(body,foot,hand){
 joint=0;ball(0,.493,0,.363,.447,.325,body,21);
 for(let s of sides){
   ball(.211*s,.143,.103,.17,.145,.249,foot,16);
   joint=s>0?8:9;
   ball(.351*s,.511,.059,.099,.214,.119,hand,15,s*.39);
   ball(.428*s,.373,.097,.102,.117,.113,foot,13);joint=0
 }
}
function timepiece(x,y,z,r){
 ball(x,y,z,r,r,r*.25,1,22);
 ball(x,y,z+.024,r*.85,r*.85,r*.174,2,20);
 for(let j=0;j<12;j++){let a=j*TAU/12;ball(x+.726*r*Math.sin(a),y+.726*r*Math.cos(a),z+.064,.011,.011,.009,8,7)}
 tube(u=>[x+.49*r*u,y+.31*r*u,z+.071],.009,8,3);
 tube(u=>[x-.225*r*u,y+.614*r*u,z+.071],.009,8,3);
 ball(x,y,z+.084,.015,.015,.013,3,7);
}
make('hare',()=>{
 petPaws(4,2,4);
 ball(0,.454,.253,.211,.322,.111,32,16);
 for(let d of sides)for(let j=0;j<3;j++)ball(.139*d,.339+.124*j,.355,.019,.02,.017,1,9);
 bow(0,.776,.322,3);
 timepiece(.073,.444,.372,.154);
 tube(u=>[.078+.23*u,.58+.2*u-.094*Math.sin(PI*u),.398-.16*u],.011,1,17);
 cheekFace(2);
 for(let s of sides){
  joint=3;ball(.231*s,1.662,-.061,.139,.424,.119,2,22,-s*.224);
  ball(.231*s,1.669,.028,.079,.342,.054,6,17,-s*.224);
 }
 joint=1;
 cyl(-.032,1.475,.109,.234,.044,16,26);
 cyl(-.032,1.583,.109,.172,.204,16,25);cyl(-.032,1.511,.109,.184,.048,3,26);
 cyl(-.032,1.693,.109,.183,.014,1,26);badge(-.032,1.529,.296,.054,5,1);
});
make('kit',()=>{
 petPaws(10,2,10);
 joint=7;
 for(let i=0;i<20;i++){let u=i/19;
  ball(.29+.437*Math.sin(PI*u*.81),.245+.521*u+.079*Math.sin(u*5.),-.15,.118,.122,.109,i%6<3?9:6,10)}
 joint=0;ball(0,.456,.253,.18,.239,.089,2,15);bow(0,.771,.33,5);
 cheekFace(10,true);
 for(let d of sides){
  const x=d*.282;
  lathe(x,-.034,[[1.32,.172],[1.447,.156],[1.727,.019],[1.731,.001]],9,16);
  tri([x-.092,1.405,.121],[x+.092,1.405,.121],[x,1.669,.022],6)
 }
 badge(.006,1.384,.312,.071,5,1);
});
make('cap',()=>{
 petPaws(3,8,3);
 lathe(0,0,[[.164,.44],[.211,.477],[.51,.362],[.779,.271]],33,36);
 cyl(0,.224,.0,.479,.033,1,32);bow(0,.682,.298,5);
 cheekFace(7,false,true);
 ball(0,1.216,-.139,.493,.451,.396,8,27);
 for(let d of sides){
  ball(.397*d,1.055,.091,.111,.284,.173,8,16,d*.044);
  for(let i=0;i<4;i++)ball((.421+.032*i)*d,.887-i*.113,.156,.104-.007*i,.126,.116,i%2?8:19,13);
  bow(.518*d,.559,.236,4);
 }
 for(let i=-3;i<=3;i++)ball(.102*i,1.379+.033*Math.sin(i*1.24),.32-.011*i*i,.089,.149,.079,8,15,-.31);
 ball(0,1.493,0,.615,.061,.529,2,25);
 skin((u,v)=>[.626*Math.sin(TAU*u)*Math.cos(v*PI*.5),1.504+.466*Math.sin(v*PI*.5),.543*Math.cos(TAU*u)*Math.cos(v*PI*.5)-.01],36,15,22);
 for(let i=0;i<19;i++){
    let a=2.39996*i,b=.28+.972*((i*17)%19)/19;
    let o=.032+.042*(i%3)*.5;
    ball(.595*Math.sin(a)*Math.cos(b),1.515+.44*Math.sin(b),.519*Math.cos(a)*Math.cos(b)-.01,o,o,o,2,10)
 }
 ball(.0,1.968,0,.099,.067,.09,1,12)
});
function cup(){
 joint=0;cyl(0,.081,0,.535,.036,1,32);
 ball(0,.078,0,.558,.061,.558,2,22);cyl(0,.159,0,.286,.112,1,18);
 lathe(0,0,[[.157,.266],[.285,.416],[.535,.485],[.665,.497],[.678,.461],[.491,.408],[.282,.288]],5);
 cyl(0,.661,0,.509,.045,1,34);cyl(0,.686,0,.452,.006,44,30);cyl(0,.594,0,.5,.018,2,32);
 for(let i=0;i<12;i++){let a=i*TAU/12;ball(.475*Math.sin(a),.472,.475*Math.cos(a),.043,.056,.043,2,9)}
 tube(u=>[.396+.318*Math.sin(u*PI),.43+.161*Math.cos(PI*u),0],.048,1,20);
}
make('cup',cup);
make('mouse',()=>{
 cup();
 joint=1;
 ball(0,.775,0,.326,.279,.264,14,20);
 for(let s of sides){
  ball(.277*s,.957,-.019,.194,.191,.098,14,18);ball(.277*s,.957,.055,.137,.14,.048,6,16);
  ball(.107*s,.798,.253,.048,.058,.032,0,12);ball(.107*s-.011,.821,.283,.014,.018,.008,27,8);
  ball(.176*s,.689,.451,.065,.052,.061,14,11)
 }
 ball(0,.736,.271,.047,.036,.038,6,11);
 bow(-.22,1.097,.14,17);
});
make('pot',()=>{
 ball(0,.452,0,.483,.414,.423,2,26);
 cyl(0,.128,0,.318,.073,1,23);cyl(0,.793,0,.3,.07,1,22);
 ball(0,.831,0,.304,.121,.303,4,21);ball(0,.994,0,.079,.077,.084,1);
 tube(u=>[-.32-.38*Math.sin(u*PI),.49+.261*Math.cos(PI*u),0],.066,1,18);
 tube(u=>[.399+u*.48,.394+.413*u-.082*Math.sin(PI*2.*u),0],.085,2,22);
 ball(.856,.807,0,.116,.036,.099,1,12,-.29);ball(.871,.829,0,.083,.024,.072,44,12,-.29);
 badge(0,.473,.427,.162,7,1)
});
make('mush',()=>{
 lathe(0,0,[[0,.117],[.115,.166],[.374,.107],[.501,.121]],2,13);
 ball(0,.48,0,.359,.079,.355,26,14);
 lathe(0,0,[[.47,.363],[.548,.364],[.647,.326],[.745,.251],[.815,.093],[.829,.0]],22,20);
 for(let j=0;j<11;j++){const a=j*2.4,b=.22+(j%4)*.29;
  ball(.35*Math.sin(a)*Math.cos(b),.535+.27*Math.sin(b),.35*Math.cos(a)*Math.cos(b),.053,.051,.054,2,8)}
});
make('card',()=>box(0,0,0,.94,1.42,.016,31));
make('rug',()=>cyl(0,.021,0,2.824,.036,30,116));
make('penny',()=>timepiece(0,0,0,.256));
make('rose',()=>{
 ball(0,0,0,.08,.084,.082,1,11);
 for(let j=0;j<7;j++){
  let a=j*TAU/7;ball(.123*Math.sin(a),.123*Math.cos(a),.0,.085,.128,.069,17,10,-a)
 }
});

make('bird',()=>{
 // Pairs of tapered feathers have separate hinges from the body and tail.
 ball(0,0,0,.111,.109,.234,26,23);
 ball(0,.051,.154,.113,.119,.128,25,22);
 ball(0,-.036,.109,.087,.071,.132,2,17);
 for(let s of sides){
  ball(.082*s,.084,.227,.026,.029,.031,0,11);
  ball(.092*s,.098,.246,.009,.01,.01,27,8);
  ball(.045*s,.151,.143,.017,.082,.022,26,10,-s*.38);
 }
 for(let i=0;i<8;i++){
   let a=i*TAU/8,b=(i+1)*TAU/8;
   tri([.039*Math.sin(a),.048+.024*Math.cos(a),.251],[.039*Math.sin(b),.048+.024*Math.cos(b),.251],[0,.045,.387],1)
 }
 for(let s of sides){
  joint=s>0?4:5;
  for(let i=0;i<11;i++){
    let u=i/10,z=.103-.287*u;
    const len=.624-.253*u*u;
    skin((x,y)=>{
     let w=Math.sin(x*PI)**.65*(.034+.022*x);
     return [s*(.039+x*len),.022*Math.sin(PI*x)+.057*x*x+.29*w*Math.sin(y*TAU),z*(.28+1.26*x)-.031*x+w*Math.cos(y*TAU)]
    },12,7,i<2?26:i<6?24:i%2?1:26)
  }
  ball(s*.137,.024,.036,.146,.042,.115,26,14);
 }
 joint=6;
 for(let j=-2;j<3;j++){
   let l=.49-.071*Math.abs(j);
   skin((x,y)=>[.101*j*x+.054*Math.sin(x*PI)*Math.cos(y*TAU),.023+.011*Math.sin(y*TAU)+.035*x*x,-.107-x*l],14,6,j%2?24:26);
 }
});
make('oak',()=>{
 lathe(0,0,[[0,.88],[.65,.515],[2.81,.368],[5.88,.518],[8.97,.33],[13,.136]],23,13);
 for(let j=0;j<6;j++){
  let a=j*2.399;
  tube(u=>[Math.sin(a)*2.04*u,2.66+.713*j+4.67*u+Math.sin(8.*u)*.21,Math.cos(a)*2.04*u],.162,23,8,5);
  ball(1.78*Math.sin(a),6.+.769*j,1.69*Math.cos(a),1.78,1.19,1.48,21,8)
 }
});
make('fern',()=>{
 for(let j=0;j<7;j++){
  let a=j*2.39996;
  skin((x,y)=>{
    const w=.094*Math.sin(PI*x)*Math.cos(y*TAU),l=.17+.052*j;
    return [Math.sin(a)*x*l+w*Math.cos(a),x*(.5-.043*j)+.19*Math.sin(PI*x)+.012*Math.sin(y*TAU),Math.cos(a)*x*l-w*Math.sin(a)]
  },5,4,j%2?20:21)
 }
});
make('flower',()=>{
 for(let i=0;i<5;i++){
  let a=TAU*i/5;ball(.086*Math.sin(a),.086*Math.cos(a),0,.066,.101,.036,2,8,-a)
 }
 ball(0,0,.051,.057,.057,.034,26,9)
});
make('hat',()=>{
 cyl(0,.04,0,.492,.048,16,28);
 lathe(0,0,[[.051,.346],[.367,.322],[.657,.413],[.671,0]],4,26);
 cyl(0,.161,0,.355,.161,17,24);cyl(0,.679,0,.415,.036,1,29);cyl(0,.699,0,.391,.008,0,28);
 badge(0,.171,.357,.096,5,1);
});

make('meadow',()=>cyl(0,-.096,0,9.7,.157,34,69));
make('bluebell',()=>{
  tube(u=>[.12*Math.sin(u*PI*.86),.71*u,.07*u],.014,21,9);
  for(let i=0;i<3;i++){
   let x=.16*(i%2?1:-1);
   ball(x+.074,.59-i*.077,.086,.082,.153,.082,37,10,-.7*Math.sign(x));
   ball(x+.074,.61-i*.077,.134,.052,.064,.051,24,9)
  }
});
const grove=[];
for(let i=0;i<46;i++){
 let a=i*TAU/46, r=7.6+random()*4.6;
 grove.push(['oak',r*Math.sin(a),-.31,r*Math.cos(a),.74+.54*random(),a,0,.21*sym(),i]);
}
for(let i=0;i<324;i++){
 let a=i*2.3999,r=4.63+2.65*random();if(Math.cos(a)>.59)r+=1.35;
 grove.push(['fern',r*Math.sin(a),.019,r*Math.cos(a),.68+1.34*random(),a,0,.2*sym(),i]);
 if(i%3===0)grove.push(['flower',r*Math.sin(a),.25+.2*random(),r*Math.cos(a),.29+.48*random(),a+PI,.61,.1*sym(),i]);
 if(i%7===0)grove.push(['mush',r*Math.sin(a),.02,r*Math.cos(a),.46+random()*1.74,a,0,.21*sym(),i])
}
const fellows=['hare','cap','kit','mouse'];
const starts=[[-1.14,.018,.91],[.0,-.38,1.03],[1.14,.0,.954],[.34,.752,.613]];
const drape=[1.19,1.14,1.1,1.47];
function place(name,x,y,z,s=1,a=0,b=0,c=0,tag=0,look=0,nod=0,arms=0,g=0){
 if(s<.0004)return;
 if(name!=='bird'&&name!=='rug'&&name!=='oak'&&lensShield>0){
   let delta=sub([x,y+s*(fellows.includes(name)?.91:.17),z],flying.eye);
   const along=dot(flying.forward,delta),dist=Math.hypot(...delta);
   if(along<flying.focus+.3){
    const radial=Math.sqrt(Math.max(0,dist*dist-along*along));
    const pad=1.-smooth(flying.focus-.53,flying.focus+.3,along);
    const near=smooth(.31,.93,dist-.27*s);
    s*=1.-lensShield*(1.-near*(1.-pad*(1.-smooth(.24,.56+s*.32,radial))));
   }
 }
 parts.get(name).poses.push(x,y,z,s,a,b,c,tag,look,nod,arms,g)
}
function hopt(t){const f=(t+10)%1;return Math.sin(PI*f)**2}
let lensShield=0,flying;function putStage(t,amp){flying=getCamera(t);lensShield=smooth(1.83,2.6,t)*(1.-smooth(7.49,7.83,t));
 for(const x of parts.values())x.poses.length=0;
 const early=1-smooth(4.46,6.37,t),magic=smooth(5.59,7.94,t);
 const party=1-smooth(6.69,7.76,t);
 const [bx,by,bz,head,pitch,roll]=bird(t);
 const arrive=smooth(7.66,8.59,t);
 const scale=.83-.186*smooth(1.84,2.36,t)+.137*smooth(3.37,4.3,t)+.377*arrive;
 const crown=arrive*(.06*Math.sin(4.17*t)+.027*amp[0]);
 place('bird',bx,by+crown,bz,scale,head,pitch,roll,2,0,0,0,.88+arrive*.43);
 // The clearing opens when the bird dives back through the canopy.
 for(const [name,x,y,z,s,a,b,c,j] of grove){
  let away=1+.38*magic;
  if(name==='oak'){
   const zz=z*away;
   place(name,x*away,y-14.*magic,zz,s*(1.-magic),a,b,c,j);
  }else place(name,x*away,y,z*away,s*(1.-magic),a,b,c+.04*Math.sin(2.*t+j),j)
 }
 place('meadow',0,-.019-2.8*magic,0,1.-magic);
 for(let i=0;i<65;i++){
   const a=2.39996*i,r=3.776+.82*sqcos(5.1*i);
   place('bluebell',r*Math.sin(a),.0,r*Math.cos(a),(.43+.41*sqcos(6.02*i))*(1.-magic),a+PI,0,.17*Math.sin(i*7.4+.8*t));
 }
 place('rug',0,.0,0,party,0,0,0,1);
 for(let j=0;j<4;j++){
  let [x,z,s]=starts[j];
  let p=t+j*.217;
  let h=hopt(p*1.72),c=.1*Math.sin(4*p),y=.048+.157*h;
  x+=c*1.39;z+=.073*Math.cos(p*5.1);
  let joy=.86*smooth(.83,1.54,t)*(1-smooth(2.94,4.61,t)),g=smooth(3.21+.146*j,7.7,t);
  let gaze=Math.tanh((bx-x)*.72)*.69*joy;
  const u=(1-g)*5.8,angle=PI+[-.68,-.019,.68,.048][j]+u;
  const endH=[1.27,2.42,1.27,.458][j];
  const radio=[1.94,1.54,1.94,2.31][j]+1.03*Math.sin(PI*g);
  let finish=g*g*(3-2*g);
  const arc=Math.sin(PI*g);
  const spin=.31*(j-1.5)*(-1);
  const d=1.-smooth(1.16,2.31,t);
  const tip=.17*Math.sin(p*3.)+.61*joy;
  let xx=mix(x,radio*Math.sin(angle),finish),zz=mix(z,radio*Math.cos(angle),finish);
  let yy=mix(y,endH,finish)+1.61*arc+.052*finish*Math.sin(3.64*t+j);
  let S=mix(s,[.528,.498,.575,.618][j],g)*(1.+.039*amp[0]);
  const yaw=mix(spin*.57,PI-.17*(j-1.45),g);
  place(fellows[j],xx,yy,zz,S,yaw,0,(.147+.063*arc)*Math.sin(p*4.49),j+.35,gaze,.12+joy*.53,(.41+.39*Math.sin(5.96*t+2*j)+joy*.67),.022)
 }
 const loose=[['pot',-.614,.679,.57],['cup',-.093,1.1,.42],['hat',1.798,.439,.593],['mush',-1.963,-.214,.89],['mush',1.96,-.337,1.17],['cup',-1.72,.61,.42]];
 loose.forEach(([name,x,z,s],j)=>{
   const q=smooth(3.46+j*.14,6.82+j*.07,t);
   const a=j*2.85+5.1*q;
   place(name,mix(x,1.86*Math.sin(a),q),.044+q*(.84+.37*j)+Math.sin(PI*q)*1.45,mix(z,1.86*Math.cos(a),q),s*(1.-smooth(6.63,7.53,t)),q*4.9,0,.63*Math.sin(q*9.),j)
 });
 // A path of fluttering playing cards which gradually joins the branches.
 for(let i=0;i<51;i++){
   let a=i*.238,phase=2.22+i*.074;
   let q=smooth(phase-.6,phase-.17,t)*(1.-smooth(phase+.22,phase+1.07,t));
   let [x,y,z,b,c]=bird(phase);
   const s=i%2?1:-1;
   const shift=s*(.33+.48*Math.sin(i*4.49));
   place('card',x+shift*Math.cos(b),y-.56*Math.cos(c),z+.56*Math.sin(c)-shift*Math.sin(b),q*.288,b,c+PI*.46,.23*Math.sin(2*t+i),i)
 }
 for(let i=0;i<62;i++){
  const a=TAU*(i*.618+.127),r=1.63+1.52*Math.sin(.34*i)**2,h=i/61;
  let e=smooth(2.39+h*.91,4.42+h*1.42,t)*(1.-smooth(6.11+h*.25,7.81,t));
  const th=a+.55*t;
  place(i%5===0?'penny':'card',r*Math.sin(th),.451+h*3.28+.21*Math.sin(3.11*t+i),r*Math.cos(th),(.225+.135*(.5+.5*Math.sin(i*91.)))*e,th+t*.93,.392*Math.sin(t+i),.42*Math.sin(3.*t+i),i)
 }
 // The miniature tea guests and the hero figures share the same animated rigs.
 for(let i=0;i<6;i++){
   let n=[11,10,9,8,6,5][i],r=2.07-.303*i;
   for(let j=0;j<n;j++){
    let a=PI+TAU*(j+(i%2)*.51)/n+.073*(t-8);
    const m=i*n+j,k=(j+3*i)%8;
    let u=smooth(5.18+.135*i+.026*j,7.64+.074*i,t);
    let v=(1-u),angle=a-4.42*v;
    let R=r+v*(1.61+.382*Math.sin(j*2.3)),Y=.425+.689*i+v*1.37*Math.sin(j+i*.63)+.036*Math.cos(3.44*t+j);
    let s=(.55-.036*i)*u*(1.+.08*amp[0]);
    let name=['mush','cup','rose','card','rose','penny','mush','hat'][k];
    if((i===0||i===3||i===4)&&j%2===1){name=fellows[(j+2*i)%4];s*=.59;}
    if(name==='card')s*=.45;
    if(name==='penny')s*=1.07;
    let front=Math.cos(angle-PI);
    if(i<=4&&front>.33)s*=1-.93*smooth(.33,.77,front)*smooth(6.87,7.91,t);
    place(name,R*Math.sin(angle),Y,R*Math.cos(angle),s,angle,.04*Math.cos(t+j),.249*Math.sin(2*t+j),m,.08,.087,.44+.22*Math.sin(5*t+j),.21*u)
   }
 }

 // Wonderland stage left pours starlight; stage right a high hat deals a fan of cards.
 const end=smooth(8.09,9.37,t);
 const turn=PI+.135*smooth(8.25,15,t);
 const put=(name,x,y,z,s,yaw=0,c=0,j=0)=>place(name,x*Math.cos(turn)+z*Math.sin(turn),y,z*Math.cos(turn)-x*Math.sin(turn),s,turn+yaw,0,c,j);
 const drop=.052*Math.sin(2.73*t);
 put('pot',-4.64,1.68+drop,-.11,1.14*end,-.05,-1.017,0);
 put('cup',-3.24,.081,-.11,1.23*end,.0,.0);
 put('hat',3.62,.123,-.06,1.61*end,0,-.121);
 for(let j=0;j<7;j++){
    let fan=(j-3)*.324,launch=smooth(8.71+j*.116,9.65+j*.116,t);
    put('card',3.62+1.14*Math.sin(fan)*launch,1.14+1.13*Math.cos(fan)*launch+.052*Math.sin(t*3.+j),-.11+.045*j,.323*launch,.14*Math.sin(t*2.+j),-fan,j);
 }
 // A pair of mushrooms and flower lamps frame the celebration.
 for(const side of sides){
  for(let j=0;j<7;j++){
   const u=smooth(7.9+j*.059,9.26+j*.077,t),x=2.71+j*.414;
   place('mush',side*x,.012,.361*Math.sin(j*4.1)+.14,(.38+.66*sqcos(j*1.89))*u,0,0,.24*Math.sin(j*4.+side));
   place('flower',side*x,.424+.19*Math.sin(j*4.+t),-.53,.54*u,PI,0,t*.74+j,j,0,0,0,1.42)
  }
 }
}
function sqcos(a){return Math.cos(a)**2}
function drawModel(cam,t,m,amp){
 if(m<0.)putStage(t,amp);
 if(m<0.&&t<7.24)return;
 gl.useProgram(show.p);gl.disable(gl.BLEND);
 const Q=show.loc;
 for(const key of ['eye','right','up','forward'])gl.uniform3fv(Q[key],cam[key]);
 gl.uniform1f(Q.lens,cam.lens);gl.uniform1f(Q.mirror,m);gl.uniform1f(Q.t,t);gl.uniform4fv(Q.amp,amp);
 for(const [name,p] of parts){
  if(!p.poses.length||m<0.&&['oak','fern','flower'].includes(name))continue;
  gl.bindVertexArray(p.vao);gl.bindBuffer(gl.ARRAY_BUFFER,p.buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(p.poses),gl.DYNAMIC_DRAW);
  gl.drawArraysInstanced(gl.TRIANGLES,0,p.count,p.poses.length/12)
 }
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
    gl.uniform4fv(F.music,amp);gl.uniform1f(F.flash,flash+.42*beat(t,14,.27)+.26*beat(t,12,.29)+.29*beat(t,8.75,.24));gl.uniform1f(F.impact,impact);
    gl.uniform1f(F.fade,0);
    gl.uniform1f(F.drift,1-smooth(12.05,13.12,t));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
return frame; } return start();
}
