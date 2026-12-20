function RoyalGuard(canvas){
const score={"melody":[[0.025,78,0.78],[0.5,81,0.7],[0.75,76,0.42],[1,74,1],[1.5,69,0.53],[2,71,0.71],[2.25,73,0.45],[2.5,74,0.92],[3,78,0.94],[3.375,76,0.55],[3.5,74,0.65],[3.75,71,0.56],[4,69,0.95],[4.5,74,0.84],[4.75,76,0.65],[5,78,1],[5.25,79,0.62],[5.5,81,1.04],[5.75,83,0.64],[6,86,0.9],[6.5,81,0.73],[7.25,85,0.65],[8,86,1.06],[8.5,81,0.78],[8.75,78,0.57],[9,76,0.96],[9.5,81,0.81],[9.75,76,0.56],[10,78,1.03],[10.5,74,0.79],[10.75,71,0.58],[11,73,0.79],[11.25,74,0.59],[11.5,76,0.96],[11.75,78,0.69],[12,79,1.07],[12.5,83,0.76],[12.75,81,0.58],[13,76,0.85],[13.5,73,0.72],[13.75,76,0.49],[14,74,1.04],[14.025,86,0.61]],"drums":[[1,0.97],[2.5,0.66],[3.5,0.39],[4,0.52],[5,0.66],[5.75,0.37],[6,0.6],[8,1.23],[8.75,0.43],[9,0.75],[10,0.92],[10.75,0.38],[11,0.65],[11.5,0.68],[12,0.92],[13,0.73],[14,0.88]]};
const T=Object.freeze({surface:6,gates:[1,2.5,3.5,4,5,5.75,6,8,12],clash:6,peak:8,echo:8.75,concert:12,finale:14,duration:15,fireworks:[9,10,11.5,12,12]});
function start(){
  const W=1920,H=1080, TAU=Math.PI*2,crownY=4.95,treeX=0;
  const $=q=>document.querySelector(q),clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function pulse(d){d=Math.max(0,d);return Math.sin(54*d)*Math.exp(-10*d);}
  function beat(t,a,w=.21){return smooth(a,a+.035,t)*Math.exp(-Math.max(0,t-a)/w);}

  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),unit=v=>v.map(x=>x/(Math.hypot(...v)||1));
  const sub=(a,b)=>a.map((x,i)=>x-b[i]),blend=(a,b,w)=>a.map((x,i)=>mix(x,b[i],w));
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  // Dolly through the two regiments, then a high, banked view of the duelling pair.
  // time, orbit distance, azimuth, elevation, aim X, Y, Z, roll, vertical field
  const stops=[
   [0,1.74,.38,-.055,-1.62,2.56,10,-.05,39],
   [.43,2.04,.59,.041,-1.62,2.54,10,.029,42],
   [1,3.34,.27,.012,-.11,2.14,10,.054,55],
   [1.35,3.18,.028,-.19,0,1.85,9.96,0,61],
   [1.96,3.1,-.048,-.257,0,1.62,6.36,-.093,65],
   [2.5,3.21,.038,-.24,0,1.47,2.8,.116,67],
   [3,4.55,.072,.09,0,1.81,.49,.025,64],
   [3.5,5.99,-.29,.22,0,1.82,0,-.079,54],
   [4,6.93,-.28,.86,0,1.45,0,-.196,55],
   [4.54,8.23,.087,1.477,0,.77,0,.29,59],
   [5,6.25,.78,.94,0,1.71,0,.225,59],
   [5.53,4.83,.43,.098,0,2.23,-.1,.048,54],
   [5.81,4.14,.18,-.139,0,2.26,-.21,-.053,53],
   [6,3.39,.0,-.163,0,2.44,-.27,-.082,49],
   [6.38,2.04,-.623,-.167,0,2.45,-.25,-.14,59],
   [6.73,1.22,-1.51,-.29,0,2.58,-.18,-.28,67],
   [7,1.71,-2.45,-.642,0,2.92,-.1,-.191,69],
   [7.37,2.72,-2.92,-.673,0,3.46,0,.164,61],
   [7.61,3.68,-3.19,-.31,0,3.28,0,.118,53],
   [7.87,7.45,-3.49,.002,0,2.35,0,.024,50],
   [8,8.58,-3.57,.025,0,2.21,0,0,48]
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
    const [_,r,azimuth,pitch,x,y,z,bank,fov]=rail(t),d=Math.max(0,t-8);
    const wide=smooth(7.21,8,t),drift=smooth(8.27,15,t);
    const az=azimuth+.32*drift,b=pitch-.085*drift;
    const dist=r+.49*(1-Math.exp(-3.7*d))-.6*drift;
    const forward=[-Math.sin(az)*Math.cos(b),-Math.sin(b),-Math.cos(az)*Math.cos(b)];
    const eye=sub([x,y-.04*drift,z],forward.map(v=>v*dist));
    const right=[Math.cos(az),0,-Math.sin(az)],up=cross(right,forward);
    const axis=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    const lens=1/Math.tan((fov+1.28*pulse(t-1)+1.33*pulse(d)+1.59*pulse(t-6))*Math.PI/360);
    return {eye,az,bank,forward,brake:wide,right:axis(right,up,1),up:axis(up,right,-1),lens,focus:dist};
  }
  function flight(P,t){}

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
  // Cathedral of light and the clockwork parade floor
  for(let j=0;j<12;j++)for(let i=0;i<2100;i++)
    add(0,TAU*random(),j,random(),noise(),i%10,random());
  for(let side of [-1,1])for(let i=0;i<28;i++){
    const z=i*.95-11;
    for(let j=0;j<510;j++)add(1,side,z,random(),j%6,noise(),random(),i);
    for(let j=0;j<240;j++)add(2,side,z,j/240,noise(),i,random());
  }
  for(let i=0;i<19000;i++)add(3,sym(),random()*23-8,random(),random(),noise(),i%5);
  // Trails, blade contact and flung particles
  for(let i=0;i<11700;i++)add(4,i%2,random(),random(),noise(),noise(),i%7);
  for(let i=0;i<19800;i++)add(5,TAU*random(),sym(),random(),random(),noise(),i%6);
  for(let i=0;i<22;i++)for(let j=0;j<1140;j++)add(17,i,random(),random(),noise(),noise(),random());
  for(let j=0;j<13600;j++)add(18,j%2,TAU*random(),random(),random(),noise(),random(),j%5);
  for(let i=0;i<9;i++)for(let j=0;j<1620;j++)add(19,i/9,random(),j%4,noise(),noise(),random());
  // Drumhead and gold cross laces
  for(let i=0;i<34400;i++)add(20,TAU*random(),random(),i%8,noise(),random(),noise());
  for(let i=0;i<25;i++)for(let j=0;j<252;j++)add(21,i/25,j/252,i,noise(),random(),noise());
  for(let j=0;j<18000;j++)add(22,j%2,random(),random(),noise(),noise(),random());

  // 同一枝保持同一透视比例。从目标视角看，移动前后的轮廓严格一致。
  for(let i=0;i<20;i++){
    const h=i/20,n=31-i;
    for(let j=0;j<n;j++){
      const a=TAU*(j+.07*sym())/n+i*2.39996;
      const depth=.397+1.39*random(),reach=.913+.128*random();
      for(let k=0;k<340-i*5;k++)add(8,h,a,random(),sym(),reach,depth,random());
      for(let k=0;k<102;k++)add(8,h,a,k/102,k%2?1:-1,reach,depth,2);
      if((i+j)%3==0)for(let k=0;k<22;k++)add(9,h,a,k/21,j,reach,depth,i);
    }
  }
  // 金线交织的仪仗绶带。
  for(let i=0;i<5;i++)for(let j=0;j<5800;j++)add(10,(j+random())/5800,i,noise(),noise(),random(),random(),0);
  for(let j=0;j<74;j++)add(10,(j+.2)/74,j%5,0,0,random(),random(),1);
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

  // A watchmaker's dial: mark every minute, twelve Roman numerals, two filigree hands.
  const clockPoint=(x,y,g,v=0)=>add(23,x,y,g,noise(),random(),v);
  const clockLine=(angle,x0,y0,x1,y1,g)=>{
    const n=Math.ceil(224*Math.hypot(x0-x1,y0-y1));
    for(let j=0;j<n;j++){
      let x=mix(x0,x1,j/n),y=mix(y0,y1,j/n);
      clockPoint(x*Math.cos(angle)+y*Math.sin(angle),y*Math.cos(angle)-x*Math.sin(angle),g);
    }
  };
  for(let r of [.13,.25,.32,1.19,1.28,1.96,2.03,2.09,2.98,3.11,3.37,3.48]){
    const n=Math.floor(1050*r);
    for(let j=0;j<n;j++)clockPoint(r*Math.sin(TAU*j/n),r*Math.cos(TAU*j/n),0);
  }
  for(let j=0;j<180;j++){
    let a=TAU*j/180;
    clockLine(a,0,3.33,0,j%15==0?2.91:j%3==0?3.11:3.23,1);
    if(j%3==0)clockLine(a,0,1.94,0,j%15==0?1.42:1.79,1);
  }
  const romans=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  romans.forEach((str,j)=>{
    const a=TAU*j/12;
    let w=Array.from(str,c=>c=='I'?.163:.382),x=-.5*w.reduce((a,b)=>a+b);
    for(let i=0;i<str.length;i++){
      let c=str[i],dx=x+w[i]/2;
      for(const s of [-1,1]){
        let f=c==='I'?.0:.128*s;
        if(c!=='I'||s>0)clockLine(a,dx+f,2.813,dx+(c=='X'?-f:0),2.274,2);
        clockLine(a,dx+f-.061,2.813,dx+f+.061,2.813,2);
        clockLine(a,dx+f-.057,2.274,dx+f+.057,2.274,2)
      }
      x+=w[i];
    }
    for(let i=0;i<190;i++){
      let b=TAU*i/190,u=.71+.535*Math.cos(b),theta=a+.161*Math.sin(b);
      clockPoint(u*Math.sin(theta),u*Math.cos(theta),3)
    }
    for(let i=0;i<320;i++){
      let u=i/320,theta=a+u*TAU/12,r=3.52+.17*Math.sin(u*Math.PI);
      clockPoint(r*Math.sin(theta),r*Math.cos(theta),3)
    }
  });
  for(let j=0;j<2;j++)for(let i=0;i<2110;i++){
    let u=i/2110, r=u*(j?2.87:2.16)-.38;
    clockPoint((i%2?1:-1)*(.011+.076*Math.pow(Math.abs(Math.sin(u*Math.PI*3)),8)),r,4+j)
  }
  for(let i=0;i<24200;i++)add(24,i%2,random(),random(),noise(),noise(),i%5);
  for(let i=0;i<23000;i++)add(25,i%2,random(),random(),noise(),noise(),i%5);
  for(let i=0;i<12100;i++)add(26,i%2,random(),TAU*random(),noise(),noise(),i%5);
  for(let i=0;i<18000;i++)add(27,i%2,random(),random(),noise(),random(),i%6);



  // pyrotechnics in separated fountains; multiple fine sparks share each parabolic path
  for(let f=0;f<3;f++)for(let i=0;i<495;i++){
    let phase=random(),speed=.66+.58*random(),angle=sym(),seed=random();
    for(let j=0;j<13;j++)add(28,i%2,j/13,f,phase,speed,angle,seed);
  }
  for(let i=0;i<11000;i++)add(29,random(),sym(),random(),noise(),noise(),i%4);
  const vertices=new Float32Array(data),pointCount=vertices.length/10;data.length=0;

const particleVS=/*@shader*/"RoyalGuard.vert";
const particleFS=/*@shader*/"RoyalGuard.frag";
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
      vec3 bg=mix(vec3(.007,.005,.033),vec3(.019,.045,.093),glow);
      bg+=mix(vec3(.045,.165,.277),vec3(.021,.215,.169),.5+.5*sin(rd.x*4.+h*2.8+t*.21))*ribbon*fog;
      bg+=vec3(.173,.082,.031)*wide*exp(-abs(q.y-.061)*10.)*(.25+fog);
      float stars=hash(floor(coord*730.));
      bg+=smoothstep(.995,1.,stars)*ribbon*fog*.19;
      
      float hall=cloud(vec2(rd.x*11.4/(1.48-rd.y)+.46*rd.z+t*.076,rd.y*.68));
      float shaft=pow(hall,3.12)*(.36+uv.y+.26*h);
      bg+=vec3(.17,.048,.055)*shaft*(1.-.6*wide);
      bg+=vec3(.093,.042,.036)*exp(-3.87*abs(uv.y-.43))*fog*(1.-wide);
      vec2 u=uv;
      float deep=max(0.,-q.y);
      vec2 ref=uv+vec2((.011+.16*deep)*(n+.59*m),.006*n);
      vec2 dx=vec2(.002+deep*.015,.0011);
      vec3 water=texture(mirror,ref).rgb*.42+(texture(mirror,ref+dx).rgb+texture(mirror,ref-dx).rgb)*.29;
      vec3 col=texture(scene,u).rgb;
 float pre=1.-smoothstep(5.78,6.16,t);
      col+=water*vec3(.79,.86,1.)*(.85+.75*n);
      col+=(texture(fine,u).rgb*.47+texture(soft,u).rgb*.51+texture(haze,u).rgb*.67)*(1.-.64*pre);
      col+=(texture(mistTex,u).rgb*.58+texture(airTex,u).rgb*.48)*(1.-.75*pre);
      col+=texture(flare,u).rgb*vec3(.77,.75,.94)*(.18+1.28*flash+.38*impact);
      vec2 ray=(uv-star)*sc;
      col+=vec3(1.,.62,.243)*flash*(.96*exp(-length(ray)*5.6)+1.23*exp(-abs(ray.y)*168.-abs(ray.x)*2.1));
      col+=vec3(.93,.54,.24)*impact*.18*exp(-length(sky)*4.);
      
      float speedlines=pow(noise(vec2(279.*atan(sky.y,sky.x),8.7*t+length(sky))),5.);
      col+=vec3(1.,.56,.286)*passHit*speedlines*.06*smoothstep(.29,.84,length(sky));
      col+=vec3(1.,.54,.23)*impact*(.84*exp(-length(sky)*6.85)+1.56*exp(-abs(sky.y)*146.-abs(sky.x)*2.5));
      float vortex=smoothstep(6.14,6.74,t)*(1.-smoothstep(6.97,7.65,t));
      float ang=atan(sky.y,sky.x);
      float rays=noise(vec2(ang*34.,t*2.));
      col+=mix(vec3(.12,.52,1.),vec3(1.,.51,.16),.5+.5*cos(ang*2.+t*5.))*vortex*pow(rays,4.)*exp(-2.85*length(sky))*.9;
      col+=vec3(1.,.57,.16)*vortex*.24*exp(-length(sky)*7.4);
      vec3 fg=pow(1.-exp(-max(col,vec3(0.))*1.03),vec3(.686));
      vec3 rgb=bg*(1.-.71*charge)+(1.-bg)*fg;
      rgb=pow(max(rgb,vec3(0.)),vec3(1.049));rgb*=1.-.219*smoothstep(.29,1.07,length(sky));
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
const guards=program(`#version 300 es
precision highp float;
mat2 turnG(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float Gs(float a,float b,float v){return smoothstep(a,b,v);}
// joint 0 trunk, 1/2 boots, 3 sword arm, 4 left arm, 5 blade, 6 head
vec3 pose(vec3 p,float joint,float id,float time,out float scale,out vec3 motion){
 float side=1.-2.*mod(id,2.),row=floor(id*.5);
 bool lead=row<.5;
 float f=Gs(7.1,8.1,time),m=Gs(3.08,5.92,time);
 float gait=sin(6.283185*(time-.25)+row*.47)*(1.-Gs(5.13,5.89,time));
 float lift=.107*abs(gait);
 float yaw=.475+.08*sin(time*2.6);
 float u=Gs(1.04,1.55,time);
 float march=Gs(4.17,5.86,time);
 float arm= .16+.095*gait;
 float tilt=-.117+.067*gait;
 float x=1.62,z=12.-row*2.;
 scale=1.;
 if(lead){
   float swing=Gs(5.52,5.99,time);
   yaw=mix(.35,.56,m)+.31*sin(m*3.14159);
   x=3.39-.89*m-.77*Gs(5.46,6.,time);
   z=.0;
   arm=.22+.087*gait+1.35*Gs(3.64,5.1,time);
   tilt=-.08-.81*Gs(4.23,5.58,time)+1.817*swing+.062*sin(max(time-5.986,.0)*41.)*exp(-9.*max(0.,time-5.986));
   scale=1.-Gs(6.06,6.57,time);
   float v=max(0.,time-8.15);
   float arrive=1.-exp(-4.93*v)*(cos(4.82*v)+1.023*sin(4.82*v));
   scale+=.696*arrive;
   yaw=mix(yaw,.37+.042*sin(time*1.55),f);
   x=mix(x,3.43+.72*(1.-arrive),f);
   z=mix(z,-.22,f);
   arm=mix(arm,.247+.044*sin(3.1416*time),f);
   tilt=mix(tilt,.057+.052*cos(time*3.14159),f);
   gait+=.14*sin(time*6.283185)*f;
   lift+=.028*abs(gait);
 }else{
   float second=step(5.5,row);row-=second*5.;z+=second*10.-second*.39;
   float hit=1.+(row-1.)*.34;
   float open=Gs(hit-.13,hit+.37,time);
   x+=.44*open+1.63*second+2.6*Gs(2.64,4.33,time);
   yaw+=.34*open+.07*second;
   arm+=.43*open;
   tilt+=.76*(1.-open)-.21*open;
   scale=1.-Gs(3.69,4.67,time);
 }
 if(joint==1.||joint==2.){
   float leg=(joint==1.?1.:-1.)*gait;
   p.yz=turnG(-.4*leg)*(p.yz-vec2(1.107,0.))+vec2(1.107,.0);
 }
 if(joint==4.)p.yz=turnG(-.294*gait)*(p.yz-vec2(1.925,0.))+vec2(1.925,0.);
 if(joint==3.||joint==5.){
   vec3 shoulder=vec3(.51,1.94,0.);
   vec3 q=(joint==3.?p-shoulder:vec3(0.,-.74,0.));
   q.xy=turnG(arm)*q.xy;q.xz=turnG(.55)*q.xz;
   vec3 blade=p;blade.xy=turnG(-tilt)*blade.xy;blade.xz=turnG(yaw)*blade.xz;
   p=shoulder+q+(joint==5.?blade:vec3(0.));
 }
 if(joint==6.)p.xz=turnG(.124*sin(time*2.2)+.056)*p.xz;
 p.xz=turnG(-yaw)*p.xz;p.x*=side;
 p.y+=lift;
 vec3 root=vec3(-side*x,0.,z);
 if(lead)root.y+=2.43*Gs(6.06,6.57,time)*(1.-f);
 p=p*scale+root;
 if(lead)p.xz=turnG(-f*(-3.57+.32*Gs(8.27,15.,time)))*p.xz;
 motion=vec3(side,arm,yaw);
 return p;
}


layout(location=0) in vec3 local;
layout(location=1) in vec2 piece;
uniform float t,lens,mirror;
uniform vec3 eye,right,up,forward;
out vec3 world,wood;
flat out float mat,side;
void main(){
 float id=float(gl_InstanceID),s;vec3 data;
 world=pose(local,piece.y,id,t,s,data);
 wood=local;mat=piece.x;side=data.x;
 world.y*=mirror;
 vec3 v=world-eye;float z=dot(v,forward);
 gl_Position=vec4(vec2(.5625*dot(v,right),dot(v,up))*lens,z-.048,z);
 if(s<.0002)gl_Position=vec4(3.,3.,0.,1.);
}`,`#version 300 es
precision highp float;
uniform float t,mirror;
uniform vec3 eye;
uniform vec4 beat;
in vec3 world,wood;
flat in float mat,side;
out vec4 color;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
void main(){
 vec3 V=normalize(eye-world),N=normalize(cross(dFdx(world),dFdy(world)));
 if(dot(N,V)<0.)N=-N;
 float dv=clamp(dot(N,V),0.,1.),fres=pow(1.-dv,3.);
 vec3 R=reflect(-V,N);
 vec3 L=normalize(vec3(-.54,.75,.86));
 vec3 L2=normalize(vec3(1.,.5,-.67));
 float key=max(0.,dot(N,L)),rim=max(0.,dot(N,L2));
 float stripe=pow(abs(sin(5.7*R.x+2.3*R.z)),19.);
 float win=exp(-sq(6.*(R.y-.31)))*(.55+.45*cos(10.*R.x));
 float s=pow(max(0.,dot(R,L)),55.)+.64*pow(max(0.,dot(R,L2)),33.);
 float g=pow(max(0.,R.y),3.);
 vec3 gold=vec3(1.,.513,.124),cream=vec3(1.,.854,.66);
 vec3 red=vec3(.79,.002,.009),blue=vec3(.004,.064,.39);
 vec3 dye=side>0.?red:blue;
 int i=int(mat+.1);
 vec3 paint=i==0?dye:i==1?gold:i==2?vec3(.006,.009,.021):i==3?cream:i==4?vec3(1.05,.578,.326):i==5?vec3(.406,.017,.033):i==6?vec3(.013,.003,.002):i==7?vec3(.87,.97,1.):i==8?vec3(.016,.228,.29):i==9?vec3(.86,.63,.27):i==10?vec3(.005,.012,.044):vec3(.7,.006,.004);
 float grain=sin(wood.y*434.+2.7*sin(27.*wood.x)+.9*sin(71.*wood.z));
 float gloss=i==3||i==6?.15:i==4?.29:.84;
 vec3 base=paint*(.192+.55*key+.196*rim+.09*N.y+.018*grain);
 base+=vec3(.097,.18,.31)*pow(max(0.,dot(N,vec3(.81,.06,.49))),4.)*.39;
 base+=gloss*(s*cream*.87+.104*win+.036*stripe);
 base+=.71*fres*mix(vec3(.083,.238,.52),vec3(1.,.49,.112),.52+.47*N.x)*(.56+.72*beat.x);
 if(i==1||i==7){
  vec3 m=i==1?gold:vec3(.54,.72,1.);
  base=m*(.103+.396*key+.26*g+(.24+.51*key)*stripe+1.28*win+1.01*fres+2.23*s)+cream*(s+.23*g+.066*beat.x);
  base+=m*rim*.23;
  if(i==7)base+=m*(.22+.72*smoothstep(4.2,5.8,t)*(1.-smoothstep(6.,6.44,t)));
 }
 if(i==9)base=vec3(1.,.63,.21)*(.99+.92*beat.x+1.4*key);
 if(i==6)base*=.4;
 float clash=exp(-6.*max(.0,t-6.))*smoothstep(5.92,6.01,t);
 base+=vec3(1.,.63,.25)*(1.37*clash+.08*beat.z)*max(0.,dot(normalize(vec3(.0,2.35,-.25)-world),N));
 base+=vec3(.25,.41,.59)*.12*pow(1.-dv,1.5);
 color=vec4(base*.95*(mirror<0.?.148:1.),1.);
}`);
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
// Jacket, gold frogging, patent belt and trumpet-shaped collar
lathe(0,0,[[.998,0],[1,.348],[1.064,.367],[1.292,.327],[1.938,.406],[2.029,.35],[2.04,.0]],0);
cyl(0,1.141,0,.36,.167,2);cyl(0,1.021,0,.374,.042,1);
for(const y of [1.079,1.211,1.93,2.002,2.071])cyl(0,y,0,y<1.5?.365:y<1.95?.41:.32,.028,1);
cyl(0,2.039,0,.317,.102,10);
box(0,1.148,.37,.207,.132,.03,1);box(0,1.148,.391,.132,.078,.014,2);badge(0,1.148,.405,.039,5,9);
for(let i=0;i<5;i++){
 let y=1.315+i*.126,r=.34+.015*i;
 for(let side of [-1,1]){
  tube(u=>[side*r*Math.sin(u*.786),y-.062*Math.sin(Math.PI*u*.87),r*Math.cos(u*.786)],.014,1,9);
  ball(side*r*.702,y-.019,r*.728,.034,.038,.031,1,9);
 }
}
tube(u=>[0,1.232+u*.693,.334+.078*u],.01,1,3);
// marching legs with brass buttons
for(let d of [-1,1]){
 const x=.18*d; joint=d>0?1:2;
 cyl(x,.88,0,.167,.464,3,22);cyl(x,.416,0,.154,.547,2,22);
 cyl(x,.674,0,.174,.104,2,22);cyl(x,.709,0,.181,.036,1,22);
 cyl(x,.198,0,.161,.053,1,22);
 ball(x,.129,.074,.164,.139,.276,2,20);
 ball(x,.044,.078,.171,.044,.281,2,16);
 for(let j=0;j<4;j++)ball(x+.056*d,.345+j*.078,.145,.016,.016,.016,1,7);
 joint=d>0?3:4;
 const arm=.51*d;
 cyl(arm,1.64,0,.133,.583,0,22);
 cyl(arm,1.365,0,.148,.219,10,23);
 for(let y of [1.254,1.316,1.466])cyl(arm,y,0,.153,.031,1,22);
 ball(arm,1.204,0,.146,.154,.147,3,16);
 ball(arm,1.945,0,.207,.124,.21,1,19);
 cyl(arm,1.908,0,.206,.056,1,23);
 for(let j=0;j<15;j++){
   let a=j*TAU/15;ball(arm+.181*Math.sin(a),1.831,.183*Math.cos(a),.022,.085,.024,1,7)
 }
}
// Basket hilt, central ridge, bright edges
joint=5;cyl(0,.04,0,.041,.481,2,14);ball(0,-.196,0,.067,.082,.068,1);
ball(0,.185,0,.19,.042,.12,1);tube(u=>[.154*Math.sin(Math.PI*u),.183-.363*u,.022],.022,1,13);
cyl(0,.247,0,.069,.088,1,17);
for(let j=0;j<4;j++){
 const v=(i,h,r)=>[r*Math.cos(i*TAU/4),h,.37*r*Math.sin(i*TAU/4)];
 quad(v(j,.268,.063),v(j+1,.268,.063),v(j+1,1.512,.032),v(j,1.512,.032),7);
 tri(v(j,1.512,.032),v(j+1,1.512,.032),[0,1.7,0],7)
}

// Painted face, curled whiskers, split jaw and ermine hair
joint=6;
lathe(0,0,[[2.07,0],[2.072,.295],[2.104,.368],[2.18,.403],[2.736,.407],[2.812,.35],[2.82,0]],4,56);
box(0,2.21,.394,.388,.24,.055,5);
box(0,2.248,.428,.367,.14,.024,6);
for(let j=0;j<8;j++)for(let row=0;row<2;row++)box((j-3.5)*.044,2.216+row*.066,.45,.039,.054,.039,3);
for(let j=-4;j<=4;j++)ball(j*.039,2.008+.032*Math.abs(j),.39,.04,.158-.013*Math.abs(j),.055,3,10,j*.065);
for(let d of [-1,1]){
 ball(.4*d,2.39,0,.079,.133,.09,4);
 for(let j=0;j<4;j++){
  const a=.25+j*.477;ball(d*.429*Math.cos(a),2.415,-.407*Math.sin(a),.109,.35,.116,3,14,-.128*d);
 }
 for(let j=0;j<3;j++)ball(d*.422,2.158+j*.174,.063,.099,.102,.181,3,14,.17*d);
 ball(.285*d,2.406,.284,.081,.072,.052,5,18);
 const x=.153*d;
 ball(x,2.586,.382,.079,.093,.033,3,26);
 ball(x,2.589,.408,.057,.071,.027,8,28);
 ball(x,2.597,.424,.04,.051,.018,2,16);
 ball(x-.013,2.622,.447,.014,.019,.012,9,10);
 ball(d*.167,2.714,.386,.104,.029,.039,6,16,.176*d);
 ball(.133*d,2.359,.423,.151,.055,.056,6,20,-d*.145);
 tube(u=>[d*(.146+.205*u),2.36-.03*Math.sin(Math.PI*u)+.077*u**4,.41-.154*u*u],.026,6,12);
}
ball(0,2.49,.445,.057,.126,.078,4,26);
ball(0,2.406,.49,.059,.055,.061,4,24);
// Shako with visor, braid and diamond-shaped plume
lathe(0,0,[[2.779,.408],[2.856,.437],[3.351,.468],[3.47,.447],[3.48,0]],10,48);
lathe(0,0,[[2.927,.45],[3.38,.482]],0,48);
for(let y of [2.829,2.909,3.365,3.435])cyl(0,y,0,y<3.?.453:.488,.041,1,46);
ball(0,2.799,.312,.426,.043,.282,2,29);
tube(u=>[.415*Math.sin(3.14159*(u-.5)),2.79,.31+.282*Math.cos(3.14159*(u-.5))],.013,1,25);
for(let d of [-1,1]){
 for(let j=0;j<2;j++)tube(u=>[d*.472*Math.sin(u*1.57),3.139-.131*Math.sin(u*3.42)+j*.05,.472*Math.cos(u*1.57)],.013,1,20);
 ball(.457*d,3.14,0,.051,.068,.065,1,10);
}
ball(0,3.146,.461,.116,.142,.038,1,20);
badge(0,3.15,.495,.143,8,1);ball(0,3.15,.546,.037,.039,.026,9);
ball(0,3.515,.1,.077,.085,.068,1);
for(let j=-2;j<3;j++)ball(.035*j,3.646-.02*Math.abs(j),.082,.036,.169,.034,3,10,-j*.21);
const modelVAO=gl.createVertexArray();gl.bindVertexArray(modelVAO);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
for(let j=0;j<2;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j?2:3,gl.FLOAT,false,20,j*12)}
gl.bindVertexArray(null);
function drawModel(cam,t,m,amp){
 gl.useProgram(guards.p);gl.disable(gl.BLEND);
 const Q=guards.loc;
 for(const key of ['eye','right','up','forward'])gl.uniform3fv(Q[key],cam[key]);
 gl.uniform1f(Q.lens,cam.lens);gl.uniform1f(Q.mirror,m);gl.uniform1f(Q.t,t);gl.uniform4fv(Q.beat,amp);
 gl.bindVertexArray(modelVAO);gl.drawArraysInstanced(gl.TRIANGLES,0,mesh.length/5,t<4.68?22:2);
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
