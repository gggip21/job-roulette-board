// 왼쪽 위 메뉴: 직업판(index.html) ↔ 커스텀 후원 집계 대시보드(custom.html, BETA)
(function(){
  const b=$("mBtn"),n=$("mNav"),k=$("mBack");
  const set=o=>{n.hidden=k.hidden=!o;n.classList.toggle("open",o);b.setAttribute("aria-expanded",o);};
  const NK="mjrb.menu.seen",nw=$("mNew");try{if(localStorage.getItem(NK))nw.classList.add("hide");}catch(e){}
  b.onclick=()=>{set(true);nw.classList.add("hide");try{localStorage.setItem(NK,"1");}catch(e){}};k.onclick=$("mX").onclick=()=>set(false);
  document.addEventListener("keydown",e=>{if(e.key==="Escape")set(false);});
  $(window.CUSTOM_PAGE?"mCus":"mHome").classList.add("cur");
})();
