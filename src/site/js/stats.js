// 사용 통계: 구글 폼에 익명 한 줄(방문·바로 시작하기·파일 저장)만 보냄. 내용·설정·닉네임은 보내지 않음. form이 비어 있으면 아무것도 안 함
const STATS={form:"https://docs.google.com/forms/d/e/1FAIpQLSdKfOT7gjcumEBwhZSlSDohkgcvwmj3x0xkf_gHG2w-AcNlag/formResponse",ev:"entry.913694668"};
(function(){
  const send=k=>{if(!STATS.form||!STATS.ev||/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==="file:")return;
    try{fetch(STATS.form,{method:"POST",mode:"no-cors",keepalive:true,body:new URLSearchParams({[STATS.ev]:k})}).catch(()=>{});}catch(e){}};
  try{if(!sessionStorage.getItem("mjrb.vis")){sessionStorage.setItem("mjrb.vis","1");send("방문");}}catch(e){send("방문");}
  $("webBtn").addEventListener("click",()=>send("바로 시작하기"));
  $("saveBtn").addEventListener("click",()=>send("파일 저장"));
})();
