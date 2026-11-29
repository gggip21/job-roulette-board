/* 버튼 업데이트: 업데이트 창의 "지금 업데이트"로 받아 둔 새 버전이 이 파일보다 새 버전이면 그걸로 실행.
   설정은 이 파일 것, 표는 그대로(같은 저장소). 새 버전이 다 읽혔는데 실행 신호가 없으면(또는 15초가 지나면)
   그 버전은 막고 원래 파일로 다시 띄움 */
var BOARD_VER="2.2.0",BOARD_BUILD=5;
/* 바로 시작하기(BETA): 사이트 주소로 띄우면 주소의 #c= 뒤(base64url JSON)가 설정. # 뒤는 서버로 가지 않음 */
var BOARD_WEB=null;
(function(){try{var m=/[#&]c=([^&]+)/.exec(location.hash);if(!m)return;var b=m[1].replace(/-/g,"+").replace(/_/g,"/");while(b.length%4)b+="=";
  var t=atob(b),u=new Uint8Array(t.length);for(var i=0;i<t.length;i++)u[i]=t.charCodeAt(i);var c=JSON.parse(new TextDecoder().decode(u));BOARD_WEB=c&&typeof c==="object"?c:{_bad:1};}catch(e){BOARD_WEB={_bad:1};}})();
(function(){
  var K="mapleJobRouletteBoard.code",KB="mapleJobRouletteBoard.codeBad",ME=BOARD_VER,MB=BOARD_BUILD;
  try{
    if(BOARD_WEB) return; // 주소로 띄운 판은 항상 사이트 최신 버전이라 버튼 업데이트를 쓰지 않음
    var el=document.getElementById("board-config"),cfg={};try{cfg=JSON.parse(el.textContent)}catch(e){}
    if(cfg._preview||String(window.name).indexOf("mjrb-live:")===0) return;
    var c=JSON.parse(localStorage.getItem(K)||"null"); if(!c||!c.v||!c.html) return;
    var gt=function(a,b){a=String(a).split(".").map(Number);b=String(b).split(".").map(Number);for(var i=0;i<Math.max(a.length,b.length);i++){var d=(a[i]||0)-(b[i]||0);if(d)return d>0;}return false;};
    if(!(gt(c.v,ME)||(c.v===ME&&(+c.b||0)>MB))){localStorage.removeItem(K);return;} // 파일이 같거나 더 새 버전·수정이면 받아 둔 것은 버림
    var cid=c.v+"#"+(+c.b||0);
    if(localStorage.getItem(KB)===cid) return;            // 전에 실행이 안 됐던 버전
    var m=/(<script id="board-config" type="application\/json">)([\s\S]*?)(<\/script>)/.exec(c.html); if(!m) return;
    var html=c.html.slice(0,m.index)+m[1]+el.textContent+m[3]+c.html.slice(m.index+m[0].length);
    var okd=false,fail=function(){if(okd)return;okd=true;try{localStorage.setItem(KB,cid);sessionStorage.setItem("mjrb.fellback",c.v)}catch(e){}location.reload();};
    var t=setTimeout(fail,15000);
    window.__mjrbLive={file:ME,ok:function(){okd=true;clearTimeout(t);}};
    document.write('<plaintext style="display:none">'); // 이 파일의 나머지는 실행하지 않음
    document.addEventListener("DOMContentLoaded",function(){var f=document.createElement("iframe");f.name="mjrb-live:"+ME;
      f.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;border:0;background:transparent;color-scheme:normal";f.srcdoc=html;document.body.style.margin="0";document.body.appendChild(f);
      f.onload=function(){if(!okd)return fail();try{f.contentWindow.focus()}catch(e){}};});
  }catch(e){}
})();
