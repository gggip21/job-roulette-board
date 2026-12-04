// 항목 직접 정하기(주소 뒤 ?custom): 설정 groups·abbr·bid로 현황판 목록을 덮어쓰고, 표 기록을 판 id별로 따로 둠(현황판 setup.js의 CUSTOM·BID)
(function(){
  const card=$("customCard"),txt=$("cusTxt"),idI=$("cusId"),msg=$("cusMsg");
  const say=(h,bad)=>{msg.textContent=h;msg.style.color=bad?"var(--bad,#ff8b96)":"var(--hi)";};
  const ID_RX=/^[a-z0-9-]{1,12}$/;
  const show=()=>{card.style.display=/[?&]custom\b/.test(location.search)||(F.groups&&F.groups.length)?"":"none";};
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
  txt.addEventListener("input",pv);
  window.listSync=()=>{
    GROUPS=F.groups&&F.groups.length?F.groups:BASE_G;SHORT=F.groups&&F.groups.length?(F.abbr||{}):BASE_S;
    const all=new Set(GROUPS.flatMap(g=>g[1])),k=a=>(Array.isArray(a)?a:[]).filter(j=>all.has(j));
    F.banned=k(F.banned);F.liked=k(F.liked);F.spJobs=k(F.spJobs);F.spMore=(Array.isArray(F.spMore)?F.spMore:[]).map(g=>({...g,jobs:k(g&&g.jobs)}));
    show();};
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
  show();
})();
