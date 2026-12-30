// 画面全体の質感。three.jsの塗りの計算に手を加える。描く回数は増えない
// ・影は灰色でなく藍がかった色 ・はたらく車の面に、溝・鋲・はげ・つや・土ぼこり ・決まり手の瞬間だけ木版画
const LOOK=(()=>{
const T=THREE,PR={value:0},FOC={value:9},C=T.ShaderChunk;
C.gradientmap_pars_fragment=C.gradientmap_pars_fragment.replace('.r )','.rgb )');
// 版画の色。墨・藍・紙・朱の4色に分ける。farは遠さ(遠いほど紙に近づく)
const PRINT=`uniform float uPr;uniform float uFoc;
vec3 hanga(vec3 c,float far,vec2 p){float l=dot(c,vec3(.3,.59,.11));float g=fract(sin(dot(floor(p*.5),vec2(12.99,78.23)))*43758.5);l+=(g-.5)*.03;
vec3 paper=vec3(.955,.915,.81)-.025*g,ai=vec3(.27,.37,.49),usu=vec3(.70,.74,.72),ink=vec3(.12,.085,.09);
vec3 o=l<.25?ink:l<.47?ai:l<.64?usu:paper;float red=smoothstep(.31,.39,c.r-max(c.g,c.b));o=mix(o,vec3(.79,.22,.15)*(l<.3?.7:1.),red);
return mix(o,paper,far);}`;
const fin=(far)=>`#include <fog_fragment>
if(uPr>.001)gl_FragColor.rgb=mix(gl_FragColor.rgb,hanga(gl_FragColor.rgb,${far},gl_FragCoord.xy),uPr);`;
// 町の景色の柄。1木目 2葉 3岩 4瓦 5雪 6水 7壁 9草地 10石積み 12かや 13縄 14機体
const KES=`#ifdef KESHIKI
varying vec3 vKp;varying vec3 vKn;varying float vKw;
float kh(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float kn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 keshiki(vec3 c,vec3 p,vec3 N,float z){float n=kn(p*vec3(1.6,2.4,1.6));
#if KESHIKI==1
 float g=kn(p*vec3(15.,1.7,15.))*.6+kn(p*vec3(2.2,17.,9.))*.4;c*=.80+.36*g;c*=1.-.16*smoothstep(.66,.74,g);
#elif KESHIKI==2
 float s=kn(vec3(p.x*8.+p.y*2.,p.y*3.2,p.z*8.)),t=kn(p*vec3(3.,5.,3.));c*=mix(.70,1.24,s);c=mix(c,c*vec3(.62,.78,.86),smoothstep(.46,.62,t)*.7);c=mix(c,c*1.22+vec3(.05,.05,.0),smoothstep(.35,.9,N.y)*.5);
#elif KESHIKI==3
 float s=kn(p*vec3(2.1,4.6,2.1)),k=abs(kn(p*vec3(1.9,2.6,1.9))-.5),k2=abs(kn(p*vec3(3.7,3.1,3.7)+7.)-.5);c*=mix(.72,1.2,s);c*=.92+.14*smoothstep(-.5,.7,N.y);c=mix(c,c*.36,(1.-smoothstep(.006,.022,k))*.8);c=mix(c,c*.55,(1.-smoothstep(.004,.016,k2))*.6);c=mix(c,vec3(.45,.54,.30)*(.8+.4*s),smoothstep(.45,.75,N.y+.35*(n-.5))*.75);
#elif KESHIKI==4
 float a=abs(N.x)>abs(N.z)?p.z:p.x;float u=fract(a*5.5),v=fract(p.y*7.5+.0);c*=.80+.30*smoothstep(.0,.5,u)*smoothstep(1.,.62,u);c*=1.-.30*smoothstep(.80,.95,v);c*=.88+.24*n;
#elif KESHIKI==5
 float s=kn(p*vec3(1.1,1.7,1.1)),t=kn(p*vec3(5.,2.2,5.));c=mix(c,vec3(.66,.77,.88),smoothstep(.62,.36,s)*.42+.30*smoothstep(.55,.0,N.y));float ro=smoothstep(.62,.40,N.y)*smoothstep(.50,.60,t)*step(1.9,vKw);c=mix(c,vec3(.43,.46,.54)*(.7+.6*kn(p*7.)),ro*.8);c+=.05*smoothstep(.7,.8,kn(p*9.));
#elif KESHIKI==6
 float w=kn(vec3(p.x*.55+p.z*.2,p.z*3.6,1.)),w2=kn(vec3(p.x*1.5,p.z*8.,4.));c*=.80+.34*kn(vec3(p.x*.25,p.z*.9,2.));c=mix(c,vec3(.88,.94,.92),smoothstep(.66,.72,w)*.42+smoothstep(.72,.78,w2)*.28);c=mix(c,vec3(.16,.33,.44),smoothstep(.34,.26,w)*.35);
#elif KESHIKI==9
 float s=kn(vec3(p.x*3.,p.y*6.,p.z*9.));c*=.84+.30*s;c*=.92+.16*n;
#elif KESHIKI==10
 vec2 q=vec2(abs(N.x)>.7?p.z:p.x,p.y);float r=floor(q.y*3.4);q.x+=kh(vec3(r,3.,1.))*.6+.10*(kn(p*4.)-.5);float cx=q.x*2.3+r*.5,ci=floor(cx);vec2 e=vec2(fract(cx),fract(q.y*3.4));float ed=min(min(e.x,1.-e.x)*.44,min(e.y,1.-e.y)*.29);c*=.80+.36*kh(vec3(ci,r,5.));c*=.90+.2*kn(p*8.);c=mix(c*.42,c,smoothstep(.008,.034,ed));
#elif KESHIKI==12
 float s=kn(vec3(p.x*17.,p.y*4.,p.z*3.)),t=fract(p.y*2.6+n*.25);c*=.70+.52*s;c*=1.-.22*smoothstep(.86,.98,t);
#elif KESHIKI==13
 c*=.72+.4*smoothstep(-.5,.6,sin((p.x+p.y*1.3-p.z*.6)*26.));
#elif KESHIKI==14
 float y=p.y+.07*sin(p.x*2.6);c=mix(c,vec3(.33,.53,.60),smoothstep(-.17,-.18,y)*step(p.y,.6));c=mix(c,vec3(.72,.27,.20),smoothstep(-.10,-.11,y)*smoothstep(-.17,-.16,y)*step(p.y,.6));float s=kn(p*vec3(3.,9.,3.));c*=.92+.13*s;
#else
 float s=kn(p*vec3(7.,1.5,7.));c*=.88+.17*n+.05*s;c=mix(c,c*vec3(.80,.76,.72),smoothstep(.62,.8,s)*.35);
#endif
 // 地面のきわは少し暗く、遠いものは紙の色にとける
 c*=mix(.80,1.,smoothstep(.85,1.9,vKw));return mix(c,vec3(.95,.90,.80),.05+.14*smoothstep(18.,34.,z));}
#endif`;
const toon=function(s){s.uniforms.uPr=PR;s.uniforms.uFoc=FOC;
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
#ifdef KURUMA
varying vec3 vLp;varying vec3 vLn;varying vec3 vHx;varying float vWy;attribute vec3 hx;
#if KURUMA==9
attribute vec3 alp;attribute vec3 aln;attribute float aty;varying float vTy;
#endif
#endif
#ifdef KESHIKI
varying vec3 vKp;varying vec3 vKn;varying float vKw;
#endif`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef KURUMA
#if KURUMA==9
vLp=alp;vLn=aln;vTy=aty;
#else
vLp=position;vLn=normal;
#endif
vHx=hx;{vec4 wq=vec4(position,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWy=(modelMatrix*wq).y;}
#endif
#ifdef KESHIKI
vKp=position;vKn=normal;vKw=(modelMatrix*vec4(position,1.)).y;
#endif`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${PRINT}
#ifdef KURUMA
varying vec3 vLp;varying vec3 vLn;varying vec3 vHx;varying float vWy;
#if KURUMA==9
varying float vTy;
#endif
float h3(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
#endif
${KES}`).replace('#include <opaque_fragment>',`
#ifdef KESHIKI
outgoingLight=keshiki(outgoingLight,vKp,normalize(vKn),vViewPosition.z);
#endif
#ifdef KURUMA
#if KURUMA==9
int kty=int(vTy+.5);
#else
const int kty=KURUMA;
#endif
if(kty>0){vec3 N=normalize(normal),V2=normalize(vViewPosition);float nz=n3(vLp*vec3(7.,11.,7.)),fz=n3(vLp*31.);
if(kty==1){
 // 塗装の面。角に鋲、ふちに溝、角ははげて明るい
 if(vHx.x>.03){vec3 a=abs(vLn),q=abs(vLp);vec2 uv,h;if(a.x>a.y&&a.x>a.z){uv=q.yz;h=vHx.yz;}else if(a.y>a.z){uv=q.xz;h=vHx.xz;}else{uv=q.xy;h=vHx.xy;}
  vec2 e=h-uv;float m=min(e.x,e.y),w=fwidth(m)+.0012;
  if(min(h.x,h.y)>.075){float gr=1.-smoothstep(.0045,.0045+w,abs(m-.034));outgoingLight*=1.-.34*gr;
   outgoingLight*=1.+.16*smoothstep(.040,.046,m)*(1.-smoothstep(.046,.056,m));
   vec2 r=e-vec2(.068);float d=length(r),k=1.-smoothstep(.0165,.0165+w,d);outgoingLight=mix(outgoingLight,outgoingLight*(.62+.75*smoothstep(-.012,.012,-r.y-r.x*.3)),k);}
  float wear=smoothstep(.02,.0,m)*smoothstep(.42,.62,nz);outgoingLight=mix(outgoingLight,outgoingLight*.55+vec3(.42,.40,.38),wear*.55);}
 outgoingLight*=1.-.13*smoothstep(.62,.7,nz)*smoothstep(.45,.6,fz);
 float hl=dot(N,normalize(vec3(-.35,.8,.55)+V2));outgoingLight+=vec3(1.,.97,.9)*.20*smoothstep(.945,.955,hl);
}else if(kty==2){
 // 鉄。横に走る明るい帯
 float y=N.y+.06*(nz-.5);outgoingLight*=mix(.66,1.12,smoothstep(-.28,-.2,y));outgoingLight+=vec3(.9,.96,1.)*.34*smoothstep(.34,.38,y)*(1.-smoothstep(.62,.66,y));outgoingLight*=.94+.1*fz;
}else{
 // ゴムと黒い鉄
 outgoingLight+=vec3(.30,.30,.36)*.32*smoothstep(.25,.6,N.y);outgoingLight*=.9+.2*fz;}
 float rim=pow(1.-clamp(dot(N,V2),0.,1.),3.);outgoingLight+=vec3(1.,.72,.42)*.22*rim*smoothstep(-.1,.5,N.y);
 // 足もとの土ぼこり
 float du=smoothstep(.34,.02,vWy+.12*(nz-.5));outgoingLight=mix(outgoingLight,vec3(.60,.43,.27)*(.65+.5*fz),du*.42);}
#endif
#include <opaque_fragment>`).replace('#include <fog_fragment>',fin('.72*smoothstep(uFoc+1.6,uFoc+3.4,vViewPosition.z)'))};
const basic=function(s){s.uniforms.uPr=PR;s.uniforms.uFoc=FOC;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+PRINT).replace('#include <fog_fragment>',fin('.0'))};
T.MeshToonMaterial.prototype.onBeforeCompile=toon;T.MeshBasicMaterial.prototype.onBeforeCompile=basic;
return{PR,FOC,
 // 0〜1で木版画に近づける
 set print(v){PR.value=v},get print(){return PR.value}}
})();
