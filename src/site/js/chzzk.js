// 후원 자동 집계 연결(BETA): 여기서 치지직·SOOP에 로그인해 토큰을 받아 설정(F.chz·F.soop)에 넣으면, 바로 시작하기 주소·저장 파일에 같이 들어가 현황판이 후원을 받음.
// 토큰 교환은 비밀 키를 가진 Cloudflare 함수(CHZ_W)가 대신함.
// SOOP 앱은 2026-12-09 심사(Consent) 승인. 실제 방송에서 확인하기 전이라 SOOP_OPEN=false로 두고, 주소에 ?sooptest를 붙여 연 브라우저에서만 연결 버튼이 열림(확인 뒤 true로).
// 세 플랫폼 모두 줄마다 "자동 집계 이용 안내 확인"과 "채널명(SOOP은 방송국명) 조회·보관 동의" 두 개를 체크해야 연결됨.
// 체크 시각은 localStorage mjrb.<플랫폼>.use / mjrb.<플랫폼>.agree.
// 통계 폼에는 연결·해제 때 채널명·방송국명만(ID X, 방문자 번호 X) 보냄. ID는 브라우저 안에서만 씀.
(function(){
  const CID="54cf8564-fe50-4637-8ebf-182971ac2e89",SOOP_APP="61a6a9a2d4fab609748d816d4ad2250b",SOOP_OPEN=false,YT_CID="172670290554-k9sfd1bsi610tb3rkn9r3gshv0pjc5q0.apps.googleusercontent.com",CHZ_W="https://roulette-token.gggip21.workers.dev",RED="https://gggip21.github.io/job-roulette-board/",SK="mjrb.chz.state",PK="mjrb.chz.plat",GATE="mjrb.chz",AG=k=>"mjrb."+k+".agree",UG=k=>"mjrb."+k+".use";
  let soopT=false;try{if(/[?&]sooptest(?:[=&]|$)/.test(location.search))localStorage.setItem("mjrb.soop.test","1");soopT=!!localStorage.getItem("mjrb.soop.test");}catch(e){}
  const SOOP_CID=SOOP_OPEN||soopT?SOOP_APP:"";
  let gate=false;try{gate=true;}catch(e){}
  const show=(id,on)=>{$(id).style.display=on?"":"none";};
  const both=k=>$(k+"Use").checked&&$(k+"Agree").checked;
  window.chzRender=()=>{const c=F.chz,so=F.soop,yt=F.yt;show("chzCard",gate||!!c||!!so||!!yt);if(!(gate||c||so||yt))return;
    const ytOpen=!!YT_CID;
    $("ytLogin").textContent=!ytOpen?"심사 중":yt?"다시 연결":"연결";show("ytLogin",ytOpen||!yt);show("ytOut",!!yt);show("ytNote",ytOpen&&!yt);
    $("ytLogin").classList.toggle("dim",!ytOpen||!both("yt"));show("ytAgreeBox",!yt||!both("yt"));
    $("chzLogin").classList.toggle("dim",!both("chz"));show("chzAgreeBox",!c||!both("chz"));
    $("ytInfo").innerHTML=yt?yt.name||"연결됨":ytOpen?"연결 안 됨":'<span class="soon">심사 중</span> API 사용 심사 진행 중';
    $("chzLogin").textContent=c?"다시 연결":"연결";show("chzOut",!!c);$("chzInfo").textContent=c?c.name||"연결됨":"연결 안 됨";
    $("soopLogin").textContent=!SOOP_CID?"준비 중":so?"다시 연결":"연결";show("soopLogin",!!SOOP_CID||!so);show("soopOut",!!so);
    $("soopLogin").classList.toggle("dim",!SOOP_CID||!both("soop"));show("soopAgreeBox",!so||!both("soop"));
    $("soopInfo").textContent=so?so.name||"연결됨":SOOP_CID?"연결 안 됨":"연결 준비 중";
    show("chzModeRow",!!(c||so||yt));if(c||so||yt)$("chzMode").value=((c||so||yt).mode)==="queue"?"queue":"auto";};
  // 로그인 결과를 저장: 설정 불러오기(loadF)보다 먼저 끝날 수도 있어서 저장된 설정에도 직접 넣음
  const put=(key,v)=>{try{const s=JSON.parse(localStorage.getItem(KEY)||"{}");s[key]=v;localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}F[key]=v;if(TEMPLATE)refresh();else chzRender();};
  const mark=p=>{try{sessionStorage.setItem(PK,p);window.CUSTOM_PAGE?sessionStorage.setItem("mjrb.ret","custom.html"):sessionStorage.removeItem("mjrb.ret");}catch(e){}}; // 로그인은 돌아오는 주소가 첫 화면 하나뿐이라, 커스텀에서 시작했으면 돌아와서 custom.html로 보냄(index.html 머리의 redir)
  // 동의: 체크 상태를 기억하고, 전문 보기는 펼치기/접기
  const NAMEW={chz:"채널명",soop:"방송국명",yt:"채널명"};
  const agreed=k=>{const m=!$(k+"Use").checked?"자동 집계를 쓰려면 자동 집계 이용 안내를 확인해 주세요.":!$(k+"Agree").checked?`자동 집계를 쓰려면 ${NAMEW[k]} 조회·보관에 동의해 주세요.`:"";
    if(!m)return true;$(k+"AgreeMsg").textContent=m;show(k+"AgreeMsg",true);return false;};
  const tsOf=key=>{try{return +localStorage.getItem(key)||0;}catch(e){return 0;}};
  const agreedAt=k=>tsOf(AG(k)),usedAt=k=>tsOf(UG(k));
  const tog=(btn,box)=>{$(btn).onclick=()=>{const o=$(box).style.display==="none";show(box,o);$(btn).textContent=o?"접기":"전문 보기";$(btn).setAttribute("aria-expanded",o?"true":"false");};};
  ["chz","soop","yt"].forEach(k=>{
    [[k+"Use",UG(k)],[k+"Agree",AG(k)]].forEach(([id,key])=>{
      try{$(id).checked=!!localStorage.getItem(key);}catch(e){}
      $(id).onchange=e=>{try{e.target.checked?localStorage.setItem(key,String(Date.now())):localStorage.removeItem(key);}catch(x){}show(k+"AgreeMsg",false);chzRender();};});
    tog(k+"UseBtn",k+"UseTerms");tog(k+"TermsBtn",k+"Terms");
  });
  $("chzLogin").onclick=()=>{if(!agreed("chz"))return;const st=Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");try{sessionStorage.setItem(SK,st);}catch(e){}mark("chz");
    location.href="https://chzzk.naver.com/account-interlock?clientId="+encodeURIComponent(CID)+"&redirectUri="+encodeURIComponent(RED)+"&state="+encodeURIComponent(st);};
  $("soopLogin").onclick=()=>{if(!agreed("soop"))return;
    if(!SOOP_CID)return toast("SOOP 연결은 준비 중이에요. 곧 열려요",3200);mark("soop");location.href="https://openapi.sooplive.com/auth/code?client_id="+encodeURIComponent(SOOP_CID)+"&scope="+encodeURIComponent("broad_access_chatinfo user_stationinfo");};
  $("ytLogin").onclick=()=>{if(!agreed("yt"))return;if(!YT_CID)return toast("유튜브 API 사용 심사 중이라 아직 연결할 수 없어요",3200);const st=Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");try{sessionStorage.setItem(SK,st);}catch(e){}mark("yt");
    location.href="https://accounts.google.com/o/oauth2/v2/auth?response_type=code&access_type=offline&prompt=consent&client_id="+encodeURIComponent(YT_CID)+"&redirect_uri="+encodeURIComponent(RED)+"&scope="+encodeURIComponent("https://www.googleapis.com/auth/youtube.readonly")+"&state="+encodeURIComponent(st);};
  // 끊기: 삭제 요청 줄(채널명·방송국명만, ID와 방문자 번호 없이)을 먼저 보내고 토큰을 지운 뒤, 남은 주소·파일 정리 안내 창을 띄움
  const REVOKE={chz:"치지직 계정 설정에서 <b>메이플 직업 룰렛 현황판</b> 앱 연결을 해제하세요. 남은 주소·파일도 더는 작동하지 않아요.",
    soop:"SOOP 계정 설정에서 <b>메이플 직업 룰렛 현황판</b> 앱 연결을 해제하세요. 남은 주소·파일도 더는 작동하지 않아요.",
    yt:"구글 계정의 <b>보안 → 서드 파티 앱 및 서비스</b>에서 이 앱의 접근 권한을 삭제하세요. 남은 주소·파일도 더는 작동하지 않아요."};
  const outOpen=o=>{$("outModal").classList.toggle("hide",!o);document.body.style.overflow=o?"hidden":"";};
  $("outX").onclick=()=>outOpen(false);$("outModal").onclick=e=>{if(e.target===$("outModal"))outOpen(false);};
  addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("outModal").classList.contains("hide"))outOpen(false);});
  const out=(k,n)=>()=>{const v=F[k];
    if(window.mjrbStat)window.mjrbStat(n+" 해제",{ch:(v&&v.agreeAt&&v.name)||"",anon:true}); // 동의 전(예전)에 연결한 판은 채널명을 보내지 않음
    put(k,null);$("outName").textContent=n;$("outRevoke").innerHTML=REVOKE[k];outOpen(true);};
  $("chzOut").onclick=out("chz","치지직");$("soopOut").onclick=out("soop","SOOP");$("ytOut").onclick=out("yt","유튜브");
  $("chzMode").onchange=e=>{const v=e.target.value;if(F.chz){F.chz.mode=v;put("chz",F.chz);}if(F.soop){F.soop.mode=v;put("soop",F.soop);}if(F.yt){F.yt.mode=v;put("yt",F.yt);}}; // 방식은 판 하나에 하나라 같이 바꿈
  const post=async(path,body)=>{const r=await fetch(CHZ_W+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(path+" "+r.status);return j.content||j;};
  // SOOP 방송국명 조회 — "방송국 정보 조회"(user/stationinfo) 권한으로 받은 값 중 이름(user_nick)만 씀. 프로필·최근 방송일·애청자 수는 읽지도 저장하지도 않음
  const soopName=async tok=>{const r=await fetch("https://openapi.sooplive.com/user/stationinfo",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({access_token:tok})});
    const j=await r.json().catch(()=>({}));return String(((j&&j.data)||{}).user_nick||"").slice(0,60);};
  const sharedMode=()=>((F.chz||F.soop||F.yt||{}).mode)==="queue"?"queue":"auto"; // 기본은 자동 적용(예외는 확인)
  (async()=>{
    const q=new URLSearchParams(location.search),code=q.get("code");if(!code)return;
    let plat="";try{plat=sessionStorage.getItem(PK)||"";sessionStorage.removeItem(PK);}catch(e){}
    const st=q.get("state"),ok=st&&st===sessionStorage.getItem(SK);try{sessionStorage.removeItem(SK);}catch(e){}
    history.replaceState(null,"",location.pathname);
    try{localStorage.setItem(GATE,"1");gate=true;}catch(e){}
    if(plat==="yt"){ // 구글: 코드와 state가 돌아옴. 토큰은 함수가 교환, 채널 이름은 유튜브에서 직접 받음
      if(!ok)return toast("유튜브 로그인 확인 값이 달라요. 다시 시도해 주세요",4000);
      try{
        const t=await post("/yt-token",{code});
        const r=await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",{headers:{Authorization:"Bearer "+t.access_token}}),j=await r.json().catch(()=>({})),ch=(j.items||[])[0];
        if(!r.ok||!ch)throw new Error("channel "+r.status);
        if(!t.refresh_token)throw new Error("no refresh");
        const prev=F.yt&&F.yt.id===ch.id?F.yt.mode:sharedMode();
        put("yt",{cid:YT_CID,id:ch.id,name:(ch.snippet||{}).title||"",mode:prev,at:Date.now(),agreeAt:agreedAt("yt"),useAt:usedAt("yt"),tok:{a:t.access_token,r:t.refresh_token,e:Date.now()+(+t.expires_in||3600)*1000}});
        if(window.mjrbStat)window.mjrbStat("유튜브 연결",{ch:(ch.snippet||{}).title||"",anon:true});
        toast("유튜브에 연결했어요 · 바로 시작하기 주소나 파일을 새로 받아 쓰세요",4200);
      }catch(e){toast("유튜브 연결에 실패했어요. 채널이 있는 계정인지 확인하고 다시 시도해 주세요",4200);}
      return;
    }
    if(plat==="soop"){ // SOOP: 인증 코드만 돌아옴
      try{
        const t=await post("/soop-token",{code});
        const name=await soopName(t.access_token).catch(()=>"");
        put("soop",{cid:SOOP_CID,name,mode:sharedMode(),at:Date.now(),agreeAt:agreedAt("soop"),useAt:usedAt("soop"),rate:100,tok:{a:t.access_token,r:t.refresh_token,e:Date.now()+(+t.expires_in||28800)*1000}});
        if(window.mjrbStat)window.mjrbStat("SOOP 연결",{ch:name,anon:true});
        toast("SOOP에 연결했어요 · 바로 시작하기 주소나 파일을 새로 받아 쓰세요",4200);
      }catch(e){toast("SOOP 연결에 실패했어요. 잠시 뒤 다시 시도해 주세요",4000);}
      return;
    }
    if(!st)return;
    if(!ok)return toast("치지직 로그인 확인 값이 달라요. 다시 시도해 주세요",4000);
    try{
      const t=await post("/token",{code,state:st});
      const r=await fetch(CHZ_W+"/me",{headers:{Authorization:"Bearer "+t.accessToken}}),j=await r.json().catch(()=>({})),me=j.content||j;
      if(!r.ok||!me.channelId)throw new Error("me "+r.status);
      const prev=F.chz&&F.chz.id===me.channelId?F.chz.mode:sharedMode();
      put("chz",{id:me.channelId,name:me.channelName||"",mode:prev,at:Date.now(),agreeAt:agreedAt("chz"),useAt:usedAt("chz"),tok:{a:t.accessToken,r:t.refreshToken,e:Date.now()+(+t.expiresIn||86400)*1000}});
      if(window.mjrbStat)window.mjrbStat("치지직 연결",{ch:me.channelName||"",anon:true});
      toast("치지직에 연결했어요 · 바로 시작하기 주소나 파일을 새로 받아 쓰세요",4200);
    }catch(e){toast("치지직 연결에 실패했어요. 잠시 뒤 다시 시도해 주세요",4000);}
  })();
  chzRender();
})();
