// ことばの切り替え。ja=日本語 ej=やさしい日本語 en=英語 zh=簡体字
// 文はどれも日本語で書き、L`…`で囲む。ほかの言葉は dic.js の表から引く。《》はふりがな
const LANG=(()=>{const IDS=['ja','ej','en','zh'];const ok=v=>IDS.includes(v)?v:null;let id=ok((location.hash.match(/lang=(\w\w)/)||[])[1]);if(!id)try{id=ok(localStorage.getItem('mawashi-lang'))}catch{}
if(!id){const n=(navigator.language||'ja').toLowerCase();id=/^ja/.test(n)?'ja':/^zh/.test(n)?'zh':'en'}
const D=(window.DIC||{})[id]||{},miss=new Set(),back={};for(const k in D)back[D[k]]??=k;
const get=k=>{if(id==='ja')return k;const v=D[k];if(v==null){if(/[\u3040-\u30ff\u4e00-\u9fff]/.test(k))miss.add(k);return k}return v};
const plain=s=>String(s).replace(/[\u4e00-\u9fff々]+《([^》]*)》/g,'$1');
const L=(q,...a)=>{let k=q[0];for(let i=0;i<a.length;i++)k+=`{${i}}`+q[i+1];const s=get(k);return a.length?s.replace(/\{(\d)\}|§/g,(m,i)=>String(i==null?a[1]:a[i]).replace(/§/g,()=>a[1])):s};
const La=(q,...a)=>plain(L(q,...a)).replace(/"/g,'”');
// 画面に直接書いてある文
const dom=r=>{if(id==='ja')return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),o=[];while(w.nextNode())o.push(w.currentNode);for(const n of o){if(/^(STYLE|SCRIPT)$/.test(n.parentNode.nodeName))continue;const k=n.data.trim();if(k&&/[\u3040-\u30ff\u4e00-\u9fff]/.test(k)&&!n.parentNode.closest('[data-raw]'))n.data=n.data.replace(k,()=>get(k))}for(const e of r.querySelectorAll('[aria-label],[placeholder]'))for(const q of['aria-label','placeholder']){const k=e.getAttribute(q);if(k&&/[\u3040-\u30ff\u4e00-\u9fff]/.test(k))e.setAttribute(q,plain(get(k)))}};
// 《》をふりがなに変える。絵の中の字には付けられないので、読みだけにする
if(id==='ej'){const fix=n=>{if(!n.data.includes('《'))return;const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;if(p.namespaceURI!=='http://www.w3.org/1999/xhtml'||p.nodeName==='TITLE'){n.data=plain(n.data);return}const f=document.createDocumentFragment();let i=0;for(const m of n.data.matchAll(/([\u4e00-\u9fff々]+)《([^》]*)》/g)){f.append(n.data.slice(i,m.index));const r=document.createElement('ruby');r.append(m[1]);const t=document.createElement('rt');t.textContent=m[2];r.append(t);f.append(r);i=m.index+m[0].length}f.append(n.data.slice(i));n.replaceWith(f)};
 const walk=r=>{if(r.nodeType===3)return fix(r);if(r.nodeType!==1)return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),o=[];while(w.nextNode())o.push(w.currentNode);o.forEach(fix)};new MutationObserver(q=>{for(const m of q)m.type==='characterData'?fix(m.target):m.addedNodes.forEach(walk)}).observe(document.documentElement,{subtree:true,childList:true,characterData:true})}
document.documentElement.lang={ja:'ja',ej:'ja',en:'en',zh:'zh-Hans'}[id];document.documentElement.dataset.l=id;
if(id==='zh'){const k=document.createElement('link');k.rel='stylesheet';k.href='https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=Noto+Sans+SC:wght@500;700;900&display=swap';document.head.append(k)}
const set=v=>{try{localStorage.setItem('mawashi-lang',v)}catch{}try{history.replaceState(null,'','#lang='+v)}catch{location.hash='lang='+v}location.reload()};
return{id,IDS,L,La,t:get,jp:s=>back[s]||s,plain,dom,set,miss}})();
const T$=LANG.L,A$=LANG.La;
