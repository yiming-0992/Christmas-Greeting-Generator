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
  if(kind==0 || kind==1){
    float u=kind==0?s.z:1.,rib=kind==0?k.x:0.;
    float age=t-k.w-.147*u,b=grow(age,13.3);
    float span=1.-.57*h;
    float ca=a+.78*(1.-u)+.14*sin(PI*u)+.11*rib*sin(PI*u)+.25*(1.-b);
    float skirt=cos(TAU*6.*h);
    float rad=r*k.y*(.32+.74*pow(u,.80))*(1.+.083*skirt)*(.16+.84*b);
    float fold=.485*pow(1.-u,1.54)-.168*sin(PI*u)+.073*sin(a*6.+h*13.)+.244*pow(u,5.);
    float v=span*(fold+.076*abs(rib)*sin(PI*u)+.025*sin(a*3.+t*1.18+u*3.));
    p=polar(ca,rad,y+v-.19*(1.-b));
    float energy=(.1+.9*pow(.5+.5*cos(ca-angle),2.4));
    if(kind==0){
      float rim=pow(abs(rib),5.);
      col=mix(vec3(.006,.182,.184),mix(jade,ice,.21+.7*k.z),.38+.59*u);
      col=mix(col,pearl,.39*rim+.21*br+.12*wave);
      if(k.z>1.)col=mix(gold,vec3(1.,.91,.57),u);
      float roll=exp(-sq(sin(PI*(t*.71+h*.82+a*.17-u))*2.6));
      vol=energy*b*(.089+.36*br+.16*rim+.155*pow(glim,4.)+.118*roll);
      vol*=1.+1.33*wave+3.*beat(age,5.8)+.63*music.w+.66*qbeat*step(.72,seed.x);
      size=(.025+.033*br+.009*rim)*b;
      rays=smoothstep(.976,1.,seed.y)*glim*1.42;
      if(k.z>1.){vol*=2.28;size*=1.26;}
      vol*=1.+.47*skirt;
      vol*=(.28+.89*u)*(1.-.55*smoothstep(.49,1.,h));
    }else{
      float l=s.z;
      p.x+=k.x+.04*l*sin(t*1.75+a);
      p.y-=k.z*l*b;
      col=mix(ice,gold,step(.022,k.x));
      vol=b*energy*(.61+.71*br+.63*glim)*(1.-.74*l);
      size=.017+.014*br;
      if(l>.995){size=.067;vol*=4.;rays=1.64;}
    }
  }else if(kind==2){
    if(k.z<.5){
      float u=fract(h+.238*t+.18*smoothstep(12.94,13.85,t)),hh=1.-u;
      p=polar(a+.66*u+.09*k.x,radius(hh)*(.57+.46*s.z),tier(hh)+.04*k.y);
      col=mix(gold,pearl,seed.y*.51);
      vol=grow(t-6.48,4.)*(1.-smoothstep(.76,1.,u))*(.044+.31*br)*face;
      vol*=smoothstep(.0,.12,u)*(1.+2.4*beat(t-13.,1.7)+wave);
      size=.015+.022*br;streak=.32;
    }else{
      float b=grow(t-k.w-.07,13.);
      float curve=sin((a-k.x)*s.z*.5);
      p=polar(a,r*(.964+.071*cos(TAU*6.*h)+.009*k.y)*b,y+.053-.102*curve*curve+.043*cos(5.*a));
      col=mix(vec3(1.,.39,.068),vec3(1.,.88,.43),seed.y);
      vol=b*(.093+.91*face*face)*(.37+.49*glim+.33*br)*(1.+wave+qbeat*.84);
      size=(.022+.022*br)*b;
      if(seed.x>.981){size*=2.72;vol*=2.35;rays=1.82;}
    }
  }else if(kind==3){
    float b=grow(t-k.w,13.5);
    p=polar(a+.016*sin(t*2.+a)*(1.-k.z),mix(r*.947,.874,k.z)*b,mix(y-.047,3.09,k.z)+s.z*.126+step(.01,s.z)*mix(.06,.135,k.z));
    vol=b*(.12+.88*smoothstep(-.21,.41,cos(a-angle)))*(.85+.23*glim+.48*wave+.5*music.x);
    col=k.y<.5?vec3(1.,.27,.125):(k.y<1.5?gold:ice);
    if(k.z>.5){col=mix(ice,vec3(.69,.37,1.),.48);vol*=.84+.61*beat(t-5.75,6.);}
    if(s.z<.01){mode=1.;size=k.x*2.45*b;extra=vec2(a,k.z);}
    else{size=.012;col=gold;}
  }else if(kind==4){
    float b=grow(t-k.w,13.);
    p=polar(a,r*.996*b,y-.08+.042*sin(t*1.45+k.z));
    vec2 arm=rot(.24*t+k.z)*k.xy*s.z*b;
    p+=arm.x*vec3(cos(angle),0.,-sin(angle))+vec3(0.,arm.y,0.);
    size=.014+.006*seed.x;
    col=mix(ice,pearl,seed.y);
    vol=b*(.035+.89*face*face)*(.59+.69*glim+.27*wave+.3*music.y);
  }else if(kind==5){
    float lead=1.-step(.5,s.x);
    float tail=s.y,clock=t-.49*tail;
    float run=sat((clock-2.49)/4.87);
    float elevation=run+.043*sin(clock*3.4+s.x);
    float theta=s.x*1.047+clock*(1.76+s.x*.091)+smoothstep(6.,6.85,clock)*1.72;
    float dist=radius(elevation)*1.14+.11;
    p=polar(theta,dist,tier(elevation));
    // 一颗主彗星飞过隧道、环抱特写球，最后上引至顶星。
    vec3 guide=polar(.23+3.5*(clock-4.),.63,1.93+.68*(clock-4.));
    guide.xz+=vec2(.19,.08)*sin(clock*7.);
    guide=polar(-.32+(clock-4.0)*5.,.23,2.49+1.04*(clock-4.));
    p=mix(p,guide,lead*smoothstep(3.26,3.96,clock)*(1.-smoothstep(4.7,5.37,clock)));
    vec3 nearBall=polar(.24+1.2*(clock-5.78),.985+.17*sin(clock*5.),3.12+.41*(clock-5.67)+.197*sin(6.18*clock));
    p=mix(p,nearBall,lead*smoothstep(5.18,5.58,clock)*(1.-smoothstep(5.95,6.75,clock)));
    vec3 earlyGuide=polar(.24+1.42*sin((clock-3.19)*4.6),1.36-.85*smoothstep(2.9,3.68,clock),.67+1.28*smoothstep(2.5,3.83,clock));
    p=mix(p,earlyGuide,lead*(1.-smoothstep(3.46,3.88,clock)));
    float pull=smoothstep(6.82,7.78,clock);
    p=mix(p,vec3(0.,top,0.),pull);
    p+=vec3(k.x,k.y,s.z)*(.006+.078*tail);
    col=mix(gold,pearl,seed.y*.7);
    if(s.x==2. || s.x==4.)col=ice;
    vol=grow(t-2.5-.15*s.x,14.)*(1.-smoothstep(7.46,7.91,t));
    vol*=sq(1.-tail)*(.12+.34*br)*(.73+.54*lead);
    size=.016+.035*br;
    if(k.z>.5){size=.126;vol*=6.7;rays=3.2;}
  }else if(kind==6){
    p=vec3(0.,top,0.);
    float b=grow(t-6.9,5.77),blast=grow(d,16.2);
    if(s.x<1.5){
      float inhale=1.-.32*smoothstep(7.54,7.965,t)*(1.-smoothstep(8.,8.13,t));
      float scale=(.767*b+.233*blast)*inhale;
      mode=s.x<.5?2.:0.;
      size=(s.x<.5?.998:1.78)*scale;
      col=vec3(1.,.659,.203);
      vol=b*(.59+.32*blast+2.49*flash+1.87*echo+.34*music.y);
      if(s.x>.5){vol*=.064+.12*music.w;rays=2.76;}
    }else{
      float u=s.z;
      float f=smoothstep(6.78+.22*u,7.81+.16*u,t);
      p+=polar(a+f*2.8,(.57+2.26*u)*(1.-f),k.x*1.98*(1.-f)-.38*(1.-f));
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
    p=vec3(0.,top,0.)+v;
    p.y-=age*age*(ring>.5?.05:.83+.69*s.z);
    size=(.018+.041*br)*grow(age,48.);
    float life=ring>.5?.92:1.35+1.68*seed.x;
    vol=grow(age,57.)*(.194+.61*smoothstep(.06,.39,age))*(1.-smoothstep(.12,life,age))*(.35+.96*glim);
    col=ring==2.?ice:mix(gold,vec3(1.,.86,.47),seed.y);
    if(ring>.5){size*=.71;vol*=1.31;}
    else{streak=3.33*exp(-age*2.7);orient=-s.x;rays=step(.97,seed.y);}
  }else if(kind==8){
    // 倒悬星河从水面下收束，旋转后沉到树脚的星盘。
    float fall=smoothstep(.68,1.42,t);
    float rise=smoothstep(1.30,2.22,t);
    float u=s.x;
    float theta=s.y*.8976+3.76*u+t*.39+fall*2.2+rise*1.85;
    float rad=(.14+u*4.4+.14*s.z)*mix(1.,.20,fall);
    rad=mix(rad,(.25+2.39*u)*(.63+.37*rise),rise);
    float elev=mix(-.16+.38*sin(theta*.8+u*4.)+.29*k.x,.07+.1*k.x+1.28*(1.-u)*sin(rise*PI),fall);
    p=polar(theta,rad,elev+.09*s.z);
    col=mix(vec3(1.,.48,.08),vec3(1.,.91,.57),seed.y);
    if(s.y==2. || s.y==4.)col=ice;
    size=.024+.050*br;
    vol=(.26+.82*glim+.37*music.y)*(.75+1.4*beat(t-1.81,3.))*(1.-smoothstep(2.32,3.23,t));
    rays=step(.964,seed.y)*1.64;
  }else if(kind==9){
    float age=max(0.,t-1.),speed=1.-exp(-age*3.);
    p=polar(s.x,(.56+5.09*s.y)*speed,(1.1+5.35*s.z)*age-4.74*age*age);
    p.z+=4.25-2.55*speed;
    p.y+=k.y*.35*speed;
    vol=grow(age,44.)*(1.-smoothstep(.49,1.35,age))*smoothstep(-.19,.03,p.y)*(.095+.48*glim);
    size=.014+.037*br;
    col=mix(ice,pearl,seed.x);
    if(k.w>.5){mode=3.;size=.026+.094*br;orient=s.x+age*4.;}
    else {streak=1.82*(1.-speed);orient=1.57+cos(s.x)*.76;}
  }else if(kind==10){
    vec3 v=s;
    if(k.z<.5){
      p=vec3(s.x*.62,s.y*4.7-3.34,s.z*.83);
      p.y+=.32*t+.21*sin(ph+t);
      p.x+=.22*cos(t+ph);
      vol=(1.-smoothstep(.91,1.52,t))*(.17+.66*glim);
      size=.018+.062*br;
    }else{
      float sy=mod(s.y*13.-t*(.091+.22*k.y),13.);
      p=vec3(s.x+.237*sin(ph+t),sy,s.z);
      size=.012+.063*br;
      vol=smoothstep(.02,.9,sy)*(1.-smoothstep(12.4,13.,sy))*(.087+.48*br)*(.33+.71*glim);
    }
    col=mix(ice,vec3(1.,.754,.34),step(.77,k.y));rays=br;
  }else if(kind==11){
    float rad=.5+3.*s.y;
    if(s.z<6.)rad=1.68+.19*s.z+.023*k.x;
    float energy=0.;
    for(int i=0;i<4;i++){
      float age=t-(i==0?1.:i==1?8.:i==2?12.:14.);
      energy+=exp(-sq((rad-age*3.95)*4.1));
    }
    p=polar(s.x+.058*t,rad,.012+.031*seed.y);
    col=mix(ice,gold,step(.67,k.y));
    size=.015+.028*br+.009*energy;
    vol=grow(t-.99,11.)*(.071+.194*glim+.36*br+.91*energy);
    if(s.z==10.){mode=3.;size*=2.4;orient=ph;}
  }else if(kind==12){
    float i=s.x,age=t-(3.16+.138*i);
    float v=grow(age,14.8);
    float rad=(.69-.044*i+.031*cos(8.*a)+.029*k.x)*(.47+.53*v);
    p=polar(a+t*.37+i*.38,rad,1.693+i*.338+.079*cos(4.*a)+k.x*.053);
    col=mix(ice,gold,mod(i,2.));
    size=.013+.025*br;
    if(seed.x>.944){p.y+=.71*k.y;size*=1.33;}
    vol=v*(1.-smoothstep(.41,1.67,age))*(.49+.71*glim+.94*music.z);
    rays=step(.975,seed.y)*1.56;
  }else if(kind==14){
    float h1=s.y,theta=s.x*TAU/23.+h1*1.90+.81*t;
    float radius1=.68-.30*h1+.066*sin(PI*h1*13.)+.016*k.x;
    p=polar(theta,radius1,1.45+2.93*h1);
    col=mix(vec3(.016,.81,.63),pearl,seed.x);
    size=.015+.026*br;
    vol=grow(t-3.23-.94*h1,9.3)*(1.-smoothstep(4.84,5.49,t))*(.048+.27*br+.18*glim);
    rays=step(.976,seed.y);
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
    if(i==1||i==4)col=mix(ice,pearl,seed.y*.7);
    float b=grow(u,40.);
    size=b*(.032+.032*seed.y);
    vol=b*(1.-smoothstep(.39,1.42+.51*k.z,age))*(.69+.53*glim);
    vol*=s.z==0.?3.42:.69*(1.-s.z);
  }
  if(kind<=5){
      p.xz=rot(-spin)*p.xz;
      p.xz*=1.+.125*wide*(1.-smoothstep(.60,4.5,p.y));
      vol*=view*(1.-.75*charge)*breathe;
      if(kind!=3 || k.z<.5){
        float mask=length(p-polar(.25,.874,3.09));
        vol*=1.-.971*(1.-smoothstep(.187,.50,mask))*exp(-sq((t-5.766)/.24));
      }
    }
  if(uReflect<.0){
    float h0=max(p.y,0.);
    p.y=-p.y;
    vol*=.33*exp(-h0*.26)*smoothstep(.015,.22,h0)*smoothstep(1.,1.57,t);
    if(kind==10 || kind==11 || kind==9)vol=0.;
    if(kind==6||kind==7)vol*=.39;
    size*=1.26;
  }
  vec3 v=p-eye;
  float z=dot(v,forward);
  vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
  gl_Position=vec4(screen,0.,z);
  float px=540.*lens*size/max(.08,z);
  float coc=min(91.,abs(1.-focus/max(z,.07))*mix(11.,2.,wide));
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
