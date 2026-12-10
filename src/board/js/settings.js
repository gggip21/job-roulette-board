// 편집창 "설정" 탭: 설정 페이지에만 있던 값 중 클릭·숫자로 되는 것(1표 금액·투표 불가/선호·리롤·디데이)을 판에서 바꿈.
// 바꾼 값은 S.ov(설정 파일 값 대신 씀)에 저장하고, 적용하면 판을 새로 고침(setup.js가 맨 처음에 씌움). OBS에서 바꾼 값이 우선이고, 설정 페이지 값이 달라지면 알림을 띄움.
(function(){
  if(SIM){$("tabSet").classList.add("hide");return;} // 설정 페이지 미리보기에서는 보이되 적용은 안 됨
  const cp=o=>JSON.parse(JSON.stringify(o));
  const spFromCfg=()=>{const a=[{jobs:(CFG.spJobs||[]).filter(j=>JOBS.includes(j)),unit:Math.max(1,+CFG.spUnit||1)}].concat((Array.isArray(CFG.spMore)?CFG.spMore:[]).map(g=>({jobs:(g&&g.jobs||[]).filter(j=>JOBS.includes(j)),unit:Math.max(1,+(g&&g.unit)||1)})));return a.filter(g=>g.jobs.length);};
  const cur=()=>({unit:CFG.unit,banned:cp(CFG.banned||[]),liked:cp(CFG.liked||[]),banG:cp(CUSTOM?{}:(CFG.banG&&typeof CFG.banG==="object"?CFG.banG:{})),reroll:cp(CFG.reroll),dday:cp(CFG.dday),currency:CFG.currency||"원",meso:cp(CFG.meso),sp:spFromCfg()});
  let D=cur(),dirty=false;
  // 디데이 마감일은 달력 대신 "오늘 기준 ±일" 버튼으로(OBS 창에서는 달력 팝업이 안 뜸)
  const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const day0=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate());};
  const ddDate=()=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(D.dday.date||"");return m?new Date(+m[1],m[2]-1,+m[3]):null;};
  const ddShow=()=>{const d=ddDate();$("oDdRow").classList.toggle("hide",!D.dday.on);
    if(!d){$("oDdTxt").textContent="날짜를 골라요";return;}
    const n=Math.round((d-day0())/864e5);$("oDdTxt").textContent=`${d.getMonth()+1}/${d.getDate()} (${n===0?"오늘":n>0?"D-"+n:"D+"+(-n)})`;};
  const mark=()=>{dirty=true;$("oMsg").textContent="아직 적용 전이에요. 적용을 눌러야 판에 반영돼요.";};
  const st=j=>D.liked.includes(j)?"l":D.banned.includes(j)?(!CUSTOM&&BANG.includes(D.banG[j])?D.banG[j]:"b"):"";
  let brush="b";
  const brushes=()=>CUSTOM?[["b","투표 불가"],["l","선호"]]:[["b","일반"]].concat(BANG.map(g=>[g,g]),[["l","선호"]]);
  $("oJobsTip").innerHTML=`위에서 종류를 고른 뒤 ${WD}을 눌러요. 같은 걸 다시 누르면 <b>해제</b>`; // 설정 페이지와 같은 안내
  function brushDraw(){$("oBrush").innerHTML=brushes().map(([k,t])=>(k==="l"?`<i class="nl"></i>`:"")+`<button data-ob="${k}" class="${k===brush?"on":""}">${k==="l"?HEART:BAN} ${t}</button>`).join("")+`<button class="clr" data-oclr>모두 해제</button>`;}
  function jobs(){
    brushDraw();
    $("oJobsH").textContent=`투표 불가 · 선호 ${WD}`;
    $("oJobs").innerHTML=GROUPS_ALL.map(([g,l])=>`<div class="g">${esc(g)}</div><div class="chips">${l.map(j=>`<button data-oj="${esc(j)}" class="${st(j)==="l"?"l":st(j)?"b":""}">${esc(full(j))}${st(j)==="b"?"<i>불가</i>":st(j)==="l"?"<i>선호</i>":st(j)?`<i>${st(j)}</i>`:""}</button>`).join("")}</div>`).join("");}
  const rrN=()=>{const n=Math.min(3,Math.max(1,+D.reroll.n||3));document.querySelectorAll("#oRrN [data-n]").forEach(b=>b.classList.toggle("on",+b.dataset.n===n));[0,1,2].forEach(i=>$("oRc"+i).hidden=i>=n);};

  // ── 후원 규칙: 후원 단위·표 금액이 다른 항목 그룹·재화(메소) 후원
  let spCur=0;
  const spOf=j=>D.sp.findIndex(g=>g.jobs.includes(j));
  function spDraw(){
    $("oSpOn").checked=D.sp.length>0;$("oSpBox").classList.toggle("hide",!D.sp.length);if(!D.sp.length)return;
    spCur=Math.min(spCur,D.sp.length-1);
    $("oSpTabs").innerHTML=D.sp.map((g,i)=>`<button data-g="${i}" class="${i===spCur?"on":""}">그룹 ${i+1}</button>`).join("")+(D.sp.length<5?`<button data-g="new" title="그룹 추가">+</button>`:"");
    $("oSpU").value=D.sp[spCur].unit;
    $("oSpJobs").innerHTML=GROUPS_ALL.map(([g,l])=>`<div class="g">${esc(g)}</div><div class="chips">${l.map(j=>{const k=spOf(j);return `<button data-sj="${esc(j)}" class="${k===spCur?"l":""}">${esc(full(j))}${k>=0&&k!==spCur?`<i>그룹${k+1}</i>`:""}</button>`;}).join("")}</div>`).join("");}
  function curDraw(){document.querySelectorAll("#oCurB [data-c]").forEach(b=>b.classList.toggle("on",b.dataset.c===D.currency));$("oCurT").value=D.currency;}
  function msDraw(){$("oMsH").textContent="재화 후원";$("oMsOn").checked=!!D.meso.on;$("oMsBox").classList.toggle("hide",!D.meso.on);$("oMsU").value=D.meso.unit||1;$("oMsUt").value=D.meso.u==null?"억":D.meso.u;$("oMsNm").value=D.meso.nm||"메소";}
  $("oSpH").textContent=`표 금액이 다른 ${WD}`;
  const ruleDraw=()=>{D.sp=D.sp||[];curDraw();spDraw();msDraw();};
  $("oCurB").onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;D.currency=b.dataset.c;curDraw();mark();};
  $("oCurT").oninput=()=>{D.currency=$("oCurT").value.trim().slice(0,6)||"원";document.querySelectorAll("#oCurB [data-c]").forEach(b=>b.classList.toggle("on",b.dataset.c===D.currency));mark();};
  $("oSpOn").onchange=()=>{if($("oSpOn").checked){if(!D.sp.length)D.sp=[{jobs:[],unit:Math.max(1,(+D.unit||1)*2)}];spCur=0;}else D.sp=[];spDraw();mark();};
  $("oSpTabs").onclick=e=>{const b=e.target.closest("[data-g]");if(!b)return;if(b.dataset.g==="new"){D.sp.push({jobs:[],unit:Math.max(1,(+D.unit||1)*2)});spCur=D.sp.length-1;}else spCur=+b.dataset.g;spDraw();mark();};
  $("oSpU").onchange=()=>{D.sp[spCur].unit=Math.max(1,Math.round(+$("oSpU").value)||1);$("oSpU").value=D.sp[spCur].unit;mark();};
  $("oSpDel").onclick=()=>{D.sp.splice(spCur,1);spCur=0;spDraw();mark();};
  $("oSpJobs").onclick=e=>{const b=e.target.closest("[data-sj]");if(!b)return;const j=b.dataset.sj,k=spOf(j);D.sp.forEach(g=>g.jobs=g.jobs.filter(x=>x!==j));if(k!==spCur)D.sp[spCur].jobs.push(j);spDraw();mark();};
  $("oMsOn").onchange=()=>{D.meso.on=$("oMsOn").checked;$("oMsBox").classList.toggle("hide",!D.meso.on);mark();};
  $("oMsU").onchange=()=>{D.meso.unit=Math.max(1,Math.round(+$("oMsU").value)||1);$("oMsU").value=D.meso.unit;mark();};
  $("oMsUt").oninput=()=>{D.meso.u=$("oMsUt").value.slice(0,6);mark();};
  $("oMsNm").oninput=()=>{D.meso.nm=($("oMsNm").value.trim()||"메소").slice(0,8);mark();};

  function fill(){
    $("oCur").textContent=CUR;$("oUnit").value=D.unit;
    $("oRrOn").checked=!!D.reroll.on;rrN();$("oRrT").value=D.reroll.time||30;[0,1,2].forEach(i=>{$("oRc"+i).value=D.reroll.costs[i]||0;});$("oRrBox").classList.toggle("hide",!D.reroll.on);
    $("oDdOn").checked=!!D.dday.on;ddShow();
    jobs();ruleDraw();syncTg();$("oMsg").textContent="";dirty=false;}
  $("oUnit").onchange=()=>{D.unit=Math.max(1,Math.round(+$("oUnit").value)||1);$("oUnit").value=D.unit;mark();};
  const unitBy=n=>{D.unit=Math.max(1,(Math.round(+$("oUnit").value)||D.unit)+n);$("oUnit").value=D.unit;mark();};
  $("oUnitDec").onclick=()=>unitBy(-100);$("oUnitInc").onclick=()=>unitBy(100);
  $("oBrush").onclick=e=>{if(e.target.closest("[data-oclr]")){D.banned=[];D.liked=[];D.banG={};jobs();mark();return;}const b=e.target.closest("[data-ob]");if(!b)return;brush=b.dataset.ob;brushDraw();};
  $("oJobs").onclick=e=>{const b=e.target.closest("[data-oj]");if(!b)return;const j=b.dataset.oj,had=st(j)===brush;
    D.banned=D.banned.filter(x=>x!==j);D.liked=D.liked.filter(x=>x!==j);delete D.banG[j];
    if(!had){if(brush==="l")D.liked.push(j);else{D.banned.push(j);if(brush!=="b")D.banG[j]=brush;}}
    jobs();mark();};
  $("oRrOn").onchange=()=>{D.reroll.on=$("oRrOn").checked;$("oRrBox").classList.toggle("hide",!D.reroll.on);mark();};
  $("oRrN").onclick=e=>{const b=e.target.closest("[data-n]");if(!b)return;D.reroll.n=+b.dataset.n;rrN();mark();};
  [0,1,2].forEach(i=>$("oRc"+i).onchange=()=>{D.reroll.costs=[0,1,2].map(k=>Math.max(0,Math.round(+$("oRc"+k).value)||0));mark();});
  $("oRrT").onchange=()=>{const v=Math.min(1439,Math.max(1,Math.round(+$("oRrT").value)||30));$("oRrT").value=v;if(v===30)delete D.reroll.time;else D.reroll.time=v;mark();};
  $("oDdOn").onchange=()=>{D.dday.on=$("oDdOn").checked;if(D.dday.on&&!ddDate())D.dday.date=iso(day0());ddShow();mark();};
  $("oDdRow").onclick=e=>{const b=e.target.closest("[data-dd]");if(!b)return;const n=+b.dataset.dd,base=n===0||!ddDate()?day0():ddDate();base.setDate(base.getDate()+n);D.dday.date=iso(base);ddShow();mark();};
  $("oTabs").onclick=e=>{const b=e.target.closest("[data-s]");if(!b)return;
    document.querySelectorAll("#oTabs button").forEach(x=>x.classList.toggle("on",x===b));
    document.querySelectorAll(".oPane").forEach(p=>p.classList.toggle("hide",p.dataset.s!==b.dataset.s));};
  // 켜기/끄기 버튼(숨은 체크박스와 같이 움직임)
  const syncTg=()=>document.querySelectorAll(".oTg").forEach(t=>{const on=$(t.dataset.for).checked;t.querySelectorAll("button").forEach(b=>b.classList.toggle("on",(b.dataset.v==="1")===on));});
  document.querySelectorAll(".oTg").forEach(t=>t.onclick=e=>{const b=e.target.closest("button");if(!b)return;const c=$(t.dataset.for),v=b.dataset.v==="1";if(c.checked===v)return;c.checked=v;c.dispatchEvent(new Event("change",{bubbles:true}));});
  document.querySelector('.tab[data-tab="set"]').addEventListener("change",syncTg);
  $("oCancel").onclick=()=>{D=cur();fill();toast("바꾼 값을 되돌렸어요");};
  $("oApply").onclick=()=>{
    if(PREVIEW){toast("미리보기에서는 적용되지 않아요. 실제 판에서 눌러 주세요",1);return;}
    if(D.dday.on&&!D.dday.date){toast("디데이 마감일을 골라 주세요",1);return;}
    D.liked=D.liked.filter(j=>!D.banned.includes(j));D.banG=Object.fromEntries(Object.entries(D.banG||{}).filter(([j,g])=>D.banned.includes(j)&&BANG.includes(g)));
    const sg=D.sp.filter(g=>g.jobs.length),ov=cp(D);delete ov.sp;
    ov.spJobs=sg[0]?sg[0].jobs.slice():[];ov.spUnit=sg[0]?sg[0].unit:CFG.spUnit;ov.spMore=sg.slice(1).map(g=>({jobs:g.jobs.slice(),unit:g.unit}));
    S.ov={v:ov,base:OVB};save();toast("설정을 적용해요 · 판을 새로 고쳐요");setTimeout(()=>$("reload").onclick(),500);};
  $("etabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b&&b.dataset.tab==="set"){diffDraw();if(!dirty)fill();}});
  $("oMsg").addEventListener("input",()=>{});
  ["oUnit","oRrT","oRc0","oRc1","oRc2","oCurT","oSpU","oMsU","oMsUt","oMsNm"].forEach(id=>$(id).onkeydown=e=>e.stopPropagation()); // 입력 중 키가 편집창 단축키로 가지 않게
  // 저장소 우선 안내: 설정 페이지 값이 OBS 값과 달라졌을 때 알리고, 설정 페이지 값으로 돌리거나 그대로 둠
  const DK=["op","rowOp","txtBg","grad","skin","theme","title","sub","ov","cmd","chzMode","decU"],clearK=k=>{if(k.indexOf("show:")===0){if(S.show)delete S.show[k.slice(5)];}else delete S[k];};
  const hasK=k=>k.indexOf("show:")===0?!!(S.show&&S.show[k.slice(5)]):!!S[k];
  // OBS 값이 설정 페이지 값과 같아졌으면(설정 페이지에서 같은 값으로 맞춘 경우) 알림 목록에서 뺌
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const sameK=k=>{try{if(k.indexOf("show:")===0){const m=k.slice(5);return S.show[m].v===!!CFG.show[m];}
    switch(k){case"op":return eq(S.op.v,OP);case"rowOp":return eq(S.rowOp.v,ROWOP);case"txtBg":return eq(S.txtBg.v,TXB);case"grad":return S.grad.v===GRAD;
      case"skin":return S.skin.v===(CFG.skin||"");case"theme":return eq(S.theme.t,CFG.theme||{});case"title":return S.title.v===CFG.title;case"sub":return S.sub.v===CFG.sub;
      case"ov":{const f=JSON.parse(OVB);return OVK.every((m,i)=>S.ov.v[m]===undefined||eq(S.ov.v[m],f[i]));}
      case"cmd":{const f=cmdFile();return CMD_KEYS.every(m=>eq(cmdNorm(S.cmd.v[m],f[m]),f[m]));}
      case"chzMode":return S.chzMode.v===(CHZ_ANY&&CHZ_ANY.mode==="queue"?"queue":"auto");
      case"decU":return eq(decNorm(S.decU.v.m,S.decU.v.n),decNorm(CFG.decM,CFG.decN));}}catch(e){}return false;};
  const diffList=()=>(Array.isArray(S.diff)?S.diff:[]).filter(k=>hasK(k)&&!sameK(k));
  const diffDraw=()=>{const d=diffList();if(d.length!==(S.diff||[]).length){S.diff=d;if(!d.length)delete S.diff;save();}
    $("diffBox").classList.toggle("hide",!d.length);if(!d.length)return;const mini=!!S.diffSeen,names=[...new Set(d.map(k=>DIFFK[k]||DIFFK["show:"]))].join(", ");
    $("diffTxt").textContent=mini?"설정 페이지 값이 달라졌어요 · "+names:"설정 페이지 값이 달라졌어요: "+names+". 지금은 OBS에서 바꾼 값이 적용돼 있어요.";
    $("diffBtns").classList.toggle("hide",mini);$("diffTog").textContent=mini?"+":"−";};
  $("diffApply").onclick=()=>{(S.diff||[]).forEach(clearK);delete S.diff;save();toast("설정 페이지 값으로 바꿔요 · 판을 새로 고쳐요");setTimeout(()=>$("reload").onclick(),500);};
  $("diffKeep").onclick=()=>{S.diffSeen=1;save();diffDraw();};$("diffTog").onclick=()=>{S.diffSeen=S.diffSeen?0:1;save();diffDraw();}; // 접기/펼치기. 목록은 남아 있어 나중에 다시 펼쳐 가져올 수 있음
  $("allReset").onclick=e=>{const b=e.target;if(!b.dataset.sure){b.dataset.sure="1";b.textContent="한 번 더 누르면 지워요";setTimeout(()=>{delete b.dataset.sure;b.textContent="OBS에서 바꾼 설정 모두 지우기";},3000);return;}DK.forEach(k=>delete S[k]);S.show={};delete S.diff;save();toast("설정 페이지 값으로 바꿔요 · 판을 새로 고쳐요");setTimeout(()=>$("reload").onclick(),500);};
  const syncDraw=()=>document.querySelectorAll("#syncSeg [data-sm]").forEach(x=>x.classList.toggle("on",x.dataset.sm===SYNC_MODE));
  $("syncSeg").onclick=e=>{const b=e.target.closest("[data-sm]");if(!b||b.dataset.sm===SYNC_MODE)return;S.syncMode=b.dataset.sm;if(b.dataset.sm!=="ask"){delete S.diff;}save();toast(b.dataset.sm==="pin"?"OBS에서 바꾼 값을 고정했어요":b.dataset.sm==="site"?"새 주소를 받으면 설정 페이지 값으로 바뀌어요":"설정 페이지 값이 달라지면 물어봐요");setTimeout(()=>$("reload").onclick(),500);};
  syncDraw();
  // 판 맨 앞 팝업: 설정 페이지 값이 달라진 항목이 있을 때 켤 때 한 번 물어봄. 그대로 두면 설정 탭 알림 상자에서 다시 정할 수 있음
  const diffPop=()=>{const d=diffList();if(!d.length||S.diffSeen||PREVIEW||WEB_BAD)return;
    const names=[...new Set(d.map(k=>DIFFK[k]||DIFFK["show:"]))];
    $("diffPopBox").innerHTML=`<div class="big"><svg class="i" aria-hidden="true"><use href="#i-repeat"/></svg>설정 페이지 값이 달라졌어요</div><div class="dt">OBS에서 바꾼 값이 지금 적용돼 있어요.</div><div class="ubody"><div class="old">달라진 항목: <b>${names.map(esc).join(", ")}</b></div></div><div class="foot2"><button class="btn y" id="dpGet" style="width:100%;margin-bottom:6px">홈페이지 값으로 가져오기</button><button class="btn s" id="dpKeep" style="width:100%">그대로 두기</button><div class="old" style="margin:6px 0 0">그대로 두면 편집창 설정 탭에 접힌 채 남아서 나중에 펼쳐 가져올 수 있어요.</div></div>`;
    $("diffPop").classList.remove("hide");
    $("dpGet").onclick=()=>$("diffApply").onclick();
    $("dpKeep").onclick=()=>{S.diffSeen=1;save();$("diffPop").classList.add("hide");diffDraw();};};
  diffPop();
  diffDraw();
  fill();
})();
