#version 300 es
precision highp float;
layout(location=0) in vec3 local;
layout(location=1) in vec2 props;
layout(location=2) in vec3 normal;
layout(location=3) in vec4 loc;
layout(location=4) in vec4 orient;
layout(location=5) in vec4 rig;
uniform vec3 eye,right,up,forward;
uniform float t,lens,mirror;
out vec3 world,uv3,norm;
flat out float mat,tag;
out float glow;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 p=local,n=normal;
 mat=props.x;tag=orient.w;uv3=p;
 int j=int(props.y+.01);
 float sway=sin(t*4.7+tag);
 if(j==4||j==5){
  float side=j==4?1.:-1.;
  float amp=.73*sin(t*19.+.48)+.163*sin(t*38.);
  float a=side*(.27+amp*(1.-.68*smoothstep(7.95,8.91,t)));
  p.xy=rot(a)*p.xy;n.xy=rot(a)*n.xy;
 }else if(j==6){
  float a=.14*sin(t*9.+p.z*3.);
  p.yz=rot(a)*p.yz;n.yz=rot(a)*n.yz;
 }else if(j==7){
  float a=.18*sin(t*4.+tag);p.xy=rot(a)*(p.xy-vec2(.36,.27))+vec2(.36,.27);
  n.xy=rot(a)*n.xy;
 }else if(j==8||j==9){
  float side=j==8?1.:-1.,k=side*(rig.z+.125*sway);
  p.xy=rot(k)*(p.xy-vec2(.31*side,.65))+vec2(.31*side,.65);
  n.xy=rot(k)*n.xy;
 }else if(j==1||j==2||j==3){
  if(j==2){
   float blink=sin(t*3.7+tag*2.4);
   p.y=1.118+(p.y-1.118)*(1.-.934*smoothstep(.966,1.,blink));
  }
  if(j==3){p.xy=rot(sway*.086)*(p.xy-vec2(0.,1.37))+vec2(0.,1.37);n.xy=rot(sway*.086)*n.xy;}
  p.y-=.899;
  p.xy=rot(.058*sway)*p.xy;n.xy=rot(.058*sway)*n.xy;
  p.yz=rot(-rig.y)*p.yz;n.yz=rot(-rig.y)*n.yz;
  p.xz=rot(-rig.x)*p.xz;n.xz=rot(-rig.x)*n.xz;p.y+=.899;
 }
 // Pose, scale and place each miniature. Depth stays shared with the particle pass.
 p.xy=rot(orient.z)*p.xy;n.xy=rot(orient.z)*n.xy;
 p.yz=rot(-orient.y)*p.yz;n.yz=rot(-orient.y)*n.yz;
 p.xz=rot(-orient.x)*p.xz;n.xz=rot(-orient.x)*n.xz;
 world=loc.xyz+p*loc.w;world.y*=mirror;n.y*=mirror;norm=n;
 vec3 v=world-eye;float z=dot(v,forward);
 gl_Position=vec4(vec2(.5625*dot(v,right),dot(v,up))*lens,z-.048,z);
 glow=rig.w;
 if(loc.w<=.0005)gl_Position=vec4(3.,3.,0.,1.);
}
