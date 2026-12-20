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
    // 菲涅耳玻璃球，折射坐标中生成两条星系旋臂和三层微星。
    vec2 p=q*1.19;
    float d=length(p),nz=sqrt(max(0.,1.-d*d));
    vec2 v=rot(.42+extra.x*.47)*p*(1.45+.8*nz);
    v.y*=1.73;
    float dist=length(v);
    float a=atan(v.y,v.x)+dist*3.73-t*.89;
    float swirl=exp(-sq(sin(a)*3.7));
    vec3 tint=mix(light,light.brg,.28+.28*sin(dist*4.+t));
    vec3 neb=tint*(.138+swirl*1.24)*exp(-dist*1.11);
    for(int i=0;i<3;i++){
      vec2 b=rot(t*.23+float(i))*v*(13.+float(i)*18.);
      float star=hash(floor(b));
      vec2 f=fract(b)-.5;
      neb+=min(1.,length(light))*vec3(.96,.79,.51)*exp(-dot(f,f)*60.)*step(.845,star)*(.35+swirl)*nz;
    }
    float rim=1.56*exp(-abs(d-.946)*36.)+.42*pow(d,4.);
    float spec=1.82*exp(-sq((length(p+vec2(.32,.48)))*14.));
    spec+=.94*exp(-sq((length(p-vec2(.53,.49)))*19.));
    c=(.084*light+neb+rim*light+min(1.,length(light))*(spec+1.92*exp(-dist*6.))*vec3(1.,.88,.69))*(1.-smoothstep(.93,1.,d));
    c+=light*.07*exp(-r*4.);
    vec2 b=abs(q);
    float pole=exp(-46.*(b.x+b.y*.098))+exp(-46.*(b.y+b.x*.098));
    c+=vec3(1.,.67,.27)*light.r*(pole*2.3+exp(-rr*46.));

  }else if(look.y>1.5 && look.y<2.5){
    // 八芒切割宝石：相邻两根尖角长度交替，十六个切面分别受光。
    float theta=atan(q.x,q.y)+.082*sin(1.4*t);
    float sector=floor(theta/(PI/4.)+.5);
    float phi=theta-sector*PI/4.;
    float outer=mix(.904,.493,mod(sector,2.));
    float edge=.167;
    float edgeRadius=outer*edge*sin(PI/8.)/(edge*sin(PI/8.-abs(phi))+outer*sin(abs(phi)));
    float u=r/edgeRadius;
    float facet=.5+.5*sin(sector*2.63+1.36*t+sign(phi)*1.45);
    float gloss=exp(-sq(8.*(u-.51-.44*sin(3.3*t+sector))));
    vec3 metal=mix(vec3(.68,.26,.041),vec3(1.,.92,.55),facet);
    vec3 shine=metal*(.42+facet*1.15+gloss*.35)+vec3(1.,.91,.64)*(2.14*exp(-abs(u-.954)*36.)+1.82*exp(-abs(phi)*94.));
    c=shine*light.r*(1.-smoothstep(.975,1.,u))+light*(2.47*exp(-rr*31.)+.20*exp(-r*3.));
  }else if(look.y>3.5 && look.y<4.5){
    // 金鳞、分叉尾鳍。
    vec2 v=rot(extra.x)*q;
    float f=length((v-vec2(.18,0.))*vec2(1.46,4.63));
    float tail=(1.-smoothstep(-.39,-.31,v.x))*smoothstep(-.86,-.59,v.x);
    tail*=1.-smoothstep(.0,.06,abs(v.y)-abs(v.x+.31)*.82);

    float eye=1.-smoothstep(.046,.082,length(v-vec2(.572,-.039)));
    float fin=1.-smoothstep(.012,.05,abs(v.y+.22)+abs(v.x+.056)*.43);
    c=light*(tail*.77+.43*fin+(1.-smoothstep(.8,1.,f))*(.34+.53*exp(-f*2.)+.51*exp(-sq((v.y+.088)*18.)))*(1.-.91*eye));
  }else if(look.y>4.5 && look.y<5.5){
    vec2 v=rot(extra.x)*q;
    float theta=atan(v.x,v.y);
    float edge=.52+.29*cos(theta*5.);
    float d=r/edge;
    c=light*((1.-smoothstep(.9,1.,d))*(.32+.95*exp(-d*3.))+1.3*exp(-40.*abs(d-.93))+.43*exp(-rr*5.));
  }else if(look.y>5.5){
    c=light*(.062*exp(-rr*1.9)+.89*exp(-abs(r-.781)*28.)*(.39+.54*abs(q.y))+.94*exp(-sq(length(q+vec2(.35,.54))*11.)));
  }else if(look.y>2.5){
    vec2 p=rot(extra.x)*q;
    float d=abs(p.x)*1.7+abs(p.y);
    c=light*(.26+.53*step(.0,p.x)+.92*exp(-abs(d-.86)*19.))*(1.-smoothstep(.79,1.,d));
  }
  c=mix(c,light*.153*(1.-smoothstep(.74,1.,r)),smoothstep(.31,.93,look.z));
  frag=vec4(c*(1.-smoothstep(.91,1.,r)),1.);
}
