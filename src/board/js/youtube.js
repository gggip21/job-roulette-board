// 유튜브 슈퍼챗 자동 집계 (설정 yt가 있을 때만 켜짐, chzzk.js의 대기 목록·인식을 같이 씀).
// 로그인(youtube.readonly)으로 본인 진행 중 방송의 채팅을 읽어 슈퍼챗(글+금액)을 "!룰렛 직업"·"!리롤" 후원으로 처리함.
// 방송 찾기 liveBroadcasts.list(1유닛) → 채팅은 streamList(연결 1번 5유닛, 서버가 밀어 줌)만 씀(5유닛/회 폴링은 하루 사용량을 빨리 써서 안 씀).
// 슈퍼스티커·멤버십에는 글이나 금액이 없어서 무시. 외화는 대략 환율(YT_RATE)로 원으로 바꿈(설정 yt.rates로 덮어쓸 수 있음).
// 토큰 교환·갱신은 Cloudflare 함수(/yt-token, /yt-refresh). 유튜브 API는 브라우저에서 직접 호출.
const YT_LS="mapleJobRouletteBoard.yt"+KSUF,YT_API="https://www.googleapis.com/youtube/v3",YT_SEARCH_EVERY=120000,YT_SEARCH_MAX=1200000;
const YT=CFG.yt&&CFG.yt.cid&&CFG.yt.tok&&CFG.yt.tok.r&&!PREVIEW&&!WEB_BAD?CFG.yt:null;
const YT_RATE={KRW:1,USD:1400,EUR:1500,JPY:9.5,GBP:1750,CAD:1000,AUD:920,CNY:195,HKD:180,TWD:44,SGD:1050,THB:41,PHP:24,MXN:75,BRL:260,INR:17};
const ytWon=(micros,cur)=>{const r=Object.assign({},YT_RATE,(YT&&YT.rates)||{})[String(cur||"").toUpperCase()];if(!(r>0))return 0;
  const won=(+micros||0)/1e6*r;return Math.round(CUR==="별풍선"?won/100:won);};
// 채팅 한 건 → 슈퍼챗이면 후원으로 넘김. 돌려주는 값: 처리했으면 true
function ytMsg(it){
  const s=it&&it.snippet;if(!s||s.type!=="superChatEvent"||!s.superChatDetails)return false;
  const d=s.superChatDetails,amt=ytWon(d.amountMicros,d.currencyCode||d.currency);
  if(!amt){chzNote(`${(it.authorDetails||{}).displayName||"익명"} · YouTube ${d.currency||d.currencyCode||"?"} 금액을 원으로 못 바꿨어요`,"YouTube");return false;}
  chzOn({payAmount:String(amt),donationText:String(d.userComment||""),donatorNickname:String((it.authorDetails||{}).displayName||"")},"YouTube");return true;
}
// 스트리밍 응답은 "[{..},\n{..}" 꼴로 조금씩 옴 → 완성된 최상위 객체만 골라냄(문자열 안의 중괄호는 무시)
function ytSplit(st,chunk){
  st.buf+=chunk;const out=[];
  for(;st.i<st.buf.length;st.i++){const c=st.buf[st.i];
    if(st.str){if(st.esc)st.esc=false;else if(c==="\\")st.esc=true;else if(c==='"')st.str=false;continue;}
    if(c==='"'){st.str=true;continue;}
    if(c==="{"){if(!st.d)st.s=st.i;st.d++;}
    else if(c==="}"){st.d--;if(!st.d){try{out.push(JSON.parse(st.buf.slice(st.s,st.i+1)))}catch(e){}st.buf=st.buf.slice(st.i+1);st.i=-1;}}}
  return out;
}
if(YT&&!SIM){ // 시뮬레이션에서는 실제 연결 없이 가짜 후원만 받음
  let tok,stop=false,retry=0,timer=0,chatId="",pageTok="",seen=[],ctl=null,t0=Date.now(),since=Date.now(),first=false;
  const rd=()=>{try{return JSON.parse(localStorage.getItem(YT_LS)||"null")}catch(e){return null}},wr=o=>{try{localStorage.setItem(YT_LS,JSON.stringify(o))}catch(e){}};
  {const s=rd();tok=s&&s.cid===YT.cid&&s.at>=(YT.at||0)?s:{cid:YT.cid,at:YT.at||0,a:YT.tok.a,r:YT.tok.r,e:YT.tok.e};}
  // 이미 처리한 채팅 id·이어받을 위치는 chatId별로 저장(새로 고침해도 같은 슈퍼챗이 두 번 안 들어가게)
  const stRd=()=>{const s=tok.pos;if(s&&s.c===chatId){pageTok=s.p||"";seen=s.s||[];return true;}pageTok="";seen=[];return false;};
  const stWr=()=>{tok.pos={c:chatId,p:pageTok,s:seen.slice(-300)};wr(tok);};
  const access=async()=>{if(Date.now()<tok.e-120000)return tok.a;
    const r=await fetch(CHZ_W+"/yt-refresh",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({refreshToken:tok.r})});const c=await r.json().catch(()=>({}));
    if(!r.ok||!c.access_token)throw {code:r.status||0,dead:r.status===400||r.status===401};
    tok={cid:YT.cid,at:Date.now(),a:c.access_token,r:c.refresh_token||tok.r,e:Date.now()+(+c.expires_in||3600)*1000,pos:tok.pos};wr(tok);return tok.a;};
  const gj=async(url)=>{const a=await access();const r=await fetch(url,{headers:{Authorization:"Bearer "+a},signal:ctl&&ctl.signal});
    if(r.ok)return r.json();let j={};try{j=await r.json()}catch(e){}const why=(((j.error||{}).errors||[])[0]||{}).reason||"";throw {code:r.status,why};};
  const later=(ms,msg,bad)=>{if(stop||timer)return;if(msg)chzSet(msg,!!bad,"YouTube");timer=setTimeout(()=>{timer=0;go();},ms);};
  const handle=items=>{let n=0;for(const it of items||[]){if(!it||!it.id||seen.includes(it.id))continue;seen.push(it.id);
    if(!first&&Date.parse((it.snippet||{}).publishedAt||0)<t0-120000)continue; // 처음 붙을 때는 지난 기록의 후원을 건드리지 않음
    if(ytMsg(it))n++;}
    if(seen.length>600)seen=seen.slice(-300);return n;};
  async function find(){
    const j=await gj(YT_API+"/liveBroadcasts?part=snippet&broadcastStatus=active&mine=true&maxResults=5");
    const b=(j.items||[]).find(x=>x.snippet&&x.snippet.liveChatId);return b?b.snippet.liveChatId:"";
  }
  async function viaStream(){ // 연결을 열어 두면 새 채팅이 밀려 옴(연결 1번 5유닛). 끊기면 마지막 위치부터 다시 이어받음
    const a=await access();ctl=new AbortController();
    const r=await fetch(YT_API+"/liveChat/messages/stream?part=snippet,authorDetails&maxResults=200&liveChatId="+encodeURIComponent(chatId)+(pageTok?"&pageToken="+encodeURIComponent(pageTok):""),{headers:{Authorization:"Bearer "+a},signal:ctl.signal});
    if(!r.ok){let j={};try{j=await r.json()}catch(e){}throw {code:r.status,why:(((j.error||{}).errors||[])[0]||{}).reason||""};}
    if(!r.body||!r.body.getReader)throw {code:-1};
    const rdr=r.body.getReader(),dec=new TextDecoder(),st={buf:"",i:0,d:0,s:0,str:false,esc:false};let got=false;
    chzSet("연결됨 · 슈퍼챗 읽는 중"+(YT.name?" · "+YT.name:""),false,"YouTube");
    for(;;){const {done,value}=await rdr.read();if(done)break;
      for(const p of ytSplit(st,dec.decode(value,{stream:true}))){got=true;retry=0;handle(p.items);if(p.nextPageToken)pageTok=p.nextPageToken;if(p.offlineAt)throw {code:403,why:"liveChatEnded"};}
      first=true;stWr();}
    if(!got)throw {code:-2}; // 아무것도 못 받고 닫힘: 잠깐 쉬었다 다시 연결(횟수 제한)
  }
  // 방송 찾기는 방송이 없을 때 2분마다 20분까지만(1회 1유닛). 그 뒤에는 편집창의 "다시 찾기"를 눌러야 함 → 켜 둔 판이 하루 사용량을 쓰지 않게
  async function go(){
    if(stop)return;
    try{
      if(!chatId){chzSet("방송 찾는 중…",false,"YouTube");chatId=await find();
        if(!chatId){
          if(Date.now()-since>=YT_SEARCH_MAX){chzSet("진행 중인 방송을 못 찾았어요 · 방송을 시작한 뒤 OBS 상호작용으로 '다시 찾기'를 눌러 다시 연결해 주세요",true,"YouTube");return;}
          return later(YT_SEARCH_EVERY,"진행 중인 방송이 없어요 · 2분마다 20분까지 찾고, 그 뒤에는 OBS 상호작용으로 '다시 찾기'를 눌러 주세요",false);}
        first=stRd();t0=Date.now();}
      await viaStream();later(1000);
    }catch(e){
      const c=e&&e.code,why=(e&&e.why)||"";
      if(e&&e.name==="AbortError")return;
      if(e&&e.dead||c===401&&why==="authError"){stop=true;chzSet("로그인이 만료됐어요 · 설정 페이지에서 다시 연결해 새 주소(파일)를 넣어 주세요. 표는 그대로예요",true,"YouTube");return;}
      if(c===401){tok.e=0;return later(500);}
      if(c===403&&/quota|dailyLimit/i.test(why)){return later(600000,"유튜브 하루 사용량을 다 썼어요 · 10분 뒤 다시 시도해요(수동 입력은 계속 쓸 수 있어요)",true);}
      if(why==="liveChatEnded"||why==="liveChatNotFound"||why==="liveChatDisabled"){chatId="";pageTok="";since=Date.now();return later(YT_SEARCH_EVERY,"방송이 끝났어요 · 다음 방송을 20분까지 기다려요(그 뒤에는 OBS 상호작용으로 '다시 찾기')",false);}
      if(why==="pageTokenInvalid"){pageTok="";return later(500);}
      if(c===-1||c===400||c===404||c===405||c===501){stop=true;chzSet("유튜브 채팅을 받을 수 없어요 · 수동으로 입력해 주세요 ("+(c===-1?"브라우저 미지원":c)+")",true,"YouTube");return;}
      if(c===403&&why==="rateLimitExceeded"){retry++;return later(Math.min(60000,5000*retry),"요청이 너무 잦아 잠시 쉬어요",true);}
      retry++;if(retry>8){stop=true;chzSet("연결이 계속 끊겨요 · OBS 상호작용으로 '다시 찾기'를 눌러 다시 연결해 주세요",true,"YouTube");return;}
      later(Math.min(60000,5000*retry),"연결이 끊겼어요 · 다시 연결 중…",true);
    }
  }
  window.ytRetry=()=>{clearTimeout(timer);timer=0;stop=false;try{ctl&&ctl.abort()}catch(e){}chatId="";retry=0;since=Date.now();go();};
  $("chzQ").addEventListener("click",e=>{if(e.target.closest("[data-ytre]"))ytRetry();});
  chzDraw();go();
}
