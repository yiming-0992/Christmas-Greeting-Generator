#version 300 es
precision highp float;
layout(location=0) in vec4 shape;
layout(location=1) in vec4 attr;
layout(location=2) in vec2 seed;
uniform vec3 eye,right,up,forward;
uniform float t,uReflect,lens,yaw,wide,focus;
uniform float fireworks[5];
uniform vec4 music;
uniform vec3 fly[40];
flat out vec3 light;
flat out vec4 look;
flat out vec2 extra;
const float PI=3.14159265,TAU=6.28318531,top=4.94;
const vec3 ice=vec3(.27,.77,1.),jade=vec3(.037,.71,.53),gold=vec3(1.,.51,.119),pearl=vec3(.87,.97,1.);
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float grow(float age,float w){
  float a=w*max(0.,age);return 1.-exp(-.71*a)*(cos(.704*a)+1.0085*sin(.704*a));
}
float beat(float x,float w){return smoothstep(.0,.032,x)*exp(-max(.0,x)*w);}
vec3 polar(float a,float r,float y){return vec3(r*sin(a),y,r*cos(a));}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float radius(float h){return .078+1.785*pow(max(.0,1.-h),.919);}
float tier(float h){return .44+4.23*h;}
float sweep(float h,float age){return exp(-sq((age-(1.-h)*.51)*8.6))*smoothstep(0.,.055,age);}
void main(){
  int kind=int(shape.x);
  vec3 s=shape.yzw,p=vec3(0),col=ice;
  vec4 k=attr;
  float ph=seed.x*TAU,br=pow(seed.y,5.),glim=.5+.5*sin(ph+t*(1.5+seed.y*3.));
  float d=max(0.,t-8.),spin=.135*(d-.25*(1.-exp(-4.*d)));
  float angle=yaw-spin, a=s.y;
  float h=s.x, r=radius(h),y=tier(h);
  float vol=1.,size=.02,rays=0.,mode=0.,streak=0.,orient=0.;
  float breathe=1.+.07*music.z+.11*music.x*glim;
  float charge=smoothstep(6.9,7.94,t)*(1.-smoothstep(8.,8.25,t));
  float qbeat=beat(mod(t+.005,.25),14.)*(1.-smoothstep(6.25,6.55,t)+smoothstep(7.98,8.05,t))*(1.-smoothstep(14.,14.5,t));
  float flash=beat(t-8.,6.),echo=beat(t-14.,5.);
  float wave=sweep(h,t-8.)+sweep(1.-h,t-10.)+.93*sweep(h,t-12.)+.9*sweep(1.-h,t-14.);
  float view=mix(.69,1.,wide);
  float face=.5+.5*cos(a-angle);
  extra=vec2(0.);
  float lift=1.-exp(-4.7*d*d/(.162+d));
  float centerY=.68+lift*(top-.68);
  vec3 ruby=vec3(1.,.009,.046),honey=vec3(1.,.56,.12),warm=vec3(1.,.81,.42);
  if(kind<=3){
    float i=h*9., n=16.-i,leaf=kind<=1&&k.y==1.?1.:0.;
    float u=kind<=1?s.z:1.;
    float rib=kind<=1?k.x:0.;
    float age=t-k.w-.121*u;
    float b=grow(age,12.6);
    float turn=(1.-smoothstep(7.6,8.83,t))*sin(i*2.4)*.189;
    float theta=a+turn+(.6*(1.-b)+.332*(1.-u))+.029*sin(t*1.8+a+u);
    float w=pow(max(.0,sin(PI*u)),.77);
    theta+=rib*(3.34/n)*w;
    float span=1.-.45*h;
    float reach=kind<=1?k.z:kind==3?k.x:1.;
    float fullR=2.02*pow(1.-h,.84)+.054;
    float radius1=fullR*(.284+.716*u)*reach*(.06+.94*b)*(1.-.069*leaf);
    float fold=span*(.624*(1.-u)-.198*w+.126*abs(rib)*w+.11*pow(u,6.)-.112*leaf+.037*sin(t*1.9+a*2.));
    float level=mix(.23+.41*h,.45+4.16*h,lift);
    float off=fold*(.31+.69*lift)+.04*(1.-b);
    p=polar(theta,radius1,level+off);
    float front=.5+.5*cos(theta-angle);
    float lightSide=mix(1.,.045+.95*pow(front,3.6),wide);
    float rush=exp(-sq((u-fract(.65*t+.5*h))*6.));
    float accents=1.+wave*1.21+.44*qbeat+.68*music.w+1.99*beat(age,5.);
    float density=(1.-.38*h)*(.39+.61*u);
    if(kind==0){
      col=mix(vec3(.036,.001,.007),mix(ruby,vec3(1.,.031,.073),h),.31+.64*u);
      if(leaf>.5) col=mix(vec3(.002,.045,.026),vec3(.004,.37,.19),u);
      size=(.035+.053*br)*b;
      vol=b*lightSide*density*(.21+.43*br+.31*glim+.18*rush)*accents;
      if(seed.x>.97){col=warm;size*=1.29;rays=glim*1.5;}
    }else if(kind==1){
      col=mix(vec3(1.,.163,.018),honey,.37+.59*u);
      if(k.y==1.)col=mix(jade,warm,.56);
      if(k.y==2.)col=vec3(1.,.136,.051);
      vol=lightSide*density*b*accents*(.31+.49*glim+.34*br)*(k.y==2.?.54:1.);
      size=(.019+.022*br)*b;
      if(k.y!=2. && seed.x>.963){size*=2.33;rays=2.;}
    }else if(kind==2){
      float sc=s.z,sw=sin(PI*sc);
      float curve=TAU/n*sc;
      p=polar(a+turn+curve,fullR*(1.-.107*sw)*b,level+off-.235*sw*span);
      col=mix(honey,warm,.27+.63*glim);
      size=(.017+.013*br)*b;
      vol=b*lightSide*accents*(.35+.58*glim)*(.19+.81*lift);
      if(mod(floor(sc*128.),16.)==0.){size=.089*b*(1.-.42*h);rays=2.1;vol*=2.5;}
    }else{
      float line=s.z,drop=lift*b*span;
      float bob=.15*sin(t*2.8+a*4.)+.25*music.z;
      p.y-=drop*line*.173;
      p+=vec3(cos(a),0.,-sin(a))*drop*line*.15*bob;
      col=warm;
      vol=b*lightSide*accents*lift*(.46+.49*glim);
      size=.009;
      if(line>.99){mode=1.;size=.241*span*lift;extra=vec2(bob,h);vol*=1.36;}
    }

    // 俯瞰时，成组的萼片交错组成三重圣诞红。重拍将同一批点提到树形。
    if(kind<2){
      float pairID=floor(i*.5);
      float orient0=(a-i*.069)*n/12.+pairID*.262+mod(i,2.)*.2618;
      float theta0=orient0+.193*rib*w+.294*(1.-u)+.16*(1.-b)+.056*t;
      float len0=(2.12-.203*i)*(.296+.704*u)*(.13+.87*b);
      vec3 pose=polar(theta0,len0,p.y);
      p=mix(pose,p,lift);
      float dim=mod(i,2.)>.5?.44:1.;
      float mask=(.10+.9*smoothstep(.24,.83,u))*mix(.11,1.,smoothstep(.0,.61,u));
      float sparkle=exp(-sq((u-1.63*fract(.72*t-.08*i))*6.));
      float strobes=1.+.53*music.x+.64*music.y+2.1*beat(age,4.2)+sparkle;
      float glow=mask*b*dim*strobes*(.49+.51*glim);
      vec3 c0=mix(vec3(1.,.003,.046),vec3(1.,.023,.071),.53*(1.+cos(i*1.4)));
      if(kind==0){
        glow*=.22+.49*br;
        size=mix((.034+.049*br)*b,size,lift);
      }else{
        float rim=smoothstep(.97,1.,abs(rib));
        c0=mix(c0,warm,rim*.88+.19);
        glow*=.48+1.43*rim;
        size=mix((.012+.013*br+.008*rim)*b,size,lift);
      }
      if(k.y==1.)glow*=.084;
      vol=mix(glow,vol,lift);
      col=mix(c0,col,lift);
    }else if(kind==2){vol*=lift;}
    p.xz=rot(-spin)*p.xz;
    vol*=breathe*(1.-.63*charge)*(.81+.19*wide);
  }else if(kind==4 ||kind==14){
    bool huge=kind==14;
    float age=t-12.-.182*abs(s.x);
    float open=huge?grow(age,9.):1.;
    float flap=huge?.24+.23*cos(3.5*t):.18+.93*sin(t*10.21+.23*sin(t*6.))+.26*s.y;
    float scale=huge?5.53*open:.421+.077*cos(t*3.)+.076*beat(t-2.5,5.);
    vec3 v=vec3(s.x*cos(flap),s.y,-abs(s.x)*sin(flap))*scale;
    v.z+=.055*sin(s.x*7.+t*11.)*s.x*scale;
    if(huge){
      v.y*=.75;v.y+=2.43;v.z-=1.81;
      p=v;p.xz=rot(-yaw)*p.xz;
    }else{
      v.xy=rot(.26*sin(4.31*t))*v.xy;
      v.yz=rot(-1.14*smoothstep(2.88,4.11,t))*v.yz;
      p=fly[0]+v;
    }
    col=mix(vec3(1.,.147,.014),warm,.21+.67*k.w);
    if(k.x>1.5)col=warm;
    if(k.x==4.)col=vec3(1.,.99,.87);
    if(k.x<1.){col=mix(ruby,honey,k.w);}
    float f=k.x<1.?.163+k.x*.28:k.x==1.?.74:k.x==2.?.53:k.x==3.?1.:2.4;
    vol=f*(.56+.54*glim+.43*music.x+.47*music.y);
    if(huge){
      size=.032+.051*br;
      vol*=open*(1.-smoothstep(13.54+seed.x*.44,14.96,t))*(1.04+br)*smoothstep(.13,.49,abs(s.x));
      p+=vec3(seed.x-.5,seed.y,glim-.5)*sq(max(t-13.37,0.))*.51;
    }else{
      size=.0067+.008*br;
      vol*=(1.-smoothstep(3.58,4.18,t))*(1.+.74*beat(t-1.,6.));
    }
    rays=2.*step(.992,seed.y);
  }else if(kind==5){
    float tail=s.x;
    int j=int(38.*tail);
    p=mix(fly[j],fly[j+1],fract(38.*tail));
    p+=vec3(s.y,s.z,k.x)*(.058+.38*tail);
    p.x+=sign(k.y)*(.262-.13*tail);
    p.y-=tail*tail*.6;
    col=mix(honey,ruby,seed.x*.67);
    size=.011+.02*br;
    vol=(.126+.55*br)*sq(1.-tail)*(1.-smoothstep(3.49,4.42,t))*(.58+.64*glim)*(1.+1.31*beat(t-2.5,3.));
    rays=br*1.6;
  }else if(kind==6){
    p=vec3(0.,centerY,0.);
    float b=grow(t-6.9,6.5),blast=grow(d,14.);
    if(s.x<1.5){
      float scale=(.613*b+.387*blast)*(1.-.4*charge);
      mode=s.x<.5?2.:0.;
      size=(s.x<.5?1.11:1.81)*scale;
      col=vec3(1.,.652,.152);
      vol=b*(.66+.29*blast+2.*flash+1.97*echo+.34*music.y);
      if(s.x>.5){vol*=.05+.09*music.w;rays=2.65;}
    }else{
      float f=smoothstep(6.78+.22*s.z,7.8+.16*s.z,t);
      float rayLen=(.30+.33*s.z*s.z)*(1.+.14*cos(a*24.));
      vec2 dir=vec2(cos(a),sin(a));
      vec2 pos=dir*rayLen;
      vec3 ornament=pos.x*right+pos.y*up;
      p+=mix(polar(a+f*2.8,(.57+2.26*s.z)*(1.-f),.4*k.x*(1.-f)),ornament,lift);
      size=.01+.015*br;
      vol=grow(t-6.75,6.)*(1.-smoothstep(.74,1.,f)+.41*lift)*(.24+glim);
      col=mix(honey,warm,seed.y);
    }

  }else if(kind==7){
    float ring=k.x;
    float delay=ring<.5?.063*s.z:(ring-1.)*.084;
    float age=max(0.,d-delay);
    float rad=(2.2+7.45*k.y)*(1.-exp(-1.81*age));
    float z=s.y;
    if(ring>.5){
      rad=(1.84+ring*.97)*(1.-exp(-(4.47-.68*ring)*age))*(1.+s.y*.023);
      z=.10*k.z;
    }
    float plane=rad*sqrt(1.-z*z);
    vec3 v=vec3(cos(s.x)*plane,sin(s.x)*plane,z*rad);
    v.xz=rot(-yaw)*v.xz;
    p=vec3(0.,centerY,0.)+v;
    p.y-=age*age*(ring>.5?.05:.83+.69*s.z);
    size=(.018+.041*br)*grow(age,48.);
    float life=ring>.5?.92:1.35+1.68*seed.x;
    vol=grow(age,57.)*(.194+.61*smoothstep(.06,.39,age))*(1.-smoothstep(.12,life,age))*(.35+.96*glim);
    col=ring==2.?ruby:mix(gold,vec3(1.,.86,.47),seed.y);
    if(ring>.5){size*=.71;vol*=1.31;}
    else{streak=3.33*exp(-age*2.7);orient=-s.x;rays=step(.97,seed.y);}
  }else if(kind==8){
    float q=s.x,fire=1.+.263*q;
    float hit=beat(t-fire,4.);
    float az=s.y+(.21*t+q*.067+.59*smoothstep(fire,fire+.65,t))*cos(q*PI);
    float rho=s.z*(1.87-.063*q)*(.88+.12*grow(t-fire,14.));
    p=vec3(rho*cos(az),2.2+rho*sin(az),9.29-q*1.09+.029*k.z);
    col=mix(vec3(1.,.266,.036),warm,seed.y);
    if(k.x==4.||k.x==5.)col=ruby;
    size=.018+.027*br;
    vol=(.137+.31*glim+.37*br)*(.94+.43*music.y+1.83*hit)*(.52+.48*cos(q*2.));
    vol*=1.-smoothstep(2.5,3.36,t);
    if(k.x==2. && seed.x>.979){size=.11;vol*=3.1;rays=1.87;}
  }else if(kind==9){
    float age=max(0.,t-1.-s.y*.184),b=1.-exp(-age*2.29);
    float r1=.27+(2.73*s.z+.78)*b;
    p=vec3(cos(s.x)*r1,2.2+sin(s.x)*r1,9.5+3.5*k.x*b-age*2.8);
    vol=grow(age,29.)*(1.-smoothstep(.33,1.42,age))*(.103+.73*glim);
    size=.015+.025*br;
    col=mix(honey,warm,seed.y);streak=2.5*exp(-age*2.);orient=-s.x;
  }else if(kind==10){
    float sy=mod(s.y*13.-t*(.12+.29*k.y),13.);
    p=vec3(s.x+.32*sin(ph+.79*t),sy,s.z);
    size=.014+.061*br;
    vol=smoothstep(.02,.8,sy)*(1.-smoothstep(12.4,13.,sy))*(.073+.48*br)*(.41+.77*glim);
    col=mix(vec3(.93,.67,.47),vec3(.51,.68,1.),step(.61,k.y));rays=br;
    if(k.z==0.){col=honey;vol*=1.74;size*=1.4;}
  }else if(kind==11){
    float rad=1.+2.74*s.y;
    if(s.z<6.)rad=1.99+.17*s.z+.019*k.x+.15*sin(12.*s.x)*mod(s.z,2.);
    float energy=0.;
    for(int i=0;i<4;i++){
      float age=t-(i==0?3.5:i==1?8.:i==2?12.:14.);
      energy+=exp(-sq((rad-age*3.95)*4.1));
    }
    p=polar(s.x+.058*t,rad,.012+.031*seed.y);
    col=mix(ruby,warm,step(.39,k.y));
    size=.015+.029*br+.009*energy;
    vol=grow(t-3.53-.39*rad,7.)*(.41+.59*wide)*(.048+.144*glim+.36*br+.91*energy);
    if(s.z==10.){mode=3.;size*=1.87;orient=ph;}
  }else if(kind==12){
    float age=t-2.39-.31*s.z;
    float rot1=s.x+.47*t;
    float dist=(.08+.96*s.y+.152*cos(s.x*9.))*grow(age,6.);
    p=polar(rot1,dist,.3+.27*(1.-s.y)+k.x*.04+.04*cos(s.x*18.));
    p.y+=lift*(.31+3.68*s.z);
    p.xz*=1.-.72*lift;
    col=mix(honey,ruby,step(.67,s.z));
    size=.016+.024*br;
    vol=grow(age,7.1)*(.21+.7*glim+.36*br)*(1.-.91*lift)*(.83+1.33*beat(t-4.,3.))*(1.-.884*smoothstep(4.06,5.3,t))*(1.-.83*charge);
    rays=1.37*br;

  }else if(kind==17){
    // 内层由悬垂的丝绒光点填满，分区沿旋臂点亮。
    float f=fract(a*19./TAU+2.*h);
    float rr=(.112+1.91*pow(1.-h,.84))*(.63+.29*s.z+.05*cos(f*TAU));
    float theta=a+.62*h+spin;
    p=polar(theta,rr*(.86+.14*lift),.53+h*4.12*lift);
    float front=.5+.5*cos(theta-yaw);
    float hit=exp(-sq((fract(h*3.+a/TAU-t*.42)-.5)*13.));
    col=mix(vec3(.004,.072,.044),vec3(.004,.68,.31),s.z);
    if(k.z>.84)col=mix(ruby,warm,br);
    if(k.z>.968)col=honey;
    size=.023+.047*br;
    vol=lift*(.065+.94*front*front)*(.11+.32*glim+.32*br)*(.82+wave+hit+.49*music.y);
    if(k.z>.974){vol*=2.62;size*=1.81;rays=2.*glim;}

  }else if(kind==18){
    // 流光藏在花蕊里面，沿十二道弧线汇入星心。
    float age=t-4.46-.125*mod(s.x,4.);
    float z=1.-smoothstep(7.12,7.96,t);
    float u=fract(age*.68+s.y*.68);
    float r1=(.039+.53*(1.-u)+.025*k.x)*z;
    p=polar(s.x*PI/6.+2.5*u+t*1.09,r1,.66+.033*s.z);
    col=mix(honey,ruby,.58*s.y);
    size=.012+.026*br;
    vol=grow(age,7.)*sq(1.-s.y)*(.32+.94*glim)*sin(PI*u)*z*(1.+.72*music.x);
    rays=br*1.7;
  }else if(kind==15){
    float age=t-8.75,rad=(1.-exp(-max(.0,age)*3.94))*(4.2+.32*k.x);
    p=polar(s.x,rad,top-1.36-.72*rad+.14*s.z);
    col=mix(ruby,gold,seed.y);
    size=.019+.03*br;
    vol=grow(age,35.)*(1.-smoothstep(.18,1.07,age))*(.42+.97*glim);
  }else if(kind==16){
    float age=t-14.,rad=(1.-exp(-max(.0,age)*3.44))*(.33+s.y*2.);
    p=polar(s.x,rad,top+rad*k.y-age*age*2.);
    size=.014+.028*br;
    col=mix(gold,pearl,seed.x);
    vol=grow(age,27.)*(1.-smoothstep(.14,1.,age))*(.28+.78*glim);
  }else{
    int i=int(s.x);
    float age=t-fireworks[i];
    vec3 target=i==0?vec3(-5.36,4.38,-3.):i==1?vec3(5.30,4.61,-3.4):
      i==2?vec3(-5.16,3.04,-3.2):i==3?vec3(5.09,3.45,-3.12):vec3(-4.66,5.22,-3.77);
    float u=max(0.,age-s.z*(i==2?.56:.345));
    float dist=(i>=3?2.04:1.69)*k.y*(1.-exp(-2.88*u));
    vec3 dir=vec3(cos(a)*sqrt(1.-k.x*k.x),sin(a)*sqrt(1.-k.x*k.x),k.x);
    dist*=.94+.21*cos(7.*a); p=target+dir*dist;
    p.y-=(i==2?.94:.61)*u*u;
    p.xz=rot(-yaw)*p.xz;
    col=mix(gold,vec3(1.,.86,.46),seed.y);
    if(i==1||i==4)col=mix(ruby,vec3(1.,.68,.36),seed.y*.69);
    float b=grow(u,40.);
    size=b*(.032+.032*seed.y);
    vol=b*(1.-smoothstep(.39,1.42+.51*k.z,age))*(.69+.53*glim);
    vol*=s.z==0.?3.42:.69*(1.-s.z);
  }
  if(uReflect<.0){
    float h0=max(p.y,0.);
    p.y=-p.y;
    vol*=.33*exp(-h0*.26)*smoothstep(.015,.22,h0)*smoothstep(3.,3.57,t)*(.22+.78*wide);
    if(kind==8 || kind==14 || kind==10 || kind==11 || kind==9)vol=0.;
    if(kind==6||kind==7)vol*=.39;
    size*=1.26;
  }
  vec3 v=p-eye;
  float z=dot(v,forward);
  vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
  gl_Position=vec4(screen,0.,z);
  float px=540.*lens*size/max(.08,z);
  float coc=min(91.,abs(1.-focus/max(z,.07))*mix(8.,2.,wide));
  if(kind==6||kind==13)coc=0.;
  float diam=clamp(sqrt(px*px+coc*coc),1.25,780.);
  float gain=pow(sat(px/diam),1.55);
  float elong=1.+streak;
  gl_PointSize=diam*elong;
  light=col*vol*gain*smoothstep(.09,.35,z);
  look=vec4(rays,mode,coc/diam,elong);
  if(mode!=1.)extra=vec2(orient,seed.y);
  if(z<=.09||vol<=.0||size<=.0)gl_Position=vec4(3.,3.,0.,1.);
}
