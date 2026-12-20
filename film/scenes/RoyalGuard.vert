#version 300 es
precision highp float;
mat2 turnG(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float Gs(float a,float b,float v){return smoothstep(a,b,v);}
// joint 0 trunk, 1/2 boots, 3 sword arm, 4 left arm, 5 blade, 6 head
vec3 pose(vec3 p,float joint,float id,float time,out float scale,out vec3 motion){
 float side=1.-2.*mod(id,2.),row=floor(id*.5);
 bool lead=row<.5;
 float f=Gs(7.1,8.1,time),m=Gs(3.08,5.92,time);
 float gait=sin(6.283185*(time-.25)+row*.47)*(1.-Gs(5.13,5.89,time));
 float lift=.107*abs(gait);
 float yaw=.475+.08*sin(time*2.6);
 float u=Gs(1.04,1.55,time);
 float march=Gs(4.17,5.86,time);
 float arm= .16+.095*gait;
 float tilt=-.117+.067*gait;
 float x=1.62,z=12.-row*2.;
 scale=1.;
 if(lead){
   float swing=Gs(5.52,5.99,time);
   yaw=mix(.35,.56,m)+.31*sin(m*3.14159);
   x=3.39-.89*m-.77*Gs(5.46,6.,time);
   z=.0;
   arm=.22+.087*gait+1.35*Gs(3.64,5.1,time);
   tilt=-.08-.81*Gs(4.23,5.58,time)+1.817*swing+.062*sin(max(time-5.986,.0)*41.)*exp(-9.*max(0.,time-5.986));
   scale=1.-Gs(6.06,6.57,time);
   float v=max(0.,time-8.15);
   float arrive=1.-exp(-4.93*v)*(cos(4.82*v)+1.023*sin(4.82*v));
   scale+=.696*arrive;
   yaw=mix(yaw,.37+.042*sin(time*1.55),f);
   x=mix(x,3.43+.72*(1.-arrive),f);
   z=mix(z,-.22,f);
   arm=mix(arm,.247+.044*sin(3.1416*time),f);
   tilt=mix(tilt,.057+.052*cos(time*3.14159),f);
   gait+=.14*sin(time*6.283185)*f;
   lift+=.028*abs(gait);
 }else{
   float second=step(5.5,row);row-=second*5.;z+=second*10.-second*.39;
   float hit=1.+(row-1.)*.34;
   float open=Gs(hit-.13,hit+.37,time);
   x+=.44*open+1.63*second+2.6*Gs(2.64,4.33,time);
   yaw+=.34*open+.07*second;
   arm+=.43*open;
   tilt+=.76*(1.-open)-.21*open;
   scale=1.-Gs(3.69,4.67,time);
 }
 if(joint==1.||joint==2.){
   float leg=(joint==1.?1.:-1.)*gait;
   p.yz=turnG(-.4*leg)*(p.yz-vec2(1.107,0.))+vec2(1.107,.0);
 }
 if(joint==4.)p.yz=turnG(-.294*gait)*(p.yz-vec2(1.925,0.))+vec2(1.925,0.);
 if(joint==3.||joint==5.){
   vec3 shoulder=vec3(.51,1.94,0.);
   vec3 q=(joint==3.?p-shoulder:vec3(0.,-.74,0.));
   q.xy=turnG(arm)*q.xy;q.xz=turnG(.55)*q.xz;
   vec3 blade=p;blade.xy=turnG(-tilt)*blade.xy;blade.xz=turnG(yaw)*blade.xz;
   p=shoulder+q+(joint==5.?blade:vec3(0.));
 }
 if(joint==6.)p.xz=turnG(.124*sin(time*2.2)+.056)*p.xz;
 p.xz=turnG(-yaw)*p.xz;p.x*=side;
 p.y+=lift;
 vec3 root=vec3(-side*x,0.,z);
 if(lead)root.y+=2.43*Gs(6.06,6.57,time)*(1.-f);
 p=p*scale+root;
 if(lead)p.xz=turnG(-f*(-3.57+.32*Gs(8.27,15.,time)))*p.xz;
 motion=vec3(side,arm,yaw);
 return p;
}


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
const float PI=3.14159265,TAU=6.28318531,top=4.95;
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

  vec3 wine=vec3(1.,.014,.043),cream=vec3(1.,.813,.434);
  float ct=t;
  vec3 scarlet=vec3(1.,.012,.018);
  vec3 sapphire=vec3(.129,.572,1.);
  float early=1.-smoothstep(5.98,6.84,t),crash=beat(t-6.,4.1);
  vec3 origin=vec3(0.,2.43,-.272);
  if(kind==28){
    float delay=s.z==0.?8.70:s.z==1.?11.92:13.96;
    float age=t-delay-k.x*.286;
    float u=max(0.,age-a*.164);
    float side=h*2.-1.;
    float v=k.y*(s.z==1.?1.14:.89);
    float x=side*(4.06+(.172+.71*k.z)*2.63*u);
    p=vec3(x,.038+u*(6.73*v-6.1*u),-.89+u*.81*k.w);
    p.xz=rot(-yaw)*p.xz;
    col=mix(gold,cream,k.w);
    size=(.021+.026*br)*(1.-.69*a);
    vol=grow(u,43.)*sq(1.-a)*(.58+.69*glim)*(1.-smoothstep(.24,.87*v,age));
    if(a==0.){size*=1.6;vol*=1.84;rays=br;}
  }else if(kind==29){
    float age=t-6.28-.61*s.z;
    float f=smoothstep(6.31,7.99,t);
    float theta=h*TAU+f*10.65;
    float b=pow(max(.0,1.-f),.69);
    float L=(1.-exp(-max(.0,age)*3.93))*(.42+1.56*s.z)*b;
    p=vec3(.0,2.4+2.53*f,-.27*(1.-f))+polar(theta,L,k.x*L);
    col=mix(cream,ice,step(.83,h));
    vol=grow(age,9.)*(.135+.41*br+.35*glim)*(1.-smoothstep(7.37,7.97,t));
    size=.009+.029*br;rays=br;
    vec3 dir=vec3(cos(theta),.21,-sin(theta));
    streak=1.63;orient=atan(-dot(dir,up),dot(dir,right));
  }else if(kind==23){
    vec2 xy=s.xy;
    float r=length(xy);
    float summon=grow(t-2.29-.134*r,4.93);
    float strike=smoothstep(5.21,6.,t);
    float halo=grow(t-8.72-.098*r,3.04);
    float angle=(s.z==5.?-1.7:s.z==4.?2.05:.22);
    float orientation=.19*(t-4.);
    if(s.z>=4.)orientation+=angle*(1.-strike)+2.34*(t-5.)*(1.-strike);
    if(s.z==3.)orientation=-orientation*1.71;
    xy=rot(orientation)*xy*(1.+.0018*k.x);
    p=vec3(xy.x,.125+.012*s.z,-xy.y);
    p*=summon*(1.-.85*strike);
    p.y+=2.05*strike;
    col=mix(gold,cream,seed.y);
    if(s.z==3.)col=ice;
    size=.025+.021*br;
    float hit=.65+music.x*.27+music.z*.19+.67*exp(-sq((r-4.6*mod(t,1.))*2.74));
    float opacity=s.z==2.?1.53:s.z>=4.?1.47:.67;
    vol=summon*hit*opacity*(.72+.49*glim+.65*br)*(1.-smoothstep(5.58,6.,t));
    if(t>7.){
      xy=rot(.16*sin(t*.71))*s.xy;
      p=vec3(xy.x*1.12,2.61+xy.y*1.12,-3.88);
      p.xz=rot(-yaw)*p.xz;
      col=mix(gold,cream,k.y*.53);
      size=.027+.029*br;
      vol=.53*halo*opacity*smoothstep(1.8,3.16,r)*(.34+.36*glim+.56*br)*(.73+.38*music.x+.88*music.w)*smoothstep(.46,2.91,p.y);
    }
    rays=br;
  }else if(kind==24){
    float side=h*2.-1.;
    float local=t-.49*s.z;
    float f=smoothstep(.98,3.22,local);
    float theta=side*PI*.5+1.93*TAU*smoothstep(2.47,5.88,local);
    vec3 start=vec3(side*(.72+.52*sin(5.4*f)+.108*k.x),1.46+.71*sin(f*TAU+.89)+.14*k.y,10.42-10.42*f);
    float rad=.92+2.31*smoothstep(2.69,4.,local)-3.24*smoothstep(4.59,6.04,local);
    float j=s.y;
    float sh=.027+j*j*.197;
    vec3 whirl=polar(theta+.038*k.x,rad+sh*k.x,.29+.73*sq(sin(2.*theta))+.04*k.x);
    whirl.y+=smoothstep(4.49,5.94,local)*2.1;
    p=mix(start,whirl,smoothstep(2.42,3.04,local));
    p.y+=sh*k.y;
    p.xz+=.26*s.z*vec2(k.y,k.x);
    col=mix(h<.5?scarlet:sapphire,cream,step(.61,seed.x));
    float burst=grow(local-.94,12.)*(1.-smoothstep(5.72,6.39,t));
    vol=burst*sq(1.-s.z)*(.068+.28*br+.37*glim)*(.96+.53*music.x);
    size=.018+.045*br;
    if(s.z<.013){vol*=2.9;size*=1.82;}
    rays=br*1.6;
  }else if(kind==25){
    float dir=h*2.-1.,u=s.z;
    float sh=.37+1.43*seed.x;
    float z=mix(-2.,12.,a);
    float age=t-1.+.159*(z-10.)-.38*seed.y;
    float f=1.-exp(-3.25*max(0.,age));
    p=vec3(dir*(.8+f*1.14+u*.2*k.x),.11+f*sh*1.65-age*age*1.24,z);
    col=mix(h<.5?wine:sapphire,cream,step(.68,k.z/5.));
    vol=grow(age,14.)*(.16+.66*br+.45*glim)*smoothstep(.0,.17,p.y)*(1.-smoothstep(.56,1.77,age));
    size=.014+.046*br;streak=1.63;orient=dir*1.31;
    rays=br;
  }else if(kind==26){
    float dir=h*2.-1.,u=s.z+.3*t;
    float rr=k.z<3.?.656+.023*k.z:.428+.32*a;
    vec3 q=polar(u,rr,.024+.04*seed.y);
    p=q+vec3(dir*3.43,0.,-.22);
    p.xz=rot(-yaw)*p.xz;
    col=mix(h<.5?wine:sapphire,cream,step(.39,seed.y));
    size=.021+.031*br;
    vol=grow(t-8.31,8.)*(.13+.41*br+.37*glim)*(.92+.83*music.z);
    if(k.z==4.){
      float phase=fract(seed.y+.32*t);
      p.y+=phase*(1.+1.74*s.z/TAU);
      vol*=.61*(1.-phase);
      rays=br*1.52;
    }
  }else if(kind==27){
    float u=s.z;
    float dir=h*2.-1.;
    float angle=a*PI;
    float f=.5+.5*cos(t*3.34+6.*a);
    float x=(.87+u*1.46)*sin(angle)+.12*k.x;
    p=vec3(dir*(2.781+x),.038+(2.72+.73*music.z)*u*sin(angle)+.128*k.x,-1.64+1.36*k.y);
    p.xz=rot(-yaw)*p.xz;
    col=mix(gold,h<.1?wine:ice,step(.52,k.y));
    size=.013+.053*br;
    float gate=grow(t-8.34,4.)*(.54+music.w*.58);
    vol=gate*(.04+.156*br+.148*glim)*(.63+music.x+.27*f)*(1.-u);
    rays=br;
  }else 
 if(kind==0){
    float radius=.72+.381*s.y;
    float phase=h+.038*t*sign(s.y-5.5);
    float tick=mod(phase*60./TAU,1.);
    if(k.y<4.)radius+=.018*k.x;
    else if(k.y<7.)radius+=.23*s.z*(1.-smoothstep(.08,.119,tick));
    else radius+=.14*sin(12.*phase);
    float wave=exp(-sq((radius-6.*mod(t,1.))*2.1));
    p=polar(phase,radius,.037);
    size=.019+.029*br;
    col=mix(gold,ice,step(.75,k.z));
    vol=early*(.13+.45*br+.53*wave)*(.49+.51*glim);
  }else if(kind==1){
    float u=s.z,r=4.82+.14*k.x;
    if(k.x>3.)r=4.97+.246*sin(PI*2.*u);
    p=vec3(h*(r+.018*k.y),u*8.,s.y+.087*cos(8.*u));
    size=.032+.073*br;
    col=mix(gold,cream,seed.y);
    vol=early*(.079+.17*br)*(.37+.64*glim)*(.62+music.x*.26);
    if(mod(k.w,3.)<.1&&k.x==1.){
      p.x*=.85;p.y=2.21+3.*u;
      col=h<0.?wine:sapphire;vol*=3.6;
    }
  }else if(kind==2){
    float turn=s.z*PI*.5;
    p=vec3(h*4.95*cos(turn),4.97+2.76*sin(turn),s.y+.035*k.x);
    size=.025+.053*br;
    col=mix(cream,gold,k.z);
    vol=early*(.48+.84*br)*(.43+.74*glim);
  }else if(kind==3){
    float f=sign(h),edge=abs(h);
    p=vec3(f*(.58+edge*2.1),.027+.083*k.y,s.y);
    if(k.z<3.)p.x=f*(.71+.176*k.z+.011*k.y);
    float surge=exp(-sq((s.y-11.82+6.32*max(.0,t-1.))*1.25));
    p.y+=surge*1.51*pow(k.x,3.);
    col=mix(h<0.?wine:ice,gold,step(.56,s.z));
    vol=early*(.149+.61*br+surge*1.43)*(.39+.72*glim);
    size=.022+.043*br;
    rays=br;
  }else if(kind==4){
    float sc;vec3 motion;
    float lag=s.z*.349;
    float tau=t-lag;
    float u=s.y;
    p=pose(vec3(.012*k.x,.248+1.445*u,.012*k.y),5.,h,tau,sc,motion);
    col=mix(h<.5?scarlet:sapphire,cream,br);
    vol=(1.-smoothstep(6.1,6.64,t))*smoothstep(2.94,4.69,t)*(.28+.86*br)*(.64+.64*glim)*sq(1.-s.z);
    size=.014+.04*br;
    p.y-=s.z*s.z*.6;
    p.xz+=.38*s.z*vec2(k.x,k.y);
    if(k.z<2.){vol*=.64;p.y+=.58*s.z*s.z;}
    if(k.z==6.){p=pose(vec3(.013*k.x,.291+1.4*u,.018*k.y),5.,h,t,sc,motion);vol*=1.28;col=cream;}
    rays=br;
  }else if(kind==5){
    float age=max(0.,t-5.965-.069*seed.y),speed=1.-exp(-2.94*age);
    float q=(.58+5.32*k.x)*speed;
    float coeff=sqrt(max(.0,1.-a*a));
    vec3 dir=vec3(cos(h)*coeff,a,sin(h)*coeff);
    if(k.z==0.||k.z==1.){
      q=(2.65+k.z*1.43+.057*k.y)*speed;
      dir=vec3(cos(h),sin(h),k.y*.047);
      if(k.z==1.)dir=dir.xzy;
    }
    p=origin+dir*q;p.y-=1.16*age*age;
    size=.011+.039*br;
    vol=grow(age,62.)*(.18+.91*glim+.51*br)*(1.-smoothstep(.19,1.72,age));
    col=mix(gold,cream,seed.x);if(k.z>3.)col=a<.0?sapphire:wine;
    rays=br;streak=3.54*exp(-age*3.4);orient=atan(-dot(dir,up),dot(dir,right));
  }else if(kind==17){
    float sc;vec3 data;
    float id=h;
    float v=fract(s.y+t*.31);
    float q=TAU*s.z+v*4.71+1.23*t;
    vec3 loc=vec3(.538*sin(q),.12+3.55*v,.506*cos(q));
    if(k.z<.48)loc=vec3(.458*sin(q),3.37+.048*k.x,.458*cos(q));
    p=pose(loc,0.,h,t,sc,data);
    p+=vec3(k.x,s.z,k.y)*.16*sc;
    col=mix(mod(h,2.)<.1?wine:ice,cream,step(.49,s.y));
    vol=sc*(.155+.29*br+.59*glim)*(.87+.63*music.x)*(.47+.53*sin(PI*v));
    size=.021+.044*br;
    if(h>1.)vol*=1.-smoothstep(3.67,4.61,t);
    rays=br;
  }else if(kind==18){
    float u=s.z;
    float tau=t-.43*u;
    float gate=smoothstep(5.87,6.18,tau)*(1.-smoothstep(7.63,8.81,t));
    float f=smoothstep(6.,7.98,tau);
    float theta=3.14159*h+15.35*f+.24*k.y+.22*u;
    float rr=(.28+1.35*sin(PI*f))*(.91+.087*k.y);
    p=polar(theta,rr,2.38+2.51*f+.128*k.y-.14*u);
    p.z-=.273*(1.-f);
    col=mix(h<.1?scarlet:ice,cream,step(.67,k.z));
    vol=gate*(.142+.64*br+.42*glim)*sq(1.-u);
    size=.021+.046*br;
    rays=br;
  }else if(kind==19){
    // Scalloped gold braid and two-tone velvet swags
    float b=a*TAU+spin+1.24*h;
    float u=fract(a*(9.-floor(4.*h)));
    float sag=sin(u*PI);
    float v=.066*k.x;
    float R=(.184+2.09*pow(1.-h,.88))*(.97+.039*sag);
    p=polar(b,R,.87+4.0*h-.249*sag+.029*s.z+.011*k.y);
    col=s.z<1.||s.z>2.?gold:wine;
    vol=(.165+1.21*pow(.5+.5*cos(b-yaw),3.))*(.28+.58*glim+.39*br)*(.91+.39*music.z);
    size=.021+.02*br;
    float birth=smoothstep(6.48+.86*h,7.51+.51*h,t);
    p=mix(origin,p,birth);vol*=birth*birth*birth;
  }else if(kind==20){
    float r=2.15,y=.104+.292*a;
    if(s.z<3.)y=.059+s.z*.032;
    else if(s.z<5.)y=.351+(s.z-3.)*.041;
    else if(s.z<7.)y=.113+.212*abs(sin(22.*h));
    else r+=.026*k.x;
    p=polar(h+spin,r,y);
    col=s.z>6.?wine:mix(gold,cream,seed.y);
    vol=(.077+.66*sq(.5+.5*cos(h+spin-yaw)))*(.12+.28*br+.138*glim);
    size=.021+.03*br;
    float on=grow(t-7.21,6.);
    p*=on;vol*=on;
  }else if(kind==21){
    float theta=15.9*h+spin;
    float u=a;
    float q=1.67*(1.-u);
    vec3 p1=vec3(.0,.257*u,0.);
    p1= u<.6?p1:vec3(.059*(1.-cos((u-.6)*8.6)),.154+.059*sin((u-.6)*8.6),.0);
    vec3 pos=polar(theta,.156+2.16*pow(1.-h,.89),.79+3.78*h);
    p1.z+=.017*k.x;
    p1.xz=turnG(-theta)*p1.xz;
    p=pos+p1;
    col=mod(u*6.,1.)<.5?wine:cream;
    vol=(.049+.66*sq(.5+.5*cos(theta-yaw)))*(.59+.54*glim)*grow(t-7.72-.12*h,15.);
    size=.043+.008*br;
  }else if(kind==22){
    // Two luminous wings stream off the guards as they re-form.
    float j=a,r=s.z;
    float u=clamp((t-8.-j*.48)*1.37,0.,1.);
    float progress=1.-pow(1.-u,2.);
    float theta=h*3.14159+.58*sin(PI*progress)+yaw+1.57;
    p=polar(theta,3.43*progress+.21*k.x,4.95-4.65*progress+1.15*sin(PI*progress)+.21*k.y);
    p.y+=smoothstep(.92,1.,u)*r*2.4;
    col=mix(h<.5?sapphire:wine,cream,step(.5,k.z));
    size=.016+.046*br;
    vol=(.12+.56*br+.42*glim)*grow(t-8.-j*.48,19.)*(1.-smoothstep(8.68,9.73,t));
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
        col=mix(vec3(.002,.106,.052),vec3(.005,.545,.237),u);
        col=mix(col,vec3(.857,.976,1.),tip*.44);
        if(k.w>1.)col=mix(jade,gold,u*u);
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
          mode=1.;size=.156*(1.-.384*h);extra=vec2(a,0.);
          col=mod(k.x,4.)==0.?gold:wine;vol=energy*(1.44+.61*music.z+.52*wave);
        }
      }
    }else{
      float theta=h*TAU*4.12+.03+.86*turn+.006*s.z;
      float rr=.159+2.071*pow(1.-h,.89)+.021*k.x;
      float yy=.64+3.98*h+.039*(a-2.)+.157*sin(2.*theta+h*7.);
      p=polar(theta,rr,yy);
      depth=.993+.54*cos(h*66.)+.117*sin(h*157.);
      front=.5+.5*cos(theta-yaw);
      col=mix(gold,cream,seed.y);
      float shimmer=exp(-sq(8.*sin(PI*(h*1.4-.24*time))));
      if(a==2.)col=wine;vol=(.06+.94*front*front)*(.18+.386*glim+.34*br)*(.81+1.68*shimmer+.51*wave);
      size=.021+.021*br;
      if(k.w>.5){
        mode=3.;orient=-.23+.078*sin(a+time);
        size=.144*(1.-.45*h);vol=(.157+.94*front*front)*(.79+.81*music.y+.62*wave);col=cream;
      }
    }
    // Two bands of lacquer and brass peel off the uniforms into each final tree limb.
    float side=step(.5,fract(a*4.4+seed.x));
    float delay=.129*seed.y+.114*abs(h-.48)+.06*fract(h*17.);
    float launch=smoothstep(5.867+delay,6.47+delay,t);
    float kappa=smoothstep(6.17+.232*h+delay,7.51+.285*h+delay,t);
    float swirl=(1.-kappa)*6.414;
    vec3 start=vec3(mix(-1.73,1.73,side)+.31*k.x,.39+3.17*seed.x,.27*s.z);
    vec3 arc=polar(side*PI+swirl+seed.y*.276,(.34+1.26*seed.x)*sin(PI*launch),.0);
    vec3 base=mix(start,origin,launch)+arc;
    vec3 dest=p;
    dest.xz=rot(swirl)*dest.xz;
    dest.y+=.65*sin(swirl*.7);
    p=mix(base,dest,kappa);
    float scatter=sin(PI*kappa);
    p+=scatter*vec3(.44*cos(ph),.33*sin(5.*ph),.27*sin(ph));
    col=mix(mix(side<.5?wine:sapphire,cream,step(.66,seed.x)),col,smoothstep(.15,.98,kappa));
    vol*=smoothstep(5.886+delay,6.327+delay,t)*(.125+.875*smoothstep(.13,1.,kappa));
    size*=.61+.39*kappa;
    vol*=smoothstep(.19,.84,length(p-eye));

  }else if(kind==11){
    float sy=mod(s.y+1.-.181*ct,12.)-1.;
    p=vec3(s.x+.193*sin(ph+ct),sy,s.z+.114*sin(ph+ct*.61));
    col=mix(ice,cream,step(.69,k.y));size=.014+.061*br;
    vol=(.095+.58*br)*(.38+.68*glim)*smoothstep(-.94,.78,p.y);
    rays=br;
    if(k.z==2.){mode=3.;size*=1.21;orient=ph+.61*ct;vol*=.66;}
  }else if(kind==12){
    float rad=.4+3.37*s.y;
    if(k.z<3.)rad=2.451+.105*k.z+.016*s.z;
    p=polar(s.x+.036*t,rad,.032+.018*seed.y);
    float hit=exp(-sq((rad-4.31*d)*3.8))+exp(-sq((rad-4.31*(d-4.))*3.8));
    col=mix(ice,gold,step(.47,k.y));
    vol=(wide+.71*beat(t-6.,2.))*(.062+.154*glim+.27*br+.63*hit)*(1.-smoothstep(2.59,3.72,rad));
    size=.015+.03*br;
 }else if(kind==6){
    p=vec3(0.,top,0.);
    float b=grow(t-7.928,19.8),blast=grow(d,16.2);
    if(s.x<1.5){
      float inhale=1.-.32*smoothstep(7.54,7.965,t)*(1.-smoothstep(8.,8.13,t));
      float scale=(.767*b+.233*blast)*inhale;
      mode=s.x<.5?2.:0.;
      size=(s.x<.5?.886:1.83)*scale;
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
    size=b*(.041+.041*seed.y);
    vol=b*(1.-smoothstep(.39,1.42+.51*k.z,age))*(.69+.53*glim);
    vol*=s.z==0.?4.1:.87*(1.-s.z);
  }

  if(uReflect<.0){
    float h0=max(p.y,0.);
    p.y=-p.y;
    vol*=.33*exp(-h0*.26)*smoothstep(.015,.22,h0)*(.6+.4*wide);
    if(kind==12||kind==11||kind==5)vol=0.;
    if(kind==6||kind==7)vol*=.39;
    size*=1.26;
  }
  vec3 v=p-eye;
  float z=dot(v,forward);if(z<.12||vol<.00008){gl_Position=vec4(3,3,0,1);gl_PointSize=1.;return;}
  vec2 screen=vec2(dot(v,right)*.5625,dot(v,up))*lens;
  gl_Position=vec4(screen,z-.048,z);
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
