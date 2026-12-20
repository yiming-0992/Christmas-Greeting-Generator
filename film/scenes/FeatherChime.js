function FeatherChime(canvas){
const TIMELINE=Object.freeze({
  hit:1.0,growStart:2.5,preGlow:6.9,weaveEnd:7.9,peak:8.0,quiet:9.5,
  fireworks:[9.04,10.97,12.98],sweep:2.0,duration:15.0
});
function makeFilm(){
  const T=TIMELINE, W=1920,H=1080, TAU=Math.PI*2;
  const floorY=-2.36, baseY=-1.93, treeH=4.24, crownY=2.62, treeX=1.35;
  const $=q=>document.querySelector(q), clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,p)=>a+(b-a)*p;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function spring(age,w,z){
    const x=Math.max(0,age),k=w*Math.sqrt(1-z*z);
    return 1-Math.exp(-z*w*x)*(Math.cos(k*x)+z*w/k*Math.sin(k*x));
  }
  function pulse(age){const d=Math.max(0,age);return Math.sin(54*d)*Math.exp(-10*d);}
  function getCamera(t){
    const d=Math.max(0,t-T.peak),brake=1-Math.exp(-3.0*d);
    const hit=smooth(T.hit,T.growStart,t),u=clamp((t-T.growStart)/(T.peak-T.growStart));
    const grow=clamp((t-T.growStart)/(T.weaveEnd-T.growStart));
    const wave=baseY+treeH*grow;
    const beat=.82*pulse(t-T.hit)+pulse(d);
    // 摇臂从 0° 摆到 +55°，在极点减速，再回到 -35°。
    const az=(55*smooth(0,.465,u)-90*smooth(.465,1,u)+49*brake)*Math.PI/180;
    const bank=.07*Math.sin(TAU*u)+.009*pulse(t-T.hit)*(1-hit);
    const radius=9.2-2.10*smooth(-.18,1.78,t)-2.5*hit-2.87*smooth(0,1,u)+6.51*brake+.036*beat;
    const y=mix(-2.1+.39*hit+treeH*(.76*u+.24*smooth(0,1,u))-.83*smooth(.05,.98,u),-.65,brake)+.047*beat;
    const lookY=mix(mix(-1.37,baseY,hit)+wave-baseY,-.21,brake);
    const pitch=Math.atan2(lookY-y,radius);
    const fov=46+6*hit-12*smooth(0,1,u)+8*brake+.26*beat;
    const sn=Math.sin(az),cs=Math.cos(az),a=Math.sin(pitch),b=Math.cos(pitch);
    const right=[cs,0,-sn],up=[sn*a,b,cs*a],forward=[-sn*b,a,-cs*b];
    const eye=[treeX+sn*radius,y,cs*radius];
    const roll=(v,w,k)=>v.map((x,i)=>x*Math.cos(bank)+k*w[i]*Math.sin(bank));
    // 横向移轴产生 +1.35 的构图偏移，保持树脚、光核和倒影位于同一竖线。
    const lens=1/Math.tan(fov*Math.PI/360);
    const offset=0;
    return {eye,lookY,bank,fov,grow,brake,az,forward,radius,offset,
      right:roll(right,up,1),up:roll(up,right,-1),lens};
  }

  // 祝福只排版一次。透明纹理随时间淡入，录制和浏览器显示逐像素共用。
  function typeset(){const c=document.createElement("canvas");c.width=c.height=1;return c}

  // 每个粒子十个浮点数。相同种子可在单帧预览、成片和后续修订间复现轨迹。
  let state=122525;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sym=()=>2*rand()-1, fuzz=()=>rand()+rand()+rand()-1.5;
  const data=[];
  function add(kind,x,y,z,a=0,b=0,c=0,d=0){data.push(kind,x,y,z,a,b,c,d,rand(),rand());}
  const R=h=>.047+1.831*Math.pow(1-h,.945);
  const ringAngle=(i,j)=>i*.292+TAU*j/12;
  function vertex(i,j){
    const h=i/14,a=ringAngle(i,j),r=R(h);
    return [Math.sin(a)*r,baseY+h*treeH+.043*Math.cos(a*5+i*.51),Math.cos(a)*r];
  }
  function ridge(i,j,di,dj,style){
    const v=vertex(i,j),w=vertex(i+di,j+dj);
    const n=Math.ceil(87*Math.hypot(...v.map((x,l)=>x-w[l])));
    for(let k=0;k<n;k++){
      const u=k/n;
      add(0,...v.map((x,l)=>mix(x,w[l],u)),(i+di*u)/14,style,u,i);
    }
  }
  for(let i=0;i<14;i++){
    for(let j=0;j<12;j++){
      ridge(i,j,1,0,0);ridge(i,j,1,-1,1);ridge(i,j,0,1,2);
      add(0,...vertex(i,j),i/14,3,0,i);
    }
    // 羽轴及两侧向羽尖生长的羽枝。细羽错位铺排，保留三角棱脊之间的负空间。
    const h=i/14,n=21-i;
    for(let j=0;j<n;j++){
      const angle=TAU*(j+.11*sym())/n+i*2.39996;
      const tone=(i+2*j)%5<2?1:0;
      const scale=.915+.125*rand(),phase=TAU*rand();
      for(let m=0;m<66;m++)add(1,h,angle,m/66,0,tone,scale,phase);
      for(let rib=0;rib<19;rib++){
        const anchor=.03+.90*rib/19;
        for(const sign of [-1,1]){
          const length=Math.pow(Math.sin(Math.PI*anchor),.72)*(.85+.15*rand());
          for(let l=1;l<=6;l++){
            const u=(l+.36*sym())/6;
            add(1,h,angle,anchor+u*length*.142,sign*length*u,tone,scale,phase);
          }
        }
      }
    }
    // 10 层各四颗，顶部 4 层各三颗，共 52 个悬挂点。
    const count=i<10?4:3;
    for(let j=0;j<count;j++){
      const v=vertex(i,(j*12/count+[1,2,0,1,2,0,2,1,2,0,3,1,3,0][i])%12),drop=.086+.096*rand(),dia=.103+.069*rand();
      const shade=(i+Math.floor(i/2)+j)%2;
      for(let k=0;k<17;k++)add(3,...v,h,drop,shade,k/17);
      add(3,...v,h,drop,shade,-dia);
    }
  }
  for(const dir of [-1,1]){
    for(let i=0;i<4780;i++)add(2,(i+rand())/4780,dir,0,(i%3)-1,fuzz(),fuzz());
    for(let i=0;i<640;i++)add(2,rand(),dir,1,sym(),fuzz(),fuzz());
    add(2,0,dir,2);
  }
  // 日冕的两道交叉环，环上有细小亮节和轨迹粉尘。
  for(const sign of [-1,1])for(let i=0;i<1320;i++)add(4,TAU*i/1320,sign,fuzz(),0,i%220===0?1:0);
  for(let i=0;i<3000;i++)add(4,TAU*rand(),sym(),rand(),i<825?2:3);
  add(4,0,0,0,4);add(4,0,0,0,5);

  // 低机位可见的七弦光弧。次级细丝、流萤和泛音节点分别编码。
  for(let j=-3;j<=3;j++){
    for(let i=0;i<1610;i++)add(5,(i+rand())/805-1,j,0,fuzz(),fuzz(),i%230===115?1:0);
    for(let i=0;i<380;i++)add(5,sym(),j,1,sym(),fuzz(),0);
  }
  for(let i=0;i<3470;i++)add(5,rand(),TAU*(i%3)/3,2,fuzz(),fuzz(),rand());
  for(let i=0;i<2880;i++)add(5,TAU*rand(),rand(),3,fuzz(),rand());
  for(const r of [.48,1.14,1.76,1.82,2.06,2.36,2.46,2.89])
    for(let i=0;i<520*r;i++)add(5,TAU*i/(520*r),r,4,rand(),rand());
  for(let i=0;i<216;i++){
    const a=TAU*i/216;
    for(let j=0;j<12;j++)add(5,a,j/12,5,i%9===0?1:0);
    for(let j=0;j<25;j++)add(5,a,j/25,6,rand(),rand());
  }
  for(let i=0;i<1770;i++)add(5,TAU*rand(),rand(),7,fuzz(),rand());
  for(let i=0;i<T.fireworks.length;i++)for(let j=0;j<102;j++){
    const a=j*2.39996+.024*sym(),z=sym(),speed=.66+.36*rand();
    for(let k=0;k<16;k++)add(6,i,a,k/16,z,speed);
  }
  for(let i=0;i<5750;i++)add(6,sym()*14,rand()*14,sym()*14,rand(),rand(),1);
  for(let i=0;i<145;i++)add(7,sym(),sym(),rand());
  add(7,0,0,1,1);
  const vertices=new Float32Array(data),pointCount=vertices.length/10;
  data.length=0;

  // 03 一个顶点着色器同时计算八类粒子，两次绘制共用同一时间和机位。
  const particleVS=`#version 300 es
  precision highp float;
  layout(location=0) in vec4 shape;
  layout(location=1) in vec4 detail;
  layout(location=2) in vec2 seed;
  uniform vec3 eye,right,up,forward;
  uniform float offset,lens, t, uReflect, weaveU, wide, yaw, scan;
  uniform float fireworks[${T.fireworks.length}];
  out vec3 color;
  out vec3 sprite;
  const float PI=3.14159265, TAU=6.2831853;
  const float base=${baseY},height=${treeH},top=${crownY};
  const float floorPlane=${floorY},hit=${T.hit.toFixed(4)},start=${T.growStart};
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
  float radius(float u){return .047+1.831*pow(max(.0,1.-u),.945);}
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
    float spin=.095*(d-(1.-exp(-6.*d))/6.);
    float breathe=1.+.010*wide*sin(PI*d);
    float frontYaw=yaw-spin;
    if(kind==0){
      // 柱面三角网按边上的连续高度激活，外层棱角有独立的星光。
      float h=k.x, age=birth(h),b=spring(age,14.1,.72);
      p=s;
      p.xz=rotate((1.-b)*.23)*p.xz*b;
      p.y+=.014*sin(t*1.3+k.w*.68);
      float f=.5+.5*cos(atan(s.x,s.z)-frontYaw);
      float sweep=waveGlow(h);
      c=mix(vec3(.205,.947,1.),pearl,step(.5,k.y));
      alpha=b*(.081+.919*f*f)*(.58+.36*pulse+.39*jewel);
      alpha*=mix(.82,1.4,1.-step(.5,k.y))*(.87+1.37*sweep+1.62*glow(age,4.));
      size=(.018+.010*jewel)*b;
      if(k.y>2.5){size=.075*b;alpha*=1.7;rays=1.8;}
    }else if(kind==1){
      float h=s.x,u=s.z,v=k.x;
      float age=birth(h),b=spring(age,11.85,.69);
      float w=.5+.5*cos(k.w+1.52*t);
      float a=s.y+(.42-.41*u)+.16*sin(PI*u)+.17*(1.-b);
      float lengthScale=1.-.60*h;
      float r=radius(h)*(.37+.82*pow(u,.83))*k.z;
      // 羽轴先下垂再上翘，弯曲羽枝沿法向舒展，叶尖轻微离开骨架。
      r+=.063*v*lengthScale;
      float curl=.51*(1.-u)-.141*sin(PI*u)+.227*pow(u,4.);
      float y=base+h*height+lengthScale*(curl+.109*v+.087*(w-.5));
      a+=v*.066+.024*sin(t*1.26+k.w+2.7*u);
      p=radial(a,r*(.12+.88*b),y-.11*(1.-b));
      float f=.5+.5*cos(a-frontYaw),shaft=1.-step(.0001,abs(v));
      float sweep=waveGlow((y-base)/height);
      vec3 ice=mix(vec3(.015,.38,.76),vec3(.115,.94,.97),u);
      vec3 gold=mix(vec3(.85,.32,.065),vec3(1.,.76,.36),u);
      c=mix(ice,gold,k.y);
      c=mix(c,pearl,.33*shaft+.15*jewel+.31*sweep+.30*glow(age,4.));
      alpha=b*(.043+.957*f*f*f)*(.285+.56*jewel+.32*pow(pulse,4.)+.77*shaft);
      alpha*= (.61+.46*u)*(1.19+.54*w+.89*sweep+2.8*glow(age,5.));
      alpha*=1.-.53*smoothstep(.60,1.,h);
      size=(.027+.034*jewel+.005*shaft)*b*(1.+.15*sweep);
      rays=smoothstep(.971,1.,seed.y)*pulse*1.6;
      size*=1.+.43*rays;
    }else if(kind==2){
      float tail=step(.5,s.z),core=step(1.5,s.z);
      float h=mix(s.x,weaveU-.075*s.x*s.x,tail);
      float age=birth(h),b=spring(age,24.,.76);
      float dist=max(.0,weaveU-h);
      float a=s.y*(h*TAU*3.28+.55)+.29+.072*sin(t*.86);
      float r=radius(h)+.056+.014*k.x+.009*k.y;
      p=radial(a,r,base+h*height+.014*k.x+.012*sin(85.*h+k.x));
      p+=vec3(k.y,k.z,k.x)*dist*1.49*tail;
      float front=.5+.5*cos(a-frontYaw);
      float on=smoothstep(start,start+.17,t)*(1.-smoothstep(woven-.09,peak+.16,t));
      float wake=exp(-dist*57.)*on;
      c=mix(vec3(1.,.18,.083),vec3(1.,.55,.29),seed.x)*1.49;
      if(s.y<0.)c=mix(vec3(.69,.79,1.),vec3(1.,.955,.75),seed.x);
      c=mix(c,vec3(1.),.37*wake);
      alpha=mix(b*(.84+1.53*jewel+1.98*wake),on*(.22+.9*wake),tail);
      alpha*=(.086+.914*front*front)*(.86+.56*waveGlow(h));
      size=(.024+.022*jewel+.014*wake)*mix(b,spring(t-start,20.,.69),tail);
      rays=step(.96,seed.y);
      if(core>.5){size=.193*spring(t-start,18.,.68);alpha=on*4.9;rays=3.;}
    }else if(kind==3){
      float age=birth(k.x),b=spring(age,13.3,.648);
      float along=k.w<0.?1.:k.w;
      float a=atan(s.x,s.z);
      float f=smoothstep(-.33,.57,cos(a-frontYaw));
      p=s;p.xz*=b;
      p.y+=.014*sin(t*1.30+k.x*14.*.68)-along*k.y*b;
      p.x+=along*.016*sin(2.32*t+4.*a)*b;
      c=mix(vec3(1.,.30,.162),vec3(.58,.855,1.),k.z);
      alpha=f*b*(.74+.28*sin(TAU*2.*t+1.8*k.x)+.8*waveGlow(k.x));
      size=.012*b;
      if(k.w<0.){
        size=-k.w*2.28*b*(1.-.30*k.x)*(1.+.05*sin(TAU*2.*t+1.8*k.x));
        glass=1.;rays=.24+2.9*pow(pulse,5.);
      }else alpha*=.69;
    }else if(kind==4){
      float preGlow=smoothstep(pre,peak,t), birthC=spring(t-pre,6.2,.79);
      float b=spring(t-peak,15.5,.57);
      p=vec3(0.,top-height*(1.-weaveU),0.);
      if(k.x<1.){
        float a=s.x+t*.56*s.y;
        float r=(.391+.012*s.z)*mix(1.23,.81,preGlow)+.077*b;
        vec3 arc=vec3(r*cos(a),r*sin(a)*(.325+.077*cos(t*1.25)),r*sin(a)*.935);
        arc.xy=rotate(s.y*(.53+.17*sin(d*1.31))+.20*sin(d*.77))*arc.xy;
        arc.xz=rotate(-yaw)*arc.xz;
        p+=arc;
        c=mix(vec3(1.,.69,.24),vec3(.62,.87,1.),.5+.5*s.y);
        alpha=birthC*(.055+.235*preGlow+.47*b+1.35*boom)*(.52+.52*pulse);
        size=(.013+.011*jewel)*birthC*(1.+.18*b);
        if(k.y>.5){size=.076*birthC;rays=3.;alpha*=2.;}
      }else if(k.x<3.5){
        float ring=1.-step(2.5,k.x);
        float r=mix(.62+2.66*seed.x,2.44+.14*s.z,ring)*(1.-exp(-d*(1.92+ring)));
        float z=s.y*(1.-ring);
        vec3 burst=vec3(cos(s.x)*sqrt(1.-z*z),sin(s.x)*sqrt(1.-z*z),z)*r;
        burst.xz=rotate(-yaw)*burst.xz;
        p+=burst;
        p.y-=d*d*(.34+.28*s.z)*(1.-ring);
        c=mix(amber,pearl,seed.y*.54);
        float fade=mix(1.36+seed.y*1.51,.98,ring);
        alpha=spring(d,32.,.67)*(1.-smoothstep(.1,fade,d))*(.62+1.62*pulse);
        size=(.017+.039*s.z)*spring(d,23.,.62);
        rays=step(.951,seed.y);
      }else{
        c=vec3(1.,.833,.48);
        alpha=.56*birthC+2.82*b+9.5*boom;
        size=.286*birthC+.059*b+.34*boom;rays=2.8;
        if(k.x>4.5){rays=8.;size*=2.8;alpha*=.085;}
      }
    }else if(kind==5){
      float collapse=smoothstep(hit,start-.32,t);
      float age=t-hit, ringAge=t-hit-.29*s.x;
      if(s.z<1.5){
        // 横向琴弧。左右两侧先后收拢，泛音经由弦中点传给上升螺柱。
        float u=s.x,line=s.y, dust=s.z;
        float x=5.85*u, v=sin(PI*u);
        float vibrate=.24*glow(age,2.9)*sin(age*36.+abs(u)*8.);
        float y=1.04+.206*line*cos(2.42*u+.18*sin(t))+.43*sq(u)+.36*v;
        y+=.132*sin(5.9*u+1.29*t+line*.75)+vibrate;
        y+=k.x*mix(.025,.38,dust);
        vec2 xz=vec2(x,.35*line+1.5*sq(u)+.39*cos(4.*u+t)+.26*k.y*dust);
        p.xz=rotate(collapse*.94)*xz*(1.-.984*collapse);
        p.y=mix(y,.30+.14*k.x,collapse)+floorPlane;
        float front=exp(-sq((abs(u)-abs(.91-.79*t))/.093));
        c=mix(amber,vec3(1.,.86,.48),seed.y);
        alpha=(1.-smoothstep(.48,1.,collapse))*(1.-smoothstep(.68,1.,abs(u)));
        alpha*=(.72+.89*jewel+1.81*front)*mix(1.,.30,dust);
        size=.022+.018*jewel+.016*front+.027*dust*jewel;
        if(k.z>.5){size=.152;alpha*=1.71;rays=3.9;}
      }else if(s.z<2.5){
        float b=spring(age,7.4,.83), u=fract(s.x+.54*t);
        float theta=s.y+u*TAU*2.78-4.04*t;
        float r=.065+.42*pow(1.-u,1.2)+.027*k.x;
        p=radial(theta,r*b,floorPlane+.10+u*3.48*b+.02*k.y);
        c=mix(vec3(1.,.62,.185),pearl,u);
        alpha=b*(1.-smoothstep(start-.23,start+.77,t))*sin(PI*u)*(.55+.92*pulse);
        size=(.021+.046*jewel)*b;
      }else if(s.z<3.5){
        float u=s.y, b=spring(age,10.4,.78);
        float spread=.04+sq(u)*.37;
        p=radial(s.x+3.*t,spread*abs(k.x),floorPlane+.08+3.31*u*b);
        alpha=b*pow(1.-u,1.4)*(1.-smoothstep(start-.12,start+.82,t))*(.23+.75*jewel);
        c=mix(amber,pearl,k.y);size=(.02+.033*jewel)*b;
      }else{
        float a=s.x,r=s.y;
        if(s.z>4.5 && s.z<5.5)r=2.12+s.y*(.083+.11*k.x);
        if(s.z>5.5 && s.z<6.5)r=2.49+s.y*(.14+.32*sq(sin(6.*a+t*1.63))+.11*sin(28.*a-3.*t));
        if(s.z>6.5)r=.21+3.91*max(.0,age)+.033*k.x;
        float b=spring(age-.134*r,11.,.74);
        p=radial(a,r*b,floorPlane+.006+.01*seed.y);
        c=mix(frost,amber,step(1.8,r)*step(r,2.45));
        float wave=exp(-sq((age-.256*r)*5.1));
        size=(.016+.011*jewel)*b;
        alpha=b*(.24+.59*pulse)*(.78+2.6*wave);
        if(s.z>6.5){alpha*=3.4*(1.-smoothstep(.58,1.52,age));c=amber;size*=1.58;}
      }
    }else if(kind==6){
      if(k.z<.5){
        int id=int(s.x);
        float age=t-fireworks[id],a=max(0.,age-s.z*.34);
        vec3 center=id==0?vec3(4.63,4.48,-3.2):(id==1?vec3(5.04,2.96,-3.1):vec3(3.48,5.29,-3.8));
        float r=(id==1?1.27:1.61)*k.y*(1.-exp(-2.57*a));
        p=center+vec3(cos(s.y)*sqrt(1.-k.x*k.x),sin(s.y)*sqrt(1.-k.x*k.x),k.x)*r;
        p.xz=rotate(-yaw)*p.xz;
        p.y+=floorPlane-.55*a*a;
        c=id==1?mix(frost,pearl,seed.y*.75):mix(amber,vec3(1.,.73,.36),seed.y);
        alpha=spring(a,27.,.76)*(1.-smoothstep(.28,1.19+.67*k.y,age))*(.55+.95*pulse);
        alpha*=s.z==0.?2.93:.56*(1.-s.z);
        size=(.034+.027*seed.y)*spring(a,35.,.66);
      }else{
        p=vec3(s.x+.28*sin(phase+t*.62),mod(s.y-t*(.076+.18*k.x),14.),s.z);
        size=.018+.068*jewel;
        c=mix(frost,vec3(1.,.71,.33),step(.73,k.y));
        alpha=(.152+.79*jewel)*(.33+.69*pulse)*smoothstep(.1,1.,p.y)*(1.-smoothstep(12.7,14.,p.y));
        p.y+=floorPlane;rays=jewel*.79;
      }
    }else{
      float b=spring(t-${T.quiet},4.9,.82);
      vec2 q=vec2(-.578,.257)+s.xy*vec2(.134,.019)*b;
      gl_Position=vec4(q,0.,1.);
      gl_PointSize=max(1.,(2.1+s.z*2.1+k.x*29.)*b);
      color=amber*b*(.12+.65*k.x)*pulse*(1.-abs(s.x))*max(0.,uReflect);
      sprite=vec3(2.*k.x,0.,0.);return;
    }
    if(kind<4){
      p.xz=rotate(-spin)*p.xz*breathe;
    }

    // 对世界坐标做真实镜面变换。同一视锥下重投影，地表本身不再镜像。
    if(uReflect<.0){
      float h=p.y-floorPlane;
      p.y=floorPlane-h;
      alpha*=.42*exp(-.31*max(h,.0))*smoothstep(.0,.15,h);
      if(kind==6 || (kind==5 && s.z>3.5))alpha=0.;
      if(kind==2 || kind==4)alpha*=.63;
      size*=1.24;
    }
    p.x+=${treeX};
    vec3 v=p-eye;
    float z=dot(v,forward);
    vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
    gl_Position=vec4(screen.x+offset*z,screen.y,0.,z);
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

      // 菱形晶石反射面，投影切线和微棱高光。
      vec2 v=q*vec2(3.16,1.78);
      float d=abs(v.x)+abs(v.y);
      float rim=exp(-24.*abs(d-.90));
      float bevel=abs(v.x)+.38*abs(v.y+.27);
      float facet=.22+.41*step(v.x,.0)+.56*step(v.y,-.22)+.51*step(bevel,.38);
      float shine=4.1*exp(-dot(v+vec2(.1,.33),v+vec2(.1,.33))*15.);
      float mask=1.-smoothstep(.89,1.,d);
      light=(color*(facet+rim*1.47)+mix(color,color.rrr,.67)*shine)*mask;
      light+=color*(sprite.x*ray+.118*exp(-rr*5.2));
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
    return [.5+cam.offset*.5+.5625*k*dot(cam.right),.5+k*dot(cam.up)];
  }

  // 06 单帧渲染。预览、拖动与导出共用此函数，所有动画均从 t 求值。
  function frame(t){
    const cam=getCamera(t),d=Math.max(0,t-T.peak);
    const flash=Math.exp(-5.4*d)*smooth(T.peak,T.peak+.042,t);
    const impact=Math.exp(-4.85*Math.max(0,t-T.hit))*smooth(T.hit,T.hit+.062,t);
    gl.useProgram(particles.p);
    const P=particles.loc;
    for(const key of ['eye','right','up','forward'])gl.uniform3fv(P[key],cam[key]);
    gl.uniform1f(P.lens,cam.lens);gl.uniform1f(P.t,t);gl.uniform1f(P.offset,cam.offset);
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
    gl.uniform2fv(F.center,project(cam,floorY));gl.uniform2fv(F.star,project(cam,crownY));
    gl.uniform1f(F.t,t);gl.uniform1f(F.wide,cam.brake);
    gl.uniform1f(F.flash,flash);gl.uniform1f(F.impact,impact);
    gl.uniform1f(F.fade,0);
    gl.uniform1f(F.drift,1-spring(t-T.quiet,4.65,.83));
    gl.uniform1f(F.loopMix,0);
    gl.drawArrays(gl.TRIANGLES,0,3);



  }

return frame; } return makeFilm();
}
