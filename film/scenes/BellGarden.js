function BellGarden(canvas){
const score={"melody":[[0.025,78,0.78],[0.5,81,0.7],[0.75,76,0.42],[1,74,1],[1.5,69,0.53],[2,71,0.71],[2.25,73,0.45],[2.5,74,0.92],[3,78,0.94],[3.375,76,0.55],[3.5,74,0.65],[3.75,71,0.56],[4,69,0.95],[4.5,74,0.84],[4.75,76,0.65],[5,78,1],[5.25,79,0.62],[5.5,81,1.04],[5.75,83,0.64],[6,86,0.9],[6.5,81,0.73],[7.25,85,0.65],[8,86,1.06],[8.5,81,0.78],[8.75,78,0.57],[9,76,0.96],[9.5,81,0.81],[9.75,76,0.56],[10,78,1.03],[10.5,74,0.79],[10.75,71,0.58],[11,73,0.79],[11.25,74,0.59],[11.5,76,0.96],[11.75,78,0.69],[12,79,1.07],[12.5,83,0.76],[12.75,81,0.58],[13,76,0.85],[13.5,73,0.72],[13.75,76,0.49],[14,74,1.04],[14.025,86,0.61]],"drums":[[1,0.97],[2.5,0.66],[3.5,0.39],[4,0.52],[5,0.66],[5.75,0.37],[6,0.6],[8,1.23],[8.75,0.43],[9,0.75],[10,0.92],[10.75,0.38],[11,0.65],[11.5,0.68],[12,0.92],[13,0.73],[14,0.88]]};
const T=Object.freeze({surface:1,door:2.5,petals:3.5,mandala:6,inhale:7.54,peak:8,echo:8.75,wings:12,finale:14,duration:15,fireworks:[9,10,11.5,12,12]});
function start(){
  const W=1920,H=1080, TAU=Math.PI*2,crownY=4.94,treeX=0;
  const $=q=>document.querySelector(q),clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function pulse(d){d=Math.max(0,d);return Math.sin(54*d)*Math.exp(-10*d);}
  function beat(t,a,w=.21){return smooth(a,a+.035,t)*Math.exp(-Math.max(0,t-a)/w);}
  // 时间、轨道半径、高度、水平角、俯仰、横滚、视场、对焦距离。
  const stops=[
    [0,12.1,2.2,0,0,-.04,40,1.78],
    [.68,11.65,2.2,0,0,.012,43,2.1],
    [1,11.12,2.2,0,0,.086,47,2.26],
    [1.81,8.05,2.2,0,0,.29,62,2.1],
    [2.5,5.08,2.19,0,-.03,-.18,61,2.04],
    [3,3.44,1.87,.072,-.205,-.24,58,1.85],
    [3.5,2.67,1.34,.29,-.26,-.05,51,2.19],
    [4,2.21,1.50,.68,-.38,.088,48,2.12],
    [4.5,1.66,2.12,1.21,-.698,.151,51,2.14],
    [5,1.03,2.90,1.88,-1.1,.146,54,2.60],
    [5.75,.31,4.17,2.77,-1.479,.041,57,3.8],
    [6.5,.001,5.34,3.55,-1.5706,0,54,4.91],
    [7.22,.001,5.56,4,-1.5706,0,52,5.1],
    [7.62,.001,5.43,4.18,-1.5706,0,51,4.9],
    [8,.001,5.02,4.3,-1.5706,0,48,4.55]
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
    const d=Math.max(0,t-T.peak),brake=1-Math.exp(-3.18*d*d/(d+.107));
    const shock=pulse(t-1)*.72+pulse(d)+.25*pulse(t-12);
    const swing=1.57*brake;
    const r=r0+(8.38-.31*smooth(9.5,15,t))*Math.sin(swing)+.026*shock;
    const y=y0+2.5*Math.sin(2*swing)-brake*(2.4+.95*smooth(9,14,t))+.021*shock;
    const az=az0+1.1*brake+.3*(1-Math.exp(-.38*d));
    const lookY=mix(.48,2.19,brake);
    const pitch=t<=8?p0:Math.atan2(lookY-y,r),fov=fov0+8*Math.sin(2*swing)+.51*shock;
    const s=Math.sin(az),c=Math.cos(az),l=Math.sin(pitch),m=Math.cos(pitch);
    const eye=[s*r,y,c*r],right=[c,0,-s],up=[s*l,m,c*l],forward=[-s*m,l,-c*m];
    const roll=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    return {eye,az,pitch,r,lookY,bank,forward,brake,right:roll(right,up,1),
      up:roll(up,right,-1),lens:1/Math.tan(fov*Math.PI/360),focus:mix(focus0,Math.hypot(r,y-lookY),brake)};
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

  // 金蝶与相机共用前段曲线。按历史时间重采样坐标，尾粉沿真实路径滞留。
  function trail(t){
    let arr=[];
    for(let j=0;j<40;j++){
      let x=t-j*.021,c=getCamera(Math.max(0,Math.min(4,x))),v=smooth(0,1.52,x);
      let step=c.focus;
      let pos=c.eye.map((q,i)=>q+c.forward[i]*step+c.right[i]*(.104+.31*v)*Math.sin(x*4.4-.29)+c.up[i]*(.062+.16*v)*Math.sin(x*5.76-.48));
      const settle=smooth(3,4.08,x);
      pos=pos.map((q,i)=>mix(q,[0,.73,0][i],settle));
      arr.push(...pos);
    }
    return arr;
  }

  // 祝福只排版一次。透明纹理随时间淡入，录制和浏览器显示逐像素共用。
  function typeset(){const c=document.createElement("canvas");c.width=c.height=1;return c}

  let state=406700;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sym=()=>2*random()-1,noise=()=>random()+random()+random()-1.5;
  const data=[],counts=[];
  function add(k,x,y,z,a=0,b=0,c=0,d=0){
    data.push(k,x,y,z,a,b,c,d,random(),random());counts[k]=(counts[k]||0)+1;
  }
  // 九圈圣诞红。扭转的叶片用网状金线和两组弧形侧脉勾勒。
  const notes=[3.5,4,4.5,5,5.5,5.75,6,6.5,6.9];
  for(let i=0;i<9;i++){
    const n=16-i, h=i/9;
    for(let j=0;j<n;j++){
      const theta=(j+.5*(i%2))*TAU/n+i*.069, birth=notes[i]+.056*Math.cos(3*theta);
      const reach=.975+.054*random();
      for(let b=0;b<2;b++){
        let a=theta+b*Math.PI/n;
        for(let m=0;m<605-i*17;m++)add(0,h,a,random(),sym(),b,reach,birth);
        for(let m=0;m<125-i*5;m++){
          let u=m/(125-i*5);
          for(let v of [-1,0,1])add(1,h,a,u,v,b,reach,birth);
        }
        if(!b)for(let k=1;k<=6;k++)for(let m=0;m<25;m++)for(let sign of [-1,1]){
           let v=(m+random())/25;add(1,h,a,.105*k+.21*v,sign*v,2,reach,birth);
        }
      }
      // 每片花尖下的金铃、系带以及垂悬珍珠。
      for(let k=0;k<24;k++)add(3,h,theta,k/23,reach,j,i,birth);
      for(let k=0;k<128;k++)add(2,h,theta,k/128,n,j,i,birth);
    }
  }
  // 蝶翼形状由两块独立三次贝塞尔轮廓生成，翼脉沿扇面展开。
  function butterfly(k,total){
    const outlines=[
      [[0,.04],[.23,.52],[1.07,1.04],[.96,.65],[.89,.23],[.78,.01],[.48,-.02],[.33,-.04],[.05,-.04],[0,.04]],
      [[.01,.01],[.54,.08],[.92,-.15],[.64,-.4],[.41,-.56],[.38,-.44],[.33,-.77],[.18,-.55],[.03,-.16],[.01,.01]]];
    for(const side of [-1,1])for(let l=0;l<2;l++)for(let j=0;j<total;j++){
      let m=j%10,u=random(),f=random();
      if(m<2)f=1;else if(m<4)u=(Math.floor(random()*15)+.45)/15;
      else if(m===4)f=.853+.021*Math.sin(u*94.25);
      let c=Math.floor(u*3),x=u*3-c,y=1-x,ctrl=outlines[l].slice(c*3,c*3+4);
      let point=[0,1].map(i=>y**3*ctrl[0][i]+3*x*y*y*ctrl[1][i]+3*x*x*y*ctrl[2][i]+x**3*ctrl[3][i]);
      let bright=m<2?3:m<4?2:m===4?1:(Math.sin(94.25*u)*.5+.5)*.5;
      if(f>.72&&f<.79&&Math.sin(u*94.25)>.3)bright=4;
      add(k,side*(.017+point[0]*f),point[1]*f,side,bright,l,u,f);
    }
    for(let j=0;j<total*.13;j++){
      let v=random(),side=j%2?1:-1;
      add(k,v>.68?side*(v-.68)**1.55*.96:.012*noise(),v-.49,side,3,2,v,1);
    }
  }
  butterfly(4,5200); butterfly(14,16500);
  for(let i=0;i<38000;i++) add(17,random(),TAU*random(),random(),noise(),noise(),random());
  for(let i=0;i<7500;i++)add(5,random(),noise(),noise(),noise(),sym(),random());
  // 钟表花窗，刻度、宝石和洛可可花丝。
  for(let l=0;l<6;l++){
    for(let j=0;j<9700;j++){
      let a=TAU*random(),u=random(),m=j%11,r=1;
      if(m<3)r=.86+.04*m+.009*noise();
      else if(m<5)r=.692+.112*Math.cos(12*a)+.004*noise();
      else if(m<7)r=.754+.071*Math.sin(24*a)+.005*noise();
      else if(m<9){a=TAU*Math.floor(120*random())/120;r=.95+.086*u;}
      else r=.59+.18*u+.077*Math.cos(12*a);
      add(8,l,a,r,m,u,noise());
    }
  }
  for(let j=0;j<13700;j++)add(9,TAU*random(),random(),random(),noise(),noise(),random());
  // 花蕊、钟面刻度与星冕射线。
  for(let j=0;j<9300;j++)add(12,TAU*random(),random(),random(),noise(),noise(),j%3);
  add(6,0,0,0);add(6,1,0,0);
  for(let i=0;i<4600;i++)add(6,2,TAU*random(),random(),sym(),sym());
  for(let i=0;i<20200;i++)add(7,TAU*random(),sym(),random(),0,random(),sym());
  for(let ring=1;ring<=3;ring++)for(let i=0;i<1510;i++)add(7,TAU*random(),noise(),random(),ring,random(),sym());
  for(let i=0;i<16300;i++)add(10,sym()*12,random(),sym()*12,random(),random(),i%3);
  for(let i=0;i<20000;i++)add(11,TAU*random(),random(),i%11,noise(),random(),random());
  for(let i=0;i<5;i++)for(let j=0;j<209;j++){
    const a=j*2.39996+.026*sym(),z=sym(),speed=.67+.33*random(),life=random();
    for(let k=0;k<19;k++)add(13,i,a,k/19,z,speed,life);
  }
  for(let j=0;j<6200;j++)add(15,TAU*random(),random(),noise(),noise(),sym(),sym());
  for(let j=0;j<4500;j++)add(16,TAU*random(),random(),noise(),noise(),sym(),sym());

  for(let j=0;j<12;j++)for(let i=0;i<760;i++)add(18,j,i/760,noise(),noise(),random(),random());
  const vertices=new Float32Array(data),pointCount=vertices.length/10; data.length=0;

const particleVS=/*@shader*/"BellGarden.vert";
const particleFS=/*@shader*/"BellGarden.frag";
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
      vec3 bg=mix(vec3(.005,.003,.023),vec3(.044,.018,.066),exp(-2.2*dot(sky,sky)));
      vec2 v=vec2(abs(sky.x),abs(sky.y+.287)-.287);
      float f=cloud(vec2(v.x*3.-v.y+.048*t,v.y*2.3-.045*t));
      float shaft=cloud(vec2(10.*v.x/(1.23-v.y)+t*.12,v.y*.55));
      bg+=vec3(.157,.016,.056)*pow(f,2.)*(.32+1.83*wide)*exp(-abs(v.y-.04)*3.);
      bg+=vec3(.138,.046,.024)*pow(shaft,3.1)*(.6+wide+music.w)*(1.+v.y);
      bg+=vec3(.155,.056,.019)*wide*exp(-abs(q.y-.06)*11.)*(.28+fog);
      vec3 col=texture(scene,u).rgb;
      float deep=max(0.,-q.y);
      vec2 ref=uv+vec2((.010+.16*deep)*(n+.56*m),.006*n);
      vec2 dx=vec2(.0019+deep*.015,.0011);
      vec3 water=texture(mirror,ref).rgb*.42+(texture(mirror,ref+dx).rgb+texture(mirror,ref-dx).rgb)*.29;
      col+=water*vec3(.96,.87,.91)*(.83+.75*n);
      col+=texture(fine,u).rgb*.54+texture(soft,u).rgb*.64+texture(haze,u).rgb*.85;
      col+=texture(mistTex,u).rgb*.68+texture(airTex,u).rgb*.52;
      col+=texture(flare,u).rgb*vec3(.77,.75,.94)*(.24+1.53*flash+.7*impact);
      vec2 ray=(uv-star)*sc;
      col+=vec3(1.,.649,.218)*flash*(.77*exp(-length(ray)*5.6)+2.*exp(-abs(ray.y)*168.-abs(ray.x)*2.1));
      col+=vec3(1.,.65,.19)*impact*.68*exp(-length(sky)*3.3);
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

    gl.uniform3fv(P.fly,trail(t));gl.uniform1f(P.wide,cam.brake); gl.uniform1f(P.focus,cam.focus);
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
    gl.uniform2fv(F.center,project(cam,0));gl.uniform2fv(F.star,project(cam,.68+(crownY-.68)*(1-Math.exp(-4.7*d*d/(.162+d)))));
    gl.uniform1f(F.t,t);gl.uniform1f(F.wide,cam.brake);
    gl.uniform4fv(F.music,amp);gl.uniform1f(F.flash,flash+.57*beat(t,14,.27)+.26*beat(t,12,.29)+.29*beat(t,8.75,.24));gl.uniform1f(F.impact,impact);
    gl.uniform1f(F.fade,0);
    gl.uniform1f(F.drift,1-smooth(11.98,13.09,t));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
return frame; } return start();
}
