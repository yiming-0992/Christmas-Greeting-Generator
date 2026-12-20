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
uniform vec3 history[36];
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

  vec3 wine=vec3(1.,.014,.043),cream=vec3(1.,.813,.434);
  // 停住的是场景时间，摄影机依旧运动。
  float ct=min(t,6.03)+.477*(1.-exp(-max(.0,t-6.03)*2.095));
  float melt=smoothstep(8.,9.29,t);
  if(kind==0 || kind==1){
    float age=ct-k.x,u=max(0.,age);
    float fade=1.-smoothstep(5.86,6.6,t);
    float spread=1.-exp(-3.41*u);
    if(kind==0){
      float rad=(.118+.71*k.z)*spread;
      p=s+polar(k.y,rad,.021+u*(.37+seed.y*2.4)-3.76*u*u);
      size=.008+.02*br;
      col=mix(gold,cream,seed.y);
      vol=grow(age,63.)*(.141+.54*glim+.52*br)*(1.-smoothstep(.19,.71,age))*smoothstep(-.119,.018,p.y-s.y);
      if(k.w==1.){
        p=s+polar(k.y,.612*spread,.018+.151*spread);
        col=mix(wine,gold,k.z);
        vol*=1.-smoothstep(.06,.31,u);
      }else if(k.w==2.)col=ice;
      rays=br*1.7;
    }else{
      p=s+polar(k.y*2.39+1.2*age,(.119+.32*k.y)*spread,.081+(.62+.31*seed.x)*u+.165*sin(u*4.));
      mode=4.;size=(.093+.103*seed.y)*grow(age,14.1);
      col=k.y==2.?ice:cream;
      orient=.32*sin(k.y+2.7*age);
      vol=smoothstep(.19,.77,dot(p-eye,forward))*grow(age,19.)*(1.-smoothstep(.43,1.14,u))*.81;
    }
    vol*=1.-smoothstep(6.25,7.48,t);
  }else if(kind==2){
    float lag=h*34.94;
    int j=int(lag);
    p=mix(history[j],history[j+1],fract(lag));
    vec3 v=vec3(s.y,s.z,k.x);
    p+=v*(.079+.28*h)+vec3(.0,.27*h*h,.0);
    col=mix(wine,cream,k.y);
    size=.009+.018*br;
    vol=(.099+.42*br)*sin(h*PI)*sq(1.-h)*(.69+.54*glim)*(1.-smoothstep(5.99,6.71,t));
  }else if(kind==3){
    p=s+polar(k.x,k.z<.0?-1.09:.247,.0);
    p.y+=.015*k.w-.104;
    p.y+=.11*sin(k.y*5.+t*2.)*smoothstep(2.5,4.6,t);
    col=mix(gold,ice,step(3.5,k.w));
    size=.011+.012*br;
    vol=(.18+.43*glim+.21*br)*(1.-smoothstep(5.2,6.43,t))*(.44+.47*exp(-sq((t-k.y)*3.)));
  }else if(kind==4){
    p=s;
    float f=ct-k.x;
    p.y*=.84+.09*sin(k.y+3.*ct)+.107*music.x;
    col=mix(vec3(.04,.39,.53),gold,step(.485,fract(k.y*.37)));
    size=.017+.04*br;
    vol=.29*(.213+.64*glim+.37*br)*(.26+.96*exp(-sq(f*1.21)))*(1.-smoothstep(4.93,6.57,t));
    if(k.z>.981){size*=2.4;rays=1.71;vol*=3.17;}
  }else if(kind==5||kind==17){
    float u=max(.0,ct-5.923-.097*k.y);
    float b=1.-exp(-5.39*u);
    float len=kind==5?.26+2.43*s.z:s.z;
    vec3 v=polar(h,len*sqrt(1.-a*a),len*a);
    p=mix(vec3(0,1.82,0),vec3(0,2.18,0)+v,b);
    col=mix(gold,cream,br);
    if(seed.x>.67)col=ice;
    vol=grow(u,23.)*(.073+.223*glim+.471*br)*(1.-smoothstep(6.84,7.85,t));
    size=.012+.028*br;
    rays=br;
    if(kind==17){
      mode=4.;size=(.132+.186*seed.y)*b;orient=.32*k.z+1.57*(1.-b);
      vol=grow(u,14.)*(1.-smoothstep(6.92,7.97,t))*(.458+.46*seed.x);
      col=mix(wine,cream,step(.31,k.y));
    }
    vol*=smoothstep(.42,1.24,length(p-eye));
  }

  else if(kind==8||kind==9||kind==10){
    float depth=k.z;
    float time=6.5+max(t-8.,0.);
    float turn=.147*max(0.,t-8.);
    float front=1.;
    if(kind<10){
      float u=kind==8?s.z:1.;
      float rib=kind==8?k.x:0.;
      float w=sin(u*PI),span=1.-.61*h;
      float theta=a+.64*(1.-u)+.137*rib*w+turn;
      float tier=cos(6.*TAU*h);
      float rr=(.084+1.812*pow(1.-h,.892))*(.32+.748*pow(u,.72))*k.y*(1.+.083*tier);
      float dy=span*(.521*pow(1.-u,1.4)-.187*w+.213*pow(u,5.)+.068*sin(3.*a+h*17.)+.123*abs(rib)*w);
      p=polar(theta,rr,.531+4.095*h+dy);
      front=.5+.5*cos(theta-yaw);
      float energy=(.074+.926*pow(front,2.52))*(.45+.55*u)*(1.-.53*h);
      if(kind==8){
        float tip=smoothstep(.69,1.,u)*(.52+.48*k.w);
        col=mix(vec3(.002,.106,.052),vec3(.004,.763,.47),u);
        col=mix(col,vec3(.857,.976,1.),tip*.73);
        if(k.w>1.)col=mix(jade,cream,u*u);
        float scan=.5+.5*cos(7.*theta+4.*h-2.2*time);
        vol=energy*(.16+.507*br+.31*glim+.16*scan)*(.88+.36*qbeat+.78*wave+.23*music.x);
        size=.029+.045*br;
        if(k.w>1.)size*=.67;
        if(seed.x>.975){size*=1.87;vol*=2.33;rays=glim*1.98;col=mix(gold,cream,seed.y);}
      }else{
        p.y-=s.z*.245*span;
        col=cream;
        size=.013+.008*br;
        vol=energy*(.4+.41*glim);
        if(s.z>.99){
          mode=1.;size=.179*(1.-.384*h);extra=vec2(a,0.);
          col=mod(k.x,4.)==0.?gold:wine;vol=energy*(1.44+.61*music.z+.52*wave);
        }
      }
    }else{
      float theta=h*TAU*3.77+.03+.86*turn+.006*s.z;
      float rr=.159+2.071*pow(1.-h,.89)+.021*k.x;
      float yy=.64+3.98*h+.039*(a-2.)+.157*sin(2.*theta+h*7.);
      p=polar(theta,rr,yy);
      depth=.993+.54*cos(h*66.)+.117*sin(h*157.);
      front=.5+.5*cos(theta-yaw);
      col=mix(gold,cream,seed.y);
      float shimmer=exp(-sq(8.*sin(PI*(h*1.4-.24*time))));
      vol=(.06+.94*front*front)*(.18+.386*glim+.34*br)*(.81+1.68*shimmer+.51*wave);
      size=.021+.021*br;
      if(k.w>.5){
        mode=4.;orient=-.23+.078*sin(a+time);
        size=.296*(1.-.45*h);vol=(.157+.94*front*front)*(.79+.81*music.y+.62*wave);col=cream;
      }
    }
    // 以最终机位为投影中心，在同一条视线上错置每段枝条。6.65 到 8 秒物体位置保持静止。
    vec3 O=vec3(0.,2.18,8.39);
    float factor=mix(depth,1.,smoothstep(8.,8.48,t));
    vec3 rest=O+(p-O)*factor;
    float launch=smoothstep(5.766+.25*seed.y,6.49+.16*seed.x,t);
    p=mix(vec3(.0,1.841,0.),rest,launch);
    size*=factor;
    float align=smoothstep(7.37,8.,t);
    vol*=smoothstep(.32,1.,launch)*mix(.34,1.,align)*smoothstep(.16,.92,length(p-eye));
    vol*=mix(1.,.77,1.-align);
  }else if(kind==11){
    float sy=mod(s.y+1.-.181*ct,12.)-1.;
    p=vec3(s.x+.193*sin(ph+ct),sy,s.z+.114*sin(ph+ct*.61));
    col=mix(ice,cream,step(.69,k.y));size=.013+.052*br;
    vol=(.057+.41*br)*(.38+.68*glim)*smoothstep(-.94,.78,p.y);
    rays=br;
    if(k.z==2.){mode=3.;size*=1.21;orient=ph+.61*ct;vol*=.66;}
  }else if(kind==12){
    float rad=.4+3.37*s.y;
    if(k.z<3.)rad=2.451+.105*k.z+.016*s.z;
    p=polar(s.x+.036*t,rad,.032+.018*seed.y);
    float hit=exp(-sq((rad-4.31*d)*3.8))+exp(-sq((rad-4.31*(d-4.))*3.8));
    col=mix(ice,gold,step(.47,k.y));
    vol=wide*(.062+.154*glim+.27*br+.63*hit)*(1.-smoothstep(2.59,3.72,rad));
    size=.015+.03*br;
  }else if(kind==14){
    float u=s.z,offset=s.y/55.;
    float x=2.04+offset*4.95;
    float q=.5+.5*cos(t*5.8+offset*12.);
    float r=.5+.5*cos(t*3.14-offset*9.);
    float tower=( .49+1.32*r+1.21*q+.76*music.z+.33*music.x+1.36*music.w)*(.43+.55*k.x);
    float show=smoothstep(8.63+offset*1.38,10.51+offset*1.03,t);
    p=vec3(h*(x+.011*k.z),.018+u*tower*show+.073*u*k.w,-1.45-.83*sin(PI*offset));
    p.xz=rot(-yaw)*p.xz;
    size=.022+.026*br;
    col=mix(gold,ice,step(.62,k.y));
    vol=show*(.068+.239*br+.174*glim)*(.61+.71*music.x+.55*music.w);
    if(u>.986){size*=2.;rays=2.;vol*=2.2;}
  }

  else if(kind==18){
    float a=h*35.;
    int j=int(a);
    float tau=ct-.018*a;
    vec3 root=mix(history[j],history[j+1],fract(a));
    float w=.56*k.z+6.68*h+.87*tau;
    p=root+vec3(.139*cos(w)+.022*s.y,.098*sin(w)+.031*s.z,.133*sin(w)+.018*k.x);
    size=.007+.013*br;
    col=mix(gold,cream,seed.y);
    if(k.z==1.)col=ice;
    vol=(.06+.21*glim+.18*br)*sin(PI*h)*(.51+.73*music.x+music.y)*(1.-smoothstep(5.91,6.49,t));
    rays=br;
  }else if(kind==19){
    float u=ct-5.962-.07*s.z;
    float D=(.49+3.47*k.x)*(1.-exp(-max(.0,u)*4.73));
    p=vec3(0,1.921,0)+polar(h,D*sqrt(1.-a*a),a*D);
    p.y+=.11*D;
    size=.01+.023*br;
    col=mix(wine,cream,step(.35,k.z));
    vol=grow(u,24.)*(.044+.23*glim+.136*br)*smoothstep(.32,.9,length(p-eye))*(1.-smoothstep(6.67,7.85,t));
    streak=2.45*exp(-max(0.,u)*8.);
    orient=-h;
    rays=br;
  }
else if(kind==6){
    p=vec3(0.,top,0.);
    float b=grow(t-7.928,19.8),blast=grow(d,16.2);
    if(s.x<1.5){
      float inhale=1.-.32*smoothstep(7.54,7.965,t)*(1.-smoothstep(8.,8.13,t));
      float scale=(.767*b+.233*blast)*inhale;
      mode=s.x<.5?2.:0.;
      size=(s.x<.5?1.115:1.83)*scale;
      col=vec3(1.,.659,.203);
      vol=b*(.59+.32*blast+1.36*flash+1.87*echo+.34*music.y);
      if(s.x>.5){vol*=.064+.12*music.w;rays=2.76;}
    }else{
      float u=s.z;
      float f=smoothstep(7.39+.19*u,7.97+.14*u,t);
      p+=polar(a+f*2.8,(.57+2.26*u)*(1.-f),k.x*1.98*(1.-f)-.38*(1.-f));
      size=.012+.026*br;
      vol=grow(t-7.54,6.)*(1.-smoothstep(.74,1.,f))*(.33+glim);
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
    vol=.77*grow(age,57.)*(.194+.61*smoothstep(.06,.39,age))*(1.-smoothstep(.12,life,age))*(.35+.96*glim);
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
    if(kind==12||kind==11||kind==5)vol=0.;
    if(kind==6||kind==7)vol*=.39;
    size*=1.26;
  }
  vec3 v=p-eye;
  float z=dot(v,forward);
  vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
  gl_Position=vec4(screen,z-.04814,z);
  float px=540.*lens*size/max(.08,z);
  float coc=min(91.,abs(1.-focus/max(z,.07))*mix(6.3,1.82,wide));
  if(kind==6||kind==13)coc=0.;
  float diam=clamp(sqrt(px*px+coc*coc),1.25,780.);
  float gain=pow(sat(px/diam),1.55);
  float elong=1.+streak;
  gl_PointSize=diam*elong;
  light=col*vol*gain*smoothstep(.046,.151,z);
  look=vec4(rays,mode,coc/diam,elong);
  if(mode!=1.)extra=vec2(orient,seed.y);
  if(z<=.042||vol<=.0||size<=.0)gl_Position=vec4(3.,3.,0.,1.);
}
