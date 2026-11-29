const opt=k=>S[k]!==undefined?S[k]:(k==="scale"?1:CFG.page[k]);
const $=id=>document.getElementById(id);
const fmt=n=>(+n||0).toLocaleString("ko-KR");
let tt; function toast(t,bad){const e=$("toast");e.textContent=t;e.classList.toggle("bad",!!bad);e.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("show"),2400);}

function add(job,amt,silent,kind){
  kind=kind||"c"; amt=Math.round(+amt||0); if(!job||!amt) return;
  if(amt>0&&EX.includes(job)) return toast(`${disp(job)}는 투표 불가 직업`,1);
  if(amt>0&&!JOBS.includes(job)) return toast(`'${job}' 직업을 못 찾았어요`,1);
  const box=kind==="m"?S.meso:S.data;
  box[job]=(box[job]||0)+amt; if(box[job]<=0) delete box[job];
  S.log.push([job,amt,kind]); S.log=S.log.slice(-300); save();
  const idx=ordered().findIndex(x=>x[0]===job); if(idx>=0){page=Math.floor(idx/opt("top")); restartTimer();}
  render(job); if(amt>0) burst(job);
  if(!silent&&amt>0) toast(`${disp(job)} +${kind==="m"?Math.floor(amt/MU):Math.floor(amt/unitOf(job))}표`);
}
let page=0,timer=null;
const cV=j=>Math.floor((S.data[j]||0)/unitOf(j)), mV=j=>MESO?Math.floor((S.meso[j]||0)/MU):0, vOf=j=>cV(j)+mV(j);
const sorted=()=>[...new Set([...Object.keys(S.data),...Object.keys(S.meso)])].filter(j=>!EX.includes(j)&&JOBS.includes(j))
  .map(j=>[j,vOf(j)]).sort((a,b)=>b[1]-a[1]||(S.data[b[0]]||0)-(S.data[a[0]]||0));
// 핀볼(추첨) 입력 형식: 아란*6,에반*4 — 1표 이상, 투표 불가 직업 제외
// 마우스가 판 위에 있는 동안은 순서와 순위 숫자를 고정(누르는 줄이 움직이지 않게). 마우스를 치우면 다시 정렬
let frozen=null;
const ordered=()=>{const a=sorted();if(!frozen)return a;const pos=j=>j in frozen?frozen[j]:1e9;return a.slice().sort((x,y)=>pos(x[0])-pos(y[0]));};
const pinText=()=>sorted().filter(x=>x[1]>0).map(([j,v])=>`${full(j)}*${v}`).join(",");
const rankOf=(arr,i)=>{const v=arr[i][1];let r=i;while(r>0&&arr[r-1][1]===v)r--;return r+1;};
const pages=()=>Math.max(1,Math.ceil(sorted().length/opt("top")))+(banPage()?1:0);
function restartTimer(){clearInterval(timer);timer=setInterval(()=>{if(pages()<2||overBoard)return;
  $("list").classList.add("fade");setTimeout(()=>{page=(page+1)%pages();render();$("list").classList.remove("fade");},350);},Math.max(2,opt("sec"))*1000);}
const HEART='<svg class="lk" width="13" height="13" viewBox="0 0 24 24" fill="#ff6fa3"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.9 1.3 5.3 3.1 1.4-1.8 3.1-3.1 5.3-3.1 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>';
const BAN='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4d5e" stroke-width="2.6"><circle cx="12" cy="12" r="9.5"/><path d="M5.5 5.5l13 13"/></svg>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let picked=null,popI=-1,hovJ=null;

function renderDday(){
  const d=CFG.dday,has=d.on&&d.date; $("dday").classList.toggle("done",S.draw);
  if(S.draw){$("dday").classList.remove("hide","today");const [,m,dd]=has?d.date.split("-").map(Number):[];
    $("ddayD").textContent=has?`${m}/${dd} ${d.label||""}`.trim():"투표 마감";$("ddayN").textContent="집계 완료";return;}
  $("dday").classList.toggle("hide",!has); if(!has) return;
  const [y,m,dd]=d.date.split("-").map(Number),t=new Date();
  const diff=Math.round((Date.UTC(y,m-1,dd)-Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()))/864e5);
  $("ddayN").textContent=diff===0?"D-DAY":diff>0?`D-${diff}`:`D+${-diff}`;
  $("ddayD").textContent=`${m}/${dd} ${d.label||""}`.trim(); $("dday").classList.toggle("today",diff===0);
}
function render(flash){
  const top=opt("top");
  $("wrap").style.transform=`scale(${opt("scale")})`;
  $("board").classList.toggle("drawing",S.draw);
  $("title").textContent=S.draw?"추첨 시작":curTitle(); $("sub").textContent=curSub(); $("sub").classList.toggle("hide",!curSub());
  $("ava").style.backgroundImage=CFG.avatarImg?`url(${CFG.avatarImg})`:""; $("ava").textContent=CFG.avatarImg?"":(CFG.avatarText||"");
  const rrA=S.rr.slice(0,RRN),used=rrA.filter(Boolean).length,nextI=rrA.indexOf(false);
  $("rule").innerHTML=`<span class="pill"><b>${fmt(UNIT)}</b>${esc(CUR)}${MESO?` · <b>${fmt(MU)}억</b> 메소`:""} = 1표</span>`+
    SPG.filter(g=>g.unit!==UNIT).map(g=>`<span class="pill y"><b>${g.jobs.map(disp).join("·<wbr>")}</b> <b>${fmt(g.unit)}</b>${esc(CUR)}</span>`).join("")+
    (rrShow()?`<span class="pill m">리롤 <b>${RRN-used}</b>회 남음</span>`:"");
  const arr=ordered(); if(page>=pages()) page=0;
  const total=Object.entries(S.data).filter(([j])=>!EX.includes(j)).reduce((s,x)=>s+x[1],0);
  const mesoTotal=Object.entries(S.meso).filter(([j])=>!EX.includes(j)).reduce((s,x)=>s+x[1],0);
  const votes=arr.reduce((s,x)=>s+x[1],0), max=arr.length&&arr[0][1]?arr[0][1]:1;
  $("votes").textContent=fmt(votes)+"표";
  const T=curShow("total"), sumRow=(c,k,v,t)=>`<span class="k ${c}">${esc(k)}</span><span class="v ${c}">${fmt(v)}표</span>${T?`<span>${t}</span>`:""}`;
  $("sum").classList.toggle("amt3",T);
  $("sum").innerHTML=!T&&!MESO?`<span>참여 직업</span><span class="v">${arr.filter(x=>x[1]>0).length}개</span>`:sumRow("","후원",arr.reduce((n,x)=>n+cV(x[0]),0),fmt(total)+CUR)+(MESO?sumRow("m","메소",arr.reduce((n,x)=>n+mV(x[0]),0),fmt(mesoTotal)+"억"):"");
  const off=page*top, shown=arr.slice(off,off+top), rows=Math.ceil(top/2), isBan=banPage()&&page===pages()-1;
  $("list").style.setProperty("--rows",rows); $("list").style.height=Math.max(rows*42+(rows-1)*5,banPage()?30+Math.ceil(EX.length/3)*35:0)+"px";
  $("list").classList.toggle("banpage",!!isBan);
  if(isBan) $("list").innerHTML=`<div class="bhead">${BAN} 투표 불가 직업 <small>이 직업들은 투표할 수 없어요</small></div>`+EX.map(j=>`<div class="brow">${BAN}<span>${disp(j)}</span></div>`).join("");
  else $("list").innerHTML=shown.length?shown.map(([j,vt],k)=>{const rk=frozen&&frozenR[j]?frozenR[j]:rankOf(arr,off+k),pct=votes?(vt/votes*100).toFixed(1):"0.0";
    return `<div class="row${rk===1&&vt?" first":""}${j===flash?" flash":""}${j===hovJ?" hv":""}" data-j="${j}"><div class="bar" style="width:${vt/max*100}%"></div>
      <div class="rank">${rk}</div><div class="name">${disp(j)}${LKROW.includes(j)?HEART:""}${isSp(j)?`<span class="x2">${short(unitOf(j))}</span>`:""}</div>
      <div class="val"><span class="c">${fmt(vt)}표</span><span class="hbw"><button class="hb" data-hj="${j}" data-hd="-1" title="1표 빼기">−</button><button class="hb" data-hj="${j}" data-hd="1" title="1표 더하기">+</button></span><span class="p">${pct}%</span></div></div>`;}).join("")
    :`<div class="empty">아직 투표가 없어요<br><b>${fmt(UNIT)}${esc(CUR)}</b>${MESO?` 또는 <b>${fmt(MU)}억 메소</b>`:""} 후원 + 원하는 직업으로 참여!<button class="eAdd" data-open="1" title="편집창 열기 (E)" aria-label="편집창 열기">+</button></div>`;
  const P=pages();
  $("pager").innerHTML=(P>1?Array.from({length:P},(_,i)=>`<i class="${i===page?"on":""}"></i>`).join(""):"")+
    `<span>${isBan?"투표 불가 직업":arr.length?`${rankOf(arr,off)}~${rankOf(arr,Math.min(off+top,arr.length)-1)}위 / ${arr.length}개 직업`:"투표 현황"}</span>`;
  $("rr").style.setProperty("--rrn",RRN);
  const rrGot=S.draw&&nextI>=0?Math.max(0,+S.rrAmt||0):0,rrCost=nextI>=0?Math.max(0,+CFG.reroll.costs[nextI]||0):0;
  $("rr").innerHTML=rrA.map((u,i)=>`<div class="${u?"used":(i===nextI?"next":"")}${i===popI?" pop":""}">${i===nextI&&rrGot?`<i class="fill" style="width:${rrCost?Math.min(100,rrGot/rrCost*100):0}%"></i>`:""}<div class="n">${i+1}회${i===nextI&&rrGot?`<span class="got"> · ${fmt(rrGot)} 모임</span>`:""}</div><div class="a">${fmt(CFG.reroll.costs[i]||0)}${esc(CUR)}</div></div>`).join("");
  $("rrAdd").classList.toggle("on",S.draw&&nextI>=0); $("rrAddV").textContent=fmt(rrGot);
  // 모금 버튼은 지금 모으는 회차 칸 바로 위에
  const rc=nextI>=0&&$("rr").children[nextI]; if(rc){const a=$("rrAdd");a.style.left=rc.offsetLeft+"px";a.style.width=rc.offsetWidth+"px";a.style.top=(rc.offsetTop-30)+"px";}
  $("rr").classList.toggle("click",S.draw);
  $("rrBig").classList.toggle("hide",!(S.draw&&RR)); $("rrLeft").textContent=RRN-used;
  $("rrBox").classList.toggle("hide",!rrShow());
  $("liked").innerHTML=LK.map(j=>`<span>${HEART}${disp(j)}</span>`).join("");
  $("lkBox").classList.toggle("hide",!curShow("liked")||!LK.length);
  $("excl").innerHTML=EX.map(j=>`<span>${BAN}${disp(j)}</span>`).join("");
  $("exBox").classList.toggle("hide",!curShow("banned")||!EX.length);
  $("credit").classList.toggle("hide",!curShow("credit"));
  renderDday();
  // editor
  $("curLbl").textContent=CUR; $("mesoRow").classList.toggle("hide",!MESO); renderAmt();
  $("pinTxt").value=pinText(); $("pinCopy").disabled=!pinText();
  $("undo").disabled=!S.log.length;
  // 직업 버튼: 맨 위에 최근 입력한 직업(최신순, 지금 표가 있는 직업만) → 그 아래 직업군별 전체
  const jb=j=>{const vt=vOf(j);return `<button data-pick="${j}" class="${j===picked?"on":""}">${full(j)}${LK.includes(j)?HEART:""}${isSp(j)?`<span class="u">×${+(unitOf(j)/UNIT).toFixed(1)}</span>`:""}${vt?`<span class="v">${vt}</span>`:""}</button>`};
  const rcJ=[];for(let i=S.log.length-1;i>=0&&rcJ.length<10;i--){const j=S.log[i][0];if(!rcJ.includes(j)&&vOf(j)>0&&JOBS.includes(j)&&!EX.includes(j))rcJ.push(j);}
  $("jg").innerHTML=(rcJ.length?`<div class="g rc">최근 입력</div><div class="chips rc">${rcJ.map(jb).join("")}</div>`:"")+GROUPS.map(([g,l])=>`<div class="g">${g}</div><div class="chips">${l.map(jb).join("")}</div>`).join("");
  $("rrEdBox").classList.toggle("hide",!RR||!S.draw);
  $("pinOpen").classList.toggle("hide",!S.draw);
  $("drawBtn").textContent=S.draw?"추첨 모드 끝내기":"집계 완료 · 추첨 시작"; $("drawBtn").classList.toggle("y",!S.draw); $("drawBtn").classList.toggle("s",S.draw);
  $("drawTip").innerHTML=S.draw?(RR?"추첨 모드예요. 리롤 후원이 오면 <b>판의 리롤 칸</b>을 누르세요. 다시 누르면 취소돼요.":"추첨 모드예요. 판에 <b>집계 완료</b>가 보여요."):
    "투표를 다 받은 뒤 누르세요. 판에 <b>집계 완료</b>가 뜨고"+(RR?", 리롤 칸이 나와요(모든 회차 미사용으로 시작). 리롤은 판의 칸을 눌러 사용 처리해요.":" 투표가 끝났음을 알려요.");
  $("rrEdit").innerHTML=rrA.map((u,i)=>`<button class="btn ${u?"g":"s"}" data-rr="${i}">${i+1}회 ${u?"사용됨":"미사용"}</button>`).join("");
  $("sTop").value=top;$("sSec").value=opt("sec");$("sScale").value=opt("scale");$("sOp").value=curOp();$("sOpV").textContent=curOp()+"%";
  $("sBanBox").classList.toggle("hide",!EX.length);$("sLkBox").classList.toggle("hide",!LK.length);$("sRrBox").classList.toggle("hide",!RR);$("sRrShow").checked=curShow("reroll");$("sLiked").checked=curShow("liked");$("sBanned").checked=curShow("banned");$("sBanPage").checked=curShow("banPage");$("sTotal").checked=curShow("total");$("sCredit").checked=curShow("credit");$("sAbbr").checked=curShow("abbr");$("sFx").checked=curShow("fx");document.querySelectorAll("#sSkin [data-sk]").forEach(b=>{const on=b.dataset.sk===curSkin();b.classList.toggle("on",on);b.setAttribute("aria-checked",on);});
  if(document.activeElement!==$("sTitle"))$("sTitle").value=curTitle();if(document.activeElement!==$("sSub"))$("sSub").value=curSub();
  {const lk=curSkin()!==""&&!evActive();$("sColBox").classList.toggle("hide",lk);$("sGradBox").classList.toggle("hide",lk);$("sGrad").checked=curGrad();$("sColLock").classList.toggle("hide",!lk);const cur=JSON.stringify(S.theme&&S.theme.t?S.theme.t:null);$("sCols").innerHTML=`<button class="sk${cur==="null"?" on":""}" data-col="skin">파일 색</button>`+PRESETS.map(([n,t],i)=>`<button data-col="${i}" title="${n}" class="${JSON.stringify(t)===cur?"on":""}" style="background:linear-gradient(135deg,${t.acc} 50%,${t.bg} 50%)"></button>`).join("");}
  $("evLine").classList.toggle("hide",!evActive());$("evLine").innerHTML=`<span>${EVENT.n} 스킨 적용 중</span><button id="evOff">끄기</button>`;$("list").classList.toggle("flip",pages()>1);
  fitRows(); renderSize(); fitEditor();
}
// 이름이 잘리지 않게: 이름 글자 줄이기 → 이 페이지 표·퍼센트 글자를 조금 줄이기 → 그래도 안 되는 줄만 두 줄
function fitRows(){
  const L=$("list"),rows=[...L.querySelectorAll(".row")],nm=r=>r.querySelector(".name"),cut=r=>{const n=nm(r),g=document.createRange();g.selectNodeContents(n);return g.getBoundingClientRect().width>n.getBoundingClientRect().width-.3;};
  // 줄여 쓰기를 켜면 이름이 짧아진 만큼 글자를 키움(넘치면 한 줄에 맞을 때까지 줄임)
  const FSK={paper:1.22,halloween:1.22,sakura:1.14,newyear:1.06,snow:1.04,night:1.04,summer:1.06},mul=FSK[curSkin()]||1;
  const big=Math.round(20*mul*2)/2, /* 줄여 쓰기와 상관없이 20px에서 시작, 긴 이름만 맞을 때까지 줄어듦 */fit=(r,min)=>{const n=nm(r);n.style.fontSize=big+"px";for(let f=big-.5;cut(r)&&f>=min;f-=.5)n.style.fontSize=f+"px";return !cut(r);};
  L.classList.remove("sm"); L.classList.toggle("ab",curShow("abbr")); rows.forEach(r=>r.classList.remove("two"));
  if(rows.map(r=>fit(r,13)).every(Boolean)) return;
  L.classList.add("sm");
  rows.forEach(r=>{if(!fit(r,11)){r.classList.add("two");fit(r,11);}});
}
// 지금 설정에서 필요한 OBS 소스 크기 (표가 아주 많아져 아래쪽이 두 줄이 되는 경우까지 포함)
function needSize(){
  const v=$("votes"),s=$("sum"),a=v.textContent,h=s.innerHTML,k=opt("scale"),up=n=>Math.ceil(n*k/10-1e-6)*10;
  v.textContent="99,999표"; s.querySelectorAll(".v").forEach(e=>e.textContent="99,999표"); s.querySelectorAll("span:not(.k):not(.v)").forEach(e=>{if(curShow("total"))e.textContent=e.textContent.replace(/[\d,]+/,"99,999,999");});
  const rb=$("rrBox"),rh=RR&&rb.classList.contains("hide"),dd=$("dday"),dh=dd.classList.contains("hide"),dT=[$("ddayD").textContent,$("ddayN").textContent];
  if(rh) rb.classList.remove("hide"); if(dh){dd.classList.remove("hide");$("ddayD").textContent="투표 마감";$("ddayN").textContent="집계 완료";}
  const dw=S.draw; if(dw) $("board").classList.remove("drawing");
  const dmo=[DEMO_EX&&$("exBox"),DEMO_LK&&$("lkBox")].filter(e=>e&&!e.classList.contains("hide")); dmo.forEach(e=>e.classList.add("hide"));
  const H=$("board").offsetHeight; dmo.forEach(e=>e.classList.remove("hide")); if(dw) $("board").classList.add("drawing"); if(rh) rb.classList.add("hide"); if(dh){dd.classList.add("hide");$("ddayD").textContent=dT[0];$("ddayN").textContent=dT[1];}
  v.textContent=a; s.innerHTML=h;
  return {w:up(460),h:up(Math.max(500,H+30))};
}
// 편집창 크기: 기본 1.3배, 판 크기 배율을 올리면 같이 커짐. 창(소스) 안에 맞게 너비·높이를 나눠 잡음
// 넓은 소스(너비 wideW() 이상 = 판 양옆에 편집창이 들어감): 판을 가운데 위에 두고, 편집창은 판 옆에 띄워 머리줄을 끌어서 옮김. 위치는 S.edPos (D56)
const ED_BASE=1.3,ED_W=460,ED_GAP=16;
const wideW=()=>Math.ceil((460*opt("scale")+2*(ED_W+2*ED_GAP))/10)*10;
function fitEditor(){const e=$("editor"),k=Math.max(ED_BASE,ED_BASE*opt("scale"));if(!(innerWidth>40&&innerHeight>40))return; // 창 크기를 아직 모르면 다음 기회에
  const wide=!PREVIEW&&innerWidth>=wideW(),bw=440*opt("scale"),L=wide?Math.floor((innerWidth-bw)/2):0;
  document.body.classList.toggle("wide",wide);document.body.classList.toggle("edMoved",!!S.edMoved);$("wrap").style.marginLeft=wide?L+"px":"";
  e.style.boxSizing="border-box";e.style.transformOrigin="0 0";e.style.right=e.style.bottom="auto";
  if(!wide){e.style.transform=`scale(${k})`;e.style.left=e.style.top="";e.style.width=Math.min(460,(innerWidth-16)/k)+"px";e.style.height=Math.max(120,(innerHeight-16)/k)+"px";e.classList.toggle("stick",(innerHeight-16)/k>=560);return;}
  const kw=Math.min(k,(L-2*ED_GAP)/ED_W);e.style.transform=`scale(${kw})`;e.style.width=ED_W+"px";e.style.height=Math.max(120,(innerHeight-16)/kw)+"px";
  edPlace(S.edPos?S.edPos.x:L+bw+ED_GAP,S.edPos?S.edPos.y:8);e.classList.toggle("stick",(innerHeight-16)/kw>=560);}
// 편집창을 창 안에서만 움직이게
function edPlace(x,y){const e=$("editor"),r=e.getBoundingClientRect(),w=r.width||ED_W,h=r.height||0;
  x=Math.round(Math.min(Math.max(8,x),innerWidth-w-8));y=Math.round(Math.min(Math.max(8,y),Math.max(8,innerHeight-h-8)));e.style.left=x+"px";e.style.top=y+"px";}
// 머리줄(버튼 말고)을 끌면 옮김, 두 번 누르면 처음 자리(판 오른쪽)
(function(){const h=$("ehead");let d=null;
  h.addEventListener("pointerdown",e=>{if(e.button||!document.body.classList.contains("wide")||e.target.closest("button"))return;
    const r=$("editor").getBoundingClientRect();d={dx:e.clientX-r.left,dy:e.clientY-r.top,x:e.clientX,y:e.clientY,mv:false};h.setPointerCapture(e.pointerId);document.body.classList.add("edDrag");e.preventDefault();});
  h.addEventListener("pointermove",e=>{if(!d)return;if(Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y)>3)d.mv=true;if(d.mv)edPlace(e.clientX-d.dx,e.clientY-d.dy);});
  const end=()=>{if(!d)return;const mv=d.mv;d=null;document.body.classList.remove("edDrag");if(!mv)return;
    const e=$("editor");S.edPos={x:parseFloat(e.style.left),y:parseFloat(e.style.top)};S.edMoved=1;document.body.classList.add("edMoved");save();};
  h.addEventListener("pointerup",end);h.addEventListener("pointercancel",end);
  h.addEventListener("dblclick",e=>{if(e.target.closest("button")||!document.body.classList.contains("wide"))return;delete S.edPos;save();fitEditor();});
})();
// 권장 크기: 판이 가운데, 편집창은 옆(너비 wideW, 높이 800 이상이면 입력 묶음이 아래에 붙음)
const recSize=z=>({w:wideW(),h:Math.max(z.h,800)});
function renderSize(){const z=needSize(),r=recSize(z),bad=!PREVIEW&&(innerWidth<z.w||innerHeight<z.h),wide=innerWidth>=wideW();
  $("sizeTip").innerHTML=`OBS 소스 크기 (지금 설정·배율 기준)<br>권장 <b>너비 ${r.w} · 높이 ${r.h}</b> · 판이 가운데, 편집창은 옆에<br>최소 <b>너비 ${z.w} · 높이 ${z.h}</b> · 편집창이 판 위에`+
    (bad?`<br><em>지금은 ${innerWidth}×${innerHeight}라 잘릴 수 있어요</em>`:wide?"<br>지금은 넓은 소스라 편집창을 끌어서 옮길 수 있어요. 머리줄을 두 번 누르면 처음 자리로 가요.":"");}
const need=()=>{if(!picked){toast("먼저 직업을 눌러주세요",1);return false}return true};
document.querySelectorAll(".editor [data-v]").forEach(b=>b.onclick=()=>{if(need())add(picked,+b.dataset.v*unitOf(picked));});
document.querySelectorAll(".editor [data-mv]").forEach(b=>b.onclick=()=>{if(need())add(picked,+b.dataset.mv*MU,false,"m");});
