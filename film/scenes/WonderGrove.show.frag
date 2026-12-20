#version 300 es
precision highp float;
in vec3 world,uv3,norm;
flat in float mat,tag;
in float glow;
out vec4 color;
uniform vec3 eye;
uniform float t,mirror;
uniform vec4 amp;
const float PI=3.14159265;
const vec3 gilt=vec3(1.,.493,.087),pearl=vec3(1.,.88,.696),rosy=vec3(1.,.088,.155);
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.32,73.17)))*4357.12);}
float line(float x,float r){return 1.-smoothstep(r,r+max(.0006,fwidth(x)),abs(x));}
float heart(vec2 p){
 p.x=abs(p.x);
 return 1.-smoothstep(1.,1.06,length(vec2(p.x,p.y-.62*sqrt(p.x))));
}
vec3 pigment(int m){
 if(m==0)return vec3(.005,.009,.025);
 if(m==1)return gilt;
 if(m==2)return pearl;
 if(m==3)return vec3(.67,.011,.033);
 if(m==4)return vec3(.005,.234,.261);
 if(m==5)return vec3(.013,.469,.524);
 if(m==6)return vec3(1.,.363,.327);
 if(m==7)return vec3(1.,.577,.304);
 if(m==8)return vec3(.086,.018,.019);
 if(m==9)return vec3(.367,.086,.361);
 if(m==10)return mix(vec3(.28,.062,.308),vec3(.813,.297,.341),smoothstep(-.1,.1,sin(uv3.y*32.+uv3.x*5.)));
 if(m==11)return vec3(.854,.235,.058);
 if(m==12)return vec3(.175,.055,.079);
 if(m==13)return vec3(.107,.429,.211);
 if(m==14)return vec3(.294,.445,.521);
 if(m==15)return vec3(.334,.064,.163);
 if(m==16)return vec3(.031,.038,.091);
 if(m==17)return vec3(.771,.058,.278);
 if(m==18)return vec3(.686,.319,.058);
 if(m==19)return vec3(.324,.168,.061);
 if(m==20)return vec3(.051,.168,.121);
 if(m==21)return mix(vec3(.036,.114,.113),vec3(.047,.298,.174),.5+.5*sin(tag));
 if(m==22)return vec3(.67,.032,.095);
 if(m==23)return vec3(.027,.031,.069);
 if(m==24)return vec3(.021,.481,.636);
 if(m==25)return vec3(.991,.219,.084);
 if(m==26)return vec3(.979,.643,.193);
 return vec3(1.);
}
void main(){
 vec3 V=normalize(eye-world),N=normalize(norm);
 if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(mix(vec3(.45,.87,.73),vec3(.37,.88,-.88),smoothstep(4.,7.58,t))),R=reflect(-V,N);
 float dv=clamp(dot(N,V),0.,1.),fres=pow(1.-dv,3.3);
 float key=clamp(.42+.58*dot(L,N),0.,1.);
 float s=pow(max(0.,dot(R,L)),51.)+.4*pow(max(0.,dot(R,normalize(vec3(-.65,.39,-.77)))),38.);
 float back=pow(max(0.,dot(N,normalize(vec3(-.69,.36,-.71)))),3.);
 int i=int(mat+.1);
 vec3 p=pigment(i);
 float spec=.122,emit=0.;
 if(i==0){spec=.92;p*=.43;}
 if(i==27){emit=.7;}
 if(i==18||i==24||i==25||i==26){emit=.29+.16*amp.x+.24*glow;spec=.31;}
 if(i==21)p*=.52+.48*key;
 if(i==23){
   float f=atan(uv3.x,uv3.z);
   p=mix(vec3(.013,.007,.023),vec3(.052,.022,.05),.5+.5*sin(f*18.+uv3.y));
   spec=.024;
 }
 if(i==30){
   // A woven checkerboard picnic rug, inlaid borders, gold vines and a rosette
   vec2 q=uv3.xz;float r=length(q);
   float a=atan(q.y,q.x);
   float sqr=mod(floor((q.x+q.y)*2.24)+floor((q.x-q.y)*2.24),2.);
   p=mix(vec3(.208,.016,.056),vec3(.502,.062,.097),sqr);
   float brocade=cos(21.*a)+sin(27.*r);
   if(r>2.17)p=vec3(.018,.086,.127);
   if(r>2.67)p=vec3(.311,.014,.062);
   float cord=line(r-2.19,.019)+line(r-2.61,.023)+line(r-2.68,.016)+line(r-2.79,.021)+line(r-.87,.009);
   float trim=line(r-2.4-.137*sin(a*24.),.013)+line(r-2.4+.137*sin(a*24.),.013);
   float lace=line(r-.61-.36*cos(a*9.),.017);
   p=mix(p,gilt,sat(cord+trim+lace)*.88);
   p*=.69+.045*brocade+.083*sin(q.x*680.)+.073*cos(q.y*512.);
   for(int j=0;j<4;j++){
     vec2 foot=j==0?vec2(-1.14,.015):j==1?vec2(0.,-.35):j==2?vec2(1.14,0.):vec2(.31,.77);
     p*=1.-.83*exp(-9.*dot(q-foot,q-foot))*(1.-smoothstep(3.3,5.,t));
   }
   spec=.02;
 }
 if(i==31){
  vec2 q=uv3.xy;
  bool red=mod(tag,2.)<1.;
  vec3 ink=red?vec3(.74,.006,.022):vec3(.012,.014,.039);
  p=vec3(1.,.824,.575);
  if(abs(q.x)>.414||abs(q.y)>.635)p=gilt;
  if(abs(q.x)>.427||abs(q.y)>.655)p=pearl;
  vec2 a=q*4.2;
  float v=red?heart(a):max(heart(vec2(a.x,-a.y)),step(abs(a.x),.18)*step(a.y,.0)*step(-1.1,a.y));
  if(length(vec2(abs(q.x)-.339,abs(q.y)-.535))<.043)v=1.;
  p=mix(p,ink,v);
 }
 if(i==32){
   float a=atan(uv3.x,uv3.z);
   p=mix(vec3(.042,.29,.24),vec3(.006,.147,.197),smoothstep(-.09,.09,sin(a*16.)));
 }
 if(i==33){p=mix(vec3(.487,.021,.156),vec3(.881,.092,.29),smoothstep(-.07,.07,sin(atan(uv3.x,uv3.z)*12.)));}
 vec3 base=p*(vec3(.156,.176,.247)+vec3(.785,.671,.586)*key+.058*N.y+emit);
 base+=vec3(.81,.317,.127)*back*.235+vec3(.18,.61,.92)*fres*.29+s*spec*pearl;
 if(i==1){
   float stripe=.742*pow(abs(sin(R.x*5.1+R.z*2.18)),18.);
   base=gilt*(.15+.31*key+.14*abs(R.y)+stripe+1.25*s+1.12*fres)+pearl*(.88*s+.049+.12*amp.x);
 }
 if(i==21||i==20||i==23)base*=.41;
 if(i==22)base+=vec3(.11,.007,.001);
 if(i==28)base=vec3(.032,.014,.019);
 if(i==29)base=vec3(1.91,1.26,.537);
 if(i==44)base=vec3(.078,.014,.005)+.055*s;
 if(i==34)base=vec3(.005,.042,.039)*(.57+.16*sin(uv3.x*3.14+uv3.z)+.21*hash(floor(uv3.xz*57.)));
 if(i==35)base=vec3(.019,.09,.11)*(.6+.4*key);
 if(i==36)base=vec3(.513,.11,.36);
 if(i==37)base=vec3(.089,.347,.432);
 if(i==38)base=vec3(.62,.192,.099);
 if(i==39)base=vec3(.015,.011,.024);
 if(i==40)base=vec3(.072,.033,.037);
 if(i==41)base=vec3(.011,.006,.019);
 if(i==42)base=vec3(.016,.011,.026);
 if(i==43)base=vec3(.026,.117,.13);
 base+=vec3(.043,.025,.012)*glow*(.3+key);
 float farMist=smoothstep(5.4,15.,length(eye-world));
 base=mix(base,vec3(.015,.065,.086),farMist*.6);
 color=vec4(base*(mirror<0.?.182:1.),1.);
}
