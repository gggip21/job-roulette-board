// ===== 스킨 (목록·색·글꼴·움직이는 장식은 맨 위 board-data, 장식 그림은 skinDeco, 모양은 .sk-이름 CSS) =====
const SKINS=BD.skins;
const FXN={snow:24,petal:14,leaf:12,bubble:14,star:30,spark:14,meteor:7};
// 판 위·뒤 장식 그림
function skinDeco(id){
  if(id==="xmas"){const C=["#ff4d4d","#ffd166","#4dd4ff","#7dff8a","#ff8ad8"];let g="";
    for(let k=0;k<10;k++){const x=21+42*k;g+=`<rect x="${x-2}" y="9" width="4" height="4" rx="1" fill="#55655a"/><ellipse class="b" cx="${x}" cy="18" rx="4.8" ry="6.8" fill="${C[k%5]}" style="filter:drop-shadow(0 0 4px ${C[k%5]});animation-delay:${(k%3)*.8}s"/>`;}
    return {front:`<svg class="lights" style="position:absolute" viewBox="0 0 420 30" preserveAspectRatio="none"><path d="M0 5 Q21 15 42 5 T84 5 T126 5 T168 5 T210 5 T252 5 T294 5 T336 5 T378 5 T420 5" fill="none" stroke="#55655a" stroke-width="1.8"/>${g}</svg>`};}
  if(id==="snow") return {back:`<svg class="cap" style="position:absolute" viewBox="0 0 420 16" preserveAspectRatio="none"><path d="M0 16V8Q20 2 42 7T84 6T126 8T168 5T210 7T252 6T294 8T336 5T378 7T420 6V16Z" fill="#fff" opacity=".85"/></svg>`,
    front:`<svg class="ice" style="position:absolute" viewBox="0 0 420 10" preserveAspectRatio="none"><path d="M0 0H420V1L414 1 410 8 406 1 380 1 377 6 374 1 330 1 326 9 322 1 270 1 267 5 264 1 214 1 210 8 206 1 150 1 147 6 144 1 96 1 92 9 88 1 40 1 37 5 34 1 0 1Z" fill="#cfeeff" opacity=".7"/></svg>`};
  if(id==="retro") return {front:`<i class="scan"></i>`};
  if(id==="newyear") return {front:`<i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i>`};
  if(id==="sakura"){const fl=(x,y,r)=>{let p="";for(let a=0;a<5;a++){const t=a*72*Math.PI/180;p+=`<circle cx="${(x+Math.sin(t)*r).toFixed(1)}" cy="${(y-Math.cos(t)*r).toFixed(1)}" r="${(r*.8).toFixed(1)}" fill="#ffc4d6"/>`;}return p+`<circle cx="${x}" cy="${y}" r="${(r*.45).toFixed(1)}" fill="#ff7fa8"/>`;};
    return {back:`<svg class="bloom" style="position:absolute" viewBox="0 0 64 40">${fl(18,16,6)}${fl(44,12,5)}${fl(52,30,4)}</svg>`};}
  if(id==="summer"){const w=c=>`<svg class="wave${c?" w2":""}" style="position:absolute" viewBox="0 0 840 22" preserveAspectRatio="none"><path d="M0 10Q52 0 105 10T210 10T315 10T420 10T525 10T630 10T735 10T840 10V22H0Z" fill="${c?"#3ee0c5":"#19b8e6"}" opacity=".45"/></svg>`;
    return {back:`<i class="sun"></i>`+w(0)+w(1)};}
  if(id==="halloween"){const web=`<svg viewBox="0 0 74 74"><g fill="none" stroke="#e9dcff" stroke-width="1"><path d="M74 0L0 74M74 0L20 74M74 0L48 74M74 0L0 20M74 0L0 48"/><path d="M60 0Q58 12 74 14M44 0Q42 26 74 30M28 0Q26 42 74 46M12 0Q10 58 74 62"/></g></svg>`;
    return {front:`<i class="web tr">${web}</i><i class="web bl">${web}</i>`};}
  if(id==="space"){ // 별: 은하단처럼 몇 군데에 뭉치게(항상 같은 모양)
    let z=12345;const R=()=>{z|=0;z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},G=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R());
    const C=[[20,26,16],[78,60,20],[38,84,14],[88,12,12],[56,44,9]];let st="";
    const dot=(x,y,big)=>{if(x<1||x>99||y<1||y>99)return;const s=big?1.4+R()*.8:.5+R()*.8,c=R()<.18?"#ffe2b0":R()<.2?"#bcd2ff":"#fff";st+=`<i class="st" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;opacity:${(.35+R()*.65).toFixed(2)};background:${c}"></i>`;};
    C.forEach(([cx,cy,sd],k)=>{for(let i=0;i<26-k*2;i++)dot(cx+G()*sd,cy+G()*sd*1.5,R()<.08);});
    for(let i=0;i<22;i++)dot(R()*100,R()*100,R()<.1);
    return {back:`<div class="sky">${st}</div><img class="bhole" alt="" src="${SPACE_IMG.bh}">`};}
  if(id==="chalk") return {front:`<svg width="0" height="0" style="position:absolute"><filter id="chalk" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.5"/></filter></svg>`};
  if(id==="night") return {back:`<i class="moon"></i>`};
  if(id==="paper") return {front:`<i class="tape"></i>`};
  return {};
}

// 표가 들어오면 그 줄에서 스킨별 효과 (움직이는 장식을 끄면 안 나옴)
const BURST={xmas:"xmas",snow:"flake",retro:"pixel",newyear:"coin",sakura:"petal",summer:"bubble",halloween:"bat",autumn:"leaf",neon:"neon",night:"star",paper:"ink",glass:"shine",arcade:"pixel",space:"star",clean:"shine",chalk:"star",code:"pixel",ludi:"pixel"};
function burst(job,n){const k=BURST[curSkin()];if(!k||!curShow("fx")||PREVIEW)return;
  const row=[...document.querySelectorAll("#list .row")].find(r=>r.dataset.j===job);if(!row)return;
  const bd=$("board"),sc=opt("scale")||1,r=row.getBoundingClientRect(),b=bd.getBoundingClientRect(),e=document.createElement("div");
  e.className="burst bk-"+k;e.style.cssText=`left:${(r.left-b.left)/sc-bd.clientLeft}px;top:${(r.top-b.top)/sc-bd.clientTop}px;width:${r.width/sc}px;height:${r.height/sc}px`;
  if(k==="pixel"||k==="ink")e.innerHTML=`<span class="txt">+${n>0?fmt(+(+n).toFixed(1)):1}</span>`;
  else if(k==="shine")e.innerHTML='<span class="sweep"></span>';
  else{const C=["#ff4d4d","#2ec27e","#ffd166","#ffffff"];let h="";for(let i=0;i<14;i++){const a=Math.random()*Math.PI*2,d=26+Math.random()*44;
    h+=`<i style="--bx:${(Math.cos(a)*d*1.6).toFixed(0)}px;--by:${(Math.sin(a)*d).toFixed(0)}px;--br:${(Math.random()*540-270).toFixed(0)}deg;--c:${C[i%4]};animation-delay:${(Math.random()*.12).toFixed(2)}s"></i>`;}e.innerHTML=h;}
  if(k==="neon"){row.classList.remove("nhit");void row.offsetWidth;row.classList.add("nhit");}
  bd.appendChild(e);setTimeout(()=>e.remove(),1300);}
const fontsDone={};
function curSkin(){const b=CFG.skin||"",s=S.skin&&S.skin.base===b&&(S.skin.v in SKINS)?S.skin.v:(b in SKINS?b:"");return s===""&&evActive()?EVENT.skin:s;}
function applySkin(){const id=curSkin(),sk=SKINS[id]||{},b=document.getElementById("board");
  b.className=b.className.split(" ").filter(c=>!c.startsWith("sk-")).join(" ")+(id?" sk-"+id:"");
  // 편집창에서 스킨을 바꿨으면 그 스킨 색, 아니면 파일에 저장된 색(설정 페이지에서 고른 색)
  const locked=id!==""&&!evActive();setTheme(locked?sk.t:(S.theme&&S.theme.t?S.theme.t:(S.skin&&S.skin.base===(CFG.skin||"")&&S.skin.v===""&&(CFG.skin||"")!==""?DEF.theme:CFG.theme)));
  if(sk.font&&!fontsDone[sk.font]){fontsDone[sk.font]=1;const l=document.createElement("link");l.rel="stylesheet";l.href=sk.font;document.head.appendChild(l);}
  const d=skinDeco(id),on=curShow("fx");b.classList.toggle("nofx",!on);
  const fx=document.getElementById("fx");fx.className="fx"+(sk.fx&&on?" fx-"+sk.fx:"");
  let h=d.back||"";if(sk.fx&&on){const R=Math.random;for(let i=0;i<FXN[sk.fx];i++)h+=`<i class="p" style="left:${(R()*100).toFixed(1)}%;--t:${(R()*96).toFixed(1)}%;--s:${(.6+R()*.8).toFixed(2)};--d:${(7+R()*8).toFixed(1)}s;--dl:-${(R()*15).toFixed(1)}s;--dx:${((R()-.5)*70).toFixed(0)}px"></i>`;}
  fx.innerHTML=h;document.getElementById("deco").innerHTML=d.front||"";}
keepBase(S,"skin","skin",CFG.skin||"");
// ===== 크리스마스 이벤트: 기간 동안 스킨을 고르지 않은(기본) 판에 크리스마스 장식을 씌움. 색은 그대로, 끝나면 자동으로 원래대로 =====
const EVENT={id:"xmas2026",skin:"xmas",n:"크리스마스 이벤트"}; // 끝내려면 이 줄을 지우거나 on:false 처리
const todayStr=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
const evActive=()=>OLD_FILE&&!PREVIEW&&!(S.skin&&S.skin.base===(CFG.skin||""))&&!((CFG.skin||"") in SKINS&&CFG.skin)&&S.evOff!==EVENT.id;
// 편집창 색: 준비된 7가지 (설정 페이지 PRESETS와 같은 색)
const PRESETS=[["메이플 오렌지",{acc:"#ff8a1f",hi:"#ffe08a",pt:"#8fd3ff",bg:"#22180f"}],["코랄",{acc:"#ff6153",hi:"#fff09a",pt:"#5ce6b0",bg:"#18162c"}],["민트",{acc:"#00e6a0",hi:"#b9b0ff",pt:"#7b6cff",bg:"#141518"}],
  ["라벤더",{acc:"#a78bfa",hi:"#ffd6f5",pt:"#67e8f9",bg:"#16142a"}],["스카이",{acc:"#4cc3ff",hi:"#fff3a6",pt:"#ff8fb0",bg:"#121a26"}],["핑크",{acc:"#ff7aa8",hi:"#fff0a8",pt:"#7ee8c6",bg:"#221424"}],["모노",{acc:"#e8e8ee",hi:"#ffd166",pt:"#9be7a6",bg:"#141416"}]];
const themeBase=()=>JSON.stringify(CFG.theme||{})+"|"+(CFG.skin||"");
keepBase(S,"theme","theme",themeBase());
keepBase(S,"title","title",CFG.title);keepBase(S,"sub","sub",CFG.sub);
const curTitle=()=>S.title&&S.title.base===CFG.title?S.title.v:CFG.title, curSub=()=>S.sub&&S.sub.base===CFG.sub?S.sub.v:CFG.sub;
applySkin();
