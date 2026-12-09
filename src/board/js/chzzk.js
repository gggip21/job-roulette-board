// 치지직 후원 자동 집계 (설정 chz가 있을 때만 켜짐): 설정 페이지에서 연결한 로그인으로 치지직에 붙어 후원을 받고,
// "!룰렛 직업" 또는 "!핀볼 직업"(줄임말도 됨)을 읽어 표로, "!리롤"은 리롤 모금으로 바꿈. 방식은 둘: 확인 후 적용(기본) / 자동 적용(직업이 하나로 정해질 때만, 예외는 확인).
// 치지직 서버가 브라우저 직접 호출을 막아서 토큰·연결 주소는 Cloudflare 함수(WORKER)를 거침. 후원 내용은 함수를 거치지 않고 치지직에서 이 판으로 바로 옴.
// 직업 고르기는 select 대신 버튼(OBS 상호작용 창에서는 select 목록이 안 뜸)
const CHZ_W="https://roulette-token.gggip21.workers.dev",CHZ_LS="mapleJobRouletteBoard.chz"+KSUF,CHZ_LIB="https://cdnjs.cloudflare.com/ajax/libs/socket.io/2.0.3/socket.io.js";
const CHZ=CFG.chz&&CFG.chz.tok&&CFG.chz.tok.r&&!PREVIEW&&!WEB_BAD?CFG.chz:null;
const SOOP=CFG.soop&&CFG.soop.cid&&CFG.soop.tok&&CFG.soop.tok.r&&!PREVIEW&&!WEB_BAD?CFG.soop:null; // SOOP 연결(soop.js)
const CHZ_DEMO=PREVIEW&&CFG._demoChz?{mode:CFG._demoChz.mode==="queue"?"queue":"auto",p:Array.isArray(CFG._demoChz.p)?CFG._demoChz.p:["치지직"]}:null; // 설정 페이지 미리보기 전용: 연결한 것처럼 자동/수동 탭과 테스트 버튼만 보여 줌(실제 연결·저장 없음)
const CHZ_YT=CFG.yt&&CFG.yt.cid&&CFG.yt.tok&&CFG.yt.tok.r&&!PREVIEW&&!WEB_BAD?CFG.yt:null; // 유튜브 연결(youtube.js)
const CHZ_ANY=CHZ||SOOP||CHZ_YT||CHZ_DEMO;
const CHZ_PLATS=CHZ_DEMO?CHZ_DEMO.p:[CHZ&&"치지직",SOOP&&"SOOP",CHZ_YT&&"YouTube"].filter(Boolean); // 연결된 플랫폼 이름(편집창 제목·상태 줄) // 후원 자동 집계를 쓰는 판(플랫폼이 하나라도 연결됨)
// 플랫폼 아이콘(설정 페이지와 같은 모양, 파일 하나로 돌아가도록 그림은 코드 안에)
const PLI={"치지직":'<svg class="pli" viewBox="0 0 24 24" role="img" aria-label="치지직"><rect width="24" height="24" rx="6" fill="#00ffa3"/><path d="M13.8 3.8L6.6 13.4h4.3L9.8 20.2l7.6-9.9h-4.5z" fill="#0b0d10"/></svg>',
  "SOOP":'<svg class="pli" viewBox="0 0 24 24" role="img" aria-label="SOOP"><rect width="24" height="24" rx="6" fill="#0b1b3a"/><defs><linearGradient id="pliS" x1="0" x2="1"><stop offset="0" stop-color="#0a5cff"/><stop offset="1" stop-color="#1fe3ff"/></linearGradient></defs><path d="M12 12c-1.5-2.7-2.8-3.9-4.4-3.9a3.9 3.9 0 0 0 0 7.8c1.6 0 2.9-1.200 4.400-3.900s2.800-3.900 4.400-3.900a3.900 3.900 0 0 1 0 7.800c-1.600 0-2.900-1.200-4.400-3.900z" fill="none" stroke="url(#pliS)" stroke-width="2.600" stroke-linejoin="round"/></svg>',
  "YouTube":'<svg class="pli" viewBox="0 0 24 24" role="img" aria-label="YouTube"><rect width="24" height="24" rx="6" fill="#ff0033"/><path d="M9.800 7.600v8.800l7.200-4.400z" fill="#fff"/></svg>'};
const chzRe={}; // 플랫폼별 "다시 연결" 함수(연결 코드가 등록)
const chzStat={}; // 플랫폼별 연결 상태 {치지직:{t,bad}}
// 명령어: 설정 cmd(투표 기본 !룰렛·!핀볼, 리롤 기본 !리롤, 감소 기본 !감소, 픽 기본 !스트리머픽(스트리머가 !이름픽으로 바꿔 쓸 수 있음)). 편집창에서 바꾸면 S.cmd(파일 설정이 바뀌면 파일 쪽이 이김). 앞의 "!"와 띄어쓰기는 무시
const CMD_DEF={vote:["룰렛","핀볼"],rr:["리롤"],dec:["감소"],pick:["스트리머픽"]},CMD_KEYS=["vote","rr","dec","pick"];
const cmdNorm=(a,d)=>Array.isArray(a)?[...new Set(a.map(x=>String(x==null?"":x).replace(/^[!！\s]+/,"").replace(/\s+/g,"")).filter(x=>x&&x.length<=12))].slice(0,10):d.slice();
const cmdFile=()=>{const c=CFG.cmd||{},o={};CMD_KEYS.forEach(k=>o[k]=cmdNorm(c[k],CMD_DEF[k]));return o;};
const cmdBase=f=>{const o={vote:f.vote,rr:f.rr};if(JSON.stringify(f.dec)!==JSON.stringify(CMD_DEF.dec))o.dec=f.dec;if(JSON.stringify(f.pick)!==JSON.stringify(CMD_DEF.pick))o.pick=f.pick;return JSON.stringify(o);}; // 예전 저장값(투표·리롤만)과 같은 키라 예전에 바꿔 둔 명령어가 유지됨
keepBase(S,"cmd","cmd",cmdBase(cmdFile()));
const cmdCfg=()=>{const f=cmdFile();if(!(S.cmd&&S.cmd.base===cmdBase(f)&&S.cmd.v))return f;const o={};CMD_KEYS.forEach(k=>o[k]=cmdNorm(S.cmd.v[k],f[k]));return o;};
const pickWord=v=>/픽$/.test(v)?v:v+"픽"; // 스트리머 이름만 넣어도 !이름픽으로
const cmdRxC={};
const cmdRx=(k,cap)=>{const l=cmdCfg()[k];if(!l.length)return null;const key=k+(cap?"+":"")+"|"+l.join("|");
  const esc1=ch=>ch.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  return cmdRxC[key]||(cmdRxC[key]=new RegExp("[!！]\\s*(?:"+l.slice().sort((a,b)=>b.length-a.length).map(c=>[...c].map(esc1).join("\\s*")).join("|")+")"+(cap?"\\s*([\\s\\S]*)":"")));};
const CHZ_VOTE={test:t=>{const r=cmdRx("vote");return !!r&&r.test(t);}};
const CHZ_RR={test:t=>{const r=cmdRx("rr");return !!r&&r.test(t);}};
const CHZ_DEC={test:t=>{const r=cmdRx("dec");return !!r&&r.test(t);}};
const CHZ_PICK={test:t=>{const r=cmdRx("pick");return !!r&&r.test(t);}};
if(CHZ_ANY)keepBase(S,"chzMode","chzMode",CHZ_ANY.mode);
const chzMode=()=>S.chzMode&&S.chzMode.base===CHZ_ANY.mode?S.chzMode.v:(CHZ_ANY.mode==="queue"?"queue":"auto");
// ── 직업 이름 읽기: "!룰렛"·"!핀볼" 뒤 글에서 직업 이름·줄임말을 찾음. 하나로 정해질 때만 직업으로 인정
const chzNz=s=>String(s||"").toLowerCase().replace(/[\s​.,~!?"'`·]/g,"");
let CHZ_AL=null;
const CHZ_ALT={"다크나이트":["닼나"],"팔라딘":["팔라"],"섀도어":["섀도"],"메카닉":["메카"]}; // 자주 쓰는 다른 줄임 표기(읽기에만 씀, 판에 보이는 이름은 그대로)
const chzAl=()=>CHZ_AL||(CHZ_AL=JOBS.filter(j=>!EX.includes(j)).flatMap(j=>[...new Set([j,SHORT[j],ABBR[j],j.replace(/\(.*?\)/g,""),...(CHZ_ALT[j]||[])].filter(Boolean).map(chzNz).filter(a=>a.length>=1))].map(a=>[a,j])).concat(Object.entries(CUSTOM&&S.xi&&S.xi.al||{}).filter(([a,j])=>JOBS.includes(j)&&!EX.includes(j)&&chzNz(a)).map(([a,j])=>[chzNz(a),j]))); // 커스텀 판은 편집창에서 "기억"해 둔 다른 표기(S.xi.al)도 같은 항목으로 읽음
function chzParse(text,k){
  k=k||"vote";const vr=cmdRx(k,true),m=vr?vr.exec(text):null,rest=chzNz(m?m[1]:text);
  if(!rest)return {job:"",why:WD+"이 없어요"};
  if(k==="dec"&&cmdCfg().pick.some(w=>chzNz(w)===rest))return {job:PICK}; // 픽은 스트리머 픽 명령어와 같은 이름일 때만(예: !감소 아무개픽)
  const al=chzAl(),exact=[...new Set(al.filter(([a])=>a===rest).map(x=>x[1]))];
  if(exact.length===1)return {job:exact[0]};
  if(exact.length>1)return {job:"",why:WD+"이 둘 이상이에요"};
  // 한 글자 이름(예: 렌)은 글 맨 앞에 올 때만 인정(다른 말 속에 우연히 들어간 글자를 직업으로 읽지 않게)
  let hit=al.filter(([a])=>a.length===1?rest.startsWith(a):rest.includes(a));
  hit=hit.filter(([a,j])=>!hit.some(([b,k])=>k!==j&&b.length>a.length&&b.includes(a)));
  const js=[...new Set(hit.map(x=>x[1]))];
  return js.length===1?{job:js[0]}:{job:"",why:js.length?WD+"이 둘 이상이에요":WD+"을 못 찾았어요"};
}
// ── 리롤 모금: 추첨 모드에서 금액을 리롤 칸에 더함. 회차 금액이 차면 사용 처리(남는 금액은 다음 회차로)
const chzRrOk=()=>RR&&S.draw&&S.rr.slice(0,RRN).indexOf(false)>=0;
function chzRr(amt){
  if(!chzRrOk())return false;S.rrAmt=(+S.rrAmt||0)+amt;let done=-1;
  for(let i=S.rr.slice(0,RRN).indexOf(false);i>=0;i=S.rr.slice(0,RRN).indexOf(false)){const cost=+CFG.reroll.costs[i]||0;if(cost>0&&S.rrAmt>=cost){S.rr[i]=true;S.rrAmt-=cost;done=i;}else break;}
  if(S.rr.slice(0,RRN).indexOf(false)<0)S.rrAmt=0;
  save();popI=done;render();popI=-1;toast(done>=0?`리롤 ${done+1}회 금액 다 모였어요! 사용 처리`:`리롤 ${fmt(amt)}${CUR} 모금`);return true;
}
// ── 대기 목록(S.chzQ): 판을 새로 고쳐도 남음
const chzQ=()=>Array.isArray(S.chzQ)?S.chzQ:(S.chzQ=[]);
const chzRecent=[];let chzOpen=null;
const chzPOf=x=>x.p||"치지직";
// 후원에서 넣은 표(입력 기록에 출처가 있는 것)를 한 줄씩. 최근 8건
const chzTab=()=>CHZ_ANY&&chzQ().length?"auto":"in";
// 후원 글에서 명령어와 직업 이름을 뺀 나머지 말(성별·색 등)
function optOf(text,job){if(!text||job===PICK)return "";const r=cmdRx("vote",true),m=r&&r.exec(text);let t=String(m?m[1]:text);
  const q=c=>c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  for(const a of chzAl().filter(x=>x[1]===job).map(x=>x[0]).sort((a,b)=>b.length-a.length)){const rx=new RegExp([...a].map(q).join("[\\s.,~!?\"'`·]*"),"i");if(rx.test(t)){t=t.replace(rx," ");break;}}
  return t.replace(/[,*|]/g," ").replace(/\s+/g," ").replace(/^[\s.~!?·\-\/]+|[\s.~!?·\-\/]+$/g,"").slice(0,20).trim();} // 핀볼 형식(이름*표,)을 깨는 , * | 는 빈칸으로
function chzAdd(job,amt,nick,plat,text){
  const u=unitOf(job),ok=Math.floor(amt/u+1e-9)*u; // 1표 금액의 배수만 넣고 남는 금액은 버림(쌓이지 않음)
  if(!ok){chzNote(`${nick||"익명"} · ${plat||"치지직"} ${fmt(amt)}${CUR} → 1표 미만이라 버림`,plat);return;}
  amt=ok;addSrc={n:nick||"익명",p:plat||"치지직"};optText=String(text||"").trim();try{add(job,amt)}finally{addSrc=null;optText=""}}
// 감소: 후원 금액÷1표 금액만큼 그 직업(또는 스트리머 픽) 표를 뺌. 가진 표보다 많으면 0에서 멈춤. 후원 총액은 그대로
const decNorm=(m,n)=>({m:m==="grp"?"grp":"fix",n:Number.isFinite(+n)&&+n>0?Math.min(100,Math.round(+n*10)/10):1});
const decKey=()=>JSON.stringify(decNorm(CFG.decM,CFG.decN));
keepBase(S,"decU","decU",decKey());
const decCfg=()=>S.decU&&S.decU.base===decKey()&&S.decU.v?decNorm(S.decU.v.m,S.decU.v.n):decNorm(CFG.decM,CFG.decN); // 감소 1표 금액: fix=일반 1표 금액×n, grp=그 직업 1표 금액×n (기본 fix ×1)
const decPrice=job=>{const d=decCfg();return Math.max(1,Math.round((d.m==="grp"?unitOf(job):UNIT)*d.n));};
function chzDec(job,amt,nick,plat,text){
  const u=unitOf(job),n=Math.floor(amt/decPrice(job)+1e-9),have=Math.floor((S.data[job]||0)/u+1e-9),who=`${nick||"익명"} · ${plat||"치지직"} ${fmt(amt)}${CUR}`;
  if(n<1){chzNote(`${who} → 1표 미만이라 버림`,plat);return;}
  if(have<1){chzNote(`${who} → ${disp(job)} 표가 없어 뺄 게 없어요`,plat);toast(`${disp(job)} 표가 없어요`,1);return;}
  const k=Math.min(n,have);addSrc={n:nick||"익명",p:plat||"치지직"};ghPr=decPrice(job);optText=String(text||"").trim();try{add(job,-k*u,true)}finally{addSrc=null;ghPr=0;optText=""}
  chzNote(`${who} → ${disp(job)} −${k}표${k<n?` (표가 모자라 ${n-k}표는 못 뺌)`:""}`,plat);toast(`${disp(job)} −${k}표`);}
function chzLogHtml(plat){
  const rows=[];for(let i=S.log.length-1;i>=0&&rows.length<8;i--){const l=S.log[i];if(!l[4]||!l[4].n||l[2]==="x"||(l[4].p||"치지직")!==plat)continue;rows.push(l);}
  return rows.length?`<div class="g">최근 반영 <small>잘못 읽었으면 취소</small></div>`+rows.map(l=>{const ng=l[1]<0,v=(l[2]==="m"?l[1]/MU:l[1]/unitOf(l[0]))*(ng?-1:1),n=v>=1?Math.floor(v+1e-9):+v.toFixed(1);
    return `<div class="chzL" data-t="${l[3]}" data-j="${esc(l[0])}"><span><b>${esc(l[4].n)}</b> · ${esc(l[4].p||"")} · ${fmt(Math.abs(l[1]))}${l[2]==="m"?esc(MUN):esc(CUR)} → ${esc(disp(l[0]))} ${ng?"−":"+"}${n}표</span><button class="btn s" data-cx>취소</button></div>`;}).join(""):"";
}
// ── 새 항목 후보(커스텀 판): 후원 글에서 명령어 뒤 말을 후보로 두고, 스트리머가 입력칸에서 고쳐(지워서) 추가. 키보드 한글 입력이 안 되는 OBS 창에서도 지우기(Backspace)만으로 됨
const xiCand=t=>{const r=cmdRx("vote",true),m=r?r.exec(t):null;return (m?m[1]:"").replace(/^[\s!！]+/,"").trim().slice(0,40);};
const xiS=()=>{const x=S.xi&&typeof S.xi==="object"?S.xi:(S.xi={});if(!Array.isArray(x.g))x.g=[];if(!x.ab||typeof x.ab!=="object")x.ab={};if(!x.al||typeof x.al!=="object")x.al={};return x;};
const ngi=x=>Number.isInteger(x.ng)&&x.ng>=0&&x.ng<GROUPS_ALL.length?x.ng:GROUPS_ALL.length-1;
function chzRetry(){const q=chzQ(),auto=chzMode()==="auto"&&!S.draw;for(let i=q.length-1;i>=0;i--){const x=q[i];if(x.kind||x.job||x.nw===undefined)continue;const r=chzParse(x.text);if(!r.job)continue; // 새로 생긴 항목·기억한 표기로 읽히게 된 대기 후원은 바로 정리
    if(auto){q.splice(i,1);chzAdd(r.job,x.amt,x.nick,x.p,x.text);}else{x.job=r.job;x.why="";delete x.nw;}}}
function chzNew(x){const raw=String(x.nw||"").trim(),m=/^(.*?)\s*\(([^()]*)\)\s*$/.exec(raw),name=(m?m[1]:raw).trim(),ab=m?m[2].trim().slice(0,12):"";
  if(!name)return toast("항목 이름을 적어 주세요",1);
  if(name.length>20)return toast("이름은 20자까지예요. 뒤를 더 지워 주세요",1);
  if(JOBS.includes(name))return toast("이미 있는 이름이에요. '항목 고르기'로 합쳐 주세요",1);
  if(JOBS.length>=XI_MAX)return toast(`항목은 ${XI_MAX}개까지예요`,1);
  const g=GROUPS_ALL[ngi(x)]?GROUPS_ALL[ngi(x)][0]:"항목";if(!xiPut(g,name,ab))return toast("추가하지 못했어요",1);
  const xi=xiS();let e=xi.g.find(a=>a[0]===g);if(!e)xi.g.push(e=[g,[]]);e[1].push(name);if(ab&&ab!==name)xi.ab[name]=ab;CHZ_AL=null;
  const q=chzQ(),i=q.findIndex(y=>y.id===x.id);if(i>=0)q.splice(i,1);if(chzOpen===x.id)chzOpen=null;
  picked=name;chzAdd(name,x.amt,x.nick,x.p,x.text);chzRetry();save();render();chzDraw();toast(`새 항목 '${name}' 추가`);}
function chzItem(x,rrOk){const rr=x.kind==="rr",dc=x.kind==="dec",open=chzOpen===x.id;
  return `<div class="chzI" data-id="${x.id}"><div class="t"><b>${esc(x.nick||"익명")}</b>${x.p?`<small>${esc(x.p)}</small>`:""}${dc?`<small>감소</small>`:""}<span>${fmt(x.amt)}${esc(CUR)}</span></div><div class="x">${esc(x.text)}${x.why?` <em>${esc(x.why)}</em>`:""}</div>`+
  (x.nw!==undefined&&!rr&&!dc?`<div class="nwB"><div class="nwT">새 항목으로 추가 <small>입력칸에서 뒤에 붙은 말을 지워 이름만 남겨요</small></div><div class="nwR"><input class="nwIn" data-nw maxlength="40" value="${esc(x.nw)}" spellcheck="false" aria-label="새 항목 이름"><button class="btn" data-nadd>추가</button></div>${GROUPS_ALL.length>1?`<div class="chips nwG">${GROUPS_ALL.map(([g],i)=>`<button data-ng="${i}" class="${i===ngi(x)?"on":""}">${esc(g)}</button>`).join("")}</div>`:""}</div>`:"")+
  `<div class="a">${rr?"":`<button class="btn s chzJ${x.job?" has":""}" data-pk>${x.job?esc(full(x.job)):WD+" 고르기"}</button><button class="btn" data-ap>${dc?"빼기":"적용"}</button>${x.nw!==undefined&&x.job?`<button class="btn s" data-nal title="입력칸의 말을 이 항목의 다른 이름으로 기억하고 적용해요">이 표기 기억</button>`:""}`}${rr||rrOk?`<button class="btn y" data-rr ${rrOk?"":"disabled"} title="${rrOk?"리롤 모금에 더해요":"추첨 모드에서 리롤을 켜 두면 쓸 수 있어요"}">리롤</button>`:""}<button class="btn s" data-ig>무시</button></div>`+
  (open&&!rr?`<div class="jg chzP"><div class="g">스트리머 픽</div><div class="chips"><button data-pj="${PICK}" class="${x.job===PICK?"on":""}">${esc(full(PICK))}</button></div>${GROUPS.map(([g,l])=>`<div class="g">${esc(g)}</div><div class="chips">${l.map(j=>`<button data-pj="${esc(j)}" class="${j===x.job?"on":""}">${esc(full(j))}</button>`).join("")}</div>`).join("")}</div>`:"")+`</div>`;}
// 자동 탭: 연결된 플랫폼마다 박스 하나씩(최대 3개)을 세로로 쌓음. 박스 안에 연결 상태·대기 후원·최근 반영
function chzDraw(){
  const b=$("chzBox");if(!b)return;b.classList.toggle("hide",!CHZ_ANY);if(!CHZ_ANY)return;
  const q=chzQ(),rrOk=chzRrOk();
  const ae=document.activeElement,fid=ae&&ae.matches&&ae.matches("[data-nw]")&&ae.closest(".chzI")?ae.closest(".chzI").dataset.id:null,fs=fid?[ae.selectionStart,ae.selectionEnd]:null; // 입력 중에 새 후원이 와서 다시 그려져도 커서를 지킴
  $("chzQ").innerHTML=(CHZ_PLATS.length?CHZ_PLATS:["치지직"]).map(p=>{const qv=q.filter(x=>chzPOf(x)===p),rec=chzRecent.filter(r=>r.p===p),lg=chzLogHtml(p);
    return `<section class="chzP2"><div class="ph">${PLI[p]||""}<b>${esc(p)}</b>${qv.length?`<span class="pn">${qv.length}</span>`:""}${p==="YouTube"&&CHZ_YT?`<button class="btn s chzRe" data-ytre title="진행 중인 방송을 다시 찾아 연결해요">다시 찾기</button>`:chzRe[p]?`<button class="btn s chzRe" data-re="${esc(p)}" title="연결이 끊겼거나 멈췄을 때 눌러 다시 연결해요">다시 연결</button>`:""}</div><div class="chzS" data-sp="${esc(p)}"></div>`+
      (qv.length?qv.map(x=>chzItem(x,rrOk)).join(""):`<div class="amtTip">대기 중인 후원이 없어요</div>`)+
      (rec.length?`<div class="chzR">${rec.map(r=>`<div>${esc(r.t)}</div>`).join("")}</div>`:"")+(lg?`<div class="chzLg">${lg}</div>`:"")+`</section>`;}).join("");
  if(fid){const n=$("chzQ").querySelector(`.chzI[data-id="${fid}"] [data-nw]`);if(n){n.focus();try{n.setSelectionRange(fs[0],fs[1]);}catch(e){}}}
  $("tabAuto").classList.toggle("hide",false);$("tabAuto").firstChild.nodeValue="자동";$("chzBadge").textContent=q.length?String(q.length):"";$("chzBadge").classList.toggle("hide",!q.length);
  document.querySelector('#etabs [data-tab="in"]').textContent="수동";
  chzStatus();
}
// 명령어 편집(편집창): 투표·리롤 각각 추가/빼기. 바꾸면 S.cmd에 저장(파일 설정이 바뀌면 파일 쪽이 이김)
function decRowHtml(){const d=decCfg(),multi=Object.keys(SP_U).some(j=>SP_U[j]!==UNIT); // 금액이 다른 그룹이 있을 때만 고정/그룹별 선택을 보임
  return `<div class="cr dcr" style="flex-wrap:nowrap;white-space:nowrap"><b>감소 1표</b><input data-dn type="number" min="0.1" max="100" step="any" value="${d.n}" style="width:54px"><span>배</span>${multi?`<button class="cadd" data-dm="fix" title="일반 1표 금액 × n"${d.m==="fix"?' style="outline:2px solid currentColor"':""}>고정</button><button class="cadd" data-dm="grp" title="그 직업이 속한 금액 그룹의 1표 금액 × n"${d.m==="grp"?' style="outline:2px solid currentColor"':""}>그룹별</button>`:""}</div>`;}
function chzCmdDraw(){
  const b=$("chzCmd");if(!b)return;const c=cmdCfg(),isDef=JSON.stringify(c)===JSON.stringify(CMD_DEF);
  b.innerHTML=[["vote","투표"],["dec","감소"],["pick","픽"],["rr","리롤"]].map(([k,l])=>`<div class="cr"><b>${l}</b>${c[k].map((x,i)=>`<span class="cc">!${esc(x)}<button data-cd="${k}" data-i="${i}" title="빼기">×</button></span>`).join("")}<input data-ci="${k}" maxlength="12" placeholder="${k==="pick"?"+ 스트리머 이름":"+ 명령어"}"><button class="cadd" data-ca="${k}">추가</button></div>`+(k==="dec"?decRowHtml():"")).join("")+`<div class="cr"><button class="crst" data-cr="1"${isDef?" hidden":""}>기본값으로</button></div>`;
}
function chzCmdSet(c){S.cmd={v:c,base:cmdBase(cmdFile())};save();chzCmdDraw();}
function chzCmdAdd(k){const inp=document.querySelector(`#chzCmd [data-ci="${k}"]`);let v=cmdNorm([inp.value],[])[0];if(!v)return;if(k==="pick")v=pickWord(v);const c=cmdCfg();
  if(c[k].includes(v)){toast("이미 있는 명령어예요");return;}if(c[k].length>=10){toast("명령어는 10개까지예요");return;}c[k].push(v);inp.value="";chzCmdSet(c);}
function chzStatus(){
  const b=$("chzBox");if(!b||!CHZ_ANY)return;
  document.querySelectorAll("#chzQ [data-sp]").forEach(el=>{const x=chzStat[el.dataset.sp];el.innerHTML=x?`<div class="${x.bad?"bad":""}">${esc(x.t)}</div>`:"";});
  const m=chzMode();document.querySelectorAll("#chzMode [data-m]").forEach(x=>x.classList.toggle("on",x.dataset.m===m));
}
function chzNote(t,p){chzRecent.unshift({t,p:p||"치지직"});chzRecent.length=Math.min(chzRecent.length,12);}
function chzSet(t,bad,plat){chzStat[plat||"치지직"]={t,bad:!!bad};chzStatus();}
function chzOn(m,plat){plat=plat||"치지직";
  if(!m)return;const amt=Math.round(+m.payAmount||0),text=String(m.donationText||""),nick=String(m.donatorNickname||"");
  const isRr=CHZ_RR.test(text),isDec=CHZ_DEC.test(text),isPk=CHZ_PICK.test(text),isVote=CHZ_VOTE.test(text);
  if(!amt||(!isRr&&!isDec&&!isPk&&!isVote))return; // 투표·리롤·감소·픽 명령어가 없는 후원은 건드리지 않음
  if(S.draw&&RR&&S.rr.slice(0,RRN).indexOf(false)<0){chzNote(`${nick||"익명"} · ${plat} ${fmt(amt)}${CUR} → 리롤을 모두 써서 무시`,plat);chzDraw();return;} // 리롤을 다 쓰면 추첨을 끝낼 때까지 모든 후원을 받지 않음(대기에도 안 둠)
  const auto=chzMode()==="auto";
  if(isRr){
    const late=rrTmOver();
    if(auto&&!late&&chzRr(amt)){chzNote(`${nick||"익명"} · ${plat} ${fmt(amt)}${CUR} → 리롤 모금`,plat);chzDraw();return;}
    chzQ().unshift({id:Date.now()+"-"+Math.random().toString(36).slice(2,6),nick,p:plat,amt,text,job:"",kind:"rr",why:late?"리롤 마감 뒤 후원이에요":chzRrOk()?"":"리롤은 추첨 모드에서만 받아요"});S.chzQ=chzQ().slice(0,30);save();chzDraw();toast(`리롤 후원 대기 ${fmt(amt)}${CUR}`);return;
  }
  const live=auto&&!S.draw,shut=S.draw?"집계 완료 뒤 후원이에요":""; // 추첨 모드에서는 리롤만 바로 받고, 투표·감소·픽은 버리지 않고 대기에 둠(눌러야 들어감)
  const kind=isDec?"dec":"",r=isDec?chzParse(text,"dec"):isPk&&!isVote?{job:PICK}:isPk?{job:"",why:"픽과 "+WD+"이 같이 있어요"}:chzParse(text);
  if(r.job&&amt<unitOf(r.job)){chzNote(`${nick||"익명"} · ${plat} ${fmt(amt)}${CUR} → 1표 미만이라 버림`,plat);chzDraw();return;} // 한 번에 들어온 후원이 1표 금액보다 적으면 넣지 않고 버림(0.5표가 남아 0표로 뜨는 것 방지)
  if(r.job&&live){isDec?chzDec(r.job,amt,nick,plat,text):chzAdd(r.job,amt,nick,plat,text);chzDraw();return;}
  if(r.job&&amt<unitOf(r.job)){chzNote(`${nick||"익명"} · ${plat} ${fmt(amt)}${CUR} → 1표 미만이라 버림`,plat);chzDraw();return;} // 한 번에 들어온 후원이 1표 금액보다 적으면 넣지 않고 버림(0.5표가 남아 0표로 뜨는 것 방지)
  if(r.job&&live){chzAdd(r.job,amt,nick,plat,text);chzDraw();return;}
  const nw=CUSTOM&&!r.job&&!kind&&isVote&&!isPk&&r.why===WD+"을 못 찾았어요"?xiCand(text):""; // 커스텀 판: 어떤 항목과도 안 맞는 투표 글은 새 항목 후보(뒤에 붙은 말을 지우고 이름만 남겨 추가)
  chzQ().unshift({id:Date.now()+"-"+Math.random().toString(36).slice(2,6),nick,p:plat,amt,text,job:r.job||"",kind:kind||undefined,why:shut||(r.job?"":nw?"새 항목 후보예요":r.why),nw:nw||undefined});S.chzQ=chzQ().slice(0,30);save();chzDraw();
  toast(nw?`새 항목 후보 '${nw}' · ${fmt(amt)}${CUR}`:`${isDec?"감소 ":""}후원 확인 필요 ${fmt(amt)}${CUR}${r.job?` · ${disp(r.job)}`:""}`);
}
// 테스트 후원: 눌러 볼 때마다 다른 예시(줄임말·전체 이름·애매함·못 찾음·리롤·명령어 없음)를 진짜 후원처럼 처리
let chzTi=0;
function chzTest(){
  const js=JOBS.filter(j=>!EX.includes(j));if(!js.length)return;
  const pick=()=>js[Math.floor(Math.random()*js.length)],a=pick(),b=pick(),ab=j=>ABBR[j]||SHORT[j]||j;
  const cv=cmdCfg(),v1=cv.vote[0]||"룰렛",v2=cv.vote[1]||v1,r1=cv.rr[0]||"리롤",d1=cv.dec[0]||"감소",p1=cv.pick[0];
  const cases=[[`!${v1} ${ab(a)}`,1],[`!${v2} ${full(b)} 화이팅`,2],[`!${v1} ${ab(a)} 말고 ${ab(b===a?js[0]:b)}`,1],[`!${v2} 아무직업`,1],[`!${r1}`,RR?+CFG.reroll.costs[0]/UNIT||1:1],[`!${d1} ${ab(a)}`,1],...(p1?[[`!${p1}`,1]]:[]),["응원해요 방송 재밌어요",1]];
  const [text,n]=cases[chzTi++%cases.length];
  if(!CHZ_VOTE.test(text)&&!CHZ_RR.test(text)&&!CHZ_DEC.test(text)&&!CHZ_PICK.test(text))toast("테스트: 명령어가 없는 후원은 무시돼요");
  chzOn({payAmount:String(Math.round(UNIT*n)),donationText:text,donatorNickname:"테스트"},CHZ_PLATS[Math.floor(Math.random()*CHZ_PLATS.length)]||"치지직");
}
if(CHZ_ANY){
  $("chzTest").onclick=chzTest;
  $("chzTest").style.display=(CHZ_DEMO||SIM)?"":"none"; // 시험용 버튼은 설정 페이지 미리보기·시뮬레이션에서만(실제 OBS 판에는 없음)
  $("chzQ").addEventListener("click",e=>{const r=e.target.closest(".chzL");if(!r||!e.target.closest("[data-cx]"))return;
    const i=S.log.findIndex(l=>String(l[3])===r.dataset.t&&l[0]===r.dataset.j&&l[4]);if(i<0)return;
    const l=S.log.splice(i,1)[0];ghAdj(l,-1);optAdj(l,-1);const box=l[2]==="m"?S.meso:S.data;box[l[0]]=(box[l[0]]||0)-l[1];if(box[l[0]]<=0)delete box[l[0]];save();render();chzDraw();toast(`${l[4].n} 후원 반영을 취소했어요`);});
  $("chzCmd").onclick=e=>{const d=e.target.closest("[data-cd]"),ad=e.target.closest("[data-ca]");
    if(d){const c=cmdCfg();c[d.dataset.cd].splice(+d.dataset.i,1);chzCmdSet(c);return;}
    if(ad){chzCmdAdd(ad.dataset.ca);return;}
    const dm=e.target.closest("[data-dm]");if(dm){const d=decCfg();S.decU={v:{m:dm.dataset.dm,n:d.n},base:decKey()};save();chzCmdDraw();return;}
    if(e.target.closest("[data-cr]")){delete S.cmd;save();chzCmdDraw();}};
  $("chzCmd").onchange=e=>{const i=e.target.closest("[data-dn]");if(!i)return;const d=decCfg(),v=+i.value;if(!(v>0)){toast("0보다 큰 숫자로 적어 주세요");chzCmdDraw();return;}S.decU={v:decNorm(d.m,v),base:decKey()};save();chzCmdDraw();};
  $("chzCmd").onkeydown=e=>{const i=e.target.closest("[data-ci]");if(i&&e.key==="Enter"){e.preventDefault();chzCmdAdd(i.dataset.ci);}e.stopPropagation();};
  chzCmdDraw();
  $("chzMode").onclick=e=>{const b=e.target.closest("[data-m]");if(!b||b.dataset.m===chzMode())return;S.chzMode={v:b.dataset.m,base:CHZ_ANY.mode};save();chzStatus();
    toast(b.dataset.m==="auto"?`자동 적용: ${WD}이 하나로 정해진 후원은 바로 반영, 애매한 것만 확인해요`:"확인 후 적용: 후원이 목록에 뜨고 직접 적용해요");};
  $("chzQ").addEventListener("click",e=>{const b=e.target.closest("[data-re]");if(!b||!chzRe[b.dataset.re])return;chzRe[b.dataset.re]();toast(`${b.dataset.re} 다시 연결해요`);});
  $("chzQ").addEventListener("input",e=>{const t=e.target.closest("[data-nw]");if(!t)return;const it=t.closest(".chzI"),x=it&&chzQ().find(y=>y.id===it.dataset.id);if(x){x.nw=t.value;save();}});
  $("chzQ").addEventListener("keydown",e=>{const t=e.target.closest("[data-nw]");if(!t)return;e.stopPropagation();if(e.key==="Enter"&&!e.isComposing){e.preventDefault();const b=t.closest(".chzI").querySelector("[data-nadd]");if(b)b.click();}});
  $("chzQ").onclick=e=>{const it=e.target.closest(".chzI");if(!it)return;const q=chzQ(),i=q.findIndex(x=>x.id===it.dataset.id);if(i<0)return;const x=q[i];
    if(e.target.closest("[data-nw]"))return;
    const ng=e.target.closest("[data-ng]");if(ng){x.ng=+ng.dataset.ng;save();chzDraw();return;}
    if(e.target.closest("[data-nadd]")){chzNew(x);return;}
    const nal=e.target.closest("[data-nal]");if(nal){const k=String(x.nw||"").trim().slice(0,20);if(!x.job||!chzNz(k))return toast("기억할 이름을 적어 주세요",1);xiS().al[k]=x.job;CHZ_AL=null;delete x.nw;}
    if(e.target.closest("[data-ig]")){q.splice(i,1);if(chzOpen===x.id)chzOpen=null;save();chzDraw();return;}
    if(e.target.closest("[data-pk]")){chzOpen=chzOpen===x.id?null:x.id;chzDraw();return;}
    const pj=e.target.closest("[data-pj]");if(pj){x.job=pj.dataset.pj;chzOpen=null;save();chzDraw();return;}
    if(e.target.closest("[data-rr]")){if(!chzRr(x.amt))return toast("추첨 모드에서 리롤을 켜 두면 쓸 수 있어요",1);chzNote(`${x.nick||"익명"} ${fmt(x.amt)}${CUR} → 리롤 모금`,chzPOf(x));q.splice(i,1);save();chzDraw();return;}
    if(e.target.closest("[data-ap]")||nal){if(!x.job){chzOpen=x.id;chzDraw();return toast(`${WD}을 먼저 골라 주세요`,1);}
      picked=x.job;x.kind==="dec"?chzDec(x.job,x.amt,x.nick,x.p,x.text):chzAdd(x.job,x.amt,x.nick,x.p,x.text);q.splice(i,1);if(chzOpen===x.id)chzOpen=null;save();chzDraw();}};
  if(SIM)chzSet("시뮬레이션 중 · 가짜 후원이에요");
  if(CHZ_DEMO){ // 미리보기: 처음부터 예시 후원 몇 개가 떠 있게(실제 판에는 없음)
    const ex=[["콤보드레인",5000,"!룰렛 아란",""],["단풍이",3000,"!룰렛 소마",""],["메이플러",10000,"소마 가자","직업이 없어요"]];
    S.chzQ=ex.map(([n,a,x,w],i)=>{const r=chzParse(x);return {id:"demo"+i,nick:n,p:CHZ_PLATS[i%CHZ_PLATS.length]||"치지직",amt:a,text:x,job:r.job||"",why:r.job?"":(w||r.why)};});
    CHZ_PLATS.forEach(p=>chzNote("단풍이 · "+p+" 3,000"+CUR+" → 소마 (예시)",p));
  }
  if(CHZ_DEMO)CHZ_PLATS.forEach(p=>chzSet("연결됨 (미리보기라 실제 연결은 아니에요 · 테스트를 눌러 보세요)",false,p));
  chzDraw();
}
if(CHZ&&!SIM){
  // ── 연결: 토큰(파일·주소에 든 것과 이 판에 저장된 최신 것 중 새것)을 쓰고, 끊기면 다시 붙음
  let tok,stop=false,sock=null,retry=0,timer=0,forced=false;
  const rd=()=>{try{return JSON.parse(localStorage.getItem(CHZ_LS)||"null")}catch(e){return null}},wr=t=>{try{localStorage.setItem(CHZ_LS,JSON.stringify(t))}catch(e){}};
  {const s=rd();tok=s&&s.id===CHZ.id&&s.at>=(CHZ.at||0)?s:{id:CHZ.id,at:CHZ.at||0,a:CHZ.tok.a,r:CHZ.tok.r,e:CHZ.tok.e};}
  const wk=async(path,body)=>{const r=await fetch(CHZ_W+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const j=await r.json().catch(()=>({})),c=j.content||j;if(!r.ok||!c.accessToken)throw {code:r.status||0};return c;};
  const access=async()=>{if(Date.now()<tok.e-60000)return tok.a;const c=await wk("/refresh",{refreshToken:tok.r});tok={id:CHZ.id,at:Date.now(),a:c.accessToken,r:c.refreshToken,e:Date.now()+(+c.expiresIn||86400)*1000};wr(tok);return tok.a;};
  const lib=()=>window.io?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src=CHZ_LIB;s.onload=ok;s.onerror=()=>no({code:0});document.head.appendChild(s);});
  const pj=d=>{try{return typeof d==="string"?JSON.parse(d):d}catch(e){return null}};
  const again=()=>{if(stop||timer)return;try{sock&&sock.close()}catch(e){}sock=null;retry++;chzSet("연결이 끊겼어요 · 다시 연결 중…",true);timer=setTimeout(()=>{timer=0;connect();},Math.min(30000,2000*retry));};
  async function connect(){
    if(stop)return;chzSet("연결 중…");
    try{
      const a=await access();await lib();
      const r=await fetch(CHZ_W+"/session-auth",{headers:{Authorization:"Bearer "+a}});
      if(r.status===401&&!forced){forced=true;tok.e=0;return connect();}
      const j=await r.json().catch(()=>({})),url=(j.content||j).url;if(!r.ok||!url)throw {code:r.status};
      sock=io.connect(url,{reconnection:false,forceNew:true,timeout:5000,transports:["websocket"]});
      sock.on("SYSTEM",async d=>{const m=pj(d);if(m&&m.type==="connected"&&m.data&&m.data.sessionKey){
        try{const sr=await fetch(CHZ_W+"/subscribe-donation?sessionKey="+encodeURIComponent(m.data.sessionKey),{method:"POST",headers:{Authorization:"Bearer "+a}});
          if(sr.ok){retry=0;forced=false;chzSet("연결됨"+(CHZ.name?" · "+CHZ.name:""));}else chzSet("후원을 받지 못해요 · 설정 페이지에서 다시 연결해 주세요",true);}catch(e){again();}}});
      sock.on("DONATION",d=>chzOn(pj(d)));
      sock.on("disconnect",again);sock.on("error",again);sock.on("connect_error",again);
    }catch(e){
      if(e&&(e.code===400||e.code===401||e.code===403)){stop=true;chzSet("로그인이 만료됐어요 · 설정 페이지에서 다시 연결해 새 주소(파일)를 넣어 주세요. 표는 그대로예요",true);return;}
      again();
    }
  }
  chzRe["치지직"]=()=>{clearTimeout(timer);timer=0;stop=false;retry=0;forced=false;try{sock&&sock.close()}catch(e){}sock=null;connect();};
  connect();
}
if(!CHZ_ANY){ // 연결이 없어도 자동 탭은 보이고, 연결하는 방법을 안내함
  $("tabAuto").classList.remove("hide");$("tabAuto").firstChild.nodeValue="자동";$("chzGuide").classList.remove("hide");$("chzIcs").innerHTML=["치지직","SOOP","YouTube"].map(p=>PLI[p]).join("");
  $("chzSite").textContent="https://gggip21.github.io/job-roulette-board/"+(CUSTOM?"custom.html":"");
}
