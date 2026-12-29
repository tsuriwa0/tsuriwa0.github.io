// 録音した音の再生。行司の声・効果音・お囃子。まだ読み込めていない間は、これまでの合成音が鳴る
const ROKU=(()=>{
let C=null,SE=null,VO=null,MU=null,buf={},at={},vs=[],vEnd=0,cur=null,on=true,voice=true,MB=null,fight=false,waT=-9;
const bin=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const js=u=>new Promise((ok,ng)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=ng;document.head.append(s)});
let files=null;const load=()=>files??=['oto1.js','oto3.js','oto2.js'].map(js);
async function open(k){const o=window.OTO?.[k];if(!o||buf[k])return;buf[k]=await C.decodeAudioData(bin(o.d));at[k]=o.at||o.len;o.d=null}
const src=(b,out,o={})=>{const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=o.r||1;g.gain.value=o.g??1;s.connect(g).connect(out);return{s,g}};
// 声がかぶる間は、曲を下げる
function duck(t,d){const g=MU.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.34,t,.03);g.setTargetAtTime(on?1:0,t+d,.18)}
return{
 load,
 async init(c,out){C=c;SE=c.createGain();VO=c.createGain();MU=c.createGain();const b=MB=c.createGain();b.gain.value=.62;SE.gain.value=.95;VO.gain.value=1;SE.connect(out);VO.connect(out);MU.connect(b).connect(out);
  const f=load();try{await f[0];await open('koe');await open('se')}catch(e){console.warn('声と効果音を読めませんでした',e)}
  try{await f[2];await open('tabi')}catch(e){console.warn('曲を読めませんでした',e)}
  try{await f[1];await open('gem2');await open('gem');BGM.renew();await f[3];await open('boss')}catch(e){console.warn('取組の曲を読めませんでした',e)}},
 // 取組中は、声が立つように曲と効果音を小さくする
 set bout(v){fight=v;if(C){MB.gain.setTargetAtTime(v?.3:.62,C.currentTime,.08);SE.gain.setTargetAtTime(on?(v?.48:.95):0,C.currentTime,.05)}},
 has(k){return!!buf.koe&&k in at.koe},get se(){return!!buf.se},get mu(){return!!(buf.tabi&&buf.gem&&buf.gem2)},get talking(){return C&&C.currentTime<vEnd},
 mute(m){on=!m;if(C){for(const g of[SE,MU])g.gain.setTargetAtTime(on?(g===SE?(fight?.48:.95):1):0,C.currentTime,.02)}},set voice(v){voice=v;if(!v)this.hush()},
 // 効果音。毎回すこし高さを変える
 play(k,g=1,r=1,d=0){if(!on||!buf.se||!at.se[k])return false;const[a,l]=at.se[k];if(k==='wa'){if(C.currentTime-waT<2.2)return true;waT=C.currentTime}const{s}=src(buf.se,SE,{g,r:r*(.96+Math.random()*.08)});s.start(C.currentTime+d,a,l);return true},
 // せりふを続けて言う。prが低いと、しゃべっている間は割り込まない
 say(ids,pr=1){if(!voice||!on||!buf.koe||!C)return false;const L=ids.filter(k=>at.koe[k]);if(!L.length)return false;let t=C.currentTime;if(t<vEnd-.35){if(pr<3)return true;this.hush()}t+=.02;const t0=t;for(const k of L){if(/^(はっけよい|のこった!|勝負あり|土俵入り|k:.*)$/.test(k))this.play('don',.8,.9,t-C.currentTime);const[a,l]=at.koe[k],{s,g}=src(buf.koe,VO);s.start(t,a,l);vs.push({s,g});t+=l-.28}vEnd=t+.28;duck(t0,vEnd-t0-.25);return true},
 hush(){if(!C)return;const t=C.currentTime;for(const{s,g}of vs){g.gain.setTargetAtTime(0,t,.02);try{s.stop(t+.1)}catch{}}vs=[];vEnd=0},
 // 曲。取組の曲は2枚重ねで、盛り上がると笛と掛け声の1枚が加わる
 bgm(name,lv,town){const t=C.currentTime+.05,r=2**([0,.6,-.6,1,-1,0][town]/12),g=C.createGain();g.connect(MU);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(name==='tori'?.02:.5));const mk=k=>{const q=src(buf[k],g);q.s.loop=true;q.s.loopStart=.2;q.s.loopEnd=.2+at[k];q.s.playbackRate.value=r;q.s.start(t,.2);return q};const G=name==='tori',B=G&&town===5&&buf.boss,a=mk(B?'boss':G?'gem':name),b=G?mk('gem2'):null;cur={g,a,b,r};this.level(lv,.02)},
 level(lv,k=.5){if(!cur?.b)return;const t=C.currentTime;cur.a.g.gain.setTargetAtTime([.8,.92,1.08][lv],t,k);cur.b.g.gain.setTargetAtTime([0,0,.9][lv],t,k);for(const q of[cur.a,cur.b])q.s.playbackRate.setTargetAtTime(cur.r*(lv>1?1.045:1),t,.25)},
 end(f=.35){if(!cur)return;const c=cur,t=C.currentTime;cur=null;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,f/3);for(const q of[c.a,c.b])q?.s.stop(t+f+.2)}}
})();
