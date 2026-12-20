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
uniform vec3 path[40],wings[40],lifts[40],gate[9],facing[9];
uniform float cue[9];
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

  vec3 pink=vec3(1.,.049,.174),warm=vec3(1.,.787,.395),lilac=vec3(.494,.233,1.);
  float flightEnd=smoothstep(7.77,8.105,t);
  float attach=1.-exp(-3.53*d*d/(.063+d));
  if(kind<=5||kind==8){
    int index=int(h);
    float height=h/9.;
    float hit=cue[index],age=t-hit;
    float run=beat(age,3.6);
    float gather=smoothstep(6.53+.052*h,7.72,t);
    // 近处环先倾斜，远处环后来赶上，每一圈始终保留本来的星形镶边。
    float lag=.048*(8.-h);
    float local=max(0.,d+.024-lag);
    float seal=1.-exp(-5.88*local*local/(.238+local));
    float opening=grow(d-.034*h,9.);
    vec3 axis=facing[index],vx=normalize(cross(axis,vec3(0,1,0))),vy=normalize(cross(vx,axis));
    float inclination=.22*sin(1.94*h+t*.72);
    vy=normalize(vy+axis*inclination);
    vec3 v0=vec3(1,0,0);
    float fold=1.571*seal+.17*gather*(1.-seal);
    vec3 v1=vec3(0.,cos(fold),sin(fold));
    vx=normalize(mix(vx,v0,gather));
    vy=normalize(mix(vy,v1,gather));
    float theta=a+(.14+.063*mod(h,3.))*t*(1.-2.*mod(h,2.))+.34*h;
    theta+=.42*smoothstep(-.02,.53,age)+seal*1.58;

    theta+=.194*sin(1.36*t+2.01*h)*(1.-seal);
    float period=a*k.y;
    float scallop=cos(period);
    float sizeFactor=1.-.49*height;
    float gateR=1.29+.114*sin(h*3.17)+.11*run;
    vec3 center=gate[index];
    float dist=mix(10.43,1.87,height);
    vec3 queue=vec3(dist*.049+.172*sin(h*1.53),4.94-.209*dist+.155*cos(h*1.53),dist);
    center=mix(center,queue,gather);
    center=mix(center,vec3(0.,.49+height*4.25,0.),seal);
    float radius0=mix(gateR,(2.33+dist)*(.127+.299*height),gather);
    float treeR=1.98*pow(1.-height,.92)+.052;
    float base=mix(radius0,treeR,seal);
    float rim=s.z;
    float yOff=(.064*cos(period)+.031*sin(3.*theta+t))*sizeFactor*seal;
    float depth=k.z;

    if(kind==0){
      if(index%3==1&&k.x>=4.)rim+=.104*cos(period);
      if(index%3==2&&k.x>=3.)rim+=.082*sin(period*.5)*sin(3.*a+.43*t);
    }
    float chase=pow(.5+.5*cos(a-2.93*t),9.);
    float side=.5+.5*cos(theta-1.570796+yaw);
    float front=mix(1.,.103+.897*pow(side,2.),seal);
    vec3 hue=index%3==0?gold:index%3==1?vec3(.061,.66,1.):vec3(1.,.127,.289);
    vec3 alt=index%3==0?pink:index%3==1?lilac:gold;
    float pulse0=1.+.52*music.x+.47*music.y+.18*music.z;
    float emerge=.39+.61*smoothstep(hit-1.79,hit-.23,t);
    float lighting=(.87+.54*glim+.45*br+.79*chase)*pulse0;
    lighting*=front*emerge*(1.+2.48*run)*mix(1.,.89-.44*height,seal);
    if(kind==0){
      col=mix(hue,warm,.18+.42*seed.y);
      if(k.x==5.||k.x==7.)col=alt;
      if(k.x==1.||k.x==2.)col=warm;
      vol=lighting*(.287+.296*br);
      size=(.016+.018*br)*mix(1.,.92,seal);
      if(seed.x>.973){rays=1.64;vol*=1.94;size*=1.85;}
    }else if(kind==1){
      depth*=.18;
      col=mix(hue,alt,k.w);
      size=.016+.046*br;
      vol=lighting*(.034+.206*br+.088*glim);
      rays=br;
    }else if(kind==2){
      depth=.0;
      col=mix(warm,pearl,.52*seed.y);
      size=.014+.01*br;
      vol=lighting*(.392+.36*br);
      if(k.x>.5){
        col=k.x==1.?warm:hue;
        size=(k.x==1.?.217:.091)*mix(1.,sizeFactor,seal);
        vol*=k.x==1.?2.6:1.76;rays=2.54;
      }
    }else if(kind==3){
      float u=max(0.,age-.12*s.z);
      float expansion=1.-exp(-u*3.8);
      rim=.91+expansion*(.25+1.49*s.z);
      depth=expansion*(k.z-.65)*1.72;
      size=.016+.046*br;
      col=mix(hue,pearl,.78*seed.y);
      vol=grow(u,38.)*(1.-smoothstep(.089,.76,u))*(.21+.57*glim+.4*br);
      streak=1.64*exp(-u*4.);orient=-a;
    }else if(kind==4||kind==5){
      float u=s.z;
      theta+=.76*(1.-u)+.041*sin(period+4.*u+t);
      float q=.5+.5*cos(period+2.6*u);
      rim=.327+.69*pow(u,.82)+.008*k.x;
      depth=.021*k.z;
      yOff+=sizeFactor*(.654*pow(1.-u,1.33)-.157*sin(PI*u)+.206*q*sin(PI*u)+.034*cos(3.*theta+t));
      float hueMix=sin(3.*theta+.69*t+u*5.+h)*.5+.5;
      col=mix(vec3(.026,.317,.896),vec3(.004,.829,.642),hueMix);
      col=mix(col,lilac,.434*(1.-q));
      col=mix(col,mix(warm,hue,.75),.46*pow(q,4.));
      float altWave=sweep(1.-height,t-8.09)+sweep(height,t-10.)+sweep(1.-height,t-12.)+sweep(height,t-14.);
      vol=lighting*(.167+.392*br+.25*glim+.16*q)*(.22+.78*u)*(.78+1.05*altWave);
      size=.032+.042*br;
      if(kind==5){
        theta=TAU*floor((a/TAU)*k.y*3.)/(k.y*3.)+.76*(1.-u)+.34*h+(.14+.063*mod(h,3.))*t*(1.-2.*mod(h,2.))+2.;
        col=mix(hue,pearl,.72*u);
        vol*=1.53;size*=.81;
      }
      if(seed.x>.975){col=warm;size*=1.66;vol*=2.14;rays=glim*2.;}
      vol*=smoothstep(.14,.69,seal);
    }else{
      rim=.977;
      depth=0.;
      yOff-=s.z*(.16+.191*(.5+.5*sin(k.w*5.)))*sizeFactor*seal;
      col=warm;size=.013;vol=lighting*.41*seal;
      if(s.z>.99){
        col=mix(pink,warm,mod(k.w,2.));mode=3.;size=.183*sizeFactor*seal;
        vol*=3.31;orient=.146*sin(t*2.6+k.w);
      }
    }
    vol*=1.+1.45*gather*(1.-seal);
    p=center+(vx*cos(theta)+vy*sin(theta))*(rim*base)+cross(vx,vy)*depth;
    p.y+=yOff;

    if(kind==3&&seed.x>.51){
      float tau=age-.12*s.z;
      float blend0=smoothstep(.0,.57,tau);
      vec3 q=path[1]+wings[1]*cos(theta+1.8*blend0)*.68+lifts[1]*sin(theta+1.8*blend0)*.53;
      p=mix(p,q,blend0)+vec3(k.z,k.w,k.x)*.056*blend0;
      vol*=.58;
      size*=.76;
    }
    if(kind==4||kind==5)vol*=.44+.56*seal;
    vol*=1.-.21*charge;
  }

  else if(kind==9){
    float u=(s.z==1.?s.y:0.);
    float f=38.94*u;
    int j=int(f);
    vec3 at=mix(path[j],path[j+1],fract(f));
    vec3 port=mix(wings[j],wings[j+1],fract(f));
    vec3 high=mix(lifts[j],lifts[j+1],fract(f));
    vec3 aft=cross(port,high);
    if(s.z<.5){
      p=at+port*h*s.y*.465+high*(.01+.079*s.y)+aft*(.962*s.y-.622);
      col=warm;size=.005+.011*br;
      vol=(.09+.38*glim)*(.52+br);
    }else{
      p=at+port*h*.465+high*.083+aft*.34;
      p+=vec3(k.x,k.y,k.z)*(.01+.145*u);
      float alpha=sq(1.-u);
      col=mix(vec3(1.,.39,.066),warm,.18+.76*seed.y);
      if(seed.x>.84)col=pink;
      size=.011+.023*br;
      vol=(.051+.191*br)*alpha*(.58+.44*glim+.43*music.z);
      rays=2.*step(.985,seed.y);
      if(s.z>1.5){size=.116;vol=1.92;rays=2.23;}
    }
    vol*=1.-flightEnd;
  }else if(kind==10){
    p=s+vec3(sin(t*.52+ph)*.13,-.184*t,.17*cos(t*.4+ph));
    col=mix(vec3(.28,.528,1.),vec3(1.,.641,.35),step(.63,k.y));
    size=(.018+.054*br);
    vol=(.068+.54*br+.19*music.y)*(.38+.62*glim);
    rays=br*1.64;
    if(k.z==1.){streak=3.*(1.-smoothstep(6.33,7.66,t));orient=-atan(s.y-4.,s.x+.0001);}
    vol*=mix(1.,smoothstep(.1,.63,p.y),wide);
  }else if(kind==11){
    float rad=.42+3.3*s.y;
    if(k.z<4.)rad=1.77+.23*k.z+.023*s.z;
    p=polar(s.x+.09*t,rad,.022+.03*seed.y);
    float edge=exp(-sq(5.*(rad-4.7*d)))+exp(-sq(5.*(rad-4.7*(d-4.))));
    col=mix(ice,gold,step(.66,k.y));
    size=.018+.032*br;
    vol=wide*(.076+.161*glim+.38*br+.77*edge)*(1.-smoothstep(2.12,3.73,rad));
  }else if(kind==12){
    float theta=h*TAU*4.29+.276*t+.045*k.x;
    float r=(.109+1.944*pow(1.-h,.857))*(1.+.029*s.z);
    p=polar(theta,r,.494+4.174*h+.112*k.y+.056*cos(4.*theta));
    col=mix(warm,gold,seed.y);
    size=.025+.041*br;
    float front=.5+.5*cos(theta-yaw);
    vol=smoothstep(.53,.91,wide)*(.03+.97*front*front)*(.139+.43*glim+.39*br)*(.76+.71*wave+.37*music.x);
    if(k.z>.977){size*=2.17;vol*=2.36;rays=2.;}
  }else if(kind==14){
    float arrival=11.44+.058*(h+1.);
    float isPlane=k.w;
    float u=s.y;
    float age=t-arrival;
    float lag=0.;
    if(isPlane>.5){lag=.079*s.y;u=smoothstep(.0,1.79,age-lag);}
    float theta=(1.-u)*PI;
    float a=sin(theta),b=cos(theta);
    vec3 v=vec3(h*5.68*a*a*a,3.11+.198*(13.*b-5.*cos(2.*theta)-2.*cos(3.*theta)-cos(4.*theta)),-2.81);
    v.xy+=vec2(s.z,k.x)*.072;
    v.z+=k.y*.23;
    if(isPlane>.5){
      float dx=17.04*h*a*a*b;
      float dy=.193*(-13.*a+10.*sin(2.*theta)+6.*sin(3.*theta)+4.*sin(4.*theta));
      orient=atan(dy,-dx+.00001);
      mode=4.;
      size=.501-.044*s.y;
      col=mix(warm,pearl,.45);
      vol=1.84*grow(age-lag,9.)*(1.-smoothstep(.91,1.,u));
    }else{
      float marker=age-1.79*(.5-.5*cos(PI*u));
      marker=age-1.79*(asin(2.*u-1.)/PI+.5);
      size=.037+.054*br;
      vol=grow(marker,16.)*(.16+.50*br+.291*glim)*(.61+.39*music.x);
      col=mix(pink,warm,seed.y*.76);
      if(seed.x>.966){size*=1.73;rays=2.13;vol*=1.81;}
      v.y-=sq(max(.0,t-13.85))*(.13+1.28*seed.x);
      vol*=1.-smoothstep(13.85,15.87,t);
    }
    p=v;p.xz=rot(-yaw)*p.xz;
  }

else if(kind==6){
    p=vec3(0.,top,0.);
    float b=grow(t-7.822,13.2),blast=grow(d,16.2);
    if(s.x<1.5){
      float inhale=1.-.32*smoothstep(7.54,7.965,t)*(1.-smoothstep(8.,8.13,t));
      float scale=(.767*b+.233*blast)*inhale;
      mode=s.x<.5?2.:0.;
      size=(s.x<.5?1.116:1.81)*scale;
      col=vec3(1.,.659,.203);
      vol=b*(.59+.32*blast+1.42*flash+1.87*echo+.34*music.y);
      if(s.x>.5){vol*=.064+.12*music.w;rays=2.76;}
    }else{
      float u=s.z;
      float f=smoothstep(7.14+.19*u,7.86+.16*u,t);
      p+=polar(a+f*2.8,(.57+2.26*u)*(1.-f),k.x*1.98*(1.-f)-.38*(1.-f));
      size=.012+.026*br;
      vol=grow(t-7.29,6.)*(1.-smoothstep(.74,1.,f))*(.33+glim);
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
    p=vec3(0.,top,0.)+v;
    p.y-=age*age*(ring>.5?.05:.83+.69*s.z);
    size=(.018+.041*br)*grow(age,48.);
    float life=ring>.5?.92:1.35+1.68*seed.x;
    vol=.53*grow(age,57.)*(.194+.61*smoothstep(.06,.39,age))*(1.-smoothstep(.12,life,age))*(.35+.96*glim);
    col=ring==2.?pink:mix(gold,vec3(1.,.86,.47),seed.y);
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
      i==2?vec3(-6.47,2.79,-3.2):i==3?vec3(6.45,3.77,-3.12):vec3(-6.51,5.23,-3.77);
    float u=max(0.,age-s.z*(i==2?.56:.345));
    float dist=(i>=3?2.04:1.69)*k.y*(1.-exp(-2.88*u));
    vec3 dir=vec3(cos(a)*sqrt(1.-k.x*k.x),sin(a)*sqrt(1.-k.x*k.x),k.x);
    p=target+dir*dist;
    p.y-=(i==2?.94:.61)*u*u;
    p.xz=rot(-yaw)*p.xz;
    col=mix(gold,vec3(1.,.86,.46),seed.y);
    if(i==1||i==3)col=mix(ice,pearl,seed.y*.7);
    float b=grow(u,40.);
    size=b*(.032+.032*seed.y);
    vol=b*(1.-smoothstep(.39,1.42+.51*k.z,age))*(.69+.53*glim);
    vol*=s.z==0.?3.42:.69*(1.-s.z);
  }

  if(uReflect<.0){
    float h0=max(p.y,0.);
    p.y=-p.y;
    vol*=.33*exp(-h0*.26)*smoothstep(.015,.22,h0)*wide;
    if(kind==10 || kind==11 || kind==9)vol=0.;
    if(kind==6||kind==7)vol*=.39;
    size*=1.26;
  }
  vec3 v=p-eye;
  float z=dot(v,forward);
  vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
  gl_Position=vec4(screen,z-.04810,z);
  float px=540.*lens*size/max(.08,z);
  float coc=min(91.,abs(1.-focus/max(z,.07))*mix(5.9,1.81,wide));
  if(kind==6||kind==13)coc=0.;
  float diam=clamp(sqrt(px*px+coc*coc),1.25,780.);
  float gain=pow(sat(px/diam),1.55);
  float elong=1.+streak;
  gl_PointSize=diam*elong;
  light=col*vol*gain*smoothstep(.068,.26,z);
  look=vec4(rays,mode,coc/diam,elong);
  if(mode!=1.)extra=vec2(orient,seed.y);
  if(z<=.062||vol<=.0||size<=.0)gl_Position=vec4(3.,3.,0.,1.);
}
