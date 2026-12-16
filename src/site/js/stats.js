// 사용 통계: 구글 폼에 익명 한 줄만 보냄. 형식 "이벤트 | 키=값 | 키=값" (이벤트 이름이 맨 앞이라 예전 "방문"·"파일 저장" 줄과 함께 셀 수 있음).
// 모으는 것: 무작위 방문자 번호(localStorage mjrb.vid), 유입 도메인(주소·검색어 아님), 기기 종류·화면 너비 구간·브라우저 종류, 재방문 횟수, 머문 시간 구간,
// 저장·시작 때 고른 선택값(프로그램·스킨·켠 표시 항목·마감·연동 여부). IP·위치·닉네임·제목·직업 표 내용은 보내지 않음. form이 비어 있으면 아무것도 안 함
// ch: 채널명 칸(구글 폼 "채널명" 질문의 entry). 비어 있으면 이벤트 글 뒤에 " | 채널명=…"로 붙임
const STATS={form:"https://docs.google.com/forms/d/e/1FAIpQLSdKfOT7gjcumEBwhZSlSDohkgcvwmj3x0xkf_gHG2w-AcNlag/formResponse",ev:"entry.913694668",id:"entry.141047171",aw:"entry.350023809",gd:"entry.914638308",ch:"entry.1473009807"};
(function(){
  const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;};
  const had=!!ls("mjrb.vid");
  const vid=()=>{let v=ls("mjrb.vid");if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);ls("mjrb.vid",v);}return v||"";};
  const off=()=>!STATS.form||!STATS.ev||/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==="file:";
  // o.anon: 방문자 번호를 넣지 않음(채널명과 이용 기록을 잇지 않으려고), o.ch: 채널명(SOOP은 방송국명)
  const send=(k,f,o)=>{if(off())return;o=o||{};
    const b={};if(o.ch&&!STATS.ch)k+=" | 채널명="+String(o.ch).replace(/[|]/g,"/").slice(0,60);b[f||STATS.ev]=k;if(!o.anon)b[STATS.id]=vid();if(o.ch&&STATS.ch)b[STATS.ch]=String(o.ch).slice(0,60);
    try{fetch(STATS.form,{method:"POST",mode:"no-cors",keepalive:true,body:new URLSearchParams(b)}).catch(()=>{});}catch(e){}};
  // 같은 방문자가 같은 버튼을 30초 안에 또 누르면 한 번만 셈
  const once=(k,ms)=>{const t=Date.now(),key="mjrb.t."+k,p=+ls(key)||0;if(t-p<(ms||30000))return false;ls(key,String(t));return true;};
  const line=(ev,o)=>ev+(o?Object.keys(o).filter(k=>o[k]!==""&&o[k]!=null).map(k=>" | "+k+"="+o[k]).join(""):"");
  const log=(ev,o,f)=>{if(once(ev+(f||""))) send(line(ev,o),f);};

  const ref=()=>{try{const s=new URLSearchParams(location.search).get("src");if(s)return s.slice(0,20).replace(/[|=\s]/g,"");}catch(e){}
    try{if(!document.referrer)return "직접";const h=new URL(document.referrer).hostname.replace(/^www\./,"");return h===location.hostname?"직접":h.slice(0,40);}catch(e){return "직접";}};
  const dev=()=>{const u=navigator.userAgent,w=innerWidth;return /iPad|Tablet/i.test(u)||(w>=700&&w<1000&&/Mobi|Android/i.test(u))?"태블릿":/Mobi|Android|iPhone/i.test(u)?"모바일":"PC";};
  const wb=()=>{const w=Math.max(screen.width||0,innerWidth);return w<600?"~599":w<1000?"600~999":w<1400?"1000~1399":w<1900?"1400~1899":"1900~";};
  const br=()=>{const u=navigator.userAgent;return /Whale/i.test(u)?"웨일":/Edg\//.test(u)?"엣지":/SamsungBrowser/i.test(u)?"삼성":/Firefox/i.test(u)?"파이어폭스":/Chrome|CriOS/.test(u)?"크롬":/Safari/.test(u)?"사파리":"기타";};
  const sel=()=>{try{const c=typeof F==="object"?F:{},on=Object.keys(c.show||{}).filter(k=>c.show[k]).join(",");
    return {prog:document.body.classList.contains("fs")?"프릭샷":"OBS",skin:c.skin||"기본",show:on,only:c.page&&c.page.only?"Y":"",dday:c.dday&&c.dday.on?"Y":"",link:["chz","soop","yt"].filter(k=>c[k]).join(",")};}catch(e){return {};}};
  window.mjrbStat=(k,o)=>send(k,null,o); // 치지직·유튜브·SOOP 연결·해제 때 한 줄 보냄(chzzk.js)

  const t0=Date.now();let acted="";
  const n=(+ls("mjrb.n")||0)+1;
  try{if(!sessionStorage.getItem("mjrb.vis")){sessionStorage.setItem("mjrb.vis","1");ls("mjrb.n",String(n));send(line("방문",{ref:ref(),dev:dev(),w:wb(),br:br(),ret:had?"재방문":"처음",n:n}));}}catch(e){send(line("방문",{ref:ref(),dev:dev()}));}

  $("webBtn").addEventListener("click",()=>{acted+="바로";log("바로 시작하기",sel());});
  $("saveBtn").addEventListener("click",()=>{acted+="저장";log("파일 저장",sel());});
  document.addEventListener("mjrb-promo",e=>log("클릭",{post:e.detail.slug},e.detail.pos?STATS.gd:STATS.aw)); // 맨 위 공략 배너 클릭 (promo.js)

  // 페이지를 떠나거나 탭을 숨길 때 머문 시간 구간을 한 번만 보냄
  let left=false;
  const bye=()=>{if(left)return;left=true;const s=(Date.now()-t0)/1000;
    send(line("체류",{t:s<10?"~10초":s<30?"10~30초":s<60?"30~60초":s<180?"1~3분":s<600?"3~10분":"10분~",act:acted?(acted.indexOf("저장")>=0?"저장":"시작"):"없음"}));};
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")bye();});
  addEventListener("pagehide",bye);
})();
