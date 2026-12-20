#version 300 es
precision highp float;
layout(location=0) in vec4 shape;
layout(location=1) in vec4 attr;
layout(location=2) in vec2 seed;
uniform vec3 eye,right,up,forward;
uniform float t,uReflect,lens,yaw,wide,focus;
uniform float fireworks[5];
uniform vec4 music;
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
uniform float trip;
vec3 route(float s,float y,float z){
  float a=max(s,0.)/2.59;
  return vec3(min(s,0.)+(2.59+z)*sin(a),y,(2.59+z)*cos(a));
}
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

  float lift=1.-exp(-4.8*d*d/(.17+d));
  float level=.12+(top-.12)*lift;
  vec3 red=vec3(1.,.018,.041),pine=vec3(.012,.56,.242),warm=vec3(1.,.83,.41);
  if(kind==0){
    vec3 q=s;
    if(k.x==1.){
      float phi=k.y-trip/k.z;
      q.xy+=vec2(cos(phi),sin(phi))*k.z;
    }
    p=route(trip+q.x,q.y,q.z);
    col=mix(vec3(1.,.263,.031),warm,seed.y);
    size=(.006+.006*br)*(1.+wide*2.);
    vol=(.231+.493*br+.28*glim)*(1.+music.y+.39*music.z);
    if(k.x==1.){size*=.64;vol*=.53;}
    if(k.x==3.&&mod(k.y,7.)<.1){
      size*=3.36;vol*=3.;rays=1.73;
      if(mod(k.y,21.)==0.)col=red;
    }
    if(k.x==5.){
      col=vec3(1.,.76,.328);size=.244+.19*wide;
      vol=1.55+1.91*music.z+1.69*beat(t-1.,3.);
      rays=2.52;
    }
  }else if(kind==1){
    float u=fract(h+t*(1.25+.28*k.y));
    float local=.273-u*mix(.64,2.12,smoothstep(.24,1.7,t));
    p=route(trip+local,.64+.81*u+.115*sin(u*9.+t*3.),0.);
    p+=vec3(s.y,s.z,k.x)*(.02+.33*u);
    col=mix(vec3(.48,.76,1.),warm,seed.y*.47);
    size=.012+.036*br+.04*u;
    vol=(.021+.17*br)*smoothstep(0.,.07,u)*sq(1.-u)*(.42+.57*glim+.63*music.z);
    if(k.w==3.){
      p=route(trip+.49+1.71*u,.364+(.025+.27*u)*s.z,(.025+.27*u)*s.y);
      col=warm;size=.011+.018*br;
      vol=(.026+.191*br)*sq(1.-u)*smoothstep(0.,.11,u);
    }
    if(k.w==4.){
      p=route(trip+.13-.81*u+.076*s.z,.054+(.06+.25*k.y)*sin(PI*u),(.168+.13*u*(1.+s.y))*sign(k.x));
      size=.008+.017*br;col=mix(gold,warm,seed.x);
      vol=(.28+.89*br)*sq(1.-u)*smoothstep(.0,.068,u)*(.31+2.*music.z+.88*music.y);
      streak=1.08;
    }

    float back=cos(max(.0,trip)/2.59-yaw);
    vol*=1.-.87*wide*(1.-smoothstep(-.97,-.22,back));
  }else if(kind==2||kind==3){
    float l=h;
    float v=exp(-sq((l-trip-.59)*1.87));
    p=route(l,s.y,s.z);
    if(kind==2){
      col=mix(gold,warm,seed.y);
      size=(.014+.012*br)*(1.+.59*wide);
      vol=(.25+.41*glim+.47*br)*(.69+2.3*v+.44*music.z);
      if(k.x==1.){vol*=.43;size*=.81;col=vec3(.99,.266,.067);}
      if(k.x==2.){vol*=3.2;size*=3.32;rays=1.72;col=mod(l,1.)>.47?red:ice;}
      vol*=mix(1.-smoothstep(4.48,5.91,t),smoothstep(-.09,1.54,trip-l+2.92)+.17+.23*smoothstep(4.,6.,t),smoothstep(-.07,.025,l));
      vol*=1.-smoothstep(8.,16.,abs(l-trip))*(1.-smoothstep(4.74,5.82,t));
    }else{
      p.xz+=vec2(.008*k.z);
      col=mix(ice,warm,step(1.5,k.x));
      if(k.x==1.)col=gold;
      size=.015+.022*br;
      vol=(.124+.39*glim+.39*br)*(.43+2.29*v+.54*music.x);
      vol*=smoothstep(-.14,.11,s.y)*(1.-smoothstep(.1,1.12,trip-l))*smoothstep(1.6,2.71,t);
      if(seed.x>.967){size*=2.81;rays=1.51;vol*=2.1;}
    }
  }else if(kind==4){
    float hh=k.y,th=k.x,rr=(1.-hh)*(.146+.15*k.z)*s.z*(.86+.14*cos(27.*hh));
    p=route(h,hh*s.z,s.y)+polar(th,rr,0.);
    col=mix(vec3(.015,.27,.204),ice,seed.y);
    size=.017+.048*br;
    vol=(.12+.46*glim+.34*br)*(1.-smoothstep(4.44,5.94,t));
    if(k.z>.913){col=seed.x>.25?gold:red;size*=1.34;vol*=2.07;rays=1.;}
    if(hh>.985){col=warm;rays=1.46;size*=1.56;}
  }else if(kind==5){
    // 十二点沿表盘上缘。镜头在第八秒脱离表盘，钟盘留在冰面。
    float rad=1.94,theta=3.70+PI-s.x;
    float clock=smoothstep(4.32,5.29,t);
    col=mix(gold,warm,seed.y);
    size=.018+.01*br;vol=.83+.49*glim;
    if(k.x==0.){
      rad+=s.z;theta-=s.y/1.94;
      size=.020+.012*br;
    }else if(k.x==1.){
      rad=2.284-s.z*(.083+.092*k.y);
      col=k.y>.5?warm:ice;
      vol*=.57;
    }else if(k.x==2.){
      rad=k.y==0.?2.33:k.y==1.?2.14:k.y==2.?1.74:k.y==3.?1.657:k.y==4.?1.51+.06*sin(s.x*24.):k.y==5.?.413:.36;
      rad+=.009*s.y;
      if(k.y==3.||k.y==5.)col=ice;
      vol*=.93;
    }else if(k.x==3.){
      float m=smoothstep(5.14,7.984,t);
      float phi=mix(3.76,.757,s.x)*(1.-m);
      theta=3.70+PI+phi;
      rad=.04+s.y*mix(1.58,1.094,s.x);
      float width=.015+.039*sin(PI*s.y)+.047*exp(-sq((s.y-.86)*23.));
      theta+=s.z*width/rad+.006*k.y;
      if(s.x>.5)col=warm;
      vol*=1.06;size=.021+.019*br;
    }else{
      rad=.033+1.52*s.y;
      theta+=.67*t;
      col=seed.y>.55?gold:ice;
      vol*=.16+.37*br;size*=1.45;
    }
    p=polar(theta,rad,.049+.042*k.x*.25);

    if(k.x==2.&&k.y==6.){
      float r2=.95+.491*cos(s.x*12.+.48*t);
      p=polar(theta,r2+.012*s.z,.064);
      vol*=.66;
    }
    float chase=pow(.5+.5*cos(theta-trip/2.59),18.);
    vol*=clock*(1.04+.58*music.x+.94*chase+.53*music.z)*(1.-.93*lift);
    vol*=1.-.39*charge;
    float tick=beat(mod(t+.003,.25),11.);
    vol*=1.+tick*(.36+1.17*chase)+1.6*exp(-sq((rad-2.1)*2.))*chase;
  }

  else if(kind==8||kind==9){
    float u=kind==9?1.:s.z;
    float rib=kind==9?0.:k.x;
    float extent=kind==9?k.x:k.y;
    float span=1.-.54*h;
    float theta=a+.65*(1.-u)+.097*rib*sin(PI*u);
    float skirt=cos(TAU*5.*h);
    float rr=(.086+1.82*pow(1.-h,.96))*extent*(.26+.77*pow(u,.76))*(1.+.087*skirt);
    float fold=.54*pow(1.-u,1.38)-.154*sin(PI*u)+.113*pow(u,5.)+.062*sin(5.*a+8.*h)+.12*abs(rib)*sin(PI*u);
    float yy=.486+h*4.24+span*fold;
    float S=grow(d-.088*h,9.73);
    p=polar(theta+spin+(1.-lift)*2.14,rr*(.54+.46*S),mix(.105,yy,lift)+.121*sin(S*PI));
    float front=.5+.5*cos(theta-angle);
    float density=(.051+.94*pow(front,2.9))*(1.-.42*h)*(.43+.57*u);
    float accent=.73+.54*music.x+.36*music.y+.41*qbeat+1.08*wave;
    if(kind==8){
      col=mix(vec3(.002,.118,.054),vec3(.015,.737,.46),u);
      col=mix(col,ice,.1*br+.107*glim);
      float frost=smoothstep(.69,1.,u)*smoothstep(.1,.94,k.z);
      col=mix(col,pearl,frost);
      vol=density*(.169+.55*br+.297*glim+.264*frost)*accent;
      size=.036+.048*br;
      if(k.z>1.){col=mix(pine,warm,pow(u,3.));size*=.72;vol*=1.58;}
      if(seed.x>.978){col=mix(red,warm,step(.32,k.z));vol*=3.;size*=1.73;rays=glim*1.78;}
    }else{
      float line=s.z;
      p.y-=.195*line*span*lift;
      col=warm;size=.013;vol=accent*(.032+.85*front*front);
      if(line>.99){
        size=.159*(1.-.33*h)*lift;
        mode=1.;extra=vec2(a,0.);
        col=mod(k.z,3.)<.5?vec3(1.,.51,.058):red;
        vol*=1.61;
      }
    }
    vol*=smoothstep(.02,.37,lift);
  }else if(kind==10){
    // 纤细双面金缎，翻到背面时透出红色。
    float theta=h*TAU*4.6+.74+spin+.018*s.y;
    float tilt=theta*2.46-.41*t;
    float w=k.x;
    float rr=.14+1.954*pow(1.-h,.94)+.074*w*cos(tilt)+.016*k.y;
    float yy=.57+4.09*h+.075*w*sin(tilt)+.011*s.z+.071*sin(theta*2.);
    p=polar(theta+(1.-lift)*2.14,rr*(.7+.3*lift),mix(.142,yy,lift));
    col=mix(red,vec3(1.,.486,.078),smoothstep(-.79,.31,cos(tilt)));
    if(abs(w)>.85)col=warm;
    size=.026+.032*br;
    float front=.5+.5*cos(theta-yaw);
    vol=(.067+.94*front*front)*(.307+.56*glim+.49*br)*(1.-.47*h)*(.96+.86*wave+.43*music.x);
    if(seed.x>.971){size*=2.27;vol*=2.31;col=warm;rays=1.72;}
    vol*=smoothstep(.03,.5,lift);
  }else if(kind==11){
    float sy=mod(s.y*9.-t*(.19+.28*k.y),9.);
    p=vec3(s.x+.21*sin(ph+t),sy,s.z+.11*cos(t*1.32+ph));
    size=.011+.06*br;
    col=mix(ice,vec3(1.,.72,.37),step(.76,k.y));
    vol=smoothstep(.02,.32,sy)*(1.-smoothstep(8.6,9.,sy))*(.067+.54*br)*(.48+.73*glim);
    rays=1.22*br;
    if(k.z==0.){mode=3.;orient=ph+t*.76;size*=1.24;vol*=.76;}
  }else if(kind==12){
    // 碎冰和轨旁星屑。
    float rr=.55+3.44*s.y;
    float ring=0.;
    for(int j=0;j<4;j++){
      float age=t-8.-2.*float(j);
      ring+=exp(-sq((rr-age*4.12)*4.04));
    }
    p=polar(s.x+.051*t,rr,.012+.024*seed.y);
    col=mix(ice,gold,step(.45,k.y));
    size=.016+.026*br+.012*ring;
    vol=(.046+.23*br+.122*glim+.84*ring)*smoothstep(4.27,5.62,t)*(1.-smoothstep(2.51,4.,rr));
  }else if(kind==14){
    float j=floor(h*12.);
    float u=fract(h*12.);
    float age=t-11.45-.048*mod(j,4.);
    float speed=1.-exp(-1.64*max(0.,age));
    float theta=j*TAU/12.+.1*u;
    float rr=(1.+3.18*speed)*(.84+.174*u)+.056*s.y;
    vec3 v=vec3(rr*cos(theta),2.44+rr*sin(theta),-3.41);
    if(k.z<.81){
      theta=u*TAU;
      rr=3.97*speed+.028*s.y+.09*mod(j,3.);
      v=vec3(rr*cos(theta),2.44+rr*sin(theta),-3.41);
    }
    p=v;p.xz=rot(-yaw)*p.xz;
    p.y-=sq(max(0.,age-1.53))*(.38+1.4*k.x);
    size=.024+.045*br;
    col=mix(gold,warm,seed.y);
    vol=grow(age,6.)*(1.-smoothstep(1.28,3.4,age))*(.18+.43*glim+.32*br)*(.7+.91*music.w);
  }

  else if(kind==17){
    float u=s.x;
    float angle0=trip/2.59+.166-u*2.77;
    float gate=smoothstep(4.02,4.94,t)*(1.-smoothstep(7.44,8.25,t));
    float trace=sin(u*PI);
    float rr=2.59-.43*smoothstep(0.,.25,u)+.061*s.y+.036*sin(32.*u);
    p=polar(angle0+.053*u*s.z,rr,.104+.28*exp(-u*14.)+.124*k.x*trace);
    col=mix(gold,warm,k.y);
    if(k.z==2.)col=ice;
    size=.016+.027*br;
    vol=gate*(.113+.47*glim+.47*br)*sq(1.-u)*smoothstep(-.065,.13,angle0)*(1.+.67*qbeat);
    rays=1.81*br;
    if(k.z==3.){
      float f=smoothstep(5.32,7.9,t);
      p=polar(angle0+.56*f,rr*(1.-f),.18+sin(f*PI)*(.24+.11*s.y));
      vol*=.54*(1.-smoothstep(.72,1.,f));
    }
  }else if(kind==18){
    float u=s.y;
    float rr=.16+.049*sin(s.x*6.)+.017*s.z+.29*exp(-7.*u);
    p=polar(s.x+.86*u+spin,rr,.056+u*1.28*lift);
    col=mix(vec3(.82,.173,.019),warm,k.x);
    size=.018+.021*br;
    vol=smoothstep(.27,.69,lift)*(.096+.154*glim+.25*br)*(.44+.56*cos(s.x-angle)*cos(s.x-angle));
  }else if(kind==19){
    float u=fract(h+t*(.73+.22*k.y));
    float age=t-2.54;
    float l=trip+.46+u*(1.68+.37*s.y);
    float a=s.z*1.74+t*1.6;
    float rr=.11+.53*u+.047*k.x;
    p=route(l,.398+rr*sin(a),rr*cos(a));
    col=mix(gold,warm,seed.x);
    size=.011+.018*br;
    vol=grow(age,9.)*(1.-smoothstep(4.25,5.02,t))*(.027+.34*br)*(1.-u)*smoothstep(.08,.49,u);
    rays=1.23*br;
  }
else if(kind==6){
    p=vec3(0.,level,0.);
    float b=grow(t-6.9,5.77),blast=grow(d,16.2);
    if(s.x<1.5){
      float inhale=1.-.32*smoothstep(7.54,7.965,t)*(1.-smoothstep(8.,8.13,t));
      float scale=(.767*b+.233*blast)*inhale;
      mode=s.x<.5?2.:0.;
      size=(s.x<.5?1.136:1.78)*scale;
      col=vec3(1.,.659,.203);
      vol=b*(.59+.32*blast+2.49*flash+1.87*echo+.34*music.y);
      if(s.x>.5){vol*=.059+.12*music.w;rays=2.76;}
    }else{
      float u=s.z;
      float f=smoothstep(6.78+.22*u,7.81+.16*u,t);
      p+=polar(a+f*2.8,(.57+2.26*u)*(1.-f),k.x*.039*(1.-f));
      size=.012+.026*br;
      vol=grow(t-6.75,6.)*(1.-smoothstep(.74,1.,f))*(.33+glim);
      col=mix(gold,ice,seed.y);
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
    p=vec3(0.,level,0.)+v;
    p.y-=age*age*(ring>.5?.05:.83+.69*s.z);
    size=(.018+.041*br)*grow(age,48.);
    float life=ring>.5?.92:1.35+1.68*seed.x;
    vol=grow(age,57.)*(.194+.61*smoothstep(.06,.39,age))*(1.-smoothstep(.12,life,age))*(.35+.96*glim);
    col=ring==2.?ice:mix(gold,vec3(1.,.86,.47),seed.y);
    if(ring>.5){size*=.71;vol*=1.31;}
    else{streak=3.33*exp(-age*2.7);orient=-s.x;rays=step(.97,seed.y);}

  }else if(kind==15){
    float age=t-8.75,rad=(1.-exp(-max(.0,age)*3.94))*(4.2+.32*k.x);
    p=polar(s.x,rad,top-1.36-.72*rad+.14*s.z);
    col=mix(ice,gold,seed.y);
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
    p=target+dir*dist;
    p.y-=(i==2?.94:.61)*u*u;
    p.xz=rot(-yaw)*p.xz;
    col=mix(gold,vec3(1.,.86,.46),seed.y);
    if(i==0||i==3)col=mix(ice,pearl,seed.y*.7);
    float b=grow(u,40.);
    size=b*(.032+.032*seed.y);
    vol=b*(1.-smoothstep(.39,1.42+.51*k.z,age))*(.69+.53*glim);
    vol*=s.z==0.?3.42:.69*(1.-s.z);
  }

  if(kind==0){vol*=1.-.84*wide*(1.-smoothstep(-.99,-.41,cos((trip+s.x)/2.59-yaw)));} if(uReflect<.0){
    float h0=max(p.y,0.);
    p.y=-p.y;
    vol*=.33*exp(-h0*.26)*smoothstep(.015,.22,h0)*(.41+.59*wide);
    if(kind==12||kind==11||kind==5)vol=0.;
    if(kind==6||kind==7)vol*=.39;
    size*=1.26;
  }
  vec3 v=p-eye;
  float z=dot(v,forward);
  vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
  gl_Position=vec4(screen,z-.04814,z);
  float px=540.*lens*size/max(.08,z);
  float coc=min(91.,abs(1.-focus/max(z,.07))*mix(5.,1.78,wide));
  if(kind==6||kind==13)coc=0.;
  float diam=clamp(sqrt(px*px+coc*coc),1.25,780.);
  float gain=pow(sat(px/diam),1.55);
  float elong=1.+streak;
  gl_PointSize=diam*elong;
  light=col*vol*gain*smoothstep(.047,.15,z);
  look=vec4(rays,mode,coc/diam,elong);
  if(mode!=1.)extra=vec2(orient,seed.y);
  if(z<=.044||vol<=.0||size<=.0)gl_Position=vec4(3.,3.,0.,1.);
}
