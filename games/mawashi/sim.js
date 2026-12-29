// 取組の計算。乱数なし。横から見た1つの面で、位置・高さ・傾き・回転・伸び・水の揺れを追う。
// 強さの数値は総当たりの自動調整で決めたもの
const P={
 legs:{
  cat:{m:40,F:373.34662,v:1.25,grip:0.89358,edge:1.15,stab:1.15,turn:0.62},
  tire:{m:28,F:512.62322,v:2.9,grip:0.92,edge:1.05233,stab:0.95,turn:0.38},
  leg:{m:36,F:271.71941,v:1.2,grip:1.05,edge:1.1,stab:0.61029,turn:0.6,hold:1.80778},
  spring:{m:24,F:604.76066,v:1.9,grip:0.69722,edge:0.96895,stab:0.69941,turn:0.3,edge2:1},
  roller:{m:44,F:377.1793,v:1.15,grip:0.95,edge:1.05,stab:1.0825,turn:0.7,J:88.33259,ln:0.93925,surge:0.45,per:1.5271,rise:0.55,miss:1.5}},
 body:{
  dump:{m:116.97062,r:0.52,stab:0.72472,slow:0.86},
  mixer:{m:78,r:0.48,stab:0.75952,on:0.5,twist:0.82398,sling:2.05869},
  tank:{m:62,r:0.5,stab:1.85644,mw:38,k:47.4169,sway:1.57343,round:0.9},
  lift:{m:70,r:0.44,stab:1.05,press:1.53045,weak:0.81637,wob:0.50836},
  trailer:{m:78,r:0.5,stab:1.24122,need:0.30194,cd:1.6,soak:0.38529,swing:2.16905,push:0.87768,weak:0.8}},
 hand:{
  crane:{reach:0.75,time:2.10608,dur:0.88697,cap:135,thr:0.6594,spin:0.39513,cd:3.72268},
  grab:{reach:0.32,time:0.31821,dur:2.45931,cd:1.3,push:0.90765},
  fork:{reach:0.22,time:1.39829,dur:1.02111,cap:142,drop:0.74221,cd:1.7},
  pile:{J:42.45581,ln:1.28388,cd:0.34},
  ladder:{room:1.14977,time:0.3,dur:1.3,cd:0.72932,hold:2.44892,J:329.58036,ln:2.03974,idle:0.89786}},
 head:{
  shovel:{cd:2.41971,cap:125,vy:2.59921,ln:2.21409,push:0.5},
  ball:{per:1.35,J:190.11363,ln:2.41484,miss:0.51317},
  tug:{raise:2.83111,weaken:1.37482},
  bump:{take:0.20638,back:0.4455},
  siren:{reach:1.1,dur:0.55,cd:2.1,J:650,ln:2.15,near:0.6,back:0.3,lock:1.15}},
 maw:{
  seme:{F:0.62037,v:1.25,grip:1,bias:0.17823,trick:1},
  machi:{F:0.8977,v:0.6,grip:1.74126,bias:0,trick:1,ret:1},
  kuse:{F:1.29066,v:1.05,grip:1,bias:0.04,trick:1.3,inashi:2.28691}},
 damp:314.27809,stab:5.98193,wdamp:3.47641,fall:0.7781,landFall:0.54937,clash:0.39523,clashMax:58.28661,clashLean:0.59888,spinGuard:0.61529,lowGuard:0.85605,plantGuard:0.55288,late:0.09028,taw:{lim:1.31306,lean:0.60184,dur:0.4315,up:1.05846,over:2.39456,hold:4.11209},ut:{room:0.31724,lean:0.17117,push:0.44746,pow:5.39659,self:2.13885},topple:6.83531,drag:0.9833};
const TAU_=Math.PI*2;
const LAY=1.45,CLOSE=.2,RING=2.3,DT=1/60,TEND=22;
const SL=['legs','body','hand','head','maw'],OPT={legs:['cat','tire','leg','spring','roller'],body:['dump','mixer','tank','lift','trailer'],hand:['crane','grab','fork','pile','ladder'],head:['shovel','ball','tug','bump','siren'],maw:['seme','machi','kuse']};
const ALL=[];for(const legs of OPT.legs)for(const body of OPT.body)for(const hand of OPT.hand)for(const head of OPT.head)for(const maw of OPT.maw)ALL.push({legs,body,hand,head,maw});
const keyOf=b=>SL.map(k=>b[k]).join();
const sepY=s=>Math.abs(s[0].y-s[1].y)>.75;
// 操作つきの取組で使う、パーツごとの性格はeng.jsのENG
// 操作の数値。free=0.65が見るだけの取組と同じ強さ
const CTL={rise:1.5,fall:2.7,f0:0.224,f1:0.996,s0:1.575,s1:0.311,lean:0.342,drain:39.588,rest:15,low:0.32,high:0.66,wind:1.23,windRec:24,nuki:2.15,nukiV:0.613,ready:0.775,tameJ:339.034,tameLn:1.499,tameV:0.899,tameCost:15.49,late:9.231,damp:2.053,hit:0.44,stab:1.68,windS:0.7,windF:0.452,k0:0.229,lateK:2.66,hurt:0.038,hataki:1.0,hatakiV:0.336,fin:1.35,chain:1.083,chainMiss:8,chainCd:2.4,burst:0.8,mid:0.189,kB:1.798,kD:0.703,kM:0.861,kC:1.002};
function simulate(A,B,p=P,rec=true){const S=startSim(A,B,p,rec,null);while(!S.tick());return S.end()}
// 1コマずつ進める取組。ctlは[黄,緑]の操作(押しているか)。nullなら見るだけ
// 土俵。ringは俵までの距離、gripは足のききの倍率(足のパーツごとに違う)
const DOHYO={n:{ring:RING},sube:{ring:RING,grip:{cat:.62,tire:.3,leg:.8,spring:.42,roller:.5},F:{cat:.98,tire:.79,leg:1.32,spring:.79,roller:.85}},sema:{ring:1.8}};
const onDohyo=(p,d)=>d&&d!=='n'?(p['@'+d]??=Object.assign(Object.create(p),{dy:DOHYO[d]})):p;
function startSim(A,B,p,rec,ctl,q_=CTL){const C=ctl,Z=q_,RD=p.dy||DOHYO.n,RING=RD.ring;
 const mk=(b,x,f)=>{const L=p.legs[b.legs],O=p.body[b.body],Q=p.maw[b.maw];return{b,L,O,Q,H:p.hand[b.hand],D:p.head[b.head],m:L.m+O.m+20,r:O.r,x,v:0,y:0,vy:0,a:0,w:0,f,yaw:f,turn:0,ext:0,spin:0,ang:0,xw:0,vw:0,plant:0,prog:0,hold:null,cdH:0,cdD:.0,ph:0,leapN:0,cdL:0,cdI:1.2,air:false,by:null,arm:0,side:0,scoop:0,stun:0,acts:[],low:b.head==='tug',bump:b.head==='bump',dn:0,dnT:0,dnHold:0,tch:null,taw:0,tawT:0,ut:0,pw:.5,st:100*(C?ENG.body[b.body].max/100:1),wind:0,hiT:-9,lowT:0,tame:0,tmT:0,cdN:0,EL:ENG.legs[b.legs],EB:ENG.body[b.body],EH:ENG.hand[b.hand],ED:ENG.head[b.head],EM:ENG.maw[b.maw],K:traits(b),br:0,brOk:1,lz:0,idle:0,cb:0,cbT:0,cdC:0,up:0,upT:0,cdS:.5,brace:0,brT:0,fold:0,foT:0,pr:0,jet:0}};
 const X0=RING===2.3?1.35:RING-.72,s=[mk(A,-X0,1),mk(B,X0,-1)],ev=[],fr=[];let t=0,met=false,meetT=0,out=null,res=null;const touch=[];
 const E=(type,who,slot,o={})=>{if(rec||type==='x')ev.push({t,type,who,slot,...o})};
 const act=(i,slot,type,w)=>{const o=s[1-i];o.acts.push({slot,type,w,t})};// iがoに効かせた
 // iがoへ衝撃Jを与える。leanは傾ける強さ
 const pay=(a,x)=>{if(C)a.st=Math.max(.5,a.st-x)},gain=(a,x)=>{a.st=Math.min(a.EB.max,a.st+x)};
 const strike=(i,J,ln,slot,type)=>{const a=s[i],o=s[1-i],d=Math.sign(o.x-a.x)||a.f;let g=C&&type!=='tame'?Z.hit:1;if(o.spin>.5&&type!=='clash')g*=p.spinGuard;if(o.low&&!a.low&&(type==='pile'||type==='ball'))g*=p.lowGuard;if(o.plant>.9&&o.y<=0)g*=p.plantGuard;
  if(C&&o.bump&&type==='tame'){g*=.62;pay(o,4)}else if(o.bump&&type!=='clash'){pay(o,o.ED.back||0);const rf=J*g*p.head.bump.back;a.v-=d*rf/a.m;a.w-=d*rf*ln*.8/a.m;o.acts.length;act(1-i,'head','bounce',rf/60);E('bounce',1-i,'head');g*=p.head.bump.take}
  if(o.ext>.4)ln*=1+p.body.lift.weak*o.ext;if(o.fold>.3)ln*=1+p.body.trailer.weak*o.fold;o.v+=d*J*g/o.m;o.w+=d*J*g*ln/o.m;act(i,slot,type,J*g/60);if(o.Q.ret&&g>0){o.cdH*=.8;o.cdD*=.9}if(C&&o.wind<=0)pay(o,J*g*Z.hurt*(o.ED.guard||1));return g};
 const release=a=>{if(a.hold){a.hold=null;a.cdH=a.H.cd;a.prog=0}};
 const n=Math.round(TEND/DT);
 let i=-1;const LT=C?Z.late:6.5;
 function tick(){if(++i>n)return true;t=i*DT;const dx=s[1].x-s[0].x,dist=Math.abs(dx),gap=dist-s[0].r-s[1].r,late=Math.max(0,t-LT)*(C?Z.lateK:1),tired=1+late*.2;
  const F=[0,0];
  if(C)s.forEach((a,j)=>{const o=s[1-j],d=Math.sign(o.x-a.x)||a.f,press=!res&&!!C[j](t,j,s,gap,met),was=a.pw,cap=a.wind>0?.3:1;
   a.pw=press&&a.pw<cap?Math.min(cap,a.pw+Z.rise*a.EL.rise*DT):Math.max(press?cap:0,a.pw-Z.fall*a.EL.fall*DT);if(!met||res)return;
   a.cdN=Math.max(0,a.cdN-DT);
   a.lz=a.pw<.2?a.lz+DT:Math.max(0,a.lz-DT*4);a.idle=Math.min(1,Math.max(0,(a.lz-1.7)/1.2));const inMid=a.pw>=.4&&a.pw<=.72;a.br=Math.max(0,a.br-DT);a.cdC=Math.max(0,a.cdC-DT);
   if(a.wind>0){a.wind-=DT;a.st+=Z.windRec*DT}
   else{if(a.pw>.5)a.st-=Z.drain*a.EL.fuel*(a.EM.fuel||1)*(inMid?1-a.K.mid:1)*((a.pw-.5)/.5)**1.3*DT;else if(a.pw<.4)gain(a,Z.rest*a.EB.rec*(a.EM.rec||1)*(1-a.pw)*DT);if(a.hold)a.st-=a.EH.hold*DT}
   if(a.st<=0){a.st=0;a.wind=Z.wind;a.tame=0;a.cb=0;a.br=0;release(a);E('wind',j,'body')}
   if(a.pw>=.6)a.hiT=t;const ok=!a.air&&!a.by&&!a.dn&&a.stun<=0&&a.wind<=0;
   // 瞬発:抜いた状態から一気に上げたときだけ、短い間よけいに力が出る
   if(a.pw<=.4)a.brOk=1;if(was<.6&&a.pw>=.6&&a.brOk&&a.wind<=0){a.brOk=0;if(a.K.burst>.05){a.br=Z.burst;if(a.K.burst>.3)E('burst',j,'legs')}}
   // 技つなぎ:いなし→(押す)はたき→(離す)手のパーツごとの決め技
   let used=false;if(a.cb){a.cbT-=DT;if(!ok||a.cbT<=0||o.dn){if(ok&&!o.dn){pay(a,Z.chainMiss);E('cbmiss',j,'maw')}a.cb=0;a.cdC=1}
    else if(a.cb===1&&a.pw>=.55&&was<.55){if(gap<.45&&!o.air&&!o.by){const g=Z.hataki*a.K.chain*(100/o.m)**.5*(o.plant>.9?.6:1)/(1+Math.max(0,-d*o.w)*.35);o.w-=d*g;o.v-=d*Z.hatakiV*g;act(j,'maw','hatak',g*1.7);a.cb=2;a.cbT=Z.chain*a.K.win;E('hataki',j,'maw',{g})}else a.cbT=0}
    else if(a.cb===2&&a.pw<=Z.low&&was>Z.low){used=true;a.cb=0;a.cdC=Z.chainCd;if(gap<.55&&!o.air&&!o.by){const hd=a.b.hand,g=Z.fin*a.EH.fp*a.K.chain*(100/o.m)**.5*(o.plant>.9?.7:1)/(1+(hd==='fork'||hd==='pile'?0:Math.max(0,-d*o.w)*.35));pay(a,a.EH.fin);if(o.hold)release(o);o.plant=0;
      if(hd==='crane'){o.air=true;o.y=Math.max(o.y,.02);o.vy=1.9;o.v=-d*(.5+.9*g);o.w-=d*2.4*g;act(j,'hand','back',9)}
      else if(hd==='grab'){o.w-=d*3.3*g;o.v-=d*.9*g;act(j,'hand','hiki',9)}
      else if(hd==='fork'){o.w*=.2;o.a*=.45;o.air=true;o.y=Math.max(o.y,.02);o.vy=2.2*Math.min(1.1,g);o.v=d*1.5*g;o.w+=d*3.1*g;act(j,'hand','lift',9)}
      else if(hd==='pile'){o.w*=.2;o.a*=.45;o.w+=d*3.4*g;o.v+=d*1.7*g;a.arm=1;act(j,'hand','pile',9)}
      else{o.w-=d*3.1*g;o.v+=d*.3*g;act(j,'hand','harai',9)}
      a.arm=1;a.cdH=Math.max(a.cdH,.6);E('finish',j,'hand',{h:hd,g})}else{pay(a,Z.chainMiss);E('cbmiss',j,'maw')}}}
   // いなし:相手が全力で来ているときに急に抜く
   if(!used&&was>Z.low&&a.pw<=Z.low&&t-a.hiT<.75&&ok&&a.cdN<=0&&gap<.25){a.cdN=.9;if(o.pw>=Z.high&&!o.air&&!o.by&&!o.dn){const g=Z.nuki*(.55+.6*o.pw)*(o.L.F*o.Q.F/330)**.6*(o.plant>.9?.45:1);o.w-=d*g;o.v-=d*Z.nukiV*g;a.v-=d*.5;gain(a,8+(a.EM.gain||0));act(j,'maw','inashi',g*1.7);E('nuki',j,'maw',{g});if(a.cdC<=0){a.cb=1;a.cbT=Z.chain*a.K.win}}else E('early',j,'maw')}
   // ため押し:低い出力でこらえてから一気に上げる
   if(a.pw<=Z.low&&gap<.5&&ok){a.lowT+=DT;a.tmT=0;if(a.lowT>=Z.ready&&!a.tame){a.tame=1;E('ready',j,'legs')}}
   else{a.lowT=0;if(a.tame){a.tmT+=DT;if(!ok||a.tmT>1.1)a.tame=0;else if(a.pw>=.72){a.tame=0;pay(a,Z.tameCost);gain(a,(a.EM.gain||0)*.6);a.v+=d*Z.tameV;if(gap<.35&&!o.air){strike(j,Z.tameJ,Z.tameLn,'legs','tame');E('tame',j,'legs')}else{a.w+=d*1.5;a.acts.push({slot:'legs',type:'self',w:1.1,t});E('tamemiss',j,'legs')}}}}});
  s.forEach((a,j)=>{const o=s[1-j],d=Math.sign(o.x-a.x)||a.f,b=a.b;
   const free=!a.air&&!a.by&&a.stun<=0&&!a.dn&&!res;a.stun=Math.max(0,a.stun-DT);a.arm=Math.max(0,a.arm-DT*(b.hand==='pile'?5:2.2));a.scoop=Math.max(0,a.scoop-DT*2.2);
   if(a.f!==d&&free){a.turn+=DT;if(a.turn>a.L.turn){a.f=d;a.turn=0}}else a.turn=0;
   const face=a.f===d;a.yaw+=(a.f-a.yaw)*Math.min(1,DT*9);
   const kc=C?Z.k0+(1-Z.k0)/.65*a.pw:1;a.cdH=Math.max(0,a.cdH-DT*kc);a.cdD=Math.max(0,a.cdD-DT*kc);a.cdL=Math.max(0,a.cdL-DT);a.cdI=Math.max(0,a.cdI-DT);
   // 進む力
   if(free&&face){if(!met){const V=a.L.v*a.Q.v*(a.O.slow||1);a.v+=d*Math.max(0,V-a.v*d)*DT*(b.legs==='tire'?6:4)}
    else{const tm=t-meetT;let q=a.L.F*a.Q.F;if(b.legs==='tire')q*=1.3-.5*Math.min(1,tm/3.5);if(b.legs==='cat')q*=.85+.3*Math.min(1,tm/5);q*=1-.6*Math.min(1,Math.max(0,-a.a*d/.7));if(o.low&&!a.low&&gap<.3&&!o.air)q*=p.head.tug.weaken;if(a.ext>.3)q*=.88;if(a.up>.2)q*=.45;if(a.brT>0)q*=p.hand.ladder.idle;if(a.hold&&b.hand==='grab')q*=p.hand.grab.push;q*=1-Math.min(.75,late*p.late*(.35+Math.max(0,-d*a.x)));if(C)q*=(Z.f0+Z.f1*a.pw)*(a.wind>0?Z.windF:1)*(a.br>0?1+a.K.burst:1)*(a.pw>=.4&&a.pw<=.72?1+a.K.mid*Z.mid:1);F[j]=q*(gap>.8?.75:1)*(RD.F?RD.F[a.b.legs]:1)}}
   // 支え脚:組んだら張る
   if(b.legs==='leg')a.plant=met&&free&&gap<.5&&(!C||a.pw<.55)?Math.min(1,a.plant+DT*2.4):Math.max(0,a.plant-DT*(a.air||a.by?9:C?2.6:1.2));
   // ミキサー
   if(b.body==='mixer'){const per=3.4,k=(t+.4)%per;const on=met&&k<per*p.body.mixer.on*a.Q.trick&&!a.by;if(on&&a.spin<.3&&!a.sp){a.sp=1;E('spin',j,'body')}if(!on)a.sp=0;a.spin+=((on?1:0)-a.spin)*DT*5;a.ang+=(2+a.spin*17)*DT;if(on&&gap<.12)o.w+=d*p.body.mixer.twist*DT*a.spin}
   // 高所作業車:近づくと伸びてのしかかる
   if(b.body==='lift'){const on=met&&gap<.45&&!a.by&&!a.air&&t-meetT>.4;if(on&&a.ext<.05&&!a.ex){a.ex=1;E('extend',j,'body')}if(!on&&a.ext<.05)a.ex=0;a.ext+=((on?1:0)-a.ext)*DT*(on?1.5:2.6);if(a.ext>.35&&gap<.35&&!o.air&&!o.by){const pw=p.body.lift.press*a.ext*DT;if(o.low){o.w-=d*pw*1.25;o.acts.push({slot:'body',type:'crush',w:pw*1.6,t})}else{o.w+=d*pw;o.acts.push({slot:'body',type:'press',w:pw*1.3,t})}}}
   if(!met)return;
   // ロードローラー:前輪を持ち上げ、ドスンと踏み込む。相手がいなければ前にのめる
   if(b.legs==='roller'){const R=a.L;a.cdS=Math.max(0,a.cdS-DT*kc);if(!free){a.upT=0;a.up=Math.max(0,a.up-DT*6)}
    else if(a.upT>0){a.upT-=DT;a.up=Math.min(1,a.up+DT/R.rise*1.25);if(a.upT<=0){a.cdS=R.per/(a.Q.trick>1?1.12:1);a.stp=1;if(face&&gap<.3&&!o.air&&!o.by){const g=strike(j,R.J*(C?.75+.5*a.pw:1),R.ln,'legs','stomp');a.v+=d*R.surge;E('stomp',j,'legs',{g})}else{a.w+=a.f*R.miss;a.v+=a.f*.7;a.acts.push({slot:'legs',type:'self',w:1.3,t});E('stumble',j,'legs')}}}
    else{a.up=Math.max(0,a.up-DT*9);if(a.cdS<=0&&face&&gap<.3&&!o.air&&t-meetT>.4){a.upT=R.rise;E('rise',j,'legs')}}}
   // 連結トレーラー:押し込まれると真ん中で折れ、後ろ半分が横から回り込む
   if(b.body==='trailer'){const O=a.O;a.cdF=Math.max(0,(a.cdF||0)-DT);if(gap<.12&&a.v*d<-.04&&(!C||a.pw>=.45&&!a.cb))a.pr+=DT;else a.pr=Math.max(0,a.pr-DT*.7);
    if(a.foT<=0&&a.pr>O.need&&a.cdF<=0&&free&&face){a.foT=1.25;a.pr=0;a.cdF=O.cd+1.25;a.sw=0;if(C)pay(a,a.EB.fold);E('fold',j,'body')}
    if(a.foT>0){a.foT-=DT;const u=1.25-a.foT;a.fold=u<.35?u/.35:u<.7?1:Math.max(0,1-(u-.7)/.55);if(a.air||a.by){a.foT=0}else if(!a.sw&&u>=.33){a.sw=1;if(gap<.45&&!o.air&&!o.by){const g=(o.plant>.9?.6:1)*(100/o.m)**.5*(o.fold>.3?1.3:1);o.w-=d*O.swing*g;o.v-=d*O.push*g;o.spin>.5&&(a.w-=d*.4);act(j,'body','tail',O.swing*g*1.3);E('tail',j,'body',{g})}}}else a.fold=Math.max(0,a.fold-DT*4)}
   // 牽引車:下にもぐって起こす
   if(a.low&&gap<.28&&face&&free&&!o.air&&!o.by&&o.ext<.6){o.w+=d*p.head.tug.raise*DT*(o.plant>.9?.6:1);if(C&&a.wind<=0)a.st-=a.ED.use*DT;o.acts.push({slot:'head',type:'under',w:p.head.tug.raise*DT*1.1,t});if(!a.un){a.un=1;E('under',j,'head')}}
   // 不整地車:土俵際、または曲者なら立合いで跳び越す
   if(b.legs==='spring'&&free&&a.cdL<=0&&a.leapN<2&&!s[1-j].air){const land=o.x+d*(o.r+a.r+.45),edge=RING+d*a.x<p.legs.spring.edge;const early=a.leapN===0&&gap<.5&&(b.maw==='kuse'||b.maw==='machi'&&o.v*-d>1.5);if((edge||early)&&Math.abs(land)<RING-.12&&face&&gap<1){a.leapN++;a.cdL=2.6;a.air=true;a.vy=4.5;a.v=(land-a.x)/.92;a.leap=true;release(a);E('leap',j,'legs');a.jump=t;if(o.ext>.55){a.v=-d*.9;a.w-=d*2.2;a.vy=2.4;act(1-j,'body','block',2.4);E('block',1-j,'body')}return}}
   // 曲者:引いて泳がせる
   if(a.Q.inashi&&free&&a.cdI<=0&&gap<.2&&!a.hold&&RING+d*a.x>.85&&t-meetT>.7){a.cdI=3.1;a.v=-d*1.9;const g=p.maw.kuse.inashi*(F[1-j]?1:.3)*(o.L.F*o.Q.F/330)*(o.plant>.9?.3:1);o.w-=d*g;o.v-=d*.55*g;act(j,'maw','inashi',g*1.5);E('inashi',j,'maw');a.stun=.28}
   const pinned=o.hold&&o.b.hand==='grab';
   // 手
   const H=a.H,hd=b.hand;if(a.jet>0)a.cdH=Math.max(a.cdH,p.head.siren.lock);
   if(a.hold){const h=a.hold;h.t+=DT;if(!free||o.air&&!h.up){release(a);o.by=null}
    else if(hd==='grab'){o.acts.push({slot:'hand',type:'clamp',w:.012,t});if(h.t>H.dur){release(a);o.by=null}}
    else if(hd==='fork'){const heavy=o.m>H.cap;const top=heavy?.12:.34;o.y=Math.min(top,o.y+DT*1.1);o.vy=0;h.up=true;o.plant=0;o.acts.push({slot:'hand',type:'lift',w:.03,t});if(h.t>H.dur*(heavy?.55:1)){release(a);o.by=null;o.air=true;o.w+=d*H.drop;act(j,'hand','lift',H.drop)}}
    else if(hd==='crane'){const sp=a.spin>.45?p.body.mixer.sling:1,k=Math.min(1,H.cap*(sp>1?1.12:1)/o.m);const top=.62*k*k;o.y=Math.min(top,o.y+DT*.75*k);o.vy=0;h.up=true;o.plant=0;o.acts.push({slot:'hand',type:'hang',w:.02,t});
     if(h.t>H.dur){const fw=RING-d*o.x,bw=RING+d*a.x+dist;const dir=fw<=bw*.6?d:-d;if(o.y<.2){E('heavy',j,'hand');a.w+=d*1.9;a.stun=.35;act(1-j,'body','heavy',1.8);release(a);o.by=null;o.air=o.y>0}
      else{const V=H.thr*k*sp;o.air=true;o.vy=dir===d?1.9:3.1;o.v=dir*V;o.w=dir*V*H.spin*(o.O.round||1);act(j,'hand',dir===d?'throw':'back',V*1.5);if(sp>1)act(j,'body','sling',V*.7);E('throw',j,'hand',{back:dir!==d,sling:sp>1});a.v-=dir*V*.32*o.m/a.m;a.w-=dir*V*.22*(sp>1?1.7:1);a.acts.push({slot:'hand',type:'self',w:V*.4,t});release(a);o.by=null;a.stun=.2}}}
   }else if(free&&face&&a.cdH<=0&&!o.by&&!pinned){
    if(hd==='ladder'){if(RING+d*a.x<H.room*(RING<2?.62:1)&&gap<.3&&a.v*d<.1&&!o.air){a.cdH=H.cd+H.dur;a.brT=H.dur;pay(a,a.EH.use);E('brace',j,'hand')}}
    else if(hd==='pile'){if(gap<.68&&!o.air){a.cdH=H.cd*(a.Q.trick>1?.92:1);a.side^=1;a.arm=1;pay(a,a.EH.use);const g=strike(j,H.J,H.ln,'hand','pile');a.v-=d*H.J*.16/a.m;E('hit',j,'hand',{side:a.side,g})}}
    else if(gap<H.reach&&!o.air){a.prog+=DT*kc/H.time*(hd==='crane'&&o.spin>.5?1.9:1)*(o.low&&hd==='fork'?.6:1);if(a.prog>=1){a.hold={t:0};o.by=hd==='grab'?null:j+1;if(hd==='grab')o.clamp=1;release(o);if(s[1-j].hold)s[1-j].hold=null;E('hold',j,'hand',{h:hd});if(hd!=='grab'){o.ext*=.5}}}else a.prog=Math.max(0,a.prog-DT*.6)}
   // はしご車:後ろの俵へはしごを突っ張って残し、縮める反動で押し返す
   if(hd==='ladder'){if(a.brT>0){a.brT-=DT;if(a.air||a.by||a.dn||!face){a.brT=0}else{a.brace=Math.min(1,a.brace+DT/H.time);if(a.brT<=0&&a.brace>.8){a.v+=d*.35;if(gap<.3&&!o.air){const g=strike(j,H.J,H.ln,'hand','kick');E('kick',j,'hand',{g})}}}}else a.brace=Math.max(0,a.brace-DT*5)}
   // 頭
   if(b.head==='shovel'&&!pinned&&free&&face&&a.cdD<=0&&gap<.34&&!o.air&&!o.by&&t-meetT>.35){a.cdD=a.D.cd;a.scoop=1;pay(a,a.ED.use);const k=(C?Math.min(1,.5+.7*o.pw):1)*(o.low?.35:1)*Math.min(1.15,a.D.cap/o.m);if(k<=.3||C&&k<.62)E('slip',j,'head');else{o.air=true;o.vy=a.D.vy*k;o.w+=d*a.D.ln*k;o.v+=d*a.D.push*k;o.plant=0;if(o.hold)release(o);act(j,'head','scoop',2.3*k);E('scoop',j,'head',{k})}}
   if(b.head==='ball'){const om=TAU_/a.D.per*(a.Q.trick>1?1.12:1),p0=a.ph;a.ph+=om*DT;if(Math.floor(a.ph/TAU_)>Math.floor(p0/TAU_)&&free){if(face&&gap<.8&&!o.air){pay(a,a.ED.use);const h=a.hold?1.3:1;const g=strike(j,a.D.J*h*(a.leapHit?1.3:1),a.D.ln,'head','ball');a.v-=d*a.D.J*.3/a.m;E('ball',j,'head',{g})}else{a.w+=a.f*a.D.miss;a.v+=a.f*.35;a.acts.push({slot:'head',type:'self',w:1.1,t});E('miss',j,'head')}}}
   // 放水銃:間があるほどよく押し流す。くっつかれると勢いが出ず、撃つ反動で自分も下がる
   if(b.head==='siren'){const D=a.D;if(a.jet>0){a.jet=free&&face?a.jet-DT:0;if(gap<D.reach&&!o.by){const g=(gap<.1?D.near:1)*(o.plant>.9?.55:1)*(o.low?.6:1);o.v+=d*D.J*g/o.m*DT;if(!o.air)o.w+=d*D.J*g*D.ln/o.m*DT;o.acts.push({slot:'head',type:'jet',w:D.J*g*DT/75,t})}a.v-=d*D.J*D.back/a.m*DT}
    else if(a.cdD<=0&&free&&face&&gap<D.reach&&!o.air&&!pinned&&t-meetT>.3){a.jet=D.dur;a.cdD=D.cd/(a.Q.trick>1?1.12:1);E('jet',j,'head')}}
  });
  // 土俵際。俵に足が掛かると一度だけ残す。押した側は勢いの分だけ前にのめる
  if(met&&!res)s.forEach((a,j)=>{const o=s[1-j],e=Math.sign(a.x)||1,room=RING-Math.abs(a.x),clinch=gap<.16&&!sepY(s);if(a.dn||a.air||a.by)return;const push=(o.dn||o.air||o.by||Math.sign(a.x-o.x)!==e)?0:Math.max(0,o.v*e)+Math.max(0,F[1-j])/900;
   if(!a.taw&&room<.07&&a.v*e>0&&a.v*e<p.taw.lim*a.L.edge*a.Q.grip&&Math.abs(a.a)<p.taw.lean){a.taw=1;a.tawT=p.taw.dur*a.L.edge;a.v=-e*.12;a.w-=e*p.taw.up;if(clinch&&push>0){o.w+=e*p.taw.over*push;o.v*=.5;act(j,'legs','taw',p.taw.over*push)}E('taw',j,'legs')}
   // うっちゃり:押してくる勢いを自分ごと後ろへ流す
   const lean=a.a*e;if(!a.ut&&clinch&&room<p.ut.room&&lean>p.ut.lean&&push>p.ut.push&&o.ext<.6){a.ut=1;const hk={crane:1.15,grab:1.2,fork:1.05,pile:.8,ladder:.9}[a.b.hand]*(a.hold?1.25:1)*(a.b.body==='mixer'?1.15:1)*(100/o.m)**.5;const g=p.ut.pow*push*hk;o.w+=e*g;o.v+=e*g*.35;a.w+=e*p.ut.self;a.v-=e*.25;act(j,'hand','utcha',g*1.4);E('utcha',j,'hand',{g})}});
  // つかまれて宙にいる間の後始末
  s.forEach((a,j)=>{if(a.by&&!s[a.by-1].hold){a.by=null;if(a.y>0)a.air=true}});
  const clamp=(s[0].b.hand==='grab'&&s[0].hold)||(s[1].b.hand==='grab'&&s[1].hold);const carry=s[0].by||s[1].by;
  // 体のぶつかり
  let N=0;const dir=Math.sign(dx)||1,sep=Math.abs(s[0].y-s[1].y)>.75;
  if(!met&&gap<=.08&&!sep){met=true;meetT=t;const q=s.map(a=>a.m*Math.abs(a.v)*(a.b.head==='ball'?1.3:a.b.head==='shovel'?1.1:a.low?.85:1));const M=s[0].m+s[1].m;
   s.forEach((a,j)=>{const o=s[1-j];let J=q[1-j]*p.clash;if(a.bump){const rf=J*.5;J*=.5;o.v-=0;q[j]+=rf/p.clash;act(j,'head','bounce',rf/70);E('bounce',j,'head')}a.J=J});
   const imp=s.map((a,j)=>q[1-j]*p.clash);s.forEach((a,j)=>{const o=s[1-j],d=j?-1:1;const J=Math.min(a.bump?a.J:imp[j],p.clashMax);a.v=-d*J/a.m*.55+0;a.w-=d*J*p.clashLean/a.m*(a.ext>.3?1.3:1);if(J>120)act(1-j,'legs','clash',J/170)});E('clash',q[0]>q[1]?0:1,'legs',{p:Math.abs(q[0]-q[1])/(q[0]+q[1])})}
  if(met&&!sep){const g0=.02,pen=g0-gap,rv=(s[1].v-s[0].v)*dir;if(pen>0||clamp||carry)N=pen*24000-rv*2300;if(!(clamp||carry))N=Math.max(0,N);N=Math.max(-2600,Math.min(9000,N));if(s[0].air||s[1].air){if(pen<=0)N=0;else N=Math.min(N,1500)}}
  s.forEach((a,j)=>{const o=s[1-j],d=j?-dir:dir,edge=RING-Math.abs(a.x)<.7;
   let c=a.air||a.by?30:p.damp*(RD.grip?RD.grip[a.b.legs]:1)*a.L.grip*a.Q.grip/tired*(edge?a.L.edge:1)*(1+Math.max(a.plant*p.legs.leg.hold,a.brace*p.hand.ladder.hold))*(1-.35*a.up);
   if(!met)c=0;if(C)c*=Z.damp*(1+a.K.dig*(1-a.pw))*(1-.5*a.idle);let f=d*F[j]-d*N*(a.fold>.1?1-(1-p.body.trailer.soak)*a.fold:1);
   if(a.b.body==='tank'){const k=p.body.tank.k,mw=p.body.tank.mw;const ab=(f-c*a.v)/a.m;a.vw+=(-k*a.xw-1.5*a.vw-ab*.9)*DT;a.xw+=a.vw*DT;a.xw=Math.max(-.5,Math.min(.5,a.xw));f+=mw*k*a.xw;const push=mw*k*a.xw*d;if(push>150&&!a.sl){a.sl=1;E('slosh',j,'body');}if(push<20)a.sl=0;if(push>90&&gap<.15)o.acts.push({slot:'body',type:'slosh',w:.03,t});a.w+=a.xw*p.body.tank.sway*DT}
   if(a.tawT>0){a.tawT-=DT;c*=p.taw.hold;}if(a.dn)c*=1.2;
   a.v=(a.v+f/a.m*DT)/(1+c/a.m*DT);
   a.v=Math.max(-5,Math.min(5,a.v))});
  s.forEach((a,j)=>{a.x+=a.v*DT;const o=s[1-j];
   if(a.air){a.vy-=9.8*DT;a.y+=a.vy*DT;if(a.y<=0&&a.vy<0){const hard=a.vy;a.y=0;a.vy=0;a.air=false;a.v*=.45;a.w*=.6;E('land',j,'legs',{leap:!!a.leap});if(a.leap){a.leap=false;if(Math.abs(o.x-a.x)<a.r+o.r+.7){o.turn=0;o.acts.push({slot:'legs',type:'behind',w:1.2,t});if(o.v*o.f>0)o.v+=o.f*.5}}if(Math.abs(a.a)>p.landFall&&!a.dn){a.dn=Math.sign(a.a);a.dnT=t;a.w=a.dn*Math.max(1.6,Math.abs(a.w))}}}
   const st=p.stab*a.O.stab*a.L.stab*(1-p.body.lift.wob*a.ext)*(1+Math.max(a.plant,a.brace)*.5)*(1-.3*a.up)/(1+late*.42)*(a.air||a.by?.25:1)*(C?(Z.s0-Z.s1*a.pw)*(a.wind>0?Z.windS:1)*Z.stab*(a.Q.st||1)*(1-.5*a.idle):1);const bias=met&&!a.air?a.f*(a.Q.bias+(C?(a.pw-.65)*Z.lean:0)):0;
   if(a.dn){a.w+=(a.dn*p.topple*Math.sin(Math.min(1.5,Math.abs(a.a)))-.6*a.w)*DT}else a.w+=(-st*(a.a-bias)-p.wdamp*a.w)*DT;a.a+=a.w*DT;const lim=a.dn?LAY:2;a.a=Math.max(-lim,Math.min(lim,a.a))});
  if(!sep&&!s[0].air&&!s[1].air&&met){const g=Math.abs(s[1].x-s[0].x)-s[0].r-s[1].r;if(g<-.12){const k=(-.12-g)/2;s[0].x-=dir*k;s[1].x+=dir*k}}
  if(rec)fr.push(s.map(a=>[a.x,a.y,a.a,a.yaw,a.ext,a.spin,a.ang,a.xw,a.ph,a.arm,a.scoop,a.plant,a.hold?1:0,a.prog,a.by?1:0,a.v,a.up,a.brace,a.fold,C?a.pw:.65,a.st/a.EB.max,a.wind>0?1:0,a.tame,a.br>0&&a.K.burst>.3?1:0,a.cb,a.jet>0?1:0]));
  // 見た目と実況のための合図。計算の状態は変えない
  if(rec&&met&&!res&&t-meetT>.45&&!sep)s.forEach((a,j)=>{const o=s[1-j],d=j?-dir:dir,b=a.b,k=a.cue??={},near=gap<.18&&!a.air&&!o.air&&!a.by&&!a.dn,fw=a.v*d;const cue=(n,ok,need,slot,cd,o2)=>{k[n]=ok?(k[n]||0)+DT:0;if(k[n]>need&&!(t<k[n+'t'])&&!(t<k.next)){k.next=t+1;k[n+'t']=t+cd;k[n]=0;E(n,j,slot,o2)}};
   if(b.body==='dump')cue('omoi',near&&F[1-j]>120&&fw>-.35&&fw<.2,.16,'body',3.4);
   if(b.maw==='seme')cue('deru',near&&fw>.16&&F[j]>90,.12,'maw',3.2);
   if(b.maw==='machi')cue('taeru',near&&F[1-j]>120&&fw>-.22&&fw<.12,.22,'maw',3.6);
   if(RD.grip)cue('suberu',!a.air&&!a.by&&!a.dn&&fw<-.75,.08,'legs',2.6)});
  // 倒れはじめと、土がついた瞬間
  s.forEach((a,j)=>{if(!a.dn&&!a.by&&!(a.air&&a.y>.1)&&Math.abs(a.a)>p.fall){a.dn=Math.sign(a.a);a.dnT=t;a.dnHold=!!s[1-j].hold;const o=s[1-j];if(!o.dn&&!o.air&&gap<.14&&!sepY(s))o.w+=a.dn*p.drag*(a.hold||a.dnHold?1.7:1)*(100/o.m)**.5*(o.plant>.9?.6:1);if(a.hold){a.hold=null;o.by=null}E('tip',j,'x')}
   if(a.tch)return;const fall=a.dn&&Math.abs(a.a)>=LAY-.01&&a.y<.05,ob=Math.abs(a.x)>RING&&!a.air&&!a.by||a.by&&Math.abs(a.x)>RING+.02;if(fall||ob){a.tch={j,t,fall:!fall&&ob?0:1};touch.push(a.tch);if(!res)res=judge(j,a.tch.fall)}});
  if(res&&(touch.length>1||t-touch[0].t>.45))return true;return false}
 return{tick,fr,ev,s,get t(){return t},get met(){return met},get done(){return res},end};
 function end(){
 if(!res)return{win:-1,how:'draw',t,te:t,fr,ev,part:null,meetT,touch,close:false};
 const diff=touch.length>1?touch[1].t-touch[0].t:9,same=diff<.5*DT;
 if(same)return{win:-1,how:'dotai',t:touch[0].t,te:t,fr,ev,part:null,meetT,touch,diff:0,close:true};
 return{...res,te:t,fr,ev,meetT,touch,diff,close:diff<=CLOSE}}
 function judge(lj,fl){const out={win:1-lj,fall:fl};const T1=t;
 const L=s[lj],W=s[1-lj],sc={};const tr=L.dnT&&fl?L.dnT:t;const held=W.hold||L.dnHold;let last=null;for(const c of L.acts){const k=c.w*Math.exp(-(tr-c.t)/1.1);if(c.t>tr+.02)continue;const id=c.slot+c.type;sc[id]=sc[id]||{slot:c.slot,type:c.type,k:0};sc[id].k+=k}
 const rank=Object.values(sc).sort((x,y)=>y.k-x.k);const oth=rank.filter(c=>c.type!=='self'),self=(sc.handself?.k||0)+(sc.headself?.k||0)+(sc.legsself?.k||0);const top=oth[0]||{slot:'legs',type:'push',k:0};const gap=Math.abs(s[0].x-s[1].x)-s[0].r-s[1].r;
 const fwd=L.a*L.f>0,has=(ty,m=.35)=>oth.some(c=>c.type===ty&&c.k>m);let how;
 if(self>.45&&self>top.k)how=out.fall?'koshi':'isami';
 else if(!out.fall){if(L.by)how='tsuri';else if(top.type==='utcha')how='uttcha';else if(['throw','back','sling'].includes(top.type))how=has('back',.3)?'uttcha':'uwate';else if(L.f*(L.x)>0&&(gap>.3||has('behind',.2)))how=gap>.5&&!has('behind',.4)?'isami':'okuri';else if(W.b.hand==='grab'&&held)how='yori';else if(['pile','ball'].includes(top.type))how='tsuki';else how='oshi'}
 else{if(top.type==='throw')how='uwate';else if(top.type==='back'||top.type==='utcha')how='uttcha';else if(top.type==='scoop')how='sukui';else if(top.type==='hiki')how='hikio';else if(top.type==='harai')how='suso';else if(fwd&&top.type!=='taw'||top.type==='crush'||top.type==='inashi'||top.type==='tail'||top.type==='hatak')how=has('inashi',.15)||has('crush',.15)||has('tail',.15)||has('hatak',.15)?'hataki':top.k<.15?'koshi':'oshitao';else if(top.type==='press')how='abise';else if(held&&W.b.hand==='grab')how='yoritao';else if(['pile','ball'].includes(top.type))how='tsukitao';else if(top.k<.12)how='koshi';else how='oshitao'}
 const selfLose=how==='isami'||how==='koshi';let part=selfLose&&self>.2?(rank.find(c=>c.type==='self')||top):top;
 // 決まり手と「効いたパーツ」を必ず一致させる
 const WANT={uwate:['throw','sling'],uttcha:['back','utcha','sling'],sukui:['scoop'],hataki:['hatak','inashi','crush','tail'],hikio:['hiki'],suso:['harai'],abise:['press'],tsuki:['pile','ball'],tsukitao:['pile','ball'],yori:['clamp'],yoritao:['clamp'],tsuri:['hang','lift'],okuri:['behind']};
 if(WANT[how])part=oth.find(c=>WANT[how].includes(c.type))||part;else if(how==='oshi')part=oth.find(c=>!['inashi','press','crush','throw','back','hang','lift'].includes(c.type)&&c.k>.12)||{slot:'legs',type:'push'};
 E('end',out.win,part.slot,{how});
 return{win:out.win,how,t:T1,part:{side:selfLose&&self>.2?1-out.win:out.win,slot:part.slot,type:part.type},fall:!!out.fall}}
}

// CPUの操作。人間と同じボタンだけを使い、相手の出力は少し遅れて見える
const STYLES={gan:'押し一筋。息切れしやすい',yomi:'全力で押すと、抜いていなしてくる',tame:'こらえてから一気に来る',mix:'押し・いなし・ためを混ぜてくる'};
function makeCpu(style,seed=7,react=.28){let sd=seed*7919%2147483647||7;const rn=()=>(sd=sd*48271%2147483647)/2147483647;const see=[];let rest=false,plan=style==='mix'?'gan':style,next=2.2,drop=0,cool=.8,seenHi=0,low=false,lowEnd=0,pushEnd=1.6+rn(),cbs=0,cbT=0,cbGo=true;
 return(t,j,s,gap,met)=>{const a=s[j],o=s[1-j];see.push(o.pw);const op=see[Math.max(0,see.length-1-Math.round(react/DT))];if(!met)return true;const room=RING-Math.max(0,a.x*(a.x>o.x?1:-1)),m=a.EB.max;
  if(style==='mix'&&t>next){next=t+1.6+rn()*1.6;plan=['gan','yomi','tame'][rn()*3|0]}
  if(a.st<m*.24)rest=true;if(a.st>m*.6)rest=false;cool-=DT;
  if(t<drop)return false;
  if(a.cb&&(style==='yomi'||style==='mix')){if(a.cb===1){if(cbs!==1){cbs=1;cbT=t+.12+react*.5;cbGo=rn()<.75}return cbGo&&t>cbT}if(cbs!==2){cbs=2;cbT=t+.08+react*.5}return t<cbT}cbs=0;
  if(plan==='yomi'){seenHi=op>.78?seenHi+DT:0;if(seenHi>.18&&a.pw>.6&&cool<=0&&gap<.25){cool=1.5+rn()*1.6;drop=t+.42;return false}if(rest)return a.pw<.38;return a.pw<.7}
  if(plan==='tame'){if(low){if(a.tame||room<.42||t>lowEnd){low=false;pushEnd=t+1.2+rn()*.6;return true}return false}if(t>pushEnd&&room>.6){low=true;lowEnd=t+2}return rest&&t>pushEnd?a.pw<.25:true}
  if(rest)return a.pw<.25;return true}}
// 操作つきの取組で使う、パーツごとの性格
// 足:rise/fall=出力の上がり下がり fuel=燃費 burst=瞬発 dig=こらえる力 体:max=スタミナ rec=戻り fold=折れるときの消費
// 手:hold=つかむ間の毎秒の消費 use=1回の消費 fin=決め技の消費 頭:use=消費 guard=受けたときの減り まわし:rec/fuel/gain=技が決まると戻る量
const ENG={legs:{cat:{rise:.78,fall:.85,fuel:.72,burst:0,dig:.55,mid:.1},tire:{rise:1.6,fall:1.45,fuel:1.12,burst:.4,dig:0},leg:{rise:.72,fall:.9,fuel:1,burst:0,dig:.4},spring:{rise:1.45,fall:1.35,fuel:1.1,burst:.45,dig:.05},roller:{rise:.8,fall:.8,fuel:1.12,burst:.1,dig:.2,mid:.25}},
 body:{dump:{max:135,rec:.7,dig:.25},mixer:{max:92,rec:1.6,chain:.12},tank:{max:108,rec:1,mid:.35},lift:{max:92,rec:1.25,burst:.2,chain:.05},trailer:{max:108,rec:.9,fold:14,chain:.1}},
 hand:{crane:{fp:0.54,hold:9,use:0,fin:8,chain:.14},grab:{fp:0.6,hold:7,use:0,fin:7,chain:.06},fork:{fp:0.92,hold:6,use:0,fin:8,mid:.15},pile:{fp:1.536,hold:0,use:1.1,fin:9,burst:.2},ladder:{fp:1.133,hold:0,use:5,fin:7,dig:.2}},
 head:{shovel:{use:7},ball:{use:4,chain:.1},tug:{use:2,dig:.1},bump:{use:0,back:3,guard:.35,mid:.15},siren:{use:3,burst:.1}},
 maw:{seme:{fuel:1.08,rec:.85,burst:.15},machi:{rec:1.2,dig:.2},kuse:{gain:10,chain:.2,win:.25}}};
const traits=b=>{const g=k=>SL.reduce((a,s)=>a+(ENG[s][b[s]][k]||0),0);return{burst:g('burst')*CTL.kB,dig:g('dig')*CTL.kD,mid:Math.min(.8,g('mid')*CTL.kM),chain:.7+g('chain')*CTL.kC,win:1+g('win')}};
// 型の目安[瞬発,耐久,ミッド,コンボ]
const KATA=['瞬発','耐久','ミッド','コンボ'],KT={cat:[0,3,1,0],tire:[3,0,0,1],leg:[0,3,0,1],spring:[3,0,0,1],roller:[1,1,2,0],dump:[0,3,0,0],mixer:[0,0,0,3],tank:[0,0,3,0],lift:[2,0,0,1],trailer:[0,1,1,2],crane:[0,0,0,3],grab:[0,1,1,1],fork:[0,0,3,0],pile:[3,0,0,0],ladder:[0,3,0,0],shovel:[1,0,2,0],ball:[1,0,0,2],tug:[0,2,0,0],bump:[0,0,2,1],siren:[1,1,0,1],seme:[3,0,0,0],machi:[0,3,0,0],kuse:[0,0,0,3]};
const kata=b=>{const v=[0,1,2,3].map(i=>SL.reduce((a,k)=>a+KT[b[k]][i],0)),o=[0,1,2,3].sort((x,y)=>v[y]-v[x]);return{v,main:o[0],sub:v[o[0]]-v[o[1]]<=1&&v[o[1]]>=3?o[1]:-1}};
// 操作つきの取組だけで使う強さ。まわしの押す力は名前どおり攻め>曲者>待ち。残りは見るだけの数値Pに倍率を掛ける
const PMB=c=>{c.maw.seme.F=1.22;c.maw.kuse.F=.98;c.maw.machi.F=.86;for(const k in c.maw)c.maw[k].st=1;c.maw.seme.st=.85;c.maw.machi.st=1.15};
const PMX={"legs.cat.F":0.918,"legs.cat.stab":0.934,"legs.cat.grip":0.942,"legs.tire.F":1.21,"legs.tire.stab":1.37,"legs.tire.grip":1.232,"legs.leg.F":1.031,"legs.leg.stab":1.06,"legs.leg.hold":1.06,"legs.spring.F":1.156,"legs.spring.stab":1.929,"legs.spring.grip":1.209,"legs.roller.F":0.988,"legs.roller.stab":0.98,"legs.roller.J":0.967,"body.dump.stab":1.121,"body.mixer.stab":1.251,"body.mixer.twist":1.187,"body.tank.stab":1,"body.tank.sway":1.001,"body.lift.stab":1.899,"body.lift.press":2.016,"body.lift.weak":0.509,"body.trailer.stab":1.038,"body.trailer.swing":1.043,"body.trailer.push":1.035,"hand.crane.thr":0.926,"hand.crane.time":1.099,"hand.grab.dur":1.602,"hand.grab.push":1.436,"hand.grab.time":0.696,"hand.fork.drop":0.621,"hand.fork.time":1.554,"hand.pile.J":1.815,"hand.pile.ln":1.487,"hand.ladder.J":1.778,"hand.ladder.hold":1.635,"hand.ladder.cd":0.625,"head.shovel.ln":1.688,"head.shovel.vy":1.242,"head.shovel.cd":0.639,"head.ball.J":1.898,"head.ball.ln":1.395,"head.ball.miss":0.716,"head.tug.raise":1.434,"head.tug.weaken":0.816,"head.bump.back":0.562,"head.bump.take":1.705,"maw.seme.st":1.267,"maw.machi.st":1.188,"maw.kuse.st":1.398,"maw.kuse.inashi":1.189};
const PM=(()=>{const c=JSON.parse(JSON.stringify(P));PMB(c);for(const k in PMX){const q=k.split('.');const l=q.pop();const o=q.reduce((a,b)=>a[b],c);o[l]*=PMX[k]}return c})();
if(typeof module!=='undefined')module.exports={P,PM,PMB,simulate,startSim,makeCpu,ENG,CTL,STYLES,ALL,SL,OPT,keyOf,traits,kata,KATA,KT,DOHYO,onDohyo};
