#version 300 es
precision highp float;
flat in vec3 light;
flat in vec4 look;
flat in vec2 extra;
uniform float t;
out vec4 frag;
const float PI=3.14159265;
float sq(float x){return x*x;}
float hash(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  if(look.w>1.){q=rot(-extra.x)*q;q.y*=look.w;}
  float rr=dot(q,q); if(rr>=1.)discard;
  float r=sqrt(rr);
  float rays=pow(max(0.,1.-min(abs(q.x),abs(q.y))*16.),3.)*sq(1.-r);
  float power=exp(-rr*13.)+.111*exp(-rr*4.)+look.x*rays;
  vec3 c=light*power;
  if(look.y>.5 && look.y<1.5){

    // 开口下垂的小金铃，卷边和摆锤各自拥有高光。
    vec2 p=rot(extra.x)*q;
    float y=p.y,x=p.x;
    float w=.31+.29*pow(smoothstep(-.17,.46,y),2.)-.28*pow(1.-smoothstep(-.58,-.28,y),2.);
    float inside=(1.-smoothstep(w-.04,w+.02,abs(x)))*smoothstep(-.64,-.48,y)*(1.-smoothstep(.44,.49,y));
    float rim=exp(-sq(29.*(length(vec2(x*.9,(y-.46)*3.1))-.53)));
    float spec=exp(-sq(9.*(x/w+.44)));
    float clapper=1.-smoothstep(.11,.154,length(p-vec2(.0,.624)));
    c=light*(inside*(.19+.91*spec+.53*abs(x/w)+1.2*exp(-sq((y-.31)*36.)))+rim+clapper);
  }else if(look.y>1.5 && look.y<2.5){
    float a=atan(q.x,q.y)+.18*sin(1.06*t);
    float phi=mod(a+PI/6.,PI/3.)-PI/6.;
    float side=abs(phi);
    float edge=.854/(cos(side)+4.9*sin(side));
    float u=r/edge;
    float filigree=exp(-abs(u-.912)*39.)+.49*exp(-abs(u-.742)*57.);
    float pearl=exp(-sq((r-.359-.093*cos(a*6.))*142.));
    float spike=exp(-abs(sin(18.*a))*24.)*exp(-sq((r-.317)*6.));
    c=light*(2.2*filigree+1.72*pearl+.93*spike+3.1*exp(-rr*53.)+.24*exp(-rr*6.));
    c+=vec3(1.,.44,.104)*light.r*(.32+.36*sign(phi))*(1.-smoothstep(.8,.94,u));
  }else if(look.y>2.5){
    vec2 p=rot(extra.x)*q;
    float d=abs(p.x)*1.7+abs(p.y);
    c=light*(.26+.53*step(.0,p.x)+.92*exp(-abs(d-.86)*19.))*(1.-smoothstep(.79,1.,d));
  }
  c=mix(c,light*.153*(1.-smoothstep(.74,1.,r)),smoothstep(.31,.93,look.z));
  frag=vec4(c*(1.-smoothstep(.91,1.,r)),1.);
}
