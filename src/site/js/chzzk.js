// 후원 자동 집계 연결(BETA): 여기서 치지직·SOOP에 로그인해 토큰을 받아 설정(F.chz·F.soop)에 넣으면, 바로 시작하기 주소·저장 파일에 같이 들어가 현황판이 후원을 받음.
// 토큰 교환은 비밀 키를 가진 Cloudflare 함수(CHZ_W)가 대신함. 카드는 주소에 ?chz를 붙여 한 번 열어 본 브라우저, 이미 연결한 사람에게만 보임(정식 공개 전).
// SOOP_CID는 SOOP 앱 심사(Consent) 승인 뒤 채우면 SOOP 연결 버튼이 열림.
(function(){
  const CID="54cf8564-fe50-4637-8ebf-182971ac2e89",SOOP_CID="",CHZ_W="https://roulette-token.gggip21.workers.dev",RED="https://gggip21.github.io/job-roulette-board/",SK="mjrb.chz.state",PK="mjrb.chz.plat",GATE="mjrb.chz";
  let gate=false;try{if(new URLSearchParams(location.search).has("chz"))localStorage.setItem(GATE,"1");gate=!!localStorage.getItem(GATE);}catch(e){}
  const show=(id,on)=>{$(id).style.display=on?"":"none";};
  window.chzRender=()=>{const c=F.chz,so=F.soop;show("chzCard",gate||!!c||!!so);if(!(gate||c||so))return;
    $("chzLogin").textContent=c?"다시 연결":"연결";show("chzOut",!!c);$("chzInfo").textContent=c?c.name||"연결됨":"연결 안 됨";
    $("soopLogin").textContent=so?"다시 연결":"연결";show("soopLogin",!!SOOP_CID);show("soopOut",!!so);
    $("soopInfo").innerHTML=so?"연결됨":SOOP_CID?"연결 안 됨":'<span class="soon">개발 중</span> 심사 진행 중';
    show("chzModeRow",!!(c||so));if(c||so)$("chzMode").value=((c||so).mode)==="queue"?"queue":"auto";};
  // 로그인 결과를 저장: 설정 불러오기(loadF)보다 먼저 끝날 수도 있어서 저장된 설정에도 직접 넣음
  const put=(key,v)=>{try{const s=JSON.parse(localStorage.getItem(KEY)||"{}");s[key]=v;localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}F[key]=v;if(TEMPLATE)refresh();else chzRender();};
  const mark=p=>{try{sessionStorage.setItem(PK,p);}catch(e){}};
  $("chzLogin").onclick=()=>{const st=Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");try{sessionStorage.setItem(SK,st);}catch(e){}mark("chz");
    location.href="https://chzzk.naver.com/account-interlock?clientId="+encodeURIComponent(CID)+"&redirectUri="+encodeURIComponent(RED)+"&state="+encodeURIComponent(st);};
  $("soopLogin").onclick=()=>{if(!SOOP_CID)return;mark("soop");location.href="https://openapi.sooplive.com/auth/code?client_id="+encodeURIComponent(SOOP_CID)+"&scope="+encodeURIComponent("broad_access_chatinfo");};
  const out=(k,n)=>()=>{put(k,null);toast(`${n} 연결을 끊었어요 · 이미 만든 주소·파일에는 연결 정보가 남아 있어요. 새로 만들어 쓰세요`,4200);};
  $("chzOut").onclick=out("chz","치지직");$("soopOut").onclick=out("soop","SOOP");
  $("chzMode").onchange=e=>{const v=e.target.value;if(F.chz){F.chz.mode=v;put("chz",F.chz);}if(F.soop){F.soop.mode=v;put("soop",F.soop);}}; // 방식은 판 하나에 하나라 같이 바꿈
  const post=async(path,body)=>{const r=await fetch(CHZ_W+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(path+" "+r.status);return j.content||j;};
  const sharedMode=()=>((F.chz||F.soop||{}).mode)==="queue"?"queue":"auto"; // 기본은 자동 적용(예외는 확인)
  (async()=>{
    const q=new URLSearchParams(location.search),code=q.get("code");if(!code)return;
    let plat="";try{plat=sessionStorage.getItem(PK)||"";sessionStorage.removeItem(PK);}catch(e){}
    const st=q.get("state"),ok=st&&st===sessionStorage.getItem(SK);try{sessionStorage.removeItem(SK);}catch(e){}
    history.replaceState(null,"",location.pathname);
    try{localStorage.setItem(GATE,"1");gate=true;}catch(e){}
    if(plat==="soop"){ // SOOP: 인증 코드만 돌아옴
      try{
        const t=await post("/soop-token",{code});
        put("soop",{cid:SOOP_CID,name:"",mode:sharedMode(),at:Date.now(),rate:100,tok:{a:t.access_token,r:t.refresh_token,e:Date.now()+(+t.expires_in||28800)*1000}});
        if(window.mjrbStat)window.mjrbStat("SOOP 연결");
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
      put("chz",{id:me.channelId,name:me.channelName||"",mode:prev,at:Date.now(),tok:{a:t.accessToken,r:t.refreshToken,e:Date.now()+(+t.expiresIn||86400)*1000}});
      if(window.mjrbStat)window.mjrbStat("치지직 연결 | "+(me.channelName||"")+" | "+me.channelId);
      toast("치지직에 연결했어요 · 바로 시작하기 주소나 파일을 새로 받아 쓰세요",4200);
    }catch(e){toast("치지직 연결에 실패했어요. 잠시 뒤 다시 시도해 주세요",4000);}
  })();
  chzRender();
})();
