const opt=k=>S[k]!==undefined?S[k]:(k==="scale"?1:CFG.page[k]);
const $=id=>document.getElementById(id);
const fmt=n=>(+n||0).toLocaleString("ko-KR");
let tt; function toast(t,bad){const e=$("toast");e.textContent=t;e.classList.toggle("bad",!!bad);e.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("show"),2400);}

let addSrc=null; // 자동 후원이 넣는 표에 붙는 출처({n:닉네임,p:플랫폼}). 입력 기록에 남겨 자동 탭에서 그 후원만 되돌림
function add(job,amt,silent,kind){
  kind=kind||"c"; amt=Math.round(+amt||0); if(!job||!amt) return;
  if(amt>0&&EX.includes(job)) return toast(`${disp(job)}는 투표 불가 직업`,1);
  if(amt>0&&!JOBS.includes(job)&&job!==PICK) return toast(`'${job}' 직업을 못 찾았어요`,1);
  const box=kind==="m"?S.meso:S.data;
  box[job]=(box[job]||0)+amt; if(box[job]<=0) delete box[job];
  S.log.push([job,amt,kind,Date.now(),addSrc,addGrp||undefined]); S.log=S.log.slice(-300); save();
  const idx=ordered().findIndex(x=>x[0]===job); if(idx>=0){page=Math.floor(idx/opt("top")); restartTimer();}
  render(job); if(amt>0&&job!==PICK) burst(job);
  if(!silent&&amt>0) toast(`${disp(job)} +${kind==="m"?Math.floor(amt/MU):Math.floor(amt/unitOf(job))}표`);
}
// 편집창 "최근 입력": 입력 기록(S.log)에서 바로 계산. 지금 득표수가 아니라 그때 넣은 표만, 같은 직업을 RC_GAP 안에 연달아 누른 건 한 칸으로 합침(타이머·별도 저장 없음)
const RC_GAP=4000;
function recentIn(){
  const out=[];let cur=null,grp=null;
  for(let i=S.log.length-1;i>=0&&out.length<8;i--){const l=S.log[i],j=l[0];if(!JOBS.includes(j)||EX.includes(j))continue;
    const x=l[2]==="x",m=l[2]==="m",t=+(x?l[5]:l[3])||0,v=x?l[1]:m?l[1]/MU:l[1]/unitOf(j),g=!x&&typeof l[5]==="string"?l[5]:null;
    if(g){ // 여러 개 고르기로 한 번에 넣은 것: 한 묶음(테두리 박스)
      if(grp&&grp.g===g){const f=grp.list.find(o=>o.j===j&&o.m===m);if(f)f.v+=v;else grp.list.push({j,m,v});}else{grp={g,list:[{j,m,v}]};out.push(grp);}
      cur=null;continue;}
    grp=null;
    if(cur&&cur.j===j&&cur.m===m&&cur.t&&t&&cur.t-t<=RC_GAP){cur.v+=v;cur.t=t;}else{cur={j,m,v,t};out.push(cur);}}
  const fin=g=>({j:g.j,m:g.m,n:g.v>=1?Math.floor(g.v+1e-9):+g.v.toFixed(1)});
  return out.map(g=>g.list?{list:g.list.filter(o=>o.v>0).map(fin)}:(g.v>0?fin(g):null)).filter(g=>g&&(!g.list||g.list.length));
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
const pages=()=>opt("only")?1:Math.max(1,Math.ceil(sorted().length/opt("top")))+(banPage()?1:0);
function restartTimer(){clearInterval(timer);timer=setInterval(()=>{if(pages()<2||overBoard)return;
  $("list").classList.add("fade");setTimeout(()=>{page=(page+1)%pages();render();$("list").classList.remove("fade");},350);},Math.max(2,opt("sec"))*1000);}
const HEART='<svg class="lk" width="13" height="13" viewBox="0 0 24 24" fill="#ff6fa3"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.9 1.3 5.3 3.1 1.4-1.8 3.1-3.1 5.3-3.1 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>';
const BAN='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4d5e" stroke-width="2.6"><circle cx="12" cy="12" r="9.5"/><path d="M5.5 5.5l13 13"/></svg>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let picked=null,popI=-1,hovJ=null;
// 여러 개 고르기: multi가 켜지면 msel(고른 직업들)에 +표/−표/금액이 한꺼번에 들어가고, 한 번에 넣은 기록은 같은 묶음 번호(addGrp)로 남아 되돌리기 한 번에 같이 취소됨
let multi=false,allLock=false,msel=new Set(),addGrp=null; // allLock: "모두 선택"에 잠긴 상태(직업을 하나 눌러 풀면 여러 개 고르기로 바뀜). 둘 다 한 번 수행하면 선택·모드가 풀림
const targets=()=>multi?[...msel]:picked?[picked]:[];
const selOn=j=>multi?msel.has(j):j===picked;
function addMany(js,amtOf,kind){
  if(js.length===1)add(js[0],amtOf(js[0]),false,kind);
  else{addGrp="g"+Date.now();let n=0;js.forEach(j=>{const a=amtOf(j);if(a){add(j,a,true,kind);n++;}});addGrp=null;if(n)toast(`${n}개 직업에 입력했어요`);}
  if(multi){multi=false;allLock=false;msel=new Set();render();} // 여러 개 고르기·모두 선택 모두 한 번 수행하면 선택과 모드가 함께 풀림
}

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
  const pv=vOf(PICK);$("pickBox").classList.toggle("hide",!pv);$("pickN").textContent=fmt(pv)+"표";
  $("votes").textContent=fmt(votes)+"표";
  const T=curShow("total"), sumRow=(c,k,v,t)=>`<span class="k ${c}">${esc(k)}</span><span class="v ${c}">${fmt(v)}표</span>${T?`<span>${t}</span>`:""}`;
  $("sum").classList.toggle("amt3",T);
  $("sum").innerHTML=!T&&!MESO?`<span>참여 직업</span><span class="v">${arr.filter(x=>x[1]>0).length}개</span>`:sumRow("","후원",arr.reduce((n,x)=>n+cV(x[0]),0),fmt(total)+CUR)+(MESO?sumRow("m","메소",arr.reduce((n,x)=>n+mV(x[0]),0),fmt(mesoTotal)+"억"):"");
  const off=page*top, more=opt("only")?arr.slice(top-1):[], moreN=more.filter(x=>x[1]>0).length, hasMore=opt("only")&&arr.slice(top).some(x=>x[1]>0), moreV=more.reduce((n,x)=>n+x[1],0), shown=hasMore?arr.slice(0,top-1):arr.slice(off,off+top), rows=Math.ceil(top/2), isBan=banPage()&&page===pages()-1;
  $("list").style.setProperty("--rows",rows); $("list").style.height=Math.max(rows*42+(rows-1)*5,banPage()?30+Math.ceil(EX.length/3)*35:0)+"px";
  $("list").classList.toggle("banpage",!!isBan);
  if(isBan) $("list").innerHTML=`<div class="bhead">${BAN} 투표 불가 직업 <small>이 직업들은 투표할 수 없어요</small></div>`+EX.map(j=>`<div class="brow">${BAN}<span>${disp(j)}</span></div>`).join("");
  else $("list").innerHTML=shown.length?shown.map(([j,vt],k)=>{const rk=frozen&&frozenR[j]?frozenR[j]:rankOf(arr,off+k),pct=votes?(vt/votes*100).toFixed(1):"0.0";
    return `<div class="row${rk===1&&vt?" first":""}${j===flash?" flash":""}${j===hovJ?" hv":""}" data-j="${j}"><div class="bar" style="width:${vt/max*100}%"></div>
      <div class="rank">${rk}</div><div class="name">${disp(j)}${LKROW.includes(j)?HEART:""}</div>
      <div class="val"><span class="c">${fmt(vt)}표</span><span class="hbw"><button class="hb" data-hj="${j}" data-hd="-1" title="1표 빼기">−</button><button class="hb" data-hj="${j}" data-hd="1" title="1표 더하기">+</button></span><span class="p">${pct}%</span></div></div>`;}).join("")+(hasMore?`<div class="row more"><div class="rank">…</div><div class="name">외 ${moreN}개</div><div class="val"><span class="p">${votes?(moreV/votes*100).toFixed(1):"0.0"}%</span></div></div>`:"")
    :`<div class="empty">아직 투표가 없어요<br><b>${fmt(UNIT)}${esc(CUR)}</b>${MESO?` 또는 <b>${fmt(MU)}억 메소</b>`:""} 후원 + 원하는 직업으로 참여!<button class="eAdd" data-open="1" title="편집창 열기 (E)" aria-label="편집창 열기">+</button></div>`;
  const P=pages();
  $("pager").innerHTML=(P>1?Array.from({length:P},(_,i)=>`<i class="${i===page?"on":""}"></i>`).join(""):"")+
    `<span>${isBan?"투표 불가 직업":arr.length?`${rankOf(arr,off)}~${rankOf(arr,hasMore?top-2:Math.min(off+top,arr.length)-1)}위 / ${arr.length}개 직업`:"투표 현황"}</span>`;
  $("rr").style.setProperty("--rrn",RRN);$("rr").style.setProperty("--rrw",RRN>=3?"1fr":RRN===2?"calc((100% - 12px)/3)":"calc((100% - 6px)/2)");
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
  $("credit").classList.toggle("hide",!curShow("credit"));$("cver").textContent=typeof BOARD_VER!=="undefined"?"v"+BOARD_VER:"";
  renderDday();
  // editor
  $("curLbl").textContent=CUR; $("mesoRow").classList.toggle("hide",!MESO); renderAmt();
  $("pinTxt").value=pinText(); $("pinCopy").disabled=!pinText();
  $("undo").disabled=!S.log.length;
  // 직업 버튼: 맨 위에 최근 입력한 직업(최신순, 지금 표가 있는 직업만) → 그 아래 직업군별 전체
  const jb=j=>{const vt=vOf(j);return `<button data-pick="${j}" class="${selOn(j)?"on":""}">${full(j)}${LK.includes(j)?HEART:""}${isSp(j)?`<span class="u">×${+(unitOf(j)/UNIT).toFixed(1)}</span>`:""}${vt?`<span class="v">${vt}</span>`:""}</button>`};
  const pkv=vOf(PICK),pkC=`<div class="g pk">스트리머 픽 <small>"원하는 직업" 후원을 모아 두는 칸</small></div><div class="chips pk"><button data-pick="${PICK}" class="pkb${picked===PICK?" on":""}">스트리머 픽${pkv?`<span class="v">${pkv}</span>`:""}</button></div>`;
  const rcJ=recentIn(),rcB=g=>`<button data-pick="${g.j}" class="${selOn(g.j)?"on":""}" title="${g.m?"메소 ":""}${g.n}표 입력">${full(g.j)}${LK.includes(g.j)?HEART:""}<span class="v">+${g.n}${g.m?"억":""}</span></button>`;
  $("rcBox").innerHTML=(rcJ.length?`<div class="g rc">최근 입력</div><div class="chips rc">${rcJ.map(g=>g.list?`<span class="rbox">${g.list.slice(0,6).map(rcB).join("")}${g.list.length>6?`<span class="more">외 ${g.list.length-6}개</span>`:""}</span>`:rcB(g)).join("")}</div>`:"");
  const hasSel=!!targets().length,selC=`<div class="line selBar" id="selBar"><button class="btn ${multi&&!allLock?"y":"s"}" data-sel="multi">여러 개 고르기</button><button class="btn ${allLock?"y":"s"}" data-sel="all">모두 선택</button><button class="btn s" data-sel="clr"${hasSel?"":" disabled"}>선택 해제</button><span class="selN">${multi?msel.size+"개 선택":""}</span></div>`;
  $("jg").innerHTML=pkC+selC+GROUPS.map(([g,l])=>`<div class="g">${g}</div><div class="chips">${l.map(jb).join("")}</div>`).join("");
  $("rrEdBox").classList.toggle("hide",!RR||!S.draw);
  $("drawBtn").textContent=S.draw?"추첨 끝내기":"집계 완료 · 추첨 시작"; $("drawBtn").classList.toggle("y",!S.draw); $("drawBtn").classList.toggle("s",S.draw);
  $("drawCap").textContent=S.draw?"추첨을 끝낼 때 눌러요":"D-day에 눌러 주세요";$("drawTip").innerHTML=S.draw&&RR?"리롤 후원이 오면 판의 리롤 칸을 누르세요.":"";$("drawTip").classList.toggle("hide",!$("drawTip").innerHTML);
  $("rrEdit").innerHTML=rrA.map((u,i)=>`<button class="btn ${u?"g":"s"}" data-rr="${i}">${i+1}회 ${u?"사용됨":"미사용"}</button>`).join("");
  $("sTop").value=top;$("sSec").value=opt("sec");$("sSec").disabled=!!opt("only");$("sOnly").checked=!!opt("only");$("sScale").value=opt("scale");$("sOp").value=curOp();$("sOpV").textContent=curOp()+"%";
  $("sBanBox").classList.toggle("hide",!EX.length);$("sBanPageBox").classList.toggle("hide",!EX.length);$("sLkBox").classList.toggle("hide",!LK.length);$("sRrBox").classList.toggle("hide",!RR);$("sRrShow").checked=curShow("reroll");$("sLiked").checked=curShow("liked");$("sBanned").checked=curShow("banned");$("sBanPage").checked=curShow("banPage");$("sTotal").checked=curShow("total");$("sCredit").checked=curShow("credit");document.querySelectorAll("#sAbbrSeg [data-ab]").forEach(b=>b.classList.toggle("on",(b.dataset.ab==="1")===curShow("abbr")));$("sFx").checked=curShow("fx");document.querySelectorAll("#sSkin [data-sk]").forEach(b=>{const on=b.dataset.sk===curSkin();b.classList.toggle("on",on);b.setAttribute("aria-checked",on);});
  if(document.activeElement!==$("sTitle"))$("sTitle").value=curTitle();if(document.activeElement!==$("sSub"))$("sSub").value=curSub();
  {const lk=curSkin()!==""&&!evActive();$("sColBox").classList.toggle("hide",lk);$("sGradBox").classList.toggle("hide",lk);document.querySelectorAll("#sGradBox [data-gr]").forEach(b=>b.classList.toggle("on",(b.dataset.gr==="1")===!!curGrad()));$("sColLock").classList.toggle("hide",!lk);const cur=JSON.stringify(S.theme&&S.theme.t?S.theme.t:null);$("sCols").innerHTML=`<button class="sk${cur==="null"?" on":""}" data-col="skin">파일 색</button>`+PRESETS.map(([n,t],i)=>`<button data-col="${i}" title="${n}" class="${JSON.stringify(t)===cur?"on":""}" style="background:linear-gradient(135deg,${t.acc} 50%,${t.bg} 50%)"></button>`).join("");}
  $("evLine").classList.toggle("hide",!evActive());$("evLine").innerHTML=`<span>${EVENT.n} 스킨 적용 중</span><button id="evOff">끄기</button>`;$("list").classList.toggle("flip",pages()>1);
  fitRows(); renderSize(); fitEditor();
}
// 이름이 잘리지 않게: 이름 글자 줄이기 → 이 페이지 표·퍼센트 글자를 조금 줄이기 → 그래도 안 되는 줄만 두 줄
function fitRows(){
  // 줄 나누기(D57): 직업 이름 칸 = 한글 3글자 폭으로 고정, 남는 폭은 득표·확률 칸. 득표·확률 글씨는 "99표 99.9%"(표가 더 많으면 그 수)가
  // 그 칸에 꽉 차는 크기로 모든 줄이 똑같이 씀. 3글자보다 긴 이름은 이름 칸 안에서 글씨만 줄어듦(끝까지 안 맞으면 …)
  const L=$("list"),rows=[...L.querySelectorAll(".row")],nm=r=>r.querySelector(".name"),cut=r=>{const n=nm(r),g=document.createRange();g.selectNodeContents(n);return g.getBoundingClientRect().width>n.getBoundingClientRect().width-.3;};
  const FSK={paper:1.22,halloween:1.22,sakura:1.14,newyear:1.06,snow:1.04,night:1.04,summer:1.06},mul=FSK[curSkin()]||1;
  const big=Math.round(20*mul*2)/2;
  L.classList.remove("sm","fit");L.classList.toggle("ab",curShow("abbr"));rows.forEach(r=>r.classList.remove("two"));
  if(!rows.length)return;
  // 이름 칸: 한글 3글자(스킨 글꼴·기본 크기) 폭, 줄 안쪽 폭의 45%까지
  const r0=rows[0],n0=nm(r0),pr=document.createElement("span");pr.textContent="가나다";pr.style.cssText=`position:absolute;visibility:hidden;white-space:nowrap;font-size:${big}px`;
  n0.appendChild(pr);const w3=pr.getBoundingClientRect().width;pr.remove();
  const inner=r0.clientWidth-parseFloat(getComputedStyle(r0).paddingLeft)-parseFloat(getComputedStyle(r0).paddingRight);
  L.style.setProperty("--nmw",Math.ceil(Math.min(w3+2,inner*.45))+"px");L.classList.add("fit");
  // 득표·확률: 가장 긴 경우(999표 또는 지금 가장 큰 표 수, 99.9%)가 칸에 꽉 차는 배율. 줄 높이에 맞게 위쪽 제한
  const v0=r0.querySelector(".val"),most=Math.max(99,...rows.map(r=>parseInt((r.querySelector(".val .c")?.textContent||"").replace(/[^\d]/g,""))||0));
  const pv=document.createElement("div");pv.className="val";pv.style.cssText="position:absolute;visibility:hidden;left:0;top:0;--vc:15px;--vp:18px";pv.innerHTML=`<span class="c">${fmt(most)}표</span><span class="p">99.9%</span>`;
  r0.appendChild(pv);const W0=pv.getBoundingClientRect().width;pv.remove();
  const avail=v0.getBoundingClientRect().width,rh=r0.clientHeight,k=Math.max(.6,Math.min(avail/W0,(rh-8)/18/1.15));
  L.style.setProperty("--vc",(15*k).toFixed(1)+"px");L.style.setProperty("--vp",(18*k).toFixed(1)+"px");
  // 이름: 기본 크기에서 시작해 이름 칸에 맞을 때까지 줄임
  rows.forEach(r=>{const n=nm(r);n.style.fontSize=big+"px";for(let f=big-.5;cut(r)&&f>=10;f-=.5)n.style.fontSize=f+"px";});
}
// 지금 설정에서 필요한 OBS 소스 크기 (표가 아주 많아져 아래쪽이 두 줄이 되는 경우까지 포함)
function needSize(){
  const v=$("votes"),s=$("sum"),a=v.textContent,h=s.innerHTML,k=opt("scale"),up=n=>Math.ceil(n*k/10-1e-6)*10;
  v.textContent="99,999표"; s.querySelectorAll(".v").forEach(e=>e.textContent="99,999표"); s.querySelectorAll("span:not(.k):not(.v)").forEach(e=>{if(curShow("total"))e.textContent=e.textContent.replace(/[\d,]+/,"99,999,999");});
  const pb=$("pickBox"),ph=pb.classList.contains("hide"),pT=$("pickN").textContent;pb.classList.remove("hide");$("pickN").textContent="999표";
  const rb=$("rrBox"),rh=RR&&rb.classList.contains("hide"),dd=$("dday"),dh=dd.classList.contains("hide"),dT=[$("ddayD").textContent,$("ddayN").textContent];
  if(rh) rb.classList.remove("hide"); if(dh){dd.classList.remove("hide");$("ddayD").textContent="투표 마감";$("ddayN").textContent="집계 완료";}
  const dw=S.draw; if(dw) $("board").classList.remove("drawing");
  const dmo=[DEMO_EX&&$("exBox"),DEMO_LK&&$("lkBox")].filter(e=>e&&!e.classList.contains("hide")); dmo.forEach(e=>e.classList.add("hide"));
  const H=$("board").offsetHeight; dmo.forEach(e=>e.classList.remove("hide")); if(dw) $("board").classList.add("drawing"); if(rh) rb.classList.add("hide"); if(dh){dd.classList.add("hide");$("ddayD").textContent=dT[0];$("ddayN").textContent=dT[1];}
  v.textContent=a; s.innerHTML=h; if(ph)pb.classList.add("hide"); $("pickN").textContent=pT;
  return {w:up(460),h:up(Math.max(500,H+30))};
}
// 편집창 크기: 기본 1.3배, 판 크기 배율을 올리면 같이 커짐. 창(소스) 안에 맞게 너비·높이를 나눠 잡음
// 넓은 소스(너비 wideW() 이상 = 판 오른쪽에 편집창이 들어감): 판은 왼쪽 위 그대로, 편집창은 판 오른쪽에 고정 (D58)
const ED_BASE=1.3,ED_W=460,ED_GAP=8;
const sideX=()=>Math.round(440*opt("scale"))+ED_GAP;           // 판(바깥 여백 포함) 오른쪽 끝 + 틈
const edScale=()=>Math.max(ED_BASE,ED_BASE*opt("scale"));
const wideW=()=>Math.ceil((sideX()+ED_W+8)/10)*10;              // 편집창 1배가 들어가는 너비(이보다 좁으면 예전처럼 판 위에 뜸)
function fitEditor(){const e=$("editor"),k=edScale();if(!(innerWidth>40&&innerHeight>40))return; // 창 크기를 아직 모르면 다음 기회에
  const wide=!PREVIEW&&innerWidth>=wideW();document.body.classList.toggle("wide",wide);
  e.style.boxSizing="border-box";e.style.transformOrigin="0 0";e.style.right=e.style.bottom="auto";
  if(!wide){e.style.transform=`scale(${k})`;e.style.left=e.style.top="";e.style.width=Math.min(460,(innerWidth-16)/k)+"px";e.style.height=Math.max(120,(innerHeight-16)/k)+"px";e.classList.toggle("stick",(innerHeight-16)/k>=560);return;}
  const x=sideX(),kw=Math.min(k,(innerWidth-x-8)/ED_W);e.style.transform=`scale(${kw})`;e.style.width=ED_W+"px";e.style.height=Math.max(120,(innerHeight-16)/kw)+"px";
  e.style.left=x+"px";e.style.top="8px";e.classList.toggle("stick",(innerHeight-16)/kw>=560);}
// 권장 크기: 편집창이 판 오른쪽에 제 크기(1.3배)로 뜨는 너비, 높이 800 이상이면 입력 묶음이 아래에 붙음
const recSize=z=>({w:Math.ceil((sideX()+ED_W*edScale()+8)/10)*10,h:Math.max(z.h,800)});
function renderSize(){const z=needSize(),r=recSize(z),bad=!PREVIEW&&(innerWidth<z.w||innerHeight<z.h),wide=innerWidth>=wideW();
  $("sizeTip").innerHTML=`OBS 소스 크기 <b>너비 ${r.w} · 높이 ${r.h}</b>`+
    (bad?` <em>지금 ${innerWidth}×${innerHeight}라 잘려요</em>`:"");}
const need=()=>{if(!targets().length){toast("먼저 직업을 눌러주세요",1);return false}return true};
document.querySelectorAll(".editor [data-v]").forEach(b=>b.onclick=()=>{if(need())addMany(targets(),j=>+b.dataset.v*unitOf(j));});
document.querySelectorAll(".editor [data-mv]").forEach(b=>b.onclick=()=>{if(need())addMany(targets(),()=>+b.dataset.mv*MU,"m");});
