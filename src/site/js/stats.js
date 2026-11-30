// 사용 통계: 구글 폼에 익명 한 줄(방문·바로 시작하기·파일 저장·맨 위 배너 클릭)과 무작위 방문자 번호만 보냄(IP·이름과 무관, 사람 수를 세는 용도). 내용·설정·닉네임은 보내지 않음. form이 비어 있으면 아무것도 안 함
const STATS={form:"https://docs.google.com/forms/d/e/1FAIpQLSdKfOT7gjcumEBwhZSlSDohkgcvwmj3x0xkf_gHG2w-AcNlag/formResponse",ev:"entry.913694668",id:"entry.141047171",aw:"entry.350023809",gd:"entry.914638308"};
(function(){
  const vid=()=>{try{let v=localStorage.getItem("mjrb.vid");if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);localStorage.setItem("mjrb.vid",v);}return v;}catch(e){return "";}};
  const send=(k,f)=>{if(!STATS.form||!STATS.ev||/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==="file:")return;
    try{fetch(STATS.form,{method:"POST",mode:"no-cors",keepalive:true,body:new URLSearchParams({[f||STATS.ev]:k,[STATS.id]:vid()})}).catch(()=>{});}catch(e){}};
  window.mjrbStat=send; // 치지직 연결 때 채널 이름·ID를 같은 폼에 한 줄 보냄(chzzk.js)
  try{if(!sessionStorage.getItem("mjrb.vis")){sessionStorage.setItem("mjrb.vis","1");send("방문");}}catch(e){send("방문");}
  $("webBtn").addEventListener("click",()=>send("바로 시작하기"));
  $("pbAw").addEventListener("click",()=>send("클릭",STATS.aw));
  $("pbGd").addEventListener("click",()=>send("클릭",STATS.gd));
  $("saveBtn").addEventListener("click",()=>send("파일 저장"));
})();
