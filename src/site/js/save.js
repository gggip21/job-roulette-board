// 파일·주소에 넣을 설정 (화면용 값은 빼고, 표 금액 그룹 정리)
const outCfg=()=>{const cfg=JSON.parse(JSON.stringify(F)); delete cfg._spOpen; if(!cfg.groups||!cfg.groups.length){delete cfg.groups;delete cfg.abbr;delete cfg.bid;} const used=spG().map(g=>({...g,jobs:g.jobs.filter(x=>!F.banned.includes(x))})).filter(g=>g.jobs.length);cfg.spJobs=used.length?used[0].jobs:[];cfg.spUnit=used.length?used[0].unit:F.spUnit;cfg.spMore=used.slice(1); cfg.reroll.costs=cfg.reroll.costs.slice(0,3);cfg.banG=cfg.groups?{}:Object.fromEntries(Object.entries(F.banG||{}).filter(([j,g])=>F.banned.includes(j)&&BANG.includes(g)));return cfg;};
// 바로 시작하기: 설정을 주소의 # 뒤에 넣음(# 뒤는 서버로 가지 않음). 기본 프로필 그림은 현황판에 들어 있어서 뺌
const b64u=t=>{const u=new TextEncoder().encode(t);let b="";for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");};
// 현황판은 빠진 항목을 기본 설정(DEF)으로 채우므로, 기본값과 다른 항목만 주소에 넣음(주소가 훨씬 짧아짐). 객체는 안쪽 항목까지 따로 비교
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),isObj=v=>v&&typeof v==="object"&&!Array.isArray(v);
const slimCfg=c=>{const o={v:c.v};for(const k in c){if(k==="v")continue;const d=BOARD_DEF[k];
  if(!(k in BOARD_DEF)){o[k]=c[k];continue;}
  if(isObj(c[k])&&isObj(d)){const s={};for(const x in c[k])if(!same(c[k][x],d[x]))s[x]=c[k][x];if(Object.keys(s).length)o[k]=s;}
  else if(!same(c[k],d))o[k]=c[k];}return o;};
const webUrl=()=>{const c=outCfg();if(c.avatarImg===LEAF)delete c.avatarImg;const u=new URL("roulette-board.html",location.href);u.search="";u.hash="";return u.href+"#c="+b64u(JSON.stringify(slimCfg(c)));};
const webCopy=()=>{const v=$("webUrl").value,done=ok=>{$("webBox").classList.remove("changed");toast(ok?`주소를 복사했어요 · ${document.body.classList.contains("fs")?"프릭샷":"OBS"} 브라우저 소스 URL에 붙여 넣으세요`:"주소 칸을 눌러 Ctrl+C로 복사해 주세요",ok?3200:3000);};
  const old=()=>{const i=$("webUrl");i.focus();i.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}done(ok);};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(v).then(()=>done(true),old);else old();};
var webShown=false;const setWeb=changed=>{const v=webUrl();if($("webUrl").value&&$("webUrl").value!==v&&changed)$("webBox").classList.add("changed");$("webUrl").value=v;};
// 바로 시작하기 안내는 팝업으로(누르면 주소 복사)
const webOpen=o=>{webShown=o;$("webModal").classList.toggle("hide",!o);document.body.style.overflow=o?"hidden":"";};
$("webBtn").onclick=()=>{setHow("web");webOpen(true);setWeb(false);webCopy();};$("webModal").onclick=e=>{if(e.target===$("webModal"))webOpen(false);};
addEventListener("keydown",e=>{if(e.key==="Escape"&&webShown)webOpen(false);});
$("webCopy").onclick=webCopy;$("webUrl").onclick=e=>e.target.select();$("webX").onclick=()=>webOpen(false);
$("saveBtn").onclick=async()=>{ if(!TEMPLATE) return toast("파일을 아직 불러오는 중이에요");setHow("file");
  const cfg=outCfg();
  const blob=new Blob([build(cfg)],{type:"text/html"});
  // 크롬·엣지·웨일: 저장 위치를 직접 골라 OBS에 넣은 기존 파일에 바로 덮어쓰기(다운로드 폴더에 "(1)" 붙은 새 파일이 생기지 않게)
  if(window.showSaveFilePicker){try{const h=await showSaveFilePicker({id:"mjrb",suggestedName:"roulette-board.html",types:[{description:"현황판 파일",accept:{"text/html":[".html"]}}]});
      const w=await h.createWritable();await w.write(blob);await w.close();
      toast(`저장됨 · 현황판 편집창(E)에서 판 새로 고침 · 소스 크기 ${SIZE.w} × ${SIZE.h}`,5000);return;}
    catch(err){if(err&&err.name==="AbortError")return;}}
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download="roulette-board.html";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast(`저장됨 · ${document.body.classList.contains("fs")?"프릭샷":"OBS"} 소스 크기 ${SIZE.w} × ${SIZE.h}`); };
$("loadFile").onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const m=t.match(/<script id="board-config" type="application\/json">([\s\S]*?)<\/script>/);
  if(!m) return toast("현황판 파일이 아니에요"); try{F=merge(DEFAULT(),JSON.parse(m[1]));fill();refresh();toast("설정을 불러왔어요");}catch(err){toast("설정을 읽지 못했어요");}});e.target.value="";};
const RESET=$("resetBtn").innerHTML;let armed=false;$("resetBtn").onclick=()=>{if(!armed){armed=true;$("resetBtn").textContent="한 번 더 누르면 초기화";setTimeout(()=>{armed=false;$("resetBtn").innerHTML=RESET},3000);return;}
  armed=false;$("resetBtn").innerHTML=RESET;F=DEFAULT();demoOff=false;try{localStorage.removeItem(DEMO_KEY)}catch(e){}if(window.CUSTOM_PAGE){try{localStorage.removeItem(CKEY)}catch(e){}cusSeed();if(window.cusReset)cusReset();} // 커스텀 페이지는 처음 설정도 분식 예시로
fill();refresh();};

