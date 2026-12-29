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
const toon=function(s){s.uniforms.uPr=PR;s.uniforms.uFoc=FOC;
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
#ifdef KURUMA
varying vec3 vLp;varying vec3 vLn;varying vec3 vHx;varying float vWy;attribute vec3 hx;
#endif`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef KURUMA
vLp=position;vLn=normal;vHx=hx;vWy=(modelMatrix*vec4(position,1.)).y;
#endif`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${PRINT}
#ifdef KURUMA
varying vec3 vLp;varying vec3 vLn;varying vec3 vHx;varying float vWy;
float h3(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
#endif`).replace('#include <opaque_fragment>',`
#ifdef KURUMA
{vec3 N=normalize(normal),V2=normalize(vViewPosition);float nz=n3(vLp*vec3(7.,11.,7.)),fz=n3(vLp*31.);
#if KURUMA==1
 // 塗装の面。角に鋲、ふちに溝、角ははげて明るい
 if(vHx.x>.03){vec3 a=abs(vLn),q=abs(vLp);vec2 uv,h;if(a.x>a.y&&a.x>a.z){uv=q.yz;h=vHx.yz;}else if(a.y>a.z){uv=q.xz;h=vHx.xz;}else{uv=q.xy;h=vHx.xy;}
  vec2 e=h-uv;float m=min(e.x,e.y),w=fwidth(m)+.0012;
  if(min(h.x,h.y)>.075){float gr=1.-smoothstep(.0045,.0045+w,abs(m-.034));outgoingLight*=1.-.34*gr;
   outgoingLight*=1.+.16*smoothstep(.040,.046,m)*(1.-smoothstep(.046,.056,m));
   vec2 r=e-vec2(.068);float d=length(r),k=1.-smoothstep(.0165,.0165+w,d);outgoingLight=mix(outgoingLight,outgoingLight*(.62+.75*smoothstep(-.012,.012,-r.y-r.x*.3)),k);}
  float wear=smoothstep(.02,.0,m)*smoothstep(.42,.62,nz);outgoingLight=mix(outgoingLight,outgoingLight*.55+vec3(.42,.40,.38),wear*.55);}
 outgoingLight*=1.-.13*smoothstep(.62,.7,nz)*smoothstep(.45,.6,fz);
 float hl=dot(N,normalize(vec3(-.35,.8,.55)+V2));outgoingLight+=vec3(1.,.97,.9)*.20*smoothstep(.945,.955,hl);
#elif KURUMA==2
 // 鉄。横に走る明るい帯
 float y=N.y+.06*(nz-.5);outgoingLight*=mix(.66,1.12,smoothstep(-.28,-.2,y));outgoingLight+=vec3(.9,.96,1.)*.34*smoothstep(.34,.38,y)*(1.-smoothstep(.62,.66,y));outgoingLight*=.94+.1*fz;
#else
 // ゴムと黒い鉄
 outgoingLight+=vec3(.30,.30,.36)*.32*smoothstep(.25,.6,N.y);outgoingLight*=.9+.2*fz;
#endif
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
