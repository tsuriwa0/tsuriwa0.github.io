// 遊びの記録。どのゲームがどこまで遊ばれたかを、名前もIDも付けずに開発者のGoogleフォームへ送る。
// 1件 = v2|来訪の使い捨て番号|ゲーム|初か再|機器|どこから来たか|遊んだ秒|到達の段|到達の名前|負けた回数|最後に負けた所|体験版を終えたか|感想を押したか
{
const URL_='https://docs.google.com/forms/d/e/1FAIpQLSfXSxLuZY7ce6FdLXSRd-eMca7qKD6FbvpIqMo6ya93iLaYEg/formResponse';
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const off=()=>ls('yk-off')==='1'||navigator.globalPrivacyControl===true||navigator.webdriver||location.hostname!=='tsuriwa0.github.io';
const clean=t=>String(t??'').replace(/[|\n\r]/g,' ').slice(0,40);
let st;try{st=JSON.parse(sessionStorage.getItem('yk-s'))}catch(e){}
if(!st||!st.id){
 let from=new URLSearchParams(location.search).get('from')||'';
 if(!from)try{const h=new URL(document.referrer).hostname;if(h!==location.hostname)from=h}catch(e){}
 st={id:Math.random().toString(36).slice(2,10),nw:ls('yk-v')?'再':'初',from:clean(from)||'直接',g:{}};
}
if(!off())ls('yk-v','1');
const keep=()=>{try{sessionStorage.setItem('yk-s',JSON.stringify(st))}catch(e){}};
const dev=matchMedia('(pointer:coarse)').matches?'スマホ':'PC';
const row=k=>st.g[k]||(st.g[k]={s:0,p:0,n:'',l:0,w:'',e:0,f:0,x:-1});
let cur=null,act=0,timer=0,seen=!!st.g.top;
function send(k){const r=st.g[k];if(!r||!seen||off())return;r.x=r.s;r.d=0;
 const v=['v2',st.id,k,st.nw,dev,st.from,r.s,r.p,clean(r.n),r.l,clean(r.w),r.e,r.f].join('|');keep();
 try{fetch(URL_,{method:'POST',mode:'no-cors',credentials:'omit',keepalive:true,body:new URLSearchParams({'entry.258818523':v})}).catch(()=>{})}catch(e){}}
const soon=k=>{clearTimeout(timer);timer=setTimeout(()=>send(k),2500)};
const touch=()=>{act=performance.now()};
// 人が触れて初めて「来た」と数える(リンク先を見に来る機械を除くため)
const see=e=>{if(e&&!e.isTrusted)return;touch();if(seen)return;seen=true;row('top');send('top');if(cur)send(cur)};
const HAND=['pointerdown','pointermove','keydown','wheel','touchstart'];
for(const t of HAND)addEventListener(t,see,{passive:true,capture:true});
function hook(f){let w;try{w=f.contentWindow;for(const t of HAND)w.addEventListener(t,see,{passive:true,capture:true});
 w.document.addEventListener('click',e=>{const a=e.target.closest?.('a[href*="docs.google.com/forms"]');if(a&&cur){row(cur).f=1;send(cur)}},true)}catch(e){}}
// 表示中で、最後の操作から60秒以内の時間だけを「遊んだ時間」に数える
setInterval(()=>{if(cur&&!document.hidden&&performance.now()-act<6e4){const r=row(cur);r.s++;if(r.s-r.x>=120)send(cur)}},1000);
const leave=()=>{clearTimeout(timer);if(cur){const r=row(cur);if(r.d||r.s!==r.x)send(cur)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});addEventListener('pagehide',leave);
addEventListener('message',e=>{if(e.origin!==location.origin||!Array.isArray(e.data?.yk)||!cur)return;const[t,a,b]=e.data.yk,r=row(cur);
 if(t==='pt'){if(!(a>r.p))return;r.p=+a;r.n=b}else if(t==='lose'){r.l++;r.w=a}else if(t==='end'){if(r.e)return;r.e=1}else if(t==='fb')r.f=1;else return;
 r.d=1;soon(cur)});
window.kiroku={open(k,f){leave();cur=k;touch();const nw=!st.g[k];row(k);f.addEventListener('load',()=>hook(f));if(nw)send(k)},close(){leave();cur=null},form(){const k=cur||'top';row(k).f=1;send(k)},off,set(v){ls('yk-off',v?'1':null);if(v){ls('yk-v',null);try{sessionStorage.removeItem('yk-s')}catch(e){}}}};
}
