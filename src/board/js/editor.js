// 금액 입력: −/+ 는 고른 직업의 표 금액(메소는 1표 억) 단위, 꾹 누르면 점점 빨라짐
let kind="c";
const stepOf=()=>kind==="m"?MU:!effMulti()&&effPicked()?unitOf(effPicked()):UNIT;
function renderAmt(){
  {const mm=kind==="m"&&MESO;$("curLbl").textContent=mm?MNM:CUR;$("curLbl").classList.toggle("m",mm);document.querySelectorAll(".editor [data-v]").forEach(b=>b.classList.toggle("y",mm));}
  if(typeof stgCheck==="function")stgCheck();
  $("kindRow").classList.toggle("hide",!MESO); $("kindC").textContent=CUR;$("kindM").textContent=MNM+(MUN?" ("+MUN+")":"");
  document.querySelectorAll("#kindRow button").forEach(b=>b.classList.toggle("on",b.dataset.k===kind));
  $("addCustom").textContent=kind==="m"?MNM+" 추가":"금액 추가"; $("addCustom").classList.toggle("y",kind==="m");
  {const tip=`− + 한 번에 ${fmt(stepOf())}${kind==="m"?MUN+" "+MNM:CUR}${!effMulti()&&effPicked()?` (${full(effPicked())} 1표)`:""} · 꾹 누르면 빨라져요`;$("amtTip").textContent=tip;$("amt").title=tip;$("amt").placeholder=`− + 한 번에 ${fmt(stepOf())}${kind==="m"?MUN:CUR} · 꾹 누르면 빨라져요`;} // 안내는 금액 칸 안(칸이 비어 있을 때)에
  // −표 줄: 고른 직업(1표 금액). 원/메소 선택을 따라 그 표에서 뺌
  const m=kind==="m"&&MESO,T=targets();$("pk").className="pk"+(T.length?"":" none");
  $("pk").innerHTML=effMulti()?(msel.size?`<b>${msel.size}개 ${WD}</b>(각 1표씩)`:`${WD}을 먼저 골라요`):effPicked()?`<b>${esc(full(effPicked()))}</b>(1표 ${m?fmt(MU)+esc(MUN)+" "+esc(MNM):fmt(unitOf(effPicked()))+esc(CUR)})`:`${WD}을 먼저 골라요`;
  const pkv=vOf(PICK),pm=!effMulti()&&effPicked()&&effPicked()!==PICK&&pkv>0;$("pkMove").classList.toggle("hide",!pm);if(pm)$("pkLeft").textContent=fmt(pkv)+"표";
  document.querySelectorAll(".editor [data-dv]").forEach(b=>{b.disabled=!T.some(j=>m?S.meso[j]:S.data[j]);});
}
function bump(dir,n){const u=stepOf(),v=+$("amt").value||0,k=dir>0?Math.floor(v/u)+n:Math.ceil(v/u)-n; $("amt").value=Math.max(0,k*u)||"";}
let holdT=null;const holdEnd=()=>{clearTimeout(holdT);holdT=null;};
function holdStart(dir){holdEnd();let i=0;const tick=()=>{bump(dir,i<8?1:i<20?5:10);holdT=setTimeout(tick,i++?120:400);};tick();}
[["amtDec",-1],["amtInc",1]].forEach(([id,dir])=>{const b=$(id);
  b.onpointerdown=e=>{if(e.button)return;e.preventDefault();holdStart(dir);};
  b.onpointerup=b.onpointerleave=b.onpointercancel=holdEnd; b.oncontextmenu=e=>e.preventDefault();
  b.onclick=e=>{if(!e.detail)bump(dir,1);};});
window.addEventListener("pointerup",holdEnd);window.addEventListener("blur",holdEnd);
$("kindRow").onclick=e=>{const b=e.target.closest("[data-k]");if(!b||b.dataset.k===kind)return;kind=b.dataset.k;$("amt").value="";renderAmt();};
$("addCustom").onclick=()=>{if(!need())return;const a=$("amt").value;addMany(targets(),()=>a,kind);$("amt").value="";};
$("amt").onkeydown=e=>{if(e.key==="Enter")$("addCustom").click();};
$("jg").onclick=e=>{const was=ract;ract=false;const sb=e.target.closest("[data-sel]");if(sb){const k=sb.dataset.sel;
    if(k==="multi"){if(allLock){allLock=false;msel=new Set();}else{multi=!multi;if(multi){msel=new Set(picked&&picked!==PICK?[picked]:[]);picked=null;}else{picked=msel.size===1?[...msel][0]:null;msel=new Set();}}}
    else if(k==="all"){multi=true;allLock=true;picked=null;msel=new Set(GROUPS.flatMap(g=>g[1]));}
    else{multi=false;allLock=false;picked=null;msel=new Set();} // 선택 해제하면 여러 개 고르기도 해제
    render();return;}
  const b=e.target.closest("[data-pick]");if(!b)return;const j=b.dataset.pick;
  if(was&&selOn(j)){render();return;} // 최근 입력 쪽이 대상이었다면, 이미 골라 둔 칩을 누르는 건 다시 대상으로 돌아오는 것
  if(multi){if(j===PICK){toast("스트리머 픽은 여러 개 고르기에서 빼요",1);return;}allLock=false;msel.has(j)?msel.delete(j):msel.add(j);render();return;}
  picked=picked===j?null:j;render();}; // 고른 직업을 한 번 더 누르면 선택 해제
$("rcBox").onclick=e=>{const b=e.target.closest("[data-rpick]");if(!b)return;const j=b.dataset.rpick,ri=+b.dataset.ri;if(rpickedI===ri&&!ract){ract=true;render();return;} // 이미 골라 둔 칩이 대상이 아니면 다시 대상으로
  if(rpickedI===ri){rpicked=null;rpickedI=-1;}else{rpicked=j;rpickedI=ri;}ract=!!rpicked;render();}; // 최근 입력: 한 개만, 아래 선택과 따로
// 스트리머 픽 표를 고른 직업에 넣기: 원 표부터, 모자라면 메소 표에서. 기록 [직업,표,"x",원 표,메소 표]로 되돌릴 수 있음
const pickMove=(j,a,b)=>{const put=(box,k,v)=>{box[k]=(box[k]||0)+v;if(box[k]<=0)delete box[k];};
  put(S.data,PICK,-a*UNIT);put(S.data,j,a*unitOf(j));put(S.meso,PICK,-b*MU);put(S.meso,j,b*MU);};
document.querySelectorAll("#pkMove [data-pm]").forEach(b=>b.onclick=()=>{const j=effPicked();if(!j||j===PICK)return;const left=vOf(PICK);if(!left)return;
  const n=b.dataset.pm==="all"?left:Math.min(+b.dataset.pm,left),ca=cV(PICK),a=Math.min(n,ca),m=n-a;
  redoStack=[];pickMove(j,a,m);S.log.push([j,n,"x",a,m,Date.now()]);S.log=S.log.slice(-300);save();render(j);burst(j,n);toast(`${full(j)}에 스트리머 픽 ${n}표를 넣었어요`);});
// 고른 직업에서 빼기: −1·−5·−10표. 원/메소 선택을 따라 그 표에서 뺌(메소는 1표 억). 0표 아래로는 안 내려감
document.querySelectorAll(".editor [data-dv]").forEach(b=>b.onclick=()=>{if(!need())return;stg[kind==="m"&&MESO?"m":"c"]-=+b.dataset.dv;stgRender();});
$("rrEdit").onclick=e=>{const b=e.target.closest("[data-rr]");if(!b)return;const i=+b.dataset.rr;S.rr[i]=!S.rr[i];
  if(S.rr[i])toast(`리롤 ${i+1}회 사용!`);save();render();};
$("rr").onclick=e=>{if(!S.draw)return;const c=e.target.closest(".rr>div");if(!c)return;const i=[...$("rr").children].indexOf(c);if(i<0)return;
  S.rr[i]=!S.rr[i];toast(S.rr[i]?`리롤 ${i+1}회 사용!`:`리롤 ${i+1}회 취소`);save();popI=S.rr[i]?i:-1;render();popI=-1;};
$("drawBtn").onclick=e=>{S.draw=!S.draw;e.target.blur();if(S.draw){S.rr=[false,false,false];S.rrAmt=0;rrTmBegin();document.body.classList.remove("edit");toast("집계 완료 · 추첨 시작!");}else{S.rr=[false,false,false];S.rrAmt=0;S.rrT=null;if(Array.isArray(S.chzQ))S.chzQ=S.chzQ.filter(x=>x.kind!=="rr");}save();render();chzDraw();if(S.draw)pinShow();else pinHide();};
// 투표 중: 줄의 −/+ 로 1표(그 직업의 표 금액)
$("list").onclick=e=>{if(e.target.closest("[data-open]")){document.body.classList.add("edit");fitEditor();return;}const b=e.target.closest("[data-hj]");if(!b){if(e.target.closest("button,.hbw"))return;const r=e.target.closest(".row[data-j]");if(r){msgJ=r.dataset.j;msgDraw();}else goPage(1);return;}if(S.draw)return;const j=b.dataset.hj,d=+b.dataset.hd;
  if(!frozen)freezeOrder(); // 고정이 안 걸려 있어도 누르는 순간 순서를 잡아 두어 판이 튀지 않게
  noFx=true;try{if(d>0)add(j,unitOf(j));else{if(!(S.data[j]>0))return toast(`${disp(j)}는 뺄 ${CUR} 표가 없어요`,1);add(j,-Math.min(unitOf(j),S.data[j]),true);toast(`${disp(j)} −1표`);}}finally{noFx=false;}
  countPop(j,d>0?1:-1);};
// 마우스가 판 위에 있으면 페이지 넘김을 멈춤(누르려는 줄이 넘어가지 않게)
let overBoard=false,frozenR={};
// 마우스가 올라간 줄을 기억해 다시 그려도 −/+ 가 바로 보이게(연달아 눌러도 놓치지 않게)
const setHov=j=>{if(j===hovJ)return;hovJ=j;document.querySelectorAll("#list .row").forEach(r=>r.classList.toggle("hv",r.dataset.j===j));};
$("list").addEventListener("mouseover",e=>{const r=e.target.closest(".row");if(r)setHov(r.dataset.j);});
$("list").addEventListener("mouseleave",()=>setHov(null));
function freezeOrder(){overBoard=true;const a=sorted();frozen={};frozenR={};a.forEach((x,i)=>{frozen[x[0]]=i;frozenR[x[0]]=rankOf(a,i);});}
let mouseIn=false;
$("board").addEventListener("mouseenter",()=>{mouseIn=true;freezeOrder();});
// 판에서 −/+ 를 눌렀을 때: 그 칸 글씨는 사라지고 가운데 "직업 표수 (이번 입력 합계)"만 크게. 입력이 멈출 때까지(마우스가 판을 벗어나도 1초) 유지 (D63)
let cpT=null,cpJ=null,cpD=0;
function popClear(){document.querySelectorAll("#list .row.cp").forEach(r=>r.classList.remove("cp"));document.querySelectorAll("#board .cpop").forEach(e=>e.remove());}
function unfreeze(){overBoard=false;frozen=null;frozenR={};render();restartTimer();}
// 입력이 멈추고 1.3초 뒤 큰 글씨가 사라지면서 순위·순서가 바뀜(마우스가 판 위에 있어도). 칸을 바꿔 누르는 중(keep)에는 순서를 그대로 둠
function popEnd(keep){clearTimeout(cpT);cpJ=null;cpInp=null;cpD=0;popClear();if(!keep&&frozen){unfreeze();overBoard=mouseIn;}}
function popHold(ms){clearTimeout(cpT);cpT=setTimeout(popEnd,ms);}
// 판을 다시 그려도(마우스가 판을 벗어날 때 등) 입력 중인 칸의 연출을 다시 붙임
function popDraw(){if(cpJ===null)return;const j=cpJ,row=[...document.querySelectorAll("#list .row")].find(r=>r.dataset.j===j);if(!row)return;
  popClear();
  const e=document.createElement("div");e.className="cpop";e.innerHTML=`<span><b>${esc(disp(j))}</b> ${fmt(vOf(j))}표 <small>(${cpD<0?"−":"+"}${Math.abs(cpD)})</small></span>`;row.classList.add("cp");
  // 글씨는 판 위에 따로 띄워서(후원 효과보다 위) 효과가 글씨 뒤로 가게 함. 오른쪽 −/+ 버튼 자리 56px은 비움
  const bd=$("board"),sc=opt("scale")||1,r=row.getBoundingClientRect(),b=bd.getBoundingClientRect();
  e.style.cssText=`left:${(r.left-b.left)/sc-bd.clientLeft}px;top:${(r.top-b.top)/sc-bd.clientTop}px;width:${r.width/sc-56}px;height:${r.height/sc}px`;bd.appendChild(e);
  for(let f=30;f>=14&&e.firstChild.offsetWidth>r.width/sc-72;f-=1)e.style.fontSize=f+"px";}
function countPop(j,d){if(cpJ!==j){const k=cpInp;popEnd(true);cpInp=k;cpJ=j;}cpD+=d;popDraw();popHold(1300);} // 입력이 1.3초 멈추면 끝난 것으로 보고 원래대로
$("board").addEventListener("mouseleave",()=>{mouseIn=false;
  if(cpJ!==null)return; // 입력 중이면 큰 글씨가 끝날 때(popEnd) 순위가 바뀜 - 벗어나는 것만으로는 아무 일도 없음
  unfreeze();});
// 판을 클릭하거나 휠을 굴리면 바로 다음(이전) 페이지. 마우스가 판 위에 있는 동안은 자동 넘김이 멈춰 있음
function goPage(d,to){const P=pages();if(P<2)return;page=to!==undefined?to:(page+d+P)%P;render();restartTimer();}
$("pager").onclick=e=>{const dots=[...$("pager").querySelectorAll("i")],i=dots.indexOf(e.target.closest("i"));goPage(1,i>=0?i:undefined);};
let wheelT=0;
$("board").addEventListener("wheel",e=>{if(e.target.closest("#msgPop")||pages()<2||!$("pinPop").classList.contains("hide")||!$("updPop").classList.contains("hide")||!e.deltaY)return;e.preventDefault();
  const now=Date.now();if(now-wheelT<300)return;wheelT=now;goPage(e.deltaY>0?1:-1);},{passive:false});
// 리롤 모금 한 번에 더하는 금액 = 보통의 최소 후원 단위 (원·치즈 1천, 별풍선 10개, 그 밖은 1표 금액)
const RR_STEP=CUR==="별풍선"?10:(CUR==="원"||CUR==="치즈")?1000:UNIT;
// 추첨 모드: 리롤 금액 모으기. 다음 회차 금액이 차면 자동으로 사용 처리(남는 금액은 다음 회차로)
function rrBump(dir,n){const nextI=S.rr.slice(0,RRN).indexOf(false);if(!S.draw||nextI<0)return false;
  S.rrAmt=Math.max(0,(+S.rrAmt||0)+dir*n*RR_STEP);const cost=+CFG.reroll.costs[nextI]||0;let done=-1;
  if(dir>0&&cost>0&&S.rrAmt>=cost){S.rr[nextI]=true;S.rrAmt-=cost;done=nextI;if(S.rr.slice(0,RRN).indexOf(false)<0)S.rrAmt=0;toast(`리롤 ${nextI+1}회 금액 다 모였어요! 사용 처리`);}
  save();popI=done;render();popI=-1;return done<0;}
let rrHold=null;const rrHoldEnd=()=>{clearTimeout(rrHold);rrHold=null;};
document.querySelectorAll("[data-ra]").forEach(b=>{const dir=+b.dataset.ra;
  b.onpointerdown=e=>{if(e.button)return;e.preventDefault();rrHoldEnd();let i=0;const tick=()=>{if(!rrBump(dir,i<8?1:i<20?5:10))return;rrHold=setTimeout(tick,i++?120:400);};tick();};
  b.onpointerup=b.onpointerleave=b.onpointercancel=rrHoldEnd;b.oncontextmenu=e=>e.preventDefault();});
window.addEventListener("pointerup",rrHoldEnd);
// 되돌리기·다시 입력(D65): 한 번에 한 "입력" 단위. 여러 개 고르기로 넣은 묶음, 같은 연출 칩에 합쳐진 입력(입력 번호)은 모두 한꺼번에. 취소하면 취소된 직업을 모두 알려 줌
let redoStack=[]; // 취소한 입력들(최근 것이 뒤). 새 입력이 들어오면 비움. 저장하지 않음(새로 고치면 사라짐)
const applyEntry=(l,sign)=>{ghAdj(l,sign);optAdj(l,sign);if(l[2]==="x"){pickMove(l[0],sign*l[3],sign*l[4]);}else{const box=l[2]==="m"?S.meso:S.data;box[l[0]]=(box[l[0]]||0)+sign*l[1];if(box[l[0]]<=0)delete box[l[0]];}};
function entrySummary(es,sign,compact){const m=new Map();es.forEach(l=>{if(l[2]==="x")return;const k=l[0]+"|"+l[2],v=(l[2]==="m"?l[1]/MU:l[1]/unitOf(l[0]))*sign;m.set(k,(m.get(k)||0)+v);});
  const parts=[...m].map(([k,v])=>{const[j,kd]=k.split("|");const n=Math.abs(v);return `${compact&&j===PICK?"픽":compact?disp(j):full(j)} ${v>0?"+":"−"}${n>=1?Math.round(n):+n.toFixed(1)}${kd==="m"?MUN:"표"}`;});
  if(compact&&parts.length>1)return `${parts.length}개 ${WD}`;
  return parts.length>3?parts.slice(0,3).join(", ")+` … 외 ${parts.length-3}개`:parts.join(", ")||"스트리머 픽 이동";}
$("undo").onclick=()=>{const l0=S.log[S.log.length-1];if(!l0)return;const g=typeof l0[5]==="string"?l0[5]:null,id=!g&&l0[6]?l0[6]:null,es=[];
  if(g){while(S.log.length&&S.log[S.log.length-1][5]===g)es.push(S.log.pop());}
  else if(id){for(let i=S.log.length-1;i>=0;i--)if(S.log[i][6]===id&&typeof S.log[i][5]!=="string")es.push(...S.log.splice(i,1));}
  else es.push(S.log.pop());
  es.forEach(l=>applyEntry(l,-1));es.reverse();redoStack.push(es);save();render();
  toast("취소: "+entrySummary(es,-1));};
// 다시 입력 칩: 칩을 누르면 그 입력만 다시 들어가고, 오른쪽 "확인"은 되돌리기를 확정하는 뜻(쌓인 칩 창만 닫힘)
$("redoBar").onclick=e=>{const b=e.target.closest("[data-rd]"),ok=e.target.closest("#redoOk");
  if(ok){redoStack=[];render();return;}
  if(!b)return;const es=redoStack.splice(+b.dataset.rd,1)[0];if(!es)return;
  es.forEach(l=>{applyEntry(l,1);S.log.push(l);});S.log=S.log.slice(-300);save();render();toast("다시 입력: "+entrySummary(es,1));};
const ICO=p=>`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const PIN_COPY=ICO('<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5V4.5A1.5 1.5 0 0 1 4.5 3H13.5A1.5 1.5 0 0 1 15 4.5V5"/>')+"복사하기";
const PIN_OK=ICO('<path d="M4 12.5l5.5 5.5L20 7"/>')+"복사됨";
$("pinCopy").innerHTML=PIN_COPY;
$("amtClr").innerHTML=ICO('<path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2L3.5 8.300"/><path d="M3.5 3.5v4.800h4.800"/>').replace('width="14" height="14"','width="16" height="16"');
$("amtClr").onclick=()=>{$("amt").value="";};
let pt;const pinMsg=h=>{$("pinCopy").innerHTML=h;clearTimeout(pt);pt=setTimeout(()=>$("pinCopy").innerHTML=PIN_COPY,2400);};
$("pinTxt").onfocus=e=>e.target.select();
const pinNote=(h,bad)=>{$("pinMsg").innerHTML=h;$("pinMsg").classList.toggle("bad",!!bad);};
// 누른 순간(같은 클릭 안)에 복사해야 OBS·브라우저가 막지 않음
async function pinCopy(){const t=pinText(),i=$("pinTxt");i.value=t;
  if(!t){pinNote(`1표 이상 받은 ${WD}이 없어 복사할 내용이 없어요.`,1);return;}
  i.focus();i.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}
  if(!ok){try{await navigator.clipboard.writeText(t);ok=true}catch(e){}}
  if(ok){i.blur();pinMsg(PIN_OK);pinNote("추첨(핀볼)용 텍스트가 복사되었습니다.<br>핀볼 사이트에 붙여넣기(Ctrl+V) 해주세요.");}
  else{i.focus();i.select();pinMsg("Ctrl+C 누르기");pinNote("자동 복사가 안 됐어요. 글자가 선택된 상태에서 Ctrl+C를 눌러 주세요.",1);}}
let pt2;const pinMsg2=h=>{$("pinCopy2").innerHTML=h;clearTimeout(pt2);pt2=setTimeout(()=>$("pinCopy2").innerHTML=PIN_COPY,2400);};
async function pinCopy2(){const t=pinMsgText(),i=$("pinTxt2");i.value=t;
  if(!t){pinNote("후원 글로 만들 표가 없어요.",1);return;}
  i.focus();i.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}
  if(!ok){try{await navigator.clipboard.writeText(t);ok=true}catch(e){}}
  if(ok){i.blur();pinMsg2(PIN_OK);pinNote("후원 글을 공 1개씩 담은 텍스트가 복사되었습니다.<br>핀볼 사이트에 붙여넣기(Ctrl+V) 해주세요.");}
  else{i.focus();i.select();pinMsg2("Ctrl+C 누르기");pinNote("자동 복사가 안 됐어요. 글자가 선택된 상태에서 Ctrl+C를 눌러 주세요.",1);}}
$("pinCopy2").innerHTML=PIN_COPY;$("pinCopy2").onclick=pinCopy2;$("pinTxt2").onfocus=e=>e.target.select();
const pinShow=()=>{$("pinPop").classList.remove("hide");pinCopy();const a=pinMsgAny();$("pinBox2").classList.toggle("hide",!a);$("pinTxt2").value=a?pinMsgText():"";rrTmDraw();};
const pinHide=()=>{$("pinPop").classList.add("hide");rrTmDraw();};
$("pinCopy").onclick=pinCopy;$("pinClose").onclick=pinHide;$("pinOpen").onclick=()=>{document.body.classList.remove("edit");pinShow();};
$("pinPop").onclick=e=>{if(e.target===$("pinPop"))pinHide();};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("pinPop").classList.contains("hide"))pinHide();if(e.key==="Escape"&&!$("impPop").classList.contains("hide"))impHide();});
// 표 수 불러오기(핀볼 형식의 반대 방향): "아란*6,에반*4"를 읽어 직업별 표로 더함. 직업 이름은 전체 이름·줄임말 모두 읽음. 한 번에 넣은 것은 한 묶음이라 취소 한 번으로 되돌아감
const impNote=(h,bad)=>{$("impMsg").innerHTML=h;$("impMsg").classList.toggle("bad",!!bad);};
const impShow=()=>{$("editor").scrollTop=0;$("impPop").classList.remove("hide");impNote(`핀볼 형식(예: ${EXA()})을 붙여넣으면 ${WD}별 표를 지금 표에 더해 줘요.`);$("impTxt").focus();};
const impHide=()=>{$("impPop").classList.add("hide");document.body.classList.add("edit");fitEditor();};
// 핀볼 형식 글 → {list:[[직업,표],…], bad:[못 읽은 조각]} (설정 페이지의 시작 표도 이걸 불러 씀)
function impParse(text){
  const toks=String(text||"").split(/[,，;\r\n]+/).map(x=>x.trim()).filter(Boolean),al=chzAl(),cnt={},bad=[];
  toks.forEach(t=>{const m=/^(.+?)\s*[*×xX:]\s*(\d+)$/.exec(t);if(!m||!+m[2]){bad.push(t);return;}
    const n=chzNz(m[1]),js=[...new Set(al.filter(([a])=>a===n).map(x=>x[1]))];
    if(js.length!==1){bad.push(t);return;}cnt[js[0]]=(cnt[js[0]]||0)+(+m[2]);});
  return {list:Object.entries(cnt),bad};
}
function impRun(){
  if(!$("impTxt").value.trim()){impNote("붙여넣은 내용이 없어요.",1);return;}
  const {list,bad}=impParse($("impTxt").value);
  if(!list.length){impNote(`읽을 수 있는 ${WD}이 없어요. 형식: ${EXA()}${bad.length?`<br>못 읽은 것: ${esc(bad.join(", "))}`:""}`,1);return;}
  addGrp=list.length>1?"g"+Date.now():null;list.forEach(([j,v])=>add(j,v*unitOf(j),true));addGrp=null;
  const tot=list.reduce((a,[,v])=>a+v,0);toast(`${list.length}개 ${WD} ${tot}표를 불러왔어요`);
  if(bad.length){$("impTxt").value=bad.join(",");impNote(`${list.length}개 ${WD} ${tot}표를 더했어요.<br>못 읽은 것(투표 불가·이름 오류): ${esc(bad.join(", "))}`,1);}
  else{$("impTxt").value="";impHide();}
}
$("impOpen").onclick=impShow;$("impClose").onclick=impHide;$("impGo").onclick=impRun;$("impPop").onclick=e=>{if(e.target===$("impPop"))impHide();};
$("impTxt").onkeydown=e=>e.stopPropagation();
let armed=false;
$("reset").onclick=()=>{if(!armed){armed=true;$("reset").textContent="한 번 더 누르면 초기화";setTimeout(()=>{armed=false;$("reset").textContent="투표 전체 초기화"},3000);return;}
  redoStack=[];S.data={};S.meso={};S.gh=null;S.msg={};S.log=[];S.chzQ=[];chzRecent.length=0;S.rr=[false,false,false];S.rrAmt=0;S.draw=false;armed=false;$("reset").textContent="투표 전체 초기화";save();render();chzDraw();};
["sTop","sSec","sScale"].forEach(id=>$(id).onchange=()=>{
  S.top=Math.max(2,Math.round(+$("sTop").value/2)*2||10);S.sec=Math.max(2,+$("sSec").value||6);S.scale=Math.min(2.5,Math.max(.5,+$("sScale").value||1));
  page=0;restartTimer();save();render();});
$("sOnly").onchange=()=>{S.only=$("sOnly").checked;page=0;restartTimer();save();render();};
// 크기 배율 −/+ (0.1씩). 바뀌면 OBS 소스 크기를 다시 맞추라고 알림
const scaleTo=v=>{v=Math.round(Math.min(2.5,Math.max(.5,v))*10)/10;if(v===opt("scale"))return;S.scale=v;save();render();
  const r=recSize(needSize());toast(`판 크기 ${v}배 · OBS 소스 크기를 너비 ${r.w} · 높이 ${r.h}에 맞춰 주세요`);};
$("scDec").onclick=()=>scaleTo(opt("scale")-.1);$("scInc").onclick=()=>scaleTo(opt("scale")+.1);
$("sScale").addEventListener("change",()=>{const r=recSize(needSize());toast(`판 크기 ${opt("scale")}배 · OBS 소스 크기를 너비 ${r.w} · 높이 ${r.h}에 맞춰 주세요`);});
// 움직이는 동안만 편집창을 비치게 해서 판이 보이게
let opT;$("sOp").oninput=e=>{const v=+e.target.value;S.op={v,base:OP};setOp(v);$("sOpV").textContent=v+"%";save();
  if(document.body.classList.contains("wide"))return;$("editor").classList.add("peek");clearTimeout(opT);opT=setTimeout(()=>$("editor").classList.remove("peek"),900);};
$("sOp").onchange=e=>e.target.blur();
$("sRowOp").oninput=e=>{const v=+e.target.value;S.rowOp={v,base:ROWOP};setRowOp(v);$("sRowOpV").textContent=v+"%";save();
  if(document.body.classList.contains("wide"))return;$("editor").classList.add("peek");clearTimeout(opT);opT=setTimeout(()=>$("editor").classList.remove("peek"),900);};
$("sRowOp").onchange=e=>e.target.blur();
$("sTxtBg").oninput=e=>{const v=+e.target.value;S.txtBg={v,base:TXB};setTxtBg(v);$("sTxtBgV").textContent=v+"%";save();
  if(document.body.classList.contains("wide"))return;$("editor").classList.add("peek");clearTimeout(opT);opT=setTimeout(()=>$("editor").classList.remove("peek"),900);};
$("sTxtBg").onchange=e=>e.target.blur();
document.querySelectorAll("#sAbbrSeg [data-ab]").forEach(b=>b.onclick=()=>{S.show.abbr={v:b.dataset.ab==="1",base:!!CFG.show.abbr};page=0;restartTimer();save();render();});
[["sBanned","banned"],["sBanPage","banPage"],["sLiked","liked"],["sRrShow","reroll"],["sTotal","total"],["sCredit","credit"],["sFx","fx"]].forEach(([id,k])=>$(id).onchange=e=>{S.show[k]={v:e.target.checked,base:!!CFG.show[k]};e.target.blur();page=0;restartTimer();save();if(k==="fx")applySkin();render();});
$("sSkin").innerHTML=Object.entries(SKINS).filter(([k,v])=>!v.hide||k===curSkin()).map(([k,v])=>`<button type="button" role="radio" data-sk="${k}"><i style="background:${(v.t||CFG.theme||{}).acc||"#ff8a1f"}"></i><span>${v.n}</span></button>`).join("");
$("sGradBox").onclick=e=>{const b=e.target.closest("[data-gr]");if(!b)return;S.grad={v:b.dataset.gr==="1",base:GRAD};b.blur();setGrad();save();render();};
$("sSkin").onclick=e=>{const b=e.target.closest("[data-sk]");if(!b)return;S.skin={v:b.dataset.sk,base:CFG.skin||""};delete S.theme;b.blur();$("evTip").classList.add("hide");applySkin();save();render();};
$("sCols").onclick=e=>{const b=e.target.closest("[data-col]");if(!b)return;const c=b.dataset.col;
  if(c==="skin")delete S.theme;else S.theme={t:{...PRESETS[+c][1]},base:themeBase()};applySkin();save();render();};
$("evLine").onclick=e=>{if(!e.target.closest("#evOff"))return;showTab("look");$("evTip").classList.remove("hide");const s=$("sSkin");s.scrollIntoView({block:"nearest"});s.classList.add("blink");setTimeout(()=>s.classList.remove("blink"),1400);};
[["sTitle","title"],["sSub","sub"]].forEach(([id,k])=>{$(id).oninput=e=>{S[k]={v:e.target.value,base:CFG[k]};render();clearTimeout(window.__tSave);window.__tSave=setTimeout(save,400);};$(id).onkeydown=e=>{if(e.key==="Enter")e.target.blur();};});
// 편집창 탭: 열 때마다 후원 입력부터
// 새로 생긴 탭(화면·꾸미기)에는 한 번 열어 볼 때까지 NEW 표시
const NEW_TABS=["view","look","set"];
function markNewTabs(){const seen=S.tabSeen||{};document.querySelectorAll("#etabs button").forEach(b=>{const on=NEW_TABS.includes(b.dataset.tab)&&!seen[b.dataset.tab];let n=b.querySelector(".nw");if(on&&!n){n=document.createElement("span");n.className="nw";n.textContent="NEW";b.appendChild(n);}if(!on&&n)n.remove();});}
function showTab(t){if(NEW_TABS.includes(t)&&!(S.tabSeen&&S.tabSeen[t])){S.tabSeen={...(S.tabSeen||{}),[t]:1};save();}markNewTabs();document.querySelectorAll("#etabs button").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));document.querySelectorAll(".editor .tab").forEach(d=>d.classList.toggle("hide",d.dataset.tab!==t));$("editor").scrollTop=0;}
$("etabs").onclick=e=>{const b=e.target.closest("[data-tab]");if(b)showTab(b.dataset.tab);};
markNewTabs();
const toggle=()=>{if(document.body.classList.toggle("edit"))showTab(chzTab());fitEditor();};
$("gear").onclick=toggle;$("closeEd").onclick=toggle;
$("bReload").onclick=()=>$("reload").onclick();$("edReload").onclick=()=>$("reload").onclick();
// 판 새로 고침: 덮어쓴 설정 파일을 다시 읽음(표는 OBS 안에 저장돼 그대로)
$("reload").onclick=()=>{save();try{sessionStorage.setItem("mjrb.reloaded","1")}catch(e){}(typeof HOST!=="undefined"?HOST:window).location.reload();};
let RELOADED=false;try{if(sessionStorage.getItem("mjrb.reloaded")){sessionStorage.removeItem("mjrb.reloaded");RELOADED=true;setTimeout(()=>{if(RELOADED){RELOADED=false;toast("소스 새로 고침을 완료했어요 · 업데이트는 인터넷이 안 돼서 확인하지 못했어요");}},3000);}}catch(e){}
document.addEventListener("keydown",e=>{if(/^(e|E|ㄷ)$/.test(e.key)&&!/INPUT|SELECT/.test(document.activeElement.tagName))toggle();});
if(PREVIEW&&CFG._demo){const d=(CUSTOM?JOBS.map((j,i)=>[j,JOBS.length-i]):[["아란",6],["에반",4],["엔젤릭버스터",3],["카데나",3],["아델",2],["아크메이지(썬,콜)",2],["칼리",1]]).filter(([j])=>JOBS.includes(j)&&!EX.includes(j));
  d.forEach(([j,v])=>S.data[j]=v*unitOf(j)); if(MESO&&d[1])S.meso[d[1][0]]=2*MU; }
// 설정의 시작 표(init.text, 핀볼 형식): 판이 처음 열릴 때 한 번만 더함(init.id가 같으면 다시 안 더함). 설정 페이지 미리보기는 저장하지 않으니 예시 표 대신 이걸 보여 줌
if(CFG.init&&CFG.init.text&&!SIM&&(PREVIEW||S.initId!==CFG.init.id)){const r=impParse(CFG.init.text);
  if(r.list.length){if(PREVIEW){S.data={};S.meso={};}const g=r.list.length>1?"g"+Date.now():undefined;
    r.list.forEach(([j,v])=>{const a=v*unitOf(j);S.data[j]=(S.data[j]||0)+a;if(!PREVIEW)S.log.push([j,a,"c",Date.now(),undefined,g]);});
    if(!PREVIEW){S.log=S.log.slice(-300);S.initId=CFG.init.id;save();}}}
render();restartTimer();setInterval(renderDday,60000);
if(!PREVIEW&&evActive()&&S.evSeen!==EVENT.id){S.evSeen=EVENT.id;save();setTimeout(()=>toast("크리스마스 이벤트 스킨 · 편집창 꾸미기에서 끌 수 있어요"),1200);}
