// 항목 직접 정하기(주소 뒤 ?custom): 설정 groups·abbr·bid로 현황판 목록을 덮어쓰고, 표 기록을 판 id별로 따로 둠(현황판 setup.js의 CUSTOM·BID)
(function(){
  const card=$("customCard"),txt=$("cusTxt"),idI=$("cusId"),msg=$("cusMsg");
  const say=(h,bad)=>{msg.textContent=h;msg.style.color=bad?"var(--bad,#ff8b96)":"var(--hi)";};
  const ID_RX=/^[a-z0-9-]{1,12}$/;
  const show=()=>{card.style.display=window.CUSTOM_PAGE||/[?&]custom\b/.test(location.search)||(F.groups&&F.groups.length)?"":"none";};
  // 커스텀 모드면 페이지 제목·머리말·색을 직업 룰렛 대신 커스텀용으로
  const M0=[$("mesoUnitLbl").textContent,$("featMeso").textContent,$("mesoLbl").textContent],AH0=$("abbrHint").textContent,T0=document.title,H0=$("heroH").innerHTML,L0=$("heroLead").innerHTML;
  const theme=()=>{const on=card.style.display!=="none";document.body.classList.toggle("cus",on);
    document.title=on?"커스텀 후원 집계 대시보드 — 방송용 (무료)":T0;
    $("heroH").innerHTML=on?'<span>커스텀</span> 후원 집계 대시보드':H0;
    $("featMeso").textContent=on?"재화별 투표":M0[1];
    $("mesoLbl").textContent=on?"다른 재화 후원도 표로 받기":M0[2];
    $("mesoUnitLbl").textContent=on?"1표 재화량":M0[0];
    $("abbrHint").textContent=on?"적은 줄임말대로 표시":AH0;
    $("mesoU").hidden=!on;$("mesoUTxt").hidden=on;$("mesoNmRow").hidden=!on;
    swap(sec);
    $("heroLead").innerHTML=on?"후원 금액과 채팅 명령으로 내가 정한 항목(아이템·메뉴·후보 무엇이든)의 표를 모아 방송 화면에 실시간으로 보여줘요. 항목을 적고, 파일 하나를 OBS나 프릭샷에 넣으면 끝.":L0;};
  // 커스텀이면 설정 영역 글자의 직업→항목, 메소→재화 (항목 이름이 든 칩·버튼·입력칸은 건드리지 않음)
  const WORDS=[["직업","항목"],["메소","재화"]],SKIP=".jobs,button,textarea,input,select,option,script,style,#customCard,.log";
  const swap=root=>{if(!card||card.style.display==="none")return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const list=[];
    while((n=w.nextNode()))list.push(n);
    for(const t of list){const p=t.parentElement;if(!p||p.closest(SKIP))continue;
      let v=t.nodeValue;for(const [a,b] of WORDS)v=v.split(a).join(b);
      if(v!==t.nodeValue)t.nodeValue=v;}};
  let busy=false;const sec=document.getElementById("setup");
  if(sec&&window.MutationObserver)new MutationObserver(()=>{if(busy)return;busy=true;setTimeout(()=>{swap(sec);busy=false;},0);}).observe(sec,{childList:true,subtree:true,characterData:true});
  const toText=()=>F.groups&&F.groups.length?F.groups.map(([g,l])=>"#"+g+"\n"+l.map(j=>(F.abbr&&F.abbr[j])?j+"("+F.abbr[j]+")":j).join("\n")).join("\n"):"";
  const parse=(t,keep)=>{const groups=[],abbr={},seen=new Set();let cur=null;
    for(const raw of t.split(/\r?\n/)){const s=raw.trim();if(!s)continue;
      if(s[0]==="#"){const n=s.slice(1).trim().slice(0,20);if(n){cur=[n,[]];groups.push(cur);}continue;}
      const m=/^(.*?)\s*\(([^()]*)\)\s*$/.exec(s),name=(m?m[1]:s).trim(),ab=m?m[2].trim():"";
      if(!name)continue;if(name.length>20)return {err:`이름이 너무 길어요(20자까지): ${name.slice(0,12)}…`};
      if(seen.has(name))return {err:`같은 이름이 둘 있어요: ${name}`};seen.add(name);
      if(!cur){cur=["항목",[]];groups.push(cur);}
      cur[1].push(name);if(ab&&ab!==name)abbr[name]=ab.slice(0,12);}
    const n=groups.reduce((a,g)=>a+g[1].length,0);
    if(n>60)return {err:`항목이 너무 많아요(60개까지, 지금 ${n}개)`};
    return {groups:keep?groups:groups.filter(g=>g[1].length),abbr};};
  // 입력하는 대로 아래에 칩 예시(적용 전 미리 보기)
  const pv=()=>{const box=$("cusPv"),v=txt.value.trim();if(!v){box.innerHTML="";return;}
    const r=parse(v,true);if(r.err){box.innerHTML=`<span class="hint" style="color:var(--bad,#ff8b96)">${esc(r.err)}</span>`;return;}
    box.innerHTML=r.groups.map(([g,l])=>`<div class="g">${esc(g)}</div>`+(l.length?`<div class="chips">${l.map(j=>`<button type="button" tabindex="-1" style="pointer-events:none">${esc(r.abbr[j]||j)}</button>`).join("")}</div>`:"")).join("");};
  // 적용 전 변경이 있으면 알림(판은 적용을 눌러야 바뀜)
  const dirty=()=>{const ap=F.groups&&F.groups.length;
    const d=ap?(txt.value.trim()!==toText().trim()||idI.value.trim()!==(F.bid||"")):(txt.value.trim()!==""||idI.value.trim()!=="");
    $("cusApply").classList.toggle("on",d);
    if(d)say("아직 적용 전이에요. 적용을 눌러야 오른쪽 판에 반영돼요.");else if(msg.textContent.startsWith("아직 적용 전"))say("");};
  txt.addEventListener("input",()=>{pv();dirty();});idI.addEventListener("input",dirty);
  window.listSync=()=>{
    GROUPS=F.groups&&F.groups.length?F.groups:BASE_G;SHORT=F.groups&&F.groups.length?(F.abbr||{}):BASE_S;
    const all=new Set(GROUPS.flatMap(g=>g[1])),k=a=>(Array.isArray(a)?a:[]).filter(j=>all.has(j));
    F.banned=k(F.banned);F.liked=k(F.liked);F.spJobs=k(F.spJobs);F.spMore=(Array.isArray(F.spMore)?F.spMore:[]).map(g=>({...g,jobs:k(g&&g.jobs)}));
    show();theme();};
  $("cusApply").onclick=()=>{const t=txt.value.trim();
    if(!t){F.groups=null;F.abbr=null;F.bid="";try{localStorage.removeItem("mjrb.custom.v1")}catch(e){}fill();refresh();say("기본 직업 목록으로 돌아갔어요.");return;}
    const id=idI.value.trim();
    if(!id){say("판 id를 먼저 적어 주세요(필수).",1);idI.focus();return;}
    if(!ID_RX.test(id)){say("판 id는 영문 소문자·숫자·-만, 12자까지예요.",1);idI.focus();return;}
    const r=parse(t);if(r.err){say(r.err,1);return;}if(!r.groups.length){say("항목이 없어요.",1);return;}
    const chg=F.bid&&F.bid!==id&&F.groups&&F.groups.length;
    F.groups=r.groups;F.abbr=r.abbr;F.bid=id;fill();refresh();txt.value=toText();pv();
    say(`${r.groups.reduce((a,g)=>a+g[1].length,0)}개 항목을 적용했어요.`+(chg?" id를 바꿔서 이 판의 기존 표는 안 보여요.":""));};
  let first=true;const f0=fill;window.fill=function(){f0.apply(this,arguments);if(first&&F.groups&&F.groups.length){txt.value=toText();idI.value=F.bid||"";first=false;pv();}};
  show();theme();
})();
