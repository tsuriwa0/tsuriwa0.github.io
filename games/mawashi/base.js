// 見せ方。three.jsで土俵と力士を描く。計算結果(sim.js)の記録を再生するだけで、勝敗には関わらない。
const V=(()=>{
const T=THREE,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>1-(1-k)**3;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R,S,C,W=[],gy,sun,crowd,dust=[],pops=[],W0=1,H0=1,shake=0,cheer=0;
const ramp=(()=>{const d=new Uint8Array([132,128,168,255,182,168,182,255,238,231,226,255,255,255,255,255]);const t=new T.DataTexture(d,4,1);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const cache={};
const mat=(c,o={})=>cache[c+JSON.stringify(o)]??=new T.MeshToonMaterial({color:c,gradientMap:ramp,...o});
const inkMat=w=>cache['ink'+w]??=(()=>{const m=new T.MeshBasicMaterial({color:0x1c1210,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normalize(normal)*${w.toFixed(4)};`)};m.customProgramCacheKey=()=>'ink'+w;m.userData.ink=w;return m})();
function mesh(g,m,p,x=0,y=0,z=0,ink=.014){const o=new T.Mesh(g,typeof m==='object'?m:mat(m));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;if(ink){const k=new T.Mesh(g,inkMat(ink));o.add(k)}p?.add(o);return o}
const sph=(r,a=24,b=18)=>new T.SphereGeometry(r,a,b),cap=(r,l)=>new T.CapsuleGeometry(r,l,8,18);
function lathe(pts,o={}){if(pts[0][1]>pts.at(-1)[1])pts=[...pts].reverse();const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],0)));const g=new T.LatheGeometry(c.getPoints(36).map(p=>new T.Vector2(Math.max(.001,p.x),p.y)),40);const a=g.attributes.position;
 for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);z*=o.z??1;if(o.f){x+=o.f(y,x)}a.setXYZ(i,x,y,z)}g.computeVertexNormals();return g}
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;

// ── 力士 ──
const SKIN=[0xf3bd92,0xe2a276],BELT=[0xd8402c,0x2d5fa8,0x8450b8],BELTD=[0xa42a1b,0x1d437c,0x5c3288];
function eyes(p,x,y,z,r,lid){for(const s of[1,-1]){const e=mesh(sph(r),0xfffaf0,p,x,y,z*s,.008);mesh(sph(r*.52),0x17100e,e,r*.62,-r*.05,0,0);mesh(sph(r*.17),0xffffff,e,r*1.08,r*.2,s*r*.12,0);if(lid){const b=mesh(cap(r*.3,r*1.5),lid,p,x+r*.3,y+r*.95,z*s,.006);b.rotation.set(Math.PI/2+s*.12,0,s*.0);b.rotation.x=Math.PI/2-s*.5}}}
function topknot(p,x,y){const h=0x1b1518;const b=mesh(sph(.17),h,p,x-.05,y,0);b.scale.set(1.15,.5,1);const k=mesh(cap(.05,.17),h,p,x+.0,y+.12,0);k.rotation.z=1.35;mesh(new T.TorusGeometry(.055,.018,8,16),0xf6efe0,p,x-.06,y+.12,0,0).rotation.y=Math.PI/2}
const HEAD={
 ishi(p){const g=new T.IcosahedronGeometry(.33,3),a=g.attributes.position,v=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const n=Math.sin(v.x*11+1)*Math.sin(v.y*9+2)*Math.sin(v.z*10);v.multiplyScalar(1+n*.09);v.y*=.95;a.setXYZ(i,v.x*1.05,v.y,v.z*1.02)}g.computeVertexNormals();
  const h=mesh(g,0x9a9a98,p,.05,.24,0,.018);
  for(const s of[1,-1]){const b=mesh(new T.BoxGeometry(.12,.07,.2),0x7d7d7c,h,.27,.1,.13*s,.01);b.rotation.set(-s*.35,0,-.2)}
  eyes(h,.29,.015,.125,.05);
  const m=mesh(cap(.022,.15),0x3b3634,h,.33,-.14,0,0);m.rotation.x=Math.PI/2;
  for(const[x,y,z,r]of[[-.1,.27,.1,.13],[-.2,.18,-.16,.12],[.02,.29,-.1,.09],[-.27,.02,.14,.08]]){const q=mesh(sph(r,12,8),0x7f9a4a,h,x,y,z,.006);q.scale.y=.45}
  const rope=0xe9d6a2;for(let i=0;i<26;i++){const t=i/26*TAU;const q=mesh(cap(.034,.05),rope,h,Math.cos(t)*.345,.185+Math.sin(t*2)*.008,Math.sin(t)*.345,.006);q.rotation.set(.7*Math.sin(t),-t,.75*Math.cos(t)+.4)}
  for(const t of[.55,-.55,1.5,-1.5]){const q=mesh(new T.BoxGeometry(.012,.13,.07),0xffffff,h,Math.cos(t)*.375,.09,Math.sin(t)*.375,.005);q.rotation.y=-t}
  topknot(h,-.02,.31)},
 kame(p){const G=0x6fa550,L=0xd9dc8c;const n=mesh(cap(.15,.34),G,p,.12,.1,0);n.rotation.z=-.85;for(let i=0;i<4;i++){const q=mesh(new T.TorusGeometry(.152,.014,6,24),0x4c7c3a,n,0,-.16+i*.1,0,0);q.rotation.x=Math.PI/2}
  for(let i=0;i<9;i++){const t=i/9*TAU;const q=mesh(sph(.12,10,8),i%2?0x8a6a35:0xa9833f,p,-.03+Math.cos(t)*.1,-.02,Math.sin(t)*.27,.01);q.scale.set(.9,.5,1)}
  const h=new T.Group();h.position.set(.36,.3,0);p.add(h);const s=mesh(sph(.235),G,h);s.scale.set(1.18,.9,1);const j=mesh(sph(.19),L,h,.08,-.075,0);j.scale.set(1.12,.62,.95);
  const b=mesh(new T.ConeGeometry(.1,.17,16),0xe0b64c,h,.29,-.005,0);b.rotation.z=-1.95;b.scale.z=1.25;
  const m=mesh(new T.TorusGeometry(.17,.009,6,20,2.3),0x2d3a1c,h,.1,-.055,0,0);m.rotation.set(Math.PI/2,0,-1.15);
  eyes(h,.13,.12,.135,.062,0x4c7c3a);for(const[x,y,z]of[[-.12,.16,.08],[-.16,.1,-.12],[-.05,.2,-.03]]){const q=mesh(sph(.035,8,6),0x4c7c3a,h,x,y,z,0);q.scale.y=.4}
  topknot(h,-.06,.2)}};
const BODY={
 anko(p,k){const g=lathe([[.36,-.06],[.5,.06],[.6,.24],[.6,.44],[.52,.64],[.47,.8],[.36,.94],[.18,1.02],[.05,1.04]],{z:.98,f:(y,x)=>.1*Math.exp(-(((y-.32)/.24)**2))*(x>0?1:.2)});mesh(g,SKIN[k],p,0,0,0,.02);
  for(const s of[1,-1]){const c=mesh(sph(.2),SKIN[k],p,.33,.66,.19*s,.0);c.scale.set(.75,.68,.98);const l=mesh(new T.TorusGeometry(.15,.011,6,20,2.2),0x9b5b3f,p,.42,.63,.19*s,0);l.rotation.set(0,Math.PI/2,0);l.rotation.z=Math.PI+.45;mesh(sph(.024,8,6),0xb86a52,p,.478,.665,.2*s,0);const u=mesh(sph(.2),SKIN[k],p,-.02,.8,.4*s,.016);u.scale.set(1,.9,.95)}
  mesh(sph(.035,10,8),0x8f4f38,p,.685,.29,0,0).scale.set(.4,1.3,.8);const f=mesh(new T.TorusGeometry(.42,.012,6,30,1.7),0x9b5b3f,p,.12,.5,0,0);f.rotation.set(Math.PI/2,0,-.85);return{sh:[.02,.78,.5],hd:[.06,1.0]}},
 soppu(p,k){const g=lathe([[.24,-.06],[.27,.08],[.265,.28],[.31,.48],[.37,.68],[.36,.82],[.24,.96],[.12,1.04],[.05,1.06]],{z:1.12});mesh(g,SKIN[k],p,0,0,0,.018);
  for(const s of[1,-1]){const c=mesh(sph(.15),SKIN[k],p,.22,.72,.15*s,.0);c.scale.set(.75,.65,1.05);mesh(sph(.02,8,6),0xb86a52,p,.335,.7,.17*s,0);const u=mesh(sph(.15),SKIN[k],p,0,.84,.36*s,.014);u.scale.set(1,.95,.95);
   for(let i=0;i<3;i++){const r=mesh(new T.TorusGeometry(.13,.009,5,12,1.3),0x9b5b3f,p,.17,.56-i*.075,.2*s,0);r.rotation.set(0,Math.PI/2-s*.75,s>0?.6:1.3)}
   for(let i=0;i<3;i++){const b=mesh(sph(.06,12,10),SKIN[k],p,.24-i*.002,.42-i*.105,.062*s,.005);b.scale.set(.55,.8,.95)}}
  return{sh:[.0,.82,.4],hd:[.03,1.02]}}};
const LEG={
 zou(p,s){const G=0x9c9aa6;const g=lathe([[.24,.08],[.27,-.05],[.235,-.25],[.225,-.42],[.27,-.56],[.29,-.63],[.2,-.65],[.02,-.65]]);mesh(g,G,p,0,0,0,.018);for(const y of[-.2,-.3,-.4])mesh(new T.TorusGeometry(.232,.01,6,28),0x716f7c,p,0,y,0,0).rotation.x=Math.PI/2;
  for(const t of[-.85,-.3,.3,.85]){const n=mesh(sph(.072,14,10),0xf4e7cc,p,Math.cos(t)*.262,-.585,Math.sin(t)*.262,.008);n.scale.set(.6,.85,.95);n.rotation.y=-t}},
 kaeru(p,s){const G=0x58b04a,L=0xc9e58a;const th=mesh(cap(.17,.24),G,p,.14,-.14,.07*s,.016);th.rotation.set(-.35*s,0,1.0);mesh(sph(.13),G,p,.29,-.2,.13*s,.014);const sh=mesh(cap(.095,.27),G,p,.13,-.39,.13*s,.014);sh.rotation.z=-.85;
  const f=new T.Shape();f.moveTo(-.12,-.06);f.quadraticCurveTo(.05,-.12,.36,-.27);f.quadraticCurveTo(.27,-.1,.44,0);f.quadraticCurveTo(.27,.1,.36,.27);f.quadraticCurveTo(.05,.12,-.12,.06);const e=new T.ExtrudeGeometry(f,{depth:.045,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:10});const w=mesh(e,L,p,.0,-.645,.13*s,.012);w.rotation.x=-Math.PI/2;
  for(const[x,z]of[[.36,.27],[.44,0],[.36,-.27]])mesh(sph(.058,12,10),G,p,x,-.6,.13*s+z,.01);for(const[x,y]of[[.05,-.02],[.16,-.08],[.24,-.02]])mesh(sph(.036,8,6),0x357a34,p,x,y,.235*s,0).scale.set(1,1,.5)}};
const fanTex=[0,1].map(k=>tex(256,256,(c)=>{const a=['#d8402c','#2d5fa8'][k];c.fillStyle='#fbf3e0';c.fillRect(0,0,256,256);c.strokeStyle='#e0cfa6';c.lineWidth=2;for(let i=-9;i<=9;i++){c.beginPath();c.moveTo(128,256);c.lineTo(128+i*22,0);c.stroke()}c.fillStyle=a;c.beginPath();c.arc(128,118,66,0,TAU);c.fill();c.fillStyle='#fbf3e0';for(let i=0;i<3;i++){c.save();c.translate(128,118);c.rotate(i*TAU/3);c.beginPath();c.arc(0,-26,21,0,TAU);c.fill();c.beginPath();c.moveTo(20,-26);c.quadraticCurveTo(24,14,-22,26);c.quadraticCurveTo(4,8,0,-8);c.fill();c.restore()}}));
const HAND={
 uchiwa(p,k,s){mesh(cap(.085,.2),SKIN[k],p,0,-.14,0,.012);for(let i=0;i<4;i++)mesh(new T.TorusGeometry(.088,.02,8,18),0xfbf6ea,p,0,-.08-i*.055,0,.004).rotation.x=Math.PI/2;
  const h=mesh(cap(.026,.2),0xd6a85a,p,0,-.36,0,.008);const f=new T.Group();f.position.set(0,-.66,0);f.rotation.y=s*.62;p.add(f);const g=new T.CylinderGeometry(.33,.33,.026,40);const m=mesh(g,[mat(0xd6a85a),new T.MeshToonMaterial({map:fanTex[k],gradientMap:ramp}),new T.MeshToonMaterial({map:fanTex[k],gradientMap:ramp})],f,0,0,0,.012);m.rotation.set(0,0,Math.PI/2);m.rotation.order='ZXY';mesh(new T.TorusGeometry(.33,.021,8,44),[0xb52f1f,0x1d437c][k],f,0,0,0,.007).rotation.y=Math.PI/2},
 kuma(p,k,s){const F=0x7a4a2a,D=0x5a331b;const g=lathe([[.1,.04],[.14,-.06],[.17,-.2],[.19,-.34],[.15,-.44],[.02,-.46]]);mesh(g,F,p,0,0,0,.015);for(let i=0;i<14;i++){const t=i*2.4,y=-.02-i*.024;const c=mesh(new T.ConeGeometry(.055,.15,7),i%3?F:D,p,Math.cos(t)*.14,y,Math.sin(t)*.14,.008);c.rotation.set(-Math.sin(t)*.7,0,Math.cos(t)*.7+Math.PI)}
  const h=mesh(sph(.215),F,p,0,-.5,0,.016);h.scale.set(1,1.02,1.12);const pd=mesh(sph(.12),0x2f1c12,p,.13,-.53,0,0);pd.scale.set(.6,.75,1);for(let i=0;i<4;i++){const z=(i-1.5)*.105;mesh(sph(.075,12,10),F,p,.05,-.67,z,.01);const c=mesh(new T.ConeGeometry(.034,.16,10),0xf5ead0,p,.09,-.775,z,.008);c.rotation.z=Math.PI+.35}}};
function belt(p,k,r,z){const g=lathe([[r*.9,-.17],[r+.035,-.13],[r+.055,0],[r+.045,.1],[r*.96,.14]],{z,f:(y,x)=>x>0?.04:0});mesh(g,BELT[k],p,0,0,0,.018);for(const y of[-.07,.0,.07]){const t=mesh(new T.TorusGeometry(r+.056-(Math.abs(y)*.22),.008,6,48),BELTD[k],p,.02,y,0,0);t.rotation.x=Math.PI/2;t.scale.y=z}
 const f=mesh(new T.BoxGeometry(.1,.34,.26,2,4,2),BELT[k],p,r+.05,-.14,0,.014);f.rotation.z=-.18;for(let i=-4;i<=4;i++){if(!i)continue;const q=mesh(cap(.013,.24),i%2?0xfbf3e0:BELT[k],p,(r+.075)*Math.cos(i*.13),-.27,(r+.075)*Math.sin(i*.13)*z,.005)}
 const n=mesh(sph(.12),BELT[k],p,-r-.06,.05,0,.014);n.scale.set(.75,.8,1.3);mesh(cap(.05,.18),BELTD[k],p,-r-.08,.15,.0,.01).rotation.x=.6}
function rikishi(b,k){const root=new T.Group(),tilt=new T.Group(),hip=new T.Group(),up=new T.Group();root.add(tilt);tilt.add(hip);hip.position.y=.66;hip.add(up);
 const big=b.body==='anko',r=big?.47:.29;belt(hip,k,r,big?.98:1.1);const j=BODY[b.body](up,k);up.position.y=.06;
 const head=new T.Group();head.position.set(...j.hd,0);up.add(head);HEAD[b.head](head);
 const legs=[1,-1].map(s=>{const g=new T.Group();g.position.set(0,0,s*(big?.3:.24));hip.add(g);LEG[b.legs](g,s);return g});
 const arms=[1,-1].map(s=>{const g=new T.Group();g.position.set(j.sh[0],j.sh[1],s*j.sh[2]);up.add(g);const u=mesh(cap(big?.13:.095,.2),SKIN[k],g,0,-.15,0,.014);const e=new T.Group();e.position.set(0,-.31,0);g.add(e);HAND[b.hand](e,k,s);return{g,e}});
 root.rotation.y=k?Math.PI:0;return{root,tilt,hip,up,head,legs,arms,b:{...b},k,pop:0}}
function setBuild(k,b){const o=W[k];if(o&&JSON.stringify(o.b)===JSON.stringify(b))return;if(o)S.remove(o.root);const n=rikishi(b,k);n.pop=1;W[k]=n;S.add(n.root);home(k)}
function home(k){W[k].root.position.set(k?1.25:-1.25,0,0)}

// ── 会場 ──
let yuka=[],dohyo=()=>{},hall=()=>{};
function arena(){
 S.background=new T.Color(0xf3c88f);S.fog=new T.Fog(0xf3c88f,15,40);
 const clay=tex(1024,1024,(c,w)=>{c.fillStyle='#d9b88e';c.fillRect(0,0,w,w);for(let i=0;i<9000;i++){c.fillStyle=`rgba(${rn()>.5?'255,235,200':'120,75,35'},${rn()*.13})`;c.fillRect(rn()*w,rn()*w,1+rn()*5,1+rn()*2)}c.lineCap='round';for(let i=0;i<70;i++){c.strokeStyle=`rgba(255,240,212,${.05+rn()*.07})`;c.lineWidth=2+rn()*3;c.beginPath();c.arc(512,512,60+i*8,rn()*6,rn()*6+2);c.stroke()}for(let r=150;r<505;r+=11){c.strokeStyle='rgba(128,84,44,.20)';c.lineWidth=2.5;c.beginPath();for(let q=0;q<=200;q++){const t=q/200*TAU,z=r+Math.sin(t*5+r*.05)*3+Math.sin(t*17+r)*1.2;c.lineTo(512+Math.cos(t)*z,512+Math.sin(t)*z)}c.stroke();c.strokeStyle='rgba(255,243,216,.30)';c.lineWidth=2;c.beginPath();for(let q=0;q<=200;q++){const t=q/200*TAU,z=r+3.4+Math.sin(t*5+r*.05)*3+Math.sin(t*17+r)*1.2;c.lineTo(512+Math.cos(t)*z,512+Math.sin(t)*z)}c.stroke()}const mk=c.createRadialGradient(512,512,40,512,512,330);mk.addColorStop(0,'rgba(126,80,40,.30)');mk.addColorStop(1,'rgba(126,80,40,0)');c.fillStyle=mk;c.fillRect(0,0,w,w);for(let i=0;i<46;i++){const x=512+(rn()-.5)*520,y=512+(rn()-.5)*330;c.save();c.translate(x,y);c.rotate(rn()*.5-.25);c.fillStyle='rgba(110,70,34,.20)';for(let j=0;j<4;j++)c.fillRect(j*13-26,-13,7,26);c.restore()}});
 const side=tex(512,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c39560');g.addColorStop(1,'#8d6237');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=`rgba(80,45,20,${rn()*.16})`;c.fillRect(rn()*w,rn()*h,10+rn()*40,1+rn()*2)}});
 const base=new T.Mesh(new T.CylinderGeometry(4.75,5.35,.66,4,1),[mat(0xffffff,{map:side}),new T.MeshToonMaterial({color:0xffffff}),mat(0xffffff)]);
 base.material[0]=new T.MeshToonMaterial({map:side,gradientMap:ramp});const wd=tex(512,512,(c,w)=>{c.fillStyle='#cfaa7c';c.fillRect(0,0,w,w);for(let i=0;i<5200;i++){c.fillStyle=`rgba(${rn()>.5?'255,236,204':'116,72,34'},${rn()*.14})`;c.fillRect(rn()*w,rn()*w,1+rn()*6,1+rn()*2)}});base.material[1]=new T.MeshToonMaterial({map:wd,gradientMap:ramp});base.rotation.y=Math.PI/4;base.position.y=-.335;base.receiveShadow=true;S.add(base);
 const top=new T.Mesh(new T.CircleGeometry(2.36,72),new T.MeshToonMaterial({map:clay,gradientMap:ramp}));top.rotation.x=-Math.PI/2;top.position.y=.004;top.receiveShadow=true;S.add(top);
 const wt=tex(1024,1024,(c,w)=>{c.fillStyle='rgba(96,178,222,.62)';c.fillRect(0,0,w,w);for(let i=0;i<26;i++){const x=rn()*w,y=rn()*w,r=50+rn()*110;c.fillStyle=`rgba(${rn()>.5?'70,150,205':'150,215,242'},.45)`;c.beginPath();c.ellipse(x,y,r*1.5,r*.6,0,0,TAU);c.fill()}c.lineCap='round';for(let i=0;i<34;i++){const x=rn()*w,y=rn()*w,l=50+rn()*130;c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=5+rn()*7;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.stroke()}});
 const wet=new T.Mesh(new T.CircleGeometry(2.36,72),new T.MeshBasicMaterial({map:wt,transparent:true,depthWrite:false}));wet.rotation.x=-Math.PI/2;wet.position.y=.009;wet.visible=false;S.add(wet);const tw=[],twi=[];dohyo=(id,R)=>{wet.visible=id==='sube';const k=R/2.3;for(const g of tw){g.position.x=g.userData.p[0]*k;g.position.z=g.userData.p[1]*k;g.scale.set(1,1,k);g.updateMatrix()}for(const m of twi){tw.forEach((g,i)=>m.setMatrixAt(i,g.matrix));m.instanceMatrix.needsUpdate=true}wet.scale.setScalar(k);lane.visible=k<.99};
 const lane=new T.Mesh(new T.RingGeometry(1.92,2.36,72),new T.MeshBasicMaterial({color:0xc9382a,transparent:true,opacity:.42,depthWrite:false}));lane.rotation.x=-Math.PI/2;lane.position.y=.007;lane.visible=false;S.add(lane);
 const st=tex(128,64,(c,w,h)=>{c.fillStyle='#e6cd8c';c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.strokeStyle=`rgba(${rn()>.5?'255,244,200':'140,105,45'},.35)`;c.beginPath();const y=rn()*h;c.moveTo(rn()*w,y);c.lineTo(rn()*w,y+rn()*4-2);c.stroke()}for(let i=-3;i<9;i++){c.strokeStyle='rgba(116,78,28,.75)';c.lineWidth=5;c.beginPath();c.moveTo(i*21,h);c.quadraticCurveTo(i*21+22,h/2,i*21+26,0);c.stroke();c.strokeStyle='rgba(255,246,206,.7)';c.lineWidth=3;c.beginPath();c.moveTo(i*21+7,h);c.quadraticCurveTo(i*21+29,h/2,i*21+33,0);c.stroke()}});const sm=new T.MeshToonMaterial({map:st,gradientMap:ramp});
 for(let i=0;i<20;i++){const a=(i+.5)/20*TAU,tk=[0,5,10,15].some(q=>Math.abs(((a-(q/20*TAU+.157))+9.42)%TAU-3.14)<.01);const g=new T.Group();g.position.set(Math.cos(a)*(2.42+(tk?.13:0)),.035,Math.sin(a)*(2.42+(tk?.13:0)));g.rotation.y=-a;g.userData.p=[g.position.x,g.position.z];g.updateMatrix();tw.push(g)}
 // 俵20個は同じ形なので、一度に描く
 {const c=new T.CapsuleGeometry(.082,.55,5,14).rotateX(Math.PI/2),q=new T.CapsuleGeometry(.092,.55,5,14).rotateX(Math.PI/2);const P=[],I=[];const r=[-.2,0,.2].map(z=>new T.TorusGeometry(.085,.013,6,18).translate(0,0,z));let n=0;const N=[];for(const g of r){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(const i of g.index.array)I.push(i+n);n+=g.attributes.position.count}const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(P,3));rg.setAttribute('normal',new T.Float32BufferAttribute(N,3));rg.setIndex(I);for(const[g,m,s]of[[c,sm,1],[q,new T.MeshBasicMaterial({color:0x1c1210,side:T.BackSide}),0],[rg,mat(0x9c7736),1]]){const o=new T.InstancedMesh(g,m,20);o.castShadow=o.receiveShadow=!!s;o.frustumCulled=false;tw.forEach((t,i)=>o.setMatrixAt(i,t.matrix));S.add(o);twi.push(o)}}
 for(const s of[1,-1]){const l=new T.Mesh(new T.PlaneGeometry(.07,.95),new T.MeshBasicMaterial({color:0xfffaf0}));l.rotation.x=-Math.PI/2;l.position.set(s*.38,.012,0);S.add(l)}
 const fg=tex(512,512,(c,w)=>{c.fillStyle='#fff';c.fillRect(0,0,w,w);for(let i=0;i<90;i++){const g=c.createRadialGradient(0,0,2,0,0,60);g.addColorStop(0,'rgba(60,50,70,.10)');g.addColorStop(1,'rgba(60,50,70,0)');c.save();c.translate(rn()*w,rn()*w);c.scale(1+rn(),.5);c.fillStyle=g;c.fillRect(-60,-60,120,120);c.restore()}c.lineCap='round';for(let i=0;i<1500;i++){c.strokeStyle=rn()>.45?'rgba(40,40,50,.17)':'rgba(255,255,255,.5)';c.lineWidth=1.5+rn()*1.6;const x=rn()*w,y=rn()*w;c.beginPath();c.moveTo(x,y);c.lineTo(x+rn()*5-2.5,y-4-rn()*8);c.stroke()}});fg.wrapS=fg.wrapT=T.RepeatWrapping;fg.repeat.set(13,9);const flc={},flm=c=>flc[c]??=new T.MeshToonMaterial({color:c,map:fg,gradientMap:ramp});const fl=new T.Mesh(new T.PlaneGeometry(60,40),flm(0xb9604a));fl.rotation.x=-Math.PI/2;fl.position.y=-.67;fl.receiveShadow=true;S.add(fl);const ROOF=[],STEP=[];yuka=[fl,base];
 // 客席
 const face=tex(256,128,c=>{c.fillStyle='#fff';c.fillRect(0,0,256,128);c.fillStyle='#2a1b18';for(const s of[-1,1]){c.beginPath();c.ellipse(64+s*13,62,3.4,5,0,0,TAU);c.fill();c.fillStyle='rgba(226,96,80,.4)';c.beginPath();c.ellipse(64+s*22,74,6,4,0,0,TAU);c.fill();c.fillStyle='#2a1b18'}c.fillStyle='#8a2c22';c.beginPath();c.ellipse(64,78,6,5,0,0,TAU);c.fill()});
 const N=330,hd=new T.InstancedMesh(sph(.2,12,8),new T.MeshToonMaterial({map:face,gradientMap:ramp}),N),bd=new T.InstancedMesh(new T.CapsuleGeometry(.24,.22,3,12),mat(0xffffff),N),hr=new T.InstancedMesh(sph(.21,10,6),mat(0xffffff),N);const cl=[0x7d4a4a,0x46566f,0x8a7448,0x5e4a6b,0x4f6a5b,0xa4614a,0x6d6d78],sk=[0xd9a682,0xc99470,0xe4b893],m=new T.Matrix4(),q=[];
 for(let i=0;i<N;i++){const row=i%6,n=(i/6|0);const x=(n-27)*.62+(row%2)*.3+rn()*.12;const z=-4.7-row*.95,y=-.35+row*.46;q.push([x,y,z,rn()*6]);hd.setColorAt(i,new T.Color(sk[rn()*3|0]).multiplyScalar(1.12-row*.03));bd.setColorAt(i,new T.Color(cl[rn()*7|0]).multiplyScalar(1.12-row*.03));hr.setColorAt(i,new T.Color(rn()>.18?0x1a1416:0x77706c))}
 // 鉢巻き・法被のえり・うちわ・笠を、ところどころに
 const pk=(f,n)=>{const o=[];for(let i=0;i<N;i++)if(f(i))o.push(i);return o.slice(0,n)},IB=pk(i=>(i*7)%5===1,N),IU=pk(i=>(i*11)%6===2,N),IK=pk(i=>(i*13)%11===4,N),IE=pk(i=>(i*5)%3!==1,N);
 const inst=(g,I,c,mt)=>{const o=new T.InstancedMesh(g,mt||mat(0xffffff),I.length);I.forEach((_,k)=>o.setColorAt(k,new T.Color(c[k%c.length])));S.add(o);return o};
 const eri=new T.TorusGeometry(.2,.035,5,12,Math.PI);eri.rotateZ(Math.PI);eri.scale(.8,1.25,1);
 const uw=new T.CylinderGeometry(.17,.17,.02,18);uw.rotateX(Math.PI/2);
 const ut=tex(128,128,c=>{c.fillStyle='#fffaf0';c.fillRect(0,0,128,128);c.fillStyle='#c9382a';c.font='900 74px "Yuji Syuku",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('力',64,68)});
 const kasa=new T.ConeGeometry(.34,.2,16);
 const ex=[[inst(new T.TorusGeometry(.198,.028,5,16).rotateX(1.42),IB,[0xffffff,0xfaf4e6,0xd8402c,0xffffff,0x3a62a8]),IB,.53,.0],[inst(eri,IE,[0xfaf4e6,0xd9c9a6,0xc9382a,0xfaf4e6,0x33507f]),IE,.29,.2],[inst(uw,IU,[0xffffff],[mat(0xd6a85a),new T.MeshToonMaterial({map:ut,gradientMap:ramp}),new T.MeshToonMaterial({map:ut,gradientMap:ramp})]),IU,.42,.3],[inst(kasa,IK,[0xd9b36a,0xc79a52]),IK,.66,0]];
 // 縦長の画面だけ、手前に観客の後ろ姿を置く
 const FN=16,fr=new T.Group(),fb=new T.InstancedMesh(cap(.3,.3),mat(0xffffff),FN),fh=new T.InstancedMesh(sph(.25,16,12),mat(0xffffff),FN),fk=new T.InstancedMesh(new T.TorusGeometry(.25,.035,6,20).rotateX(1.5),mat(0xffffff),FN),fq=[];for(let i=0;i<FN;i++){fq.push([(i-7.5)*.72+(rn()-.5)*.2,-.62-(i%2)*.2,5.6+(i%2)*.75,rn()*6]);fb.setColorAt(i,new T.Color([0x3f4f73,0x7d4a4a,0x4f6a5b,0x6d5a86,0x8a7448][i%5]));fh.setColorAt(i,new T.Color(0x211a1e));fk.setColorAt(i,new T.Color([0xffffff,0xd8402c,0xfaf4e6][i%3]))}fr.add(fb,fh,fk);S.add(fr);
 S.add(bd,hd,hr);crowd={hd,bd,hr,q,m,ex,fr,fq,fb,fh,fk};
 for(let r=0;r<6;r++){const b=new T.Mesh(new T.BoxGeometry(40,.46,.95),mat([0xb4543f,0xa34a38][r%2]));b.position.set(0,-.9+r*.46,-4.7-r*.95);b.receiveShadow=true;S.add(b);STEP.push(b)}
 // 提灯
 const lt=tex(256,256,(c,w)=>{const g=c.createLinearGradient(0,0,0,w);g.addColorStop(0,'#ffcf7d');g.addColorStop(.5,'#fff0c4');g.addColorStop(1,'#ffc164');c.fillStyle=g;c.fillRect(0,0,w,w);c.fillStyle='#c8382a';c.fillRect(0,0,w,34);c.fillRect(0,222,w,34);c.font='900 120px "Yuji Syuku",serif';c.textAlign='center';c.textBaseline='middle';for(const x of[0,128,256])c.fillText('祭'.replace('祭','力'),x,132);c.strokeStyle='rgba(150,80,20,.28)';for(let y=10;y<256;y+=15){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}});const lm=new T.MeshBasicMaterial({map:lt,fog:false});
 const lg=lathe([[.1,-.33],[.2,-.29],[.27,-.12],[.28,.05],[.24,.22],[.12,.32]]);const uv=lg.attributes.uv,ps=lg.attributes.position;for(let i=0;i<uv.count;i++)uv.setY(i,(ps.getY(i)+.33)/.65);
 for(let i=-6;i<=6;i++){const l=new T.Mesh(lg,lm);l.position.set(i*1.28,3.55-Math.cos(i*.26)*.28,-5.2);l.rotation.y=.3;S.add(l);ROOF.push(l,mesh(new T.CylinderGeometry(.11,.11,.05,16),0x1c1416,S,l.position.x,l.position.y+.33,-5.2,0))}
 // 吊り屋根の幕と房
 const cu=tex(1024,128,(c,w,h)=>{c.fillStyle='#6d43a0';c.fillRect(0,0,w,h);c.fillStyle='#fbf3e0';for(let i=0;i<8;i++){c.save();c.translate(64+i*128,66);for(let j=0;j<3;j++){c.rotate(TAU/3);c.beginPath();c.arc(0,-17,13,0,TAU);c.fill();c.beginPath();c.moveTo(12,-17);c.quadraticCurveTo(15,9,-14,16);c.quadraticCurveTo(3,5,0,-6);c.fill()}c.restore()}});
 const mk=new T.Mesh(new T.PlaneGeometry(6.4,.62,40,1),new T.MeshToonMaterial({map:cu,gradientMap:ramp,side:T.DoubleSide}));const mp=mk.geometry.attributes.position;for(let i=0;i<mp.count;i++){const x=mp.getX(i);mp.setZ(i,Math.sin(x*7)*.04);if(mp.getY(i)<0)mp.setY(i,mp.getY(i)+.13*Math.abs(Math.sin(x*.98)))}mk.geometry.computeVertexNormals();mk.position.set(0,3.75,-2.6);S.add(mk);ROOF.push(mk);
 const beam=mesh(new T.BoxGeometry(6.9,.2,.2),0x6b4326,S,0,4.12,-2.6,.02);ROOF.push(beam);
 for(const[x,c]of[[-3.2,0x2f8f7a],[3.2,0xd8402c]]){const g=new T.Group();g.position.set(x,3.2,-2.5);S.add(g);ROOF.push(g);mesh(sph(.13),c,g,0,.34,0);mesh(lathe([[.06,.28],[.13,.18],[.15,-.25],[.19,-.55],[.02,-.56]]),c,g)}
 // 屋外の会場では、屋根と提灯を外し、客席を3段にして景色を見せる
 const st0=STEP.map(b=>b.material);hall=o=>{for(const m of ROOF)m.visible=!o;STEP.forEach((b,i)=>{b.visible=!o||i<3;b.material=o?mat(o.st[i%2]):st0[i]});fl.material=flm(o?o.fl:0xb9604a);crowd.top=o?3:6};
 gyoji()}
function gyoji(){const g=new T.Group();g.position.set(0,0,-1.75);S.add(g);const A=0x2f7a6c,D=0x24594f,O=0xe2a23a,F=0xf0c39c;
 // 直垂。麻の葉のうすい地紋、白いえり、橙の菊とじ
 const kt=tex(256,256,c=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,256,256);c.strokeStyle='rgba(20,60,50,.20)';c.lineWidth=2.4;for(let y=-1;y<5;y++)for(let x=-1;x<9;x++){const X=x*32+(y%2?16:0),Y=y*64;c.beginPath();c.moveTo(X,Y+32);c.quadraticCurveTo(X+16,Y,X+32,Y+32);c.quadraticCurveTo(X+16,Y+64,X,Y+32);c.moveTo(X+16,Y+8);c.lineTo(X+16,Y+56);c.stroke()}});const kimono=new T.MeshToonMaterial({color:A,map:kt,gradientMap:ramp});
 mesh(lathe([[.38,0],[.35,.12],[.27,.42],[.225,.6]],{z:.86}),D,g);for(const x of[-.16,-.05,.06,.17]){const q=mesh(new T.BoxGeometry(.012,.5,.012),0x173e37,g,x*1.25,.28,.27,0);q.rotation.set(-.22,0,x*.55)}
 mesh(lathe([[.235,.56],[.25,.72],[.235,.9],[.15,1.03],[.05,1.06]],{z:.86}),kimono,g);mesh(new T.CylinderGeometry(.243,.243,.075,28),O,g,0,.62,0,.01).scale.z=.88;
 for(const s of[-1,1]){const e=mesh(new T.BoxGeometry(.05,.34,.03),0xfbf5e6,g,s*.055,.93,.19,.006);e.rotation.set(-.28,0,s*.38);mesh(sph(.032,12,8),O,g,s*.13,.8,.21,.006)}
 const h=new T.Group();h.position.set(0,1.21,0);g.add(h);const fc=mesh(sph(.172),F,h);fc.scale.set(.96,1.04,.95);for(const s of[-1,1]){mesh(sph(.036,10,8),F,h,s*.166,-.01,0,.008);const e=mesh(sph(.021,10,8),0x17100e,h,s*.06,.01,.156,0);e.scale.set(1,1.3,.5);const b=mesh(cap(.0085,.05),0x2a1b18,h,s*.063,.062,.15,0);b.rotation.set(0,0,Math.PI/2-s*.18);const c=mesh(sph(.03,10,8),0xe9a183,h,s*.095,-.045,.133,0);c.scale.set(1,.65,.3)}
 mesh(sph(.017,8,6),0xe3ac84,h,0,-.022,.168,0);const mo=mesh(cap(.0085,.036),0x8c3a2c,h,0,-.072,.152,0);mo.rotation.z=Math.PI/2;
 const hr=mesh(new T.SphereGeometry(.18,22,12,0,TAU,0,Math.PI*.46),0x1b1518,h,0,.012,-.012,.008);hr.rotation.x=-.22;
 // 烏帽子。後ろへ折れた、たての長い形
 const eb=new T.Shape();eb.moveTo(-.135,0);eb.quadraticCurveTo(-.15,.17,-.06,.3);eb.quadraticCurveTo(.02,.37,.1,.27);eb.quadraticCurveTo(.15,.14,.135,0);eb.closePath();const eg=new T.ExtrudeGeometry(eb,{depth:.13,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:3,curveSegments:14});eg.translate(0,0,-.065);const em=mesh(eg,0x221b20,h,0,.115,-.02,.01);em.rotation.x=-.16;mesh(new T.TorusGeometry(.148,.014,8,26),0xf6efe0,h,0,.118,0,.004).rotation.x=Math.PI/2-.16;for(const s of[-1,1]){const q=mesh(cap(.007,.2),0xf6efe0,h,s*.142,-.02,.075,0);q.rotation.set(.35,0,s*.36)}
 for(const s of[-1,1]){const a=new T.Group();a.position.set(s*.22,.9,.02);g.add(a);mesh(lathe([[.07,.02],[.1,-.15],[.19,-.4],[.02,-.42]]),kimono,a);const cu=mesh(new T.TorusGeometry(.183,.012,8,26),O,a,0,-.392,0,0);cu.rotation.x=Math.PI/2;mesh(sph(.06),F,a,0,-.45,0);if(s>0){const f=new T.Group();f.position.set(0,-.62,.05);a.add(f);
  // 軍配
  const w=new T.Shape();w.moveTo(0,.12);w.bezierCurveTo(.05,.17,.2,.13,.19,.02);w.bezierCurveTo(.18,-.03,.13,-.05,.13,-.08);w.bezierCurveTo(.13,-.12,.18,-.13,.17,-.2);w.bezierCurveTo(.15,-.3,.04,-.28,0,-.24);w.bezierCurveTo(-.04,-.28,-.15,-.3,-.17,-.2);w.bezierCurveTo(-.18,-.13,-.13,-.12,-.13,-.08);w.bezierCurveTo(-.13,-.05,-.18,-.03,-.19,.02);w.bezierCurveTo(-.2,.13,-.05,.17,0,.12);const q=mesh(new T.ExtrudeGeometry(w,{depth:.022,bevelEnabled:false,curveSegments:10}),0x231a1e,f,0,-.04,0,.01);mesh(sph(.06,14,10),0xd8402c,f,0,-.1,.026,0).scale.set(1,1,.14);mesh(cap(.016,.34),0xd6a85a,f,0,-.06,.028,.004);const tb=mesh(cap(.008,.2),0xc9382a,f,.03,.22,.03,0);tb.rotation.z=.4}(g.userData.a??=[]).push(a);a.rotation.z=s*.25}gy=g;if(!window.NOMT)MATOME.pack(g,new Set(g.userData.a))}

// ── 効果 ──
const puff=tex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,240,214,.95)');g.addColorStop(.6,'rgba(236,205,160,.5)');g.addColorStop(1,'rgba(236,205,160,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
const glow=tex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.55,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
const star=tex(256,256,c=>{c.translate(128,128);for(const[r,f]of[[124,'#d8402c'],[104,'#ffd65a'],[74,'#fffdf2']]){c.fillStyle=f;c.beginPath();for(let i=0;i<22;i++){const a=i/22*TAU,q=i%2?r*.55:r*(.8+.2*Math.sin(i*5));c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill()}});
const words={};const word=q=>words[q]??=tex(512,256,c=>{const t=LANG.plain(LANG.t(q)),n=[...t].reduce((a,x)=>a+(x<"\u0300"?.6:1),0);c.font=`900 ${Math.min(170,470/n)}px "Yuji Syuku","Ma Shan Zheng",serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.translate(256,132);c.rotate(-.1);c.strokeStyle='#1c1210';c.lineWidth=34;c.strokeText(t,0,0);c.strokeStyle='#fffaf0';c.lineWidth=18;c.strokeText(t,0,0);c.fillStyle='#d8402c';c.strokeStyle='#d8402c';c.lineWidth=5;c.strokeText(t,0,0);c.fillText(t,0,0)});
function fxInit(){for(let i=0;i<70;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false}));s.visible=false;S.add(s);dust.push({s,l:0})}}
let di=0;function puffAt(x,y,z,n,pw=1,col=0xffffff){for(let i=0;i<n;i++){const d=dust[di++%dust.length];d.s.material.color.set(col);d.s.material.map=col===0xffffff?puff:glow;const a=rn()*TAU;d.s.position.set(x+Math.cos(a)*.15,y+.05,z+Math.sin(a)*.3);d.v=[Math.cos(a)*pw*(.5+rn()),.4+rn()*.8*pw,Math.sin(a)*pw*.6];d.l=d.m=.5+rn()*.5;d.z=.25+rn()*.35;d.s.visible=true}}
function pop(map,x,y,z,size,life,asp=1){const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false}));s.position.set(x,y,z);s.renderOrder=9;S.add(s);pops.push({s,l:life,m:life,size,asp})}
function fxStep(dt){for(const d of dust){if(d.l<=0)continue;d.l-=dt;if(d.l<=0){d.s.visible=false;continue}const k=d.l/d.m;d.s.position.x+=d.v[0]*dt;d.s.position.y+=d.v[1]*dt*k;d.s.position.z+=d.v[2]*dt;d.s.scale.setScalar(d.z*(2-k));d.s.material.opacity=k*.8}
 pops=pops.filter(p=>{p.l-=dt;if(p.l<=0){S.remove(p.s);p.s.material.dispose();return false}const k=1-p.l/p.m,z=p.size*(k<.18?ease(k/.18)*1.12:1.12-.12*Math.min(1,(k-.18)*4));p.s.scale.set(z*p.asp,z,1);p.s.material.opacity=Math.min(1,p.l/p.m*3);return true})}

// ── 姿勢 ──
function pose(w,o){// o:{x,y,z,lean,roll,step,arm:[l,r],grip,under,shiko,win}
 const t=o.t;w.root.position.set(o.x,o.y||0,o.z||0);w.tilt.rotation.set(o.roll||0,0,-clamp(o.lean,-2,7)*.62);w.root.rotation.y=(w.k?Math.PI:0)+(w.k?1:-1)*(o.yaw||0);w.head.rotation.y=(w.k?1:-1)*(o.look??.5);w.hip.rotation.z=-clamp(o.lean,-1.2,1.2)*.38;w.up.rotation.z=o.under?-.42:0;w.head.rotation.z=o.under?-.1:.12+clamp(o.lean,-.6,.8)*.7;
 w.up.scale.set(1+Math.sin(t*2.4+w.k)*.008,1+Math.sin(t*2.4+w.k)*.012,1);
 w.legs.forEach((g,i)=>{const s=i?1:-1,p=Math.sin(o.step*9+(i?Math.PI:0));g.rotation.z=clamp(o.lean,-1.2,1.2)*.75+p*.24*(o.walk||0)+(i?-.16:.14);g.position.y=Math.max(0,p)*.07*(o.walk||0);g.rotation.x=0;
  if(o.shiko&&i===0){const q=o.shiko;g.rotation.x=-1.25*q;w.tilt.rotation.x=(w.k?-1:1)*0+.28*q}});
 const fan=w.b.hand==='uchiwa';
 w.arms.forEach((a,i)=>{const s=i?-1:1,h=o.arm?.[i]||0;let z,e;if(o.win){z=i?2.6:.5;e=i?.25:.9}else if(o.flail){z=2.2+Math.sin(t*22+i*2)*.7;e=.4}else if(o.grip){z=.92;e=.42}else if(o.idle){z=.35;e=.75}else if(fan){z=mix(.75,1.5,h);e=mix(1.35,.05,h)}else{z=1.02+Math.sin(t*7+i)*.07;e=.5}
  a.g.rotation.set((o.grip?-.1:-.24)*-s*-1*(o.idle?1.4:1),0,z);a.e.rotation.z=e});
 if(w.pop>0){const q=1+Math.sin(w.pop*Math.PI)*.16;w.root.scale.setScalar(q)}else w.root.scale.setScalar(1)}

// ── 再生 ──
let play=null,tm=0,camM='idle',camK=0;
const OUT=2.0;
function start(r,o={}){play={r,t:o.from??0,sp:o.speed??1,ei:0,done:o.done,on:o.on,replay:!!o.replay,outP:0,end:r.t,fin:false};while(play.ei<r.ev.length&&r.ev[play.ei].t<play.t)play.ei++}
function sample(r,t,j){const f=clamp(t*60,0,r.fr.length-1),i=f|0,k=f-i,a=r.fr[i][j],b=r.fr[Math.min(r.fr.length-1,i+1)][j];return a.map((v,q)=>mix(v,b[q],k))}
function fire(e,r){const s=j=>sample(r,e.t,j);const mid=(s(0)[0]+s(1)[0])/2;
 if(e.type==='clash'){pop(star,mid,1.25,.7,1.7,.45);pop(word('ドン'),mid,2.2,.6,1.0,.8,2);puffAt(mid,0,.1,14,1.5);shake=.5;cheer=1}
 if(e.type==='hit'){const o=s(1-e.who);const d=e.who?-1:1;pop(star,o[0]-d*.45,1.3+(e.side?.12:-.1),.6,e.h>.6?.75:.4,.22);if(e.h>.6)shake=Math.max(shake,.16);puffAt(o[0]+d*.2,0,.2,3,.6)}
 if(e.type==='grip'){puffAt(mid,0,.2,8,1);shake=.22}
 if(e.type==='try'){shake=.3;puffAt(mid,0,.3,8,1)}
 if(e.type==='throw'){pop(word('それっ'),mid,2.25,.6,.95,.9,2);cheer=1}
 play.on?.(e)}
function step(dt){tm+=dt;let any=false;
 if(play){const p=play,r=p.r;const slow=!p.replay&&p.t>r.t-.35&&p.t<r.t+.35?.45:1;p.t+=dt*p.sp*slow;while(p.ei<r.ev.length&&r.ev[p.ei].t<=p.t){fire(r.ev[p.ei],r);p.ei++}
  const lose=r.win<0?-1:1-r.win,q=clamp((p.t-r.t)/1.15,0,1),late=Math.max(0,p.t-r.t);
  for(let j=0;j<2;j++){const a=sample(r,p.t,j),d=j?-1:1;const near=clamp(1.9-Math.abs(sample(r,p.t,1)[0]-sample(r,p.t,0)[0]),0,.5)*2;a[0]-=d*.27*near;const o={t:tm,x:a[0],lean:a[1],arm:[0,0],grip:a[3]>.5,under:a[5]>.5,step:a[0]*2.2+p.t*.55,walk:clamp(Math.abs(a[4])*1.6+.12,0,1),yaw:.16,look:.55,z:(j?.13:-.13)*near};
   for(const e of r.ev)if(e.type==='hit'&&e.who===j){const u=p.t-e.t;if(u>-.09&&u<.26)o.arm[e.side]=u<0?1+u/.09:1-u/.26}
   if(j===lose&&late>0){const e=ease(q);if(!p.boom&&q>.5){p.boom=1;puffAt(a[0]-d*1.2,-.1,.2,18,1.6);shake=.6;cheer=1;p.on?.({type:'fall'})}
    if(r.how==='nage'){o.x=a[0]+d*e*1.35;o.z=e*.95;o.y=Math.sin(q*Math.PI)*.62+(q>.8?.22*(q-.8)*5:0);o.lean=mix(a[1],2.95/.62,e);o.flail=q<.9;o.grip=false}
    else if(/tao/.test(r.how)){o.lean=mix(a[1],-2.35,e);o.x=a[0]-d*e*.35;o.y=e*.16;o.flail=q<.8;o.grip=false}
    else{const x=a[0]-d*e*1.75;o.x=x;const off=clamp((Math.abs(x)-3.2)/.5,0,1);o.y=-.5*off*off+.12*e;o.lean=mix(a[1],-2.35,ease(clamp(q*1.3-.3,0,1)));o.flail=q<.85;o.grip=false}}
   else if(late>0&&lose>=0){o.lean=mix(a[1],0,ease(clamp(late/.6,0,1)));o.grip=o.grip&&late<.12;o.yaw=.16+.5*clamp(late/.8,0,1);if(late>.75)o.win=true;o.walk=0;o.under=false}
   pose(W[j],o)}
  const m=(W[0].root.position.x+W[1].root.position.x)/2;gy.position.x=mix(gy.position.x,m*.75,dt*2);if(r.win>=0&&late>.5){const a=gy.userData.a[1];const want=r.win?1.7:-1.9;a.rotation.z=mix(a.rotation.z,want,dt*8)}
  if(!p.fin&&p.t>r.t+OUT){p.fin=true;const f=p.done;f?.()}
 }else{gy.position.x=mix(gy.position.x,0,dt*3);gy.userData.a[1].rotation.z=mix(gy.userData.a[1].rotation.z,.25,dt*6);
  for(const w of W){const c=(tm*.5+w.k*1.7)%4.2,q=c<1.1&&!calm?Math.sin(clamp(c/1.1,0,1)*Math.PI):0;if(q>0)w.st=1;else if(w.st){w.st=0;puffAt(w.root.position.x,0,.35,4,.7)}pose(w,{t:tm,x:w.k?1.25:-1.25,lean:.05,step:0,walk:0,idle:true,shiko:q*.55,yaw:.55,look:.35})}}
 for(const w of W)w.pop=Math.max(0,w.pop-dt*3.2);fxStep(dt);cheer=Math.max(0,cheer-dt*.35);shake=Math.max(0,shake-dt*1.8);
 crowd.q.forEach(([x,y,z,f],i)=>{const u=calm?0:Math.abs(Math.sin(tm*(3+cheer*6)+f))*(.02+cheer*.2);const m=crowd.m;m.makeTranslation(x,y+u,z);crowd.bd.setMatrixAt(i,m);m.makeTranslation(x,y+.46+u,z);crowd.hd.setMatrixAt(i,m);m.makeTranslation(x,y+.52+u,z-.05);crowd.hr.setMatrixAt(i,m)});for(const k of['bd','hd','hr'])crowd[k].instanceMatrix.needsUpdate=true;
 camera(dt)}
const cp=new T.Vector3(0,2,8),ct=new T.Vector3(0,1,0);
function camera(dt){const asp=W0/H0;C.aspect=asp;const m=(W[0].root.position.x+W[1].root.position.x)/2;let half,yaw,pit,ty,cx;
 if(!play){half=2.3;yaw=0;pit=.12;ty=1.16;cx=0}else if(play.replay){half=1.85;yaw=play.r.win===1?-.5:.5;pit=.1;ty=.85;cx=clamp(m,-2.4,2.4)}else{half=2.5;yaw=.14*Math.sin(tm*.18);pit=.17;ty=1.1;cx=m*.62}
 const vf=C.fov*Math.PI/360;const d=Math.max(half/(Math.tan(vf)*asp),1.62/Math.tan(vf));const k=play?.t===undefined?1:1-Math.exp(-dt*4);const kk=camM==='cut'?1:1-Math.exp(-dt*4.5);camM='';
 const want=new T.Vector3(cx+Math.sin(yaw)*d,ty+Math.sin(pit)*d,Math.cos(yaw)*Math.cos(pit)*d);cp.lerp(want,kk);ct.lerp(new T.Vector3(cx,ty,0),kk);C.position.copy(cp);const s=calm?0:shake*.09;C.position.x+=Math.sin(tm*61)*s;C.position.y+=Math.sin(tm*47)*s;C.lookAt(ct);C.updateProjectionMatrix()}
function render(){R.render(S,C)}
function size(w,h){W0=w;H0=h;R.setSize(w,h,false)}
function init(cv){R=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:false});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;S=new T.Scene();C=new T.PerspectiveCamera(30,1,.1,95);
 S.add(new T.HemisphereLight(0xfff6e8,0xc79a80,1.75));sun=new T.DirectionalLight(0xfff4e0,2.0);sun.position.set(-3,7.5,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:18});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;S.add(sun);const rim=new T.DirectionalLight(0xffb27a,.9);rim.position.set(3,4,-6);S.add(rim);arena();fxInit()}
// 部品の絵を本物の3Dから作る
function thumbs(list){const n=168,cv=document.createElement('canvas');cv.width=cv.height=n;const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x9a7a66,1.7));const l=new T.DirectionalLight(0xffffff,2.4);l.position.set(2,4,5);s.add(l);const c=new T.PerspectiveCamera(26,1,.1,20),out={};
 for(const[k,id]of list){const g=new T.Group();if(k==='legs'){for(const q of[1,-1]){const u=new T.Group();u.position.z=q*.27;g.add(u);LEG[id](u,q)}}if(k==='body')BODY[id](g,0);if(k==='head')HEAD[id](g);if(k==='hand'){HAND[id](g,0,1);g.rotation.z=2.5}const h=new T.Group();h.add(g);h.rotation.y=-.75;s.add(h);h.updateMatrixWorld(true);const b=new T.Box3().setFromObject(h),m=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3());const d=Math.max(z.x,z.y)*.45/Math.tan(13*Math.PI/180)+z.z*.5;c.position.set(m.x,m.y+d*.12,m.z+d);c.lookAt(m);r.render(s,c);out[id]=cv.toDataURL('image/png');s.remove(h)}r.dispose();r.forceContextLoss();return out}
// 応援で高まる会場。floorは客席の弾みの下限。座布団は力士の後ろだけを飛ぶ
let floor=0,cph=0;const zab=[];
function zabuton(n){for(let i=0;i<n;i++){let z=zab.find(q=>q.l<=0);if(!z){if(zab.length>=26)return;const o=mesh(new T.BoxGeometry(.46,.1,.46,3,1,3),[0x6b3fa0,0xc9382a,0x2d5fa8,0xf2b62e][zab.length%4],S,0,0,0,.014);z={o,l:0};zab.push(z)}const s=rn()>.5?1:-1;z.l=1.7+rn()*.7;z.o.visible=true;z.o.position.set(s*(2.2+rn()*3.2),.9+rn()*1.2,-3.5-rn()*1.1);z.v=[-s*(1+rn()*2.4),3.2+rn()*2,.15+rn()*.35];z.w=[rn()*7,rn()*7,rn()*5]}}
function ambient(dt){tm+=dt;fxStep(dt);cheer=Math.max(floor,cheer-dt*.35);cph+=dt*(3+cheer*6);for(const z of zab)if(z.l>0){z.l-=dt;const p=z.o.position;p.x+=z.v[0]*dt;p.y+=z.v[1]*dt;p.z=Math.min(-2.6,p.z+z.v[2]*dt);z.v[1]-=5.2*dt;z.o.rotation.x+=z.w[0]*dt;z.o.rotation.y+=z.w[1]*dt;z.o.rotation.z+=z.w[2]*dt;if(z.l<=0||p.y<-.6){z.l=0;z.o.visible=false}}shake=Math.max(0,shake-dt*1.8);crowd.q.forEach(([x,y,z,f],i)=>{if(i%6>=(crowd.top||6))y=-40;const u=calm?0:Math.abs(Math.sin(cph+f))*(.02+cheer*.2),m=crowd.m;m.makeTranslation(x,y+u,z);crowd.bd.setMatrixAt(i,m);m.makeTranslation(x,y+.46+u,z);crowd.hd.setMatrixAt(i,m);m.makeTranslation(x,y+.52+u,z-.05);crowd.hr.setMatrixAt(i,m)});for(const k of['bd','hd','hr'])crowd[k].instanceMatrix.needsUpdate=true;
 const E=crowd.e??=new T.Object3D();crowd.ex.forEach(([o,I,dy,dz],n)=>{I.forEach((i,k)=>{const[x,y,z,f]=crowd.q[i],s=calm?0:Math.sin(cph+f),u=Math.abs(s)*(.02+cheer*.2);E.position.set(x+(n===2?.3:0),(i%6>=(crowd.top||6)?-40:y)+dy+u+(n===2?u*.9:0),z+dz);E.rotation.set(0,0,n===2?s*(.25+cheer*.35):0);E.updateMatrix();o.setMatrixAt(k,E.matrix)});o.instanceMatrix.needsUpdate=true});
 crowd.fr.visible=H0>W0*1.15&&!crowd.off;if(crowd.fr.visible){crowd.fq.forEach(([x,y,z,f],i)=>{const u=calm?0:Math.abs(Math.sin(cph+f))*(.03+cheer*.16),m=crowd.m;m.makeTranslation(x,y+u,z);crowd.fb.setMatrixAt(i,m);m.makeTranslation(x,y+.56+u,z);crowd.fh.setMatrixAt(i,m);m.makeTranslation(x,y+.6+u,z);crowd.fk.setMatrixAt(i,m)});for(const k of['fb','fh','fk'])crowd[k].instanceMatrix.needsUpdate=true}}
// 力士の足もとの濃い影。体が浮くと薄く広がる
const bt=tex(128,128,c=>{const g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(48,26,34,.62)');g.addColorStop(.55,'rgba(48,26,34,.34)');g.addColorStop(1,'rgba(48,26,34,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});const bl=[];
function blob(j,x,y,on){let b=bl[j];if(!b){b=bl[j]=new T.Mesh(new T.PlaneGeometry(1.9,1.35),new T.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false}));b.rotation.x=-Math.PI/2;b.renderOrder=1;S.add(b)}b.visible=on&&Math.abs(x)<3.1;b.position.set(x,.016,0);const k=clamp(1-y*.55,.15,1);b.material.opacity=k;b.scale.setScalar(1.35-.35*k)}
// 木版画の場面で、力士の後ろに立てる紙。墨の筆あとが外から中へ走る
let kami=null;function paper(on){for(const m of yuka)m.visible=!on;if(!kami){if(!on)return;let q=11;const r=()=>(q=q*16807%2147483647)/2147483647;const t=tex(1024,1024,(c,w)=>{c.fillStyle='#f4ead0';c.fillRect(0,0,w,w);for(let i=0;i<2600;i++){c.strokeStyle=`rgba(120,90,50,${r()*.13})`;c.lineWidth=1;const x=r()*w,y=r()*w,a=r()*TAU,l=6+r()*18;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a+.6)*l*1.5,y+Math.sin(a+.6)*l*1.5);c.stroke()}
  for(let i=0;i<78;i++){const a=i/78*TAU+r()*.05,r1=780,r0=250+r()*170,wd=.006+r()*.017;c.fillStyle=`rgba(32,22,26,${.75+r()*.25})`;c.beginPath();c.moveTo(512+Math.cos(a-wd)*r1,470+Math.sin(a-wd)*r1);c.lineTo(512+Math.cos(a)*r0,470+Math.sin(a)*r0);c.lineTo(512+Math.cos(a+wd)*r1,470+Math.sin(a+wd)*r1);c.fill()}
  c.fillStyle='#20161a';for(let i=0;i<120;i++){const a=r()*TAU,d=230+r()*260,z=1+r()*r()*13;c.beginPath();c.ellipse(512+Math.cos(a)*d,470+Math.sin(a)*d,z*1.5,z*.8,a,0,TAU);c.fill()}});
 kami=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,fog:false,depthWrite:false}));kami.renderOrder=0;S.add(kami)}
 kami.visible=on>0;if(!on)return;const d=C.position.length()+3,h=2*Math.tan(C.fov*Math.PI/360)*(d+1),w=h*C.aspect,z=Math.max(w,h)*1.12;kami.quaternion.copy(C.quaternion);kami.position.set(0,1.3,0).addScaledVector(new T.Vector3(0,0,-1).applyQuaternion(C.quaternion),2.4);kami.position.x+=C.position.x*.0;kami.scale.set(z,z,1);kami.material.opacity=on}
const kit={mesh,mat,inkMat,lathe,sph,cap,tex,eyes,puffAt,pop,word,star,belt,blob,paper,get crowd(){return crowd},ramp,ambient,calm,clamp,mix,ease,TAU,hit(v){shake=calm?0:v;cheer=1},zabuton,dohyo(id,R){dohyo(id,R)},hall(o){hall(o)},set floor(v){floor=v},get R(){return R},get S(){return S},get C(){return C},get shake(){return shake},get tm(){return tm},get gy(){return gy},get W0(){return W0},get H0(){return H0}};
const at=(j,y=1.9)=>{const v=new T.Vector3(W[j].root.position.x,y,0).project(C);return[(v.x+1)/2*W0,(1-v.y)/2*H0]};
return{kit,init,size,step,render,setBuild,start,stop(){play=null},cut(){camM='cut'},at,thumbs,get playing(){return play},set speed(v){if(play)play.sp=v},cheer(){cheer=1}}
})();
