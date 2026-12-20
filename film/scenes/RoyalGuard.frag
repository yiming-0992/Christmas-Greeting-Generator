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

    vec2 p=q*1.17;
    float dist=length(p);
    float spec=exp(-sq(9.*length(p+vec2(.36,.41))))+.68*exp(-sq(17.*length(p+vec2(.17,.57))));
    float rim=exp(-abs(dist-.89)*23.);
    c=light*(.14+.64*sq(dist)+1.26*rim+.65*max(0.,-p.y));
    c+=vec3(1.,.76,.48)*light.r*(1.7*spec+.46*exp(-sq(12.*(p.y+.09*sin(p.x*6.+t)))));
    c*=1.-smoothstep(.91,1.,dist);
  }else if(look.y>1.5 && look.y<2.5){
    // 八芒切割宝石：相邻两根尖角长度交替，十六个切面分别受光。
    float theta=atan(q.x,q.y)+.082*sin(1.4*t);
    float sector=floor(theta/(PI/4.)+.5);
    float phi=theta-sector*PI/4.;
    float outer=mix(.91,.586,mod(sector,2.));
    float edge=.214;
    float edgeRadius=outer*edge*sin(PI/8.)/(edge*sin(PI/8.-abs(phi))+outer*sin(abs(phi)));
    float u=r/edgeRadius;
    float facet=.5+.5*sin(sector*2.63+1.36*t+sign(phi)*1.45);
    float gloss=exp(-sq(8.*(u-.51-.44*sin(3.3*t+sector))));
    vec3 metal=mix(vec3(.68,.26,.041),vec3(1.,.92,.55),facet);
    vec3 shine=metal*(.42+facet*1.15+gloss*.35)+vec3(1.,.91,.64)*(2.14*exp(-abs(u-.954)*36.)+1.82*exp(-abs(phi)*94.));
    c=shine*light.r*(1.-smoothstep(.975,1.,u))+light*(2.47*exp(-rr*31.)+.20*exp(-r*3.));

  }else if(look.y>3.5){
    vec2 b=rot(extra.x)*q;
    vec2 xy=rot(.49)*(b-vec2(-.119,.433));
    float d=length(xy*vec2(2.86,4.49));
    float base=1.-smoothstep(.83,1.,d);
    float stem=(1.-smoothstep(.036,.069,abs(b.x-.14)))*smoothstep(-.75,-.69,b.y)*(1.-smoothstep(.28,.34,b.y));
    vec2 v=b-vec2(.147,-.716);
    float flag=(1.-smoothstep(.054,.084,abs(v.x-.33*sin(v.y*4.31))))*smoothstep(-.023,.046,v.y)*(1.-smoothstep(.51,.618,v.y));
    c=light*(max(max(stem,flag),base)*1.07+.13*exp(-rr*3.));
  }else if(look.y>2.5){
    vec2 p=rot(extra.x)*q;
    float d=abs(p.x)*1.7+abs(p.y);
    c=light*(.26+.53*step(.0,p.x)+.92*exp(-abs(d-.86)*19.))*(1.-smoothstep(.79,1.,d));
  }
  c=mix(c,light*.153*(1.-smoothstep(.74,1.,r)),smoothstep(.31,.93,look.z));
  frag=vec4(c*(1.-smoothstep(.91,1.,r)),1.);
}
