function StarExpress(canvas){
const score={"melody":[[0.025,78,0.78],[0.5,81,0.7],[0.75,76,0.42],[1,74,1],[1.5,69,0.53],[2,71,0.71],[2.25,73,0.45],[2.5,74,0.92],[3,78,0.94],[3.375,76,0.55],[3.5,74,0.65],[3.75,71,0.56],[4,69,0.95],[4.5,74,0.84],[4.75,76,0.65],[5,78,1],[5.25,79,0.62],[5.5,81,1.04],[5.75,83,0.64],[6,86,0.9],[6.5,81,0.73],[7.25,85,0.65],[8,86,1.06],[8.5,81,0.78],[8.75,78,0.57],[9,76,0.96],[9.5,81,0.81],[9.75,76,0.56],[10,78,1.03],[10.5,74,0.79],[10.75,71,0.58],[11,73,0.79],[11.25,74,0.59],[11.5,76,0.96],[11.75,78,0.69],[12,79,1.07],[12.5,83,0.76],[12.75,81,0.58],[13,76,0.85],[13.5,73,0.72],[13.75,76,0.49],[14,74,1.04],[14.025,86,0.61]],"drums":[[1,0.97],[2.5,0.66],[3.5,0.39],[4,0.52],[5,0.66],[5.75,0.37],[6,0.6],[8,1.23],[8.75,0.43],[9,0.75],[10,0.92],[10.75,0.38],[11,0.65],[11.5,0.68],[12,0.92],[13,0.73],[14,0.88]]};
const T=Object.freeze({surface:1,pass:2.5,bend:4,clock:5.5,midnight:7.96,peak:8,echo:8.75,shower:12,finale:14,duration:15,fireworks:[9,10,11.5,12,12]});
function start(){
  const W=1920,H=1080, TAU=Math.PI*2,crownY=4.94,treeX=0;
  const $=q=>document.querySelector(q),clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function pulse(d){d=Math.max(0,d);return Math.sin(54*d)*Math.exp(-10*d);}
  function beat(t,a,w=.21){return smooth(a,a+.035,t)*Math.exp(-Math.max(0,t-a)/w);}

  const R=2.59;
  function journey(t){
    const f=(a,b)=>{const u=clamp((t-a)/(b-a));return (b-a)*u*u*u*(1-u/2)+Math.max(0,t-b);};
    return .125*(t-4)+3.355*(f(.4,1.4)-3.1)-1.84*f(5.4,6.8)+.51*f(8,9);
  }
  const track=(s,y,z=0)=>{const a=Math.max(0,s)/R;return [Math.min(s,0)+(R+z)*Math.sin(a),y,(R+z)*Math.cos(a)]};
  // 跟车机位以车轮为原点：车头方向、离轨高度、侧向、视线前置、目标高度、倾斜、焦距。
  const stops=[
    [0,-.092,.143,.521,-.092,.148,-.06,43,.303],
    [.68,.011,.141,.601,-.072,.152,-.107,44,.39],
    [1,.168,.153,.712,-.047,.196,-.13,47,.59],
    [1.5,.891,.296,1.11,-.026,.275,-.038,49,1.22],
    [1.96,1.383,.227,.662,.095,.282,.088,51,1.14],
    [2.27,1.141,.42,.431,.191,.314,.201,58,.966],
    [2.5,.655,.807,.501,.173,.326,.294,67,.81],
    [2.85,-.046,1.034,.294,.198,.32,.15,72,.87],
    [3.19,-.127,.833,.128,.89,.364,.013,68,1.21],
    [3.60,-.078,.774,.047,1.03,.325,-.04,64,1.83],
    [4,-.146,.858,.148,1.11,.192,-.172,65,1.92],
    [4.46,-.814,1.16,.485,.613,.24,-.341,61,1.31],
    [4.9,-1.16,1.27,1.193,.068,.231,-.221,55,1.60],
    [5.34,-.22,1.73,1.94,0,.18,-.044,51,2.45],
    [5.85,0,3.89,1.81,0,.151,.027,54,4.81],
    [6.47,0,6.36,.79,0,.113,.027,55,6.29],
    [7.14,0,6.72,.081,0,.102,.0,54,6.59],
    [7.57,0,6.41,.023,0,.102,.0,53,6.31],
    [8,0,5.56,.023,0,.102,.0,51,5.46]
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
    const [_,x,y,z,lead,ty,bank,deg,focus]=rail(t),s0=journey(t),turn=Math.max(s0,0)/R;
    const d=Math.max(0,t-8),brake=1-Math.exp(-3.25*d*d/(d+.108)),shock=pulse(t-1)*.12+pulse(d)+.3*pulse(t-12);
    const handoff=smooth(5.15,6.51,t), theta=mix(turn,3.70-.39*(8-Math.min(8,t)),smooth(5.65,7.16,t))+2.35*(1-Math.exp(-2.92*d*d/(d+.24)))+.63*smooth(8.1,14.92,t);
    const v=track(s0,y),loc=[v[0]+x*Math.cos(turn)+z*Math.sin(turn),y,v[2]+z*Math.cos(turn)-x*Math.sin(turn)];
    const distance=z+(8.61-.154*smooth(9.5,15,t))*Math.sin(brake*1.57);
    const height=y+2.33*Math.sin(3.14*brake)-(4.51-.23*smooth(9.5,14.96,t))*brake+.032*shock;
    const orb=[distance*Math.sin(theta),height,distance*Math.cos(theta)];
    const eye=loc.map((v,i)=>mix(v,orb[i],handoff));
    const target=track(s0+lead,ty).map((v,i)=>mix(v,i===1?mix(ty,2.021,brake):0,handoff));
    const diff=target.map((v,i)=>v-eye[i]),len=Math.hypot(...diff);
    const forward=diff.map(v=>v/len);
    const az=Math.atan2(-forward[0],-forward[2]),pitch=Math.asin(forward[1]);
    const s=Math.sin(az),c=Math.cos(az),l=Math.sin(pitch),m=Math.cos(pitch);
    const right=[c,0,-s],up=[s*l,m,c*l];
    const roll=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    const fov=deg+9*Math.sin(3.14*brake)-3*brake+.39*shock;
    return {eye,az,pitch,bank,forward,brake,right:roll(right,up,1),up:roll(up,right,-1),lens:1/Math.tan(fov*Math.PI/360),focus:mix(focus,len,brake)};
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

  let state=902313;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sym=()=>2*random()-1,noise=()=>random()+random()+random()-1.5;
  const data=[],counts=[];
  function add(k,x,y,z,a=0,b=0,c=0,d=0){
    data.push(k,x,y,z,a,b,c,d,random(),random());counts[k]=(counts[k]||0)+1;
  }
  // 列车灯链和轮缘。锅炉灯带与金属实体采用相同的曲轨坐标。
  for(let side of [-1,1]){
    for(let x of [-.31,-.096,.118,.345]){
      let r=x>.2?.072:.102;
      for(let j=0;j<140;j++)add(0,x,.042+r,side*.147,1,j*TAU/140,r);
    }
    for(let j=0;j<227;j++)add(0,-.456+j*.004,.257,.14*side,2);
    for(let j=0;j<6;j++){
      let x=j==0?-.328:-.876-(j-1)*.786;
      for(let l=0;l<=84;l++){
        let u=l/84-.5;
        add(0,x+u*(j==0?.318:.731),j==0?.551:.413,.167*side,3,l);
      }
    }
  }
  for(let x of [-.132,.018,.174,.296,.387])for(let j=0;j<132;j++){
    const a=j/132*TAU;
    add(0,x,.367+.136*Math.cos(a),.136*Math.sin(a),4);
  }
  add(0,.491,.367,0,5);
  for(let j=0;j<7300;j++)add(1,random(),noise(),noise(),noise(),random(),random(),j%3);
  for(let j=0;j<3200;j++)add(1,random(),noise(),noise(),noise(),random(),random(),3);
  for(let j=0;j<3200;j++)add(1,random(),noise(),noise(),noise(),random(),random(),4);
  // 钢轨、枕木与沿途水晶拱顶。
  for(let j=0;j<7250;j++){
    let l=-16.23+j*(16.23+TAU*R)/7250;
    for(let s of [-1,1])add(2,l,.041,.115*s,0,noise());
    if(j%28==0)for(let k=-19;k<=19;k++)add(2,l,.018,k*.011,1,k);
    if(j%56==0)for(let s of [-1,1])add(2,l,.063,.23*s,2);
  }
  for(let j=0;j<12;j++){
    let l=-5.82+j*.653;
    for(let i=0;i<1750;i++){
      let a=TAU*random(),v=i%4;
      let r=.842+v*.047+(v==1?.07*Math.cos(12*a):0);
      add(3,l,r*Math.sin(a)+.256,r*Math.cos(a),v,j,noise(),a);
    }
  }
  for(let j=0;j<132;j++){
    let l=-15.84+random()*17.38;
    let z=(j%2?1:-1)*(1.16+3.66*random()),height=.52+2.16*random();
    for(let k=0;k<337;k++)add(4,l,z,height,TAU*random(),random(),random(),j);
  }
  // 24 小时钟面使用 12 个罗马时标和 60 个外圈分格。
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<12;i++){
    let a=i*TAU/12;
    [...roman[i]].forEach((ch,j)=>{
      let x=(j-(roman[i].length-1)*.5)*.161;
      function segment(x0,y0,x1,y1){
        for(let k=0;k<51;k++){
          let u=k/50;add(5,a,x+mix(x0,x1,u),mix(y0,y1,u),0);
        }
      }
      if(ch=='I')segment(0,-.131,0,.131);
      else{
        segment(-.067,.13,ch=='X'?.067:0,-.13);
        segment(.067,.13,ch=='X'?-.067:0,-.13);
      }
      segment(-.067,.133,.067,.133);segment(-.067,-.133,.067,-.133);
    })
  }
  for(let j=0;j<60;j++)for(let l=0;l<39;l++)add(5,j*TAU/60,0,l/39,1,j%5==0?1:0);
  for(let j=0;j<18700;j++)add(5,TAU*random(),noise(),noise(),2,j%7,random());
  for(let j=0;j<2;j++)for(let k=0;k<1400;k++)add(5,j,k/1400,k%2?1:-1,3,noise());
  for(let i=0;i<4300;i++)add(5,TAU*random(),random(),noise(),4,random());
  // 树的金丝带与松绿色颗粒枝层沿着时钟刻度逐枝点亮。
  for(let i=0;i<15;i++){
    const h=i/15,n=25-i;
    for(let j=0;j<n;j++){
      let theta=TAU*(j+.085*sym())/n+i*2.39996,len=.934+.114*random();
      for(let k=0;k<350;k++)add(8,h,theta,random(),sym(),len,random(),i);
      for(let k=0;k<80;k++)add(8,h,theta,k/80,k%2?1:-1,len,2,i);
      if((j+i)%3==0)for(let k=0;k<19;k++)add(9,h,theta,k/18,len,random(),j,i);
    }
  }
  for(let j=0;j<25300;j++)add(10,random(),noise(),noise(),sym(),random(),j%4);
  for(let j=0;j<23600;j++)add(11,sym()*17,random(),sym()*10,random(),random(),j%3);
  for(let j=0;j<27500;j++)add(12,TAU*random(),random(),noise(),noise(),random(),j%5);
  add(6,0,0,0);add(6,1,0,0);
  for(let i=0;i<3400;i++)add(6,2,TAU*random(),random(),sym(),sym());
  for(let i=0;i<23900;i++)add(7,TAU*random(),sym(),random(),0,random(),sym());
  for(let ring=1;ring<=3;ring++)for(let i=0;i<1790;i++)add(7,TAU*random(),noise(),random(),ring,random(),sym());
  for(let i=0;i<5;i++)for(let j=0;j<183;j++){
    const a=j*2.39996+.046*sym(),z=sym(),speed=.58+.42*random(),life=random();
    for(let k=0;k<20;k++)add(13,i,a,k/20,z,speed,life);
  }
  for(let j=0;j<13200;j++)add(14,random(),noise(),noise(),random(),random(),random());
  for(let j=0;j<4900;j++)add(15,TAU*random(),random(),noise(),noise(),sym(),sym());
  for(let j=0;j<3600;j++)add(16,TAU*random(),random(),noise(),noise(),sym(),sym());

  // 绘时的金粉、火树枝干、铁轨前进的火花。
  for(let j=0;j<16400;j++)add(17,random(),noise(),noise(),noise(),random(),j%4);
  for(let j=0;j<5700;j++)add(18,TAU*random(),random(),noise(),random(),random(),j%5);
  for(let j=0;j<7300;j++)add(19,random(),noise(),noise(),noise(),random(),j%3);
  const vertices=new Float32Array(data),pointCount=vertices.length/10;data.length=0;

const particleVS=/*@shader*/"StarExpress.vert";
const particleFS=/*@shader*/"StarExpress.frag";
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

      float n=noise(uv*vec2(22.,513.)+t*.79)-.5;
      float m=noise(uv*vec2(83.,961.)-t*.8)-.5;
      vec2 u=uv;
      vec3 bg=mix(vec3(.002,.006,.025),vec3(.021,.047,.095),exp(-2.2*dot(sky,sky)));
      float arc=sky.y-.06-.27*cos(sky.x*2.7+1.6)-.3*(h-.51);
      bg+=vec3(.018,.115,.167)*fog*exp(-abs(arc)*5.6);
      bg+=vec3(.022,.104,.096)*pow(h,2.8)*(1.+wide+music.w);
      bg+=vec3(.127,.064,.024)*wide*exp(-abs(q.y-.061)*11.)*(.25+fog);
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
      col+=vec3(1.,.61,.165)*impact*.36*exp(-length(sky)*3.3);
      vec3 fg=pow(1.-exp(-max(col,vec3(0.))*1.03),vec3(.694));
      vec3 rgb=bg*(1.-.80*charge)+(1.-bg)*fg;
      rgb*=1.-.19*smoothstep(.35,1.03,length(sky));
      vec4 word=texture(ink,uv+vec2(.0,.012*drift));
      rgb*=1.-fade*.94*(1.-smoothstep(.105,.177,uv.y))*exp(-4.9*sky.x*sky.x);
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
    // 车身提供遮挡，沿车身轮廓另绘发光粒子。两张 HDR 帧缓冲均保留深度。
  for(const dst of [scene,mirror]){
    const db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,db);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,dst.w,dst.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,dst.fb);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,db);
  }
  const surface=program(`#version 300 es
    precision highp float;
    layout(location=0) in vec4 v;
    layout(location=1) in vec4 def;
    uniform vec3 eye,right,up,forward;
    uniform float trip,lens,mirror;
    out vec3 pos;
    flat out int mat;
    void main(){
      vec3 q=v.xyz;
      float a=-trip/def.z;
      mat=int(v.w);
      if(def.w==1.){
        vec2 b=q.xy-def.xy;
        q.xy=def.xy+mat2(cos(a),sin(a),-sin(a),cos(a))*b;
      }
      if(def.w==2.)q.xy+=.046*vec2(cos(a),sin(a));
      float l=trip+q.x,b=max(l,0.)/2.59;
      pos=vec3(min(l,0.)+(2.59+q.z)*sin(b),mirror*q.y,(2.59+q.z)*cos(b));
      vec3 r=pos-eye;float z=dot(r,forward);
      gl_Position=vec4(vec2(.5625*dot(r,right),dot(r,up))*lens,z-.048,z);
    }`,`#version 300 es
    precision highp float;
    in vec3 pos;
    flat in int mat;
    uniform vec3 eye;
    uniform float mirror,t,backFade;
    out vec4 color;
    void main(){
      vec3 view=normalize(eye-pos),n=normalize(cross(dFdx(pos),dFdy(pos)));
      if(dot(n,view)<0.)n=-n;
      vec3 refl=reflect(-view,n);
      float s=.5+.5*sin(refl.y*6.2+refl.z*3.6);
      float f=pow(1.-max(0.,dot(n,view)),3.);
      float spec=pow(s,15.)*.38+pow(max(0.,dot(refl,normalize(vec3(1.,1.,1.)))),17.)*.97;
      vec3 c=vec3(.011,.016,.026);
      if(mat==1)c=vec3(.73,.316,.045);
      if(mat==2)c=vec3(.397,.008,.015);
      if(mat==3)c=vec3(.005,.117,.081);
      if(mat==4)c=vec3(.13,.178,.218);
      vec3 lit=c*(.27+.34*n.y+.41*s+.68*f+.33*spec)+vec3(.66,.85,1.)*(.065*f+.108*spec);
      
      if(mat==1||mat==7){
        float shine=.5+.5*cos(6.8*refl.y+3.5*refl.x+sin(32.*pos.y)*.18);
        lit=vec3(1.,.463,.094)*(.036+.28*shine+.129*f+.332*pow(shine,5.))+vec3(.91,.69,.38)*(.058+.44*spec);
        if(mat==7)lit*=.48;
      }
      if(mat==8)lit=vec3(.62,.006,.028)*(.45+.53*s)+vec3(.67,.42,.26)*spec;
      if(mat==2||mat==3)lit+=vec3(.64,.74,.91)*.156*spec;
    
      if(mat==5)lit=vec3(.987,.387,.087)*(.96+.11*sin(t*6.+pos.x*8.));
      if(mat==6)lit=vec3(4.,2.26,.86);
      color=vec4(lit*(mirror<0.?.18:1.)*backFade,1.);
    }`);
  const mesh=[];
  let motion=[0,0,.102,0];
  function tri(a,b,c,mat){for(const p of [a,b,c])mesh.push(...p,mat,...motion)}
  function quad(a,b,c,d,mat){tri(a,b,c,mat);tri(a,c,d,mat)}
  function box(x,y,z,w,h,d,mat,angle=0){
    const p=[];
    for(let i=0;i<8;i++){
      let u=(i&1?.5:-.5)*w,v=(i&2?.5:-.5)*h;
      p.push([x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle),z+(i&4?.5:-.5)*d]);
    }
    for(let [a,b,c,d] of [[0,1,3,2],[4,5,7,6],[1,5,7,3],[2,6,4,0],[2,3,7,6],[1,5,4,0]])quad(p[a],p[b],p[c],p[d],mat);
  }
  function tube(axis,x,y,z,len,r,mat,r2=r,n=64){
    function pt(i,j){
      const a=TAU*i/n,p=(j?r2:r)*Math.cos(a),q=(j?r2:r)*Math.sin(a),e=(j-.5)*len;
      return axis==0?[x+e,y+p,z+q]:axis==1?[x+p,y+e,z+q]:[x+p,y+q,z+e];
    }
    for(let i=0;i<n;i++){
      quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),mat);
      for(let j=0;j<2;j++){const c=[x,y,z];c[axis]+=len*(j-.5);tri(c,pt(i,j),pt(i+1,j),mat)}
    }
  }
  function wheels(x,r){
    for(let sign of [-1,1]){
      let y=.042+r;
      tube(2,x,y,.121*sign,.024,r,1);
      tube(2,x,y,.137*sign,.011,r*.91,2);
      tube(2,x,y,.144*sign,.006,r*.81,0);
      motion=[x,y,r,1];
      
      for(let i=0;i<3;i++)box(x,y,sign*.15,1.65*r,.015,.008,7,i*TAU/6);
      for(let j=0;j<16;j++){
        let a=j*TAU/16;
        tube(2,x+.855*r*Math.cos(a),y+.855*r*Math.sin(a),sign*.15,.006,.0032,1,.0032,8);
      }
    
      tube(2,x,y,.156*sign,.017,r*.314,1);tube(2,x,y,.169*sign,.012,r*.239,8);
      motion=[0,0,.102,0];
    }
  }
  for(let x of [-.31,-.096,.118])wheels(x,.102);
  wheels(.345,.072);
  for(let sign of [-1,1]){
    motion=[0,0,.102,2];box(-.096,.144,.181*sign,.459,.021,.014,1);
    for(let x of [-.31,-.096,.118]){
      tube(2,x,.144,.195*sign,.018,.018,0);
      tube(2,x,.144,.206*sign,.008,.013,1,.013,6);
      tube(2,x,.144,.211*sign,.004,.006,2);
    }
    motion=[0,0,.102,0];
  }
  box(0,.215,0,.911,.065,.226,2);box(0,.252,0,.925,.015,.275,1);
  tube(0,.077,.367,0,.635,.127,3);
  for(let x of [-.193,-.132,.018,.174,.296,.387])tube(0,x,.367,0,.013,.133,1);
  tube(0,.409,.367,0,.029,.123,2);tube(0,.43,.367,0,.023,.104,1);
  tube(0,.445,.367,0,.015,.092,0);tube(0,.46,.367,0,.023,.074,1);tube(0,.474,.367,0,.018,.055,6);
  tube(1,.273,.541,0,.138,.049,0,.074);tube(1,.273,.62,0,.027,.084,1);
  tube(1,.062,.50,0,.075,.055,1,.042);tube(1,.062,.546,0,.022,.047,2);
  for(let i=-5;i<=5;i++)box(.478,.153,i*.028,.022,.153,.012,1,.61);
  box(.519,.095,0,.047,.024,.33,2);
  box(-.329,.404,0,.26,.311,.269,2);
  for(let sign of [-1,1]){
    box(-.33,.451,.137*sign,.209,.143,.013,1);
    for(let x of [-.376,-.282])box(x,.452,.144*sign,.077,.112,.012,5);
    box(-.327,.321,.143*sign,.221,.012,.016,1);
    box(.074,.338,.128*sign,.587,.014,.015,1);
  }
  for(let j=0;j<17;j++)for(let side of [-1,1])tube(2,-.411+.051*j,.216,.118*side,.021,.0076,1,.0076,10);
  tube(1,.273,.634,0,.003,.064,0);
  box(-.326,.577,0,.318,.043,.326,3);box(-.326,.557,0,.322,.012,.331,1);
  for(let j=0;j<5;j++){
    const x=-.876-j*.786;
    box(x+.382,.162,0,.168,.036,.056,1);
    for(let dx of [-.246,.246])wheels(x+dx,.073);
    box(x,.294,0,.698,.253,.276,j%2?3:2);
    for(let l=-3;l<=3;l++)box(x+.10*l,.467,0,.012,.009,.314,1);
    box(x,.431,0,.731,.037,.302,1);box(x,.454,0,.737,.023,.313,3);
    for(let sign of [-1,1]){
      box(x,.203,.14*sign,.704,.015,.011,1);
      for(let k=-2;k<=2;k++){
        box(x+.128*k,.338,.141*sign,.109,.118,.008,1);
        box(x+.128*k,.338,.148*sign,.087,.092,.008,5);
        box(x+.128*k,.338,.157*sign,.005,.096,.005,0);
      }
    }
  }
  const model=gl.createVertexArray();gl.bindVertexArray(model);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
  for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,16*i);}
  gl.bindVertexArray(null);
  function drawModel(cam,t,m){
    gl.useProgram(surface.p);gl.disable(gl.BLEND);
    const Q=surface.loc;
    for(const key of ['eye','right','up','forward'])gl.uniform3fv(Q[key],cam[key]);
    gl.uniform1f(Q.backFade,1-.86*cam.brake*(1-smooth(-.99,-.44,Math.cos((journey(t)-1.82)/2.59-cam.az))));gl.uniform1f(Q.lens,cam.lens);gl.uniform1f(Q.trip,journey(t));gl.uniform1f(Q.mirror,m);gl.uniform1f(Q.t,t);
    gl.bindVertexArray(model);gl.drawArrays(gl.TRIANGLES,0,mesh.length/8);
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
      gl.bindVertexArray(vao);gl.uniform1f(P.trip,journey(t));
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
    const F=finalPass.loc;
    gl.uniform2fv(F.center,project(cam,0));gl.uniform2fv(F.star,project(cam,.12+(crownY-.12)*(1-Math.exp(-4.8*d*d/(.17+d)))));
    gl.uniform1f(F.t,t);gl.uniform1f(F.wide,cam.brake);
    gl.uniform4fv(F.music,amp);gl.uniform1f(F.flash,flash+.57*beat(t,14,.27)+.26*beat(t,12,.29)+.29*beat(t,8.75,.24));gl.uniform1f(F.impact,impact);
    gl.uniform1f(F.fade,0);
    gl.uniform1f(F.drift,1-smooth(12.05,13.12,t));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
return frame; } return start();
}
