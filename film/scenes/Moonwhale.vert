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

  float rollup=smoothstep(7.987,8.37,t);
  vec3 blue=vec3(.065,.27,1.),azure=vec3(.017,.748,1.),violet=vec3(.362,.171,1.);
  // 两次远近游过，远景鲸在树的后方。
  if(kind==0||kind==14){
    float tail=kind==14?s.x:0.;
    float clock=t-tail*1.06;
    float u=kind==0?h:1.;
    float second=smoothstep(5.8,8.,t);
    float base=clock*2.86-5.68*u;
    float bend=smoothstep(.33,1.12,u);
    float fluke=.643*bend*sin(base);
    vec3 local=kind==0?vec3((.49-u)*6.25,s.y,s.z):vec3(-3.36-1.46*tail,s.y*(.075+.39*tail),s.z*(.83+.55*tail));
    if(kind==0&&k.x==4.){
      float angle=(.017+.43*sin(clock*2.26-.36*k.z))*k.w;
      local.yz=rot(angle)*local.yz;
    }
    float tilt=.216+.16*sin(clock*2.08)+bend*(-1.03+.53*sin(base+.54));
    local.yz=rot(tilt)*local.yz;
    local.y+=fluke;
    local.z+=.31*sin(2.38*clock-4.9*u)*bend;
    float pitch=.132+.32*smoothstep(.59,2.12,clock)-.43*smoothstep(2.6,4.21,clock);
    float x=-.76+.48*clock+.169*clock*clock;
    float Y=2.51+1.58*smoothstep(.59,3.53,clock);
    float arc=(clock-11.72);
    x=mix(x,arc*3.48,second);
    Y=mix(Y,5.13-.368*arc*arc,second);
    pitch=mix(pitch,-atan(.213*arc),second);
    local.xy=rot(pitch)*local.xy;
    local.xz=rot(mix(.172-.25*smoothstep(.6,3.,clock),-.12,second))*local.xz;
    p=vec3(x,Y,mix(20.,-4.5,second))+local*mix(1.,.819,second);
    p.xz=rot(-yaw*second)*p.xz;
    float fade=(1.-smoothstep(3.56,4.55,t))+smoothstep(8.86,9.94,t)*(1.-smoothstep(13.97,14.96,t));
    fade*=mix(1.,.54*smoothstep(.9,2.49,abs(x+local.x*.819)),second);
    float ripple=sin(u*37.+local.z*3.8+local.y*3.-clock*3.);
    float caustic=pow(.5+.5*cos(4.*ripple+u*71.+s.z*11.+t*2.),7.);
    float run=exp(-sq((u-fract(.52*t))*8.));
    size=.021+.032*br;
    if(kind==14){
      size*=1.32;
      col=mix(azure,gold,step(.81,k.y));
      vol=(.052+.39*br)*(1.-tail)*(.43+.58*glim);rays=br;
    }else{
      float front=smoothstep(-.33,.26,local.z);
      float rim=exp(-sq(local.z*10.));
      col=mix(blue,azure,.21+.56*caustic+.22*run);
      if(k.z<-.24)col=mix(azure,pearl,.43+.36*br);
      float energy=(.066+.2*br+.073*caustic+.103*run+.093*rim)*(.09+.91*front);
      if(k.x==1.){col=vec3(.72,.93,1.);energy=.376*front;size*=.86;}
      if(k.x==2.){col=vec3(.37,.78,1.);energy=.36*(.23+.77*front);size*=.79;}
      if(k.x==3.){col=vec3(1.,.68,.197);energy=front*(.29+1.07*k.y);size*=.69;}
      if(k.x>=4.){
        col=mix(blue,pearl,.28+.53*abs(k.y));energy=(.071+.15*br+.109*pow(abs(k.y),6.));
        if(k.x==4.&&k.w<0.)energy*=.52;
        size*=.81;
      }
      if(seed.x>.983&&k.x!=3.){energy*=2.67;size*=1.66;rays=glim*1.2;col=mix(ice,gold,step(.87,seed.y));}
      vol=energy*(.71+.58*glim+.42*music.x+.79*music.y);
    }
    vol*=fade*mix(1.,2.12,second);
    size*=1.+.38*second;
  }else if(kind==1){
    // 五股鱼潮围绕视轴向远处汇合。
    float age=t-2.56-1.52*h;
    float lag=s.z;
    float g=age-.237*lag;
    float path=clamp(g/3.61,0.,1.);
    float cube=path*path*(3.-2.*path);
    float dist=(1.43+.45*k.x+.31*sin(5.2*h+3.*g))*(1.-.915*cube);
    float theta=s.y*1.2566+g*(1.19+.27*k.z)+.39*k.y+2.42*path;
    p=vec3(dist*cos(theta),2.60+dist*sin(theta),19.61-8.59*cube+.38*k.y*(1.-path));
    p.xy=mix(vec2(.08+k.x*.34,2.16+k.y*.44),p.xy,smoothstep(.0,.93,g));
    p.y+=.07*sin(7.*g+ph)*(1.-smoothstep(.0,.32,lag))*.14;
    col=mix(gold,vec3(1.,.93,.64),.29+.58*k.z);
    if(s.y==2.||s.y==4.)col=mix(azure,pearl,k.z);
    size=(.028+.032*k.z)*(.84-.63*lag);
    vol=grow(age,8.6)*(1.-smoothstep(.82,1.,path))*(.12+.42*glim)*(1.-lag);
    if(lag==0.){
      mode=4.;size=(.083+.077*k.z)*(1.-.68*path);orient=theta+1.92+.33*sin(t*5.+4.*h);
      vol*=2.31+.61*music.z;
    }
    float depth=dot(p-eye,forward);
    vol*=smoothstep(.26,1.64,depth)*(.49+.60*smoothstep(3.5,4.53,t))*(1.-smoothstep(5.88,6.98,t));
    size*=.72+.28*smoothstep(.42,1.63,depth);
  }else if(kind==2){
    float age=t-2.47;
    float u=s.y;
    float x=4.*u+age*.89;
    float theta=s.x+x;
    float rad=1.53+.259*cos(5.*theta-2.*age+8.6*u)+.21*s.z;
    float f=1.-smoothstep(5.06+u,6.7+.64*u,t);
    p=vec3(rad*cos(theta)*f,2.6+rad*sin(theta)*f,20.47-9.46*u+.12*k.x);
    p.z=mix(11.02,p.z,f);
    col=mix(blue,azure,seed.y);
    if(k.y>.87)col=gold;
    size=.024+.031*br;
    vol=grow(age-1.52*u,4.)*(.04+.32*br+.098*glim)*f;
    rays=br;
  }else if(kind==3){
    float age=t-5.19,dist=.289*grow(age,3.67)*(1.-.29*charge);
    float exitGate=smoothstep(7.84,8.21,t);
    dist*=1.+6.*exitGate;
    vec3 dir=polar(h+t*.32,sqrt(1.-s.y*s.y),s.y);
    p=vec3(0.,2.6,11.)+dir*dist;
    float power=grow(age,3.38)*(1.-smoothstep(7.929,8.091,t));
    if(k.w>.5){
      p=vec3(0.,2.6,11.);
      mode=1.;size=dist*2.39;col=vec3(.61,.92,1.);
      vol=power*(.82+.69*music.y+.35*music.x);
    }else{
      col=mix(ice,gold,step(.79,k.y));
      size=.006+.013*br;
      vol=power*(.047+.32*br)*(.29+glim);
      rays=br*1.32;
    }
  }

  else if(kind==4||kind==5){
    // 将波面卷成锥形。相邻的浪尖沿圆周错开，浪花随音符在周向依次亮起。
    float u=kind==4?min(s.z,1.):1.;
    float ramp=grow(t-k.w-.12*u,8.);
    float i=h*11.;
    float scale=1.-.526*h;
    float cycle=TAU*h*3.+t*.89;
    float theta=a+i*2.39+.73*(1.-u)+.068*sin(cycle+3.*a);
    float phase=k.x*a+.84*sin(cycle);
    float wavelet=.5+.5*sin(phase);
    float curl=pow(wavelet,2.6);
    float cut=sin(PI*u);
    float R=(2.00*pow(1.-h,.91)+.072);
    float rr=R*(.29+.71*pow(u,.78))*(.962+.077*sin(phase)+.031*cos(3.*a+cycle));
    float height=.525+4.21*h;
    float tide=.026*sin(phase+t*2.)+.06*cos(3.*a+cycle);
    float fold=.475*(1.-u)-.149*cut+.19*curl*(u*u)+.067*sin(phase-2.*u)*cut;
    float front=.5+.5*cos(theta-angle);
    float energy=(.055+.945*pow(front,2.5))*(.58+.42*u)*(1.49-1.09*h);
    float sparkle=.55+.45*cos(theta*7.-t*2.46+i);
    float flash1=exp(-sq((u-.51-.46*sin(cycle))*7.));
    float amp=(.76+.4*music.x+.48*music.y+.38*qbeat+.64*wave+.23*music.w);
    if(kind==4){
      rr+=.007*k.y;fold+=.005*k.y;
      col=mix(vec3(.008,.106,.64),vec3(.017,.91,.85),pow(u,1.76));
      col=mix(col,vec3(.39,.27,1.),.32*wavelet+.11*sin(i));
      vol=energy*(.12+.24*br+.085*flash1+.146*glim)*amp;
      size=(.031+.042*br);
      if(s.z>1.){
        rr+=.047*k.y;fold+=.072*k.z+.12*br*wavelet;
        col=mix(vec3(.056,.71,1.),pearl,.28+.69*br);
        size=.019+.035*br;
        vol=energy*(.224+.43*glim+.26*br)*amp;
        rays=step(.976,seed.x)*1.7;
      }else if(u>.99||u<.01||abs(u-.7058)<.015){
        col=mix(ice,pearl,.42+.54*glim);
        vol*=2.52;size*=1.19;
      }else if(seed.x>.988){
        size*=1.89;rays=1.72;vol*=2.31;col=gold;
      }
      p=polar(theta,rr,height+scale*(fold+tide));
    }else{
      float v=s.z;
      p=polar(theta+.018*v*sin(t*2.+a),rr,height+scale*(fold+tide-.303*v*(.61+.39*wavelet)));
      col=mix(vec3(1.,.39,.056),vec3(1.,.93,.64),v);
      size=.014+.012*br;
      vol=energy*(.52+.47*glim)*amp;
      if(v>.99){
        size=.157*(1.-.4*h);mode=5.;vol*=2.9;
        orient=.25*sin(t*2.+a);col=vec3(1.,.64,.21);
      }
    }
    p.xz=rot(-spin)*p.xz;
    vol*=ramp*rollup;
  }else if(kind==8){
    float theta=a+spin+.24*sin(t*.92+4.*h);
    float rr=(.12+1.74*pow(1.-h,.875))*(.40+.57*s.z);
    p=polar(theta,rr,.49+4.12*h+.06*sin(theta*6.+t*2.4));
    float front=.5+.5*cos(theta-yaw);
    col=mix(blue,azure,seed.y*.87);
    if(k.z>.79)col=mix(azure,gold,.24+.76*br);
    size=.031+.051*br;
    vol=rollup*(.09+.91*front*front)*(.068+.25*glim+.261*br)*(.91+wave+music.y);
    if(k.z>.955){col=gold;vol*=2.65;size*=1.63;rays=glim*2.;}
  }else if(kind==9){
    float u=s.y,theta=u*TAU*3.72+.39*t+PI*s.x*.5+.042*s.z;
    float rr=(2.13*pow(1.-u,.86)+.076)*(1.+.02*k.x);
    p=polar(theta,rr,.507+4.26*u+.082*sin(theta*2.+t)+.037*k.y);
    float race=exp(-sq(sin((u-.22*t)*PI)*8.));
    col=mix(gold,vec3(1.,.89,.57),.74*seed.y);
    if(s.x==1.||s.x==3.)col=mix(azure,pearl,seed.y);
    size=.025+.035*br;
    float front=.5+.5*cos(theta-yaw);
    vol=rollup*(.049+.95*front*front)*(.165+.46*glim+.54*br)*(.72+1.32*race+.64*music.y+.64*wave);
    if(k.z>.971){rays=2.11;size*=2.21;vol*=1.75;}
  }else if(kind==10){
    float sy=mod(s.y*13.-t*(.115+.21*k.y),13.);
    p=vec3(s.x+.25*sin(ph+t),sy,s.z);
    size=.014+.062*br;
    vol=smoothstep(.02,.84,sy)*(1.-smoothstep(12.2,13.,sy))*(.082+.54*br)*(.42+.72*glim);
    col=mix(ice,vec3(1.,.73,.29),step(.76,k.y));rays=br;
    if(k.z==0.){mode=6.;size*=2.72;vol*=.52*(1.-wide);}
  }else if(kind==11){
    float rad=.19+3.97*s.y;
    if(s.z<5.)rad=1.65+.199*s.z+.052*k.x+.055*cos(s.x*7.+1.64*t);
    float energy=0.;
    for(int i=0;i<4;i++){
      float age=t-(i==0?8.:i==1?10.:i==2?12.:14.);
      energy+=exp(-sq((rad-age*4.4)*3.9));
    }
    p=polar(s.x+.073*t,rad,.012+.05*seed.y+.094*smoothstep(1.7,2.85,rad)*sin(rad*11.-t*4.71));
    col=mix(azure,gold,step(.83,k.y));
    size=.014+.029*br+.013*energy;
    vol=rollup*(.049+.116*glim+.246*br+.46*energy)*(1.-smoothstep(2.34,4.16,rad));
    if(s.z==10.){mode=3.;size*=1.88;orient=ph;}
  }else if(kind==12){
    // 鼓点控制的双侧抛物线水幕，尾部用历史时间重建。
    float f=t-11.46-.09*h-.37*k.x-.74*s.z;
    float age=max(.0,f);
    float w=1.-exp(-1.05*age);
    vec3 v=vec3(h*(1.64+(2.+4.37*s.y)*w)+.045*k.z*age,
      .04+age*(5.67+1.81*k.y-2.77*s.y-3.32*age)+k.w*.11*age,-1.12-1.22*k.x);
    p=v;p.xz=rot(-yaw)*p.xz;
    col=mix(ice,vec3(1.,.65,.23),step(.49,k.x));
    vol=grow(age,17.)*smoothstep(0.,.21,p.y)*(.35+1.4*br+.75*glim)*sq(1.-s.z);
    size=.023+.038*br;
    rays=br;
  }

  else if(kind==17){
    float first=step(.5,k.z);
    float age=t-1.-first*1.5-.105*k.x;
    float b=1.-exp(-2.92*max(0.,age));
    float rad=(1.+.032*s.y)*(1.-.098*mod(k.z,2.))*b;
    vec3 axis=mix(vec3(.58,2.63,20.48),vec3(.023,2.65,20.06),first);
    float angle0=s.x+.5*b;
    vec3 ray=vec3(5.56*cos(angle0),3.06*sin(angle0),s.z*.29);
    ray.yz=rot(-.75*first)*ray.yz;
    p=axis+ray*rad;
    p.y+=age*age*.16;
    size=.018+.048*br;
    col=mix(ice,gold,step(.73,k.y));
    vol=grow(age,24.)*(1.-smoothstep(.096,.88,age))*(.16+.54*glim+.32*br);
    rays=1.82*br;
    if(seed.x>.80){mode=6.;size*=2.81;}
  }else if(kind==18){
    // 五组随乐句轮流加速的流星，沿鱼阵中心穿梭。
    float lag=s.y;
    float j=s.x;
    float clock=t-.36*lag;
    float age=clock-3.03-.164*j;
    float u=sat(age/2.10);
    float theta=j*1.25664+4.76*u+clock*.43;
    float rad=(.79+.293*cos(clock*3.7+j))*(1.-smoothstep(.39,1.,u));
    p=vec3(rad*cos(theta),2.6+rad*sin(theta),19.26-8.24*u);
    p+=vec3(s.z,k.x,k.y)*(.012+.12*lag);
    col=mix(gold,vec3(1.,.97,.83),seed.y*.73);
    if(mod(j,3.)==0.)col=azure;
    size=.014+.022*br;
    vol=grow(age,9.)*(1.-smoothstep(.81,1.,u))*(.089+.29*glim)*sq(1.-lag)*smoothstep(.31,1.1,dot(p-eye,forward));
    if(lag==0.){rays=3.;size=.155;vol*=10.;}
  }
else if(kind==6){
    p=vec3(0.,top,0.);
    float b=grow(t-7.992,23.),blast=grow(d,16.2);
    if(s.x<1.5){
      float inhale=1.-.32*smoothstep(7.54,7.965,t)*(1.-smoothstep(8.,8.13,t));
      float scale=(.767*b+.233*blast)*inhale;
      mode=s.x<.5?2.:0.;
      size=(s.x<.5?1.29:1.98)*scale;
      col=vec3(1.,.659,.203);
      vol=b*(.59+.32*blast+2.49*flash+1.87*echo+.34*music.y);
      if(s.x>.5){vol*=.064+.12*music.w;rays=2.76;}
    }else{
      float u=s.z;
      float f=smoothstep(6.78+.22*u,7.81+.16*u,t);
      p+=polar(a+f*2.8,(.57+2.26*u)*(1.-f),k.x*1.98*(1.-f)-.38*(1.-f));
      size=.012+.026*br;
      vol=grow(t-8.,6.)*(1.-smoothstep(.74,1.,f))*(.33+glim);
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
    p=vec3(0.,mix(2.67,top,smoothstep(.06,.49,d)),0.)+v;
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
    vec3 target=i==0?vec3(-3.78,4.94,-3.):i==1?vec3(5.30,4.61,-3.4):
      i==2?vec3(-5.86,3.32,-3.2):i==3?vec3(6.57,4.45,-3.12):vec3(-3.47,5.22,-3.77);
    float u=max(0.,age-s.z*(i==2?.56:.345));
    float dist=(i>=3?2.04:1.69)*k.y*(1.-exp(-2.88*u));
    vec3 dir=vec3(cos(a)*sqrt(1.-k.x*k.x),sin(a)*sqrt(1.-k.x*k.x),k.x);
    p=target+dir*dist*(.91+.1*cos(a*12.));
    p.y-=(i==2?.94:.61)*u*u;
    p.xz=rot(-yaw)*p.xz;
    col=mix(gold,vec3(1.,.86,.46),seed.y);
    if(i==0||i==3)col=mix(ice,pearl,seed.y*.7);
    float b=grow(u,40.);
    size=b*(.032+.032*seed.y);
    vol=b*(1.-smoothstep(.39,1.42+.51*k.z,age))*(.69+.53*glim);
    vol*=s.z==0.?3.42:.69*(1.-s.z);
  }

  if(uReflect<.0){
    float h0=max(p.y,0.);
    p.y=-p.y;
    vol*=.33*exp(-h0*.26)*smoothstep(.015,.22,h0)*wide;
    if(kind==10 || kind==11 || kind==2||kind==3)vol=0.;
    if(kind==6||kind==7)vol*=.39;
    size*=1.26;
  }
  vec3 v=p-eye;
  float z=dot(v,forward);
  vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
  gl_Position=vec4(screen,0.,z);
  float px=540.*lens*size/max(.08,z);
  float coc=min(91.,abs(1.-focus/max(z,.07))*mix(7.,1.7,wide));
  if(kind==6||kind==13||kind==3)coc=0.;
  float diam=clamp(sqrt(px*px+coc*coc),1.25,780.);
  float gain=pow(sat(px/diam),1.55);
  float elong=1.+streak;
  gl_PointSize=diam*elong;
  light=col*vol*gain*smoothstep(.09,.35,z);
  look=vec4(rays,mode,coc/diam,elong);
  if(mode!=1.)extra=vec2(orient,seed.y);
  if(z<=.09||vol<=.0||size<=.0)gl_Position=vec4(3.,3.,0.,1.);
}
