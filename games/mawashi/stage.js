// 取組の再生。sim.jsの記録を読み、力士・効果・カメラを動かす。勝敗には関わらない。
const STAGE=(()=>{
const T=THREE,K=V.kit,{clamp,mix,ease,puffAt,pop,word,star,TAU}=K;let W=[],play=null,cut=true,zoom=0,cp=new T.Vector3(),ct=new T.Vector3(),onEv=null,spr=[0,0],sv=[0,0],jolt=[0,0],sq=[0,0],fling=[0,0],push=[0,0],hold=[0,0],split=null,R0=2.3,wet=false,cols=['h0','h1'];const wq=[0,0];const cam2=new THREE.PerspectiveCamera(30,1,.1,60);
const F=['x','y','a','yaw','ext','spin','ang','xw','ph','arm','scoop','plant','hold','prog','by','v','up','brace','fold','pw','st','wind','tame','br','cb','jet'];const puffT=[0,0];let fever=[0,0],fvT=0,fvI=0,solo=-1;const jt=[0,0];let par=null;const RB=[0xff5a4a,0xff9d2e,0xffe14a,0x5fd36a,0x4ab4ff,0xb07aff];
function set(k,b){const o=W[k];if(o&&o.ci===cols[k]&&JSON.stringify(o.b)===JSON.stringify(b))return;if(o)K.S.remove(o.world);W[k]=PARTS.build(b,k,cols[k]);W[k].ci=cols[k];if(o)for(const s in W[k].pulse)if(o.b[s]!==b[s])W[k].pulse[s]=1;K.S.add(W[k].world)}
function samp(r,t,j){const f=clamp(t*60,0,r.fr.length-1),i=f|0,u=f-i,A=r.fr[i][j],B=r.fr[Math.min(r.fr.length-1,i+1)][j],s={};F.forEach((n,q)=>s[n]=(n==='ph'||n==='ang'||n==='hold'||n==='by')?(n==='ph'||n==='ang'?mix(A[q],B[q],u):A[q]):mix(A[q],B[q],u));return s}
function start(r,o={}){play={r,t:o.from||0,sp:o.speed||1,slow:0,ei:0,replay:!!o.replay,done:o.done,on:o.on,live:o.live,fin:false,side:r.ev,sd:[0,0]};while(play.ei<r.ev.length&&r.ev[play.ei].t<play.t)play.ei++}
const BIG={hataki:.45,finish:.7,nuki:.55,tame:.45,tail:.4,kick:.25,taw:.4,utcha:.6,throw:.55,scoop:.4,leap:.45,inashi:.3,clash:.12,block:.4};
function fire(e,p){if(e.type==='tip')return;const r=p.r,s=j=>samp(r,e.t,j),me=s(e.who),op=s(1-e.who),mid=(me.x+op.x)/2,d=Math.sign(op.x-me.x)||1;if(BIG[e.type]&&!p.replay&&!p.mono)p.slow=BIG[e.type];W[e.who].pulse[e.slot]=1;
 switch(e.type){case'clash':pop(star,mid,1.2,.75,1.8,.45);pop(word('ドン'),mid,2.6,.7,1,.8,2);puffAt(mid,0,.2,16,1.5);K.hit(.5);break;
 case'hit':p.sd[e.who]=e.side?1:-1;pop(star,op.x-d*.42,1.25+(e.side?.1:-.08),.75,.35+.4*e.g,.2);if(e.g>.6)K.hit(.13);break;
 case'ball':pop(star,op.x-d*.3,1.55,.75,1.4*(.5+.5*e.g),.35);pop(word('ガン'),op.x,2.75,.7,.85,.65,2);K.hit(.45);jolt[1-e.who]=1;break;
 case'miss':pop(word('スカッ'),me.x+d*.5,2.7,.7,.7,.7,2);break;
 case'scoop':puffAt(op.x,0,.3,10,1.2);K.hit(.3);break;
 case'hold':pop(star,op.x-d*.35,.8,.75,.7,.25);K.hit(.2);break;
 case'throw':pop(word(e.sling?'ブーン':'それっ'),mid,2.9,.7,1,.9,2);fling[e.who]=1;K.hit(.35);break;
 case'nuki':pop(word('いなし'),me.x-d*.2,2.9,.7,1,.9,2);puffAt(op.x-d*.3,0,.4,14,1.4);K.hit(.3);break;case'tame':pop(word('ため押し'),me.x+d*.2,2.9,.7,1.05,.9,2);pop(star,mid,1.2,.75,1.8,.45);puffAt(me.x-d*.5,0,.3,18,1.7);K.hit(.5);break;case'tamemiss':pop(word('スカッ'),me.x+d*.4,2.7,.7,.7,.7,2);break;case'wind':pop(word('ゼェゼェ'),me.x-d*.2,2.8,.7,.8,1,2);break;case'ready':pop(star,me.x-d*.1,.45,.8,1.1,.35);break;
 case'burst':pop(word('ダッシュ'),me.x-d*.2,2.8,.7,.8,.6,2);puffAt(me.x-d*.7,0,.3,16,1.9);break;case'hataki':pop(star,op.x,1.7,.8,1.1,.3);pop(word('はたき'),op.x,2.9,.7,.95,.42,2);K.hit(.4);break;case'slip':pop(word('スカッ'),me.x+d*.4,2.7,.7,.7,.6,2);break;
 case'finish':pop(star,op.x-d*.35,1.05,.85,1.25,.28);pop(word({crane:'吊り投げ',grab:'引き落とし',fork:'かつぎ上げ',pile:'猛突き',ladder:'裾払い'}[e.h]),mid,3,.7,1.35,1.2,2);puffAt(op.x,0,.3,26,2);K.hit(.75);jolt[1-e.who]=1;break;
 case'stomp':puffAt(me.x+d*.6,0,.4,20,1.7);pop(word('ドスン'),me.x+d*.3,2.8,.7,1,.8,2);K.hit(.5);jolt[1-e.who]=.8;break;
 case'stumble':pop(word('スカッ'),me.x+d*.4,2.7,.7,.7,.7,2);puffAt(me.x+d*.6,0,.4,10,1.2);break;
 case'brace':puffAt(-d*R0,0,.4,10,1.2);K.hit(.12);break;case'kick':pop(star,mid,1.3,.75,1.5,.4);pop(word('グイッ'),mid,2.8,.7,.9,.7,2);K.hit(.35);break;
 case'fold':pop(word('ガクン'),me.x-d*.2,2.8,.7,.8,.6,2);break;case'tail':pop(star,op.x-d*.2,1.3,.9,1.6,.4);pop(word('バシッ'),op.x,2.8,.7,1,.8,2);K.hit(.4);break;
 case'leap':puffAt(me.x,0,.3,14,1.4);sv[e.who]=7;pop(word('ビヨーン'),me.x,2.9,.7,.95,.9,2);break;
 case'land':puffAt(me.x,0,.2,12,1.4);sv[e.who]=-6;jolt[e.who]=.8;K.hit(.32);break;
 case'omoi':jolt[e.who]=.9;pop(word('ズシッ'),me.x-d*.15,2.85,.7,.95,.9,2);puffAt(me.x,0,.35,12,1.1);K.hit(.18);break;case'deru':push[e.who]=1;pop(word('グイッ'),me.x-d*.1,2.85,.7,.95,.8,2);puffAt(me.x-d*.55,0,.3,14,1.6);break;case'taeru':hold[e.who]=1;pop(word('ピタッ'),me.x-d*.15,2.85,.7,.95,.9,2);puffAt(me.x-d*.35,0,.25,10,.9);break;case'suberu':pop(word('ツルッ'),me.x-d*.1,2.7,.7,.85,.8,2);puffAt(me.x,0,.3,14,1.3,0x8fd0ee);break;
 case'jet':pop(word('ザバーッ'),me.x+d*.3,2.95,.7,.95,.7,2);break;
 case'bounce':sq[e.who]=1;break;case'slosh':break;case'heavy':jolt[1-e.who]=1;pop(word('ズシッ'),op.x,2.8,.7,.9,.8,2);break;
 case'inashi':puffAt(me.x+d*.4,0,.3,9,1.2);break;case'taw':puffAt(me.x,0,.3,14,1.3);K.hit(.3);break;case'utcha':pop(word('うっちゃり'),me.x,2.9,.7,.95,1,2);K.hit(.35);break;case'block':pop(star,op.x,1.9,.7,1.2,.35);K.hit(.4);break}
 p.on?.(e,p.replay)}
function step(dt){const tm=K.tm;K.ambient(dt);for(let j=0;j<2;j++){sv[j]+=(-spr[j]*160-sv[j]*7)*dt;spr[j]=clamp(spr[j]+sv[j]*dt,-.4,.7);jolt[j]=Math.max(0,jolt[j]-dt*2.6);sq[j]=Math.max(0,sq[j]-dt*4);fling[j]=Math.max(0,fling[j]-dt*2);push[j]=Math.max(0,push[j]-dt*1.7);hold[j]=Math.max(0,hold[j]-dt*1.4);const w=W[j];for(const k in w.pulse)w.pulse[k]=Math.max(0,w.pulse[k]-dt*2.6)}
 const extra=j=>({t:tm,spr:spr[j]*.5,jolt:Math.sin(jolt[j]*Math.PI)*jolt[j],sq:sq[j],fling:Math.sin(fling[j]*Math.PI)*.5});let cx=0,half=2.45,ty=1.42,yaw=0,pit=.12;
 if(!play){const X1=R0<2?1.12:1.32;W.forEach((w,j)=>{const bob=K.calm?0:Math.sin(tm*2.1+j);const s={x:j?X1:-X1,px:j?X1:-X1,py:0,a:bob*.012,yaw:j?-1:1,cam:.72,idle:1,ext:.18+.12*Math.sin(tm*1.1+j),spin:0,ang:tm*1.6,xw:.05*Math.sin(tm*2.2+j),ph:1.25+.25*Math.sin(tm*1.9+j),arm:0,side:1,scoop:0,plant:.5+.5*Math.sin(tm*.9+j*2),hold:0,prog:0,walk:0,up:Math.max(0,Math.sin(tm*1.3+j)),brace:0,fold:.12*(1+Math.sin(tm*1.1+j*2)),...extra(j)};if(par&&!j){const b=[1,2.1,3.2],q=par.t;b.forEach((x,i)=>{const u=(q-x+.55)/.55;if(u>0&&u<1){s.a=(i%2?1:-1)*.26*Math.sin(u*Math.PI);s.py=.1*Math.sin(u*Math.PI)}});s.cam=.5;s.ext=.2;s.up=0}w.apply(s,null)});if(par){par.t+=dt;while(par.i<3&&par.t>=[1,2.1,3.2][par.i]){par.i++;jolt[0]=1;K.hit(.8);puffAt(-1.2,0,.4,34,2.2,0x3a3742);pop(star,-1.2,.35,.9,1.5,.3);par.on?.(par.i)}if(par.t>par.n){par.n+=.07;puffAt(-1.2+(Math.sin(par.n*37)*1.1),0,-.55,2,1,0x2a2832)}}if(solo>=0){cx=solo?1.2:-1.2;half=1.75}if(par){yaw=-.5+par.t*.22;half=1.9;ty=1.35}K.gy.position.set(0,0,-2.0);K.gy.userData.a[1].rotation.z=.25}
 else{const p=play,r=p.r;p.slow=Math.max(0,p.slow-dt);p.t+=dt*p.sp*(p.slow>0?.42:1);p.live?.(p.t);while(p.ei<r.ev.length&&r.ev[p.ei].t<=p.t){fire(r.ev[p.ei],p);p.ei++}
  const A=[samp(r,p.t,0),samp(r,p.t,1)],close=r.close&&!p.replay,late=close||p.mono?0:Math.max(0,p.t-r.te),L=r.win<0?-1:1-r.win,dx=A[1].x-A[0].x,sep=clamp(dx*1.6,-1,1)*.15*clamp(2-Math.abs(dx),0,1);
  A.forEach((s,j)=>{s.px=s.x+(j?sep:-sep);s.py=s.y;s.pz=0;if(split||p.mono)s.pz=(j?-1:1)*0;s.side=p.sd[j]||1;s.cam=.24;Object.assign(s,extra(j));s.gx=Math.abs(dx);if(s.jet>.3&&!p.mono){jt[j]-=dt;if(jt[j]<=0){jt[j]=.045;const o=A[1-j],q=Math.sign(o.x-s.x)||1;puffAt(o.x-q*.4,1.35+(o.y||0),.45,2,1.1,0x9fdcf5)}}
   // 攻めは前へつんのめるように、待ちは腰を落として見せる(見た目だけ)
   if(!p.mono){const dr=s.yaw>=0?1:-1;if(push[j]>0){const u=Math.sin(push[j]*Math.PI);s.a+=dr*u*.13;s.px+=dr*u*.05}if(hold[j]>0){s.pw=Math.min(s.pw,.65-.6*Math.sin(hold[j]*Math.PI));s.jolt+=.25*Math.sin(hold[j]*Math.PI)}
    if(wet&&!s.by&&s.y<=.02&&Math.abs(s.v)>.55){wq[j]-=dt;if(wq[j]<=0){wq[j]=.07;puffAt(s.px,0,.3,2,.75,0x8fd0ee)}}}
   if(late>0){const q=clamp(late/1.0,0,1),e=ease(q);if(j===L){const side=Math.sign(s.x)||1,dir=r.fall?Math.sign(s.a)||1:side;if(!r.fall){s.px+=side*e*(3.65-R0);const off=clamp((Math.abs(s.px)-3.25)/.45,0,1);s.py=mix(s.y,0,q)-.5*off*off+Math.sin(q*Math.PI)*.18}else{s.px+=dir*e*.45;s.py=mix(s.y,.06,q)}s.a=mix(s.a,dir*2.0*.76,e);if(!p.boom&&q>.55){p.boom=1;puffAt(s.px+dir*.7,-.05,.3,22,1.7);K.hit(.6);p.on?.({type:'fall',who:j,slot:'x'},p.replay)}}else if(L>=0){s.a=mix(s.a,0,ease(clamp(late/.5,0,1)));s.py=mix(s.y,0,q);s.cam=mix(.24,.8,q);if(late>.8)s.py+=Math.abs(Math.sin((late-.8)*7))*.16*Math.exp(-(late-.8)*1.4);s.ext=mix(s.ext,.2,q)}}});
  // 排気:出力が高いほど濃く、息切れ中はもくもく出る
  if(r.ctl&&!p.mono&&late<=0)A.forEach((s,j)=>{puffT[j]-=dt;if(puffT[j]<=0&&(s.pw>.55||s.wind)){puffT[j]=s.br?.03:s.wind?.09:.3-.22*s.pw;puffAt(s.px-(s.yaw>=0?1:-1)*.62,s.wind?1.5:.95,.1,s.wind||s.br?2:1,s.br?1.5:s.wind?.7:.4)}});
  // 応援がたまると、自分の力士の排気が虹色になる
  if((fever[0]>1||fever[1]>1)&&!p.mono){fvT-=dt;if(fvT<=0){fvT=.06;A.forEach((s,j)=>{for(let i=0;i<fever[j]-1;i++)puffAt(s.px-(s.yaw>=0?1:-1)*.5,(s.py||0)+1.35+i*.35,-.35,1,.7,RB[fvI++%RB.length])})}}
  A.forEach((s,j)=>W[j].apply(s,A[1-j]));if(p.mono){aid(A);for(const q of r.touch)if(p.t>=q.t&&!p.sd['k'+q.j]){p.sd['k'+q.j]=1;const c=spot(q.j);puffAt(c[0],0,.35,9,.8)}}
  const m=(A[0].px+A[1].px)/2;K.gy.position.x+=(m*.6-K.gy.position.x)*dt*2;K.gy.position.z=-2.05;if(late>.5&&r.win>=0){const g=K.gy.userData.a[1];g.rotation.z+=((r.win?1.7:-1.9)-g.rotation.z)*dt*8}
  cx=clamp(m*.7,-1.3,1.3);half=clamp(Math.abs(dx)*.5+1.75,2.25,3)+(late>0?.35:0);ty=1.62;yaw=.1*Math.sin(tm*.2);if(p.live&&K.W0>K.H0){ty=1.22;half+=.35}if(p.replay){half=1.95;yaw=r.win===1?-.38:.38;cx=clamp(m,-2,2);ty=1.45}
  if(p.mono){p.t=Math.min(p.t,p.stop)}
  if(!p.fin&&(late>2.1||close&&p.t>r.te+.12||p.mono&&p.t>=p.stop)){p.fin=true;p.done?.()}}
 const c=K.C;c.aspect=K.W0/K.H0;const vf=c.fov*Math.PI/360,dd=Math.max(half/(Math.tan(vf)*c.aspect),(play?(play.replay?1.75:play.live&&K.W0>K.H0?2.3:1.98):1.72)/Math.tan(vf));const k=cut?1:1-Math.exp(-dt*4.2);cut=false;if(split){place(split);return}cp.lerp(new T.Vector3(cx+Math.sin(yaw)*dd,ty+Math.sin(pit)*dd,Math.cos(yaw)*Math.cos(pit)*dd),k);ct.lerp(new T.Vector3(cx,ty,0),k);c.position.copy(cp);const sh=K.shake*.085;c.position.x+=Math.sin(tm*61)*sh;c.position.y+=Math.sin(tm*47)*sh;c.lookAt(ct);c.updateProjectionMatrix()}
// 左右に分けて、それぞれの土がつく所を寄って見せる
function spot(j){const r=play.r,T=r.touch.find(q=>q.j===j)||r.touch[0],s=samp(r,T.t,j),e=Math.sign(s.a)||1;return T.fall?[s.x+e*.75,.5]:[s.x-Math.sign(s.x)*.05,.42]}
function place(){for(const j of[0,1])split[j]??=spot(j)}
// 片側には本人だけを写す。土俵を出た側には、境の赤い線と体の軸を重ねる
let line,axis;function aid(A){if(!line){line=K.mesh(new T.BoxGeometry(.07,.03,3.4),0xe0301e,K.S,0,.03,.2);axis=[0,1].map(j=>K.mesh(new T.CylinderGeometry(.02,.02,1.5,8),j?0x35a394:0xf2b62e,K.S,0,.75,1.15))}A.forEach((s,j)=>{axis[j].position.x=s.px=s.x;line.userData['x'+j]=Math.sign(s.x)*R0})}
function only(j){const t=play.r.touch.find(q=>q.j===j),ob=t&&!t.fall;W.forEach((w,k)=>w.world.visible=k===j);K.gy.visible=false;if(line){line.visible=ob;line.position.x=line.userData['x'+j];axis.forEach((a,k)=>a.visible=ob&&k===j)}}
function all(){W.forEach((w,k)=>w.world.visible=solo<0||solo===k);K.gy.visible=true;if(line){line.visible=false;axis.forEach(a=>a.visible=false)}}
function render(){const R=K.R,w=K.W0,h=K.H0;if(!split||!play){all();R.setScissorTest(false);R.setViewport(0,0,w,h);R.render(K.S,K.C);return}
 const tall=h>w;R.setScissorTest(true);const ord=[0,1].sort((a,b)=>split[a]?.[0]-split[b]?.[0]);for(const j of[0,1]){const c=split[j]||[0,.5],W2=tall?w:w/2,H2=tall?h/2:h,X=tall?0:j*W2,Y=tall?(1-j)*H2:0;R.setViewport(X,Y,W2,H2);R.setScissor(X,Y,W2,H2);cam2.aspect=W2/H2;const d=Math.max(1.35/(Math.tan(15*Math.PI/180)*cam2.aspect),1.1/Math.tan(15*Math.PI/180));cam2.position.set(c[0]+.25,c[1]+.42,d);cam2.lookAt(c[0],c[1]-(tall?.3:.1),0);cam2.updateProjectionMatrix();only(j);R.render(K.S,cam2)}R.setScissorTest(false);R.setViewport(0,0,w,h)}
function mono(r,o){start(r,{from:o.from,speed:o.speed,on:o.on,done:o.done,replay:true});play.mono=true;play.stop=o.stop;split=[null,null]}
return{parade(on){par=on?{t:0,i:0,n:0,on}:null;cut=true},set cols(v){cols=v},dohyo(id,r){R0=r;wet=id==='sube';PARTS.ring=r;K.dohyo(id,r)},set fever(v){fever=v},set solo(v){solo=v},render,mono,unsplit(){split=null;cut=true},set,start,step,stop(){play=null;split=null},cut(){cut=true},get playing(){return play},at(j,y=2.5){const v=new T.Vector3();W[j].root.getWorldPosition(v);v.y=y;v.project(K.C);return[(v.x+1)/2*K.W0,(1-v.y)/2*K.H0]}}
})();
