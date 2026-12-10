// 버전: 설정 페이지의 version.json과 비교해 새 버전이 있으면 판 위 큰 알림 창 + 편집창 맨 위에 변경 내용
const VER=BOARD_VER,SITE="https://gggip21.github.io/job-roulette-board/";
// 버튼 업데이트로 실행 중이면 LIVE = 원래 파일 버전, HOST = 다시 읽을 바깥 창(원래 파일)
const LIVE=String(window.name).indexOf("mjrb-live:")===0?window.name.slice(10):"",HOST=LIVE?parent:window;
const CODE_K="mapleJobRouletteBoard.code",CODE_BAD="mapleJobRouletteBoard.codeBad";
try{const fb=sessionStorage.getItem("mjrb.fellback");if(fb&&!LIVE){sessionStorage.removeItem("mjrb.fellback");setTimeout(()=>toast(`v${fb}가 제대로 안 열려서 원래 파일 버전으로 돌아왔어요`,1),400);}}catch(e){}
$("verNow").textContent="v"+VER+" · 수정 "+BOARD_BUILD+(LIVE?` (버튼 업데이트로 실행 중, 파일은 v${LIVE})`:"")+(WEB?" · 바로 시작하기로 실행 중":"");
const WEB_FIRST=WEB&&!S.webSeen;
if(WEB){if(WEB_BAD)setTimeout(()=>toast("주소의 설정을 못 읽었어요. 설정 페이지에서 바로 시작하기 주소를 다시 복사해 주세요",1),800);
  else if(!S.webSeen){S.webSeen=1;save();setTimeout(()=>toast("바로 시작하기로 실행 중 · 표는 이 방송 프로그램 안에 저장돼요"),1500);}
  // 인터넷이 잠깐 끊겨도 마지막으로 연 판이 뜨게 (sw.js: 현황판·글꼴만 저장)
  if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});}
$("liveBack").classList.toggle("hide",!LIVE);$("liveBack").textContent=`원래 파일 버전(v${LIVE})으로 되돌리기`;
$("liveBack").onclick=()=>{try{localStorage.removeItem(CODE_K)}catch(e){}HOST.location.reload();};
// 지금 업데이트: 사이트의 최신 현황판을 받아 OBS 안에 저장 → 다시 띄우면 그 버전으로 실행(설정·표 그대로)
async function liveUpdate(b){const t0=b.textContent;b.disabled=true;b.textContent="받는 중...";
  if(WEB){b.textContent="새 버전 여는 중...";toast("새 버전으로 다시 열게요 · 표는 그대로예요");setTimeout(()=>location.reload(),700);return;} // 주소로 띄운 판은 다시 열면 최신
  try{const r=await fetch(SITE+"roulette-board.html?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw 0;const h=await r.text();
    const v=(/var BOARD_VER="([\d.]+)"/.exec(h)||[])[1],bb=+((/BOARD_BUILD=(\d+)/.exec(h)||[])[1]||0);if(!v||!/<script id="board-config" type="application\/json">[\s\S]*?<\/script>/.test(h)||h.indexOf('id="board-data"')<0||!/<\/html>\s*$/.test(h))throw 0; // 끝까지 안 받아졌거나 모양이 다르면 쓰지 않음
    const minor=v===VER&&bb>BOARD_BUILD;
    if(!verGt(v,VER)&&!minor){toast("이미 최신 버전이에요");b.disabled=false;b.textContent=t0;return;}
    try{localStorage.setItem(CODE_K,JSON.stringify({v,b:bb,html:h,at:Date.now()}));}catch(e){b.disabled=false;b.textContent=t0;toast("이 프로그램의 저장 공간이 부족해서 업데이트를 못 받았어요. 설정 페이지에서 파일을 다시 받아 주세요",1);return;}
    localStorage.removeItem(CODE_BAD);
    const lb=minor?`작은 수정(수정 ${bb})`:`v${v}`;b.textContent=`${lb} 적용 중...`;toast(`${lb}을 적용할게요 · 표는 그대로예요`);setTimeout(()=>HOST.location.reload(),900);}
  catch(e){b.disabled=false;b.textContent=t0;toast("업데이트를 못 받았어요. 인터넷 연결을 확인하거나 설정 페이지에서 다시 받아 주세요",1);}}
const verGt=(a,b)=>{a=String(a).split(".").map(Number);b=String(b).split(".").map(Number);for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]||0)-(b[i]||0);if(d)return d>0;}return false;};
// 날짜 + 며칠 전 (HTML). 오늘·어제·n일 전을 주황 테두리로 강조
const ago=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||"");if(!m)return esc(d||"");const t=new Date(),n=Math.round((Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())-Date.UTC(+m[1],m[2]-1,+m[3]))/864e5);return d+" · "+'<em class="today">'+(n<=0?"오늘":n===1?"어제":n+"일 전")+'</em>';};
// 패치 내역 그림(version.json의 img, 사이트 주소 기준). 못 받으면 그림만 빠짐
const pimg=x=>x&&typeof x.img==="string"&&/^img\/patch\/[\w.-]+$/.test(x.img)?`<img class="pimg" src="${SITE}${x.img}" alt="" loading="lazy" onerror="this.remove()">`:"";
function showUpd(log,force){const nw=log.filter(x=>x&&!x.minor&&verGt(x.v,VER));if(!nw.length)return false;const L=nw[0].v,u=$("upd");
  u.innerHTML=`<div class="uh"><svg class="i" aria-hidden="true"><use href="#i-repeat"/></svg><span>새 버전 v${esc(L)}이 나왔어요 <small style="color:var(--sub);font-weight:700">(지금 v${VER})</small></span><button id="updT"></button></div>
  <div class="ub">${nw.map(x=>`<div class="uv"><b>v${esc(x.v)} ${esc(x.title||"")}</b><small>${ago(x.date)}</small><ul>${(x.items||[]).map(t=>`<li>${esc(t)}</li>`).join("")}</ul>${pimg(x)}</div>`).join("")}
  <button class="btn go" id="updGo" style="width:100%;margin-top:8px">지금 업데이트 (표·설정 그대로)</button>
  <div class="how"><b>버튼으로 안 되면:</b> 설정 페이지 → <b>파일 설정 불러오기</b>로 지금 파일 고르기 → <b>파일 저장</b>으로 같은 파일에 덮어쓰기 → 아래 <b>판 새로 고침</b>. 표는 그대로 남아요.</div>
  <div class="site"><input id="updUrl" readonly value="${SITE}"><button class="btn g" id="updCopy">주소 복사</button></div></div>`;
  const mini=()=>S.updSeen===L;u.classList.toggle("mini",mini());$("updT").textContent=mini()?"펼치기":"접기";u.classList.remove("hide");$("gear").classList.toggle("new",!mini());
  $("updT").onclick=()=>{S.updSeen=mini()?"":L;save();u.classList.toggle("mini",mini());$("updT").textContent=mini()?"펼치기":"접기";$("gear").classList.toggle("new",!mini());};
  // 판 위 작은 알림: 한 번 닫거나 내용을 보면 다음 버전까지 안 뜸
  // 판 위 큰 알림 창: 닫으면 다음 버전까지 안 뜸(내용은 편집창 맨 위에서 다시 볼 수 있음)
  const x=nw[0],pop=$("updPop"),li=a=>(a||[]).map(t=>`<li>${esc(t)}</li>`).join("");
  $("updBox").innerHTML=`<div class="big"><svg class="i" aria-hidden="true"><use href="#i-repeat"/></svg>새 버전 v${esc(L)} 업데이트!</div>
    <div class="nm">${esc(x.title||"")}</div><div class="dt">${ago(x.date)} · 지금 쓰는 파일은 v${VER}</div><div class="ubody"><ul>${li(x.items)}</ul>${pimg(x)}
    ${nw.length>1?`<div class="old">그 전 업데이트도 있어요: ${nw.slice(1).map(y=>`<b>v${esc(y.v)}</b> ${esc(y.title||"")}`).join(", ")} (편집창 맨 위에서 자세히)</div>`:""}</div><div class="foot2">
    <button class="btn go" id="updGo2">지금 업데이트 (표·설정 그대로)</button>
    <div class="how">버튼으로 안 되면: 설정 페이지 → <b>파일 설정 불러오기</b> → <b>파일 저장</b>으로 덮어쓰기 → 편집창(E) <b>판 새로 고침</b></div>
    <div class="line"><input id="updUrl2" readonly value="${SITE}" style="flex:2"><button class="btn s" id="updCopy2">주소 복사</button></div>
    <button class="btn s pclose" id="updClose">닫기 (다음 버전까지 안 떠요)</button></div>`;
  pop.classList.toggle("hide",!force&&S.updBar===L);
  $("updClose").onclick=()=>{S.updBar=L;save();pop.classList.add("hide");toast("업데이트 내용은 편집창(E) 맨 위에서 다시 볼 수 있어요");};
  pop.onclick=e=>{if(e.target===pop)$("updClose").click();};
  const cp=(id)=>{const i=$(id);i.focus();i.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}i.blur();toast(ok?"설정 페이지 주소를 복사했어요":"Ctrl+C로 복사해 주세요",!ok);};
  $("updCopy").onclick=()=>cp("updUrl");$("updCopy2").onclick=()=>cp("updUrl2");$("updGo").onclick=e=>liveUpdate(e.currentTarget);$("updGo2").onclick=e=>liveUpdate(e.currentTarget);
  if(WEB)document.querySelectorAll("#upd .how,#upd .site,#updBox .how,#updBox .line").forEach(e=>e.remove()); // 주소로 띄운 판은 파일을 다시 받을 일이 없음
  return true;}
// 마이너 패치 창: 새로 고침으로 확인했을 때만 (OBS를 켤 때는 안 뜸)
function showMinor(list){const pop=$("updPop"),li=a=>(a||[]).map(t=>`<li>${esc(t)}</li>`).join(""),last=list[0];
  $("updBox").innerHTML=`<div class="big" style="font-size:18px"><svg class="i" aria-hidden="true"><use href="#i-refresh"/></svg>작은 수정이 있어요</div>
    <div class="dt"><span class="mnTag">마이너 패치</span> v${VER} · 수정 ${+last.build||0} · ${ago(last.date)}</div><div class="ubody">${list.map(x=>`<div class="nm" style="font-size:14px">${esc(x.title||"")}</div><ul>${li(x.items)}</ul>`).join("")}</div><div class="foot2">
    <button class="btn go" id="updGo2">받기 (표·설정 그대로)</button>
    <button class="btn s pclose" id="updClose">닫기</button></div>`;
  pop.classList.remove("hide");$("updClose").onclick=()=>pop.classList.add("hide");pop.onclick=e=>{if(e.target===pop)pop.classList.add("hide");};$("updGo2").onclick=e=>liveUpdate(e.currentTarget);}
// 3.0 알림(한 번만): 예전부터 쓰던 판이 3.0으로 처음 열릴 때, 아직 자동 집계를 연결하지 않았으면 판 위에 안내
// 파일 사용자는 업데이트한 뒤, 바로 시작하기(주소) 사용자는 다음에 열 때 보게 됨. 새로 받은 판·이미 연결한 판은 안 뜸
function showNew30(){const pop=$("updPop");if(!pop.classList.contains("hide"))return; // 업데이트 창이 떠 있으면 다음에 열 때 보여 줌
  $("updBox").innerHTML=`<div class="n30ic"><svg viewBox="0 0 24 24" role="img" aria-label="치지직"><rect width="24" height="24" rx="6" fill="#00ffa3"/><path d="M13.8 3.8L6.6 13.4h4.3L9.8 20.2l7.6-9.9h-4.5z" fill="#0b0d10"/></svg><svg class="w" viewBox="0 0 34 24" role="img" aria-label="SOOP"><defs><linearGradient id="n30g" x1="0" x2="1"><stop offset="0" stop-color="#0a5cff"/><stop offset="1" stop-color="#1fe3ff"/></linearGradient></defs><path d="M17 12C14.5 7.5 12.3 5.5 9.5 5.5a6.5 6.5 0 0 0 0 13c2.8 0 5-2 7.5-6.5s4.7-6.5 7.5-6.5a6.5 6.5 0 0 1 0 13c-2.8 0-5-2-7.5-6.5z" fill="none" stroke="url(#n30g)" stroke-width="4.6" stroke-linejoin="round"/></svg><svg class="w" viewBox="0 0 34 24" role="img" aria-label="유튜브"><rect width="34" height="24" rx="7" fill="#ff0033"/><path d="M13.5 7.2v9.6l8.4-4.8z" fill="#fff"/></svg></div><div class="big n30t">후원 자동 집계 정식 오픈!</div>
    <div class="n30p">홈페이지에서 <b>한 번만 연결</b>해 두면 후원이 표로 자동으로 들어가요.</div><div class="foot2">
    <div class="line"><input id="n30Url" readonly value="${SITE}" style="flex:2"><button class="btn s" id="n30Copy">주소 복사</button></div>
    <button class="btn s pclose" id="n30Close">닫기 (다시 안 떠요)</button></div>`;
  pop.classList.remove("hide");const cl=()=>{S.n30=1;save();pop.classList.add("hide");pop.onclick=null;};$("n30Close").onclick=cl;pop.onclick=e=>{if(e.target===pop)cl();};
  $("n30Copy").onclick=()=>{const i=$("n30Url");i.focus();i.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}i.blur();toast(ok?"설정 페이지 주소를 복사했어요":"Ctrl+C로 복사해 주세요",!ok);};}
if(!PREVIEW&&!SIM&&!S.n30){let had=false;try{had=!!localStorage.getItem(KEY)}catch(e){}
  if(had&&!CHZ&&!SOOP&&!YT)setTimeout(showNew30,1200);else{S.n30=1;if(had)save();}}
// 새 버전 확인: OBS를 켤 때는 정식 패치만 알림. 판 새로 고침을 누른 뒤에는 정식 → 마이너 → 최신 순으로 알려 줌
// 바로 시작하기로 띄운 판은 열 때마다 사이트 최신이라 업데이트 확인·창을 띄우지 않음
// 바로 시작하기 판은 새 버전으로 열리면, 마지막으로 본 버전 이후 바뀐 점(정식·마이너)을 한 번 알려 줌. 조용한 패치는 알리지 않음
function webWhat(){if(SIM||!window.fetch)return;const cur=VER+"#"+BOARD_BUILD;let b=S.webV;if(!b)b=WEB_FIRST?cur:"3.0.0#79"; // 이 기능 전부터 쓰던 판은 3.0.0 기준으로
  if(b===cur){if(S.webV!==cur){S.webV=cur;save();}return;}
  const sv=b.split("#")[0],sb=+b.split("#")[1]||0;if(verGt(sv,VER)||(sv===VER&&sb>BOARD_BUILD))return;
  fetch(SITE+"version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!Array.isArray(j.log))return;
    const nb=x=>+x.build||0,all=j.log.concat(Array.isArray(j.history)?j.history:[]).filter(x=>x&&x.v&&!verGt(x.v,VER)&&nb(x)<=BOARD_BUILD&&(verGt(x.v,sv)||(x.v===sv&&nb(x)>sb))).sort((p,q)=>nb(q)-nb(p)).slice(0,4);
    S.webV=cur;save();if(!all.length)return;
    const show=()=>{const pop=$("updPop");if(!pop.classList.contains("hide")){setTimeout(show,5000);return;}
      const li=x=>(x.items&&x.items.length?x.items:x.siteItems||[]).map(t=>`<li>${esc(t)}</li>`).join("");
      $("updBox").innerHTML=`<div class="big" style="font-size:18px"><svg class="i" aria-hidden="true"><use href="#i-repeat"/></svg>새로 바뀐 점이 있어요</div>
        <div class="dt">지금 v${VER} · 바로 시작하기라 이미 최신으로 열렸어요</div><div class="ubody">${all.map(x=>`<div class="nm" style="font-size:14px">${x.minor?'<span class="mnTag">마이너 패치</span>':""}${x.v?`v${esc(x.v)} `:""}${esc(x.title||"")}</div><div class="dt">${ago(x.date)}</div><ul>${li(x)}</ul>${pimg(x)}`).join("")}</div><div class="foot2">
        <button class="btn go" id="updClose">확인</button></div>`;
      pop.classList.remove("hide");const cl=()=>pop.classList.add("hide");$("updClose").onclick=cl;pop.onclick=e=>{if(e.target===pop)cl();};};
    setTimeout(show,2500);}).catch(()=>{});}
if(WEB&&!PREVIEW){if(RELOADED){RELOADED=false;setTimeout(()=>toast(`소스 새로 고침을 완료했어요 · 바로 시작하기는 항상 최신이에요 (v${VER})`),300);}webWhat();}
else if(!PREVIEW&&window.fetch) fetch(SITE+"version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!Array.isArray(j.log))return;
  const asked=RELOADED;RELOADED=false;const shown=showUpd(j.log,asked);if(!asked||shown)return;
  const mi=j.log.filter(x=>x&&x.minor&&x.v===VER&&(+x.build||0)>BOARD_BUILD);
  if(mi.length)showMinor(mi);else toast(`소스 새로 고침을 완료했고 업데이트도 확인했어요 · 최신 v${VER}`);}).catch(()=>{});
// 핫픽스(D80): 켜 둔 동안 15분마다 version.json을 다시 보고, 새 정식 버전에 hotfix:true가 붙어 있을 때만 방송 중에도 업데이트 창을 띄움
// 평소(hotfix 없음)에는 아무것도 안 뜨고 다음에 열 때 알림. 닫은 버전·다른 창이 떠 있을 때는 건너뜀. 바로 시작하기 판도 같음(누르면 다시 열림)
if(!PREVIEW&&!SIM&&window.fetch)setInterval(()=>{fetch(SITE+"version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!Array.isArray(j.log))return;
  const x=j.log.find(y=>y&&!y.minor&&verGt(y.v,VER));if(!x||!x.hotfix||S.updBar===x.v||!$("updPop").classList.contains("hide"))return;showUpd(j.log,false);}).catch(()=>{});},15*60*1000);
addEventListener("resize",()=>{renderSize();fitEditor();});if(document.fonts){const refit=()=>{fitRows();renderSize();};document.fonts.ready.then(refit);document.fonts.addEventListener("loadingdone",refit);}
// 버튼 업데이트로 실행 중이면, 여기까지 오류 없이 읽혔다는 신호(안 오면 로더가 원래 파일 버전으로 되돌림)
try{if(LIVE&&parent.__mjrbLive)parent.__mjrbLive.ok();}catch(e){}
