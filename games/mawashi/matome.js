// 描く回数を減らす。一緒に動く部品どうしを1つの形にまとめる。見た目は変えない
// 動くかどうかは、いろいろな姿勢を取らせて、位置・向き・大きさ・表示が変わるかで見分ける
const MATOME=(()=>{
const T=THREE,M3=new T.Matrix3(),V3=new T.Vector3(),NONE=new T.BufferGeometry(),NM=new T.MeshBasicMaterial();NONE.setAttribute('position',new T.BufferAttribute(new Float32Array(0),3));
const INK=new T.MeshBasicMaterial({color:0x1c1210,side:T.BackSide});INK.onBeforeCompile=()=>{};INK.customProgramCacheKey=()=>'inkM';
const TOON=new T.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:V.kit.ramp,defines:{TOON:'',KURUMA:9}});
const FLAT=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true});
// どのまとまりに入れるか。0=そのまま残す
const kind=m=>{if(m.userData.ink!=null)return INK;if(m.transparent||Array.isArray(m)||m.vertexColors)return null;if(m.map)return m;if(m.side!==T.FrontSide)return m;return m.isMeshToonMaterial?TOON:m.isMeshBasicMaterial?FLAT:null};
const snap=o=>{const p=o.position,q=o.quaternion,s=o.scale;return[p.x,p.y,p.z,q.x,q.y,q.z,q.w,s.x,s.y,s.z,+o.visible,o.geometry?.attributes.position.version||0]};
function join(list,mat){// list=[形, 行列, 元の材質]
 let n=0,ni=0;for(const[g]of list){n+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),I=n>65535?new Uint32Array(ni):new Uint16Array(ni),ink=mat===INK,ku=mat===TOON,col=ku||mat===FLAT,uv=!!mat.map;
 const C=col&&new Float32Array(n*3),U=uv&&new Float32Array(n*2),A=ku&&new Float32Array(n*3),B=ku&&new Float32Array(n*3),H=ku&&new Float32Array(n*3),Y=ku&&new Float32Array(n);let a=0,b=0;
 for(const[g,x,m]of list){const p=g.attributes.position,q=g.attributes.normal,c=p.count,ix=g.index,cn=ix?ix.count:c,flip=x.determinant()<0;M3.getNormalMatrix(x);const w=ink?m.userData.ink:0,h=ku&&g.attributes.hx,k=ku?+(m.defines?.KURUMA||0):0;
  for(let i=0;i<c;i++){const j=(a+i)*3;V3.fromBufferAttribute(q,i);if(ku){B[j]=V3.x;B[j+1]=V3.y;B[j+2]=V3.z;A[j]=p.getX(i);A[j+1]=p.getY(i);A[j+2]=p.getZ(i);if(h){H[j]=h.getX(i);H[j+1]=h.getY(i);H[j+2]=h.getZ(i)}Y[a+i]=k}
   let u=p.getX(i),v=p.getY(i),z=p.getZ(i);if(w){const l=w/(V3.length()||1);u+=V3.x*l;v+=V3.y*l;z+=V3.z*l}
   V3.applyMatrix3(M3).normalize();N[j]=V3.x;N[j+1]=V3.y;N[j+2]=V3.z;V3.set(u,v,z).applyMatrix4(x);P[j]=V3.x;P[j+1]=V3.y;P[j+2]=V3.z;if(C){C[j]=m.color.r;C[j+1]=m.color.g;C[j+2]=m.color.b}if(U){U[(a+i)*2]=g.attributes.uv.getX(i);U[(a+i)*2+1]=g.attributes.uv.getY(i)}}
  for(let i=0;i<cn;i++){const j=flip?i-i%3+[0,2,1][i%3]:i;I[b+i]=a+(ix?ix.getX(j):j)}a+=c;b+=cn}
 const G=new T.BufferGeometry(),set=(k,d,s)=>d&&G.setAttribute(k,new T.BufferAttribute(d,s));set('position',P,3);set('normal',N,3);set('color',C,3);set('uv',U,2);set('alp',A,3);set('aln',B,3);set('hx',H,3);set('aty',Y,1);G.setIndex(new T.BufferAttribute(I,1));return G}
// rootの下をまとめる。dynは動く節
function pack(root,dyn){root.updateMatrixWorld(true);const made=[],gone=[];
 const one=D=>{const by=new Map(),inv=D.matrixWorld.clone().invert(),sub=[];const take=(o,top)=>{if(!top&&dyn.has(o)){sub.push(o);return}
   if(o.isMesh&&o.geometry.attributes.normal){const k=kind(o.material);if(k&&o.geometry.attributes.position.version===0&&(!k.map||o.geometry.attributes.uv)){const key=k.uuid+(o.castShadow?1:0)+(o.receiveShadow?1:0)+o.renderOrder;if(!by.has(key))by.set(key,{m:k,o,l:[]});by.get(key).l.push([o.geometry,inv.clone().multiply(o.matrixWorld),o.material]);gone.push(o)}}
   for(const c of o.children)take(c)};take(D,true);
  for(const{m,o,l}of by.values())made.push([D,m,o,l]);for(const c of sub)one(c)};one(root);
 const out=made.map(([D,m,o,l])=>{const q=new T.Mesh(join(l,m),m);q.castShadow=o.castShadow;q.receiveShadow=o.receiveShadow;q.renderOrder=o.renderOrder;q.userData.mt=1;return[D,q]});
 for(const o of gone){o.userData.old=o.geometry;o.geometry=NONE;o.material=NM;o.castShadow=false}
 // 中身が空になった節は外す。動きの計算が触っても害はない
 const cut=o=>{for(const c of[...o.children]){cut(c);if(!c.children.length&&(c.geometry===NONE||c.type==='Group')&&!out.some(q=>q[0]===c))o.remove(c)}};
 // 同じ形で別々に動く物(キャタピラの板など)は、まとめて一度に描く
 const same=(a,b)=>{const p=a.attributes,q=b.attributes;for(const k of['position','color','aty']){if(!p[k]!==!q[k])return false;if(!p[k])continue;const u=p[k].array,v=q[k].array;if(u.length!==v.length)return false;for(let i=0;i<u.length;i++)if(Math.abs(u[i]-v[i])>1e-5)return false}return true};
 const fam=[];for(const e of out){const[D,q]=e;if(D.children.length&&D.children.some(c=>c!==q&&dyn.has(c))||!D.parent||D===root)continue;const f=fam.find(f=>f.p===D.parent&&f.m===q.material&&f.c===q.castShadow&&same(f.g,q.geometry));if(f)f.l.push(e);else fam.push({p:D.parent,m:q.material,c:q.castShadow,g:q.geometry,l:[e]})}
 const ins=[],off=new Set();for(const f of fam)if(f.l.length>=4){const s=f.l[0][1],o=new T.InstancedMesh(f.g,f.m,f.l.length);o.castShadow=s.castShadow;o.receiveShadow=s.receiveShadow;o.frustumCulled=false;o.userData.mt=1;f.p.add(o);ins.push([o,f.l.map(q=>q[0])]);f.l.forEach((e,i)=>{off.add(e);if(i)e[1].geometry.dispose()})}
 cut(root);const list=[];for(const e of out)if(!off.has(e)){e[0].add(e[1]);list.push(e[1])}for(const[o]of ins)list.push(o);return{list,ins}}
const Z=new T.Matrix4().makeScale(0,0,0),sync=ins=>{for(const[o,l]of ins){l.forEach((d,i)=>{if(d.visible){d.updateMatrix();o.setMatrixAt(i,d.matrix)}else o.setMatrixAt(i,Z)});o.instanceMatrix.needsUpdate=true}};
// 力士。姿勢を変えて、動く節を探す
const KEY={a:[-.5,.7],py:[.9],ext:[1],xw:[1.7],ang:[2],ph:[2.4,-1],arm:[1],side:[-1],scoop:[1],plant:[0],hold:[1],prog:[.5,1],walk:[1.3],up:[1],brace:[.5,1],fold:[1],spr:[.5],jolt:[1],sq:[1],fling:[1],pw:[0,1],br:[1],tame:[1],wind:[1],low:[1],jet:[1],t:[1.7],yaw:[-1],cam:[0]};
function rikishi(w){const base={x:0,px:0,py:0,yaw:1,dir:1,a:0,t:.3,plant:1,ang:.6,xw:.1,ext:.25,scoop:0,ph:1.35,arm:0,side:1,hold:0,prog:0,spr:.1,up:0,fold:0,brace:0,idle:0,pw:.65,v:0,sq:0,jolt:0,fling:0,walk:0,low:0,jet:0,gx:1.4},op={...base,px:1.4,x:1.4,yaw:-1,dir:-1};
 const all=[];w.world.traverse(o=>all.push(o));w.apply({...base},{...op});const ref=all.map(snap),dyn=new Set([w.root,w.lean,w.inner,w.yaw,w.legs,w.hip,w.maw,w.up,w.body,w.arm,w.head]);
 const look=(s,o)=>{w.apply({...base,...s},{...op,...o});all.forEach((q,i)=>{if(dyn.has(q))return;const r=ref[i],n=snap(q);for(let k=0;k<12;k++)if(Math.abs(n[k]-r[k])>1e-6){dyn.add(q);break}})};
 for(const k in KEY)for(const v of KEY[k])for(const id of[0,1])look({[k]:v,idle:id});
 look({hold:1,prog:.6,ext:.8},{px:.9,py:.5});look({hold:1,prog:1,arm:1,ph:2,low:1},{px:-1.2});look({brace:1,x:-2,px:-2});look({x:2,px:2,walk:2.1});look({jet:1,t:2.2});look({fold:1,spr:.7,sq:1});look({up:.6,scoop:.6,arm:.5,side:-1});
 all.forEach(o=>{if(!o.visible)dyn.add(o)});w.apply({...base},{...op});const pk=pack(w.world,dyn);w.made=pk.list;if(pk.ins.length){const f=w.apply;w.apply=(s,o)=>{f(s,o);sync(pk.ins)};w.apply({...base},{...op})}w.dyn=dyn;w.all=all;return w}
const drop=w=>{w.world.traverse(m=>{if(m.geometry&&m.geometry!==NONE)m.geometry.dispose();m.isInstancedMesh&&m.dispose()})};
return{rikishi,pack,drop,join,INK,TOON,snap}})();
