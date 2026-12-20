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
uniform vec3 path[68];
const float PI=3.14159265,TAU=6.28318531,top=5.08;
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
  const vec3 berry=vec3(1.,.036,.161),lavender=vec3(.568,.24,1.),mint=vec3(.087,1.,.742);
  float early=1.-smoothstep(6.39,7.97,t);
  float phase=smoothstep(2.51,6.14,t);
  if(kind==23){
  // Luminous moss floor and bluebells along the playing-card lane
  float r=2.823+3.58*a;
  p=polar(h+.009*k.x,r,.011+.015*k.y);
  if(k.z<3.){
    float u=s.z;
    p.y+=.26*sq(u)*k.y;
    p.x+=.066*u*sin(1.21*t+ph);
  }
  col=mix(jade,ice,k.y);
  float ripple=exp(-sq((r-2.84-2.73*mod(t,1.55))*2.74));
  vol=early*(.013+.096*br+.047*glim+.138*ripple)*(.41+.65*glim);
  size=.029+.072*br;
  if(k.z==4.&&seed.y>.951){col=gold;rays=2.;vol*=4.5;}
 }else if(kind==24){
  float u=s.z;
  float r=.019+.063*a;
  vec3 anchor;
  vec3 dir,up;
  if(k.z<2.){
    float theta=h*TAU;
    anchor=polar(theta,4.18+.33*sin(8.*theta),1.9+.478*sin(theta*9.+.04*t)+.22*sin(t*.7+theta));
    dir=vec3(cos(theta),0.,-sin(theta));up=vec3(0.,1.,0.);
  }else{
    anchor=vec3((h*2.-1.)*1.277,.87+.437*sin(h*7.6+t*5.),.581+.544*cos(t*3.33+h*8.));
    dir=vec3(1,0,0);up=vec3(0,1,0);
  }
  float b=abs(sin(4.1*t+ph));
  p=anchor+dir*(r*cos(u*TAU))+up*(r*sin(u*TAU));
  col=mix(cream,gold,step(.54,k.y));
  vol=.27*early*(.21+.52*b+.29*br);
  size=.019+.026*br;
  if(a<.08){vol*=3.;rays=2.;size*=1.67;}
 }else if(kind==25){
  float side=sign(s.y),u=s.z;
  float theta=h+4.8*t;
  float x=3.67+u*1.31+.36*cos(theta)+.16*k.x;
  float y=.29+u*(1.2+1.28*k.y)+.19*sin(theta);
  p=vec3(side*x,y,-1.64+.61*k.x);
  p.xz=rot(-yaw)*p.xz;
  col=k.z<2.?mint:k.z<4.?lavender:cream;
  size=.014+.037*br;
  vol=grow(t-8.58-.75*u,5.)*(.058+.37*br+.09*glim)*(.49+.58*music.x+.93*music.w)*(1.-u);
  rays=br;
 }else if(kind==26){
  // Gold feathers leave an orbit around the treetop.
  float phi=h+.7*t;
  float r=.61+.044*s.z;
  p=vec3(r*sin(phi),5.03+.19*cos(phi)+.03*s.z,r*cos(phi));
  p.xy=rot(.21)*vec2(p.x,p.y-5.03)+vec2(0,5.03);
  p.xz=rot(-yaw)*p.xz;
  col=mix(gold,cream,seed.y);
  size=.012+.025*br;
  vol=grow(t-8.01,7.)*(.095+.215*br+.29*glim)*(.57+.62*music.x);
  rays=br;
 }else 
if(kind==20){
  float u=fract(h+t*1.09);
  float show=grow(t-9.18-u*.29,9.);
  float x=-3.301+.162*u+.069*sin(u*4.61);
  float y=1.336+.052*sin(2.73*t)-.544*u*u;
  p=vec3(x+s.y*.046,y,-.115+.041*s.z);
  if(k.z==2.){
    float a=TAU*k.x;
    p=vec3(-3.24+.47*u*cos(a),.84+.49*sin(PI*u)*seed.y,-.11+.37*u*sin(a));
  }
  p.xz=rot(-yaw)*p.xz;
  col=k.z==1.?mint:mix(gold,cream,seed.y);
  vol=show*(.152+.36*br+.28*glim)*(.87+.46*music.x);
  size=.011+.024*br;
  rays=br;
 }else if(kind==21){
  float u=fract(h+t*.39);
  float x=3.69+.89*u*sin(7.1*u+TAU*k.x);
  p=vec3(x+u*s.y*.53,1.08+u*1.87,-.12+s.z*.43);
  p.xz=rot(-yaw)*p.xz;
  vol=grow(t-8.67-u*.47,8.)*(.12+.49*glim+.39*br)*sq(1.-u);
  col=k.z<2.?gold:k.z==2.?berry:lavender;
  size=.019+.042*br;rays=br;
 }else if(kind==22){
  float u=a;
  float side=h<.5?1.:-1.;
  float q=u*4.91+2.23*t+5.1*seed.y;
  p=vec3(3.79*side+1.59*s.z,.082+.29*sq(sin(u*2.93))+.076*k.x,.657*sin(q)+.167*k.x);
  p.xz=rot(-yaw)*p.xz;
  vol=grow(t-8.19-.72*u,8.)*(.12+.236*glim+.141*br);
  col=k.z<2.?mint:k.z==2.?berry:gold;
  size=.021+.037*br;rays=br;
 }else 
if(kind==0||kind==1||kind==2||kind==10){
    float theta=a,front=.0;
    float turn=.18*d;
    if(kind==0||kind==1){
       float u=kind==0?s.z:1.;
       float w=sin(u*PI);
       float rib=kind==0?k.x:0.;
       float len=kind==0?k.y:k.x;
       theta=a+.436*(1.-u)+.134*rib*w+turn;
       float R=(.117+2.07*pow(1.-h,.94))*len*(.33+.76*pow(u,.83))*(1.+.11*cos(5.5*TAU*h));
       float Y=.358+4.28*h+(.508*sq(1.-u)-.166*w+.15*pow(u,5.)+.128*w*abs(rib)+.052*sin(a*5.))*(1.-.54*h);
       p=polar(theta,R,Y);
       front=.11+.89*pow(.5+.5*cos(theta-yaw),2.3);
       if(kind==0){
         float tip=smoothstep(.46,1.,u);
         col=mix(vec3(.003,.123,.082),vec3(.008,.636,.292),u);
         col=mix(col,mix(ice,mint,k.w),.61*tip);
         if(k.z>1.)col=mix(jade,cream,u*u);
         vol=front*(.27+.73*u)*(.191+.293*glim+.52*br)*(1.-.41*h)*(.87+.51*wave+.15*music.x);
         size=.027+.047*br;
         if(k.z>1.)size*=.66;
         if(seed.y>.982){col=mix(cream,gold,seed.x);size*=1.41;rays=glim*2.;vol*=1.72;}
       }else{
         p.y-=s.z*.195*(1.-.55*h);
         size=.013+.006*br;col=gold;vol=front*(.2+.36*glim);
         if(s.z>.999){
          mode=1.;size=.118*(1.-.41*h);
          col=mod(k.y,5.)<2.?berry:mod(k.y,5.)==2.?lavender:gold;
          vol=front*(.976+.51*music.z+.23*wave);
         }
       }
    }else if(kind==2){
       theta=4.35*TAU*h+.83*turn+.013*s.z;
       float R=.116+2.178*pow(1.-h,.951)+.039*k.x;
       p=polar(theta,R,.51+4.115*h+.023*(a-2.)+.101*sin(theta*2.+h*4.)+.028*k.z);
       front=sq(.5+.5*cos(theta-yaw));
       col=a>2.?mix(berry,lavender,k.y):mix(gold,cream,k.y);
       float comet=exp(-sq(9.*sin(PI*(h*2.8-t*.43))));
       vol=(.046+.954*front)*(.17+.38*glim+.31*br)*(.87+1.25*comet+.35*wave);
       size=.021+.031*br;rays=br;
    }else{
       theta=a*TAU+.073*d;
       float R=2.17-1.903*h;
       float edge=abs(sin(theta*(6.-floor(h*3.))));
       p=polar(theta,R+.018*k.x,.38+4.103*h-.082*edge+.026*k.y);
       col=mix(gold,cream,seed.x);
       size=.018+.024*br;front=.06+.94*sq(.5+.5*cos(theta-yaw));
       vol=front*(.21+.35*glim+.27*br);
    }
    // Birth from four whirling flocks which become the branches.
    float q=smoothstep(4.96+.92*h+.49*seed.y,7.18+.67*h+.14*seed.x,t);
    float off=mod(floor(a*11.+seed.x),4.)*PI*.5;
    float r=1.12+.716*seed.x;
    float tau=4.7*q+h*4.3+off;
    vec3 start=polar(tau,r,.42+h*2.73+1.296*sin(PI*q)+.45*seed.y);
    start.xz+=.29*vec2(cos(ph),sin(ph));
    p.xz=rot(4.91*(1.-q))*p.xz;
    p=mix(start,p,q);
    col=mix(mix(lavender,cream,step(.46,seed.y)),col,q);
    float appear=smoothstep(.01,.46,q)*(.144+.856*smoothstep(.48,.98,q));
    vol*=.78*appear*smoothstep(.29,1.44,length(p-eye));size*=.74+.26*q;
  }else if(kind==3||kind==17){
    float tail=pow(h,1.27)*(kind==3?65.:29.);
    int j=int(tail);
    vec3 root=mix(path[j],path[j+1],fract(tail));
    vec3 tangent=normalize(path[j]-path[j+1]+vec3(.0001));
    float turn=9.*h+4.*t;
    float width=.022+.28*h;
    vec3 wing=normalize(cross(tangent,normalize(vec3(.01,1.,.01))));
    vec3 delta=vec3(s.y,s.z,k.x);
    vec3 crosswing=cross(tangent,wing);
    vec3 hue=seed.x>.71?mint:gold;
    if(kind==3){
     float offset=(k.z-2.)*.073;
     p=root+delta*width+wing*offset;
     col=mix(hue,cream,seed.y);
     size=.009+.031*br;
     rays=br;
     vol=(.063+.29*br+.27*glim)*sq(1.-h)*(.61+.59*music.x);
    }else{
     float dir=k.z<2.?-1.:1.;
     float arc=.5+.19*sin(6.*h+t*4.);
     p=root+wing*dir*arc*(1.-h)+crosswing*(.136*sin(turn)+.02*s.y)+.042*delta;
     col=k.z==0.||k.z==2.?ice:cream;
     size=.01+.025*br;vol=(.076+.267*glim+.15*br)*(1.-h);
    }
    vol*=smoothstep(.92,1.37,t)*(1.-smoothstep(7.28,8.3,t))*smoothstep(.21,.86,length(p-eye));
  }else if(kind==4){
    float r=2.78+.068*k.x;
    p=polar(h,r,.064+.046*s.z);
    if(k.z==1.){p.y+=a*.134;p.xz*=1.+.019*sin(24.*h+t);}
    if(k.z==2.)p.xz*=.839+.055*sin(24.*h);
    col=mix(gold,cream,k.y);
    vol=early*(.06+.36*br+.28*glim)*(.83+.44*music.z);
    size=.014+.024*br;
  }else if(kind==5){
    float dist=3.12+4.48*s.z;
    p=polar(h+.036*t,dist,2.67+3.36*a+.148*sin(t+ph));
    col=k.z<2.?mint:k.z<4.?berry:cream;
    size=.04+.11*br;
    vol=early*(.118+.75*br)*(.34+.83*glim);
    rays=br;
  }else if(kind==8){
    float age=t-2.464-.31*k.x;
    float f=1.-exp(-max(0.,age)*1.69);
    vec3 root=vec3(0.,.49,.1);
    vec3 tip=polar(h+f*4.64,(.23+2.76*s.z),1.97+1.48*a);
    p=mix(root,tip,f);
    p.y-=.63*age*age;
    col=k.z<2.?lavender:k.z<3.?mint:cream;
    size=.022+.034*br;
    vol=grow(age,12.)*(.113+.41*glim)*smoothstep(.13,.65,p.y)*(1.-smoothstep(.21,2.12,age));
    rays=br;
  }else if(kind==9){
    float u=a;
    float r=4.01+.72*sin(PI*u)+.13*s.z;
    p=polar(h+u*.22,r,5.31-1.36*sin(PI*u)+.103*k.x);
    col=mix(gold,mint,seed.x);
    size=.028+.051*br;
    vol=early*(.084+.22*glim+.48*br);
  }else if(kind==14){
    float u=k.x;
    float phase=mod(k.y,19.)/19.;
    p=polar(h,s.z,7.99+1.22*a-u*(1.17+2.*phase));
    col=mix(ice,gold,step(.48,k.z));
    vol=early*(.057+.31*br+.21*glim)*(.29+.71*pow(u,3.));
    size=.019+.025*br;
    if(u>.979){size*=3.;vol*=3.5;rays=1.7;}
  }else if(kind==18){
    float age=t-5.967-.149*k.x;
    float R=(2.03+4.97*s.z)*(1.-exp(-2.514*max(.0,age)));
    p=vec3(.0,4.96,.1)+polar(h,R*sqrt(1.-a*a),a*R);
    p.y-=.676*age*age;
    col=k.z<2.?mint:k.z<3.?berry:cream;
    size=.014+.042*br;
    vol=grow(age,24.)*(.23+.62*glim+.32*br)*(1.-smoothstep(.34,1.82,age));
    rays=br;streak=2.94*exp(-max(0.,age)*2.61);orient=h;
  }else if(kind==19){
    float x=2.63+a*2.77;
    float z=.513*s.z;
    float v=fract(k.x+.26*t);
    p=vec3(sign(sin(h))*x,.089+v*(1.24+.53*glim),z+.14);
    col=k.z<2.?lavender:k.z<3.?gold:mint;
    size=.018+.046*br;rays=br*1.6;
    vol=grow(t-7.947-.29*k.y,6.)*(.069+.23*glim+.21*br)*(1.-v)*(.94+.38*music.x+.87*music.w);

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
      mode=0.;
      size=(s.x<.5?.886:1.83)*scale;
      col=vec3(1.,.659,.203);
      vol=.16*b*(.59+.32*blast+1.36*flash+1.87*echo+.34*music.y);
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
    if(i==1||i==3)col=mix(vec3(1.,.16,.4),pearl,.45*seed.y);
    float b=grow(u,40.);
    size=b*(.041+.041*seed.y);
    vol=b*(1.-smoothstep(.39,1.42+.51*k.z,age))*(.69+.53*glim);
    vol*=s.z==0.?4.1:.87*(1.-s.z);
  }

  if(uReflect<.0){vol*=smoothstep(7.34,8.47,t);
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
