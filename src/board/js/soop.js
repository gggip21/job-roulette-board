// SOOP 별풍선 자동 집계 (설정 soop가 있을 때만 켜짐, chzzk.js의 대기 목록·인식을 같이 씀).
// 별풍선 이벤트(BALLOON_GIFTED)에는 후원 글이 없어서, 별풍선을 보낸 사람이 그 뒤 60초 안에 채팅에 쓴 "!룰렛 직업"·"!핀볼 직업"·"!리롤"과 짝지음. 별풍선보다 먼저 쓴 채팅은 받지 않음(채팅만 쳐 두고 나중에 보낸 별풍선이 엉뚱하게 붙는 것 방지).
// 별풍선 개수는 rate(기본 1개=100원)로 판 단위에 맞춤. 채팅 SDK는 본인 방송에만 접속하고, 토큰은 Cloudflare 함수가 비밀 키로 교환·갱신.
// 채팅 SDK(2026-12 기준 원본 확인): 문서 예시의 init()은 없고, 수신 함수·연결 상태를 SDK 안 한 곳에 두었다가 연결이 닫히면 없애 버려서 같은 SDK로는 다시 붙어도 아무것도 못 받음 → 연결할 때마다 SDK를 새로 불러옴.
// 방송 전에는 connect()가 broadcast-not-started 오류를 내므로 "방송 대기 중"으로 두고 30초마다 다시 확인. 실제 방송에서의 확인은 아직 못 함.
const SOOP_LS="mapleJobRouletteBoard.soop"+KSUF,SOOP_SDK="https://static.sooplive.com/build/chat-sdk/sooplive-chat-sdk.js",SOOP_KEEP=60000;
const soopRate=()=>CUR==="별풍선"?1:(+(SOOP&&SOOP.rate)>0?+SOOP.rate:100); // 판 단위가 별풍선이면 개수 그대로, 아니면 1개=100(설정 rate)
const sPend=[]; // 짝을 기다리는 별풍선(보낸 사람 ID·닉네임·개수·시각). 메모리에만 있고 60초가 지나면 버림
const sClean=now=>{for(let i=sPend.length-1;i>=0;i--)if(now-sPend[i].t>SOOP_KEEP)sPend.splice(i,1);};
function soopMsg(u,nick,text){
  if(!u||!(CHZ_VOTE.test(text)||CHZ_RR.test(text)||CHZ_DEC.test(text)||CHZ_PICK.test(text)))return;const now=Date.now();sClean(now);
  const i=sPend.findIndex(x=>x.u===u);if(i<0)return; // 먼저 온 별풍선이 없으면 명령 채팅은 무시
  const p=sPend.splice(i,1)[0];chzOn({payAmount:String(Math.round(p.count*soopRate())),donationText:text,donatorNickname:p.nick||nick},"SOOP");
}
function soopBalloon(u,nick,count){
  count=Math.round(+count||0);if(!u||count<=0)return;const now=Date.now();sClean(now);
  sPend.push({u,nick,count,t:now}); // 명령 채팅이 60초 안에 오면 짝지음(안 오면 일반 별풍선이라 버림)
}
if(SOOP&&!SIM){ // 시뮬레이션에서는 실제 연결 없이 가짜 이벤트만 받음
  let tok,stop=false,chat=null,retry=0,timer=0,gen=0,forced=false,waiting=false;
  const rd=()=>{try{return JSON.parse(localStorage.getItem(SOOP_LS)||"null")}catch(e){return null}},wr=t=>{try{localStorage.setItem(SOOP_LS,JSON.stringify(t))}catch(e){}};
  {const s=rd();tok=s&&s.cid===SOOP.cid&&s.at>=(SOOP.at||0)?s:{cid:SOOP.cid,at:SOOP.at||0,a:SOOP.tok.a,r:SOOP.tok.r,e:SOOP.tok.e};}
  const access=async()=>{if(Date.now()<tok.e-120000)return tok.a;
    const r=await fetch(CHZ_W+"/soop-refresh",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({refreshToken:tok.r})});const c=await r.json().catch(()=>({}));
    if(!r.ok||!c.access_token)throw {code:r.status||0};tok={cid:SOOP.cid,at:Date.now(),a:c.access_token,r:c.refresh_token||tok.r,e:Date.now()+(+c.expires_in||28800)*1000};wr(tok);return tok.a;};
  const lib=()=>new Promise((ok,no)=>{const o=document.getElementById("soopSdk");if(o)o.remove();const s=document.createElement("script");s.id="soopSdk";s.src=SOOP_SDK;
    s.onload=()=>window.SOOP&&window.SOOP.ChatSDK?ok():no({code:0});s.onerror=()=>no({code:0});document.head.appendChild(s);}); // 매번 새로 불러와 SDK 안 상태를 처음으로
  const drop=()=>{try{chat&&chat.disconnect()}catch(e){}chat=null;};
  const expired=()=>{stop=true;drop();chzSet("로그인이 만료됐어요 · 설정 페이지에서 다시 연결해 새 주소(파일)를 넣어 주세요. 표는 그대로예요",true,"SOOP");};
  const later=(ms,t,bad)=>{if(stop||timer)return;drop();chzSet(t,bad,"SOOP");timer=setTimeout(()=>{timer=0;connect();},ms);};
  const again=()=>{if(stop||timer)return;waiting=false;retry++;later(Math.min(30000,3000*retry),"연결이 끊겼어요 · 다시 연결 중…",true);};
  const idle=()=>{retry=0;waiting=true;later(30000,"방송 대기 중 · 방송을 켜면 연결돼요",false);};
  const fail=e=>{const cd=e&&e.code;
    if(cd===400||cd===401||cd===403)return expired();
    if(cd==="broadcast-not-started")return idle();
    if(cd==="invalid-chat-info"&&!forced){forced=true;tok.e=0;} // 토큰이 막혔을 수 있어 한 번은 새로 받아 봄(갱신이 거절되면 만료 안내)
    again();};
  async function connect(){
    if(stop)return;const my=++gen;if(!retry&&!waiting)chzSet("연결 중…",false,"SOOP"); // 방송 대기 중에는 문구가 깜빡이지 않게
    try{
      const a=await access();await lib();if(my!==gen||stop)return;
      const c=new window.SOOP.ChatSDK(SOOP.cid);chat=c;if(typeof c.init==="function")c.init();c.setAuth(a);
      c.handleMessageReceived((action,m)=>{if(my!==gen||!m)return;
        if(action==="MESSAGE")soopMsg(m.userId,m.userNickname,String(m.message||""));
        else if(action==="BALLOON_GIFTED"&&!m.fromVod)soopBalloon(m.userId,m.userNickname,m.count);});
      c.handleChatClosed(()=>{if(my===gen)again();}); // 방송이 끝나면 오류(broadcast-not-started)가 먼저 와서 대기 중으로 바뀌고, 이 호출은 그대로 지나감
      c.handleError((err,msg)=>{if(my!==gen)return;fail(err&&typeof err==="object"?err:{code:String(err||""),message:String(msg||"")});});
      await c.connect();if(my!==gen||stop)return;retry=0;forced=false;waiting=false;chzSet("연결됨"+(SOOP.name?" · "+SOOP.name:""),false,"SOOP");
    }catch(e){if(my===gen)fail(e);}
  }
  chzRe["SOOP"]=()=>{clearTimeout(timer);timer=0;stop=false;retry=0;forced=false;waiting=false;drop();connect();};
  chzDraw();connect();
}
