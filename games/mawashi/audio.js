// お囃子。曲も楽器も全部その場で合成する。太鼓・ふち打ち・鉦・三味線・笛
const BGM=(()=>{
let C=null,OUT=null,nz=null,cur=null,want=null,tick=0,free=0,on=true;
const YO=[0,2,5,7,9],MI=[0,1,5,7,8];
// 笛と三味線は8分音符、太鼓と鉦は16分音符で1小節。数字は音階の何番目か、-は伸ばす、.は休み
const SONG={
 tabi:{bpm:100,fue:['5-7532-3','5---..35','7-875-32','3-------','5-78a-87','8-757-..','5323-532','0-------'],sha:['0.32.3.2','0.35.3.2','2.53.5.3','3.5.3.2.'],don:['D..kd.k.d..kd.kk','D..kd.k.D.d.d.kk'],kane:['c...c.c.c...c.cc'],v:{fue:.5,sha:.5,don:.42,kane:.3}},
 tori:{bpm:150,fue:['55758-75','7-535-..','55758-a8','78757-..','a-878-75','75357-..','35753-20','2355----'],sha:['00302030','00352530','22532350','33535320'],don:['D.kkD.dkD.kkDdkk','D.kkD.dkD.DdD.kk'],kane:['c.ccc.ccc.ccc.cc'],v:{fue:.62,sha:.55,don:.8,kane:.42}}};
const hz=(sc,root,n)=>root*2**(Math.floor(n/5)+sc[n%5]/12);
function buf(){const b=C.createBuffer(1,C.sampleRate,C.sampleRate),a=b.getChannelData(0);let s=7;for(let i=0;i<a.length;i++){s=s*16807%2147483647;a[i]=s/1073741824-1}return b}
const env=(t,v,d,a=.003)=>{const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);return g};
function osc(ty,f,t,d,g,o,f2){const s=C.createOscillator();s.type=ty;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d*.5);s.connect(g).connect(o);s.start(t);s.stop(t+d+.05);return s}
function hush(t,d,v,ty,f,q,o){const s=C.createBufferSource(),l=C.createBiquadFilter();s.buffer=nz;s.loop=true;l.type=ty;l.frequency.value=f;l.Q.value=q;s.connect(l).connect(env(t,v,d)).connect(o);
 // connectの戻りがoになるので、ここで鳴らす
 s.start(t,(t*7.3)%.6);s.stop(t+d+.05)}
const I={
 don(t,v,o){osc('sine',155,t,.34,env(t,v,.34),o,52);hush(t,.05,v*.5,'lowpass',900,.7,o)},
 ka(t,v,o){osc('triangle',820,t,.05,env(t,v*.5,.05),o,500);hush(t,.035,v*.5,'bandpass',2300,1.5,o)},
 kane(t,v,o){for(const[f,g]of[[2310,1],[3470,.6],[5120,.35]])osc('sine',f,t,.16,env(t,v*.2*g,.16),o)},
 sha(t,f,v,o){const l=C.createBiquadFilter();l.type='lowpass';l.Q.value=3;l.frequency.setValueAtTime(Math.min(7000,f*9),t);l.frequency.exponentialRampToValueAtTime(f*2,t+.22);const g=env(t,v*.34,.34);l.connect(g).connect(o);const s=C.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(f*1.012,t);s.frequency.exponentialRampToValueAtTime(f,t+.03);s.connect(l);s.start(t);s.stop(t+.42);hush(t,.02,v*.25,'bandpass',2600,1,o)},
 fue(t,f,d,v,o){const g=C.createGain(),s=C.createOscillator(),s2=C.createOscillator(),g2=C.createGain(),lf=C.createOscillator(),lg=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.3,t+.035);g.gain.setValueAtTime(v*.27,t+Math.max(.04,d-.05));g.gain.linearRampToValueAtTime(.0001,t+d+.04);
  s.type='sine';s2.type='triangle';g2.gain.value=.28;for(const q of[s,s2]){q.frequency.setValueAtTime(f*1.06,t);q.frequency.exponentialRampToValueAtTime(f,t+.045)}s2.frequency.setValueAtTime(f*2,t+.045);lf.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(d>.35?f*.011:0,t+Math.min(d,.4));lf.connect(lg);lg.connect(s.frequency);
  s.connect(g);s2.connect(g2).connect(g);g.connect(o);for(const q of[s,s2,lf]){q.start(t);q.stop(t+d+.06)}hush(t,Math.min(.12,d),v*.05,'bandpass',f*2,2,o)}};
// 1小節分を並べる。lvは盛り上がり(0太鼓と三味線 1笛 2太鼓が増える)
function bar(S,n,t,o,p){const b=60/S.bpm,e=b/2,x=b/4,L=p.lv,V=S.v,D=S.don[n%S.don.length],K=S.kane[n%S.kane.length];
 for(let i=0;i<16;i++){const c=D[i],q=t+i*x+(i%2?x*.12:0);if(c==='D')I.don(q,V.don,o);else if(c==='d')I.don(q,V.don*.5,o);else if(c==='k')I.ka(q,V.don*.5,o);if(L>1&&i%4===2)I.don(q,V.don*.45,o);if(K[i]==='c'&&(L||i%4===0))I.kane(q,V.kane*(i%4?.6:1),o)}
 const s=S.sha[n%S.sha.length];for(let i=0;i<8;i++)if(s[i]!=='.')I.sha(t+i*e,hz(p.sc,p.root/2,+s[i]),V.sha*(i%2?.75:1),o);
 if(L){const f=S.fue[n%S.fue.length];for(let i=0;i<8;i++){const c=f[i];if(c==='.'||c==='-')continue;let j=i+1;while(f[j]==='-')j++;I.fue(t+i*e,hz(p.sc,p.root,parseInt(c,16)),(j-i)*e*.94,V.fue,o)}}
 return 4*b}
const KEY=[0,2,-2,3,-3,0];
function make(name,o={}){if(ROKU.mu){ROKU.bgm(name,o.lv??1,o.town??0);return{name,roku:1,lv:o.lv??1,town:o.town??0}}const g=C.createGain(),t=Math.max(C.currentTime+.06,free);g.gain.value=1;g.connect(OUT);return{name,S:SONG[name],g,n:0,t,lv:o.lv??1,root:293.66*2**(KEY[o.town??0]/12),sc:o.town===5?MI:YO,town:o.town??0}}
function pump(){if(!cur||cur.roku||!C||C.state!=='running')return;if(cur.t<C.currentTime-.3)cur.t=C.currentTime+.05;while(cur.t<C.currentTime+.35){cur.t+=bar(cur.S,cur.n++,cur.t,cur.g,cur)}}
function drop(f=.35){if(!cur)return;if(cur.roku){ROKU.end(f);cur=null;return}const g=cur.g,t=C.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+f);setTimeout(()=>g.disconnect(),f*1000+80);cur=null}
return{
 init(c,out){C=c;OUT=c.createGain();OUT.gain.value=on?.5:0;OUT.connect(out);nz=buf();tick||=setInterval(pump,60);if(want){const w=want;want=null;this.play(...w)}},
 play(name,o={}){want=[name,o];if(!C)return;if(cur&&cur.name===name&&cur.town===(o.town??0)){this.level(o.lv??cur.lv);return}drop(.25);cur=make(name,o);pump()},
 level(n){if(!cur||cur.lv===n)return;cur.lv=n;if(cur.roku)ROKU.level(n)},renew(){if(cur&&!cur.roku){const o={lv:cur.lv,town:cur.town},n=cur.name;drop(.4);cur=make(n,o)}},stop(f){want=null;if(C)drop(f)},mute(m){on=!m;if(OUT)OUT.gain.setTargetAtTime(on?.5:0,C.currentTime,.03)},
 // 勝ち名乗りの短い節。次の曲は、これが終わってから始まる
 fin(win,town=0){if(!C)return;this.stop(.12);const t=C.currentTime+.12,sc=town===5?MI:YO,r=293.66,m=win?[[5,0,.16],[7,.17,.16],[8,.34,.16],['a',.51,.9]]:[[7,0,.24],[5,.26,.24],[3,.52,.8]];for(const[n,a,d]of m)I.fue(t+a,hz(sc,r,parseInt(n,16)),d,.75,OUT);if(ROKU.play('kime',win?.8:.5)){if(win){ROKU.play('wa',.9,1,.1);ROKU.play('yo',.8,1,.55)}free=t+1.6;return}for(const a of win?[0,.17,.34,.51,.68,.8,.9,.98,1.05]:[0,.52])I.don(t+a,.75,OUT);if(win)for(const a of[.51,.8,1.05])I.kane(t+a,.6,OUT);free=t+2},
 // 物言いの太鼓。だんだん速くなる
 roll(){if(!C)return;let t=C.currentTime+.05,g=.42;const T0=C.currentTime;for(let i=0;i<16;i++){ROKU.play('don',.3+i*.045,1,t-T0)||I.don(t,.25+i*.03,OUT);t+=g;g=Math.max(.09,g*.86)}},
 get scene(){return cur&&{name:cur.name,lv:cur.lv,town:cur.town}},
 // 確認用:別の場所へ書き出す
 _bars(c,o,name,k,p){const s=[C,nz];C=c;nz=buf();const q={lv:1,root:293.66,sc:YO,...p};let t=.05;for(let i=0;i<k;i++)t+=bar(SONG[name],i,t,o,q);[C,nz]=s;return t}}
})();
// 行司の声と実況。取組の記録から、しゃべる所を先に選んでおく
const CAST=(()=>{
let plan=[],i=0,voice=null,last=0,use=true;const syn=window.speechSynthesis;
const pickV=()=>{const v=syn?.getVoices?.().filter(q=>/^ja/i.test(q.lang))||[];voice=v.find(q=>/otoya|ichiro|keita|male/i.test(q.name)&&!/female/i.test(q.name))||v[0]||null};if(syn){pickV();syn.addEventListener?.('voiceschanged',pickV)}
const YOMI={大岩山:'おおいわやま',翼ノ浜:'つばさのはま',鉄槌山:'てっついやま',道ノ輪:'みちのわ',火消龍:'ひけしりゅう','横綱 白金丸':'横綱、しろがねまる',黄組:'きぐみ',緑組:'みどりぐみ',裾払い:'すそはらい',浴びせ倒し:'あびせたおし',突き出し:'つきだし',突き倒し:'つきたおし',寄り切り:'よりきり',寄り倒し:'よりたおし',吊り出し:'つりだし',勇み足:'いさみあし',腰砕け:'こしくだけ',同体:'どうたい',俵:'たわら',残:'のこ'};
const yomi=t=>Object.entries(YOMI).reduce((a,[k,v])=>a.replaceAll(k,v),t);
function speak(t,pr=1,ids){if(use&&ROKU.say(ids||[t],pr))return;if(!use||!syn||!voice||LANG.id==='en'||LANG.id==='zh')return;if(syn.speaking||syn.pending){if(pr<3)return;syn.cancel()}const u=new SpeechSynthesisUtterance(yomi(t));u.lang='ja-JP';u.voice=voice;u.rate=1.25;u.pitch=.8;u.volume=1;try{syn.speak(u)}catch{}}
// [優先度, 言葉]。優先度が高いほど、ほかを押しのける
const LN={clash:e=>e.p>.1&&[2,'激しく当たった!'],ball:()=>[2,'鉄球が、当たったー!'],scoop:()=>[2,'下から、すくい上げた!'],hold:e=>[2,{crane:'クレーンが、まわしをつかんだ!',grab:'はさんで、離さない!',fork:'相手を、持ち上げた!'}[e.h]],throw:()=>[3,'投げたー!'],leap:()=>[3,'跳んだー!'],stomp:()=>[2,'ドスンと、踏み込んだ!'],tail:()=>[3,'後ろ半分で、はたいた!'],kick:()=>[2,'反動で、押し返した!'],taw:()=>[3,'残した、残した!'],utcha:()=>[3,'うっちゃりだー!'],jet:()=>[2,'水だ! すごい勢い!'],inashi:()=>[2,'うまく、いなした!'],miss:()=>[1,'おっと、空振り!'],stumble:()=>[1,'おっと、のめった!'],bounce:()=>[1,'はね返した!'],brace:()=>[2,'俵で、こらえる!'],fold:()=>[1,'真ん中で、折れた!'],suberu:()=>[1,'足が、すべる!'],omoi:()=>[1,'重い! 動かない!'],deru:()=>[1,'前に出る!'],spin:()=>[1,'回って、かわす!'],extend:()=>[1,'高く伸びた!'],heavy:()=>[2,'重くて、上がらない!'],slosh:()=>[1,'水の勢いで、二度押し!']};
const FILL=['のこった、のこった!','はっけよい!','さあ、どうだ!','のこった!'];
function make(r,ring){const c=[];for(const e of r.ev){const q=LN[e.type]?.(e);if(q&&q[1])c.push({t:e.t,p:q[0],s:q[1]})}
 for(const j of[0,1]){let was=false;r.fr.forEach((f,n)=>{const t=n/60,near=Math.abs(f[j][0])>ring*.8;if(near&&!was&&t<r.t-.7)c.push({t,p:3,s:'土俵際! 残せるか!',edge:1});was=near||was&&Math.abs(f[j][0])>ring*.6})}
 c.sort((a,b)=>a.t-b.t);const o=[],said={};for(const q of c){if(q.t>r.t-.35)break;const z=o.at(-1);if((said[q.s]||0)>(q.p>2?1:0))continue;if(z&&q.t-z.t<1.5){if(q.p>z.p){said[z.s]--;o.pop()}else continue}o.push(q);said[q.s]=(said[q.s]||0)+1}
 const f=[];let t=.9,k=(r.t*10|0)%4;for(const q of[...o,{t:r.t-.4,end:1}]){while(q.t-t>2.6){t+=1.9;if(q.t-t>1)f.push({t,p:1,s:FILL[k++%4]})}if(!q.end){f.push(q);t=q.t}}return f.sort((a,b)=>a.t-b.t)}
return{make,speak,get ok(){return!!voice},set(v){use=v;ROKU.voice=v;if(!v)syn?.cancel()},prime(){try{if(syn&&!last){last=1;const u=new SpeechSynthesisUtterance(' ');u.volume=0;syn.speak(u)}}catch{}},
 start(r,ring){plan=make(r,ring);i=0},step(t,show){let q=null;while(i<plan.length&&plan[i].t<=t)q=plan[i++];if(q){show(q.s,q);speak(q.s,q.p)}},end(){plan=[];i=0},hush(){plan=[];ROKU.hush();syn?.cancel()}}
})();
