function CrystalDome(canvas){
const TIMELINE = Object.freeze({
  dive: 1.0,        // 法阵坍缩，俯冲
  impact: 1.86,     // 能量触地
  growStart: 2.5,   // 双螺旋点亮树冠
  preGlow: 6.9,     // 十二芒冠冕聚拢
  weaveEnd: 7.9,    // 彗星抵达尖顶
  peak: 8.0,        // 爆闪与阻尼拉远
  sweep: 2.0,       // 扫光间隔
  quiet: 9.5,       // 祝词与巡航
  fireworks: [9.0, 10.0, 11.5, 12.0],
  loopBlend: 0.72,  // 仅循环预览叠回穹顶
  duration: 15.0
});

'use strict';
function startFilm(){
  const W=1920,H=1080, T=TIMELINE, TAU=2*Math.PI;
  const baseY=.38, treeH=4.32, crownY=baseY+treeH+.22, treeX=1.3;
  const $=q=>document.querySelector(q);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p);}
  function spring(age,w,z){
    const x=Math.max(0,age),k=w*Math.sqrt(1-z*z);
    return 1-Math.exp(-z*w*x)*(Math.cos(k*x)+z*w/k*Math.sin(k*x));
  }
  function pulse(age){const d=Math.max(0,age);return Math.sin(54*d)*Math.exp(-10*d);}
  // 01 纯函数摄影机。正上方也直接构造正交基，不用世界 up 做叉乘，避免天顶翻转。
  function getCamera(t){
    const d=Math.max(0,t-T.peak),brake=1-Math.exp(-3.2*d);
    const dive=smooth(T.dive,T.growStart,t),u=clamp((t-T.growStart)/(T.peak-T.growStart));
    const grow=clamp((t-T.growStart)/(T.weaveEnd-T.growStart));
    const wave=baseY+treeH*grow;
    const beat=.68*pulse(t-T.dive)+pulse(d);
    const az=-TAU*2/3*(1-.68*u-.32*smooth(0,1,u))+1.26*(1-Math.exp(-.16*d));
    // 先沿中心轴下降，再留出环绕半径。低处转入跟随波前的仰角爬升。
    const enter=smooth(T.dive+.31,T.growStart,t);
    const r=mix(.118+3.78*enter-2.20*smooth(.09,1,u),8.18+.25*smooth(8.3,10.4,t)-.52*smooth(11.5,15.,t),brake)+.04*beat;
    const climb=smooth(0,.42,u);
    const nearY=mix(11.5-7.70*dive,wave-1.01+.17*u,climb);
    const y=mix(nearY,2.12+.18*Math.sin(.64*d)-.56*smooth(9.7,14.1,t),brake)+.024*beat;
    const lookY=mix(mix(3.55,wave,dive),2.13+.021*Math.sin(.60*d),brake);
    const pitch=Math.atan2(lookY-y,r);
    const bank=(1-smooth(7.4,8.,t))*(.019*Math.sin(2.48*t)*(1-brake)-.104*Math.sin(Math.PI*dive)
              -.083*Math.sin(TAU*u)+.009*Math.sin(.82*d)+.008*beat);
    const fov=mix(42+20*dive-22*smooth(0,1,u),48,brake)+.27*beat;
    const sn=Math.sin(az),cs=Math.cos(az),a=Math.sin(pitch),b=Math.cos(pitch);
    const right=[cs,0,-sn], up=[sn*a,b,cs*a], forward=[-sn*b,a,-cs*b];
    const shift=0;
    const eye=[treeX+sn*r-cs*shift,y,cs*r+sn*shift];
    const roll=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    return {eye,lookY,bank,fov,grow,brake,beat,az,forward,
      right:roll(right,up,1),up:roll(up,right,-1),lens:1/Math.tan(fov*Math.PI/360)};
  }

  // 祝福只排版一次。透明纹理随时间淡入，录制和浏览器显示逐像素共用。
  function typeset(){const c=document.createElement("canvas");c.width=c.height=1;return c}

  // 02 一份静态 VBO。每条记录为 (kind, 形状参数 3 个) + (细节 4 个) + 随机相位。
  // JS 只负责取样；轨迹、深度、色彩、闪耀及镜像均由 GPU 按播放时间解析。
  let seed=241225;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const signed=()=>rand()*2-1, fuzz=()=>rand()+rand()+rand()-1.5;
  const data=[];
  function add(kind,x,y,z,a=0,b=0,c=0,d=0){data.push(kind,x,y,z,a,b,c,d,rand(),rand());}

  // 0 · 十六层极光帘。每一根垂丝有独立长度、方位、弛度和起伏相位。
  for(let i=0;i<16;i++){
    const h=i/16, strands=91-i*4;
    for(let j=0;j<strands;j++){
      const angle=TAU*(j+.12*signed())/strands+i*2.39996;
      const scallop=.5+.5*Math.cos(angle*(9-i%3)+i);
      const drop=(.78+.24*scallop+.12*signed())*(1-.34*h);
      const size=.91+.085*rand()+.055*scallop;
      const shade=rand();
      for(let k=0;k<28;k++){
        add(0,h,angle,(k+rand())/28,drop,size,shade,.011*fuzz());
      }
    }
  }
  // 1 · 金银螺旋的 3 股细丝、追随火花和彗核。
  for(const dir of [-1,1]){
    for(let i=0;i<4400;i++)add(1,(i+rand())/4400,dir,0,(i%3)-1,fuzz(),fuzz());
    for(let i=0;i<490;i++)add(1,rand(),dir,1,signed(),fuzz(),fuzz());
    add(1,0,dir,2);
  }
  // 2 · 行星轨道。主环、细伴环、沿轨道运动的菱形亮星。
  for(let i=0;i<3;i++){
    for(let j=0;j<2350;j++)add(2,i,TAU*j/2350,0,j%4===0?1:0);
    for(let j=0;j<13;j++)add(2,i,TAU*(j+.24*signed())/13,1,rand());
  }
  // 3 · 琥珀与玫瑰金晶球。与各层帘幕共享落点。
  for(let i=0;i<48;i++){
    const h=(Math.floor(i/3)+.30*rand())/16;
    add(3,h,i*2.39996,.043+.047*rand(),i%3===0?1:0);
  }
  // 4 · 以十二条分叉晶棱和内接多边形组成冠冕，单独取样爆发星尘。
  for(let i=0;i<12;i++){
    const a=i*TAU/12,len=i%2?.30:.435;
    function iceLine(x,y,X,Y,n){
      for(let j=0;j<n;j++){
        const u=j/n,r=mix(x,X,u),s=mix(y,Y,u);
        add(4,r*Math.cos(a)+s*Math.sin(a),s*Math.cos(a)-r*Math.sin(a),0,0);
      }
    }
    iceLine(0,0,0,len,65);
    for(const side of [-1,1]){
      iceLine(0,.35*len,side*.23*len,.56*len,18);
      iceLine(0,.59*len,side*.19*len,.77*len,20);
      iceLine(0,.74*len,side*.07*len,.82*len,10);
      iceLine(side*.07*len,.82*len,0,len,13);
      iceLine(0,.53*len,side*.038,.141,15);
    }
    add(4,len*Math.sin(a),len*Math.cos(a),0,1);
  }
  for(let i=0;i<2800;i++)add(4,TAU*rand(),signed(),rand(),i<770?2:3);
  add(4,0,0,0,4);

  // 5 · 天顶星盘与地面刻纹。所有线条均离散为粒子，不使用贴图或预渲染背景。
  const polar=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];
  function segment(p,q,n,type,tone,weight=1){
    for(let j=0;j<n;j++){
      const u=j/n;
      add(5,mix(p[0],q[0],u),mix(p[1],q[1],u),type,tone,weight);
    }
  }
  function circle(r,n,type,tone,weight){
    for(let i=0;i<n;i++)add(5,...polar(TAU*i/n,r),type,tone,weight);
  }
  for(const [r,tone,k] of [[.28,1,1],[.36,0,.7],[.73,0,.55],[1.51,1,.74],[1.58,0,.55],[2.18,0,.86],[2.38,1,.9],[2.45,1,.45],[2.68,0,.72]]){
    circle(r,Math.floor(640*r),0,tone,k);
  }
  for(let i=0;i<144;i++){
    const a=i*TAU/144;
    segment(polar(a,2.21),polar(a,2.24+(i%6===0?.112:.038)),12,0,1,.68);
  }
  for(let i=0;i<12;i++){
    const a=i*TAU/12, outer=i%2?1.68:2.16;
    for(const sign of [-1,1]){
      const s=a+sign*TAU/24;
      segment(polar(a,outer),polar(s,.63),149,0,0,1.1);
      segment(polar(a,outer-.18),polar(s,.56),131,0,1,.61);
      segment(polar(a,.33),polar(s,.99),81,0,0,.88);
      segment(polar(a,2.65),polar(s,2.39),74,0,0,.66);
      segment(polar(s,1.17),polar(s+sign*.051,1.32),22,0,1,.79);
      segment(polar(s+sign*.051,1.32),polar(s,1.47),22,0,1,.79);
    }
    segment(polar(a,.31),polar(a,outer),132,0,0,.63);
    add(5,...polar(a,2.65),0,1,6);
    add(5,...polar(a,outer),0,0,5);
    add(5,...polar(a+TAU/24,1.32),0,1,4);
  }
  for(let i=0;i<2250;i++)add(5,...polar(TAU*rand(),rand()*3.12),1,rand(),rand());
  for(const r of [.54,1.13,1.76,1.86,2.21,2.62,2.68,3.22]){
    circle(r,Math.floor(443*r),2,r>1.8&&r<2.67?1:0,.8);
  }
  for(let i=0;i<58;i++){
    const a=TAU*i/58, len=1.75+rand()*2.56;
    let p=polar(a,.25);
    for(let j=0;j<10;j++){
      const q=polar(a+.06*signed(),.25+len*(j+1)/10);
      segment(p,q,18,3,rand()*.4,rand()*.72+.23);
      if(j%3===1)segment(q,polar(a+signed()*.23,.48+len*(j+1)/10),21,3,0,.39);
      p=q;
    }
  }
  for(let i=0;i<1700;i++)add(5,TAU*rand(),rand(),4,fuzz(),rand());
  add(5,0,0,5);
  // 6 · 三簇菊花弹和漂雪。每一根尾迹沿同一条有重力的弹道回溯。
  for(let i=0;i<T.fireworks.length;i++)for(let j=0;j<92;j++){
    const a=j*2.39996+.024*signed(),z=signed(),speed=.66+.36*rand();
    for(let k=0;k<15;k++)add(6,i,a,k/15,z,speed);
  }
  for(let i=0;i<5400;i++)add(6,signed()*14,rand()*14,signed()*14,rand(),rand(),1);
  // 7 · 祝词的星芒，随最终合成中的文字一起呼吸。
  for(let i=0;i<180;i++)add(7,signed(),signed(),rand());
  add(7,0,0,1,1);
  const vertices=new Float32Array(data), pointCount=vertices.length/10;
  data.length=0;

  // 03 一个顶点着色器同时计算八类粒子，两次绘制共用同一时间和机位。
  const particleVS=`#version 300 es
  precision highp float;
  layout(location=0) in vec4 shape;
  layout(location=1) in vec4 detail;
  layout(location=2) in vec2 seed;
  uniform vec3 eye,right,up,forward;
  uniform float lens, t, uReflect, weaveU, wide, yaw, scan;
  uniform float fireworks[${T.fireworks.length}];
  out vec3 color;
  out vec3 sprite;
  const float PI=3.14159265, TAU=6.2831853;
  const float base=${baseY},height=${treeH},top=${crownY};
  const float dive=${T.dive.toFixed(4)},hit=${T.impact},start=${T.growStart};
  const float pre=${T.preGlow},peak=${T.peak.toFixed(4)},woven=${T.weaveEnd};
  const vec3 frost=vec3(.29,.79,1.), pearl=vec3(.82,.95,1.);
  const vec3 amber=vec3(1.,.49,.118), rose=vec3(1.,.287,.18);
  float sat(float x){return clamp(x,0.,1.);}
  float sq(float x){return x*x;}
  float spring(float age,float w,float z){
    float x=max(0.,age),k=w*sqrt(1.-z*z);
    return 1.-exp(-z*w*x)*(cos(k*x)+z*w/k*sin(k*x));
  }
  float glow(float age,float rate){return smoothstep(.0,.056,age)*exp(-rate*max(age,.0));}
  mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  vec3 radial(float a,float r,float y){return vec3(sin(a)*r,y,cos(a)*r);}
  float radius(float u){return .056+1.686*pow(max(.0,1.-u),.94);}
  float birth(float h){return t-mix(start,woven,h);}
  float waveGlow(float h){
    // 扫描中心在周期两端移到树体之外，重置相位时亮度与一阶导数都为零。
    return smoothstep(.0,.12,t-peak)*(1.-smoothstep(.0,.155,abs(h-scan)));
  }
  void main(){
    int kind=int(shape.x);
    vec3 s=shape.yzw;
    vec4 k=detail;
    float phase=TAU*seed.x, pulse=.5+.5*cos(phase+t*(1.7+seed.y*2.1));
    float jewel=pow(seed.y,5.);
    float d=max(0.,t-peak);
    float boom=glow(t-peak,5.4);
    vec3 p=vec3(0.),c=vec3(0.);
    float size=.022,alpha=1.,rays=0.,glass=0.,blur=0.;
    if(kind==0){
      float h=s.x,u=s.z,age=birth(h),b=spring(age,12.7,.68);
      float crest=sin(s.y*9.+h*13.+.65*t);
      float spread=(.51+.49*pow(u,.47))*k.y;
      float r=radius(h)*spread*(.18+.82*b)+k.w;
      float a=s.y+(1.-u)*.16+.045*sin(5.*u+t*.91+k.z*12.)+.37*(1.-b);
      float y=base+h*height+(.75-u*.85)*k.x*(.28+.72*b)+.05*crest;
      y=min(y,top-.18+.03*crest);
      p=radial(a,r,y);
      float front=.5+.5*cos(a-yaw);
      float sweep=waveGlow((y-base)/height);
      vec3 silk=mix(vec3(.026,.36,.80),vec3(.052,1.09,.77),k.z);
      silk=mix(silk,vec3(.30,.59,1.),.31*sq(1.-k.z));
      silk=mix(silk,pearl,.39*pow(u,4.)+.18*jewel);
      c=mix(silk,pearl,.81*glow(age,3.5)+sweep*.34);
      alpha=b*(1.-.38*smoothstep(.72,1.,h))*(.12+.88*front*front)*(.34+.85*jewel+.68*pow(pulse,6.));
      alpha*=.98+.94*sweep+2.9*glow(age,4.8)+.16*cos(PI*d);
      alpha*=(.38+.62*smoothstep(.0,.29,u))*(.48+.78*k.z+.28*sin(5.*u+3.*k.z+t*1.4));
      size=(.027+.037*jewel+.013*u)*(.24+.76*b)*(1.+.13*sweep);
      rays=smoothstep(.941,1.,seed.y)*pulse*1.9;
      size*=1.+.41*rays;
    }else if(kind==1){
      float tail=step(.5,s.z),core=step(1.5,s.z);
      float h=mix(s.x,weaveU-.075*s.x*s.x,tail);
      float age=birth(h),b=spring(age,24.,.76);
      float dist=max(.0,weaveU-h);
      float a=s.y*(h*TAU*3.46+.49)+.23+.08*sin(t*.86);
      float r=radius(h)+.056+.014*k.x+.009*k.y;
      p=radial(a,r,base+h*height+.014*k.x+.012*sin(85.*h+k.x));
      p+=vec3(k.y,k.z,k.x)*dist*1.31*tail;
      float front=.5+.5*cos(a-yaw);
      float on=smoothstep(start,start+.17,t)*(1.-smoothstep(woven-.09,peak+.21,t));
      float wake=exp(-dist*57.)*on;
      c=mix(vec3(1.,.32,.024),vec3(1.,.72,.19),seed.x);
      if(s.y<0.)c=mix(vec3(.44,.63,1.),pearl,seed.x);
      else c*=1.54;
      c=mix(c,vec3(1.),.37*wake);
      alpha=mix(b*(1.04+1.65*jewel+1.98*wake),on*(.22+.9*wake),tail);
      alpha*=(.086+.914*front*front)*(.86+.56*waveGlow(h));
      size=(.026+.022*jewel+.014*wake)*mix(b,spring(t-start,20.,.69),tail);
      rays=step(.96,seed.y);
      if(core>.5){size=.202*spring(t-start,18.,.68);alpha=on*4.9;rays=3.;}
    }else if(kind==2){
      float h=.181+.257*s.x,age=birth(h),b=spring(age,9.6,.71);
      float a=s.y+t*(.115+.053*s.x)+.93*s.x;
      float plane=.83+s.x*1.84+.19*t;
      float r=radius(h)*1.21+.24+.042*k.x;
      p=radial(a,r*b,base+h*height+.258*b*sin(a+plane));
      c=mix(amber,vec3(1.,.77,.35),seed.x);
      alpha=b*(.15+.70*sq(.5+.5*cos(a-yaw)))*(.48+.62*pulse);
      alpha*=1.+.9*waveGlow(h);
      size=(.014+.008*seed.x)*b;
      if(s.z>.5){
        size=(.069+.094*k.x)*b;
        alpha*=2.7+2.3*pulse;rays=4.1;
      }
    }else if(kind==3){
      float h=s.x,age=birth(h),b=spring(age,12.,.64);
      float a=s.y+.10*sin(1.35*t+h*28.);
      p=radial(a,(radius(h)*.95+.04)*b,base+h*height+.025*sin(t+phase));
      c=mix(amber,rose,k.x);
      alpha=b*smoothstep(-.32,.52,cos(a-yaw))*(.61+.34*pulse+.83*waveGlow(h)+glow(age,4.));
      glass=1.;size=s.z*(1.-.22*h)*2.82*b;
    }else if(kind==4){
      float preGlow=smoothstep(pre,peak,t);
      float birthC=spring(t-pre,6.2,.83);
      float b=spring(t-peak,14.5,.56);
      p=vec3(0.,top,0.);
      if(k.x<1.5){
        vec2 arm=rotate((1.-preGlow)*2.15+.086*sin(d*.78))*s.xy;
        arm*=mix(1.76,.76,preGlow)+.24*b;
        p.xy+=arm;
        p.z=.18*(1.-preGlow)*sin(phase+3.*t); p.xz=rotate(-yaw*smoothstep(7.15,8.0,t))*p.xz;
        c=mix(frost,vec3(1.,.72,.265),.24+.76*preGlow);
        alpha=birthC*(.09+.18*preGlow+.56*b+2.75*boom)*(.54+.65*seed.x);
        size=(.017+.014*seed.y)*birthC*(1.+.4*b);
        if(k.x>.5){size=.117*birthC;alpha*=2.;rays=2.5;}
      }else if(k.x<3.5){
        float ring=1.-step(2.5,k.x);
        float r=mix(.62+2.66*seed.x,2.44+.14*s.z,ring)*(1.-exp(-d*(1.92+ring)));
        float z=s.y*(1.-ring);
        p+=vec3(cos(s.x)*sqrt(1.-z*z),sin(s.x)*sqrt(1.-z*z),z)*r;
        p.y-=d*d*(.34+.28*s.z)*(1.-ring);
        c=mix(amber,pearl,seed.y*.54);
        float fade=mix(1.36+seed.y*1.51,.98,ring);
        alpha=spring(d,32.,.67)*(1.-smoothstep(.1,fade,d))*(.62+1.62*pulse);
        size=(.017+.039*s.z)*spring(d,23.,.62);
        rays=step(.951,seed.y);
      }else{
        alpha=.26*birthC+.59*b+10.*boom;
        size=.29*birthC+.37*boom;rays=2.8;c=vec3(1.,.74,.32);
      }
    }else if(kind==5){
      float radius0=length(s.xy);
      float collapse=smoothstep(dive,hit,t);
      float dt=t-hit;
      if(s.z<1.5){
        // 从上空看，xz 平面中正角度对应顺时针。
        vec2 uv=rotate(.197*t+collapse*1.06)*s.xy;
        float fall=smoothstep(dive,hit+.18*radius0,t);
        p.xz=uv*(1.-.97*fall);
        p.y=3.55*(1.-fall)+.055;
        float flare=glow(t-dive,3.);
        c=mix(frost,amber,k.x);
        alpha=(1.-smoothstep(.53,1.,fall))*(1.09+.81*pulse+flare*2.)*k.y;
        size=.018+.011*jewel;
        if(k.y>3.){size=.145;rays=2.5;alpha*=.73;}
        if(s.z>.5){
          p.y+=.46*sin(phase+t)*(1.-fall);
          size=.012+.049*jewel;alpha*=.8;
        }
      }else if(s.z<3.5){
        float age=t-dive-.195*radius0;
        float b=spring(age,10.,.74);
        p.xz=s.xy*(.16+.84*b);
        p.y=.012+.008*seed.y;
        c=mix(frost,amber,k.x);
        float pulse0=exp(-sq((dt-.10*radius0)*4.5));
        alpha=b*k.y*(.27+.73*pulse)*(.79+1.94*pulse0+.38*boom);
        size=(.019+.014*seed.y)*b;
        if(s.z>2.5)alpha*=.62;
      }else if(s.z<4.5){
        float b=spring(t-dive,10.,.72);
        float u=fract(s.y+.6*t);
        float span=.078+.19*sq(u)+.055*cos(3.*t+s.x);
        p=radial(s.x+t*3.,abs(k.x)*span,5.33*u);
        c=mix(frost,pearl,k.y);
        alpha=b*(1.-smoothstep(hit+.13,start+.55,t))*sq(sin(PI*u))*(.43+2.*jewel);
        size=(.021+.061*k.y)*b;
      }else{
        p.y=.03+3.55*(1.-collapse);
        c=vec3(.7,.92,1.);
        alpha=1.54*(1.-smoothstep(hit,start+.26,t))+7.7*glow(dt,4.);
        size=.40+.51*glow(dt,3.);rays=3.3;
      }
    }else if(kind==6){
      if(k.z<.5){
        int id=int(s.x);
        float age=t-fireworks[id],a=max(0.,age-s.z*.34);
        // 四声钟音依次落在左、右、左、右后景，按观察轴摆放烟花。
        vec3 center=id==0?vec3(-4.79,4.36,-3.2):id==1?vec3(4.98,4.66,-3.65):
                      id==2?vec3(-5.30,3.04,-3.08):vec3(5.48,3.68,-3.39);
        center.xz=rotate(-yaw)*center.xz;
        float r=(id==1?1.92:1.76)*k.y*(1.-exp(-2.57*a));
        p=center+vec3(cos(s.y)*sqrt(1.-k.x*k.x),sin(s.y)*sqrt(1.-k.x*k.x),k.x)*r;
        p.y-=.55*a*a;
        c=mix(amber,vec3(1.,.73,.36),seed.y);
        alpha=spring(a,27.,.76)*(1.-smoothstep(.28,1.19+.67*k.y,age))*(.55+.95*pulse);
        alpha*=s.z==0.?3.03:.58*(1.-s.z);
        size=(.034+.029*seed.y)*spring(a,35.,.66);
      }else{
        p=vec3(s.x+.28*sin(phase+t*.62),mod(s.y-t*(.076+.18*k.x),14.),s.z);
        size=.018+.068*jewel;
        c=mix(frost,vec3(1.,.71,.33),step(.73,k.y));
        alpha=(.152+.79*jewel)*(.33+.69*pulse)*smoothstep(.1,1.,p.y)*(1.-smoothstep(12.7,14.,p.y));
        rays=jewel*.79;
      }
    }else{
      float b=spring(t-11.75,4.9,.82);
      vec2 q=vec2(.0,-.709)+s.xy*vec2(.26,.009)*b;
      gl_Position=vec4(q,0.,1.);
      gl_PointSize=max(1.,(2.1+s.z*2.1+k.x*12.)*b);
      color=amber*b*(.12+.76*k.x)*pulse*(1.-abs(s.x))*max(0.,uReflect);
      sprite=vec3(2.*k.x,0.,0.);
      return;
    }
    // 对世界坐标做真实镜面变换。同一视锥下重投影，地表本身不再镜像。
    if(uReflect<.0){
      float h=p.y;
      p.y=-h;
      alpha*=.42*exp(-.31*max(h,.0))*smoothstep(.0,.15,h)*smoothstep(hit,start+.33,t);
      if(kind==5 || kind==6)alpha=0.;
      if(kind==1 || kind==4)alpha*=.63;
      size*=1.24;
    }
    if(kind<4){
      p.xz*=1.+.122*wide*(1.-smoothstep(.4,4.4,p.y));
    }
    p.x+=${treeX};
    vec3 v=p-eye;
    float z=dot(v,forward);
    vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
    gl_Position=vec4(screen,0.,z);
    float px=540.*lens*size/max(z,.08);
    float coc=(1.-wide)*max(0.,1.55-z)*21.;
    float diam=clamp(sqrt(px*px+coc*coc),1.15,196.);
    gl_PointSize=diam;
    float energy=pow(sat(px/diam),1.57);
    float exposure=mix(.60,1.,wide);
    if(kind==5||kind==6)exposure=1.;
    color=c*max(0.,alpha)*energy*smoothstep(.17,.77,z)*exposure;
    sprite=vec3(rays,glass,coc/diam);
    // 仅剔除已完全透明的顶点，时间与可见性没有离散开关。
    if(alpha<=0. || z<=.17 || size<=0.)gl_Position=vec4(3.,3.,0.,1.);
  }`;

  const particleFS=`#version 300 es
  precision highp float;
  in vec3 color;
  in vec3 sprite;
  out vec4 outColor;
  void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float rr=dot(q,q);
    if(rr>=1.)discard;
    float r=sqrt(rr);
    float ray=pow(max(0.,1.-min(abs(q.x),abs(q.y))*14.),3.)*(1.-r)*(1.-r);
    float f=exp(-rr*13.)+.135*exp(-rr*4.)+sprite.x*ray;
    vec3 light=color*f;
    if(sprite.y>.5){
      // 玻璃球内的折射星云、薄膜高光、轮廓和两个反射光源。
      vec2 p=q*1.32;
      float d=length(p);
      vec3 n=vec3(p,sqrt(max(.0,1.-d*d)));
      float body=.18+.48*max(.0,dot(n,vec3(-.44,-.61,.63)));
      float rim=1.38*exp(-abs(d-.91)*18.);
      float speck=pow(.5+.5*sin(32.*n.x+sin(n.y*11.)*3.+16.*n.z),9.);
      float spec=4.7*exp(-67.*dot(p+vec2(.35,.45),p+vec2(.35,.45)));
      spec+=2.4*exp(-97.*dot(p-vec2(.39,.54),p-vec2(.39,.54)));
      light=color*(body+rim+speck*.33)+mix(color,color.rrr,.81)*spec;
      light*=1.-smoothstep(.94,1.03,d);
    }
    light=mix(light,color*.132*(1.-smoothstep(.77,1.,r)),smoothstep(.41,.97,sprite.z));
    outColor=vec4(light*(1.-smoothstep(.89,1.,r)),1.);
  }`;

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
    uniform sampler2D scene,mirror,fine,soft,haze,flare,ink,opening;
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
    void main(){
      vec2 scale=vec2(1.777778,1.),q=(uv-center)*scale;
      vec2 sky=(uv-.5)*scale;
      vec3 bg=mix(vec3(.005,.015,.054),vec3(.025,.082,.155),exp(-2.75*dot(sky,sky)));
      float mist=noise(uv*vec2(5.,4.)+vec2(.03*t,.04*t));
      bg+=vec3(.012,.051,.076)*mist*exp(-2.45*length(q-vec2(0.,.35)));
      bg+=vec3(.016,.036,.067)*wide*exp(-abs(q.y-.098)*10.);
      // 冬夜星芒天空的分层雾带，保留原作蓝黑底色。
      vec2 cloud=sky*vec2(2.3,3.5)+vec2(.022*t,8.2);
      float nebula=0.,weight=.53;
      for(int j=0;j<5;j++){
        nebula+=weight*noise(cloud);
        cloud=mat2(.8,-.6,.6,.8)*cloud*2.07;
        weight*=.5;
      }
      float arc=sky.y-.125-.18*sin(sky.x*3.9+t*.078)-.31*(nebula-.47);
      bg+=vec3(.006,.167,.194)*pow(nebula,2.36)*exp(-abs(arc)*5.7);
      vec3 col=texture(scene,uv).rgb;
      // 由镜像机位真实重绘的半分辨率 HDR 层，再叠加水面细碎横向折射。
      float deep=max(0.,-q.y);
      float n=noise(uv*vec2(22.,550.)+.74*t)-.5;
      float m=noise(uv*vec2(59.,1045.)-t*.64)-.5;
      vec2 ref=uv+vec2((.009+.19*deep)*(n+.58*m),.0035*n);
      vec2 dx=vec2(.002+deep*.015,.00081);
      vec3 water=texture(mirror,ref).rgb*.38+
        (texture(mirror,ref+dx).rgb+texture(mirror,ref-dx).rgb)*.31;
      col+=water*vec3(.68,.83,1.)*(.78+.74*n);
      col+=texture(fine,uv).rgb*.58+texture(soft,uv).rgb*.66+texture(haze,uv).rgb*.95;
      col+=texture(flare,uv).rgb*vec3(.63,.72,.91)*(.24+1.49*flash+.83*impact);
      vec2 ray=(uv-star)*scale;
      col+=vec3(1.,.63,.255)*flash*(.64*exp(-length(ray)*5.5)+1.24*exp(-abs(ray.y)*127.-abs(ray.x)*2.85));
      col+=vec3(.27,.61,1.)*impact*.67*exp(-length(q)*3.65);
      vec3 fg=pow(1.-exp(-col*1.06),vec3(.688));
      vec3 rgb=bg+(1.-bg)*fg;
      vec4 word=texture(ink,uv+vec2(.0,.021*drift));
      rgb*=1.-fade*.91*(1.-smoothstep(.093,.188,uv.y))*exp(-5.*sky.x*sky.x);
      rgb=mix(rgb,word.rgb,word.a*fade);
      rgb+=(hash(gl_FragCoord.xy)-.5)*.0039;
      outColor=vec4(mix(rgb,texture(opening,uv).rgb,loopMix),1.);
    }`;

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
  const levels=[2,4,8].map(div=>[fbo(div),fbo(div)]);
  const streak=[fbo(4),fbo(4)];
  const opening=texture(W,H,gl.RGB8),ink=texture(W,H,gl.RGBA8);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,typeset());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  const bind=(unit,tex)=>{
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  };
  gl.useProgram(finalPass.p);
  ['scene','mirror','fine','soft','haze','flare','ink','opening'].forEach((key,i)=>{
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
    const impact=Math.exp(-4.85*Math.max(0,t-T.impact))*smooth(T.impact,T.impact+.062,t);
    gl.useProgram(particles.p);
    const P=particles.loc;
    for(const key of ['eye','right','up','forward'])gl.uniform3fv(P[key],cam[key]);
    gl.uniform1f(P.lens,cam.lens);gl.uniform1f(P.t,t);
    gl.uniform1f(P.yaw,cam.az);
    gl.uniform1f(P.weaveU,cam.grow);gl.uniform1f(P.wide,cam.brake);
    gl.uniform1f(P.scan,(d%T.sweep)/T.sweep*1.64-.27);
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
    [scene.tex,mirror.tex,...levels.map(pair=>pair[1].tex),flare.tex,ink,opening].forEach((tex,i)=>bind(i,tex));
    const F=finalPass.loc;
    gl.uniform2fv(F.center,project(cam,0));gl.uniform2fv(F.star,project(cam,crownY));
    gl.uniform1f(F.t,t);gl.uniform1f(F.wide,cam.brake);
    gl.uniform1f(F.flash,flash);gl.uniform1f(F.impact,impact);
    gl.uniform1f(F.fade,0);
    gl.uniform1f(F.drift,1-spring(t-11.55,4.65,.83));
    gl.uniform1f(F.loopMix,loop&&!recording?smooth(T.duration-T.loopBlend,T.duration,t):0);
    gl.drawArrays(gl.TRIANGLES,0,3);



  }

const loop=false, recording=true;return frame; } return startFilm();
}
