// SOOP 별풍선 자동 집계 (설정 soop가 있을 때만 켜짐, chzzk.js의 대기 목록·인식을 같이 씀).
// 별풍선 이벤트(BALLOON_GIFTED)에는 후원 글이 없어서, 같은 사람이 채팅에 쓴 "!룰렛 직업"·"!핀볼 직업"·"!리롤"과 60초 안에 짝지음(채팅이 먼저든 별풍선이 먼저든).
// 별풍선 개수는 rate(기본 1개=100원)로 판 단위에 맞춤. 채팅 SDK는 본인 방송에만 접속하고, 토큰은 Cloudflare 함수가 비밀 키로 교환·갱신.
// 승인(Consent 심사) 전에는 실제 이벤트로 시험하지 못해서, 문서(Chat SDK) 기준으로 만들고 가짜 이벤트로 처리 부분만 확인함.
const SOOP_LS="mapleJobRouletteBoard.soop"+KSUF,SOOP_SDK="https://static.sooplive.com/build/chat-sdk/sooplive-chat-sdk.js",SOOP_KEEP=60000;
const soopRate=()=>Math.max(0,+(SOOP&&SOOP.rate))||(CUR==="별풍선"?1:100);
const sCmd=new Map(),sPend=[]; // 사용자 ID → 최근 명령 채팅 / 짝을 기다리는 별풍선
function soopMsg(u,nick,text){
  if(!u||!(CHZ_VOTE.test(text)||CHZ_RR.test(text)||CHZ_DEC.test(text)||CHZ_PICK.test(text)))return;const now=Date.now();
  const i=sPend.findIndex(x=>x.u===u&&now-x.t<=SOOP_KEEP);
  if(i>=0){const p=sPend.splice(i,1)[0];chzOn({payAmount:String(Math.round(p.count*soopRate())),donationText:text,donatorNickname:p.nick||nick},"SOOP");return;}
  sCmd.set(u,{text,t:now});
}
function soopBalloon(u,nick,count){
  count=Math.round(+count||0);if(!u||count<=0)return;const now=Date.now(),c=sCmd.get(u);
  if(c&&now-c.t<=SOOP_KEEP){sCmd.delete(u);chzOn({payAmount:String(Math.round(count*soopRate())),donationText:c.text,donatorNickname:nick},"SOOP");return;}
  for(let i=sPend.length-1;i>=0;i--)if(now-sPend[i].t>SOOP_KEEP)sPend.splice(i,1);
  sPend.push({u,nick,count,t:now}); // 명령 채팅이 곧 올 수 있음(안 오면 일반 별풍선이라 무시)
}
if(SOOP){
  let tok,stop=false,chat=null,retry=0,timer=0;
  const rd=()=>{try{return JSON.parse(localStorage.getItem(SOOP_LS)||"null")}catch(e){return null}},wr=t=>{try{localStorage.setItem(SOOP_LS,JSON.stringify(t))}catch(e){}};
  {const s=rd();tok=s&&s.cid===SOOP.cid&&s.at>=(SOOP.at||0)?s:{cid:SOOP.cid,at:SOOP.at||0,a:SOOP.tok.a,r:SOOP.tok.r,e:SOOP.tok.e};}
  const access=async()=>{if(Date.now()<tok.e-120000)return tok.a;
    const r=await fetch(CHZ_W+"/soop-refresh",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({refreshToken:tok.r})});const c=await r.json().catch(()=>({}));
    if(!r.ok||!c.access_token)throw {code:r.status||0};tok={cid:SOOP.cid,at:Date.now(),a:c.access_token,r:c.refresh_token||tok.r,e:Date.now()+(+c.expires_in||28800)*1000};wr(tok);return tok.a;};
  const lib=()=>window.SOOP&&window.SOOP.ChatSDK?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src=SOOP_SDK;s.onload=ok;s.onerror=()=>no({code:0});document.head.appendChild(s);});
  const again=()=>{if(stop||timer)return;try{chat&&chat.disconnect()}catch(e){}chat=null;retry++;chzSet("연결이 끊겼어요 · 다시 연결 중…",true,"SOOP");timer=setTimeout(()=>{timer=0;connect();},Math.min(30000,3000*retry));};
  async function connect(){
    if(stop)return;chzSet("연결 중…",false,"SOOP");
    try{
      const a=await access();await lib();
      chat=new window.SOOP.ChatSDK(SOOP.cid);chat.init();chat.setAuth(a);
      chat.handleMessageReceived((action,m)=>{if(!m)return;
        if(action==="MESSAGE")soopMsg(m.userId,m.userNickname,String(m.message||""));
        else if(action==="BALLOON_GIFTED"&&!m.fromVod)soopBalloon(m.userId,m.userNickname,m.count);});
      chat.handleChatClosed(again);chat.handleError((code,msg)=>{if(/auth|token|401|403/i.test(String(code)+" "+String(msg))){stop=true;chzSet("로그인이 만료됐어요 · 설정 페이지에서 다시 연결해 주세요",true,"SOOP");}else again();});
      await chat.connect();retry=0;chzSet("연결됨"+(SOOP.name?" · "+SOOP.name:""),false,"SOOP");
    }catch(e){
      if(e&&(e.code===400||e.code===401||e.code===403)){stop=true;chzSet("로그인이 만료됐어요 · 설정 페이지에서 다시 연결해 주세요",true,"SOOP");return;}
      again();
    }
  }
  chzRe["SOOP"]=()=>{clearTimeout(timer);timer=0;stop=false;retry=0;try{chat&&chat.disconnect()}catch(e){}chat=null;connect();};
  chzDraw();connect();
}
