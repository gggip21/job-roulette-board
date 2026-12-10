let CFG={};
try{CFG=JSON.parse(document.getElementById("board-config").textContent)}catch(e){}
// 바로 시작하기: 주소의 설정으로 바꿈. 프로필 그림이 빠져 있으면(기본 그림) 이 파일의 기본 그림을 씀. _로 시작하는 키는 받지 않음
const WEB=!!BOARD_WEB,WEB_BAD=!!(BOARD_WEB&&BOARD_WEB._bad);
if(WEB&&!WEB_BAD){const img=CFG.avatarImg;CFG={};for(const k in BOARD_WEB)if(k[0]!=="_")CFG[k]=BOARD_WEB[k];if(!("avatarImg" in CFG))CFG.avatarImg=img;}
// 2.0 전에 받은 파일에는 skin 설정이 없음 → 크리스마스 이벤트는 이런 예전 파일(업데이트한 판)에만 씌움
const OLD_FILE=!Object.prototype.hasOwnProperty.call(CFG,"skin");
const DEF={title:"직업 룰렛 현황",sub:"",avatarText:"룰",avatarImg:"",theme:{acc:"#ff8a1f",hi:"#ffe08a",pt:"#8fd3ff",bg:"#22180f"},opacity:100,rowOpacity:50,txtBg:50,grad:true,currency:"원",unit:2000,spJobs:[],spUnit:4000,spMore:[],banned:[],liked:[],banG:{},
  meso:{on:false,unit:1,u:"억",nm:"메소"},reroll:{on:false,n:3,costs:[50000,100000,200000]},dday:{on:false,date:"",label:"마감"},show:{total:false,banned:true,banPage:false,liked:true,reroll:true,credit:true,abbr:true,fx:true},page:{top:10,sec:6,only:false},skin:"",chz:null,soop:null,init:null,yt:null,decM:"fix",decN:1,cmd:{vote:["룰렛","핀볼"],rr:["리롤"],dec:["감소"],pick:["스트리머픽"]}};
for(const k in DEF){ if(CFG[k]===undefined) CFG[k]=DEF[k]; else if(DEF[k]&&typeof DEF[k]==="object"&&!Array.isArray(DEF[k])) CFG[k]=Object.assign({},DEF[k],CFG[k]); }
const PREVIEW=!!CFG._preview;
const SIM=!!CFG._sim; // 후원 시뮬레이션 페이지(simulate.html)용: 저장·실제 연결 없이 가짜 후원만 받음(저장된 표를 건드리지 않음)

const BD=JSON.parse(document.getElementById("board-data").textContent); // 직업·스킨 목록(맨 위 board-data)
// 설정에 groups(항목 직접 정하기)가 있으면 board-data 목록 대신 씀: [[그룹,[이름…]]…], abbr={이름:줄임말}. 없거나 잘못되면 기본 목록
const CG=(Array.isArray(CFG.groups)?CFG.groups:[]).map(g=>Array.isArray(g)&&Array.isArray(g[1])?[String(g[0]||"").slice(0,20),[...new Set(g[1].map(x=>String(x||"").trim()).filter(Boolean))]]:null).filter(g=>g&&g[1].length);
const CUSTOM=CG.length>0&&new Set(CG.flatMap(g=>g[1])).size===CG.flatMap(g=>g[1]).length; // 같은 이름이 둘 이상이면 무시
const GROUPS_ALL=CUSTOM?CG:BD.groups;
// 판 id(설정 bid): 커스텀 판은 표 기록·자동 집계 연결을 id별로 따로 저장. 없거나 규칙(영문 소문자·숫자·-, 12자)에 안 맞으면 "custom"(직업판 기본 키는 쓰지 않음)
const BID=CUSTOM?(/^[a-z0-9-]{1,12}$/.test(String(CFG.bid||""))?CFG.bid:"custom"):"",KSUF=BID?"."+BID:"";
const KEY="mapleJobRouletteBoard.v1"+KSUF;
let S={data:{},meso:{},log:[],rr:[false,false,false]};
if(!PREVIEW&&!SIM){try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}}
// 추첨 모드: 편집창 맨 위 "집계 완료 · 추첨 시작"을 누르면 켜짐(리롤 칸이 판에 나오고 눌러서 사용 처리). 예전 파일에서 이미 쓴 리롤이 있으면 켜진 상태로 이어감
if(!Array.isArray(S.rr)) S.rr=[false,false,false];
if(typeof S.draw!=="boolean") S.draw=S.rr.some(Boolean);
const save=()=>{if(PREVIEW||SIM)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){setTimeout(()=>{if(typeof toast==="function")toast("저장 공간이 가득 차서 저장하지 못했어요",1);},0);}}; // 못 저장해도 임의로 지우지 않고 알려 줌
// 편집창 "설정" 탭에서 바꾼 값(S.ov): 설정 파일 값 대신 씀. 설정 페이지에서 받은 새 파일에서 이 항목들의 값이 달라지면(base가 달라지면) 파일 값이 이김
// 저장소 우선: OBS(이 저장소)에서 바꾼 값은 설정 페이지에서 새 파일·주소를 받아도 유지됨. 파일 값이 달라진 항목만 S.diff에 적어 편집창 설정 탭에서 알림(설정 페이지 값으로 바꿀지 고름)
const DIFFK={op:"투명도",rowOp:"직업 칸 배경",txtBg:"글씨 뒤 배경",grad:"그라데이션",skin:"스킨",theme:"색",title:"제목",sub:"부제",ov:"후원 규칙·밴·리롤·디데이",cmd:"명령어",chzMode:"자동 적용 방식",decU:"감소 설정","show:":"표시 항목"};
const SYNC_MODE=S.syncMode==="pin"||S.syncMode==="site"?S.syncMode:"ask"; // 설정 페이지 값이 달라졌을 때: ask=물어보기(기본) · pin=OBS 값 고정 · site=설정 페이지 값 따르기(예전 방식)
function keepBase(h,k,dk,base){const x=h[k];if(!x||x.base===base)return;
  if(SYNC_MODE==="site"){delete h[k];return;}
  x.base=base;if(SYNC_MODE==="pin")return;
  if(!Array.isArray(S.diff))S.diff=[];if(!S.diff.includes(dk)){S.diff.push(dk);S.diffSeen=0;}}
const OVK=["unit","banned","liked","reroll","dday","currency","spJobs","spUnit","spMore","meso"];
const OVB=JSON.stringify(OVK.map(k=>CFG[k])); // 파일(바꾸기 전) 값의 모양. 두 번째 적용부터는 CFG가 이미 덮어쓴 값이라 이 값을 써야 함
if(S.ov&&(!S.ov.v||typeof S.ov.v!=="object"))delete S.ov;else keepBase(S,"ov","ov",OVB);
if(S.ov)OVK.forEach(k=>{if(S.ov.v[k]!==undefined)CFG[k]=S.ov.v[k];});
if(S.ov&&S.ov.v.banG&&typeof S.ov.v.banG==="object")CFG.banG=S.ov.v.banG; // 투표 불가 그룹(OVK 밖에 둠: 예전 저장값의 기준 모양을 안 바꾸려고)
const JOBS=GROUPS_ALL.flatMap(g=>g[1]);
const WD=CUSTOM?"항목":"직업"; // 판 화면 문구의 "직업"(커스텀 판은 항목)
const EXA=()=>CUSTOM&&JOBS.length>1?`${JOBS[0]}*6,${JOBS[1]}*4`:"아란*6,에반*4";
const BANG=["해방","285렙","유챔","주보"]; // 투표 불가 그룹(커스텀 판은 안 씀). 설정 키 banG = {직업:그룹}, 없는 직업은 그룹 없이 "투표 불가"
const BGM=!CUSTOM&&CFG.banG&&typeof CFG.banG==="object"?CFG.banG:{};
const exG=j=>BANG.includes(BGM[j])?BGM[j]:"";
const EX0=(CFG.banned||[]).filter(j=>JOBS.includes(j)).map((j,i)=>[j,i,BANG.indexOf(exG(j))+1]).sort((a,b)=>a[2]-b[2]||a[1]-b[1]).map(x=>x[0]); // 그룹 순서(해방 → 285렙 → 유챔 → 주보)로
const LK0=[...new Set(Array.isArray(CFG.liked)?CFG.liked:[])].filter(j=>JOBS.includes(j)&&!EX0.includes(j));
// 설정 페이지 미리보기: 아직 고른 직업이 없으면 어디에 나오는지 보이도록 예시 이름을 넣음(저장 파일에는 없음)
const DEMO_EX=!!(CFG._preview&&CFG._demo&&CFG._demoEx!==false&&!EX0.length&&!LK0.length),DEMO_LK=DEMO_EX; // 투표 불가·선호 중 하나라도 고르면 예시는 모두 사라짐(설정 페이지가 "처음 설정으로" 전까지 다시 안 띄움)
const EX=DEMO_EX?["투표 불가 "+WD,"투표 불가 "+WD]:EX0, LK=DEMO_LK?["선호 "+WD,"선호 "+WD]:LK0;
const LKROW=DEMO_LK?(CUSTOM?JOBS.slice(0,2):["에반","카데나"]):LK; // 순위 줄의 하트(미리보기 예시는 예시 표가 있는 직업 두 개)
// 표 금액이 다른 직업: 첫 그룹은 spJobs·spUnit, 나머지 그룹은 spMore. 한 직업이 여러 그룹에 있으면 앞 그룹
const SPG=[],SP_U={};
[{jobs:CFG.spJobs,unit:CFG.spUnit},...(Array.isArray(CFG.spMore)?CFG.spMore:[])].forEach(g=>{
  const unit=Math.max(1,+(g&&g.unit)||1),jobs=[...new Set(g&&Array.isArray(g.jobs)?g.jobs:[])].filter(j=>JOBS.includes(j)&&!EX.includes(j)&&!SP_U[j]);
  jobs.forEach(j=>SP_U[j]=unit); if(jobs.length) SPG.push({jobs,unit});});
const GROUPS=GROUPS_ALL.map(([g,l])=>[g,l.filter(j=>!EX.includes(j))]).filter(g=>g[1].length);
const SHORT=CUSTOM?{}:BD.short;
// 판에 줄여 쓰는 이름 (표시 설정 "직업 이름 줄여 쓰기"). 편집창 버튼·추첨용 텍스트는 SHORT만 씀
const ABBR=CUSTOM?(CFG.abbr&&typeof CFG.abbr==="object"&&!Array.isArray(CFG.abbr)?CFG.abbr:{}):BD.abbr;
// 스트리머 픽: "스트리머가 원하는 직업 n표" 후원을 모아 두는 칸. 표와 같은 저장(S.data·S.meso)의 특별 키, 순위·확률·추첨에는 안 들어감 (D60)
const PICK="__pick";
const full=j=>j===PICK?"스트리머 픽":SHORT[j]||j;
const disp=j=>(curShow("abbr")&&ABBR[j])||full(j);
const CUR=CFG.currency||"원";
const UNIT=Math.max(1,+CFG.unit||1), MU=Math.max(1,+CFG.meso.unit||1), MUN=String(CFG.meso.u==null?"억":CFG.meso.u).slice(0,6), MNM=String(CFG.meso.nm||"메소").slice(0,8);
const MESO=!!CFG.meso.on, RR=!!CFG.reroll.on, RRN=Math.min(3,Math.max(1,+CFG.reroll.n||3));
// 리롤 타임(분, reroll.time). 기본 30분이면 키를 넣지 않음: DEF에 넣으면 OBS에서 바꾼 설정(S.ov)의 기준값이 모두 달라진 것으로 보임
const RRSEC=Math.min(1439,Math.max(1,Math.round(+CFG.reroll.time)||30))*60;
const unitOf=j=>SP_U[j]||UNIT;
// 리롤 칸: 추첨 모드에서는 항상, 투표 중에는 "판에 리롤 표시"를 켰을 때만
const rrShow=()=>RR&&(S.draw||curShow("reroll"));
const isSp=j=>unitOf(j)!==UNIT;
const short=n=>n%1000?fmt(n):n>=10000?fmt(n/10000)+"만":fmt(n/1000)+"천";

// theme
function setTheme(t){t=t||{};const r=document.documentElement.style;
  const rgb=h=>{h=(h||"").replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h,16);return isNaN(n)?null:[n>>16&255,n>>8&255,n&255]};
  const set=(k,h)=>{const c=rgb(h);if(!c)return;r.setProperty("--"+k,h);r.setProperty("--"+k+"-rgb",c.join(","));return c};
  const a=set("acc",t.acc); set("hi",t.hi); const pc=set("pt",t.pt); set("bg",t.bg);
  if(pc){const L=(.2126*pc[0]+.7152*pc[1]+.0722*pc[2])/255; r.setProperty("--on-pt",L>.5?"#14121f":"#fff");}
  if(a){r.setProperty("--acc2",`rgb(${a.map(x=>Math.round(x*.85)).join(",")})`);
    const L=(.2126*a[0]+.7152*a[1]+.0722*a[2])/255; r.setProperty("--on-acc",L>.62?"#14121f":"#fff");}
}
setTheme(CFG.theme);

// 판 바탕 진하기 (0 = 완전 투명, 100 = 불투명)
const OP=(v=>Number.isFinite(v)?Math.min(100,Math.max(0,v)):100)(+CFG.opacity);
const setOp=v=>{document.documentElement.style.setProperty("--bg-a",v/100);document.getElementById("board").classList.toggle("see",v<90);};
document.getElementById("board").classList.toggle("solid",CFG.grad===false);

// 편집창에서 추가한 항목(커스텀 판 전용): S.xi={g:[[그룹,[이름…]]…],ab:{이름:줄임말},al:{다른 표기:이름}}. 설정 파일 목록 뒤에 끼워 넣음(같은 이름이 파일에 이미 있으면 무시). 목록 배열을 직접 늘려서 다시 불러오지 않아도 바로 쓰임
if(CUSTOM){ // 판 뼈대(page.html)의 고정 문구: 직업 → 항목
  const sw=(q,f)=>{const e=document.querySelector(q);if(!e)return;const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())n.nodeValue=f(n.nodeValue);};
  const r=t=>t.replace(/직업/g,"항목");
  ["#lkBox .sec","#exBox .sec","#sBanPageBox span",'label[for="sRowOp"]',"#sAbbrSeg span","#sLkBox"].forEach(q=>sw(q,r));
  const ab=document.getElementById("sAbbrSeg");if(ab)ab.title="긴 이름을 줄임말로 보여요 (편집창 버튼·추첨용 텍스트는 그대로)";
  document.title=document.title.replace("메이플 직업 룰렛 현황판","커스텀 후원 집계 현황판");
}
const XI_MAX=80;
function xiPut(g,name,ab){if(!CUSTOM||!name||JOBS.includes(name)||JOBS.length>=XI_MAX)return false;
  let a=GROUPS_ALL.find(x=>x[0]===g);if(!a){a=[g,[]];GROUPS_ALL.push(a);}a[1].push(name);
  let b=GROUPS.find(x=>x[0]===g);if(!b){b=[g,[]];GROUPS.push(b);}b[1].push(name);
  JOBS.push(name);if(ab&&ab!==name)ABBR[name]=ab;return true;}
if(CUSTOM&&S.xi&&typeof S.xi==="object"&&Array.isArray(S.xi.g))S.xi.g.forEach(e=>{if(!Array.isArray(e)||!Array.isArray(e[1]))return;const g=String(e[0]||"항목").slice(0,20);e[1].forEach(n=>{n=String(n||"").trim().slice(0,20);xiPut(g,n,S.xi.ab&&S.xi.ab[n]);});});
// 편집창에서 바꾼 투명도·투표 불가 표시. 설정 페이지에서 그 값을 바꿔 새로 저장하면(base가 달라지면) 새 파일 값을 씀
const clamp100=(v,d)=>Number.isFinite(+v)&&v!==null&&v!==""?Math.min(100,Math.max(0,+v)):d;
const ROWOP=clamp100(CFG.rowOpacity,50),TXB=clamp100(CFG.txtBg,50); // 직업 칸 배경 진하기 / 글씨 뒤 배경 진하기 (설정 페이지·편집창 화면 탭). 기본은 둘 다 50
keepBase(S,"op","op",OP);keepBase(S,"rowOp","rowOp",ROWOP);keepBase(S,"txtBg","txtBg",TXB);
if(!S.show||typeof S.show!=="object") S.show={};
for(const k of ["banned","banPage","liked","reroll","total","credit","abbr","fx"]) keepBase(S.show,k,"show:"+k,!!CFG.show[k]);
const curOp=()=>S.op&&Number.isFinite(S.op.v)?Math.min(100,Math.max(0,S.op.v)):OP;
const curShow=k=>S.show[k]?!!S.show[k].v:!!CFG.show[k];
const banPage=()=>EX.length+LK.length>0&&curShow("banPage")&&!opt("only");
// 직업 칸(투표 줄) 배경 진하기: 판 투명도와 별개. 편집창에서 바꾼 값 S.rowOp
const setRowOp=v=>document.documentElement.style.setProperty("--row-a",v/100),curRowOp=()=>S.rowOp&&Number.isFinite(S.rowOp.v)?Math.min(100,Math.max(0,S.rowOp.v)):ROWOP;
// 글씨 뒤 배경(제목·안내·합계·페이지 표시 등, 제작·버전 제외): 편집창 S.txtBg
const curTxtBg=()=>S.txtBg&&Number.isFinite(S.txtBg.v)?Math.min(100,Math.max(0,S.txtBg.v)):TXB;
const setTxtBg=v=>{document.documentElement.style.setProperty("--tb",v/100);document.getElementById("board").classList.toggle("tb",v>0);};
setOp(curOp());setRowOp(curRowOp());setTxtBg(curTxtBg());
// 줄·테두리 그라데이션(설정 grad, 끄면 단색): 편집창 꾸미기에서 바꾼 값 S.grad. 설정 페이지에서 바꿔 새로 저장하면(base가 달라지면) 새 파일 값
const GRAD=CFG.grad!==false;keepBase(S,"grad","grad",GRAD);
const curGrad=()=>S.grad?!!S.grad.v:GRAD;
const setGrad=()=>document.getElementById("board").classList.toggle("solid",!curGrad());
setGrad();
